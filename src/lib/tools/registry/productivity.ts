import { defineCategory } from "../define";

export const productivity = defineCategory({
  id: "productivity",
  name: "Productivity",
  short: "Productivity",
  description: "Free online productivity tools — pomodoro timer, stopwatch, typing speed test, mouse mover to keep your screen awake, and more. No sign-up required, everything runs in your browser.",
  icon: "Hourglass",
  hue: 110,
  groups: ["Timers", "Focus & Skills"],
  tools: [
    {
      id: "stopwatch",
      name: "Stopwatch",
      description: "Millisecond timer with lap tracking",
      group: "Timers",
      icon: "Timer",
      tags: ["timer", "stopwatch", "chronometer", "time", "online stopwatch", "free stopwatch", "lap timer", "millisecond timer"],
    },
    {
      id: "pomodoro-timer",
      name: "Pomodoro Timer",
      description: "Focus sessions and breaks with stats and alerts",
      group: "Timers",
      icon: "Timer",
      tags: ["pomodoro timer", "pomodoro", "focus timer", "study timer", "tomato timer", "25 minute timer", "online pomodoro", "work break timer", "productivity timer"],
    },
    {
      id: "typing-test",
      name: "Typing Speed Test",
      description: "Measure your WPM and accuracy in 30 to 120 seconds",
      group: "Focus & Skills",
      icon: "Keyboard",
      tags: ["typing test", "typing speed test", "wpm test", "words per minute", "typing practice", "keyboard speed test", "free typing test", "typing accuracy", "online typing test"],
    },
    {
      id: "mouse-mover",
      name: "Mouse Mover",
      description: "Keep your screen awake with a browser-based mouse jiggler",
      group: "Focus & Skills",
      icon: "MousePointer2",
      tags: ["mouse mover", "mouse jiggler", "keep screen awake", "prevent sleep", "auto cursor mover", "wake lock", "stay awake", "no lock screen", "online mouse mover", "caffeine"],
    },
  ],
});
