import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const TILE = {
  /** Bordered card: visual choices and thumbnails. */
  card: { base: "rounded-md border", idle: "border-border bg-card hover:bg-muted/60" },
  /** Borderless cell: dense grids such as emoji. */
  flat: { base: "", idle: "hover:bg-muted" },
  /** Small on/off cell that fills when on: permissions, page numbers. */
  solid: { base: "rounded-md border", idle: "border-border text-muted-foreground hover:text-foreground hover:bg-muted" },
};

const ACTIVE = {
  primary: { card: "border-primary bg-accent text-accent-foreground", flat: "bg-accent", solid: "border-primary bg-primary text-primary-foreground" },
  destructive: { card: "border-destructive bg-destructive/5", flat: "bg-destructive/10", solid: "border-destructive bg-destructive text-white" },
};

interface TileProps extends ComponentProps<"button"> {
  active?: boolean;
  variant?: keyof typeof TILE;
  /** "destructive" when selecting means removing. */
  tone?: keyof typeof ACTIVE;
}

/** Selectable grid cell. With a radio/checkbox `role`, pass `aria-checked`; otherwise `active` sets aria-pressed. */
export function Tile({ active, variant = "card", tone = "primary", role, className, ...props }: TileProps) {
  return (
    <button
      type="button"
      role={role}
      aria-pressed={role ? undefined : active}
      className={cn("transition-colors", TILE[variant].base, active ? ACTIVE[tone][variant] : TILE[variant].idle, className)}
      {...props}
    />
  );
}
