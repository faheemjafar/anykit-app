// Pure layout for the printable document engine (UI: src/components/tool/printable.tsx).
// Blocks go in, positioned items per page come out. Units are points, origin top-left.

export type Align = "left" | "center" | "right";

export interface PaperSize {
  id: "a4" | "letter" | "legal" | "a5";
  label: string;
  width: number;
  height: number;
}

export const PAPERS: PaperSize[] = [
  { id: "a4", label: "A4", width: 595.28, height: 841.89 },
  { id: "letter", label: "Letter", width: 612, height: 792 },
  { id: "legal", label: "Legal", width: 612, height: 1008 },
  { id: "a5", label: "A5", width: 419.53, height: 595.28 },
];

export const LINE_HEIGHT = 1.4;
/** Baseline offset from the top of a line box, as a multiple of the font size. */
export const BASELINE = 1.09;
export const INK = "#1c1917";
export const MUTED = "#78716c";
export const RULE = "#d6d3d1";
export const FILL = "#f3f2f0";

export interface TextStyle {
  size?: number;
  bold?: boolean;
  color?: string;
  align?: Align;
}

export interface TableColumn {
  header: string;
  /** Relative width. */
  width: number;
  align?: Align;
}

export interface TableRow {
  cells: string[];
  bold?: boolean;
  fill?: string;
  /** One cell across the whole row (section headings). */
  span?: boolean;
  /** Keep with the row after it (a heading must not end a page). */
  keepWithNext?: boolean;
}

export type Block =
  | { type: "text"; text: string; style?: TextStyle; space?: number }
  | { type: "columns"; columns: { label?: string; text: string; style?: TextStyle }[]; space?: number }
  | { type: "table"; columns: TableColumn[]; rows: (string[] | TableRow)[]; space?: number }
  | { type: "totals"; rows: { label: string; value: string; bold?: boolean }[]; width?: number; space?: number }
  | { type: "image"; src: string; width: number; height: number; align?: Align; space?: number }
  | { type: "rule"; space?: number }
  | { type: "spacer"; height: number }
  | { type: "pageBreak" };

export interface DocumentSpec {
  paper: PaperSize;
  /** Page margin in points (at least 36). */
  margin?: number;
  blocks: Block[];
  /** Small text at the top of every page after the first. */
  runningHeader?: string;
  pageNumbers?: boolean;
}

export type Placed =
  | { kind: "text"; x: number; y: number; width: number; size: number; bold: boolean; color: string; text: string }
  | { kind: "rect"; x: number; y: number; w: number; h: number; fill: string }
  | { kind: "line"; x1: number; y1: number; x2: number; y2: number; color: string; width: number }
  | { kind: "image"; x: number; y: number; w: number; h: number; src: string };

export interface Page {
  items: Placed[];
}

export interface TextMetrics {
  width: (text: string, size: number, bold?: boolean) => number;
}

const DEFAULT_SIZE = 10;
const CELL_PAD = 6;
const CELL_VPAD = 4;

/** Every string in the document, for choosing which fonts to load. */
export function documentText(spec: DocumentSpec): string {
  const parts: string[] = [spec.runningHeader ?? ""];
  for (const b of spec.blocks) {
    if (b.type === "text") parts.push(b.text);
    else if (b.type === "columns") b.columns.forEach((c) => parts.push(c.label ?? "", c.text));
    else if (b.type === "table") {
      b.columns.forEach((c) => parts.push(c.header));
      b.rows.forEach((r) => parts.push(...(Array.isArray(r) ? r : r.cells)));
    } else if (b.type === "totals") b.rows.forEach((r) => parts.push(r.label, r.value));
  }
  return parts.join("\n");
}

const segmenter = typeof Intl !== "undefined" && "Segmenter" in Intl ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : null;
const graphemes = (text: string) => (segmenter ? Array.from(segmenter.segment(text), (s) => s.segment) : Array.from(text));

