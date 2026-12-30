import type { NameSource } from "./name-generator";

export const GENRES = [
  { value: "rock", label: "Rock" },
  { value: "metal", label: "Metal" },
  { value: "punk", label: "Punk" },
  { value: "indie", label: "Indie" },
  { value: "electronic", label: "Electronic" },
  { value: "folk", label: "Folk" },
] as const;

export const MOODS = [
  { value: "dark", label: "Dark" },
  { value: "energetic", label: "Energetic" },
  { value: "dreamy", label: "Dreamy" },
  { value: "playful", label: "Playful" },
  { value: "epic", label: "Epic" },
] as const;

export type Genre = (typeof GENRES)[number]["value"];
export type Mood = (typeof MOODS)[number]["value"];

const NOUNS: Record<Genre, string[]> = {
  rock: ["Wolf|Wolves", "Highway", "Engine", "Thunder", "Outlaw", "Rider", "Stallion", "Hammer", "Desert", "Anchor", "Gypsy|Gypsies", "Rocket", "Mustang", "Cadillac", "Rebel", "Cowboy", "Eagle", "Jukebox|Jukeboxes", "Whiskey|Whiskeys", "Diesel", "Bandit", "Drifter", "Hurricane", "Sparrow", "Voltage", "Revolver", "Pilot", "Canyon", "Phoenix|Phoenixes", "Vagabond"],
  metal: ["Skull", "Raven", "Throne", "Wraith", "Abyss|Abysses", "Dragon", "Inferno", "Crypt", "Warlord", "Serpent", "Hammer", "Reaper", "Fortress|Fortresses", "Titan", "Specter", "Gargoyle", "Banshee", "Legion", "Obelisk", "Tomb", "Berserker", "Basilisk", "Cataclysm", "Revenant", "Oracle", "Dagger", "Chimera", "Colossus|Colossi", "Wolf|Wolves", "Kraken"],
  punk: ["Riot", "Safety Pin", "Rebel", "Static", "Scrap", "Brick", "Hooligan", "Alley|Alleys", "Switchblade", "Garbage", "Radio", "Pigeon", "Mohawk", "Slogan", "Sneaker", "Crowbar", "Matchstick", "Graffiti", "Delinquent", "Skateboard", "Rust", "Boombox|Boomboxes", "Bottle", "Fuse", "Jukebox|Jukeboxes", "Stray|Strays", "Parking Lot", "Gutter", "Firecracker", "Rat"],
  indie: ["Lantern", "Orchard", "Paper Plane", "Postcard", "Meadow", "Sparrow", "Velvet", "Compass|Compasses", "Daydream", "Cassette", "Teacup", "Lighthouse", "Fern", "Harbor", "Tangerine", "Moth", "Attic", "Bicycle", "Wildflower", "Kite", "Porcelain", "Satellite", "Marmalade", "Thistle", "Origami", "Violet", "Willow", "Telescope", "Daffodil", "Balloon"],
  electronic: ["Circuit", "Signal", "Pixel", "Hologram", "Neon", "Cyborg", "Synth", "Vector", "Orbit", "Matrix|Matrices", "Prism", "Android", "Frequency|Frequencies", "Binary|Binaries", "Laser", "Quantum", "Mainframe", "Photon", "Static", "Algorithm", "Cipher", "Satellite", "Reactor", "Glitch|Glitches", "Beacon", "Nebula", "Voltage", "Transmitter", "Axis|Axes", "Capsule"],
  folk: ["Fiddle", "Hollow", "River", "Harvest", "Lantern", "Wagon", "Meadow", "Barn", "Porch|Porches", "Sparrow", "Cider", "Mill", "Hearth", "Orchard", "Wanderer", "Banjo", "Crow", "Hedgerow", "Ferry|Ferries", "Quilt", "Lark", "Fox|Foxes", "Cottage", "Pilgrim", "Bramble", "Thistle", "Willow", "Tinker", "Shepherd", "Wren"],
};

const ADJECTIVES: Record<Mood, string[]> = {
  dark: ["Black", "Hollow", "Silent", "Broken", "Midnight", "Crimson", "Bitter", "Forsaken", "Ashen", "Shadow", "Cursed", "Pale", "Burning", "Frozen", "Fallen", "Grim", "Rotting", "Haunted", "Savage", "Vacant"],
  energetic: ["Electric", "Wild", "Turbo", "Rapid", "Loud", "Blazing", "Reckless", "Restless", "Rowdy", "Supersonic", "Fierce", "Furious", "Racing", "Sizzling", "Thunderous", "Roaring", "Frantic", "Hyper", "Explosive", "Rushing"],
  dreamy: ["Velvet", "Hazy", "Drifting", "Lunar", "Gentle", "Faded", "Floating", "Golden", "Misty", "Quiet", "Pastel", "Sleepy", "Soft", "Silver", "Distant", "Glowing", "Tender", "Cloudy", "Shimmering", "Whispering"],
  playful: ["Jolly", "Giddy", "Silly", "Bouncy", "Cheeky", "Fuzzy", "Wobbly", "Sunny", "Mellow", "Zippy", "Funky", "Peppy", "Goofy", "Sparkly", "Merry", "Quirky", "Breezy", "Wacky", "Lucky", "Plucky"],
  epic: ["Eternal", "Mighty", "Ancient", "Immortal", "Royal", "Sovereign", "Titan", "Infinite", "Radiant", "Legendary", "Grand", "Valiant", "Celestial", "Ascending", "Unbroken", "Colossal", "Glorious", "Boundless", "Noble", "Triumphant"],
};

const PLACES = ["Babylon", "Avalon", "Atlantis", "Midnight", "the North", "the Deep", "Winter", "Tomorrow", "the Valley", "the Sea", "Nowhere", "the Moon", "Eden", "Paradise", "the Wild", "Yesterday", "the Dawn", "Neverland", "the Storm", "the Hills", "the Sun", "Dusk", "the Coast", "the Garden", "Summer"];

export function bandSource({ genre, mood }: { genre?: string; mood?: string }): NameSource {
  const noun = NOUNS[(genre as Genre) in NOUNS ? (genre as Genre) : "rock"];
  const adj = ADJECTIVES[(mood as Mood) in ADJECTIVES ? (mood as Mood) : "dark"];
  return {
    lists: { adj, noun, noun2: noun, place: PLACES },
    patterns: [
      { template: "{adj} {noun}", weight: 3 },
      { template: "The {adj} {noun:plural}", weight: 3 },
      { template: "{adj} {noun:plural}", weight: 2 },
      { template: "{noun} & {noun2}", weight: 2 },
      { template: "{noun:plural} of {place}", weight: 2 },
      { template: "The {noun:plural}", weight: 1 },
      { template: "{noun:plural}", weight: 1 },
      { template: "{noun}", weight: 1 },
      { template: "{keyword} {noun}", weight: 3 },
      { template: "{keyword} {noun:plural}", weight: 2 },
      { template: "The {keyword} {noun:plural}", weight: 3 },
      { template: "{adj} {keyword}", weight: 2 },
      { template: "{adj} {keyword} {noun}", weight: 2 },
      { template: "{keyword} & {noun}", weight: 1 },
      { template: "{noun:plural} of {keyword}", weight: 2 },
    ],
  };
}
