import type { NameSource } from "./name-generator";

export const TOPICS = [
  { value: "business", label: "Business" },
  { value: "tech", label: "Technology" },
  { value: "true-crime", label: "True crime" },
  { value: "comedy", label: "Comedy" },
  { value: "health", label: "Health & wellness" },
  { value: "history", label: "History" },
  { value: "science", label: "Science" },
  { value: "growth", label: "Personal growth" },
] as const;

export const TONES = [
  { value: "professional", label: "Professional" },
  { value: "funny", label: "Funny" },
  { value: "casual", label: "Casual" },
  { value: "mysterious", label: "Mysterious" },
  { value: "inspiring", label: "Inspiring" },
] as const;

export type Topic = (typeof TOPICS)[number]["value"];
export type Tone = (typeof TONES)[number]["value"];

const NOUNS: Record<Topic, string[]> = {
  business: ["Startup", "Founder", "Market", "Venture", "Hustle", "Ledger", "Boardroom", "Revenue", "Strategy|Strategies", "Brand", "Pitch|Pitches", "Growth", "Leader", "Side Hustle", "Career", "Payroll", "Funnel", "Profit", "Deal", "Office"],
  tech: ["Code", "Pixel", "Byte", "Circuit", "Stack", "Cloud", "Algorithm", "Gadget", "Startup", "Network", "Terminal", "Robot", "Data", "Signal", "Firmware", "Bug", "Interface", "Server", "Prompt", "Binary|Binaries"],
  "true-crime": ["Cold Case", "Alibi", "Evidence", "Detective", "Witness|Witnesses", "Mystery|Mysteries", "Verdict", "Suspect", "Clue", "Case File", "Courtroom", "Cipher", "Informant", "Trail", "Motive", "Lineup", "Fingerprint", "Stakeout", "Archive", "Interrogation"],
  comedy: ["Banter", "Punchline", "Sketch|Sketches", "Joke", "Chuckle", "Improv", "Rant", "Giggle", "Mic", "Heckler", "Blooper", "Roast", "Tangent", "Pun", "Bit", "Couch", "Snack", "Misfit", "Gag", "Comedian"],
  health: ["Wellness", "Mindfulness", "Balance", "Habit", "Sleep", "Nutrition", "Yoga", "Stretch|Stretches", "Vitality", "Energy|Energies", "Calm", "Gut", "Routine", "Heartbeat", "Workout", "Recipe", "Breath", "Sunrise", "Trail Run", "Remedy|Remedies"],
  history: ["Empire", "Chronicle", "Relic", "Archive", "Dynasty|Dynasties", "Timeline", "Ancestor", "Century|Centuries", "Artifact", "Legend", "Crown", "Manuscript", "Revolution", "Scroll", "Monument", "Expedition", "Battlefield", "Pharaoh", "Era", "Time Machine"],
  science: ["Atom", "Orbit", "Lab", "Theory|Theories", "Galaxy|Galaxies", "Neuron", "Quantum", "Fossil", "Experiment", "Cosmos|Cosmoses", "Molecule", "Telescope", "Hypothesis|Hypotheses", "Gravity", "Specimen", "Microscope", "Eureka", "Planet", "Particle", "Curiosity|Curiosities"],
  growth: ["Mindset", "Journey", "Habit", "Goal", "Purpose", "Compass|Compasses", "Spark", "Breakthrough", "Ritual", "Summit", "Chapter", "Courage", "Reset", "Roadmap", "Comeback", "Growth", "Focus|Focuses", "Next Step", "Ambition", "Clarity"],
};

const ADJECTIVES: Record<Tone, string[]> = {
  professional: ["Modern", "Strategic", "Essential", "Practical", "Applied", "Insider", "Advanced", "Global", "Focused", "Expert", "Informed", "Concise", "Daily", "Rapid", "Smart", "Pro", "Bold", "Critical", "Clear", "Elite"],
  funny: ["Silly", "Awkward", "Unhinged", "Ridiculous", "Messy", "Clumsy", "Chaotic", "Sloppy", "Goofy", "Questionable", "Slightly Off", "Mildly Annoying", "Half-Baked", "Lazy", "Sketchy", "Wobbly", "Cheeky", "Dizzy", "Overcooked", "Sleepy"],
  casual: ["Easy", "Friendly", "Lazy Sunday", "Simple", "Laid-Back", "Everyday", "Cozy", "Honest", "Open", "Relaxed", "Chill", "Real", "Plain", "Late Night", "Sunny", "Small", "Backyard", "Weekend", "Coffee Break", "Good"],
  mysterious: ["Hidden", "Silent", "Unseen", "Forgotten", "Midnight", "Shadowed", "Cryptic", "Veiled", "Secret", "Lost", "Hollow", "Whispered", "Unsolved", "Buried", "Phantom", "Faded", "Obscure", "Distant", "Dark", "Missing"],
  inspiring: ["Bright", "Rising", "Fearless", "Unstoppable", "Brave", "Radiant", "Limitless", "Wild", "Golden", "Daring", "Alive", "Fresh", "Bold", "Hopeful", "True", "Boundless", "Higher", "Awake", "Driven", "Inspired"],
};

const FORMS: Record<Tone, string[]> = {
  professional: ["Briefing", "Insights", "Report", "Review", "Weekly", "Digest", "Brief", "Playbook", "Forum", "Dispatch", "Roundtable", "Perspective", "Masterclass", "Update", "Analysis", "Exchange"],
  funny: ["Hour of Nonsense", "Mess", "Show", "Shenanigans", "Roundup", "Hangout", "Circus", "Chaos", "Variety Hour", "Fiasco", "Situation", "Meltdown", "Podcast", "Sessions", "Rodeo", "Disaster"],
  casual: ["Chat", "Talk", "Hangout", "Break", "Sessions", "Conversations", "Club", "Corner", "Table", "Hour", "Podcast", "Show", "Check-In", "Porch", "Diaries", "Pod"],
  mysterious: ["Files", "Archives", "Chronicles", "Tapes", "Case Notes", "Dispatch", "Whispers", "Records", "Diaries", "Confidential", "Signals", "Sessions", "Cabinet", "Vault", "Transmissions"],
  inspiring: ["Journey", "Stories", "Project", "Movement", "Unplugged", "Sessions", "Collective", "Conversations", "Lab", "Hour", "Blueprint", "Show", "Podcast", "Revolution", "Club", "Dialogues"],
};

export function podcastSource({ topic, tone }: { topic?: string; tone?: string }): NameSource {
  const noun = NOUNS[(topic as Topic) in NOUNS ? (topic as Topic) : "business"];
  const key = (tone as Tone) in ADJECTIVES ? (tone as Tone) : "professional";
  return {
    lists: { adj: ADJECTIVES[key], form: FORMS[key], noun, noun2: noun },
    patterns: [
      { template: "The {noun} {form}", weight: 3 },
      { template: "{noun} {form}", weight: 3 },
      { template: "The {adj} {noun}", weight: 2 },
      { template: "{adj} {noun} {form}", weight: 3 },
      { template: "{noun} & {noun2}", weight: 1 },
      { template: "All Things {noun}", weight: 1 },
      { template: "{keyword} {form}", weight: 3 },
      { template: "The {keyword} {form}", weight: 3 },
      { template: "{adj} {keyword}", weight: 2 },
      { template: "{keyword} {noun} {form}", weight: 2 },
      { template: "{keyword} & {noun}", weight: 1 },
      { template: "Inside {keyword}", weight: 1 },
      { template: "Beyond {keyword}", weight: 1 },
    ],
  };
}
