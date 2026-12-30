"use client";

import { useMemo, useState } from "react";
import { LayoutGrid, List } from "lucide-react";
import { ToolCard } from "@/components/tool-card";
import { type Tool, filterTools, getSubgroups } from "@/lib/tools";
import { EmptyState } from "@/components/site/empty-state";
import { SearchField } from "@/components/site/search-field";
import { SectionHeader } from "@/components/site/section-header";
import { surface } from "@/components/site/surface";
import { Chip } from "@/components/tool/chip";
import { Segmented } from "@/components/tool/fields";
import { Button } from "@/components/ui/button";
import { createLocalStore, useLocalStore } from "@/lib/local-store";
import { NativeSelect } from "@/components/ui/native-select";

interface CategoryBrowserProps {
  categoryId: string;
  tools: Tool[];
}

type View = "grid" | "list";
const viewStore = createLocalStore<View>("anykit:category-view", "grid", (raw) => (raw === "list" ? "list" : "grid"));

export function CategoryBrowser({ categoryId, tools }: CategoryBrowserProps) {
  const [query, setQuery] = useState("");
  const [view, changeView] = useLocalStore(viewStore);
  const [activeSubgroup, setActiveSubgroup] = useState<string>("all");

  const subgroups = useMemo(() => getSubgroups(categoryId), [categoryId]);
  const hasMultipleSubgroups = subgroups.length > 1;

  const q = query.trim();
  const filtered = useMemo(() => filterTools(tools, q), [tools, q]);

  const visibleSubgroups = useMemo(() => {
    if (q) return [{ id: "results", name: "Results", tools: filtered }];
    if (activeSubgroup !== "all") return subgroups.filter((sg) => sg.id === activeSubgroup);
    return subgroups;
  }, [q, filtered, subgroups, activeSubgroup]);

  const gridCls = "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2";
  const listCls = surface({ divided: true });
  const sectionCls = "inline-flex items-center gap-1.5 shrink-0 font-medium whitespace-nowrap";

  return (
    <div className="space-y-4">
      {/* Sticky toolbar */}
      <div className="sticky top-12 z-20 -mx-4 md:-mx-6 px-4 md:px-6 py-2 bg-background/95 supports-backdrop-filter:backdrop-blur-sm border-b border-border">
        <div className="flex items-center gap-2">
          <SearchField value={query} onChange={setQuery} placeholder={`Filter ${tools.length} tools…`} className="flex-1 max-w-sm" />

          {hasMultipleSubgroups && !q && (
            <nav className="hidden md:flex items-center gap-0.5 overflow-x-auto no-scrollbar flex-1" aria-label="Sections">
              <Chip className={sectionCls} active={activeSubgroup === "all"} onClick={() => setActiveSubgroup("all")}>
                All <span className="text-muted-foreground tabular-nums">{tools.length}</span>
              </Chip>
              {subgroups.map((sg) => (
                <Chip key={sg.id} className={sectionCls} active={activeSubgroup === sg.id} onClick={() => setActiveSubgroup(sg.id)}>
                  {sg.name} <span className="text-muted-foreground tabular-nums">{sg.tools.length}</span>
                </Chip>
              ))}
            </nav>
          )}

          <Segmented
            className="ml-auto"
            value={view}
            onChange={changeView}
            options={[
              { value: "grid", label: <LayoutGrid className="size-3.5" />, title: "Grid view" },
              { value: "list", label: <List className="size-3.5" />, title: "List view" },
            ]}
          />
        </div>

        {hasMultipleSubgroups && !q && (
          <NativeSelect
            value={activeSubgroup}
            onChange={(e) => setActiveSubgroup(e.target.value)}
            className="md:hidden mt-2 w-full text-xs"
            aria-label="Section"
          >
            <option value="all">All sections ({tools.length})</option>
            {subgroups.map((sg) => (
              <option key={sg.id} value={sg.id}>
                {sg.name} ({sg.tools.length})
              </option>
            ))}
          </NativeSelect>
        )}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          boxed
          title={<>No tools match &ldquo;{query}&rdquo;.</>}
          action={
            <Button variant="outline" onClick={() => setQuery("")}>
              Clear filter
            </Button>
          }
        />
      ) : (
        <div className="space-y-6">
          {visibleSubgroups.map((sg) => (
            <section key={sg.id} id={`subgroup-${sg.id}`} className="scroll-mt-28 space-y-2">
              {hasMultipleSubgroups && (
                <SectionHeader as="h3" title={sg.name} count={sg.tools.length} />
              )}
              <div className={view === "grid" ? gridCls : listCls}>
                {sg.tools.map((tool) => (
                  <ToolCard key={tool.id} tool={tool} variant={view === "grid" ? "grid" : "row"} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
