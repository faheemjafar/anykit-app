"use client";

import { useState, type ComponentProps } from "react";
import { Check, Copy, Download, Eraser } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { downloadBlob } from "@/lib/download";

type BtnProps = Omit<ComponentProps<typeof Button>, "onClick" | "children">;

/** Copies `text` (or the result of `getText`) and shows a transient "Copied" state. */
export function CopyButton({
  text,
  getText,
  label = "Copy",
  reveal,
  iconOnly = reveal,
  className,
  ...props
}: BtnProps & {
  text?: string;
  getText?: () => string;
  label?: string;
  iconOnly?: boolean;
  /** Icon-only, shown when the surrounding `group` row is hovered or the button is focused. */
  reveal?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const value = getText ? undefined : text;
  const disabled = props.disabled ?? (!getText && !text);

  const onClick = async () => {
    const v = getText ? getText() : value ?? "";
    if (!v) return;
    await navigator.clipboard.writeText(v);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <Button
      variant="outline"
      size={iconOnly ? "icon-sm" : "sm"}
      {...props}
      disabled={disabled}
      onClick={onClick}
      aria-label={iconOnly ? label : undefined}
      title={iconOnly ? label : undefined}
      className={cn(reveal && "reveal-on-hover", copied && "text-success border-success/40", className)}
    >
      {copied ? <Check /> : <Copy />}
      {!iconOnly && (copied ? "Copied" : label)}
    </Button>
  );
}

/** Downloads `content` as a file. `content` may be a string or Blob. */
export function DownloadButton({
  content,
  filename,
  mime = "text/plain",
  label = "Download",
  iconOnly,
  ...props
}: BtnProps & { content?: string | Blob | null; filename: string; mime?: string; label?: string; iconOnly?: boolean }) {
  const disabled = props.disabled ?? !content;
  const onClick = () => {
    if (!content) return;
    downloadBlob(typeof content === "string" ? new Blob([content], { type: mime }) : content, filename);
  };
  return (
    <Button
      variant="outline"
      size={iconOnly ? "icon-sm" : "sm"}
      {...props}
      disabled={disabled}
      onClick={onClick}
      aria-label={iconOnly ? label : undefined}
      title={iconOnly ? label : undefined}
    >
      <Download />
      {!iconOnly && label}
    </Button>
  );
}

export function ClearButton({ onClick, label = "Clear", iconOnly, ...props }: BtnProps & { onClick: () => void; label?: string; iconOnly?: boolean }) {
  return (
    <Button
      variant="ghost"
      size={iconOnly ? "icon-sm" : "sm"}
      {...props}
      onClick={onClick}
      aria-label={iconOnly ? label : undefined}
      title={iconOnly ? label : undefined}
      className={cn("text-muted-foreground hover:text-destructive", props.className)}
    >
      <Eraser />
      {!iconOnly && label}
    </Button>
  );
}