/** Wraps text to a width at word boundaries; a word wider than the line is broken between characters. */
export function wrapText(text: string, size: number, bold: boolean, maxWidth: number, metrics: TextMetrics): string[] {
  const out: string[] = [];
  for (const paragraph of text.split(/\r?\n/)) {
    let line = "";
    for (const word of paragraph.split(/ +/).filter((w, i, all) => w !== "" || i === 0 || i === all.length - 1)) {
      const candidate = line ? `${line} ${word}` : word;
      if (metrics.width(candidate, size, bold) <= maxWidth) {
        line = candidate;
        continue;
      }
      if (line) out.push(line);
      line = "";
      if (metrics.width(word, size, bold) <= maxWidth) {
        line = word;
        continue;
      }
      for (const g of graphemes(word)) {
        if (line && metrics.width(line + g, size, bold) > maxWidth) {
          out.push(line);
          line = g;
        } else line += g;
      }
    }
    out.push(line);
  }
  return out;
}

export interface Layout {
  pages: Page[];
}

export function layoutDocument(spec: DocumentSpec, metrics: TextMetrics): Layout {
  const { paper } = spec;
  const margin = Math.max(36, spec.margin ?? 48);
  const left = margin;
  const contentWidth = paper.width - 2 * margin;
  const top = margin;
  const bottom = paper.height - margin;
  const pages: Page[] = [{ items: [] }];
  let y = top;

  const items = () => pages[pages.length - 1].items;
  const newPage = () => {
    pages.push({ items: [] });
    y = top;
  };
  const atTop = () => y === top;
  const lineHeight = (size: number) => size * LINE_HEIGHT;
  const ensure = (height: number) => {
    if (y + height > bottom && !atTop()) newPage();
  };
  const gap = (space = 0) => {
    if (!atTop()) y += space;
  };

  const alignedX = (x0: number, width: number, textWidth: number, align: Align) => (align === "right" ? x0 + width - textWidth : align === "center" ? x0 + (width - textWidth) / 2 : x0);
  const text = (line: string, x0: number, width: number, top_: number, style: Required<TextStyle>) => {
    if (!line) return;
    const w = metrics.width(line, style.size, style.bold);
    items().push({ kind: "text", x: alignedX(x0, width, w, style.align), y: top_, width: w, size: style.size, bold: style.bold, color: style.color, text: line });
  };
  const styled = (s?: TextStyle): Required<TextStyle> => ({ size: s?.size ?? DEFAULT_SIZE, bold: s?.bold ?? false, color: s?.color ?? INK, align: s?.align ?? "left" });

  const tableBlock = (block: Extract<Block, { type: "table" }>) => {
    const total = block.columns.reduce((sum, c) => sum + c.width, 0);
    const widths = block.columns.map((c) => (c.width / total) * contentWidth);
    const xs = widths.map((_, i) => left + widths.slice(0, i).reduce((a, b) => a + b, 0));
    const size = DEFAULT_SIZE;
    const lh = lineHeight(size);

    const wrapRow = (row: TableRow, header: boolean) =>
      row.span
        ? [wrapText(row.cells[0] ?? "", size, !!row.bold, contentWidth - 2 * CELL_PAD, metrics)]
        : block.columns.map((c, i) => wrapText(row.cells[i] ?? "", size, header || !!row.bold, widths[i] - 2 * CELL_PAD, metrics));

    const place = (row: TableRow, header: boolean, nextMin: number) => {
      const cells = wrapRow(row, header);
      const lines = Math.max(1, ...cells.map((c) => c.length));
      let start = 0;
      let breaks = 0;
      while (start < lines) {
        const fit = Math.floor((bottom - y - 2 * CELL_VPAD - nextMin) / lh);
        const wholeFitsOnPage = lines * lh + 2 * CELL_VPAD + nextMin <= bottom - top;
        if (fit < 1 || (start === 0 && fit < lines && wholeFitsOnPage)) {
          if (atTop() || ++breaks > 3) throw new Error("A page is too small to hold one table row.");
          newPage();
          drawHeader();
          continue;
        }
        const take = Math.min(fit, lines - start);
        const h = take * lh + 2 * CELL_VPAD;
        if (row.fill || header) items().push({ kind: "rect", x: left, y, w: contentWidth, h, fill: header ? FILL : row.fill! });
        cells.forEach((cellLines, i) => {
          const col = block.columns[i];
          const cx = row.span ? left + CELL_PAD : xs[i] + CELL_PAD;
          const cw = row.span ? contentWidth - 2 * CELL_PAD : widths[i] - 2 * CELL_PAD;
          cellLines.slice(start, start + take).forEach((line, li) => text(line, cx, cw, y + CELL_VPAD + li * lh, styled({ bold: header || row.bold, align: row.span ? "left" : col.align })));
        });
        y += h;
        items().push({ kind: "line", x1: left, y1: y, x2: left + contentWidth, y2: y, color: RULE, width: 0.5 });
        start += take;
        if (start < lines) {
          newPage();
          drawHeader();
        }
      }
    };
    const drawHeader = () => place({ cells: block.columns.map((c) => c.header), bold: true }, true, 0);

    gap(block.space);
    ensure(2 * (lh + 2 * CELL_VPAD));
    drawHeader();
    const rows = block.rows.map((r): TableRow => (Array.isArray(r) ? { cells: r } : r));
    rows.forEach((row, i) => place(row, false, row.keepWithNext && i < rows.length - 1 ? lh + 2 * CELL_VPAD : 0));
  };

  for (const block of spec.blocks) {
    switch (block.type) {
      case "text": {
        gap(block.space);
        const style = styled(block.style);
        for (const line of wrapText(block.text, style.size, style.bold, contentWidth, metrics)) {
          ensure(lineHeight(style.size));
          text(line, left, contentWidth, y, style);
          y += lineHeight(style.size);
        }
        break;
      }
      case "columns": {
        gap(block.space);
        const colWidth = (contentWidth - 16 * (block.columns.length - 1)) / block.columns.length;
        const prepared = block.columns.map((c) => {
          const style = styled(c.style);
          const labelStyle = styled({ size: 8, bold: true, color: MUTED });
          return { c, style, labelStyle, lines: wrapText(c.text, style.size, style.bold, colWidth, metrics) };
        });
        const height = Math.max(...prepared.map((p) => (p.c.label ? lineHeight(8) + 2 : 0) + p.lines.length * lineHeight(p.style.size)));
        ensure(height);
        prepared.forEach((p, i) => {
          const x0 = left + i * (colWidth + 16);
          let yy = y;
          if (p.c.label) {
            text(p.c.label, x0, colWidth, yy, p.labelStyle);
            yy += lineHeight(8) + 2;
          }
          p.lines.forEach((line) => {
            text(line, x0, colWidth, yy, p.style);
            yy += lineHeight(p.style.size);
          });
        });
        y += height;
        break;
      }
      case "table":
        tableBlock(block);
        break;
      case "totals": {
        gap(block.space);
        const width = Math.min(block.width ?? 220, contentWidth);
        const x0 = left + contentWidth - width;
        const height = block.rows.reduce((sum, r) => sum + lineHeight(r.bold ? 12 : DEFAULT_SIZE) + 4, 0);
        ensure(height);
        block.rows.forEach((r) => {
          const size = r.bold ? 12 : DEFAULT_SIZE;
          if (r.bold) items().push({ kind: "line", x1: x0, y1: y, x2: x0 + width, y2: y, color: INK, width: 0.75 });
          text(r.label, x0, width, y + 2, styled({ size, bold: r.bold }));
          text(r.value, x0, width, y + 2, styled({ size, bold: r.bold, align: "right" }));
          y += lineHeight(size) + 4;
        });
        break;
      }
      case "image": {
        gap(block.space);
        const scale = Math.min(1, contentWidth / block.width);
        const w = block.width * scale;
        const h = block.height * scale;
        ensure(h);
        items().push({ kind: "image", x: alignedX(left, contentWidth, w, block.align ?? "left"), y, w, h, src: block.src });
        y += h;
        break;
      }
      case "rule":
        gap(block.space);
        ensure(1);
        items().push({ kind: "line", x1: left, y1: y, x2: left + contentWidth, y2: y, color: RULE, width: 0.75 });
        y += 1;
        break;
      case "spacer":
        if (!atTop()) y = Math.min(bottom, y + block.height);
        break;
      case "pageBreak":
        if (!atTop()) newPage();
        break;
    }
  }

  const count = pages.length;
  pages.forEach((page, i) => {
    if (spec.runningHeader && i > 0) {
      page.items.push({ kind: "text", x: left, y: margin - 22, width: metrics.width(spec.runningHeader, 8), size: 8, bold: false, color: MUTED, text: spec.runningHeader });
    }
    if (spec.pageNumbers) {
      const label = `Page ${i + 1} of ${count}`;
      const w = metrics.width(label, 8);
      page.items.push({ kind: "text", x: left + (contentWidth - w) / 2, y: bottom + 12, width: w, size: 8, bold: false, color: MUTED, text: label });
    }
  });
  return { pages };
}
