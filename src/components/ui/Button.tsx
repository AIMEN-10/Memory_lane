import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "quiet" | "light";
type Size = "md" | "sm";

const base =
  "inline-flex items-center justify-center rounded-control font-medium " +
  "transition-[background-color,box-shadow,transform,filter] duration-quick ease-soft active:scale-[0.98] disabled:opacity-50 disabled:shadow-none";

const sizes: Record<Size, string> = {
  md: "min-h-[48px] px-5 text-body",
  sm: "min-h-[44px] px-4 text-callout",
};

const variants: Record<Variant, string> = {
  primary: "bg-accent-gradient text-accent-ink shadow-glow hover:brightness-110 active:brightness-95",
  quiet: "border border-hairline border-line bg-surface text-ink shadow-soft hover:bg-sunken active:bg-sunken",
  // For use on the gradient hero card.
  light: "bg-white text-[#4a3ab5] shadow-lift hover:bg-white/90 active:bg-white/90",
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
