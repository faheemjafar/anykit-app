import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { TAG_LENGTHS, THEMES, TONES, clanSource, clanTag } from "./clan-name";
import { isBlocked } from "./blocklist";
import { generateNames, nameKey, validateSource } from "./name-generator";

describe("clanTag", () => {
  it("uses initials of the words", () => {
    assert.equal(clanTag("Savage Wolf Legion", 4), "[SWL]");
    assert.equal(clanTag("Iron Dragon Syndicate", 5), "[IDS]");
  });
  it("skips filler words", () => {
    assert.equal(clanTag("The Iron Wolves", 4), "[IW]");
    assert.equal(clanTag("Order of the Raven", 3), "[OR]");
  });
  it("keeps two initials as they are", () => assert.equal(clanTag("Iron Wolves", 4), "[IW]"));
  it("cuts initials to the maximum length", () => assert.equal(clanTag("Q B C D E F G", 5), "[QBCDE]"));
  it("builds a one-word tag from the first letter and consonants", () => {
    assert.equal(clanTag("Thunder", 3), "[THN]");
    assert.equal(clanTag("Ashes", 3), "[ASH]");
  });
  it("never exceeds the maximum length", () => {
    for (const max of [3, 4, 5]) for (const name of ["Fox", "A B C D E F G", "Savage Wolf Legion", "Ee", "Aaa Eee"]) assert.ok(Array.from(clanTag(name, max)).length - 2 <= max, `${name} ${max}`);
  });
  it("gives no tag when nothing usable remains", () => {
    assert.equal(clanTag("", 4), "");
    assert.equal(clanTag("The of", 4), "");
    assert.equal(clanTag("X", 4), "");
  });
  it("handles non-Latin names", () => assert.equal(clanTag("বাঘ দল", 3), "[বদ]"));
  it("never returns a blocked tag", () => {
    for (const name of ["Super Evil Xenos", "Big Ass Ten", "Sad Eagle X"]) assert.ok(!isBlocked(clanTag(name, 3).replace(/[[\]]/g, "")), name);
  });
});

describe("clanSource", () => {
  for (const t of THEMES) {
    for (const o of TONES) {
      const source = clanSource({ theme: t.value, tone: o.value });
      it(`${t.value} / ${o.value} has valid word lists`, () => assert.deepEqual(validateSource(source), []));
      for (const keyword of ["", "Ember"]) {
        it(`${t.value} / ${o.value} gives 100 clean unique names with a usable tag at every length${keyword ? " with a keyword" : ""}`, () => {
          const { names, exhausted } = generateNames(source, { count: 100, keyword });
          assert.equal(names.length, 100);
          assert.equal(exhausted, false);
          assert.equal(new Set(names.map(nameKey)).size, 100, "duplicates");
          for (const n of names) {
            assert.ok(n.trim() && n === n.trim() && !/[{}]|\s{2}|undefined/.test(n), `bad name "${n}"`);
            assert.ok(!isBlocked(n), `blocked "${n}"`);
            if (keyword) assert.ok(n.includes(keyword), `keyword missing in "${n}"`);
            for (const len of TAG_LENGTHS) {
              const tag = clanTag(n, Number(len.value));
              const inner = tag.slice(1, -1);
              assert.ok(/^\[\S+\]$/.test(tag), `no tag for "${n}" at ${len.value}`);
              assert.ok(Array.from(inner).length >= 2 && Array.from(inner).length <= Number(len.value), `"${n}" -> ${tag}`);
              assert.ok(!isBlocked(inner), `blocked tag ${tag} for "${n}"`);
            }
          }
        });
      }
    }
  }
  it("falls back to defaults for an unknown theme or tone", () => assert.deepEqual(validateSource(clanSource({ theme: "zzz", tone: "zzz" })), []));
});
