import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { before, describe, it } from "node:test";
import { PAPERS, documentText, layoutDocument, wrapText, type Block, type DocumentSpec, type Page, type Placed, type TextMetrics } from "./printable";
import { fontsNeeded, loadTextEngine, type TextEngine } from "./printable-fonts";
import { renderPdf } from "./printable-pdf";

const A4 = PAPERS[0];
/** Every character is half the font size wide. */
const mono: TextMetrics = { width: (text, size) => Array.from(text).length * size * 0.5 };
const read = async (file: string) => new Uint8Array(await readFile(new URL(`../../public/fonts/${file}`, import.meta.url)));

const texts = (page: Page) => page.items.filter((i): i is Extract<Placed, { kind: "text" }> => i.kind === "text").map((i) => i.text);
const allTexts = (pages: Page[]) => pages.flatMap(texts);
const spec = (blocks: Block[], extra: Partial<DocumentSpec> = {}): DocumentSpec => ({ paper: A4, blocks, ...extra });

describe("paper sizes", () => {
  it("A4 is 210 x 297 mm and Letter is 8.5 x 11 in", () => {
    const a4 = PAPERS.find((p) => p.id === "a4")!;
    assert.ok(Math.abs(a4.width - (210 * 72) / 25.4) < 0.01);
    assert.ok(Math.abs(a4.height - (297 * 72) / 25.4) < 0.01);
    const letter = PAPERS.find((p) => p.id === "letter")!;
    assert.deepEqual([letter.width, letter.height], [8.5 * 72, 11 * 72]);
  });
});

describe("wrapText", () => {
  it("breaks at spaces", () => assert.deepEqual(wrapText("aaa bbb ccc", 2, false, 7, mono), ["aaa bbb", "ccc"]));
  it("breaks a word longer than the line", () => assert.deepEqual(wrapText("abcdefghij", 2, false, 4, mono), ["abcd", "efgh", "ij"]));
  it("keeps explicit newlines and blank lines", () => assert.deepEqual(wrapText("a\n\nb", 2, false, 10, mono), ["a", "", "b"]));
  it("never exceeds the width", () => {
    const text = "The quick brown fox jumps over the lazy dog and keeps running far away";
    for (const line of wrapText(text, 10, false, 90, mono)) assert.ok(mono.width(line, 10) <= 90, line);
  });
  it("does not split a letter from its combining mark", () => {
    const lines = wrapText("e\u0301e\u0301e\u0301e\u0301", 2, false, 2, mono);
    for (const line of lines) assert.ok(!/^\p{M}/u.test(line), JSON.stringify(line));
  });
});

