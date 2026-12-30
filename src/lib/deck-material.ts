import type { CalcDefinition, CalcField, CalcOutput, Formatter, Inputs } from "./calculator";

export const deckFields: CalcField[] = [
  { kind: "number", id: "length", label: "Deck length (along the house)", quantity: "length", default: "16", min: 0, minExclusive: true, max: 200, hint: "Boards run in this direction." },
  { kind: "number", id: "width", label: "Deck width (out from the house)", quantity: "length", default: "12", min: 0, minExclusive: true, max: 200, hint: "Joists run in this direction." },
  { kind: "number", id: "boardWidth", label: "Board width", quantity: "short", default: "5.5", min: 0, minExclusive: true, max: 0.5, hint: "Actual width: a 5/4×6 board is 5.5 in (140 mm)." },
  { kind: "number", id: "gap", label: "Gap between boards", quantity: "short", default: "0.125", min: 0, max: 0.05 },
  { kind: "number", id: "boardLength", label: "Board length (as sold)", quantity: "length", default: "12", min: 0, minExclusive: true, max: 20 },
  { kind: "number", id: "joistSpacing", label: "Joist spacing (centre to centre)", quantity: "short", default: "16", min: 0, minExclusive: true, max: 1 },
  { kind: "number", id: "joistLength", label: "Joist length (as sold)", quantity: "length", default: "12", min: 0, minExclusive: true, max: 20 },
  { kind: "number", id: "waste", label: "Waste allowance (%)", quantity: "ratio", default: "10", min: 0, max: 50, hint: "Covers cuts, defects and mistakes. Applied to boards and screws." },
  { kind: "number", id: "screws", label: "Screws per board at each joist", quantity: "ratio", default: "2", min: 1, max: 6 },
  { kind: "number", id: "boardPrice", label: "Price per board", quantity: "ratio", default: "", optional: true, min: 0, hint: "Optional. Fill in any prices to get a cost." },
  { kind: "number", id: "joistPrice", label: "Price per joist", quantity: "ratio", default: "", optional: true, min: 0 },
  { kind: "number", id: "screwPrice", label: "Price per 100 screws", quantity: "ratio", default: "", optional: true, min: 0 },
];

export interface DeckInput {
  length: number;
  width: number;
  boardWidth: number;
  gap: number;
  boardLength: number;
  joistSpacing: number;
  joistLength: number;
  /** Percentage, e.g. 10. */
  waste: number;
  screwsPerCrossing: number;
}

export interface DeckSolution {
  rows: number;
  piecesPerRow: number;
  boardsNet: number;
  boards: number;
  joistPositions: number;
  piecesPerJoist: number;
  joists: number;
  crossings: number;
  screws: number;
  area: number;
}

/** Rounds up, ignoring floating-point noise (16 ft / 16 in must be 12, not 13). */
export const ceilClean = (x: number) => Math.ceil(x - 1e-9);

/** Lengths in any one consistent unit. Boards run along `length`, joists along `width`. */
export function solveDeck(i: DeckInput): DeckSolution {
  const rows = ceilClean(i.width / (i.boardWidth + i.gap));
  const piecesPerRow = ceilClean(i.length / i.boardLength);
  const boardsNet = rows * piecesPerRow;
  const withWaste = (n: number) => ceilClean((n * (100 + i.waste)) / 100);
  const joistPositions = ceilClean(i.length / i.joistSpacing) + 1;
  const piecesPerJoist = ceilClean(i.width / i.joistLength);
  const crossings = rows * joistPositions;
  return {
    rows,
    piecesPerRow,
    boardsNet,
    boards: withWaste(boardsNet),
    joistPositions,
    piecesPerJoist,
    joists: joistPositions * piecesPerJoist,
    crossings,
    screws: withWaste(crossings * i.screwsPerCrossing),
    area: i.length * i.width,
  };
}

const num = (input: Inputs, id: string) => (typeof input[id] === "number" ? (input[id] as number) : undefined);

