import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Required: icon-only buttons need an accessible name. */
  label: string;
  children: ReactNode;
}

/** 44x44 hit area around a 20px icon. */
export function IconButton({ label, className, children, ...props }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "flex h-11 w-11 items-center justify-center rounded-control text-muted",
        "transition-colors duration-quick ease-soft hover:bg-sunken active:bg-sunken disabled:opacity-40",
        "[&_svg]:h-5 [&_svg]:w-5",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
