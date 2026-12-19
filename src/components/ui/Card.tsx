import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

/** A quiet surface: hairline border, 20px radius, no shadow. */
export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-card border border-hairline border-line bg-surface p-5",
        className,
      )}
      {...props}
    />
  );
}