describe("layoutDocument pagination", () => {
  const rows = (n: number) => Array.from({ length: n }, (_, i) => [`Row ${i + 1}`, "1"]);
  const table = (n: number): Block => ({ type: "table", columns: [{ header: "Description", width: 3 }, { header: "Qty", width: 1, align: "right" }], rows: rows(n) });

  it("an empty document is one blank page", () => assert.equal(layoutDocument(spec([]), mono).pages.length, 1));

  it("100 single-line rows give 32 + 32 + 32 + 4 rows on A4 (page 745.89 pt, header and rows 22 pt)", () => {
    const { pages } = layoutDocument(spec([table(100)]), mono);
    assert.equal(pages.length, 4);
    assert.deepEqual(pages.map((p) => texts(p).filter((t) => /^Row /.test(t)).length), [32, 32, 32, 4]);
  });

  it("repeats the header on every page and keeps every row once, in order", () => {
    const { pages } = layoutDocument(spec([table(100)]), mono);
    assert.equal(pages.filter((p) => texts(p).includes("Description")).length, pages.length);
    assert.deepEqual(allTexts(pages).filter((t) => /^Row /.test(t)), rows(100).map((r) => r[0]));
  });

  it("keeps all content inside the margins", () => {
    const { pages } = layoutDocument(spec([table(100), { type: "totals", rows: [{ label: "Total", value: "1", bold: true }] }], { pageNumbers: true }), mono);
    for (const page of pages) {
      for (const item of page.items) {
        if (item.kind === "text" && !/^Page /.test(item.text)) assert.ok(item.y >= 48 && item.y + item.size * 1.4 <= A4.height - 48 + 0.01, `${item.text} at ${item.y}`);
        if (item.kind === "rect") assert.ok(item.y >= 48 && item.y + item.h <= A4.height - 48 + 0.01);
      }
    }
  });

  it("numbers the pages", () => {
    const { pages } = layoutDocument(spec([table(100)], { pageNumbers: true }), mono);
    assert.deepEqual(pages.map((p) => texts(p).find((t) => t.startsWith("Page "))), ["Page 1 of 4", "Page 2 of 4", "Page 3 of 4", "Page 4 of 4"]);
  });

  it("adds a running header after the first page only", () => {
    const { pages } = layoutDocument(spec([table(40)], { runningHeader: "EST-001" }), mono);
    assert.deepEqual(pages.map((p) => texts(p).includes("EST-001")), [false, true]);
  });

  it("moves a totals block that does not fit to the next page whole", () => {
    const totals: Block = { type: "totals", rows: [{ label: "Subtotal", value: "1" }, { label: "Tax", value: "2" }, { label: "Total", value: "3", bold: true }] };
    const { pages } = layoutDocument(spec([table(32), totals]), mono);
    assert.equal(pages.length, 2);
    assert.deepEqual(texts(pages[1]).filter((t) => ["Subtotal", "Tax", "Total"].includes(t)), ["Subtotal", "Tax", "Total"]);
    assert.equal(texts(pages[0]).includes("Subtotal"), false);
  });

  it("does not leave a section heading at the bottom of a page", () => {
    const body = rows(31).map((cells) => ({ cells }));
    const { pages } = layoutDocument(spec([{ type: "table", columns: [{ header: "Description", width: 1 }], rows: [...body, { cells: ["SECTION"], span: true, keepWithNext: true }, { cells: ["After"] }] }]), mono);
    assert.equal(pages.length, 2);
    assert.ok(texts(pages[1]).includes("SECTION") && texts(pages[1]).includes("After"));
  });

  it("splits one row taller than a page across pages without losing lines", () => {
    const words = Array.from({ length: 4000 }, (_, i) => `w${i}`).join(" ");
    const { pages } = layoutDocument(spec([{ type: "table", columns: [{ header: "Description", width: 1 }], rows: [[words]] }]), mono);
    assert.ok(pages.length > 1);
    const joined = allTexts(pages).filter((t) => t !== "Description").join(" ");
    assert.equal(joined, words);
  });

  it("honours page breaks and text blocks that span pages", () => {
    const long = Array.from({ length: 120 }, (_, i) => `Line ${i}`).join("\n");
    const { pages } = layoutDocument(spec([{ type: "text", text: "A" }, { type: "pageBreak" }, { type: "text", text: long }]), mono);
    assert.equal(pages.length, 4);
    assert.deepEqual(texts(pages[0]), ["A"]);
    assert.equal(allTexts(pages.slice(1)).length, 120);
  });

  it("aligns right-aligned cells to the cell edge", () => {
    const { pages } = layoutDocument(spec([table(1)]), mono);
    const qty = pages[0].items.find((i) => i.kind === "text" && i.text === "1");
    assert.ok(qty && qty.kind === "text");
    const contentRight = A4.width - 48;
    assert.ok(Math.abs(qty.x + qty.width - (contentRight - 6)) < 0.01);
  });

  it("collects document text for font loading", () => assert.match(documentText(spec([{ type: "text", text: "বাংলা" }, table(1)])), /বাংলা[\s\S]*Description/));
});

