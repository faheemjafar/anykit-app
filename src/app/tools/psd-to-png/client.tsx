"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Download, Eye, EyeOff, FileArchive, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Chip, FileDropzone, formatBytes, PrivacyNote, Segmented, Stat, StatGrid, StatusBadge, ToolAlert, ToolPanel, Toggle, canvasToBlob } from "@/components/tool";
import { downloadBlob } from "@/lib/download";
import { MAX_PSD_BYTES, canvasBlend, checkPsd, collectLayers, isBlank, layerFileNames, toRgba8, type LayerEntry, type Rgba8 } from "@/lib/psd";

type Source = "saved" | "layers";

interface Doc {
  name: string;
  size: number;
  width: number;
  height: number;
  /** The flattened preview Photoshop saved in the file, when it has one. */
  saved: Rgba8 | null;
  layers: LayerEntry[];
  groups: number;
  empty: number;
  thumbs: string[];
}

const THUMB = 40;
const CHECKER = { backgroundImage: "linear-gradient(45deg,#d6d3d1 25%,transparent 25%,transparent 75%,#d6d3d1 75%),linear-gradient(45deg,#d6d3d1 25%,transparent 25%,transparent 75%,#d6d3d1 75%)", backgroundSize: "16px 16px", backgroundPosition: "0 0,8px 8px", backgroundColor: "#f5f5f4" };

function pixelsToCanvas(p: Rgba8) {
  const canvas = document.createElement("canvas");
  canvas.width = p.width;
  canvas.height = p.height;
  canvas.getContext("2d")!.putImageData(new ImageData(p.data as Uint8ClampedArray<ArrayBuffer>, p.width, p.height), 0, 0);
  return canvas;
}

const layerCanvases = new WeakMap<LayerEntry, HTMLCanvasElement>();
const layerCanvas = (l: LayerEntry) => {
  let c = layerCanvases.get(l);
  if (!c) layerCanvases.set(l, (c = pixelsToCanvas(l.pixels)));
  return c;
};

/** Visible layers drawn bottom to top with their opacity and blend mode. Masks and layer effects are not applied. */
function compose(doc: Doc, hidden: Set<number>): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = doc.width;
  canvas.height = doc.height;
  const ctx = canvas.getContext("2d")!;
  for (let i = doc.layers.length - 1; i >= 0; i--) {
    const l = doc.layers[i];
    if (hidden.has(l.id)) continue;
    ctx.globalAlpha = l.opacity;
    ctx.globalCompositeOperation = canvasBlend(l.blendMode);
    ctx.drawImage(layerCanvas(l), l.x, l.y);
  }
  return canvas;
}

function fullSize(doc: Doc, l: LayerEntry) {
  const canvas = document.createElement("canvas");
  canvas.width = doc.width;
  canvas.height = doc.height;
  canvas.getContext("2d")!.drawImage(layerCanvas(l), l.x, l.y);
  return canvas;
}

async function readDoc(file: File): Promise<Doc> {
  if (file.size > MAX_PSD_BYTES) throw new Error(`This file is ${formatBytes(file.size)}. Files over ${formatBytes(MAX_PSD_BYTES)} are too large for the browser.`);
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!checkPsd(bytes)) throw new Error("This is not a Photoshop file (.psd or .psb).");
  const { readPsd } = await import("ag-psd");
  const psd = readPsd(bytes, { useImageData: true, skipThumbnail: true, skipLinkedFilesData: true });
  const tree = collectLayers(psd.children);
  const saved = psd.imageData && !isBlank(psd.imageData) ? toRgba8(psd.imageData) : null;
  const thumbs = tree.layers.map((l) => {
    const k = Math.min(1, THUMB / Math.max(l.pixels.width, l.pixels.height));
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(l.pixels.width * k));
    c.height = Math.max(1, Math.round(l.pixels.height * k));
    c.getContext("2d")!.drawImage(layerCanvas(l), 0, 0, c.width, c.height);
    return c.toDataURL();
  });
  return { name: file.name.replace(/\.(psd|psb)$/i, ""), size: file.size, width: psd.width, height: psd.height, saved, layers: tree.layers, groups: tree.groups, empty: tree.empty, thumbs };
}

