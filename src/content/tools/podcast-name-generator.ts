import type { ToolContent } from "./types";

const content: ToolContent = {
  seoTitle: "Podcast Name Generator – Podcast Name Ideas by Topic & Tone",
  seoDescription:
    "Free podcast name generator: pick a topic and tone, add an optional keyword, and get unique podcast name ideas to shortlist and copy. Runs in your browser, nothing is uploaded.",
  intro:
    "Pick a topic and a tone, optionally add a keyword, and generate a batch of podcast names. Star the ones you like to build a shortlist that is saved in your browser; starred names are never suggested again.",
  sections: [
    {
      heading: "How the names are made",
      paragraphs: [
        "Each name combines words from curated lists for your topic (founders and ledgers for business, cold cases and alibis for true crime, atoms and orbits for science) with adjectives and show formats that match the tone, in patterns such as The Startup Briefing, Hidden Case File Tapes or Garden Circus. Randomness comes from your browser's secure random generator.",
        "Names are checked as they are made: duplicates, repeated words and anything caught by a profanity and hate-term filter are thrown away. The filter errs on the side of caution, so an occasional harmless name may be skipped.",
      ],
    },
    {
      heading: "Choosing a good podcast name",
      bullets: [
        "Make the topic clear: listeners should know what the show is about from the title.",
        "Say it aloud and spell it from memory, since people will search for it by ear.",
        "Search the name in podcast directories and on social platforms before you commit.",
        "Check trademarks in your country; a generated name is not a legal clearance.",
      ],
    },
  ],
  howTo: [
    { name: "Choose topic and tone", text: "The topic sets the key words and the tone sets the adjectives and show formats." },
    { name: "Add a keyword or filters", text: "Optionally enter a word to build around, limit the length or word count, or pick a first letter." },
    { name: "Generate and shortlist", text: "Press Generate, star the names you like, then copy or download the shortlist." },
  ],
  faqs: [
    { question: "Are the podcast names unique?", answer: "Names within a batch are unique, and names on your shortlist are never repeated. A generated name may still be used by an existing show, so search for it before you commit." },
    { question: "Is my shortlist uploaded anywhere?", answer: "No. The shortlist is stored in this browser's local storage only, and your keyword never leaves the page." },
    { question: "Can I use the names commercially?", answer: "The combinations are generic words, but they are not trademark-checked. Search the name and check trademark registers before using it." },
  ],
  related: ["band-name-generator", "lorem-ipsum", "random-number-generator"],
};

export default content;
