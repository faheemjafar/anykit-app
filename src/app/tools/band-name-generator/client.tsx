"use client";

import { NameGenerator } from "@/components/tool";
import { GENRES, MOODS, bandSource } from "@/lib/band-name";

const CONTROLS = [
  { id: "genre", label: "Genre", options: GENRES },
  { id: "mood", label: "Mood", options: MOODS },
];

export default function BandNameGenerator() {
  return <NameGenerator id="band-name-generator" noun="band" controls={CONTROLS} keywordPlaceholder="e.g. storm, ember, velvet" source={bandSource} />;
}
