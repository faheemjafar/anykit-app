import type { ReactNode } from "react";

/** Small heading above a group of cards, pills or rows. */
export function SectionHeader({
  as: Heading = "h2",
  icon,
  title,
  count,
  action,
  id,
}: {
  as?: "h2" | "h3";
  icon?: ReactNode;
  title: string;
  count?: number;
  action?: ReactNode;
  id?: string;
}) {
  return (
    <div className="flex items-center gap-2 h-7">
      {icon && <span className="text-muted-foreground">{icon}</span>}
      <Heading id={id} className="text-[13px] font-semibold tracking-tight">
        {title}
      </Heading>
      {typeof count === "number" && <span className="text-xs text-muted-foreground tabular-nums">{count}</span>}
      <span className="flex-1" />
      {action}
    </div>
  );
}
