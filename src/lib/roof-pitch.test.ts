import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { defaultValues, makeFormatter, readInputs } from "./calculator";
import { computeRoof, roofFields, solveRoof } from "./roof-pitch";

const close = (actual: number | undefined, expected: number, eps = 0.005) => assert.ok(actual !== undefined && Math.abs(actual - expected) < eps, `${actual} vs ${expected}`);

describe("solveRoof", () => {
  it("6/12 is 26.57 degrees", () => close(solveRoof({ known: "pitch", pitch: 6, span: 24 }).angle, 26.565, 0.001));
  it("12/12 is 45 degrees", () => close(solveRoof({ known: "pitch", pitch: 12, span: 24 }).angle, 45, 1e-9));
  it("4/12 is 18.43 degrees", () => close(solveRoof({ known: "pitch", pitch: 4, span: 24 }).angle, 18.435, 0.001));
  it("45 degrees is 12/12", () => close(solveRoof({ known: "angle", angle: 45, span: 24 }).pitch, 12, 1e-9));
  it("a 6 ft rise over a 24 ft span is 6/12", () => close(solveRoof({ known: "rise", rise: 6, span: 24 }).pitch, 6, 1e-9));
  it("24 ft span at 6/12 has a 13.416 ft rafter and 6 ft rise", () => {
    const s = solveRoof({ known: "pitch", pitch: 6, span: 24 });
    close(s.rafter, Math.sqrt(180), 1e-9);
    close(s.rafter, 13.416, 0.001);
    close(s.rise, 6, 1e-9);
    close(s.run, 12, 1e-9);
    assert.equal(s.area, undefined);
  });
  it("adds the overhang along the slope: (12 + 1) x 1.118034 = 14.534", () => {
    const s = solveRoof({ known: "pitch", pitch: 6, span: 24, overhang: 1 });
    close(s.rafterTotal, 14.5344, 0.0001);
    close(s.multiplier, 1.118034, 1e-6);
  });
  it("roof area of a 24 x 30 gable with a 1 ft overhang is 872.07", () => {
    close(solveRoof({ known: "pitch", pitch: 6, span: 24, overhang: 1, length: 30 }).area, 872.07, 0.01);
  });
  it("a flat-ish 0.1/12 roof has a factor close to 1", () => close(solveRoof({ known: "pitch", pitch: 0.1, span: 24 }).multiplier, 1, 1e-4));
});

describe("computeRoof", () => {
  const run = (values: Record<string, string>, system: "imperial" | "metric" = "imperial") => {
    const { inputs, errors } = readInputs(roofFields, { ...defaultValues(roofFields), ...values }, system);
    return { errors, out: computeRoof(inputs, makeFormatter(system)) };
  };
  const text = (out: ReturnType<typeof computeRoof>, label: string) => out.results.find((r) => r.label === label)?.text;

  it("solves the default 24 ft, 6/12 example", () => {
    const { errors, out } = run({});
    assert.deepEqual(errors, {});
    assert.equal(text(out, "Pitch"), "6 : 12");
    assert.equal(text(out, "Angle"), "26.57°");
    assert.equal(text(out, "Slope"), "50%");
    assert.equal(text(out, "Rise"), "6 ft");
    assert.equal(text(out, "Run"), "12 ft");
    assert.equal(text(out, "Rafter length"), "14.53 ft");
    assert.equal(text(out, "Roof area"), "872.07 ft²");
    assert.ok(out.steps.length >= 5);
  });
  it("metric and imperial agree", () => {
    const imperial = run({});
    const metric = run({ span: "7.3152", overhang: "0.3048", length: "9.144" }, "metric");
    assert.equal(text(metric.out, "Angle"), text(imperial.out, "Angle"));
    assert.equal(text(metric.out, "Rafter length"), "4.43 m");
    assert.equal(text(metric.out, "Roof area"), "81.02 m²");
    close(872.07 * 0.09290304, 81.02, 0.005);
  });
  it("accepts angle and rise as the known value", () => {
    assert.equal(text(run({ known: "angle", angle: "45" }).out, "Pitch"), "12 : 12");
    assert.equal(text(run({ known: "rise", rise: "6" }).out, "Pitch"), "6 : 12");
  });
  it("skips the area without a roof length", () => assert.equal(text(run({ length: "" }).out, "Roof area"), undefined));
  it("treats an empty overhang as none", () => assert.equal(text(run({ overhang: "" }).out, "Rafter length"), "13.42 ft"));
  it("rejects zero, negative, huge and non-numeric input", () => {
    assert.ok(run({ pitch: "0" }).errors.pitch);
    assert.ok(run({ pitch: "-2" }).errors.pitch);
    assert.ok(run({ pitch: "37" }).errors.pitch);
    assert.ok(run({ pitch: "six" }).errors.pitch);
    assert.ok(run({ span: "" }).errors.span);
    assert.ok(run({ span: "0" }).errors.span);
    assert.ok(run({ known: "angle", angle: "90" }).errors.angle);
    assert.ok(run({ overhang: "-1" }).errors.overhang);
  });
});
