import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { describe, it } from "node:test";
import { buildEstimateSpec, centsToPlain, computeEstimate, hasErrors, parseAmount, toCents, type EstimateDraft, type EstimateItem } from "./estimate";
import { PAPERS, layoutDocument } from "./printable";
import { fontsNeeded, loadTextEngine } from "./printable-fonts";

const item = (id: number, kind: EstimateItem["kind"], desc: string, qty: string, rate: string, unit = "ea"): EstimateItem => ({ id, kind, desc, qty, unit, rate });
const draft = (items: EstimateItem[], extra: Partial<EstimateDraft> = {}): EstimateDraft => ({
  number: "EST-0042", date: "2026-12-30", validUntil: "", currency: "USD", project: "", from: "Acme Builders", to: "Jane Doe", items, markup: "", tax: "", notes: "", ...extra,
});
const plain = (c: number) => centsToPlain(c);

describe("parseAmount", () => {
  it("reads plain, thousands and decimal-comma numbers", () => {
    assert.equal(parseAmount("12"), 12);
    assert.equal(parseAmount("1,200.50"), 1200.5);
    assert.equal(parseAmount("1,200"), 1200);
    assert.equal(parseAmount("1,234,567"), 1234567);
    assert.equal(parseAmount("12,5"), 12.5);
    assert.equal(parseAmount(" 1 200 "), 1200);
    assert.equal(parseAmount(".5"), 0.5);
  });
  it("rejects anything else", () => {
    for (const bad of ["", "abc", "-3", "1e3", "12 ft", "1.2.3", "$5"]) assert.ok(Number.isNaN(parseAmount(bad)), bad);
  });
});

describe("toCents", () => {
  it("rounds half up without float errors", () => {
    assert.equal(toCents(1.005), 101);
    assert.equal(toCents(0.1 + 0.2), 30);
    assert.equal(toCents(2842 * 0.15), 42630);
    assert.equal(toCents(0), 0);
  });
});

describe("computeEstimate", () => {
  const worked = draft(
    [item(1, "labour", "Framing crew", "40", "55.00", "hr"), item(2, "material", "Lumber 2x4", "12", "18.50"), item(3, "material", "Plywood", "3.5", "120")],
    { markup: "15", tax: "8" }
  );

  it("matches the hand-worked estimate: 2,200 + 222 + 420 = 2,842; +15% = 426.30; +8% tax 261.46; total 3,529.76", () => {
    const r = computeEstimate(worked);
    assert.equal(hasErrors(r), false);
    assert.deepEqual(r.sections.map((s) => plain(s.cents)), ["2200.00", "642.00", "0.00"]);
    assert.equal(plain(r.subtotal), "2842.00");
    assert.equal(plain(r.markup), "426.30");
    assert.equal(plain(r.tax), "261.46");
    assert.equal(plain(r.total), "3529.76");
  });
  it("rounds each line to cents, then sums: 3 x 0.335 = 1.01", () => {
    const r = computeEstimate(draft([item(1, "other", "Fixings", "3", "0.335")]));
    assert.equal(plain(r.total), "1.01");
  });
  it("rounds markup half up: 33.33 x 7.5% = 2.50", () => assert.equal(plain(computeEstimate(draft([item(1, "other", "x", "1", "33.33")], { markup: "7.5" })).markup), "2.50"));
  it("an empty estimate is zero, not NaN", () => {
    const r = computeEstimate(draft([item(1, "labour", "", "", "")], { markup: "10", tax: "5" }));
    assert.deepEqual([r.subtotal, r.markup, r.tax, r.total], [0, 0, 0, 0]);
    assert.equal(r.sections.every((s) => s.lines.length === 0), true);
  });
  it("ignores blank rows but flags half-filled ones", () => {
    const r = computeEstimate(draft([item(1, "labour", "Fix", "2", ""), item(2, "labour", "", "", "")]));
    assert.equal(hasErrors(r), true);
    assert.match(r.errors[1], /Rate/);
    assert.equal(1 in r.errors && 2 in r.errors, false);
    assert.match(computeEstimate(draft([item(3, "other", "x", "two", "5")])).errors[3], /Quantity/);
  });
  it("rejects negative amounts and percentages over 100", () => {
    assert.equal(hasErrors(computeEstimate(draft([item(1, "other", "x", "-1", "5")]))), true);
    assert.ok(computeEstimate(draft([], { markup: "150" })).fieldErrors.markup);
    assert.ok(computeEstimate(draft([], { tax: "abc" })).fieldErrors.tax);
  });
  it("handles large totals exactly", () => assert.equal(plain(computeEstimate(draft([item(1, "other", "Tower", "1000000", "1234.56")])).total), "1234560000.00"));
});