describe("text engine", () => {
  let engine: TextEngine;
  before(async () => {
    engine = await loadTextEngine(["latin", "latinExt", "cyrillic", "greek", "devanagari", "bengali", "arabic"], read);
  });

  it("chooses fonts by script", () => {
    assert.deepEqual(fontsNeeded("Invoice 123"), ["latin"]);
    assert.deepEqual(fontsNeeded("Total ₹ 5"), ["latin", "latinExt"]);
    assert.ok(fontsNeeded("বাংলা").includes("bengali"));
    assert.ok(fontsNeeded("مرحبا").includes("arabic"));
    assert.ok(fontsNeeded("Привет Ω").includes("cyrillic") && fontsNeeded("Привет Ω").includes("greek"));
  });

  it("widths scale linearly with the font size", () => {
    const w10 = engine.width("Estimate total", 10);
    assert.ok(w10 > 40 && w10 < 90);
    assert.ok(Math.abs(engine.width("Estimate total", 20) - 2 * w10) < 1e-6);
    assert.equal(engine.width("", 10), 0);
  });

  it("every supported script has a width", () => {
    for (const sample of ["বাংলাদেশ", "مرحبا بالعالم", "Привет", "Γειά σου", "नमस्ते", "Zażółć ₹ €"]) assert.ok(engine.width(sample, 12) > 5, sample);
  });

  it("uses one run per script and reports no unsupported characters", () => {
    assert.deepEqual(engine.shape("Hello", 10).map((r) => r.fontId), ["latin"]);
    assert.deepEqual(engine.shape("বাংলা", 10).map((r) => r.fontId), ["bengali"]);
    assert.deepEqual(engine.shape("Total 12.50 ₹ Привет", 10).map((r) => r.fontId), ["latin", "latinExt", "latin", "cyrillic"]);
    assert.deepEqual(engine.unsupported("Total ₹ 12 বাংলা مرحبا"), []);
  });

  it("keeps digits in the Latin font and orders runs by the line direction", () => {
    const runs = engine.shape("سلام 123", 10);
    assert.deepEqual(runs.map((r) => r.fontId), ["latin", "arabic"]);
    assert.equal(runs[0].text, "123");
    assert.equal(runs[0].x, 0);
    assert.ok(runs[1].x > 0);
    assert.deepEqual(engine.shape("123 سلام", 10).map((r) => r.fontId), ["arabic", "latin"]);
    assert.deepEqual(engine.shape("hello سلام", 10).map((r) => r.fontId), ["latin", "arabic"]);
  });

  it("run offsets add up to the line width", () => {
    const runs = engine.shape("Total বাংলা Total", 10);
    const last = runs[runs.length - 1];
    assert.ok(Math.abs(last.x + last.width - engine.width("Total বাংলা Total", 10)) < 1e-9);
  });

  it("reports characters that no font has, and prints them as ?", () => {
    assert.deepEqual(engine.unsupported("A 日本 B 日"), ["日", "本"]);
    assert.equal(engine.shape("日", 10)[0].text, "?");
  });

  it("strips direction marks and soft hyphens", () => assert.equal(engine.shape("a\u200fb\u00ad", 10).map((r) => r.text).join(""), "ab"));

  it("shapes Bengali conjuncts as single glyphs, so width differs from the separate letters", () => {
    const bengali = engine.fonts.find((f) => f.id === "bengali")!.regular;
    assert.equal(bengali.layout("ক্ষ").glyphs.length, 1);
    assert.equal(bengali.layout("কি").glyphs.map((g) => g.codePoints[0]).join(), [0x9bf, 0x995].join());
  });

  it("wraps Bengali and Arabic within the column width", () => {
    const metrics: TextMetrics = { width: (t, s, b) => engine.width(t, s, b) };
    for (const text of ["বাংলাদেশ একটি সুন্দর দেশ যেখানে অনেক মানুষ বাস করে এবং", "مرحبا بالعالم هذا نص طويل جدا لاختبار التفاف الأسطر في المستند"]) {
      const lines = wrapText(text, 12, false, 120, metrics);
      assert.ok(lines.length > 1);
      for (const line of lines) assert.ok(metrics.width(line, 12) <= 120 + 1e-6, line);
    }
  });
});

describe("renderPdf", () => {
  it("writes a PDF with the right page size, page count and extractable text in every script", async () => {
    const engine = await loadTextEngine(["latin", "latinExt", "bengali", "arabic"], read);
    const blocks: Block[] = [
      { type: "text", text: "Estimate EST-0042", style: { size: 18, bold: true } },
      { type: "text", text: "বাংলাদেশ — مرحبا — Total ₹ 3,529.76", space: 8 },
      { type: "text", text: "Springfield profit office official" },
      { type: "table", columns: [{ header: "Description", width: 3 }, { header: "Amount", width: 1, align: "right" }], rows: Array.from({ length: 60 }, (_, i) => [`Item ${i + 1}`, "10.00"]) },
    ];
    const { pages } = layoutDocument(spec(blocks, { pageNumbers: true }), { width: engine.width });
    const bytes = await renderPdf(pages, A4, engine, "Estimate");
    assert.equal(String.fromCharCode(...bytes.slice(0, 5)), "%PDF-");

    const { PDFDocument } = await import("pdf-lib");
    const doc = await PDFDocument.load(bytes);
    assert.equal(doc.getPageCount(), pages.length);
    assert.ok(pages.length >= 2);
    const { width, height } = doc.getPage(0).getSize();
    assert.ok(Math.abs(width - 595.28) < 0.01 && Math.abs(height - 841.89) < 0.01);

    const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
    const pdf = await pdfjs.getDocument({ data: new Uint8Array(bytes), useSystemFonts: false, verbosity: 0 }).promise;
    assert.equal(pdf.numPages, pages.length);
    const extracted: string[] = [];
    let fontsOnFirstPage = 0;
    for (let i = 1; i <= pdf.numPages; i++) {
      const content = await (await pdf.getPage(i)).getTextContent();
      if (i === 1) fontsOnFirstPage = Object.keys(content.styles).length;
      extracted.push(content.items.map((it) => ("str" in it ? it.str : "")).join(" "));
    }
    assert.ok(fontsOnFirstPage >= 5, `fonts on page 1: ${fontsOnFirstPage}`);
    const first = extracted[0];
    assert.match(first, /Estimate EST-0042/);
    assert.match(first, /Springfield profit office official/);
    assert.match(first, /3,529\.76/);
    assert.match(first, /Item 1\b/);
    assert.equal(extracted.join(" ").includes("Ħ"), false);
    assert.match(extracted[extracted.length - 1], /Page \d of \d/);
    assert.equal(extracted.join(" ").match(/Item \d+/g)?.length, 60);
  });
});
