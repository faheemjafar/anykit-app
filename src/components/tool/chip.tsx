import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

interface ChipProps extends ComponentProps<"button"> {
  /** Set for selectable presets; leave undefined for one-shot examples. */
  active?: boolean;
  size?: "sm" | "default";
}

/** Small bordered button for presets and examples ("1.5×", "1920 × 1080"). */
export function Chip({ active, size = "default", className, ...props }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn(
        "border transition-colors",
        size === "sm" ? "h-6 px-2 rounded-sm text-[11px]" : "h-7 px-2.5 rounded-md text-xs",
        active ? "border-primary bg-accent text-accent-foreground" : "border-border text-muted-foreground hover:text-foreground hover:bg-muted",
        className
      )}
      {...props}
    />
  );
}
