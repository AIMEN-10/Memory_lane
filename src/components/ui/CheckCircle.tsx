"use client";

import { cn } from "@/lib/cn";
import { CheckIcon } from "./icons";

/** Round tick box with a 44px tap target. */
export function CheckCircle({
  checked,
  label,
  onChange,
}: {
  checked: boolean;
  label: string;
  onChange: (checked: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="-ml-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
    >
      <span
        className={cn(
          "flex h-6 w-6 items-center justify-center rounded-full border transition-colors duration-quick ease-soft",
          checked ? "border-transparent bg-accent-gradient text-accent-ink shadow-glow" : "border-faint text-transparent",
        )}
      >
        <CheckIcon className="h-3.5 w-3.5" />
      </span>
    </button>
  );
}
