import { defineCategory } from "../define";

export const file = defineCategory({
  id: "file",
  name: "File Tools",
  short: "Files",
  description: "Free online file tools — ZIP compressor, archive extractor, batch file renamer, and more. All processing happens directly in your browser, no file upload to servers.",
  icon: "FolderOpen",
  hue: 60,
  tools: [
    {
      id: "compressor",
      name: "File Compressor",
      description: "Compress files and folders into ZIP archives directly in your browser",
      icon: "Minimize2",
      tags: ["file compressor", "zip", "compress", "archive", "zip creator", "file tool"],
    },
    {
      id: "extractor",
      name: "ZIP Extractor",
      description: "Extract files from ZIP archives directly in your browser",
      icon: "FileArchive",
      tags: ["zip extractor", "unzip", "extract", "archive", "zip opener", "file tool"],
    },
    {
      id: "renamer",
      name: "Batch File Renamer",
      description: "Rename multiple files at once with find-and-replace, numbering, and case options",
      icon: "FileEdit",
      tags: ["batch renamer", "rename files", "file rename", "bulk rename", "file tool"],
    },
  ],
});
