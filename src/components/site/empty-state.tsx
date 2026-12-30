import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon?: ReactNode;
  title: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  /** Dashed box for page content; leave off inside menus and panels. */
  boxed?: boolean;
}

/** Message shown in place of an empty list or a search with no matches. */
export function EmptyState({ icon, title, children, action, boxed }: EmptyStateProps) {
  return (
    <div className={cn("text-center", boxed ? "rounded-md border border-dashed border-border bg-dots p-10 space-y-3" : "px-3 py-8 space-y-1.5")}>
      {icon && <div className="flex justify-center text-muted-foreground/50 [&_svg]:size-5">{icon}</div>}
      <p className={cn("font-medium", boxed ? "text-sm" : "text-xs")}>{title}</p>
      {children && <p className="text-xs text-muted-foreground leading-relaxed">{children}</p>}
      {action}
    </div>
  );
}
