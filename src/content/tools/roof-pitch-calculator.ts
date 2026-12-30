import type { ToolContent } from "./types";

const content: ToolContent = {
  seoTitle: "Roof Pitch Calculator – Pitch, Angle, Rafter Length & Area",
  seoDescription:
    "Free roof pitch calculator: convert pitch (6/12) to degrees, find rafter length, rise and roof area for a gable roof. Imperial and metric, every step shown.",
  intro:
    "Enter the pitch, angle or rise of a gable roof together with the building span, and get the pitch in degrees, the slope percentage, the rafter length including overhang and the total roof area. Every formula is shown with your numbers so you can check the work.",
  sections: [
    {
      heading: "What roof pitch means",
      paragraphs: [
        "Pitch is written as rise over run, with the run fixed at 12: a 6/12 roof rises 6 units for every 12 units it runs horizontally. The angle is atan(rise ÷ 12), so 6/12 is 26.57 degrees and 12/12 is exactly 45 degrees.",
      ],
    },
    {
      heading: "How the rafter and area are calculated",
      bullets: [
        "Run is half the building span, because rafters meet at the ridge in the middle.",
        "Pitch factor is 1 ÷ cos(angle): it converts a flat (horizontal) length into a sloped length.",
        "Rafter length is (run + overhang) × pitch factor, measured along the slope.",
        "Roof area is two slopes: 2 × rafter length × roof length. Add 10–15% for waste when ordering material.",
      ],
    },
    {
      heading: "Common pitches",
      bullets: [
        "3/12 – 14.04 degrees, the lowest pitch for most shingles.",
        "4/12 – 18.43 degrees.",
        "6/12 – 26.57 degrees, a very common residential pitch.",
        "9/12 – 36.87 degrees.",
        "12/12 – 45 degrees.",
      ],
    },
  ],
  howTo: [
    { name: "Choose what you know", text: "Pick pitch, angle or rise, and choose imperial or metric units." },
    { name: "Enter the building span", text: "Use the distance from wall to wall; add the eave overhang and the roof length if you want the rafter and area." },
    { name: "Read the results", text: "See pitch, angle, rafter length and area, with the formulas and a diagram underneath." },
  ],
  faqs: [
    { question: "How do I convert roof pitch to degrees?", answer: "Divide the rise by 12 and take the arctangent. For 6/12, atan(0.5) = 26.57 degrees." },
    { question: "Does the rafter length include the overhang?", answer: "Yes, the rafter length result includes the overhang you enter; the hint under it shows the length to the wall line separately. Set the overhang to 0 to get the length to the wall line only." },
    { question: "Is the roof area exact?", answer: "It assumes a simple gable roof with two equal slopes and eave overhangs only. Hips, valleys, dormers and gable-end overhangs are not included, and you should add an allowance for waste." },
  ],
  related: ["unit-converter", "percentage-calculator", "fraction-calculator", "calculator"],
};

export default content;
