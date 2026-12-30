import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { convertValues, defaultValues, makeFormatter, readInputs, type UnitSystem } from "./calculator";
import { computeDeck, deckFields, solveDeck } from "./deck-material";

const base = { length: 16, width: 12, boardWidth: 5.5 / 12, gap: 0.125 / 12, boardLength: 12, joistSpacing: 16 / 12, joistLength: 12, waste: 10, screwsPerCrossing: 2 };

describe("solveDeck", () => {
  it("hand-worked 16 x 12 ft deck", () => {
    const s = solveDeck(base);
    assert.equal(s.rows, 26);
    assert.equal(s.piecesPerRow, 2);
    assert.equal(s.boardsNet, 52);
    assert.equal(s.boards, 58);
    assert.equal(s.joistPositions, 13);
    assert.equal(s.joists, 13);
    assert.equal(s.crossings, 338);
    assert.equal(s.screws, 744);
    assert.equal(s.area, 192);
  });
  it("exact multiples do not round up", () => {
    const s = solveDeck({ ...base, length: 12, width: 11.25, boardWidth: 0.5, gap: 0.0625, boardLength: 12, waste: 0 });
    assert.equal(s.rows, 20);
    assert.equal(s.piecesPerRow, 1);
    assert.equal(s.boards, 20);
  });
  it("rounds up partial boards and needs extra joist pieces on a wide deck", () => {
    const s = solveDeck({ ...base, length: 12.5, width: 14, waste: 0 });
    assert.equal(s.piecesPerRow, 2);
    assert.equal(s.piecesPerJoist, 2);
    assert.equal(s.joistPositions, 11);
    assert.equal(s.joists, 22);
  });
  it("waste of 0 leaves the net count", () => assert.equal(solveDeck({ ...base, waste: 0 }).boards, 52));
});

describe("computeDeck", () => {
  const run = (system: UnitSystem, values: Record<string, string> = {}) => {
    const { inputs, errors } = readInputs(deckFields, { ...defaultValues(deckFields), ...values }, system);
    return { errors, out: computeDeck(inputs, makeFormatter(system)) };
  };
  const text = (out: ReturnType<typeof computeDeck>, label: string) => out.results.find((r) => r.label === label)?.text;

  it("solves the default example", () => {
    const { errors, out } = run("imperial");
    assert.deepEqual(errors, {});
    assert.equal(text(out, "Deck boards"), "58");
    assert.equal(text(out, "Joists"), "13");
    assert.equal(text(out, "Screws"), "744");
    assert.equal(text(out, "Deck area"), "192 ft²");
    assert.equal(text(out, "Total cost"), undefined);
  });
  it("metric defaults converted from imperial give the same quantities", () => {
    const metric = convertValues(deckFields, defaultValues(deckFields), "imperial", "metric");
    const { errors, out } = run("metric", metric);
    assert.deepEqual(errors, {});
    assert.equal(text(out, "Deck boards"), "58");
    assert.equal(text(out, "Joists"), "13");
    assert.equal(text(out, "Screws"), "744");
    assert.equal(text(out, "Deck area"), "17.84 m²");
  });
  it("adds up the cost: 58 x 25 + 13 x 12 + 744/100 x 10 = 1,680.4", () => {
    const { out } = run("imperial", { boardPrice: "25", joistPrice: "12", screwPrice: "10" });
    assert.equal(text(out, "Boards cost"), "1,450");
    assert.equal(text(out, "Joists cost"), "156");
    assert.equal(text(out, "Screws cost"), "74.4");
    assert.equal(text(out, "Total cost"), "1,680.4");
  });
  it("a partial set of prices only costs those items", () => {
    const { out } = run("imperial", { boardPrice: "10" });
    assert.equal(text(out, "Total cost"), "580");
    assert.equal(text(out, "Joists cost"), undefined);
  });
  it("rejects empty, zero, negative and non-numeric input", () => {
    for (const v of ["", "0", "-3", "abc"]) assert.ok(run("imperial", { length: v }).errors.length, `length=${v}`);
    assert.ok(run("imperial", { boardWidth: "0" }).errors.boardWidth);
    assert.ok(run("imperial", { waste: "-1" }).errors.waste);
    assert.ok(run("imperial", { boardPrice: "-5" }).errors.boardPrice);
    assert.ok(run("imperial", { screws: "0" }).errors.screws);
  });
  it("never outputs NaN", () => {
    const { out } = run("imperial", { gap: "0", waste: "0" });
    for (const r of [...out.results, ...out.steps.map((s) => ({ text: s.formula }))]) assert.ok(!/NaN|Infinity/.test(r.text));
  });
});
