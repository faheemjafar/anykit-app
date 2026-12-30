export interface PixelDataLike {
  width: number;
  height: number;
  data: Uint8ClampedArray | Uint8Array | Uint16Array | Float32Array;
}

export interface Rgba8 {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}

/** 8-bit RGBA from 8, 16 (0-65535) or 32-bit float (linear, 0-1) pixels. Alpha is never gamma-encoded. */
export function toRgba8(p: PixelDataLike): Rgba8 {
  const { data } = p;
  if (data instanceof Uint8ClampedArray) return p as Rgba8;
  const out = new Uint8ClampedArray(data.length);
  if (data instanceof Uint8Array) out.set(data);
  else if (data instanceof Uint16Array) for (let i = 0; i < data.length; i++) out[i] = Math.round(data[i] / 257);
  else {
    const srgb = (v: number) => {
      const c = Math.min(1, Math.max(0, v));
      return c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
    };
    for (let i = 0; i < data.length; i++) out[i] = Math.round((i % 4 === 3 ? Math.min(1, Math.max(0, data[i])) : srgb(data[i])) * 255);
  }
  return { width: p.width, height: p.height, data: out };
}

export interface PsdLayerLike {
  name?: string;
  hidden?: boolean;
  opacity?: number;
  blendMode?: string;
  left?: number;
  top?: number;
  right?: number;
  bottom?: number;
  imageData?: PixelDataLike;
  children?: PsdLayerLike[];
}

export interface LayerEntry {
  id: number;
  name: string;
  /** Names of the groups it sits in, outermost first. */
  groups: string[];
  /** Hidden itself or inside a hidden group. */
  hidden: boolean;
  /** Layer opacity times that of its groups, 0 to 1. */
  opacity: number;
  blendMode: string;
  x: number;
  y: number;
  pixels: Rgba8;
}

export interface LayerTree {
  /** Layers with pixels, topmost first. */
  layers: LayerEntry[];
  groups: number;
  /** Layers with no pixels (adjustment, empty, text without a raster). */
  empty: number;
}

export const MAX_PSD_BYTES = 300 * 1024 * 1024;

/** PSD (version 1) and PSB (version 2) start with "8BPS" and the version. */
export function checkPsd(bytes: Uint8Array): "psd" | "psb" | null {
  if (bytes.length < 26 || bytes[0] !== 0x38 || bytes[1] !== 0x42 || bytes[2] !== 0x50 || bytes[3] !== 0x53) return null;
  const version = (bytes[4] << 8) | bytes[5];
  return version === 1 ? "psd" : version === 2 ? "psb" : null;
}

/** Flattens the layer tree. PSD files list layers bottom to top; the result is topmost first, as in Photoshop. */
export function collectLayers(roots: PsdLayerLike[] | undefined): LayerTree {
  const layers: LayerEntry[] = [];
  let groups = 0;
  let empty = 0;
  const walk = (list: PsdLayerLike[], names: string[], hidden: boolean, opacity: number) => {
    for (let i = list.length - 1; i >= 0; i--) {
      const l = list[i];
      const isHidden = hidden || !!l.hidden;
      const op = opacity * (l.opacity ?? 1);
      if (l.children) {
        groups++;
        walk(l.children, [...names, l.name ?? "Group"], isHidden, op);
      } else if (l.imageData && l.imageData.width > 0 && l.imageData.height > 0) {
        layers.push({ id: layers.length, name: l.name || "Layer", groups: names, hidden: isHidden, opacity: op, blendMode: l.blendMode ?? "normal", x: l.left ?? 0, y: l.top ?? 0, pixels: toRgba8(l.imageData) });
      } else empty++;
    }
  };
  walk(roots ?? [], [], false, 1);
  return { layers, groups, empty };
}

/** Safe, unique, ordered file names for exporting layers: "01_Background.png". */
export function layerFileNames(layers: { name: string }[]): string[] {
  const pad = String(layers.length).length;
  return layers.map((l, i) => {
    const safe = l.name.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, "_").replace(/\s+/g, " ").trim().replace(/^\.+/, "").slice(0, 80).trim() || "Layer";
    return `${String(i + 1).padStart(pad, "0")}_${safe}.png`;
  });
}

/** True when every pixel is fully transparent. */
export const isBlank = (p: PixelDataLike) => {
  for (let i = 3; i < p.data.length; i += 4) if (p.data[i] !== 0) return false;
  return true;
};

/** Canvas blend mode for a Photoshop blend mode name; modes without an equivalent are drawn as normal. */
export function canvasBlend(mode: string): GlobalCompositeOperation {
  const m = mode.replace(/ /g, "-");
  const known = ["multiply", "screen", "overlay", "darken", "lighten", "color-dodge", "color-burn", "hard-light", "soft-light", "difference", "exclusion", "hue", "saturation", "color", "luminosity"];
  return (known.includes(m) ? m : "source-over") as GlobalCompositeOperation;
}