export function computeDeck(input: Inputs, fmt: Formatter): CalcOutput {
  const get = (id: string) => num(input, id) ?? 0;
  const d: DeckInput = {
    length: get("length"),
    width: get("width"),
    boardWidth: get("boardWidth"),
    gap: get("gap"),
    boardLength: get("boardLength"),
    joistSpacing: get("joistSpacing"),
    joistLength: get("joistLength"),
    waste: get("waste"),
    screwsPerCrossing: get("screws"),
  };
  const s = solveDeck(d);
  const { number: n, quantity: q } = fmt;
  const short = (v: number) => q("short", v, fmt.system === "metric" ? 1 : 3);

  const boardPrice = num(input, "boardPrice");
  const joistPrice = num(input, "joistPrice");
  const screwPrice = num(input, "screwPrice");
  const lines = [
    boardPrice === undefined ? undefined : { label: "Boards", cost: s.boards * boardPrice, formula: `${n(s.boards, 0)} × ${n(boardPrice)}` },
    joistPrice === undefined ? undefined : { label: "Joists", cost: s.joists * joistPrice, formula: `${n(s.joists, 0)} × ${n(joistPrice)}` },
    screwPrice === undefined ? undefined : { label: "Screws", cost: (s.screws / 100) * screwPrice, formula: `${n(s.screws, 0)} ÷ 100 × ${n(screwPrice)}` },
  ].filter((l): l is { label: string; cost: number; formula: string } => l !== undefined);
  const total = lines.reduce((sum, l) => sum + l.cost, 0);

  const results = [
    { label: "Deck boards", text: n(s.boards, 0), primary: true, hint: `${n(s.boardsNet, 0)} + ${n(d.waste)}% waste` },
    { label: "Joists", text: n(s.joists, 0), primary: true, hint: s.piecesPerJoist > 1 ? `${n(s.joistPositions, 0)} positions × ${n(s.piecesPerJoist, 0)} pieces` : undefined },
    { label: "Screws", text: n(s.screws, 0), primary: true, hint: `${n(s.crossings * d.screwsPerCrossing, 0)} + ${n(d.waste)}% waste` },
    { label: "Deck area", text: fmt.area(s.area) },
    { label: "Board rows", text: n(s.rows, 0), hint: `${n(s.piecesPerRow, 0)} ${s.piecesPerRow === 1 ? "board" : "boards"} per row` },
    ...lines.map((l) => ({ label: `${l.label} cost`, text: n(l.cost), hint: l.formula })),
    ...(lines.length ? [{ label: "Total cost", text: n(total), primary: true, hint: "Before tax and delivery" }] : []),
  ];

  const steps = [
    { label: "Board rows", formula: `width ÷ (board width + gap) = ${fmt.length(d.width)} ÷ (${short(d.boardWidth)} + ${short(d.gap)}) = ${n(s.rows, 0)} rows (rounded up)` },
    { label: "Boards per row", formula: `length ÷ board length = ${fmt.length(d.length)} ÷ ${fmt.length(d.boardLength)} = ${n(s.piecesPerRow, 0)} (rounded up)` },
    { label: "Deck boards", formula: `${n(s.rows, 0)} × ${n(s.piecesPerRow, 0)} = ${n(s.boardsNet, 0)}, plus ${n(d.waste)}% waste = ${n(s.boards, 0)} (rounded up)` },
    { label: "Joist positions", formula: `length ÷ spacing + 1 = ${fmt.length(d.length)} ÷ ${short(d.joistSpacing)} + 1 = ${n(s.joistPositions, 0)} (rounded up)` },
    { label: "Joists", formula: `${n(s.joistPositions, 0)} × ceil(${fmt.length(d.width)} ÷ ${fmt.length(d.joistLength)}) = ${n(s.joists, 0)}` },
    { label: "Screws", formula: `rows × joists × ${n(d.screwsPerCrossing, 0)} = ${n(s.rows, 0)} × ${n(s.joistPositions, 0)} × ${n(d.screwsPerCrossing, 0)} = ${n(s.crossings * d.screwsPerCrossing, 0)}, plus ${n(d.waste)}% waste = ${n(s.screws, 0)}` },
    ...(lines.length ? [{ label: "Cost", formula: `${lines.map((l) => `${l.formula} = ${n(l.cost)}`).join(" + ")} = ${n(total)}` }] : []),
  ];

  return { results, steps, data: { length: d.length, width: d.width, joists: s.joistPositions, rows: s.rows, spacing: d.joistSpacing } };
}

export const deckCalculator: CalcDefinition = { fields: deckFields, compute: computeDeck };
