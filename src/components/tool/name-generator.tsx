"use client";

import { useState } from "react";
import { Shuffle, Star, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { createLocalStore, useLocalStore } from "@/lib/local-store";
import { cleanKeyword, generateNames, type NameResult, type NameSource } from "@/lib/name-generator";
import { cn } from "@/lib/utils";
import { ClearButton, CopyButton, DownloadButton } from "./action-buttons";
import { Field, Segmented } from "./fields";
import { ListRow } from "./rows";
import { StatusBadge, ToolAlert } from "./status";
import { OptionsLayout, ToolPanel } from "./tool-panel";

export interface NameControl {
  id: string;
  label: string;
  options: readonly { value: string; label: string }[];
}

interface NameGeneratorProps {
  /** Tool id: keys the saved shortlist and names the downloaded file. */
  id: string;
  /** What is being named ("band"), for labels. */
  noun: string;
  controls: NameControl[];
  keywordPlaceholder?: string;
  /** Builds the word lists and patterns for the chosen control values. */
  source: (selection: Record<string, string>) => NameSource;
  /** Short text shown beside each name (for example a tag), saved and copied with it. */
  note?: (name: string, selection: Record<string, string>) => string;
}

interface Entry { name: string; note?: string }

const entryText = ({ name, note }: Entry) => (note ? `${name} ${note}` : name);

/** Reads a saved shortlist: plain names (older versions) or name and note objects. */
function readEntries(raw: unknown): Entry[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((x): Entry[] => {
    if (typeof x === "string") return [{ name: x }];
    if (x && typeof x === "object" && typeof x.name === "string") return [{ name: x.name, note: typeof x.note === "string" && x.note ? x.note : undefined }];
    return [];
  });
}

const COUNTS = ["12", "24", "50", "100"] as const;
const WORDS = [{ value: "any", label: "Any" }, { value: "1", label: "1" }, { value: "2", label: "2" }, { value: "3", label: "3" }];
const LENGTHS = [{ value: "any", label: "Any" }, { value: "10", label: "≤ 10" }, { value: "14", label: "≤ 14" }, { value: "20", label: "≤ 20" }];

/**
 * Shared workspace for name generators: option controls, keyword and filters on the left;
 * generated names and a shortlist (saved in this browser) on the right.
 * The word lists live in src/lib; see src/lib/name-generator.ts.
 */
export function NameGenerator({ id, noun, controls, keywordPlaceholder, source, note }: NameGeneratorProps) {
  const [shortlist, setShortlist] = useLocalStore(createLocalStore<Entry[]>(`name-shortlist:${id}`, [], readEntries));
  const [selection, setSelection] = useState<Record<string, string>>(() => Object.fromEntries(controls.map((c) => [c.id, c.options[0].value])));
  const [keyword, setKeyword] = useState("");
  const [words, setWords] = useState("any");
  const [length, setLength] = useState("any");
  const [letter, setLetter] = useState("");
  const [count, setCount] = useState<(typeof COUNTS)[number]>("12");
  const [result, setResult] = useState<(NameResult & { notes: Record<string, string> }) | null>(null);
  const [error, setError] = useState<string | null>(null);

  const generate = () => {
    const clean = cleanKeyword(keyword);
    if (clean === null) return setError("That keyword can't be used. Try a different word.");
    setError(null);
    const found = generateNames(source(selection), {
      count: Number(count),
      keyword: clean,
      words: words === "any" ? undefined : Number(words),
      maxLength: length === "any" ? undefined : Number(length),
      startsWith: letter,
      exclude: shortlist.map((e) => e.name),
    });
    setResult({ ...found, notes: Object.fromEntries(note ? found.names.map((n) => [n, note(n, selection)]) : []) });
  };
  const toggle = (entry: Entry) => setShortlist((list) => (list.some((e) => e.name === entry.name) ? list.filter((e) => e.name !== entry.name) : [...list, entry]));

  const options = (
    <ToolPanel title="Options" bodyClassName="p-3 space-y-3">
      {controls.map((c) => (
        <Field key={c.id} label={c.label} htmlFor={`name-${c.id}`}>
          <NativeSelect id={`name-${c.id}`} value={selection[c.id]} onChange={(e) => setSelection({ ...selection, [c.id]: e.target.value })} className="w-full">
            {c.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </NativeSelect>
        </Field>
      ))}
      <Field label="Keyword (optional)" htmlFor="name-keyword" hint={`A word to build the ${noun} name around.`}>
        <Input id="name-keyword" value={keyword} onChange={(e) => setKeyword(e.target.value)} onKeyDown={(e) => e.key === "Enter" && generate()} placeholder={keywordPlaceholder} maxLength={24} autoComplete="off" />
      </Field>
      <Field label="Words in the name"><Segmented size="sm" value={words} onChange={setWords} options={WORDS} /></Field>
      <Field label="Length (characters)"><Segmented size="sm" value={length} onChange={setLength} options={LENGTHS} /></Field>
      <Field label="Starts with letter" htmlFor="name-letter"><Input id="name-letter" value={letter} onChange={(e) => setLetter(e.target.value.slice(0, 1))} className="w-16" maxLength={1} autoComplete="off" /></Field>
      <Field label="How many"><Segmented size="sm" value={count} onChange={setCount} options={COUNTS.map((c) => ({ value: c, label: c }))} /></Field>
      <Button size="lg" onClick={generate} className="w-full"><Shuffle /> Generate</Button>
    </ToolPanel>
  );

  return (
    <OptionsLayout options={options}>
      {error && <ToolAlert tone="error">{error}</ToolAlert>}
      <ToolPanel
        title="Names"
        actions={
          <>
            {result && <StatusBadge>{result.names.length} names</StatusBadge>}
            <CopyButton getText={() => result?.names.map((n) => entryText({ name: n, note: result.notes[n] })).join("\n") ?? ""} disabled={!result?.names.length} label="Copy all" />
          </>
        }
      >
        {result === null ? (
          <p className="p-6 text-center text-sm text-muted-foreground">Choose your options and press Generate.</p>
        ) : result.names.length === 0 ? (
          <p className="p-6 text-center text-sm text-muted-foreground">No names match these filters. Loosen them and try again.</p>
        ) : (
          <ul className="grid sm:grid-cols-2 divide-y divide-border sm:[&>li:nth-child(odd)]:border-r sm:[&>li]:border-border">
            {result.names.map((name) => {
              const saved = shortlist.some((e) => e.name === name);
              const entry: Entry = { name, note: result.notes[name] || undefined };
              return (
                <ListRow key={name}>
                  <span className="flex-1 min-w-0 truncate font-medium" title={entryText(entry)}>{name}</span>
                  {entry.note && <span className="shrink-0 font-mono text-xs text-muted-foreground">{entry.note}</span>}
                  <CopyButton text={entryText(entry)} reveal />
                  <Button variant="ghost" size="icon-sm" onClick={() => toggle(entry)} aria-pressed={saved} aria-label={saved ? `Remove ${name} from shortlist` : `Add ${name} to shortlist`} className={cn(saved ? "text-favorite" : "text-muted-foreground")}>
                    <Star className={cn(saved && "fill-current")} />
                  </Button>
                </ListRow>
              );
            })}
          </ul>
        )}
      </ToolPanel>
      {result?.exhausted && result.names.length > 0 && <ToolAlert tone="info">Only {result.names.length} unique names fit these filters. Loosen them for more.</ToolAlert>}

      <ToolPanel
        title="Shortlist"
        actions={
          <>
            <StatusBadge>{shortlist.length}</StatusBadge>
            <CopyButton getText={() => shortlist.map(entryText).join("\n")} disabled={shortlist.length === 0} label="Copy shortlist" iconOnly />
            <DownloadButton content={shortlist.map(entryText).join("\n")} filename={`${id}-shortlist.txt`} disabled={shortlist.length === 0} label="Download shortlist" iconOnly />
            <ClearButton onClick={() => setShortlist([])} disabled={shortlist.length === 0} label="Clear shortlist" iconOnly />
          </>
        }
      >
        {shortlist.length === 0 ? (
          <p className="p-4 text-sm text-muted-foreground">Star the names you like. They stay here, saved in this browser, and won&apos;t be suggested again.</p>
        ) : (
          <ul className="divide-y divide-border">
            {shortlist.map((entry) => (
              <ListRow key={entry.name} size="sm">
                <span className="flex-1 min-w-0 truncate">{entry.name}</span>
                {entry.note && <span className="shrink-0 font-mono text-xs text-muted-foreground">{entry.note}</span>}
                <CopyButton text={entryText(entry)} reveal />
                <Button variant="ghost" size="icon-sm" onClick={() => toggle(entry)} aria-label={`Remove ${entry.name} from shortlist`} className="text-muted-foreground hover:text-destructive"><X /></Button>
              </ListRow>
            ))}
          </ul>
        )}
      </ToolPanel>
    </OptionsLayout>
  );
}
