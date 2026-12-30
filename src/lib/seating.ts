import { FILL, MUTED, type Block, type DocumentSpec, type TableRow } from "./printable";

export interface Guest {
  id: number;
  name: string;
  group: string;
  /** 1-based table number; null when unseated. */
  table: number | null;
}

export interface ParsedGuest { name: string; group: string }

export const MAX_GUESTS = 500;
export const MAX_NAME = 80;

const clean = (s: string) => s.replace(/\s+/g, " ").trim().slice(0, MAX_NAME);

/** Splits one CSV or tab-separated line; quoted cells may hold commas and doubled quotes. */
export function splitLine(line: string): string[] {
  const cells: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quoted) {
      if (c === '"' && line[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"' && cell === "") quoted = true;
    else if (c === "," || c === "\t") { cells.push(cell); cell = ""; }
    else cell += c;
  }
  cells.push(cell);
  return cells;
}

/** One guest per line: `Name` or `Name, Group`. A header row ("Name, Group") is skipped. */
export function parseGuests(text: string): { guests: ParsedGuest[]; truncated: boolean } {
  const guests: ParsedGuest[] = [];
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/);
  let first = true;
  for (const line of lines) {
    if (line.trim() === "") continue;
    const [rawName = "", rawGroup = ""] = splitLine(line);
    const name = clean(rawName);
    const isHeader = first && /^(guests?|names?|full name|guest name)$/i.test(name);
    first = false;
    if (isHeader || name === "") continue;
    guests.push({ name, group: clean(rawGroup) });
  }
  return { guests: guests.slice(0, MAX_GUESTS), truncated: guests.length > MAX_GUESTS };
}

export const autoTableCount = (guests: number, seats: number) => Math.max(1, Math.ceil(guests / Math.max(1, seats)));

/** The table a guest really sits at: a table number beyond the current count means unseated. */
export const seatOf = (g: Guest, tableCount: number) => (g.table !== null && g.table >= 1 && g.table <= tableCount ? g.table : null);

/**
 * Seats everyone from scratch. Groups (same label, ignoring case) stay together where a table has room,
 * largest first into the tightest table that fits; a group too big for any table is split across the
 * emptiest tables; guests without a group fill the gaps. Anyone left over when the tables are full stays unseated.
 */
export function autoSeat(guests: Guest[], tableCount: number, seats: number): Guest[] {
  const free = Array.from({ length: tableCount }, () => seats);
  const placed = new Map<number, number>();
  const groups = new Map<string, Guest[]>();
  const singles: Guest[] = [];
  for (const g of guests) {
    if (g.group === "") singles.push(g);
    else groups.set(g.group.toLowerCase(), [...(groups.get(g.group.toLowerCase()) ?? []), g]);
  }
  const place = (g: Guest, t: number) => { placed.set(g.id, t + 1); free[t]--; };
  const emptiest = () => free.reduce((best, f, i) => (f > free[best] ? i : best), 0);

  for (const members of [...groups.values()].sort((a, b) => b.length - a.length)) {
    let fit = -1;
    free.forEach((f, i) => { if (f >= members.length && (fit < 0 || f < free[fit])) fit = i; });
    if (fit >= 0) { members.forEach((g) => place(g, fit)); continue; }
    for (const g of members) {
      const t = emptiest();
      if (free[t] > 0) place(g, t);
    }
  }
  for (const g of singles) {
    const t = free.findIndex((f) => f > 0);
    if (t < 0) break;
    place(g, t);
  }
  return guests.map((g) => ({ ...g, table: placed.get(g.id) ?? null }));
}

export interface SeatingSummary {
  counts: number[];
  unseated: number;
  /** 1-based numbers of tables with more guests than seats. */
  overfull: number[];
}

export function summarize(guests: Guest[], tableCount: number, seats: number): SeatingSummary {
  const counts = Array.from({ length: tableCount }, () => 0);
  let unseated = 0;
  for (const g of guests) {
    const t = seatOf(g, tableCount);
    if (t === null) unseated++;
    else counts[t - 1]++;
  }
  return { counts, unseated, overfull: counts.flatMap((c, i) => (c > seats ? [i + 1] : [])) };
}

const byName = (a: Guest, b: Guest) => a.name.localeCompare(b.name) || a.id - b.id;

export function buildSeatingSpec(title: string, guests: Guest[], tableCount: number, seats: number): Omit<DocumentSpec, "paper"> {
  const rows: (string[] | TableRow)[] = [];
  for (let t = 1; t <= tableCount; t++) {
    const here = guests.filter((g) => seatOf(g, tableCount) === t).sort(byName);
    rows.push({ cells: [`Table ${t} (${here.length} of ${seats} seats)`], span: true, bold: true, fill: FILL, keepWithNext: true });
    if (here.length === 0) rows.push(["", "(empty)", ""]);
    here.forEach((g, i) => rows.push([String(i + 1), g.name, g.group]));
  }
  const unseated = guests.filter((g) => seatOf(g, tableCount) === null).sort(byName);
  if (unseated.length) {
    rows.push({ cells: [`Not seated (${unseated.length})`], span: true, bold: true, fill: FILL, keepWithNext: true });
    unseated.forEach((g, i) => rows.push([String(i + 1), g.name, g.group]));
  }

  const blocks: Block[] = [
    { type: "text", text: title.trim() || "Seating chart", style: { size: 22, bold: true } },
    { type: "text", text: `${guests.length} ${guests.length === 1 ? "guest" : "guests"} · ${tableCount} ${tableCount === 1 ? "table" : "tables"}`, style: { color: MUTED }, space: 14 },
    { type: "table", space: 12, columns: [{ header: "#", width: 0.6 }, { header: "Guest", width: 4 }, { header: "Party / group", width: 3 }], rows },
    { type: "pageBreak" },
    { type: "text", text: "Find your table", style: { size: 18, bold: true }, space: 10 },
    {
      type: "table",
      columns: [{ header: "Guest", width: 4 }, { header: "Table", width: 1.2 }],
      rows: [...guests].sort(byName).map((g) => [g.name, seatOf(g, tableCount)?.toString() ?? "—"]),
    },
  ];
  return { blocks, runningHeader: title.trim() || "Seating chart", pageNumbers: true };
}
