import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isBlocked } from "./blocklist";
import { cleanKeyword, generateNames, nameKey, pluralize, validateSource, type NameSource, type Rng } from "./name-generator";

/** Always picks the first entry of every list and pattern. */
const first: Rng = () => 0;

/** Small seeded generator (mulberry32), so every combination of a small source gets visited. */
const counter = (): Rng => {
  let a = 12345;
  return (max) => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * max);
  };
};

describe("pluralize", () => {
  it("handles regular endings", () => {
    assert.equal(pluralize("Ghost"), "Ghosts");
    assert.equal(pluralize("Party"), "Parties");
    assert.equal(pluralize("Box"), "Boxes");
    assert.equal(pluralize("Church"), "Churches");
    assert.equal(pluralize("Boy"), "Boys");
  });
});

describe("generateNames", () => {
  const source: NameSource = { lists: { adj: ["Red"], noun: ["Wolf|Wolves"] }, patterns: [{ template: "The {adj} {noun:plural}" }] };

  it("renders slots and explicit plurals", () => {
    assert.deepEqual(generateNames(source, { count: 1, rng: first }).names, ["The Red Wolves"]);
  });
  it("uses the singular form without :plural", () => {
    assert.deepEqual(generateNames({ ...source, patterns: [{ template: "{adj} {noun}" }] }, { count: 1, rng: first }).names, ["Red Wolf"]);
  });
  it("uses only keyword patterns when a keyword is given, and none otherwise", () => {
    const s: NameSource = { lists: { noun: ["Wolf"] }, patterns: [{ template: "{noun}" }, { template: "{keyword} {noun}" }] };
    assert.deepEqual(generateNames(s, { count: 1, keyword: "Storm Front", rng: first }).names, ["Storm Front Wolf"]);
    assert.deepEqual(generateNames(s, { count: 1, rng: first }).names, ["Wolf"]);
  });
  it("reports exhaustion instead of looping or repeating", () => {
    const r = generateNames({ lists: { a: ["X", "Y"] }, patterns: [{ template: "{a}" }] }, { count: 5, rng: counter() });
    assert.deepEqual(r.names.sort(), ["X", "Y"]);
    assert.equal(r.exhausted, true);
  });
  it("skips excluded names ignoring case and punctuation", () => {
    const r = generateNames({ lists: { a: ["X Y", "Z"] }, patterns: [{ template: "{a}" }] }, { count: 2, exclude: ["x-y"], rng: counter() });
    assert.deepEqual(r.names, ["Z"]);
    assert.equal(r.exhausted, true);
  });
  it("rejects names that repeat a word", () => {
    assert.deepEqual(generateNames({ lists: { a: ["Wolf"] }, patterns: [{ template: "{a} & {a}" }] }, { count: 1, rng: first }).names, []);
  });
  it("accepts a keyword that repeats its own word, but not one that repeats a generated word", () => {
    const s: NameSource = { lists: { noun: ["Wolf", "Raven"] }, patterns: [{ template: "{keyword} {noun}" }] };
    assert.deepEqual(generateNames(s, { count: 2, keyword: "Go Go", rng: counter() }).names.sort(), ["Go Go Raven", "Go Go Wolf"]);
    assert.deepEqual(generateNames(s, { count: 2, keyword: "Wolf", rng: counter() }).names, ["Wolf Raven"]);
  });
  it("applies length, word count and first-letter filters", () => {
    const s: NameSource = { lists: { a: ["Ant", "Bear", "Crocodile"] }, patterns: [{ template: "{a}" }, { template: "The {a}" }] };
    const all = (o: object) => generateNames(s, { count: 20, rng: counter(), ...o }).names.sort();
    assert.deepEqual(all({ maxLength: 4 }), ["Ant", "Bear"]);
    assert.deepEqual(all({ words: 1 }), ["Ant", "Bear", "Crocodile"]);
    assert.deepEqual(all({ words: 2, startsWith: "t" }), ["The Ant", "The Bear", "The Crocodile"]);
    assert.deepEqual(all({ startsWith: "B" }), ["Bear"]);
  });
  it("never returns a blocked name", () => {
    const r = generateNames({ lists: { a: ["Shit", "Wolf"] }, patterns: [{ template: "{a} Band" }] }, { count: 2, rng: counter() });
    assert.deepEqual(r.names, ["Wolf Band"]);
  });
});

describe("cleanKeyword", () => {
  it("tidies and title-cases", () => {
    assert.equal(cleanKeyword("  storm   front!! "), "Storm Front");
    assert.equal(cleanKeyword("rock'n'roll"), "Rock'N'Roll");
    assert.equal(cleanKeyword("<b>"), "B");
    assert.equal(cleanKeyword("???"), "");
    assert.equal(cleanKeyword("a".repeat(60))?.length, 24);
  });
  it("returns null for blocked words", () => {
    assert.equal(cleanKeyword("shit"), null);
    assert.equal(cleanKeyword("sh1t storm"), null);
  });
  it("keeps non-Latin keywords", () => assert.equal(cleanKeyword("ঝড়"), "ঝড়"));
});

describe("isBlocked", () => {
  it("blocks profanity, evasions and hate-group terms", () => {
    for (const bad of ["shit storm", "sh1t storm", "Nazi Wolves", "Hitler Youth"]) assert.equal(isBlocked(bad), true, bad);
  });
  it("allows innocent names containing blocked substrings", () => {
    for (const ok of ["Classic Rock", "Assassin", "Scunthorpe", "The Black Wolves"]) assert.equal(isBlocked(ok), false, ok);
  });
});

describe("validateSource", () => {
  it("flags unknown slots, empty lists, blocked, duplicate and untrimmed entries", () => {
    const problems = validateSource({ lists: { a: ["X", "x", " Y", "shit"], b: [] }, patterns: [{ template: "{a} {zzz}" }] });
    assert.equal(problems.length, 5);
  });
});

describe("nameKey", () => {
  it("ignores case, spaces and punctuation", () => assert.equal(nameKey("The Wolves & Co."), nameKey("the wolves co")));
});
