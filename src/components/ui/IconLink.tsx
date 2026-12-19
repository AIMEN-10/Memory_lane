import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Link version of IconButton: 44x44 hit area, accessible name required. */
export function IconLink({
  href,
  label,
  className,
  children,
}: {
  href: string;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      title={label}
      className={cn(
        "flex h-11 w-11 items-center justify-center rounded-control text-muted",
        "transition-colors duration-quick ease-soft hover:bg-sunken active:bg-sunken [&_svg]:h-5 [&_svg]:w-5",
        className,
      )}
    >
      {children}
    </Link>
  );
}
