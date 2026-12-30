import type { ToolContent } from "./types";

const content: ToolContent = {
  seoTitle: "Clan Name Generator – Clan Names & Short Tags for Games",
  seoDescription:
    "Free clan name generator: pick a theme and tone, add an optional keyword, and get unique clan or guild names with a short clan tag of 3 to 5 characters. Runs in your browser.",
  intro:
    "Pick a theme and a tone, optionally add a keyword, and generate clan or guild names, each with a short tag you can use in games that limit name length. Star the names you like to build a shortlist that is saved in your browser; starred names are never suggested again.",
  sections: [
    {
      heading: "How the names and tags are made",
      paragraphs: [
        "Each name combines words from curated lists for your theme (wolves and spartans for warriors, dragons and paladins for fantasy, quasars and cyborgs for sci-fi) with adjectives that match the tone and group words like Legion, Guild or Syndicate. Randomness comes from your browser's secure random generator.",
        "The tag is built from the initials of the name's main words (Savage Wolf Legion becomes [SWL]), ignoring fillers like The and of. One-word names use the first letter plus the next consonants, so Thunder becomes [THN]. A tag is never longer than the limit you choose, and tags that match the profanity filter are replaced by another form or left out.",
      ],
    },
    {
      heading: "Choosing a clan name and tag",
      bullets: [
        "Check your game's name and tag limits first: many allow only 3 or 4 characters for a tag.",
        "Pick a name that is easy to say in voice chat and to spell in a search.",
        "Check that the name is free in your game and on social platforms.",
        "Avoid names that could be read as targeting a group of people.",
      ],
    },
  ],
  howTo: [
    { name: "Choose theme, tone and tag length", text: "The theme sets the key words, the tone sets the adjectives, and the tag length caps the clan tag." },
    { name: "Add a keyword or filters", text: "Optionally enter a word to build around, limit the length or word count, or pick a first letter." },
    { name: "Generate and shortlist", text: "Press Generate, star the names you like, then copy or download the shortlist with their tags." },
  ],
  faqs: [
    { question: "What is a clan tag?", answer: "A short abbreviation, often 2 to 5 characters in square brackets, shown before or after a player's name to show which clan they belong to." },
    { question: "Why is my tag shorter than the limit I picked?", answer: "The limit is a maximum. Names with only two main words give a two-letter tag from their initials." },
    { question: "Are the names unique?", answer: "Names within a batch are unique, and names on your shortlist are never repeated. A generated name may still be in use in your game, so check it before you commit." },
    { question: "Is my shortlist uploaded anywhere?", answer: "No. The shortlist is stored in this browser's local storage only, and your keyword never leaves the page." },
  ],
  related: ["band-name-generator", "podcast-name-generator", "random-number-generator"],
};

export default content;
