"use client";

import { useState } from "react";
import { ImagePlus, Plus, RotateCcw, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { Chip, Field, PrintableTool, Stat, StatGrid, ToolPanel } from "@/components/tool";
import { KINDS, buildEstimateSpec, computeEstimate, hasErrors, type EstimateDraft, type EstimateItem, type EstimateLogo, type ItemKind } from "@/lib/estimate";
import { createLocalStore, useLocalStore, useMounted } from "@/lib/local-store";

const BLANK: EstimateDraft = {
  number: "EST-0001", date: "", validUntil: "", currency: "USD", project: "", from: "", to: "",
  items: [{ id: 1, kind: "labour", desc: "", qty: "1", unit: "hr", rate: "" }],
  markup: "", tax: "", notes: "This estimate is valid for 30 days. Prices may change if the scope of work changes.",
};
const EXAMPLE: Partial<EstimateDraft> = {
  from: "Acme Builders\n12 Main Street\nSpringfield", to: "Jane Doe\n34 Oak Avenue", project: "Garden shed",
  items: [
    { id: 1, kind: "labour", desc: "Framing crew", qty: "40", unit: "hr", rate: "55.00" },
    { id: 2, kind: "material", desc: "Lumber 2x4", qty: "12", unit: "ea", rate: "18.50" },
    { id: 3, kind: "material", desc: "Plywood sheets", qty: "3.5", unit: "ea", rate: "120" },
  ],
  markup: "15", tax: "8",
};
const store = createLocalStore<EstimateDraft>("estimate-draft", BLANK, (raw) => ({ ...BLANK, ...(raw as Partial<EstimateDraft>) }));
const CURRENCIES = ["USD", "EUR", "GBP", "CAD", "AUD", "NZD", "INR", "AED", "SAR", "PKR", "BDT", "SGD", "ZAR", "NGN", "BRL", "MXN", "TRY", "JPY"];
const UNITS = ["ea", "hr", "day", "m", "ft", "m²", "ft²", "m³", "yd³", "kg", "lb", "lot"];

export default function ConstructionEstimate() {
  const mounted = useMounted();
  const [d, setD] = useLocalStore(store);
  const [logo, setLogo] = useState<EstimateLogo | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);
  const set = <K extends keyof EstimateDraft>(k: K, v: EstimateDraft[K]) => setD((x) => ({ ...x, [k]: v }));
  const setItem = (id: number, patch: Partial<EstimateItem>) => set("items", d.items.map((i) => (i.id === id ? { ...i, ...patch } : i)));

  const today = mounted ? new Date().toISOString().slice(0, 10) : "";
  const draft = { ...d, date: d.date || today };
  const result = computeEstimate(draft);
  const fmt = mounted ? new Intl.NumberFormat(undefined, { style: "currency", currency: d.currency, numberingSystem: "latn" }) : null;
  const money = (cents: number) => (fmt ? fmt.format(cents / 100) : (cents / 100).toFixed(2));
  const spec = buildEstimateSpec(draft, result, money, logo);
  const lineCents = new Map(result.sections.flatMap((s) => s.lines.map((l) => [l.item.id, l.cents] as const)));

  const loadLogo = (file: File | undefined) => {
    setLogoError(null);
    if (!file) return;
    if (!/^image\/(png|jpeg)$/.test(file.type)) return setLogoError("Use a PNG or JPEG logo.");
    const reader = new FileReader();
    reader.onload = () => {
      const src = String(reader.result);
      const img = new Image();
      img.onload = () => setLogo({ src, width: img.naturalWidth, height: img.naturalHeight });
      img.onerror = () => setLogoError("That image could not be read.");
      img.src = src;
    };
    reader.readAsDataURL(file);
  };
  const addItem = (kind: ItemKind) => set("items", [...d.items, { id: Math.max(0, ...d.items.map((i) => i.id)) + 1, kind, desc: "", qty: "1", unit: kind === "labour" ? "hr" : "ea", rate: "" }]);

  const form = (
    <>
      <ToolPanel title="Details" actions={<><Chip size="sm" onClick={() => setD({ ...BLANK, ...EXAMPLE, number: d.number, currency: d.currency })}>Example</Chip><Button variant="ghost" size="sm" onClick={() => { setD(BLANK); setLogo(null); }}><RotateCcw /> New</Button></>} bodyClassName="p-3 grid gap-3 sm:grid-cols-2">
        <Field label="Estimate number" htmlFor="est-number"><Input id="est-number" value={d.number} onChange={(e) => set("number", e.target.value)} /></Field>
        <Field label="Currency" htmlFor="est-currency">
          <NativeSelect id="est-currency" value={d.currency} onChange={(e) => set("currency", e.target.value)} className="w-full">{CURRENCIES.map((c) => <option key={c}>{c}</option>)}</NativeSelect>
        </Field>
        <Field label="Date" htmlFor="est-date"><Input id="est-date" type="date" value={draft.date} onChange={(e) => set("date", e.target.value)} /></Field>
        <Field label="Valid until" htmlFor="est-valid"><Input id="est-valid" type="date" value={d.validUntil} onChange={(e) => set("validUntil", e.target.value)} /></Field>
        <Field label="From (your business)" htmlFor="est-from"><Textarea id="est-from" value={d.from} onChange={(e) => set("from", e.target.value)} rows={4} placeholder={"Your Company\n123 Street\nCity, Country"} /></Field>
        <Field label="Prepared for" htmlFor="est-to"><Textarea id="est-to" value={d.to} onChange={(e) => set("to", e.target.value)} rows={4} placeholder={"Client name\nSite address"} /></Field>
        <Field label="Project" htmlFor="est-project" className="sm:col-span-2"><Input id="est-project" value={d.project} onChange={(e) => set("project", e.target.value)} placeholder="Kitchen remodel" /></Field>
        <div className="sm:col-span-2 space-y-1.5">
          <div className="flex items-center gap-2">
            <label className="inline-flex items-center gap-2 h-8 px-2.5 rounded-md border border-input text-[13px] cursor-pointer hover:bg-muted">
              <ImagePlus className="w-4 h-4" /> {logo ? "Change logo" : "Add logo"}
              <input type="file" accept="image/png,image/jpeg" className="sr-only" onChange={(e) => { loadLogo(e.target.files?.[0]); e.target.value = ""; }} />
            </label>
            {logo && <Button variant="ghost" size="icon-sm" onClick={() => setLogo(null)} aria-label="Remove logo"><X /></Button>}
          </div>
          {logoError && <p role="alert" className="text-[11px] text-destructive">{logoError}</p>}
        </div>
      </ToolPanel>

      <ToolPanel title="Line items" actions={KINDS.map((k) => <Button key={k.value} variant="ghost" size="sm" onClick={() => addItem(k.value)}><Plus /> {k.label}</Button>)}>
        <ul className="divide-y divide-border">
          {d.items.map((i) => (
            <li key={i.id} className="space-y-1.5 p-2.5">
              <div className="flex items-center gap-1.5">
                <NativeSelect value={i.kind} onChange={(e) => setItem(i.id, { kind: e.target.value as ItemKind })} aria-label="Type" className="w-28 shrink-0">{KINDS.map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}</NativeSelect>
                <Input value={i.desc} onChange={(e) => setItem(i.id, { desc: e.target.value })} placeholder="Description" aria-label="Description" className="min-w-0 flex-1" />
                <Button variant="ghost" size="icon-sm" onClick={() => set("items", d.items.length > 1 ? d.items.filter((x) => x.id !== i.id) : [{ ...BLANK.items[0] }])} aria-label="Remove item" className="text-muted-foreground hover:text-destructive"><Trash2 /></Button>
              </div>
              <div className="grid grid-cols-[1fr_5rem_1fr_1fr] items-center gap-1.5">
                <Input value={i.qty} onChange={(e) => setItem(i.id, { qty: e.target.value })} inputMode="decimal" aria-label="Quantity" aria-invalid={result.errors[i.id]?.startsWith("Quantity") || undefined} className="text-right" />
                <NativeSelect value={i.unit} onChange={(e) => setItem(i.id, { unit: e.target.value })} aria-label="Unit" className="w-full px-1">{UNITS.map((u) => <option key={u}>{u}</option>)}</NativeSelect>
                <Input value={i.rate} onChange={(e) => setItem(i.id, { rate: e.target.value })} inputMode="decimal" placeholder="Rate" aria-label="Rate" aria-invalid={result.errors[i.id]?.startsWith("Rate") || undefined} className="text-right" />
                <span className="truncate text-right text-[13px] tabular-nums" aria-label="Amount">{lineCents.has(i.id) ? money(lineCents.get(i.id)!) : ""}</span>
              </div>
              {result.errors[i.id] && <p role="alert" className="text-[11px] text-destructive">{result.errors[i.id]}</p>}
            </li>
          ))}
        </ul>
        <div className="grid grid-cols-2 gap-2 border-t border-border p-3">
          <Field label="Overhead & profit %" htmlFor="est-markup" hint="Added to the subtotal."><Input id="est-markup" value={d.markup} onChange={(e) => set("markup", e.target.value)} inputMode="decimal" aria-invalid={!!result.fieldErrors.markup || undefined} />{result.fieldErrors.markup && <p role="alert" className="mt-1 text-[11px] text-destructive">{result.fieldErrors.markup}</p>}</Field>
          <Field label="Tax %" htmlFor="est-tax" hint="On subtotal plus markup."><Input id="est-tax" value={d.tax} onChange={(e) => set("tax", e.target.value)} inputMode="decimal" aria-invalid={!!result.fieldErrors.tax || undefined} />{result.fieldErrors.tax && <p role="alert" className="mt-1 text-[11px] text-destructive">{result.fieldErrors.tax}</p>}</Field>
        </div>
      </ToolPanel>

      <StatGrid className="lg:grid-cols-4">
        <Stat label="Subtotal" value={money(result.subtotal)} />
        <Stat label="Markup" value={money(result.markup)} />
        <Stat label="Tax" value={money(result.tax)} />
        <Stat label="Total" value={money(result.total)} />
      </StatGrid>

      <ToolPanel title="Notes / terms" bodyClassName="p-3"><Textarea value={d.notes} onChange={(e) => set("notes", e.target.value)} rows={3} aria-label="Notes" placeholder="Payment terms, exclusions, warranty…" /></ToolPanel>
    </>
  );

  return <PrintableTool form={form} spec={spec} filename={`${d.number.replace(/[^\w-]+/g, "_") || "estimate"}.pdf`} title={`Estimate ${d.number}`} blocked={hasErrors(result) ? "Fix the highlighted line items before downloading." : undefined} />;
}
