import { FILL, MUTED, type Block, type DocumentSpec, type TableRow } from "./printable";

export type ItemKind = "labour" | "material" | "other";

export const KINDS: { value: ItemKind; label: string; heading: string }[] = [
  { value: "labour", label: "Labour", heading: "Labour" },
  { value: "material", label: "Material", heading: "Materials" },
  { value: "other", label: "Other", heading: "Other costs" },
];

export interface EstimateItem {
  id: number;
  kind: ItemKind;
  desc: string;
  qty: string;
  unit: string;
  rate: string;
}

export interface EstimateDraft {
  number: string;
  date: string;
  validUntil: string;
  currency: string;
  project: string;
  from: string;
  to: string;
  items: EstimateItem[];
  /** Overhead and profit, % of the subtotal. */
  markup: string;
  /** Tax, % of subtotal plus markup. */
  tax: string;
  notes: string;
}

/** Parses typed money or quantities: "1,200.50", "1 200", "12,5" (comma decimal) and "1,200" (thousands). NaN when invalid. */
export function parseAmount(raw: string): number {
  let s = raw.trim().replace(/[\s\u00a0]/g, "");
  if (s.includes(",") && s.includes(".")) s = s.replace(/,/g, "");
  else if (/^\d{1,3}(,\d{3})+$/.test(s)) s = s.replace(/,/g, "");
  else s = s.replace(",", ".");
  return /^\d+\.?\d*$|^\.\d+$/.test(s) ? Number(s) : NaN;
}

/** Rounds to whole cents, half up, without binary float surprises (1.005 -> 101). */
export const toCents = (value: number) => Math.round(Number((value * 100).toPrecision(12)));

export interface LineResult {
  item: EstimateItem;
  /** Whole cents. */
  cents: number;
  error?: string;
}

export interface SectionResult {
  kind: ItemKind;
  heading: string;
  lines: LineResult[];
  cents: number;
}

export interface EstimateResult {
  sections: SectionResult[];
  errors: Record<number, string>;
  fieldErrors: { markup?: string; tax?: string };
  markupPct: number;
  taxPct: number;
  subtotal: number;
  markup: number;
  tax: number;
  total: number;
}

const isBlank = (i: EstimateItem) => !i.desc.trim() && !i.qty.trim() && !i.rate.trim();

function percent(raw: string): { value: number; error?: string } {
  if (raw.trim() === "") return { value: 0 };
  const n = parseAmount(raw);
  return Number.isFinite(n) && n <= 100 ? { value: n } : { value: 0, error: "Enter a percentage from 0 to 100." };
}

export function computeEstimate(draft: EstimateDraft): EstimateResult {
  const errors: Record<number, string> = {};
  const sections = KINDS.map(({ value, heading }): SectionResult => {
    const lines = draft.items
      .filter((i) => i.kind === value && !isBlank(i))
      .map((item): LineResult => {
        const qty = parseAmount(item.qty);
        const rate = parseAmount(item.rate);
        if (!Number.isFinite(qty)) return (errors[item.id] = "Quantity must be a number."), { item, cents: 0, error: errors[item.id] };
        if (!Number.isFinite(rate)) return (errors[item.id] = "Rate must be a number."), { item, cents: 0, error: errors[item.id] };
        return { item, cents: toCents(qty * rate) };
      });
    return { kind: value, heading, lines, cents: lines.reduce((sum, l) => sum + l.cents, 0) };
  });
  const markup = percent(draft.markup);
  const tax = percent(draft.tax);
  const subtotal = sections.reduce((sum, s) => sum + s.cents, 0);
  const markupCents = toCents((subtotal * markup.value) / 100 / 100);
  const taxCents = toCents(((subtotal + markupCents) * tax.value) / 100 / 100);
  return {
    sections,
    errors,
    fieldErrors: { markup: markup.error, tax: tax.error },
    markupPct: markup.value,
    taxPct: tax.value,
    subtotal,
    markup: markupCents,
    tax: taxCents,
    total: subtotal + markupCents + taxCents,
  };
}

export const hasErrors = (r: EstimateResult) => Object.keys(r.errors).length > 0 || !!r.fieldErrors.markup || !!r.fieldErrors.tax;

/** Cents as a plain number string: "3529.76". */
export const centsToPlain = (cents: number) => (cents / 100).toFixed(2);

export interface EstimateLogo { src: string; width: number; height: number }

/** The printed estimate: the same numbers the on-screen summary shows. `money` formats whole cents. */
export function buildEstimateSpec(draft: EstimateDraft, result: EstimateResult, money: (cents: number) => string, logo?: EstimateLogo | null): Omit<DocumentSpec, "paper"> {
  const numberFmt = (n: number) => String(Number(n.toFixed(4)));
  const rows: (string[] | TableRow)[] = [];
  for (const section of result.sections) {
    if (section.lines.length === 0) continue;
    rows.push({ cells: [section.heading], span: true, bold: true, fill: FILL, keepWithNext: true });
    for (const { item, cents } of section.lines) rows.push([item.desc.trim() || "—", numberFmt(parseAmount(item.qty) || 0), item.unit, money(toCents(parseAmount(item.rate) || 0)), money(cents)]);
    rows.push({ cells: [`${section.heading} subtotal`, "", "", "", money(section.cents)], bold: true });
  }

  const blocks: Block[] = [];
  if (logo) {
    const scale = Math.min(160 / logo.width, 48 / logo.height);
    blocks.push({ type: "image", src: logo.src, width: logo.width * scale, height: logo.height * scale, align: "left" });
  }
  blocks.push(
    { type: "text", text: "ESTIMATE", style: { size: 24, bold: true, align: "right" } },
    { type: "text", text: [`No. ${draft.number}`, draft.date && `Date: ${draft.date}`, draft.validUntil && `Valid until: ${draft.validUntil}`].filter(Boolean).join("\n"), style: { color: MUTED, align: "right" } },
    { type: "columns", space: 16, columns: [{ label: "FROM", text: draft.from || "—" }, { label: "PREPARED FOR", text: draft.to || "—" }, ...(draft.project.trim() ? [{ label: "PROJECT", text: draft.project }] : [])] },
    {
      type: "table",
      space: 18,
      columns: [
        { header: "Description", width: 5 },
        { header: "Qty", width: 1, align: "right" },
        { header: "Unit", width: 1 },
        { header: "Rate", width: 1.5, align: "right" },
        { header: "Amount", width: 1.6, align: "right" },
      ],
      rows,
    },
    {
      type: "totals",
      space: 12,
      rows: [
        { label: "Subtotal", value: money(result.subtotal) },
        ...(result.markupPct ? [{ label: `Overhead & profit (${numberFmt(result.markupPct)}%)`, value: money(result.markup) }] : []),
        ...(result.taxPct ? [{ label: `Tax (${numberFmt(result.taxPct)}%)`, value: money(result.tax) }] : []),
        { label: "Total", value: money(result.total), bold: true },
      ],
      width: 260,
    }
  );
  if (draft.notes.trim()) blocks.push({ type: "text", text: draft.notes, space: 24, style: { size: 9, color: MUTED } });
  return { blocks, runningHeader: `Estimate ${draft.number}`, pageNumbers: true };
}
