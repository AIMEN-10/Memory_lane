import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
}

/** Filter chip. The visual pill is small; the tappable area is 44px tall. */
export function Chip({ selected = false, className, children, ...props }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn("group flex min-h-[44px] items-center", className)}
      {...props}
    >
      <span
        className={cn(
          "rounded-full border border-hairline px-3.5 py-1.5 text-callout transition-colors duration-quick ease-soft",
          selected
            ? "border-transparent bg-accent-gradient text-accent-ink shadow-glow"
            : "border-line bg-surface text-muted shadow-soft group-hover:bg-sunken group-active:bg-sunken",
        )}
      >
        {children}
      </span>
    </button>
  );
}

/** Read-only tag shown on cards and rows. */
export function TagPill({ children }: { children: string }) {
  return (
    <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-caption text-accent-text">{children}</span>
  );
}
