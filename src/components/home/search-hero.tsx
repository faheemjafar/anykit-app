"use client";

import { Search } from "lucide-react";
import { PageHeader } from "@/components/site/page-header";
import { surface } from "@/components/site/surface";
import { cn } from "@/lib/utils";
import { openCommandPalette } from "@/lib/events";
import { tools, categories } from "@/lib/tools";

export function SearchHero() {
  return (
    <section className="space-y-4">
      <PageHeader
        title="What do you need to do?"
        description={`${tools.length} free tools across ${categories.length} categories. Everything runs in your browser — nothing is uploaded.`}
      />
      <button
        type="button"
        onClick={openCommandPalette}
        className={cn(surface({ interactive: true }), "flex items-center gap-3 w-full max-w-2xl h-11 px-3.5 text-left text-sm text-muted-foreground")}
      >
        <Search className="w-4 h-4 shrink-0" />
        <span className="flex-1 truncate">Search tools — try &ldquo;merge pdf&rdquo;, &ldquo;json&rdquo;, &ldquo;qr code&rdquo;…</span>
        <kbd className="hidden sm:inline-flex h-6 px-1.5 text-[11px]">⌘K</kbd>
      </button>
    </section>
  );
}
