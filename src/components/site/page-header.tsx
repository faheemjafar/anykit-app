import type { ReactNode } from "react";

interface PageHeaderProps {
  title: ReactNode;
  description: ReactNode;
  icon?: ReactNode;
  /** Muted text beside the title ("25 tools"). */
  meta?: ReactNode;
}

/** Title block for site pages. Tool pages get theirs from ToolLayout. */
export function PageHeader({ title, description, icon, meta }: PageHeaderProps) {
  return (
    <header className="flex items-start gap-3">
      {icon}
      <div className="min-w-0 space-y-1">
        <h1 className="text-xl md:text-2xl font-semibold tracking-tight flex items-baseline gap-2">
          {title}
          {meta && <span className="text-sm font-normal text-muted-foreground tabular-nums">{meta}</span>}
        </h1>
        <p className="text-sm text-muted-foreground max-w-2xl leading-relaxed">{description}</p>
      </div>
    </header>
  );
}
