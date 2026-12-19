import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  /** Short supporting line under the title. Keep it to one line. */
  subtitle?: ReactNode;
  /** The screen's one primary action, if it has one. */
  action?: ReactNode;
}

export function PageHeader({ title, subtitle, action }: PageHeaderProps) {
  return (
    <header className="mb-8 flex items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="font-display text-title font-semibold">{title}</h1>
        {subtitle !== undefined && (
          // Reserve the line height so content doesn't shift when it fills in.
          <p className="mt-1 min-h-[1.4rem] text-callout text-muted">{subtitle}</p>
        )}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </header>
  );
}
