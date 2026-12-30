"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { downloadBlob } from "@/lib/download";
import { createLocalStore, useLocalStore } from "@/lib/local-store";
import { LINE_HEIGHT, PAPERS, documentText, layoutDocument, type DocumentSpec, type Layout, type PaperSize } from "@/lib/printable";
import { NO_LIGATURES, fontsNeeded, loadTextEngine, type FontId, type TextEngine } from "@/lib/printable-fonts";
import { renderPdf } from "@/lib/printable-pdf";
import { Segmented } from "./fields";
import { PrivacyNote, StatusBadge, ToolAlert } from "./status";
import { ToolPanel } from "./tool-panel";

const paperStore = createLocalStore<PaperSize["id"]>("printable-paper", "a4", (raw) => (PAPERS.some((p) => p.id === raw) ? (raw as PaperSize["id"]) : "a4"));

const readFont = async (file: string) => {
  const res = await fetch(`/fonts/${file}`);
  if (!res.ok) throw new Error(`Could not load font ${file}`);
  return new Uint8Array(await res.arrayBuffer());
};

const registered = new Set<string>();

/** Makes the engine's fonts available to CSS, so the preview draws the same glyphs as the PDF. */
async function registerWebFonts(engine: TextEngine) {
  await Promise.all(
    engine.fonts.flatMap((f) => [
      [f.id, "400", f.regularBytes] as const,
      ...(f.boldBytes ? [[f.id, "700", f.boldBytes] as const] : []),
    ]).map(async ([id, weight, bytes]) => {
      const key = `${id}-${weight}`;
      if (registered.has(key)) return;
      registered.add(key);
      const face = new FontFace(`ak-${id}`, bytes.slice().buffer, { weight });
      await face.load();
      document.fonts.add(face);
    })
  );
}

function useTextEngine(text: string) {
  const key = useMemo(() => fontsNeeded(text).join(","), [text]);
  const [state, setState] = useState<{ key: string; engine: TextEngine } | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let live = true;
    loadTextEngine(key.split(",") as FontId[], readFont)
      .then(async (engine) => {
        await registerWebFonts(engine);
        if (live) {
          setState({ key, engine });
          setError(false);
        }
      })
      .catch(() => live && setError(true));
    return () => {
      live = false;
    };
  }, [key]);
  return { engine: state?.engine ?? null, current: state?.key === key, error };
}

const pct = (value: number, total: number) => `${(value / total) * 100}%`;

function PagePreview({ page, paper, engine, index, count }: { page: Layout["pages"][number]; paper: PaperSize; engine: TextEngine; index: number; count: number }) {
  const { width: W, height: H } = paper;
  return (
    <div
      role="img"
      aria-label={`Page ${index + 1} of ${count}`}
      className="relative w-full overflow-hidden border border-border bg-white text-stone-900"
      style={{ aspectRatio: `${W} / ${H}`, containerType: "inline-size" }}
    >
      {page.items.map((item, i) => {
        if (item.kind === "rect") return <div key={i} className="absolute" style={{ left: pct(item.x, W), top: pct(item.y, H), width: pct(item.w, W), height: pct(item.h, H), background: item.fill }} />;
        if (item.kind === "line") return <div key={i} className="absolute" style={{ left: pct(item.x1, W), top: pct(item.y1, H), width: pct(item.x2 - item.x1, W), height: pct(Math.max(item.width, 0.5), H), background: item.color }} />;
        if (item.kind === "image") return <img key={i} src={item.src} alt="" className="absolute" style={{ left: pct(item.x, W), top: pct(item.y, H), width: pct(item.w, W), height: pct(item.h, H) }} />;
        return engine.shape(item.text, item.size, item.bold).map((run, r) => (
          <span
            key={`${i}-${r}`}
            className="absolute whitespace-pre"
            style={{ left: pct(item.x + run.x, W), top: pct(item.y, H), fontSize: `${(item.size / W) * 100}cqw`, lineHeight: LINE_HEIGHT, color: item.color, fontFamily: `"ak-${run.fontId}"`, fontWeight: run.bold ? 700 : 400, fontVariantLigatures: NO_LIGATURES.includes(run.fontId) ? "none" : "normal", direction: run.rtl ? "rtl" : "ltr" }}
          >
            {run.text}
          </span>
        ));
      })}
    </div>
  );
}

