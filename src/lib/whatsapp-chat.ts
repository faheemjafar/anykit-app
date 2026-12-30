import { MUTED, type Block, type DocumentSpec, type PaperSize } from "./printable";

export interface ChatMessage {
  date: string;
  time: string;
  /** Empty for system notices such as "Messages are end-to-end encrypted". */
  sender: string;
  text: string;
  /** File name of an attachment, when the message has one. */
  attachment?: string;
}

const MARKS = /[\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g;
const DATE = String.raw`(\d{1,4}[/.\-]\d{1,2}[/.\-]\d{1,4})\.?`;
const TIME = String.raw`(\d{1,2}[:.]\d{2}(?:[:.]\d{2})?(?:\s?(?:[AaPp]\.?\s?[Mm]\.?))?)`;
const ANDROID = new RegExp(String.raw`^${DATE},?\s+${TIME}\s+-\s+([\s\S]*)$`);
const IPHONE = new RegExp(String.raw`^\[${DATE},?\s+${TIME}\]\s+([\s\S]*)$`);
const ATTACHED = /^(?:<attached:\s*(.+?)>|(.+?)\s+\((?:file attached|datei angehängt|archivo adjunto|fichier joint)\))\s*(?:\n([\s\S]*))?$/i;
const SENDER = /^([^:\n"“]{1,60}?): ([\s\S]*)$/;

/** Parses a WhatsApp "Export chat" text file (Android or iPhone). Lines that do not start a message continue the previous one. */
export function parseChat(raw: string): ChatMessage[] {
  const out: ChatMessage[] = [];
  for (const line of raw.replace(/\r\n?/g, "\n").split("\n")) {
    const clean = line.replace(MARKS, "");
    const m = IPHONE.exec(clean) ?? ANDROID.exec(clean);
    if (!m) {
      const last = out[out.length - 1];
      if (last) last.text += `\n${line.replace(/^\ufeff/, "").replace(/[\u200e\u200f]/g, "")}`;
      continue;
    }
    const [, date, time, rest] = m;
    const s = SENDER.exec(rest);
    out.push({ date, time: time.replace(/\s+/g, " ").trim(), sender: s ? s[1].trim() : "", text: s ? s[2] : rest });
  }
  for (const msg of out) {
    msg.text = msg.text.replace(/\n+$/, "");
    const a = ATTACHED.exec(msg.text.trim());
    if (a) {
      msg.attachment = (a[1] ?? a[2]).trim();
      msg.text = (a[3] ?? "").trim();
    }
  }
  return out;
}

export const IMAGE_EXT = /\.(jpe?g|png|webp|gif|bmp|avif)$/i;
export const baseName = (path: string) => path.replace(/\\/g, "/").split("/").pop() ?? path;

export interface ChatSummary {
  messages: number;
  people: string[];
  first?: string;
  last?: string;
  attachments: number;
}

export function summarize(messages: ChatMessage[]): ChatSummary {
  const people = [...new Set(messages.filter((m) => m.sender).map((m) => m.sender))];
  return { messages: messages.length, people, first: messages[0]?.date, last: messages[messages.length - 1]?.date, attachments: messages.filter((m) => m.attachment).length };
}

export interface ChatImage {
  src: string;
  width: number;
  height: number;
}

export interface ChatOptions {
  title: string;
  showSystem: boolean;
  showPhotos: boolean;
}

/** Longest message piece kept together on one page; longer messages are split by lines. */
const MAX_LINES = 30;
const PHOTO_MAX = { width: 220, height: 300 };

const chunk = (text: string): string[] => {
  const lines = text.split("\n");
  const parts: string[] = [];
  for (let i = 0; i < lines.length; i += MAX_LINES) parts.push(lines.slice(i, i + MAX_LINES).join("\n"));
  return parts.length ? parts : [""];
};

/** Builds the document: a heading per day, then each message with sender and time above its text and any photo below. */
export function buildChatSpec(messages: ChatMessage[], images: Map<string, ChatImage>, opts: ChatOptions, paper: PaperSize): DocumentSpec {
  const blocks: Block[] = [];
  const { people } = summarize(messages);
  blocks.push({ type: "text", text: opts.title || "WhatsApp chat", style: { size: 18, bold: true } });
  if (messages.length) blocks.push({ type: "text", text: `${people.join(", ")}  ·  ${messages[0].date} to ${messages[messages.length - 1].date}  ·  ${messages.length} messages`, style: { size: 9, color: MUTED }, space: 2 });
  let day = "";
  for (const m of messages) {
    if (!m.sender && !opts.showSystem) continue;
    if (m.date !== day) {
      day = m.date;
      blocks.push({ type: "rule", space: 12 }, { type: "text", text: day, style: { size: 11, bold: true, align: "center" }, space: 6 });
    }
    const photo = opts.showPhotos && m.attachment ? images.get(baseName(m.attachment)) : undefined;
    const note = m.attachment && !photo ? `[Attachment: ${m.attachment}]` : "";
    const body = [note, m.text].filter(Boolean).join(m.text && note ? "\n" : "");
    const label = m.sender ? `${m.sender}  ·  ${m.time}` : m.time;
    const parts = chunk(body);
    parts.forEach((part, i) => {
      blocks.push({ type: "columns", columns: [{ label: i === 0 ? label : `${label} (continued)`, text: part, style: m.sender ? undefined : { color: MUTED } }], space: i === 0 ? 8 : 0 });
    });
    if (photo) {
      const k = Math.min(1, PHOTO_MAX.width / photo.width, PHOTO_MAX.height / photo.height);
      blocks.push({ type: "image", src: photo.src, width: photo.width * k, height: photo.height * k, space: 4 });
    }
  }
  return { paper, blocks, pageNumbers: true, runningHeader: opts.title || "WhatsApp chat" };
}