export default function PsdToPng() {
  const [doc, setDoc] = useState<Doc | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [source, setSource] = useState<Source>("saved");
  const [hidden, setHidden] = useState<Set<number>>(new Set());
  const [fullCanvas, setFullCanvas] = useState(false);
  const preview = useRef<HTMLCanvasElement>(null);

  const open = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setBusy("Reading file…");
    setError(null);
    await new Promise((r) => setTimeout(r, 30));
    try {
      const next = await readDoc(file);
      setDoc(next);
      setHidden(new Set(next.layers.filter((l) => l.hidden).map((l) => l.id)));
      setSource(next.saved ? "saved" : "layers");
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : "This file could not be read. It may be damaged or use a feature that is not supported.");
    } finally {
      setBusy(null);
    }
  };

  const composite = useMemo(() => {
    if (!doc) return null;
    try {
      return source === "saved" && doc.saved ? pixelsToCanvas(doc.saved) : compose(doc, hidden);
    } catch {
      return null;
    }
  }, [doc, source, hidden]);

  useEffect(() => {
    const c = preview.current;
    if (!c || !composite) return;
    c.width = composite.width;
    c.height = composite.height;
    const ctx = c.getContext("2d")!;
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.drawImage(composite, 0, 0);
  }, [composite]);

  const toggle = (id: number) => {
    setSource("layers");
    setHidden((h) => {
      const n = new Set(h);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  };

  const run = async (label: string, job: () => Promise<void>) => {
    setBusy(label);
    setError(null);
    await new Promise((r) => setTimeout(r, 30));
    try {
      await job();
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : "The PNG could not be created. The image may be too large for your browser.");
    } finally {
      setBusy(null);
    }
  };
  const layerBlob = (l: LayerEntry) => canvasToBlob(fullCanvas && doc ? fullSize(doc, l) : layerCanvas(l), "image/png");
  const downloadFlat = () => run("Creating PNG…", async () => downloadBlob(await canvasToBlob(composite!, "image/png"), `${doc!.name}.png`));
  const downloadLayer = (l: LayerEntry, name: string) => run("Creating PNG…", async () => downloadBlob(await layerBlob(l), name));
  const downloadZip = () =>
    run("Zipping layers…", async () => {
      const { default: JSZip } = await import("jszip");
      const zip = new JSZip();
      const names = layerFileNames(doc!.layers);
      for (let i = 0; i < doc!.layers.length; i++) zip.file(names[i], await layerBlob(doc!.layers[i]));
      downloadBlob(await zip.generateAsync({ type: "blob" }), `${doc!.name}-layers.zip`);
    });

  const names = useMemo(() => (doc ? layerFileNames(doc.layers) : []), [doc]);

  if (!doc)
    return (
      <div className="space-y-3">
        <FileDropzone onFiles={open} accept=".psd,.psb,image/vnd.adobe.photoshop" disabled={!!busy} title={busy ?? "Drop a PSD file here or click to browse"} hint="Photoshop .psd files are read in your browser; nothing is uploaded." />
        {error && <ToolAlert tone="error">{error}</ToolAlert>}
      </div>
    );

  return (
    <div className="grid gap-3 xl:grid-cols-2">
      <ToolPanel
        title="Image"
        className="min-w-0 xl:sticky xl:top-16 self-start"
        actions={<Button variant="ghost" size="sm" onClick={() => { setDoc(null); setError(null); }}><Trash2 /> Close</Button>}
        footer={
          <div className="w-full space-y-2">
            <Button size="lg" className="w-full" onClick={downloadFlat} disabled={!!busy || !composite}><Download /> {busy ?? "Download PNG"}</Button>
            <PrivacyNote>Your file is converted in this browser; nothing is uploaded.</PrivacyNote>
          </div>
        }
        bodyClassName="p-3 space-y-3"
      >
        <StatGrid>
          <Stat label="Size" value={`${doc.width} × ${doc.height}`} hint="pixels" />
          <Stat label="Layers" value={String(doc.layers.length)} hint={doc.groups ? `${doc.groups} ${doc.groups === 1 ? "group" : "groups"}` : undefined} />
          <Stat label="File" value={formatBytes(doc.size)} />
        </StatGrid>
        {doc.saved && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-muted-foreground">Image from</span>
            <Segmented size="sm" value={source} onChange={setSource} options={[{ value: "saved", label: "Saved preview" }, { value: "layers", label: "Visible layers" }]} />
          </div>
        )}
        {!doc.saved && <ToolAlert tone="info">This file has no saved flattened image, so it is built from the visible layers. Masks and layer effects are not applied.</ToolAlert>}
        {source === "layers" && doc.saved && <p className="text-[12px] text-muted-foreground">Built from the visible layers. Masks and layer effects are not applied, so it can differ from Photoshop&apos;s own preview.</p>}
        {error && <ToolAlert tone="error">{error}</ToolAlert>}
        {composite ? (
          <div className="max-h-[60vh] overflow-auto rounded-md border border-border p-2 custom-scrollbar" style={CHECKER}>
            <canvas ref={preview} className="mx-auto block h-auto max-w-full" aria-label="Preview of the converted image" />
          </div>
        ) : (
          <ToolAlert tone="error">The image is too large to preview in this browser.</ToolAlert>
        )}
      </ToolPanel>

      <ToolPanel
        title={`Layers (${doc.layers.length})`}
        className="min-w-0"
        actions={<Button variant="ghost" size="sm" onClick={downloadZip} disabled={!!busy || doc.layers.length === 0}><FileArchive /> All as ZIP</Button>}
      >
        <div className="flex flex-wrap items-center gap-3 border-b border-border px-3 py-2">
          <Toggle label="Full canvas size" checked={fullCanvas} onChange={setFullCanvas} hint="Place each layer on a transparent canvas the size of the image" />
          <Chip size="sm" onClick={() => { setSource("layers"); setHidden(new Set()); }}>Show all</Chip>
          <Chip size="sm" onClick={() => { setSource("layers"); setHidden(new Set(doc.layers.map((l) => l.id))); }}>Hide all</Chip>
        </div>
        {doc.layers.length === 0 ? (
          <p className="p-4 text-[13px] text-muted-foreground">This file has no layers with pixels.{doc.empty > 0 ? ` (${doc.empty} adjustment or empty layers were skipped.)` : ""}</p>
        ) : (
          <ul className="max-h-[70vh] divide-y divide-border overflow-auto custom-scrollbar">
            {doc.layers.map((l, i) => (
              <li key={l.id} className="flex items-center gap-2.5 px-3 py-1.5">
                <Button variant="ghost" size="icon-sm" onClick={() => toggle(l.id)} aria-label={`${hidden.has(l.id) ? "Show" : "Hide"} ${l.name}`} aria-pressed={!hidden.has(l.id)}>{hidden.has(l.id) ? <EyeOff /> : <Eye />}</Button>
                <img src={doc.thumbs[i]} alt="" className="h-10 w-10 shrink-0 rounded-sm border border-border object-contain" style={CHECKER} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px]" title={l.name}>{l.name}</p>
                  <p className="truncate text-[11px] text-muted-foreground">{l.pixels.width} × {l.pixels.height}{l.groups.length > 0 && ` · ${l.groups.join(" / ")}`}</p>
                </div>
                {l.hidden && <StatusBadge>Hidden in file</StatusBadge>}
                <Button variant="ghost" size="icon-sm" onClick={() => downloadLayer(l, names[i])} disabled={!!busy} aria-label={`Download ${l.name} as PNG`}><Download /></Button>
              </li>
            ))}
          </ul>
        )}
      </ToolPanel>
    </div>
  );
}
