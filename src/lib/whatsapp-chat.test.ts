import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { PAPERS, layoutDocument } from "./printable";
import { buildChatSpec, parseChat, summarize } from "./whatsapp-chat";

const mono = { width: (t: string, size: number) => t.length * size * 0.5 };
const opts = { title: "Chat", showSystem: true, showPhotos: true };

describe("parseChat", () => {
  it("reads the Android 12-hour format with a narrow no-break space", () => {
    const [sys, a, b] = parseChat("12/31/23, 9:41\u202fPM - Messages and calls are end-to-end encrypted.\n12/31/23, 9:41\u202fPM - Anna: Happy new year!\n1/1/24, 12:00\u202fAM - Tom Lee: Same to you");
    assert.deepEqual(sys, { date: "12/31/23", time: "9:41 PM", sender: "", text: "Messages and calls are end-to-end encrypted." });
    assert.deepEqual(a, { date: "12/31/23", time: "9:41 PM", sender: "Anna", text: "Happy new year!" });
    assert.equal(b.sender, "Tom Lee");
    assert.equal(b.date, "1/1/24");
    assert.equal(b.time, "12:00 AM");
  });
  it("reads the Android 24-hour day-first format and dotted dates", () => {
    const m = parseChat("31/12/2023, 21:41 - Anna: Hi\n31.12.23, 21:42 - Tom: Hallo");
    assert.deepEqual(m.map((x) => [x.date, x.time, x.sender, x.text]), [["31/12/2023", "21:41", "Anna", "Hi"], ["31.12.23", "21:42", "Tom", "Hallo"]]);
  });
  it("reads the iPhone format with brackets, seconds and invisible marks", () => {
    const m = parseChat("\u200e[31/12/2023, 21:41:05] Anna: Hi there\n[12/31/23, 9:41:05 PM] ~Tom: Hey\n\u200e[31/12/2023, 21:42:00] Anna: \u200e<attached: 00000001-PHOTO-2023-12-31-21-42-00.jpg>");
    assert.equal(m[0].time, "21:41:05");
    assert.equal(m[0].sender, "Anna");
    assert.equal(m[1].time, "9:41:05 PM");
    assert.equal(m[1].sender, "~Tom");
    assert.equal(m[2].attachment, "00000001-PHOTO-2023-12-31-21-42-00.jpg");
    assert.equal(m[2].text, "");
  });
  it("appends lines that do not start a message", () => {
    const m = parseChat("31/12/2023, 21:41 - Anna: Line one\nline two\n\nline four\n31/12/2023, 21:43 - Tom: ok");
    assert.equal(m.length, 2);
    assert.equal(m[0].text, "Line one\nline two\n\nline four");
  });
  it("does not treat a date inside a message as a new message", () => {
    const m = parseChat("31/12/2023, 21:41 - Anna: See you on 1/1/2024, 10:00 - maybe");
    assert.equal(m.length, 1);
    assert.equal(m[0].text, "See you on 1/1/2024, 10:00 - maybe");
  });
  it("reads Android attachments with a caption", () => {
    const [a, b] = parseChat("31/12/2023, 21:41 - Anna: IMG-20231231-WA0001.jpg (file attached)\nNice view\n31/12/2023, 21:42 - Anna: <Media omitted>");
    assert.equal(a.attachment, "IMG-20231231-WA0001.jpg");
    assert.equal(a.text, "Nice view");
    assert.equal(b.attachment, undefined);
    assert.equal(b.text, "<Media omitted>");
  });
  it("keeps emoji, Bangla and Arabic text", () => {
    const m = parseChat("31/12/2023, 21:41 - আনিকা: ধন্যবাদ 😀\n31/12/2023, 21:42 - أحمد: مرحبا");
    assert.equal(m[0].sender, "আনিকা");
    assert.equal(m[0].text, "ধন্যবাদ 😀");
    assert.equal(m[1].text, "مرحبا");
  });
  it("gives nothing for text that is not a chat, and ignores text before the first message", () => {
    assert.deepEqual(parseChat("hello\nworld"), []);
    assert.deepEqual(parseChat(""), []);
  });
  it("handles a system message whose text contains a colon", () => {
    const [m] = parseChat('31/12/2023, 21:41 - You changed the group name to "A: B"');
    assert.equal(m.sender, "");
    assert.equal(m.text, 'You changed the group name to "A: B"');
  });
});

describe("summarize and buildChatSpec", () => {
  const msgs = parseChat("31/12/2023, 21:41 - Anna: Hi\n31/12/2023, 21:42 - Tom: Hey\n1/1/2024, 00:01 - Anna: IMG-1.jpg (file attached)\n1/1/2024, 00:02 - Security code changed");
  it("counts people, range and attachments", () => {
    const s = summarize(msgs);
    assert.deepEqual([s.messages, s.people, s.first, s.last, s.attachments], [4, ["Anna", "Tom"], "31/12/2023", "1/1/2024", 1]);
  });
  it("adds one heading per day and hides system messages when asked", () => {
    const spec = buildChatSpec(msgs, new Map(), { ...opts, showSystem: false }, PAPERS[0]);
    const headings = spec.blocks.filter((b) => b.type === "text" && b.style?.align === "center");
    assert.equal(headings.length, 2);
    assert.equal(spec.blocks.filter((b) => b.type === "columns").length, 3);
  });
  it("embeds a matched photo and notes an unmatched attachment", () => {
    const img = new Map([["IMG-1.jpg", { src: "data:image/jpeg;base64,AA==", width: 1000, height: 500 }]]);
    const withPhoto = buildChatSpec(msgs, img, opts, PAPERS[0]);
    const im = withPhoto.blocks.find((b) => b.type === "image");
    assert.ok(im && im.type === "image" && im.width === 220 && im.height === 110);
    const without = buildChatSpec(msgs, new Map(), opts, PAPERS[0]);
    assert.ok(JSON.stringify(without.blocks).includes("[Attachment: IMG-1.jpg]"));
  });
  it("paginates 2000 messages and a 200-line message without losing any", () => {
    const many = Array.from({ length: 2000 }, (_, i) => `31/12/2023, 21:${String(i % 60).padStart(2, "0")} - P${i % 3}: message number ${i}`).join("\n");
    const long = Array.from({ length: 200 }, (_, i) => `row ${i}`).join("\n");
    const parsed = parseChat(`${many}\n31/12/2023, 22:00 - Z: ${long}`);
    const { pages } = layoutDocument(buildChatSpec(parsed, new Map(), opts, PAPERS[0]), mono);
    const text = pages.flatMap((p) => p.items).filter((i) => i.kind === "text").map((i) => (i.kind === "text" ? i.text : "")).join("\n");
    for (const n of [0, 999, 1999]) assert.ok(text.includes(`message number ${n}`));
    assert.ok(text.includes("row 0") && text.includes("row 199"));
    assert.ok(pages.length > 10);
  });
});
