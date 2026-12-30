import { isBlocked } from "./blocklist";
import type { NameSource } from "./name-generator";

export const THEMES = [
  { value: "warrior", label: "Warriors" },
  { value: "fantasy", label: "Fantasy" },
  { value: "scifi", label: "Sci-fi" },
  { value: "pirate", label: "Pirates" },
  { value: "shadow", label: "Shadows" },
  { value: "elemental", label: "Elements" },
] as const;

export const TONES = [
  { value: "fierce", label: "Fierce" },
  { value: "elite", label: "Elite" },
  { value: "playful", label: "Playful" },
] as const;

export const TAG_LENGTHS = [
  { value: "3", label: "Up to 3 characters" },
  { value: "4", label: "Up to 4 characters" },
  { value: "5", label: "Up to 5 characters" },
] as const;

export type Theme = (typeof THEMES)[number]["value"];
export type Tone = (typeof TONES)[number]["value"];

const NOUNS: Record<Theme, string[]> = {
  warrior: ["Wolf|Wolves", "Spartan", "Viking", "Samurai|Samurai", "Gladiator", "Blade", "Shield", "Spear", "Legionnaire", "Berserker", "Centurion", "Hammer", "Axe", "Lancer", "Titan", "Ronin", "Conqueror", "Vanguard", "Warhawk", "Bulwark"],
  fantasy: ["Dragon", "Phoenix|Phoenixes", "Griffin", "Wizard", "Elf|Elves", "Knight", "Sorcerer", "Unicorn", "Paladin", "Druid", "Sphinx|Sphinxes", "Wyvern", "Troll", "Valkyrie", "Basilisk", "Oracle", "Dwarf|Dwarves", "Warlock", "Minotaur", "Chimera"],
  scifi: ["Cyborg", "Nova", "Android", "Pulsar", "Quasar", "Voyager", "Nebula|Nebulae", "Rogue", "Starfighter", "Vector", "Droid", "Photon", "Comet", "Martian", "Orbit", "Ion", "Warp", "Rocket", "Sentinel", "Hologram"],
  pirate: ["Buccaneer", "Corsair", "Kraken", "Cutlass|Cutlasses", "Galleon", "Anchor", "Skipper", "Marauder", "Plunderer", "Cannon", "Parrot", "Captain", "Raider", "Barnacle", "Mutineer", "Smuggler", "Harpoon", "Sailor", "Treasure", "Tempest"],
  shadow: ["Shade", "Phantom", "Raven", "Specter", "Ninja", "Reaper", "Viper", "Nightmare", "Ghost", "Wraith", "Assassin", "Cobra", "Eclipse", "Panther", "Dusk", "Revenant", "Stalker", "Bat", "Hunter", "Sable"],
  elemental: ["Flame", "Storm", "Frost", "Thunder", "Tide", "Ember", "Avalanche", "Blizzard", "Volcano", "Cyclone", "Tornado", "Lightning", "Boulder", "Inferno", "Glacier", "Geyser", "Magma", "Tremor", "Gale", "Monsoon"],
};

const ADJECTIVES: Record<Tone, string[]> = {
  fierce: ["Savage", "Ruthless", "Brutal", "Merciless", "Raging", "Wild", "Feral", "Relentless", "Furious", "Iron", "Blazing", "Vicious", "Fearless", "Reckless", "Crimson", "Roaring", "Wrathful", "Untamed", "Steel", "Thunderous"],
  elite: ["Prime", "Apex", "Supreme", "Noble", "Royal", "Elite", "Sovereign", "Imperial", "Grand", "Alpha", "Ultimate", "Legendary", "Silent", "Golden", "Eternal", "Valiant", "Mighty", "Radiant", "Paramount", "Exalted"],
  playful: ["Rowdy", "Cheeky", "Sneaky", "Goofy", "Wacky", "Lucky", "Zippy", "Bouncy", "Fuzzy", "Sassy", "Jolly", "Dizzy", "Giddy", "Plucky", "Funky", "Spicy", "Cosmic", "Turbo", "Mighty Little", "Sleepy"],
};

const GROUPS = ["Clan", "Legion", "Order", "Pack", "Guild", "Syndicate", "Brigade", "Horde", "Alliance", "Squad", "Brotherhood", "Covenant", "Company", "Regiment"];

export function clanSource({ theme, tone }: { theme?: string; tone?: string }): NameSource {
  const noun = NOUNS[(theme as Theme) in NOUNS ? (theme as Theme) : "warrior"];
  const adj = ADJECTIVES[(tone as Tone) in ADJECTIVES ? (tone as Tone) : "fierce"];
  return {
    lists: { adj, noun, group: GROUPS },
    patterns: [
      { template: "{adj} {noun} {group}", weight: 3 },
      { template: "{noun} {group}", weight: 2 },
      { template: "The {adj} {noun:plural}", weight: 3 },
      { template: "{adj} {noun:plural}", weight: 2 },
      { template: "{group} of the {noun}", weight: 2 },
      { template: "The {noun:plural}", weight: 1 },
      { template: "{keyword} {group}", weight: 3 },
      { template: "The {keyword} {noun:plural}", weight: 3 },
      { template: "{adj} {keyword}", weight: 2 },
      { template: "{keyword} {noun} {group}", weight: 2 },
      { template: "{group} of {keyword}", weight: 2 },
      { template: "{keyword} {noun:plural}", weight: 2 },
    ],
  };
}

const SKIP = new Set(["the", "of", "and", "a", "an"]);
const VOWEL = /^[aeiouAEIOU]$/;

const wordsOf = (name: string) => name.split(/[\s&]+/).map((w) => w.replace(/[^\p{L}\p{M}\p{N}]/gu, "")).filter((w) => w && !SKIP.has(w.toLowerCase()));

/** Candidate tags, best first, each at most `max` characters. */
function candidates(words: string[], max: number): string[] {
  const letters = words.map((w) => Array.from(w.toUpperCase()));
  const initials = letters.map((l) => l[0]);
  const out: string[] = [];
  const fill = (start: string[], pools: string[][]) => {
    const tag = [...start];
    for (const pool of pools) for (const ch of pool) if (tag.length < max) tag.push(ch);
    return tag.join("");
  };
  const consonants = (l: string[]) => l.slice(1).filter((c) => !VOWEL.test(c));
  const rest = (l: string[]) => l.slice(1);
  const cap = initials.slice(0, max);
  if (initials.length >= 2) {
    out.push(cap.join(""));
    if (cap.length < max) out.push(fill(cap, letters.map(consonants)));
    out.push(cap.slice(0, 2).join(""));
  }
  out.push(fill([initials[0]], [consonants(letters[0]), ...letters.slice(1).map(consonants)]));
  out.push(fill([initials[0]], [rest(letters[0])]));
  out.push(fill([initials[0]], [rest(letters[0]).reverse()]));
  return out;
}

/** A short clan tag for a name: initials, padded with consonants. Empty when no clean tag of at least 2 characters exists. */
export function clanTag(name: string, max: number): string {
  const words = wordsOf(name);
  if (words.length === 0) return "";
  const tag = candidates(words, max).find((c) => Array.from(c).length >= 2 && Array.from(c).length <= max && !isBlocked(c));
  return tag ? `[${tag}]` : "";
}

export const clanNote = (name: string, selection: Record<string, string>) => clanTag(name, Number(selection.tagLength) || 4);
