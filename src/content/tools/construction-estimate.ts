import type { ToolContent } from "./types";

const content: ToolContent = {
  seoTitle: "Construction Estimate Generator – Free Job Estimate PDF",
  seoDescription:
    "Free construction estimate maker: add labour, materials and other costs, apply overhead, profit and tax, preview the pages and download a PDF. Runs in your browser.",
  intro:
    "Build a job estimate for a client: list labour, materials and other costs, add overhead and profit and tax, and download a clean multi-page PDF. The preview shows exactly what will be printed, on A4, Letter, Legal or A5 paper, and long estimates continue onto further pages with the table header repeated.",
  sections: [
    {
      heading: "How the totals are worked out",
      bullets: [
        "Each line is quantity × rate, rounded to the cent.",
        "Subtotal is the sum of all lines, grouped under Labour, Materials and Other costs with a subtotal for each.",
        "Overhead and profit is a percentage of the subtotal.",
        "Tax is a percentage of the subtotal plus overhead and profit.",
        "Total is the subtotal plus overhead and profit plus tax. The PDF prints the same figures as the screen.",
      ],
    },
    {
      heading: "Writing an estimate clients accept",
      bullets: [
        "Describe the scope of work in the project and notes fields, and list what is not included.",
        "Show quantities and units so the client can see how each price was built up.",
        "State how long the prices are valid and how payment is scheduled.",
        "An estimate is not a contract: keep a signed agreement for the final price.",
      ],
    },
    {
      heading: "Languages and fonts",
      paragraphs: [
        "Descriptions, names and notes can be written in Latin, Cyrillic, Greek, Devanagari, Bengali or Arabic script. The fonts load only when your text needs them. Characters from other scripts, such as Chinese, Japanese, Korean, Thai or emoji, can't be printed and appear as a question mark with a warning.",
      ],
    },
  ],
  howTo: [
    { name: "Fill in the details", text: "Add your business, the client, the estimate number and dates, and optionally a logo." },
    { name: "Add line items", text: "Add labour, material and other costs with a quantity, unit and rate." },
    { name: "Set markup and tax", text: "Enter overhead and profit and tax percentages, if any." },
    { name: "Download the PDF", text: "Check the preview, pick the paper size and download the PDF." },
  ],
  faqs: [
    { question: "Is my estimate uploaded anywhere?", answer: "No. The estimate is built and the PDF is created in your browser, and the draft is saved only in this browser's local storage." },
    { question: "Can I print on Letter paper?", answer: "Yes. Choose A4, Letter, Legal or A5 above the preview; the pages are laid out again for that size." },
    { question: "Why is the PDF text not selectable for some scripts?", answer: "Latin text is selectable and searchable. Complex scripts such as Bengali and Arabic are drawn with correct shapes, but copying text from the PDF may not reproduce the original letters." },
  ],
  related: ["invoice-generator", "roof-pitch-calculator", "percentage-calculator", "tip-calculator"],
};

export default content;
