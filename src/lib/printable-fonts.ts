// Fonts and text shaping for the printable document engine. The same shaped runs
// position text in the preview and in the PDF, so both match.
import type { Font } from "fontkit";

export type FontId = "latin" | "latinExt" | "cyrillic" | "greek" | "devanagari" | "bengali" | "arabic";

interface FontDef {
  id: FontId;
  regular: string;
  bold?: string;
  /** Code point ranges worth loading this font for. */
  ranges: [number, number][];
}

/** Priority order: the first font that has a letter's glyph draws it. */
export const FONT_DEFS: FontDef[] = [
  { id: "latin", regular: "noto-sans-latin-400.ttf", bold: "noto-sans-latin-700.ttf", ranges: [[0x20, 0x24f]] },
  { id: "latinExt", regular: "noto-sans-latin-ext-400.ttf", ranges: [[0x100, 0x24f], [0x1e00, 0x1eff], [0x2070, 0x209f], [0x20a0, 0x20cf], [0x2c60, 0x2c7f], [0xa720, 0xa7ff]] },
  { id: "cyrillic", regular: "noto-sans-cyrillic-400.ttf", bold: "noto-sans-cyrillic-700.ttf", ranges: [[0x400, 0x52f]] },
  { id: "greek", regular: "noto-sans-greek-400.ttf", bold: "noto-sans-greek-700.ttf", ranges: [[0x370, 0x3ff]] },
  { id: "devanagari", regular: "noto-sans-devanagari-400.ttf", ranges: [[0x900, 0x97f]] },
  { id: "bengali", regular: "noto-sans-bengali-400.ttf", ranges: [[0x980, 0x9ff]] },
  { id: "arabic", regular: "noto-sans-arabic-400.ttf", ranges: [[0x600, 0x6ff], [0x750, 0x77f], [0xfb50, 0xfdff], [0xfe70, 0xfeff]] },
];

/** Alphabetic scripts are drawn without ligatures: a ligature glyph breaks searching and copying text from the PDF. */
export const NO_LIGATURES: FontId[] = ["latin", "latinExt", "cyrillic", "greek"];
export const noLigatureFeatures = { liga: false, clig: false };

export interface LoadedFont {
  id: FontId;
  regular: Font;
  regularBytes: Uint8Array;
  bold?: Font;
  boldBytes?: Uint8Array;
}

export interface Run {
  fontId: FontId;
  bold: boolean;
  text: string;
  /** Offset from the start of the line, in points. */
  x: number;
  width: number;
  rtl: boolean;
}

export interface TextEngine {
  /** Ids of the loaded fonts. */
  fontIds: FontId[];
  fonts: LoadedFont[];
  width: (text: string, size: number, bold?: boolean) => number;
  /** Runs in visual (left to right) order. */
  shape: (text: string, size: number, bold?: boolean) => Run[];
  /** Characters no loaded font can draw (they print as "?"). */
  unsupported: (text: string) => string[];
}

const BIDI_CONTROLS = /[\u200e\u200f\u061c\u202a-\u202e\u2066-\u2069\ufeff\u00ad]/g;
const STICKY = /[\s\p{P}\p{S}\p{M}\u200c\u200d]/u;
const ASCII_DIGIT = /[0-9]/;
const STRONG_RTL = /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufeff]/;

export const normalizeText = (text: string) => text.replace(BIDI_CONTROLS, "").replace(/\t/g, " ").replace(/[\r\n]+/g, " ");

/** Fonts (beyond the always-loaded Latin) that the text needs. */
export function fontsNeeded(text: string): FontId[] {
  const ids = new Set<FontId>(["latin"]);
  for (const ch of normalizeText(text)) {
    const cp = ch.codePointAt(0)!;
    if (cp < 0x100) continue;
    for (const def of FONT_DEFS) if (def.id !== "latin" && def.ranges.some(([a, b]) => cp >= a && cp <= b)) ids.add(def.id);
  }
  return FONT_DEFS.map((d) => d.id).filter((id) => ids.has(id));
}

