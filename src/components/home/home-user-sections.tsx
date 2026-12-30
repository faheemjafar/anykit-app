"use client";

import Link from "next/link";
import { ArrowRight, Clock, Star, Trash2 } from "lucide-react";
import { usePersistentTools } from "@/hooks/use-persistent-tools";
import { Button } from "@/components/ui/button";
import { ToolCard } from "@/components/tool-card";
import { SectionHeader } from "@/components/site/section-header";

/** Recents + Favorites — client-only because they come from localStorage. */
export function HomeUserSections() {
  const { favoriteTools, recentTools, clearRecents, mounted } = usePersistentTools();
  if (!mounted || (favoriteTools.length === 0 && recentTools.length === 0)) return null;

  return (
    <>
      {recentTools.length > 0 && (
        <section className="space-y-2">
          <SectionHeader
            icon={<Clock className="w-3.5 h-3.5" />}
            title="Pick up where you left off"
            action={
              <Button variant="ghost" size="xs" onClick={clearRecents} className="text-muted-foreground">
                <Trash2 /> Clear
              </Button>
            }
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2">
            {recentTools.slice(0, 8).map((t) => (
              <ToolCard key={t.id} tool={t} />
            ))}
          </div>
        </section>
      )}

      {favoriteTools.length > 0 && (
        <section className="space-y-2">
          <SectionHeader
            icon={<Star className="w-3.5 h-3.5 fill-favorite text-favorite" />}
            title="Favorites"
            count={favoriteTools.length}
            action={
              <Button asChild variant="ghost" size="xs" className="text-muted-foreground">
                <Link href="/favorites">
                  Manage <ArrowRight />
                </Link>
              </Button>
            }
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2">
            {favoriteTools.slice(0, 8).map((t) => (
              <ToolCard key={t.id} tool={t} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
