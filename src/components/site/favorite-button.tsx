"use client";

import { Star } from "lucide-react";
import { usePersistentTools } from "@/hooks/use-persistent-tools";
import type { ToolId } from "@/lib/tools";
import { cn } from "@/lib/utils";

/** Star toggle for tool cards and rows. Safe inside a link; shows on hover of the surrounding group. */
export function FavoriteButton({ toolId, tabIndex }: { toolId: ToolId; tabIndex?: number }) {
  const { isFavorite, toggleFavorite, mounted } = usePersistentTools();
  const fav = mounted && isFavorite(toolId);
  return (
    <button
      type="button"
      tabIndex={tabIndex}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleFavorite(toolId);
      }}
      aria-label={fav ? "Remove from favorites" : "Add to favorites"}
      className={cn(
        "size-6 inline-flex items-center justify-center rounded-sm shrink-0 transition-opacity",
        fav ? "text-favorite" : "text-muted-foreground/60 hover:text-favorite reveal-on-hover"
      )}
    >
      <Star className={cn("size-3.5", fav && "fill-current")} />
    </button>
  );
}
