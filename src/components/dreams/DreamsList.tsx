"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useDreams } from "@/lib/data";
import { formatShortDate } from "@/lib/time";
import { Chip, TagPill } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";
import { TextInput } from "@/components/ui/Field";
import { Skeleton } from "@/components/ui/Skeleton";

export function DreamsList() {
  const dreams = useDreams();
  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState<string | null>(null);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    dreams?.forEach((d) => d.tags.forEach((t) => set.add(t)));
    return [...set].sort();
  }, [dreams]);

  const visible = useMemo(() => {
    if (!dreams) return [];
    const q = query.trim().toLowerCase();
    return dreams.filter((d) => {
      if (activeTag && !d.tags.includes(activeTag)) return false;
      return !q || d.text.toLowerCase().includes(q) || d.tags.some((t) => t.includes(q));
    });
  }, [dreams, query, activeTag]);

  if (dreams === undefined) {
    return (
      <div role="status" aria-label="Loading dreams" className="space-y-3">
        <Skeleton className="h-[52px] w-full" />
        <Skeleton className="h-20 w-full" />
      </div>
    );
  }

  if (dreams.length === 0) {
    return <EmptyState>No dreams written down yet. Capture one before it fades.</EmptyState>;
  }

  return (
    <div className="pb-4">
      <label htmlFor="dream-search" className="sr-only">
        Search dreams
      </label>
      <TextInput
        id="dream-search"
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search dreams"
        autoComplete="off"
      />

      {allTags.length > 0 && (
        <div className="no-scrollbar -mx-5 mt-1 flex gap-2 overflow-x-auto px-5 md:mx-0 md:px-0">
          {allTags.map((tag) => (
            <Chip key={tag} selected={activeTag === tag} onClick={() => setActiveTag(activeTag === tag ? null : tag)}>
              {tag}
            </Chip>
          ))}
        </div>
      )}

      {visible.length === 0 ? (
        <EmptyState>No dreams match that.</EmptyState>
      ) : (
        <ul className="mt-2 divide-y divide-line">
          {visible.map((dream) => (
            <li key={dream.id}>
              <Link
                href={`/dreams/edit?id=${encodeURIComponent(dream.id)}`}
                className="block py-4 transition-colors duration-quick ease-soft hover:bg-sunken active:bg-sunken"
              >
                <span className="mb-1 block text-callout text-muted">{formatShortDate(dream.date)}</span>
                <span className="line-clamp-3 whitespace-pre-wrap break-words">{dream.text}</span>
                {dream.tags.length > 0 && (
                  <span className="mt-2 flex flex-wrap gap-2">
                    {dream.tags.map((tag) => (
                      <TagPill key={tag}>{tag}</TagPill>
                    ))}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