type Reader = (file: string) => Promise<Uint8Array>;

const bytesCache = new Map<string, Promise<Uint8Array>>();
const engineCache = new Map<string, Promise<TextEngine>>();

/** Loads the fonts for these ids (cached) and builds a text engine. `read` fetches a font file by name. */
export function loadTextEngine(ids: FontId[], read: Reader): Promise<TextEngine> {
  const key = ids.join(",");
  const cached = engineCache.get(key);
  if (cached) return cached;
  const promise = (async () => {
    const { create } = await import("fontkit");
    const get = (file: string) => {
      if (!bytesCache.has(file)) bytesCache.set(file, read(file));
      return bytesCache.get(file)!;
    };
    const loaded: LoadedFont[] = [];
    for (const def of FONT_DEFS.filter((d) => ids.includes(d.id))) {
      const regularBytes = await get(def.regular);
      const boldBytes = def.bold ? await get(def.bold) : undefined;
      loaded.push({
        id: def.id,
        regularBytes,
        regular: create(regularBytes as Buffer) as Font,
        boldBytes,
        bold: boldBytes ? (create(boldBytes as Buffer) as Font) : undefined,
      });
    }
    return createTextEngine(loaded);
  })();
  engineCache.set(key, promise);
  promise.catch(() => engineCache.delete(key));
  return promise;
}

export function createTextEngine(fonts: LoadedFont[]): TextEngine {
  const widthCache = new Map<Font, Map<string, number>>();
  const pick = (cp: number) => fonts.find((f) => f.regular.hasGlyphForCodePoint(cp));

  const classify = (text: string) => {
    const bad: string[] = [];
    const runs: { font: LoadedFont; text: string }[] = [];
    let current: LoadedFont | undefined;
    for (const raw of normalizeText(text)) {
      const cp = raw.codePointAt(0)!;
      let ch = raw;
      let font: LoadedFont | undefined;
      if (ASCII_DIGIT.test(ch)) font = fonts[0];
      else if (current && STICKY.test(ch) && current.regular.hasGlyphForCodePoint(cp)) font = current;
      else font = pick(cp);
      if (!font) {
        bad.push(ch);
        ch = "?";
        font = fonts[0];
      }
      const last = runs[runs.length - 1];
      if (last && last.font === font) last.text += ch;
      else runs.push({ font, text: ch });
      if (!(STICKY.test(raw) && current)) current = font;
    }
    return { runs, bad };
  };

  const unitWidth = (font: Font, text: string, id: FontId) => {
    let cache = widthCache.get(font);
    if (!cache) widthCache.set(font, (cache = new Map()));
    let w = cache.get(text);
    if (w === undefined) {
      w = font.layout(text, NO_LIGATURES.includes(id) ? noLigatureFeatures : undefined).advanceWidth / font.unitsPerEm;
      cache.set(text, w);
    }
    return w;
  };

  const shape = (text: string, size: number, bold = false): Run[] => {
    const { runs } = classify(text);
    const placed = runs.map(({ font, text: t }) => {
      const useBold = bold && !!font.bold;
      return { fontId: font.id, bold: useBold, text: t, rtl: font.id === "arabic" && STRONG_RTL.test(t), width: unitWidth(useBold ? font.bold! : font.regular, t, font.id) * size, x: 0 };
    });
    const firstStrong = text.match(/[\p{L}]/u)?.[0];
    if (firstStrong && STRONG_RTL.test(firstStrong)) placed.reverse();
    let x = 0;
    for (const run of placed) {
      run.x = x;
      x += run.width;
    }
    return placed;
  };

  return {
    fontIds: fonts.map((f) => f.id),
    fonts,
    shape,
    width: (text, size, bold) => shape(text, size, bold).reduce((sum, r) => sum + r.width, 0),
    unsupported: (text) => [...new Set(classify(text).bad)],
  };
}
