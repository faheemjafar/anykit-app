"use client";

import { useRef } from "react";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  /** `lg` is the touch-sized version for the mobile browser. */
  size?: "default" | "lg";
  autoFocus?: boolean;
  className?: string;
}

/** Filter input with a search icon and a clear button. */
export function SearchField({ value, onChange, placeholder, size = "default", autoFocus, className }: SearchFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const icon = size === "lg" ? "size-4" : "size-3.5";
  return (
    <div className={cn("relative", className)}>
      <Search className={cn("absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none", icon)} />
      <input
        ref={inputRef}
        type="text"
        autoFocus={autoFocus}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className={cn(
          "w-full px-8 rounded-md border border-input bg-card placeholder:text-muted-foreground/70 focus:outline-none focus:border-ring focus:ring-1 focus:ring-ring/40",
          size === "lg" ? "h-10 text-sm" : "h-8 text-xs"
        )}
      />
      {value && (
        <button
          type="button"
          onClick={() => {
            onChange("");
            inputRef.current?.focus();
          }}
          aria-label="Clear"
          className="absolute right-1.5 top-1/2 -translate-y-1/2 size-6 inline-flex items-center justify-center rounded-sm text-muted-foreground hover:text-foreground hover:bg-muted"
        >
          <X className={icon} />
        </button>
      )}
    </div>
  );
}
