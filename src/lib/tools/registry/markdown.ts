import { defineCategory } from "../define";

export const markdown = defineCategory({
  id: "markdown",
  name: "Markdown Tools",
  short: "Markdown",
  description: "Free online Markdown tools — live editor, table generator, cheatsheet, markdown-to-HTML converter, and file combiner. No sign-up required, all browser-based.",
  icon: "BookOpen",
  hue: 260,
  tools: [
    {
      id: "markdown-editor",
      name: "Markdown Editor",
      description: "Write Markdown with a live side-by-side preview, syntax highlighting, and file upload/download",
      icon: "FileText",
      tags: ["markdown", "markdown editor", "md editor", "live preview", "text editor", "writing tool"],
    },
    {
      id: "markdown-to-html",
      name: "Markdown to HTML",
      description: "Convert Markdown syntax to clean, ready-to-use HTML code",
      icon: "Code",
      tags: ["markdown", "html", "markdown converter", "md to html", "web development", "developer tool"],
    },
    {
      id: "markdown-table-generator",
      name: "Markdown Table Generator",
      description: "Create Markdown tables with an interactive editor, alignment options, and live preview",
      icon: "Table",
      tags: ["markdown", "table", "markdown table", "table generator", "developer tool", "writing tool"],
    },
    {
      id: "combine-markdown",
      name: "Combine Markdown",
      description: "Merge multiple Markdown files into one document with custom separators",
      icon: "FilePlus",
      tags: ["markdown", "combine", "merge markdown", "bulk markdown", "developer tool", "writing tool"],
    },
    {
      id: "markdown-cheatsheet",
      name: "Markdown Cheatsheet",
      description: "A quick reference guide for all common Markdown syntax with copy-to-clipboard support",
      icon: "Book",
      tags: ["markdown", "cheatsheet", "reference", "syntax guide", "developer tool", "writing tool"],
    },
  ],
});
