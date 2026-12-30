"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import type { Tool } from "@/lib/tools";
import { LucideIcon } from "@/components/lucide-icon";
import { FavoriteButton } from "@/components/site/favorite-button";
import { IconChip } from "@/components/site/icon-chip";

interface ToolRowProps {
  tool: Tool;
  active?: boolean;
  onNavigate?: () => void;
  /** Tint the icon with the tool's category hue. */
  tinted?: boolean;
  showCategory?: boolean;
  className?: string;
}

/** Dense one-line tool row used in flyouts, lists and the mobile browser. */
export function ToolRow({ tool, active, onNavigate, tinted, showCategory, className }: ToolRowProps) {
  return (
    <Link
      href={tool.path}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group/row relative flex items-center gap-2.5 h-8 pl-2 pr-1.5 rounded-md text-[13px] leading-none transition-colors outline-none",
        active
          ? "bg-sidebar-accent text-foreground font-medium"
          : "text-foreground/80 hover:bg-sidebar-accent/70 hover:text-foreground",
        "focus-visible:ring-1 focus-visible:ring-ring",
        className
      )}
    >
      {tinted ? (
        <IconChip icon={tool.icon} category={tool.category} size="sm" />
      ) : (
        <span className="flex items-center justify-center size-5 shrink-0 text-muted-foreground group-hover/row:text-foreground">
          <LucideIcon name={tool.icon} className="size-3.5" />
        </span>
      )}
      <span className="truncate flex-1">{tool.name}</span>
      {showCategory && <span className="text-[11px] text-muted-foreground/70 truncate max-w-24 hidden sm:inline">{tool.category}</span>}
      <FavoriteButton toolId={tool.id} tabIndex={-1} />
    </Link>
  );
}
