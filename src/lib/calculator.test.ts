import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { convertValues, defaultValues, defaultsFor, makeFormatter, parseNumber, readInputs, type CalcField } from "./calculator";

const fields: CalcField[] = [
  { kind: "select", id: "mode", label: "Mode", default: "a", options: [{ value: "a", label: "A" }, { value: "b", label: "B" }] },
  { kind: "number", id: "len", label: "Length", quantity: "length", default: "10", min: 0, minExclusive: true, max: 1000 },
  { kind: "number", id: "ang", label: "Angle", quantity: "angle", default: "30", max: 80, showIf: (v) => v.mode === "b" },
  { kind: "number", id: "opt", label: "Optional", quantity: "short", default: "", optional: true, min: 0 },
];

describe("parseNumber", () => {
  it("accepts plain, signed, decimal and comma-decimal numbers", () => {
    assert.equal(parseNumber("12"), 12);
    assert.equal(parseNumber(" 12.5 "), 12.5);
    assert.equal(parseNumber(".5"), 0.5);
    assert.equal(parseNumber("-3"), -3);
    assert.equal(parseNumber("12,5"), 12.5);
  });
  it("rejects everything else", () => {
    for (const bad of ["", "abc", "1e3", "12 ft", "1.2.3", "1,2,3", "NaN", "Infinity", "--1"]) assert.ok(Number.isNaN(parseNumber(bad)), bad);
  });
});

describe("makeFormatter", () => {
  const f = makeFormatter("imperial");
  it("groups thousands and trims trailing zeros", () => {
    assert.equal(f.number(1234.5), "1,234.5");
    assert.equal(f.number(2), "2");
    assert.equal(f.number(0.004), "0");
    assert.equal(f.number(-1.005, 1), "-1");
    assert.equal(f.number(NaN), "—");
  });
  it("formats base-unit values in the displayed unit", () => {
    assert.equal(f.length(0.3048 * 24), "24 ft");
    assert.equal(makeFormatter("metric").length(7.3152), "7.315 m");
    assert.equal(f.angle(26.565), "26.57°");
    assert.equal(f.area(0.09290304 * 100), "100 ft²");
  });
});

describe("readInputs", () => {
  it("converts to base units", () => {
    const { inputs, errors } = readInputs(fields, defaultValues(fields), "imperial");
    assert.deepEqual(errors, {});
    assert.ok(Math.abs((inputs.len as number) - 3.048) < 1e-12);
    assert.equal(inputs.mode, "a");
    assert.equal("opt" in inputs, false);
  });
  it("reads metric values as metres", () => {
    assert.equal(readInputs(fields, { ...defaultValues(fields), len: "7.5" }, "metric").inputs.len, 7.5);
  });
  it("reports empty, non-numeric, out-of-range and zero values", () => {
    const e = (len: string) => readInputs(fields, { ...defaultValues(fields), len }, "imperial").errors.len;
    assert.equal(e(""), "Enter a number.");
    assert.match(e("abc"), /Enter a number/);
    assert.match(e("0"), /greater than 0 ft/);
    assert.match(e("-4"), /greater than/);
    assert.match(e("5000"), /at most 3,280.8399 ft/);
  });
  it("skips hidden fields and validates them once shown", () => {
    const hidden = readInputs(fields, { ...defaultValues(fields), ang: "999" }, "imperial");
    assert.deepEqual(hidden.errors, {});
    assert.equal("ang" in hidden.inputs, false);
    const shown = readInputs(fields, { ...defaultValues(fields), mode: "b", ang: "999" }, "imperial");
    assert.match(shown.errors.ang, /at most 80°/);
  });
  it("falls back to the default for an unknown select value", () => {
    assert.equal(readInputs(fields, { ...defaultValues(fields), mode: "zzz" }, "imperial").inputs.mode, "a");
  });
  it("validates an optional field only when filled", () => {
    assert.match(readInputs(fields, { ...defaultValues(fields), opt: "-1" }, "imperial").errors.opt, /at least 0 in/);
  });
});

describe("convertValues", () => {
  it("keeps the physical size when switching systems", () => {
    const v = convertValues(fields, { mode: "a", len: "24", ang: "30", opt: "" }, "imperial", "metric");
    assert.equal(v.len, "7.3152");
    assert.equal(v.ang, "30");
    assert.equal(v.mode, "a");
    assert.equal(v.opt, "");
    assert.equal(convertValues(fields, v, "metric", "imperial").len, "24");
  });
  it("leaves unparseable text alone", () => {
    assert.equal(convertValues(fields, { len: "abc" }, "imperial", "metric").len, "abc");
  });
  it("converts inches to millimetres", () => {
    assert.equal(convertValues(fields, { opt: "4" }, "imperial", "metric").opt, "101.6");
  });
  it("defaultsFor matches the default values in imperial", () => {
    assert.deepEqual(defaultsFor(fields, "imperial"), defaultValues(fields));
  });
});