interface PrintableToolProps {
  /** The input form (ToolPanels). It sits beside the preview on wide screens. */
  form: ReactNode;
  /** The document without its paper size; keep it memoized so the preview doesn't re-layout needlessly. */
  spec: Omit<DocumentSpec, "paper">;
  filename: string;
  /** PDF title. */
  title: string;
  /** Set when the form has errors that make the output wrong; the PDF can't be downloaded. */
  blocked?: string;
}

/**
 * Shared workspace for printable documents: your form beside a live, paginated
 * preview with paper-size choice and PDF export. Fonts for Latin, Cyrillic, Greek,
 * Devanagari, Bengali and Arabic text load on demand from /fonts. Build the spec
 * with src/lib/printable.ts blocks; see src/lib/printable.ts and printable-fonts.ts.
 */
export function PrintableTool({ form, spec, filename, title, blocked }: PrintableToolProps) {
  const [paperId, setPaperId] = useLocalStore(paperStore);
  const paper = PAPERS.find((p) => p.id === paperId) ?? PAPERS[0];
  const full = useMemo<DocumentSpec>(() => ({ ...spec, paper }), [spec, paper]);
  const text = useMemo(() => documentText(full), [full]);
  const { engine, current, error: fontError } = useTextEngine(text);
  const [busy, setBusy] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const layout = useMemo(() => {
    if (!engine) return null;
    try {
      return { ...layoutDocument(full, { width: engine.width }), error: null };
    } catch (e) {
      return { pages: [], error: e instanceof Error ? e.message : "Layout failed." };
    }
  }, [engine, full]);
  const unsupported = useMemo(() => (engine && current ? engine.unsupported(text) : []), [engine, current, text]);

  const download = async () => {
    if (!engine || !layout) return;
    setBusy(true);
    setExportError(null);
    try {
      downloadBlob(new Blob([await renderPdf(layout.pages, paper, engine, title) as BlobPart], { type: "application/pdf" }), filename);
    } catch {
      setExportError("The PDF could not be created. Try again, or use a smaller logo.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-3 xl:grid-cols-2">
      <div className="min-w-0 space-y-3">{form}</div>
      <ToolPanel
        title="Preview"
        className="min-w-0 xl:sticky xl:top-16 self-start"
        actions={
          <>
            {layout && layout.pages.length > 0 && <StatusBadge>{layout.pages.length} {layout.pages.length === 1 ? "page" : "pages"}</StatusBadge>}
            <Segmented size="sm" value={paper.id} onChange={setPaperId} options={PAPERS.map((p) => ({ value: p.id, label: p.label }))} />
          </>
        }
        footer={
          <div className="w-full space-y-2">
            <Button size="lg" onClick={download} disabled={busy || !layout || !current || !!layout.error || !!blocked} className="w-full">
              <Download /> {busy ? "Building PDF…" : "Download PDF"}
            </Button>
            <PrivacyNote>Your document is built in this browser; nothing is uploaded.</PrivacyNote>
          </div>
        }
      >
        <div className="max-h-[75vh] space-y-3 overflow-auto bg-muted/50 p-3 custom-scrollbar">
          {blocked && <ToolAlert tone="warning">{blocked}</ToolAlert>}
          {unsupported.length > 0 && <ToolAlert tone="warning" title="Some characters can't be printed">These appear as “?” in the PDF: {unsupported.slice(0, 12).join(" ")}</ToolAlert>}
          {(fontError || exportError || layout?.error) && <ToolAlert tone="error">{exportError ?? layout?.error ?? "The fonts for this document could not be loaded. Check your connection and reload."}</ToolAlert>}
          {!layout ? (
            <p className="py-10 text-center text-sm text-muted-foreground">Loading fonts…</p>
          ) : (
            layout.pages.map((page, i) => <PagePreview key={i} page={page} paper={paper} engine={engine!} index={i} count={layout.pages.length} />)
          )}
        </div>
      </ToolPanel>
    </div>
  );
}
