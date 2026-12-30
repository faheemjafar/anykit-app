import { defineCategory } from "../define";

export const color = defineCategory({
  id: "color",
  name: "Color Tools",
  short: "Color",
  description: "Free online color tools — color converter for HEX, RGB, HSL, OKLCH, LAB, and LCH. Includes color palette extractor, contrast checker, and gradient generator. No sign-up required.",
  icon: "Palette",
  hue: 350,
  tools: [
    {
      id: "color-converter",
      name: "Color Converter",
      description: "Convert between color formats",
      icon: "Palette",
      tags: ["color", "convert", "hex", "rgb", "color converter online", "hex to rgb", "rgb to hex", "color code converter", "online color tool"],
    },
    {
      id: "color-distance",
      name: "Color Distance",
      description: "Calculate color distances using Euclidean, Manhattan, and Delta E metrics",
      icon: "Ruler",
      tags: ["color", "distance", "delta e", "color comparison", "design tool", "color theory"],
    },
    {
      id: "color-harmony",
      name: "Color Harmony",
      description: "Generate color harmonies: complementary, analogous, triadic, split-complementary, tetradic, and monochromatic",
      icon: "SwatchBook",
      tags: ["color", "harmony", "palette", "color scheme", "design tool", "color theory"],
    },
    {
      id: "color-mixer",
      name: "Color Mixer",
      description: "Mix two colors with an adjustable ratio to find intermediate shades",
      icon: "Palette",
      tags: ["color", "mix", "blend", "interpolate", "design tool", "color theory"],
    },
    {
      id: "color-name-finder",
      name: "Color Name Finder",
      description: "Identify the name of any color — finds the closest of the 148 CSS named colors to any hex value, with the nearest alternatives",
      icon: "Type",
      tags: ["color", "name", "color names", "identify color", "design tool", "color theory"],
    },
    {
      id: "color-temperature",
      name: "Color Temperature",
      description: "Convert Kelvin temperature values to RGB and hex colors",
      icon: "Thermometer",
      tags: ["color", "temperature", "kelvin", "white balance", "design tool", "color theory"],
    },
  ],
});
