import type { PDFFont, PDFImage } from "pdf-lib";
import { BASELINE, type Page, type PaperSize } from "./printable";
import { NO_LIGATURES, noLigatureFeatures, type FontId, type TextEngine } from "./printable-fonts";

const rgbOf = (hex: string): [number, number, number] => {
  const n = parseInt(hex.replace("#", ""), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

const dataUrlBytes = (src: string) => Uint8Array.from(atob(src.slice(src.indexOf(",") + 1)), (c) => c.charCodeAt(0));

/** Draws laid-out pages into a PDF with the same shaped text runs the preview shows. Fonts are embedded whole. */
export async function renderPdf(pages: Page[], paper: PaperSize, engine: TextEngine, title: string): Promise<Uint8Array> {
  const [{ PDFDocument, rgb }, fontkit] = await Promise.all([import("pdf-lib"), import("fontkit")]);
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit as unknown as Parameters<typeof doc.registerFontkit>[0]);
  doc.setTitle(title);
  doc.setCreator("AnyKit App");
  doc.setProducer("AnyKit App");

  const fonts = new Map<string, Promise<PDFFont>>();
  const font = (id: FontId, bold: boolean) => {
    const key = `${id}:${bold}`;
    if (!fonts.has(key)) {
      const loaded = engine.fonts.find((f) => f.id === id)!;
      fonts.set(key, doc.embedFont(bold && loaded.boldBytes ? loaded.boldBytes : loaded.regularBytes, { subset: false, features: NO_LIGATURES.includes(id) ? noLigatureFeatures : undefined }));
    }
    return fonts.get(key)!;
  };
  const images = new Map<string, Promise<PDFImage>>();
  const image = (src: string) => {
    if (!images.has(src)) images.set(src, src.startsWith("data:image/png") ? doc.embedPng(dataUrlBytes(src)) : doc.embedJpg(dataUrlBytes(src)));
    return images.get(src)!;
  };

  for (const page of pages) {
    const pdfPage = doc.addPage([paper.width, paper.height]);
    for (const item of page.items) {
      if (item.kind === "rect") pdfPage.drawRectangle({ x: item.x, y: paper.height - item.y - item.h, width: item.w, height: item.h, color: rgb(...rgbOf(item.fill)) });
      else if (item.kind === "line") pdfPage.drawLine({ start: { x: item.x1, y: paper.height - item.y1 }, end: { x: item.x2, y: paper.height - item.y2 }, thickness: item.width, color: rgb(...rgbOf(item.color)) });
      else if (item.kind === "image") pdfPage.drawImage(await image(item.src), { x: item.x, y: paper.height - item.y - item.h, width: item.w, height: item.h });
      else {
        for (const run of engine.shape(item.text, item.size, item.bold)) {
          pdfPage.drawText(run.text, { x: item.x + run.x, y: paper.height - item.y - BASELINE * item.size, size: item.size, font: await font(run.fontId, run.bold), color: rgb(...rgbOf(item.color)) });
        }
      }
    }
  }
  return doc.save();
}
