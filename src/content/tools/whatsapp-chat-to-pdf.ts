import type { ToolContent } from "./types";

const content: ToolContent = {
  seoTitle: "WhatsApp Chat to PDF – Print Exported Chats with Photos",
  seoDescription:
    "Convert an exported WhatsApp chat (.txt or .zip) to a printable PDF with photos, dates and senders. Works with Android and iPhone exports. Private, runs in your browser.",
  intro:
    "Export a chat from WhatsApp, drop the file here and download a clean PDF: a heading for each day, the sender and time above every message, and your photos in place when you export with media. The chat is read and converted inside your browser and never uploaded.",
  sections: [
    {
      heading: "How to export a chat from WhatsApp",
      bullets: [
        "Android: open the chat, tap the three dots, then More, then Export chat. Choose Include media to get a .zip with photos, or Without media for a .txt file.",
        "iPhone: open the chat, tap the contact or group name, then Export Chat. Choose Attach Media or Without Media.",
        "Save the file to your device, then open it here.",
      ],
    },
    {
      heading: "Supported formats",
      paragraphs: [
        "Both Android lines (31/12/2023, 21:41 - Name: text) and iPhone lines ([31/12/2023, 21:41:05] Name: text) are recognised, with 12-hour and 24-hour times and day-first, month-first or dotted dates. Dates and times are printed exactly as WhatsApp wrote them, so nothing is reinterpreted. Multi-line messages stay together, and Latin, Cyrillic, Greek, Devanagari, Bangla and Arabic text is printed with embedded fonts. Emoji cannot be printed and appear as a question mark.",
        "Photos are matched to messages by file name and shrunk to keep the PDF small. Videos, voice notes and documents are listed by file name because they cannot be shown on paper.",
      ],
    },
    {
      heading: "Privacy",
      paragraphs: ["Your chat and photos are processed on your device. Nothing is sent to a server, and nothing is stored after you close the page."],
    },
  ],
  howTo: [
    { name: "Export the chat", text: "In WhatsApp, use Export chat and include media if you want photos in the PDF." },
    { name: "Open the file", text: "Drop the .zip or .txt file onto the tool. You can add photos separately as well." },
    { name: "Choose options", text: "Set a title and decide whether to include photos and system messages." },
    { name: "Download the PDF", text: "Pick the paper size and download the PDF." },
  ],
  faqs: [
    { question: "Is my chat uploaded anywhere?", answer: "No. The export is read and converted in your browser. There are no uploads." },
    { question: "Why are some photos missing?", answer: "Only photos included in the export can be shown. Exports made without media, and files WhatsApp has already removed, appear as file names." },
    { question: "Why does the chat show no messages?", answer: "The file must be the text export from WhatsApp. If you changed the phone's language or edited the file, the lines may not start with a date and time." },
    { question: "Can I choose a date range?", answer: "Not yet. The whole chat is converted." },
  ],
  related: ["pdf-to-text", "merge-pdf", "jpg-to-pdf"],
};

export default content;
