import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "quiet";
type Size = "md" | "sm";

const base =
  "inline-flex items-center justify-center rounded-control font-medium " +
  "transition-colors duration-quick ease-soft disabled:opacity-50";

const sizes: Record<Size, string> = {
  md: "min-h-[48px] px-5 text-body",
  sm: "min-h-[44px] px-4 text-callout",
};

const variants: Record<Variant, string> = {
  primary: "bg-accent text-accent-ink hover:opacity-90 active:opacity-90",
  quiet: "border border-hairline border-line bg-surface text-ink hover:bg-sunken active:bg-sunken",
};

interface CommonProps {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  ...props
}: CommonProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button className={cn(base, sizes[size], variants[variant], className)} {...props} />;
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className,
  href,
  children,
}: CommonProps & { href: string }) {
  return (
    <Link href={href} className={cn(base, sizes[size], variants[variant], className)}>
      {children}
    </Link>
  );
}
