import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { PAPERS, layoutDocument } from "./printable";
import { autoSeat, autoTableCount, buildSeatingSpec, parseGuests, seatOf, splitLine, summarize, type Guest } from "./seating";

const mono = { width: (t: string, size: number) => t.length * size * 0.5 };
const make = (n: number, groupOf: (i: number) => string = () => ""): Guest[] => Array.from({ length: n }, (_, i) => ({ id: i + 1, name: `Guest ${String(i + 1).padStart(3, "0")}`, group: groupOf(i), table: null }));

describe("parseGuests", () => {
  it("reads one name per line and skips blanks and a header", () => {
    const { guests } = parseGuests("Name,Group\n\nAnna Lee\r\n  Bob   Ray  \n");
    assert.deepEqual(guests, [{ name: "Anna Lee", group: "" }, { name: "Bob Ray", group: "" }]);
  });
  it("reads a group column, quoted commas and tabs", () => {
    const { guests } = parseGuests('"Lee, Anna",Smiths\nBob\tSmiths\n"Say ""hi""",');
    assert.deepEqual(guests, [{ name: "Lee, Anna", group: "Smiths" }, { name: "Bob", group: "Smiths" }, { name: 'Say "hi"', group: "" }]);
  });
  it("keeps non-Latin names and a BOM-prefixed file", () => {
    assert.deepEqual(parseGuests("\uFEFFআনিকা\nأحمد علي").guests.map((g) => g.name), ["আনিকা", "أحمد علي"]);
  });
  it("keeps two guests with the same name", () => assert.equal(parseGuests("Sam Lee\nSam Lee").guests.length, 2));
  it("caps the list and reports it", () => {
    const r = parseGuests(Array.from({ length: 600 }, (_, i) => `G${i}`).join("\n"));
    assert.equal(r.guests.length, 500);
    assert.ok(r.truncated);
  });
  it("empty input gives no guests", () => assert.deepEqual(parseGuests("  \n\n").guests, []));
  it("splitLine handles an unterminated quote without throwing", () => assert.deepEqual(splitLine('"abc,def'), ["abc,def"]));
});

describe("autoSeat", () => {
  it("150 guests at 10 per table: nobody lost or duplicated, no table over capacity", () => {
    const guests = make(150, (i) => (i < 60 ? `Party ${Math.floor(i / 4)}` : ""));
    const tables = autoTableCount(150, 10);
    assert.equal(tables, 15);
    const seated = autoSeat(guests, tables, 10);
    assert.equal(seated.length, 150);
    assert.deepEqual(seated.map((g) => g.id), guests.map((g) => g.id));
    assert.ok(seated.every((g) => seatOf(g, tables) !== null));
    const s = summarize(seated, tables, 10);
    assert.equal(s.unseated, 0);
    assert.deepEqual(s.overfull, []);
    assert.equal(s.counts.reduce((a, b) => a + b, 0), 150);
    assert.ok(s.counts.every((c) => c === 10));
  });
  it("keeps each group together when it fits", () => {
    const guests = make(18, (i) => `Party ${Math.floor(i / 3)}`);
    const seated = autoSeat(guests, 3, 6);
    for (let p = 0; p < 6; p++) assert.equal(new Set(seated.filter((g) => g.group === `Party ${p}`).map((g) => g.table)).size, 1);
  });
  it("groups match ignoring case", () => {
    const seated = autoSeat([{ id: 1, name: "A", group: "Kim", table: null }, { id: 2, name: "B", group: "kim", table: null }, ...make(6).map((g) => ({ ...g, id: g.id + 10 }))], 2, 4);
    assert.equal(seated[0].table, seated[1].table);
  });
  it("splits a group larger than a table", () => {
    const seated = autoSeat(make(12, () => "Big family"), 2, 6);
    assert.deepEqual(summarize(seated, 2, 6).counts, [6, 6]);
  });
  it("leaves the extra guests unseated when tables are full", () => {
    const seated = autoSeat(make(10), 2, 4);
    const s = summarize(seated, 2, 4);
    assert.deepEqual(s.counts, [4, 4]);
    assert.equal(s.unseated, 2);
  });
  it("no guests and one seat per table are fine", () => {
    assert.deepEqual(autoSeat([], 1, 8), []);
    assert.deepEqual(summarize(autoSeat(make(3), 3, 1), 3, 1).counts, [1, 1, 1]);
  });
  it("a table number past the table count counts as unseated; overfull tables are reported", () => {
    const guests: Guest[] = [{ id: 1, name: "A", group: "", table: 5 }, { id: 2, name: "B", group: "", table: 1 }, { id: 3, name: "C", group: "", table: 1 }];
    assert.deepEqual(summarize(guests, 2, 1), { counts: [2, 0], unseated: 1, overfull: [1] });
  });
});

describe("buildSeatingSpec", () => {
  it("lists every guest once per table and once in the A-Z list across several pages", () => {
    const guests = autoSeat(make(150), 15, 10);
    const spec = buildSeatingSpec("Wedding", guests, 15, 10);
    const { pages } = layoutDocument({ ...spec, paper: PAPERS[0] }, mono);
    assert.ok(pages.length >= 4);
    const texts = pages.flatMap((p) => p.items.flatMap((i) => (i.kind === "text" ? [i.text] : [])));
    for (const g of guests) assert.equal(texts.filter((t) => t === g.name).length, 2, g.name);
    assert.equal(texts.filter((t) => /^Table \d+ \(10 of 10 seats\)$/.test(t)).length, 15);
  });
  it("the find-your-table list shows the right table and a dash for unseated guests", () => {
    const guests: Guest[] = [{ id: 1, name: "Zed", group: "", table: 2 }, { id: 2, name: "Amy", group: "", table: null }];
    const spec = buildSeatingSpec("", guests, 2, 4);
    const last = spec.blocks[spec.blocks.length - 1];
    assert.ok(last.type === "table");
    assert.deepEqual(last.rows, [["Amy", "—"], ["Zed", "2"]]);
  });
});
