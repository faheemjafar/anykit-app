import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

interface SwatchProps extends Omit<ComponentProps<"button">, "color"> {
  /** Any CSS background: a colour or a gradient. */
  color: string;
}

/** Colour or gradient preset. Pass `active` when it can be the current choice. */
export function SwatchButton({ color, active, className, style, ...props }: SwatchProps & { active?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      style={{ background: color, ...style }}
      className={cn("w-8 h-8 rounded-md border border-border", active && "ring-2 ring-primary ring-offset-2 ring-offset-card", className)}
      {...props}
    />
  );
}

/** One step of a full-width colour scale; place several in a flex row. */
export function ScaleSwatch({ color, className, style, ...props }: SwatchProps) {
  return (
    <button
      type="button"
      style={{ background: color, ...style }}
      className={cn("group flex-1 h-20 flex flex-col items-center justify-end pb-1.5", className)}
      {...props}
    />
  );
}
