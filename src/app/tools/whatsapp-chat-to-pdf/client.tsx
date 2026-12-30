"use client";

import { useMemo, useState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FileDropzone, PrintableTool, Stat, StatGrid, ToolAlert, ToolPanel, Toggle } from "@/components/tool";
import { PAPERS } from "@/lib/printable";
import { IMAGE_EXT, baseName, buildChatSpec, parseChat, summarize, type ChatImage, type ChatMessage } from "@/lib/whatsapp-chat";

const MAX_PHOTOS = 300;
const MAX_SIDE = 900;

interface Loaded {
  name: string;
  messages: ChatMessage[];
  images: Map<string, ChatImage>;
  /** Attachments with a picture in the export that could not be decoded. */
  failed: number;
}

async function toImage(blob: Blob): Promise<ChatImage | null> {
  try {
    const bitmap = await createImageBitmap(blob);
    const k = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * k));
    const height = Math.max(1, Math.round(bitmap.height * k));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();
    return { src: canvas.toDataURL("image/jpeg", 0.8), width, height };
  } catch {
    return null;
  }
}

async function readFiles(files: File[]): Promise<Loaded> {
  let chatText: string | null = null;
  let chatName = "";
  const media = new Map<string, Blob>();
  for (const file of files) {
    if (/\.zip$/i.test(file.name)) {
      const { default: JSZip } = await import("jszip");
      const zip = await JSZip.loadAsync(file);
      const entries = Object.values(zip.files).filter((e) => !e.dir && !e.name.startsWith("__MACOSX"));
      const txt = entries.filter((e) => /\.txt$/i.test(e.name)).sort((a, b) => Number(/chat/i.test(baseName(b.name))) - Number(/chat/i.test(baseName(a.name))))[0];
      if (txt) {
        chatText = await txt.async("string");
        chatName = file.name.replace(/\.zip$/i, "");
      }
      for (const e of entries) if (IMAGE_EXT.test(e.name)) media.set(baseName(e.name), await e.async("blob"));
    } else if (/\.txt$/i.test(file.name) || file.type === "text/plain") {
      chatText = await file.text();
      chatName = file.name.replace(/\.txt$/i, "");
    } else if (IMAGE_EXT.test(file.name)) media.set(file.name, file);
  }
  if (chatText === null) throw new Error("No chat found. Choose the .txt file or the .zip from WhatsApp's Export chat.");
  const messages = parseChat(chatText);
  if (messages.length === 0) throw new Error("No messages found. This does not look like a WhatsApp export (lines start with a date and time).");
  const images = new Map<string, ChatImage>();
  let failed = 0;
  for (const name of new Set(messages.flatMap((m) => (m.attachment && media.has(baseName(m.attachment)) ? [baseName(m.attachment)] : [])))) {
    if (images.size >= MAX_PHOTOS) break;
    const img = await toImage(media.get(name)!);
    if (img) images.set(name, img);
    else failed++;
  }
  return { name: chatName, messages, images, failed };
}

export default function WhatsappChatToPdf() {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [title, setTitle] = useState("");
  const [showSystem, setShowSystem] = useState(false);
  const [showPhotos, setShowPhotos] = useState(true);

  const onFiles = async (files: File[]) => {
    setBusy(true);
    setError(null);
    try {
      const next = await readFiles(files);
      setLoaded(next);
      setTitle(next.name.replace(/^WhatsApp Chat (with|-) /i, "").trim() ? `WhatsApp chat: ${next.name.replace(/^WhatsApp Chat (with|-) /i, "").trim()}` : "WhatsApp chat");
    } catch (e) {
      setError(e instanceof Error ? e.message : "That file could not be read.");
    } finally {
      setBusy(false);
    }
  };

  const summary = useMemo(() => (loaded ? summarize(loaded.messages) : null), [loaded]);
  const spec = useMemo(
    () => buildChatSpec(loaded?.messages ?? [], loaded?.images ?? new Map(), { title: title.trim(), showSystem, showPhotos }, PAPERS[0]),
    [loaded, title, showSystem, showPhotos],
  );

  const form = (
    <>
      <ToolPanel
        title="Chat export"
        actions={loaded && <Button variant="ghost" size="sm" onClick={() => { setLoaded(null); setError(null); }}><Trash2 /> Clear</Button>}
        bodyClassName="p-3 space-y-3"
      >
        <FileDropzone
          onFiles={onFiles}
          multiple
          disabled={busy}
          accept=".txt,.zip,text/plain,application/zip,image/*"
          size={loaded ? "sm" : "lg"}
          title={busy ? "Reading chat…" : loaded ? "Open another export" : "Drop the exported chat here or click to browse"}
          hint="A .zip (with media) or .txt from WhatsApp's Export chat. You can also add photos."
        />
        {error && <ToolAlert tone="error">{error}</ToolAlert>}
        {loaded && summary && (
          <>
            <StatGrid>
              <Stat label="Messages" value={summary.messages.toLocaleString("en-US")} />
              <Stat label="People" value={String(summary.people.length)} />
              <Stat label="Photos found" value={`${loaded.images.size} of ${summary.attachments}`} />
            </StatGrid>
            {loaded.failed > 0 && <ToolAlert tone="warning">{loaded.failed} {loaded.failed === 1 ? "photo" : "photos"} could not be read and will be listed by file name.</ToolAlert>}
            {summary.attachments > loaded.images.size && loaded.failed === 0 && <p className="text-[12px] text-muted-foreground">Attachments without a picture in the export (videos, voice notes, documents, or &ldquo;without media&rdquo; exports) are listed by file name.</p>}
          </>
        )}
      </ToolPanel>

      <ToolPanel title="Options" bodyClassName="p-3 space-y-3">
        <Field label="Title" htmlFor="wa-title"><Input id="wa-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="WhatsApp chat" maxLength={100} /></Field>
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          <Toggle label="Include photos" checked={showPhotos} onChange={setShowPhotos} />
          <Toggle label="Include system messages" checked={showSystem} onChange={setShowSystem} hint="Encryption notices, joins, group changes" />
        </div>
      </ToolPanel>
    </>
  );

  return <PrintableTool form={form} spec={spec} filename={`${title.trim().replace(/[^\p{L}\p{N}-]+/gu, "_") || "whatsapp-chat"}.pdf`} title={title.trim() || "WhatsApp chat"} blocked={loaded ? undefined : "Open a chat export to see the PDF."} />;
}
