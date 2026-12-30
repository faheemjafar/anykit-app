import type { CalcDefinition, CalcField, CalcOutput, Formatter, Inputs } from "./calculator";

const DEG = Math.PI / 180;

export const roofFields: CalcField[] = [
  {
    kind: "select",
    id: "known",
    label: "I know the roof's",
    default: "pitch",
    options: [
      { value: "pitch", label: "Pitch (rise in 12)" },
      { value: "angle", label: "Angle (degrees)" },
      { value: "rise", label: "Rise (height)" },
    ],
  },
  { kind: "number", id: "pitch", label: "Pitch: rise per 12 of run", quantity: "ratio", default: "6", min: 0, minExclusive: true, max: 36, showIf: (v) => v.known === "pitch" },
  { kind: "number", id: "angle", label: "Angle", quantity: "angle", default: "26.57", min: 0, minExclusive: true, max: 80, showIf: (v) => v.known === "angle" },
  { kind: "number", id: "rise", label: "Rise (eave to ridge)", quantity: "length", default: "6", min: 0, minExclusive: true, showIf: (v) => v.known === "rise" },
  { kind: "number", id: "span", label: "Building span (wall to wall)", quantity: "length", default: "24", min: 0, minExclusive: true, hint: "Rafters run from each wall to the ridge, so the run is half the span." },
  { kind: "number", id: "overhang", label: "Eave overhang", quantity: "length", default: "1", optional: true, min: 0, hint: "Horizontal distance past the wall." },
  { kind: "number", id: "length", label: "Roof length (along the ridge)", quantity: "length", default: "30", optional: true, min: 0, minExclusive: true, hint: "Leave empty to skip the area." },
];

export interface RoofSolution {
  /** Roof angle in degrees. */
  angle: number;
  /** Rise per 12 units of run. */
  pitch: number;
  run: number;
  rise: number;
  overhang: number;
  /** Rafter from the wall line to the ridge. */
  rafter: number;
  /** Rafter including the eave overhang. */
  rafterTotal: number;
  /** Sloped length / horizontal length. */
  multiplier: number;
  /** Both slopes including the eave overhang; undefined without a roof length. */
  area?: number;
}

type RoofInput = { known: "pitch" | "angle" | "rise"; span: number; pitch?: number; angle?: number; rise?: number; overhang?: number; length?: number };

/** Solves a simple gable roof. Lengths in any one consistent unit; the angle in degrees. */
export function solveRoof({ known, span, pitch, angle, rise, overhang = 0, length }: RoofInput): RoofSolution {
  const run = span / 2;
  const theta = known === "pitch" ? Math.atan((pitch ?? 0) / 12) : known === "angle" ? (angle ?? 0) * DEG : Math.atan((rise ?? 0) / run);
  const multiplier = 1 / Math.cos(theta);
  const height = run * Math.tan(theta);
  return {
    angle: theta / DEG,
    pitch: 12 * Math.tan(theta),
    run,
    rise: height,
    overhang,
    rafter: run * multiplier,
    rafterTotal: (run + overhang) * multiplier,
    multiplier,
    area: length === undefined ? undefined : 2 * (run + overhang) * multiplier * length,
  };
}

const num = (input: Inputs, id: string) => (typeof input[id] === "number" ? (input[id] as number) : undefined);

export function computeRoof(input: Inputs, fmt: Formatter): CalcOutput {
  const known = (input.known ?? "pitch") as RoofInput["known"];
  const span = num(input, "span") ?? 0;
  const s = solveRoof({ known, span, pitch: num(input, "pitch"), angle: num(input, "angle"), rise: num(input, "rise"), overhang: num(input, "overhang"), length: num(input, "length") });
  const { number: n, length: len } = fmt;

  const results = [
    { label: "Pitch", text: `${n(s.pitch)} : 12`, primary: true },
    { label: "Angle", text: fmt.angle(s.angle), primary: true },
    { label: "Slope", text: `${n(100 * Math.tan(s.angle * DEG))}%` },
    { label: "Rise", text: len(s.rise) },
    { label: "Run", text: len(s.run) },
    { label: "Rafter length", text: len(s.rafterTotal), hint: s.overhang > 0 ? `${len(s.rafter)} to wall line` : "Wall line to ridge" },
    { label: "Pitch factor", text: n(s.multiplier, 4), hint: "Sloped length ÷ flat length" },
    ...(s.area === undefined ? [] : [{ label: "Roof area", text: fmt.area(s.area), hint: "Both slopes + overhang" }]),
  ];

  const steps = [
    { label: "Run", formula: `span ÷ 2 = ${len(span)} ÷ 2 = ${len(s.run)}` },
    known === "pitch"
      ? { label: "Angle", formula: `atan(pitch ÷ 12) = atan(${n(s.pitch, 4)} ÷ 12) = ${fmt.angle(s.angle)}` }
      : known === "angle"
        ? { label: "Pitch", formula: `12 × tan(angle) = 12 × tan(${fmt.angle(s.angle)}) = ${n(s.pitch, 4)} : 12` }
        : { label: "Angle", formula: `atan(rise ÷ run) = atan(${len(s.rise)} ÷ ${len(s.run)}) = ${fmt.angle(s.angle)}` },
    { label: "Pitch factor", formula: `1 ÷ cos(angle) = 1 ÷ cos(${fmt.angle(s.angle)}) = ${n(s.multiplier, 4)}` },
    ...(known === "rise" ? [] : [{ label: "Rise", formula: `run × tan(angle) = ${len(s.run)} × ${n(Math.tan(s.angle * DEG), 4)} = ${len(s.rise)}` }]),
    { label: "Rafter length", formula: `(run + overhang) × pitch factor = (${len(s.run)} + ${len(s.overhang)}) × ${n(s.multiplier, 4)} = ${len(s.rafterTotal)}` },
    ...(s.area === undefined ? [] : [{ label: "Roof area", formula: `2 × rafter × roof length = 2 × ${len(s.rafterTotal)} × ${len(num(input, "length") ?? 0)} = ${fmt.area(s.area)}` }]),
  ];

  return { results, steps, data: { run: s.run, rise: s.rise, overhang: s.overhang, rafter: s.rafterTotal, angle: s.angle } };
}

export const roofCalculator: CalcDefinition = { fields: roofFields, compute: computeRoof };
