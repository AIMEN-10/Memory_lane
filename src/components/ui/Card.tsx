import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

/** A soft raised surface: hairline border, 24px radius, layered shadow. */
export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-card border border-hairline border-line bg-surface p-5 shadow-card",
        className,
      )}
      {...props}
    />
  );
}
