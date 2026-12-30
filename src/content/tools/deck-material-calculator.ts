import type { ToolContent } from "./types";

const content: ToolContent = {
  seoTitle: "Deck Material Calculator – Boards, Joists, Screws & Cost",
  seoDescription:
    "Free deck material calculator: work out how many deck boards, joists and screws you need, with a waste allowance and optional cost. Imperial and metric, every step shown.",
  intro:
    "Enter the size of your deck, the board and joist sizes you plan to buy and a waste allowance, and get the number of deck boards, joists and screws to order. Add prices to get a cost. Every formula is shown with your numbers so you can check it against your own plan.",
  sections: [
    {
      heading: "How the quantities are worked out",
      bullets: [
        "Board rows = deck width ÷ (board width + gap), rounded up. Boards run along the deck length.",
        "Boards per row = deck length ÷ board length, rounded up. Offcuts are not reused, which is the safe way to order.",
        "Joist positions = deck length ÷ joist spacing, rounded up, plus one for the last joist. Joists run along the deck width; if the width is longer than the joist you buy, each position needs more than one piece.",
        "Screws = board rows × joist positions × screws per crossing. Each board is fixed at every joist it crosses.",
        "Boards and screws get the waste allowance (10% is a common starting point); joists do not.",
      ],
    },
    {
      heading: "What the calculator does not cover",
      paragraphs: [
        "It does not size joists, beams or footings, which depend on span, load and local building codes. It also leaves out the ledger, rim and blocking, railings, stairs, fascia and hardware such as joist hangers. Check the plan with your local building authority before you build.",
      ],
    },
  ],
  howTo: [
    { name: "Enter the deck size", text: "Choose imperial or metric, then enter the deck length (the direction the boards run) and the width." },
    { name: "Enter board and joist details", text: "Use the actual board width, the length you will buy, the joist spacing and the waste allowance." },
    { name: "Read the quantities", text: "See boards, joists and screws, and add prices if you want a cost." },
  ],
  faqs: [
    { question: "How many deck boards do I need?", answer: "Divide the deck width by the board width plus the gap to get the number of rows, then multiply by the number of boards needed to cover the length. For a 16 × 12 ft deck with 5.5 in boards, 1/8 in gaps and 12 ft boards that is 26 rows × 2 = 52 boards, or 58 with 10% waste." },
    { question: "What joist spacing should I use?", answer: "16 inches (400 mm) centre to centre is the usual spacing. Many composite and diagonal-laid boards need 12 inches (300 mm). Follow the board manufacturer's instructions and your local code." },
    { question: "How much waste should I allow?", answer: "About 10% for boards laid straight and 15% or more for diagonal patterns or decks with many cuts." },
    { question: "Does the cost include tax or delivery?", answer: "No. The cost is only quantity × the prices you enter." },
  ],
  related: ["roof-pitch-calculator", "construction-estimate", "unit-converter"],
};

export default content;
