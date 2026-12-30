// Pure logic for the calculator engine (UI: src/components/tool/calculator.tsx).
// Inputs are entered in the displayed unit system and solved in base units:
// metres, square metres, degrees and plain ratios.

export type UnitSystem = "imperial" | "metric";
export type Quantity = "length" | "short" | "area" | "angle" | "ratio";

interface UnitDef { symbol: string; factor: number }

/** Base-unit multiplier per displayed unit. */
export const UNITS: Record<Quantity, Record<UnitSystem, UnitDef>> = {
  length: { imperial: { symbol: "ft", factor: 0.3048 }, metric: { symbol: "m", factor: 1 } },
  short: { imperial: { symbol: "in", factor: 0.0254 }, metric: { symbol: "mm", factor: 0.001 } },
  area: { imperial: { symbol: "ft²", factor: 0.09290304 }, metric: { symbol: "m²", factor: 1 } },
  angle: { imperial: { symbol: "°", factor: 1 }, metric: { symbol: "°", factor: 1 } },
  ratio: { imperial: { symbol: "", factor: 1 }, metric: { symbol: "", factor: 1 } },
};

export type Values = Record<string, string>;
export type Inputs = Record<string, number | string | undefined>;

interface FieldBase {
  id: string;
  label: string;
  hint?: string;
  /** Hide the field (and skip its validation) depending on the other raw values. */
  showIf?: (values: Values) => boolean;
}

export interface NumberField extends FieldBase {
  kind: "number";
  quantity: Quantity;
  default: string;
  /** An empty optional field is left out of the inputs instead of being an error. */
  optional?: boolean;
  /** Bounds in base units. */
  min?: number;
  max?: number;
  /** Reject values equal to `min`. */
  minExclusive?: boolean;
}

export interface SelectField extends FieldBase {
  kind: "select";
  options: { value: string; label: string }[];
  default: string;
}

export type CalcField = NumberField | SelectField;

export interface CalcResult {
  label: string;
  /** Preformatted for display, with units. */
  text: string;
  /** Shown large at the top. */
  primary?: boolean;
  hint?: string;
}

export interface CalcStep { label: string; formula: string }

export interface CalcOutput {
  results: CalcResult[];
  steps: CalcStep[];
  /** Numbers (base units) for the optional diagram. */
  data?: Record<string, number>;
}

export interface Formatter {
  system: UnitSystem;
  number: (v: number, decimals?: number) => string;
  /** Format a base-unit value in the displayed unit, with its symbol. */
  quantity: (q: Quantity, base: number, decimals?: number) => string;
  length: (base: number) => string;
  area: (base: number) => string;
  angle: (deg: number) => string;
}

export function makeFormatter(system: UnitSystem): Formatter {
  const number = (v: number, decimals = 2) => {
    if (!Number.isFinite(v)) return "—";
    const fixed = Math.abs(v).toFixed(decimals);
    const [whole, frac] = fixed.split(".");
    const out = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (frac ? `.${frac}`.replace(/\.?0+$/, "") : "");
    return Number(fixed) === 0 ? "0" : (v < 0 ? "-" : "") + out;
  };
  const quantity = (q: Quantity, base: number, decimals = 2) => {
    const { symbol, factor } = UNITS[q][system];
    return `${number(base / factor, decimals)}${symbol && q !== "angle" ? " " : ""}${symbol}`;
  };
  return {
    system,
    number,
    quantity,
    length: (b) => quantity("length", b, system === "metric" ? 3 : 2),
    area: (b) => quantity("area", b, 2),
    angle: (d) => quantity("angle", d, 2),
  };
}

export interface CalcDefinition {
  fields: CalcField[];
  /** Solve from validated inputs (numbers in base units, selects as strings). */
  compute: (input: Inputs, fmt: Formatter) => CalcOutput;
}

export const defaultValues = (fields: CalcField[]): Values => Object.fromEntries(fields.map((f) => [f.id, f.default]));

/** Parses a typed number; a single comma counts as the decimal separator. Returns NaN when not a plain number. */
export function parseNumber(raw: string): number {
  const s = raw.trim().replace(/^([^.,]*),([^.,]*)$/, "$1.$2");
  return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(s) ? Number(s) : NaN;
}

export const isVisible = (field: CalcField, values: Values) => field.showIf?.(values) ?? true;

export interface ReadResult { inputs: Inputs; errors: Record<string, string> }

/** Validates every visible field and converts numbers to base units. */
export function readInputs(fields: CalcField[], values: Values, system: UnitSystem): ReadResult {
  const inputs: Inputs = {};
  const errors: Record<string, string> = {};
  const fmt = makeFormatter(system);
  for (const f of fields) {
    if (!isVisible(f, values)) continue;
    const raw = values[f.id] ?? "";
    if (f.kind === "select") {
      inputs[f.id] = f.options.some((o) => o.value === raw) ? raw : f.default;
      continue;
    }
    if (raw.trim() === "") {
      if (!f.optional) errors[f.id] = "Enter a number.";
      continue;
    }
    const n = parseNumber(raw);
    if (!Number.isFinite(n)) { errors[f.id] = "Enter a number, like 12 or 12.5."; continue; }
    const base = n * UNITS[f.quantity][system].factor;
    const show = (v: number) => fmt.quantity(f.quantity, v, 4);
    if (f.min !== undefined && (f.minExclusive ? base <= f.min : base < f.min)) {
      errors[f.id] = f.minExclusive ? `Must be greater than ${show(f.min)}.` : `Must be at least ${show(f.min)}.`;
    } else if (f.max !== undefined && base > f.max) errors[f.id] = `Must be at most ${show(f.max)}.`;
    else inputs[f.id] = base;
  }
  return { inputs, errors };
}

/** Re-expresses typed lengths and areas in another unit system so the physical size stays the same. */
export function convertValues(fields: CalcField[], values: Values, from: UnitSystem, to: UnitSystem): Values {
  const out = { ...values };
  for (const f of fields) {
    if (f.kind !== "number") continue;
    const n = parseNumber(values[f.id] ?? "");
    if (!Number.isFinite(n)) continue;
    const { factor: a } = UNITS[f.quantity][from];
    const { factor: b } = UNITS[f.quantity][to];
    if (a !== b) out[f.id] = String(Number(((n * a) / b).toPrecision(6)));
  }
  return out;
}

/** Default values typed for another unit system. */
export const defaultsFor = (fields: CalcField[], system: UnitSystem): Values => convertValues(fields, defaultValues(fields), "imperial", system);
