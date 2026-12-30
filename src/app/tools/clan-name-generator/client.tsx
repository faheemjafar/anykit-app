"use client";

import { NameGenerator } from "@/components/tool";
import { TAG_LENGTHS, THEMES, TONES, clanNote, clanSource } from "@/lib/clan-name";

const CONTROLS = [
  { id: "theme", label: "Theme", options: THEMES },
  { id: "tone", label: "Tone", options: TONES },
  { id: "tagLength", label: "Clan tag", options: TAG_LENGTHS },
];

export default function ClanNameGenerator() {
  return <NameGenerator id="clan-name-generator" noun="clan" controls={CONTROLS} keywordPlaceholder="e.g. ember, north, iron" source={clanSource} note={clanNote} />;
}
