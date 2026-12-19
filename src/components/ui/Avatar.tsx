"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

interface AvatarProps {
  name: string;
  photo?: Blob;
  size?: "md" | "lg" | "xl";
  className?: string;
}

const sizes = {
  md: "h-11 w-11 text-callout",
  lg: "h-20 w-20 text-headline",
  xl: "h-24 w-24 text-[1.75rem]",
};

// Each person gets a steady colour of their own, picked from their name.
const GRADIENTS = [
  "from-[#5a47d1] to-[#8b5ce0]",
  "from-[#c2410c] to-[#d6457a]",
  "from-[#0f766e] to-[#2f9e6f]",
  "from-[#1d4ed8] to-[#0e8fb0]",
  "from-[#b45309] to-[#c2410c]",
  "from-[#86198f] to-[#c0267e]",
];

function gradientFor(name: string): string {
  let hash = 0;
  for (const ch of name.trim().toLowerCase()) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return GRADIENTS[hash % GRADIENTS.length];
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0][0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1][0] ?? "") : "";
  return (first + last).toUpperCase();
}

export function Avatar({ name, photo, size = "md", className }: AvatarProps) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!photo) {
      setUrl(null);
      return;
    }
    const objectUrl = URL.createObjectURL(photo);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [photo]);

  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br font-semibold text-white shadow-soft ring-2 ring-surface",
        gradientFor(name),
        sizes[size],
        className,
      )}
    >
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element -- local blob URL, nothing for next/image to optimize
        <img src={url} alt="" className="h-full w-full object-cover" />
      ) : (
        initialsOf(name)
      )}
    </span>
  );
}
