import type { ToolContent } from "./types";

const content: ToolContent = {
  seoTitle: "Wedding Seating Chart Maker – Assign Tables & Print to PDF",
  seoDescription:
    "Free wedding seating chart maker: paste or import your guest list, seat families together, move guests between tables and download a printable PDF. Private, runs in your browser.",
  intro:
    "Paste your guest list or open a CSV file, choose how many seats each table has, and the chart seats everyone for you. Guests with the same party or group name stay together where a table has room. Move anyone to another table with the table menu next to their name, then download a PDF with the guests at each table and an A–Z list for the welcome sign.",
  sections: [
    {
      heading: "How the guest list is read",
      bullets: [
        "One guest per line. Add a comma and a party or group name after the name, for example \"Anna Lee, Lee family\".",
        "A CSV file works too: the first column is the name and the second is the group. A header row such as \"Name, Group\" is skipped.",
        "Names with commas can be wrapped in quotes. Names in any script are supported.",
        "Up to 500 guests per chart.",
      ],
    },
    {
      heading: "How Auto-seat works",
      paragraphs: [
        "Groups are placed largest first, each into the table where it fits most snugly. A group bigger than one table is split across the emptiest tables, and guests without a group fill the remaining seats. Auto-seat starts from scratch, so press it before you make manual changes. If there are more guests than seats, the extra guests are listed as not seated.",
      ],
    },
    {
      heading: "Moving guests",
      paragraphs: [
        "Every guest has a table menu, so you can move people with a mouse, a finger or the keyboard alone. The menu shows how full each table is, and the chart warns you if a table has more guests than seats.",
      ],
    },
    {
      heading: "Privacy",
      paragraphs: ["The guest list is never uploaded. It is kept in your browser so you can come back to it; use Start over to delete it."],
    },
  ],
  howTo: [
    { name: "Add your guests", text: "Paste one name per line, optionally with a group after a comma, or open a CSV file." },
    { name: "Set the tables", text: "Enter the seats per table. Leave the number of tables empty to use just enough." },
    { name: "Adjust the seating", text: "Press Auto-seat, then change any guest's table from the menu beside their name." },
    { name: "Download the PDF", text: "Choose the paper size and download the chart with the table lists and the A–Z guest list." },
  ],
  faqs: [
    { question: "Can I seat families together?", answer: "Yes. Give family members the same group name and they are seated at the same table whenever it has room." },
    { question: "Is my guest list uploaded anywhere?", answer: "No. Everything runs in your browser, and the list is stored only on your device." },
    { question: "Can I use it for events other than weddings?", answer: "Yes. It works for any event with tables: banquets, school reunions, fundraisers and parties." },
    { question: "Why is a guest not seated?", answer: "Either there are more guests than seats, or the guest's table no longer exists after you reduced the number of tables. Add tables or press Auto-seat." },
  ],
  related: ["invoice-generator", "construction-estimate", "merge-pdf"],
};

export default content;
