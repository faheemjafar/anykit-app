"use client";

import { NameGenerator } from "@/components/tool";
import { TONES, TOPICS, podcastSource } from "@/lib/podcast-name";

const CONTROLS = [
  { id: "topic", label: "Topic", options: TOPICS },
  { id: "tone", label: "Tone", options: TONES },
];

export default function PodcastNameGenerator() {
  return <NameGenerator id="podcast-name-generator" noun="podcast" controls={CONTROLS} keywordPlaceholder="e.g. garden, startup, midnight" source={podcastSource} />;
}
