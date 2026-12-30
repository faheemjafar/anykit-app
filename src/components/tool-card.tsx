import Link from "next/link";
import type { Tool } from "@/lib/tools";
import { FavoriteButton } from "@/components/site/favorite-button";
import { IconChip } from "@/components/site/icon-chip";
import { surface } from "@/components/site/surface";
import { cn } from "@/lib/utils";

interface ToolCardProps {
  tool: Tool;
  /** "grid" = icon + title + description card, "row" = dense single line. */
  variant?: "grid" | "row";
}

export function ToolCard({ tool, variant = "grid" }: ToolCardProps) {
  if (variant === "row") {
    return (
      <Link
        href={tool.path}
        className="group flex items-center gap-2.5 h-9 px-2 rounded-md hover:bg-muted/70 transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-ring"
      >
        <IconChip icon={tool.icon} category={tool.category} />
        <span className="text-[13px] font-medium truncate">{tool.name}</span>
        <span className="hidden sm:block text-xs text-muted-foreground truncate flex-1">{tool.description}</span>
        <span className="sm:hidden flex-1" />
        <FavoriteButton toolId={tool.id} />
      </Link>
    );
  }

  return (
    <Link
      href={tool.path}
      className={cn(surface({ interactive: true }), "group flex items-start gap-3 h-full p-3")}
    >
      <IconChip icon={tool.icon} category={tool.category} size="lg" />
      <span className="min-w-0 flex-1">
        <span className="flex items-start justify-between gap-2">
          <span className="text-[13px] font-medium leading-tight truncate">{tool.name}</span>
          <FavoriteButton toolId={tool.id} />
        </span>
        <span className="block mt-0.5 text-xs leading-relaxed text-muted-foreground line-clamp-2">{tool.description}</span>
      </span>
    </Link>
  );
}
