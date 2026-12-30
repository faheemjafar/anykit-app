import type { ToolContent } from "./types";

const content: ToolContent = {
  seoTitle: "Band Name Generator – Random Band Names by Genre & Mood",
  seoDescription:
    "Free band name generator: pick a genre and mood, add an optional keyword, and get unique band names to shortlist and copy. Runs in your browser, nothing is uploaded.",
  intro:
    "Pick a genre and a mood, optionally add a keyword, and generate a batch of band names. Star the ones you like to build a shortlist that is saved in your browser; starred names are never suggested again.",
  sections: [
    {
      heading: "How the names are made",
      paragraphs: [
        "Each name combines words from curated lists for the genre you choose (wolves and highways for rock, crypts and wraiths for metal, lanterns and orchards for indie) with adjectives that match the mood, using patterns such as The Hollow Ravens, Wolf & Raven or Ghosts of Babylon. Randomness comes from your browser's secure random generator.",
        "Names are checked as they are made: duplicates, repeated words and anything caught by a profanity and hate-term filter are thrown away. The filter errs on the side of caution, so an occasional harmless name may be skipped.",
      ],
    },
    {
      heading: "Choosing a good band name",
      bullets: [
        "Say it aloud and spell it from memory: a name people can't search for is hard to find.",
        "Shorter names fit on posters, t-shirts and social handles.",
        "Search the name on streaming services and social platforms before you commit.",
        "Check for trademarks in your country; a generated name is not a legal clearance.",
      ],
    },
  ],
  howTo: [
    { name: "Choose genre and mood", text: "The genre sets the nouns and the mood sets the adjectives." },
    { name: "Add a keyword or filters", text: "Optionally enter a word to build around, limit the length or word count, or pick a first letter." },
    { name: "Generate and shortlist", text: "Press Generate, star the names you like, then copy or download the shortlist." },
  ],
  faqs: [
    { question: "Are the band names unique?", answer: "Names within a batch are unique, and names on your shortlist are never repeated. A generated name may still be used by a real band, so search for it before you commit." },
    { question: "Is my shortlist uploaded anywhere?", answer: "No. The shortlist is stored in this browser's local storage only, and your keyword never leaves the page." },
    { question: "Can I use the names commercially?", answer: "The combinations are generic words, but they are not trademark-checked. Search the name and check trademark registers before using it." },
  ],
  related: ["lorem-ipsum", "password-generator", "random-number-generator"],
};

export default content;
