import type { ComponentProps, ReactNode } from "react";
import { CopyButton } from "./action-buttons";
import { cn } from "@/lib/utils";

const ROW = "flex items-center gap-3 px-3.5";
const ROW_SIZE = { sm: "h-9 text-[13px]", default: "h-10", lg: "h-11", auto: "py-2" };

type RowSize = keyof typeof ROW_SIZE;

/** One line of a divided result list. Use as="div" inside a `<dl>`. */
export function ListRow({
  as: Tag = "li",
  size = "default",
  className,
  children,
  title,
}: {
  as?: "li" | "div";
  /** `auto` grows with multi-line content. */
  size?: RowSize;
  className?: string;
  children: ReactNode;
  title?: string;
}) {
  return (
    <Tag title={title} className={cn("group", ROW, ROW_SIZE[size], className)}>
      {children}
    </Tag>
  );
}

/** Label / value / copy line for a `<dl>` of results. */
export function DataRow({ label, value, labelClassName }: { label: ReactNode; value?: string; labelClassName?: string }) {
  return (
    <ListRow as="div">
      <dt className={cn("w-36 shrink-0 text-xs text-muted-foreground truncate", labelClassName)}>{label}</dt>
      <dd className="flex-1 font-mono text-[13px] truncate" title={value}>
        {value}
      </dd>
      <CopyButton text={value} reveal />
    </ListRow>
  );
}

/** Full-width clickable list line; `active` marks the current choice. */
export function RowButton({ active, size = "default", className, ...props }: ComponentProps<"button"> & { active?: boolean; size?: RowSize }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn("w-full text-left text-sm hover:bg-muted/60 transition-colors", ROW, ROW_SIZE[size], active && "bg-accent/50", className)}
      {...props}
    />
  );
}

/** Main clickable text inside a ListRow that also has its own actions. */
export function RowAction({ className, ...props }: ComponentProps<"button">) {
  return <button type="button" className={cn("flex-1 min-w-0 text-left hover:text-primary transition-colors", className)} {...props} />;
}

/** Rounded option in a side menu (categories, saved examples). */
export function MenuButton({ active, className, ...props }: ComponentProps<"button"> & { active?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn(
        "flex items-center gap-2 h-8 px-2.5 rounded-md text-[13px] text-left transition-colors",
        active ? "bg-accent text-accent-foreground font-medium" : "text-muted-foreground hover:bg-muted hover:text-foreground",
        className
      )}
      {...props}
    />
  );
}
