import type { ReactNode } from "react";
import Link from "next/link";
import type { IconName } from "@/components/lucide-icon";
import type { CategoryId } from "@/lib/tools";
import { cn } from "@/lib/utils";
import { IconChip } from "./icon-chip";
import { surface } from "./surface";

/** Compact link to a tool or category, used in wrapping rows. */
export function LinkPill({ href, icon, category, children }: { href: string; icon: IconName; category: CategoryId; children: ReactNode }) {
  return (
    <Link href={href} className={cn(surface({ interactive: true }), "inline-flex items-center gap-1.5 h-8 pl-1.5 pr-3 text-xs font-medium")}>
      <IconChip icon={icon} category={category} size="sm" />
      {children}
    </Link>
  );
}
