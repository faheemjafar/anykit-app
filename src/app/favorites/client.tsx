"use client";

import Link from "next/link";
import { ArrowDown, ArrowUp, Clock, Star, Trash2, X } from "lucide-react";
import { usePersistentTools } from "@/hooks/use-persistent-tools";
import { EmptyState } from "@/components/site/empty-state";
import { IconChip } from "@/components/site/icon-chip";
import { PageHeader } from "@/components/site/page-header";
import { surface } from "@/components/site/surface";
import { Button } from "@/components/ui/button";
import { ToolCard } from "@/components/tool-card";
import { SectionHeader } from "@/components/site/section-header";
import { openCommandPalette } from "@/lib/events";

export function FavoritesClient() {
  const { favoriteTools, recentTools, toggleFavorite, moveFavorite, removeRecent, clearRecents, mounted } =
    usePersistentTools();

  return (
    <div className="px-4 md:px-6 py-6 md:py-8 max-w-4xl mx-auto space-y-8">
      <PageHeader
        icon={<Star className="size-5 mt-1 md:mt-1.5 shrink-0 fill-favorite text-favorite" />}
        title="Favorites"
        description="Pinned tools appear in the sidebar and the command palette. Stored on this device."
      />

      {mounted && favoriteTools.length === 0 ? (
        <EmptyState
          boxed
          title="No favorites yet"
          action={
            <Button variant="outline" onClick={openCommandPalette}>
              Search tools
            </Button>
          }
        >
          Press the star on any tool, or search for one now.
        </EmptyState>
      ) : (
        <ul className={surface({ divided: true })}>
          {favoriteTools.map((t, i) => (
            <li key={t.id} className="flex items-center gap-2.5 h-11 pl-3 pr-2">
              <IconChip icon={t.icon} category={t.category} />
              <Link href={t.path} className="text-[13px] font-medium hover:text-primary truncate flex-1">
                {t.name}
              </Link>
              <Button variant="ghost" size="icon-sm" onClick={() => moveFavorite(t.id, -1)} disabled={i === 0} aria-label="Move up">
                <ArrowUp />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => moveFavorite(t.id, 1)}
                disabled={i === favoriteTools.length - 1}
                aria-label="Move down"
              >
                <ArrowDown />
              </Button>
              <Button variant="ghost" size="icon-sm" onClick={() => toggleFavorite(t.id)} aria-label="Remove from favorites" className="text-muted-foreground hover:text-destructive">
                <X />
              </Button>
            </li>
          ))}
        </ul>
      )}

      {mounted && recentTools.length > 0 && (
        <section className="space-y-2">
          <SectionHeader
            icon={<Clock className="w-3.5 h-3.5" />}
            title="Recent"
            count={recentTools.length}
            action={
              <Button variant="ghost" size="xs" onClick={clearRecents} className="text-muted-foreground">
                <Trash2 /> Clear
              </Button>
            }
          />
          <ul className={surface({ divided: true })}>
            {recentTools.map((t) => (
              <li key={t.id} className="flex items-center gap-2 pr-1">
                <div className="flex-1 min-w-0">
                  <ToolCard tool={t} variant="row" />
                </div>
                <Button variant="ghost" size="icon-sm" onClick={() => removeRecent(t.id)} aria-label="Remove" className="text-muted-foreground">
                  <X />
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
