import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { GENRES, MOODS, bandSource } from "./band-name";
import { isBlocked } from "./blocklist";
import { generateNames, nameKey, validateSource } from "./name-generator";

describe("bandSource", () => {
  for (const g of GENRES) {
    for (const m of MOODS) {
      const source = bandSource({ genre: g.value, mood: m.value });
      it(`${g.value} / ${m.value} has valid word lists`, () => assert.deepEqual(validateSource(source), []));
      for (const keyword of ["", "Storm"]) {
        it(`${g.value} / ${m.value} gives 100 clean unique names${keyword ? " with a keyword" : ""}`, () => {
          const { names, exhausted } = generateNames(source, { count: 100, keyword });
          assert.equal(names.length, 100);
          assert.equal(exhausted, false);
          assert.equal(new Set(names.map(nameKey)).size, 100, "duplicates");
          for (const n of names) {
            assert.ok(n.trim() && n === n.trim(), `blank or untrimmed "${n}"`);
            assert.ok(!/[{}]|\s{2}|undefined/.test(n), `unresolved slot in "${n}"`);
            assert.ok(!isBlocked(n), `blocked "${n}"`);
            if (keyword) assert.ok(n.includes(keyword), `keyword missing in "${n}"`);
          }
        });
      }
    }
  }
  it("falls back to defaults for unknown genre or mood", () => assert.deepEqual(validateSource(bandSource({ genre: "zzz", mood: "zzz" })), []));
});