describe("buildEstimateSpec", () => {
  const money = (c: number) => `$${plain(c)}`;
  const a4 = PAPERS[0];
  const many = (n: number) => draft(Array.from({ length: n }, (_, i) => item(i + 1, i % 2 ? "material" : "labour", `Task number ${i + 1}`, "2", "10.00")), { markup: "10", tax: "5" });

  it("prints the same totals as the calculation", () => {
    const d = many(4);
    const r = computeEstimate(d);
    const spec = buildEstimateSpec(d, r, money);
    const totals = spec.blocks.find((b) => b.type === "totals");
    assert.ok(totals && totals.type === "totals");
    assert.deepEqual(totals.rows.map((x) => [x.label, x.value]), [["Subtotal", "$80.00"], ["Overhead & profit (10%)", "$8.00"], ["Tax (5%)", "$4.40"], ["Total", "$92.40"]]);
    assert.equal(plain(r.total), "92.40");
  });
  it("lists every item once under its section with subtotals", () => {
    const d = many(4);
    const spec = buildEstimateSpec(d, computeEstimate(d), money);
    const table = spec.blocks.find((b) => b.type === "table");
    assert.ok(table && table.type === "table");
    const cells = table.rows.map((r) => (Array.isArray(r) ? r : r.cells)[0]);
    assert.deepEqual(cells, ["Labour", "Task number 1", "Task number 3", "Labour subtotal", "Materials", "Task number 2", "Task number 4", "Materials subtotal"]);
  });
  it("leaves out zero markup and tax lines", () => {
    const d = many(2);
    d.markup = "";
    d.tax = "";
    const totals = buildEstimateSpec(d, computeEstimate(d), money).blocks.find((b) => b.type === "totals");
    assert.ok(totals && totals.type === "totals");
    assert.deepEqual(totals.rows.map((x) => x.label), ["Subtotal", "Total"]);
  });
  it("a long estimate paginates, repeats the header, and keeps the totals together with every item once", async () => {
    const d = many(120);
    const r = computeEstimate(d);
    const spec = buildEstimateSpec(d, r, money);
    const read = async (f: string) => new Uint8Array(await readFile(new URL(`../../public/fonts/${f}`, import.meta.url)));
    const engine = await loadTextEngine(fontsNeeded(`${spec.blocks.length} $`), read);
    const { pages } = layoutDocument({ ...spec, paper: a4 }, { width: engine.width });
    assert.ok(pages.length >= 3);
    const texts = pages.map((p) => p.items.flatMap((i) => (i.kind === "text" ? [i.text] : [])));
    assert.equal(texts.filter((t) => t.includes("Description")).length, pages.length);
    assert.equal(texts.flat().filter((t) => /^Task number \d+$/.test(t)).length, 120);
    const totalsPage = texts.findIndex((t) => t.includes("Subtotal"));
    assert.equal(totalsPage, pages.length - 1);
    for (const label of ["Overhead & profit (10%)", "Tax (5%)", "Total"]) assert.ok(texts[totalsPage].includes(label), label);
    assert.ok(texts[totalsPage].includes(money(r.total)));
    assert.ok(texts.every((t, i) => i === 0 || t.includes("Estimate EST-0042")));
  });
});
