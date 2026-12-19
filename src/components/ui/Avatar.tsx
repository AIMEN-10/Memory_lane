"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

interface AvatarProps {
  name: string;
  photo?: Blob;
  size?: "md" | "lg";
  className?: string;
}

const sizes = {
  md: "h-11 w-11 text-callout",
  lg: "h-20 w-20 text-headline",
};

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
        "flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent-soft font-medium text-accent-text",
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
