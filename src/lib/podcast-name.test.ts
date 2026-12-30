import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { TOPICS, TONES, podcastSource } from "./podcast-name";
import { isBlocked } from "./blocklist";
import { generateNames, nameKey, validateSource } from "./name-generator";

describe("podcastSource", () => {
  for (const t of TOPICS) {
    for (const o of TONES) {
      const source = podcastSource({ topic: t.value, tone: o.value });
      it(`${t.value} / ${o.value} has valid word lists`, () => assert.deepEqual(validateSource(source), []));
      for (const keyword of ["", "Garden"]) {
        it(`${t.value} / ${o.value} gives 100 clean unique names${keyword ? " with a keyword" : ""}`, () => {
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
  it("falls back to defaults for unknown genre or mood", () => assert.deepEqual(validateSource(podcastSource({ topic: "zzz", tone: "zzz" })), []));
});
