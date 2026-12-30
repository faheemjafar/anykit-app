import { defineCategory } from "../define";

export const construction = defineCategory({
  id: "construction",
  name: "Construction",
  short: "Build",
  description: "Free online construction calculators — roof pitch, rafter length and roof area, with imperial and metric units and every formula shown. No sign-up required.",
  icon: "HardHat",
  hue: 180,
  tools: [
    {
      id: "roof-pitch-calculator",
      name: "Roof Pitch Calculator",
      description: "Convert roof pitch to angle and work out rafter length and roof area, with a diagram and every step shown",
      icon: "Ruler",
      tags: ["roof pitch", "roof pitch calculator", "rafter length", "roof slope", "roof angle", "pitch to degrees", "6/12 pitch", "roof area calculator", "gable roof", "rise over run"],
    },
    {
      id: "construction-estimate",
      name: "Construction Estimate Generator",
      description: "Build a job estimate with labour, materials, markup and tax, preview it page by page and download a PDF",
      icon: "FileSpreadsheet",
      tags: ["construction estimate", "construction estimate template", "job estimate", "contractor estimate", "building quote", "labour and materials estimate", "estimate generator", "estimate pdf", "quote maker"],
    },
  ],
});
