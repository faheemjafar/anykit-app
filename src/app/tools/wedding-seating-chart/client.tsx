"use client";

import { useMemo, useState } from "react";
import { FileUp, Shuffle, Trash2, UserMinus, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { Chip, Field, PrintableTool, ToolAlert, ToolPanel } from "@/components/tool";
import { MAX_GUESTS, MAX_NAME, autoSeat, autoTableCount, buildSeatingSpec, parseGuests, seatOf, summarize, type Guest } from "@/lib/seating";
import { createLocalStore, useLocalStore } from "@/lib/local-store";

interface Draft { title: string; seats: string; tables: string; guests: Guest[] }

const BLANK: Draft = { title: "", seats: "8", tables: "", guests: [] };
const EXAMPLE = "Anna Lee, Lee family\nTom Lee, Lee family\nMia Lee, Lee family\nOmar Khan, Khan family\nSara Khan, Khan family\nPriya Patel, Work friends\nJohn Smith, Work friends\nLi Wei, Work friends\nAisha Noor\nDaniel Cruz";
const store = createLocalStore<Draft>("seating-draft", BLANK, (raw) => {
  const r = raw as Partial<Draft>;
  const guests = Array.isArray(r.guests) ? r.guests.filter((g) => g && typeof g.id === "number" && typeof g.name === "string").map((g) => ({ id: g.id, name: g.name, group: typeof g.group === "string" ? g.group : "", table: typeof g.table === "number" ? g.table : null })) : [];
  return { title: typeof r.title === "string" ? r.title : "", seats: typeof r.seats === "string" ? r.seats : "8", tables: typeof r.tables === "string" ? r.tables : "", guests };
});

const whole = (raw: string, min: number, max: number) => (/^\d+$/.test(raw.trim()) && Number(raw) >= min && Number(raw) <= max ? Number(raw) : null);

export default function WeddingSeatingChart() {
  const [d, setD] = useLocalStore(store);
  const [paste, setPaste] = useState("");
  const [note, setNote] = useState<string | null>(null);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));
  const setGuest = (id: number, patch: Partial<Guest>) => setD((x) => ({ ...x, guests: x.guests.map((g) => (g.id === id ? { ...g, ...patch } : g)) }));

  const seatsValue = whole(d.seats, 1, 50);
  const seats = seatsValue ?? 8;
  const tablesValue = d.tables.trim() === "" ? null : whole(d.tables, 1, 100);
  const auto = autoTableCount(d.guests.length, seats);
  const tableCount = tablesValue ?? auto;
  const tablesError = d.tables.trim() !== "" && tablesValue === null;
  const summary = useMemo(() => summarize(d.guests, tableCount, seats), [d.guests, tableCount, seats]);
  const spec = useMemo(() => buildSeatingSpec(d.title, d.guests, tableCount, seats), [d.title, d.guests, tableCount, seats]);

  const addGuests = (text: string) => {
    const { guests: parsed, truncated } = parseGuests(text);
    if (parsed.length === 0) return setNote("No guests found. Put one name per line, optionally followed by a comma and a party or group.");
    const room = MAX_GUESTS - d.guests.length;
    if (room <= 0) return setNote(`The list is full (${MAX_GUESTS} guests).`);
    const added = parsed.slice(0, room);
    const start = Math.max(0, ...d.guests.map((g) => g.id)) + 1;
    const next = [...d.guests, ...added.map((g, i) => ({ id: start + i, ...g, table: null as number | null }))];
    const fresh = !d.guests.some((g) => seatOf(g, tableCount) !== null);
    const count = tablesValue ?? autoTableCount(next.length, seats);
    set("guests", fresh ? autoSeat(next, count, seats) : next);
    setNote(`Added ${added.length} ${added.length === 1 ? "guest" : "guests"}.${truncated || added.length < parsed.length ? ` Only ${MAX_GUESTS} guests are supported; the rest were left out.` : ""}`);
    setPaste("");
  };
  const loadFile = (file: File | undefined) => {
    if (!file) return;
    if (file.size > 1_000_000) return setNote("That file is too large. Use a plain text or CSV file under 1 MB.");
    const reader = new FileReader();
    reader.onload = () => addGuests(String(reader.result));
    reader.onerror = () => setNote("That file could not be read.");
    reader.readAsText(file);
  };

  const full = d.guests.length > 0 && summary.unseated > 0;
  const form = (
    <>
      <ToolPanel title="Event" actions={<Button variant="ghost" size="sm" onClick={() => { setD(BLANK); setPaste(""); setNote(null); }}><Trash2 /> Start over</Button>} bodyClassName="p-3 grid gap-3 sm:grid-cols-2">
        <Field label="Title" htmlFor="seat-title" className="sm:col-span-2"><Input id="seat-title" value={d.title} onChange={(e) => set("title", e.target.value)} placeholder="Anna & Tom's wedding" maxLength={80} /></Field>
        <Field label="Seats per table" htmlFor="seat-seats">
          <Input id="seat-seats" value={d.seats} onChange={(e) => set("seats", e.target.value)} inputMode="numeric" aria-invalid={seatsValue === null || undefined} />
          {seatsValue === null && <p role="alert" className="mt-1 text-[11px] text-destructive">Enter a whole number from 1 to 50.</p>}
        </Field>
        <Field label="Number of tables" htmlFor="seat-tables" hint="Leave empty to use just enough tables.">
          <Input id="seat-tables" value={d.tables} onChange={(e) => set("tables", e.target.value)} inputMode="numeric" placeholder={`Auto (${auto})`} aria-invalid={tablesError || undefined} />
          {tablesError && <p role="alert" className="mt-1 text-[11px] text-destructive">Enter a whole number from 1 to 100, or leave empty.</p>}
        </Field>
      </ToolPanel>

      <ToolPanel
        title="Add guests"
        actions={<>
          <Chip size="sm" onClick={() => setPaste(EXAMPLE)}>Example</Chip>
          <label className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-2 text-[13px] hover:bg-muted focus-within:ring-2 focus-within:ring-ring">
            <FileUp className="h-4 w-4" /> Open file
            <input type="file" accept=".csv,.txt,text/csv,text/plain" className="sr-only" onChange={(e) => { loadFile(e.target.files?.[0]); e.target.value = ""; }} />
          </label>
        </>}
        bodyClassName="p-3 space-y-2"
      >
        <Field label="One guest per line" htmlFor="seat-paste" hint="Optionally add a comma and a party or group name. People in the same group are seated together.">
          <Textarea id="seat-paste" value={paste} onChange={(e) => setPaste(e.target.value)} rows={5} placeholder={"Anna Lee, Lee family\nTom Lee, Lee family\nOmar Khan"} />
        </Field>
        <Button size="sm" onClick={() => addGuests(paste)} disabled={paste.trim() === ""}><UserPlus /> Add guests</Button>
        {note && <p role="status" className="text-[12px] text-muted-foreground">{note}</p>}
      </ToolPanel>

      <ToolPanel
        title={`Guests (${d.guests.length})`}
        actions={<>
          <Button variant="ghost" size="sm" onClick={() => set("guests", autoSeat(d.guests, tableCount, seats))} disabled={d.guests.length === 0}><Shuffle /> Auto-seat</Button>
          <Button variant="ghost" size="sm" onClick={() => set("guests", d.guests.map((g) => ({ ...g, table: null })))} disabled={d.guests.length === 0}><UserMinus /> Clear seating</Button>
        </>}
      >
        {d.guests.length === 0 ? (
          <p className="p-4 text-[13px] text-muted-foreground">No guests yet. Paste a list above or open a CSV file.</p>
        ) : (
          <>
            {summary.overfull.length > 0 && <div className="p-3 pb-0"><ToolAlert tone="warning" title="Too many guests at a table">Table {summary.overfull.join(", ")} {summary.overfull.length === 1 ? "has" : "have"} more guests than seats. Move someone or press Auto-seat.</ToolAlert></div>}
            {full && <div className="p-3 pb-0"><ToolAlert tone="warning" title={`${summary.unseated} ${summary.unseated === 1 ? "guest is" : "guests are"} not seated`}>Press Auto-seat, pick a table for each guest, or add tables.</ToolAlert></div>}
            <ul className="divide-y divide-border">
              {d.guests.map((g) => {
                const t = seatOf(g, tableCount);
                return (
                  <li key={g.id} className="grid grid-cols-[1fr_auto] items-center gap-1.5 p-2.5">
                    <Input value={g.name} onChange={(e) => setGuest(g.id, { name: e.target.value.slice(0, MAX_NAME) })} aria-label={`Name of guest ${g.id}`} aria-invalid={g.name.trim() === "" || undefined} className="min-w-0" />
                    <Button variant="ghost" size="icon-sm" onClick={() => set("guests", d.guests.filter((x) => x.id !== g.id))} aria-label={`Remove ${g.name || "guest"}`} className="text-muted-foreground hover:text-destructive"><Trash2 /></Button>
                    <div className="col-span-2 grid grid-cols-2 gap-1.5">
                      <Input value={g.group} onChange={(e) => setGuest(g.id, { group: e.target.value.slice(0, MAX_NAME) })} placeholder="Party / group" aria-label={`Group of ${g.name || "guest"}`} className="min-w-0" />
                      <NativeSelect value={t === null ? "" : String(t)} onChange={(e) => setGuest(g.id, { table: e.target.value === "" ? null : Number(e.target.value) })} aria-label={`Table for ${g.name || "guest"}`} className="w-full">
                        <option value="">Not seated</option>
                        {summary.counts.map((c, i) => <option key={i} value={i + 1}>Table {i + 1} ({c}/{seats})</option>)}
                      </NativeSelect>
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </ToolPanel>
    </>
  );

  const blocked = seatsValue === null ? "Fix the seats per table before downloading." : tablesError ? "Fix the number of tables before downloading." : d.guests.some((g) => g.name.trim() === "") ? "Give every guest a name before downloading." : d.guests.length === 0 ? "Add some guests before downloading." : undefined;
  return <PrintableTool form={form} spec={spec} filename={`${d.title.trim().replace(/[^\p{L}\p{N}-]+/gu, "_") || "seating-chart"}.pdf`} title={d.title.trim() || "Seating chart"} blocked={blocked} />;
}
