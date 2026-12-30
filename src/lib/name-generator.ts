// Pure logic for the name generator engine (UI: src/components/tool/name-generator.tsx).
// A source is word lists plus patterns like "The {adj} {noun:plural}".
import { randomInt } from "./random";
import { isBlocked } from "./blocklist";

/** Picks an integer in [0, max). Injectable so tests can be deterministic. */
export type Rng = (max: number) => number;
export const secureRng: Rng = (max) => randomInt(0, max - 1);

export interface NamePattern {
  /** Slots look like {adj}, {noun:plural} or {keyword}. */
  template: string;
  weight?: number;
}

export interface NameSource {
  /** Entries are "Wolf" or "Wolf|Wolves" when the plural is irregular. */
  lists: Record<string, string[]>;
  patterns: NamePattern[];
}

export interface NameOptions {
  count: number;
  keyword?: string;
  maxLength?: number;
  /** Exact number of words. */
  words?: number;
  /** Only names starting with this letter. */
  startsWith?: string;
  /** Names to avoid (the shortlist); compared ignoring case and punctuation. */
  exclude?: Iterable<string>;
  rng?: Rng;
}

export interface NameResult {
  names: string[];
  /** Fewer names than asked for: the filters leave too few unique combinations. */
  exhausted: boolean;
}

const SLOT = /\{(\w+)(?::(plural))?\}/g;
const KEYWORD_MAX = 24;

/** Case, spacing and punctuation-insensitive key used to spot duplicates. */
export const nameKey = (name: string) => name.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, "");

export function pluralize(word: string): string {
  if (/[^aeiou]y$/i.test(word)) return `${word.slice(0, -1)}ies`;
  if (/(s|x|z|ch|sh)$/i.test(word)) return `${word}es`;
  return `${word}s`;
}

const titleCase = (text: string) => text.replace(/(^|[\s&'-])(\p{L})/gu, (_, sep: string, ch: string) => sep + ch.toUpperCase());

/** Cleans a user keyword. Returns "" when nothing usable is left and null when it is blocked. */
export function cleanKeyword(raw: string): string | null {
  const keyword = raw.replace(/[^\p{L}\p{M}\p{N} '&-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, KEYWORD_MAX).trim();
  return isBlocked(keyword) ? null : titleCase(keyword);
}

function renderTemplate(template: string, lists: Record<string, string[]>, keyword: string, rng: Rng): string {
  return template.replace(SLOT, (_, slot: string, mod?: string) => {
    if (slot === "keyword") return keyword;
    const list = lists[slot];
    const [singular, plural] = list[rng(list.length)].split("|");
    return mod === "plural" ? plural ?? pluralize(singular) : singular;
  });
}

/** Problems that would make a source produce broken names (unknown slots, empty lists, blocked or duplicate entries). */
export function validateSource({ lists, patterns }: NameSource): string[] {
  const problems: string[] = [];
  for (const [name, list] of Object.entries(lists)) {
    if (list.length === 0) problems.push(`list "${name}" is empty`);
    const seen = new Set<string>();
    for (const entry of list) {
      if (entry !== entry.trim() || !entry) problems.push(`list "${name}" has a blank or untrimmed entry "${entry}"`);
      if (isBlocked(entry)) problems.push(`list "${name}" has a blocked entry "${entry}"`);
      const key = nameKey(entry.split("|")[0]);
      if (seen.has(key)) problems.push(`list "${name}" repeats "${entry}"`);
      seen.add(key);
    }
  }
  for (const { template } of patterns) {
    for (const [, slot] of template.matchAll(SLOT)) if (slot !== "keyword" && !lists[slot]) problems.push(`pattern "${template}" uses unknown list "${slot}"`);
  }
  return problems;
}

/** Generates unique, filtered, non-blocked names with secure randomness. */
export function generateNames(source: NameSource, options: NameOptions): NameResult {
  const { count, maxLength, words, startsWith, rng = secureRng } = options;
  const keyword = options.keyword ?? "";
  const withKeyword = source.patterns.filter((p) => p.template.includes("{keyword}"));
  const patterns = keyword ? (withKeyword.length > 0 ? withKeyword : source.patterns) : source.patterns.filter((p) => !withKeyword.includes(p));
  const total = patterns.reduce((sum, p) => sum + (p.weight ?? 1), 0);
  const seen = new Set<string>(Array.from(options.exclude ?? [], nameKey));
  const keywordWords = new Set(keyword.split(" ").map(nameKey).filter(Boolean));
  const first = startsWith?.trim().toLowerCase();
  const names: string[] = [];

  const pick = () => {
    let n = rng(total);
    return patterns.find((p) => (n -= p.weight ?? 1) < 0)!;
  };

  for (let attempts = 0; names.length < count && patterns.length > 0 && attempts < count * 80 + 400; attempts++) {
    const name = renderTemplate(pick().template, source.lists, keyword, rng).replace(/\s+/g, " ").trim();
    const parts = name.split(" ");
    const key = nameKey(name);
    const rest = (keyword ? name.replace(keyword, " ") : name).split(" ").map(nameKey).filter(Boolean);
    if (!key || seen.has(key)) continue;
    if (new Set(rest).size < rest.length || rest.some((w) => keywordWords.has(w))) continue;
    if (maxLength && name.length > maxLength) continue;
    if (words && parts.length !== words) continue;
    if (first && !name.toLowerCase().startsWith(first)) continue;
    if (isBlocked(name)) continue;
    seen.add(key);
    names.push(name);
  }
  return { names, exhausted: names.length < count };
}
