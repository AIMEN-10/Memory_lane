"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { usePeople } from "@/lib/data";
import { Avatar } from "@/components/ui/Avatar";
import { Chip } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";
import { TextInput } from "@/components/ui/Field";
import { Skeleton } from "@/components/ui/Skeleton";
import { personHref } from "./useIdParam";

export function PeopleList() {
  const people = usePeople();
  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState<string | null>(null);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    people?.forEach((p) => p.tags.forEach((t) => set.add(t)));
    return [...set].sort();
  }, [people]);

  const visible = useMemo(() => {
    if (!people) return [];
    const q = query.trim().toLowerCase();
    return people.filter((p) => {
      if (activeTag && !p.tags.includes(activeTag)) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.relation.toLowerCase().includes(q) ||
        p.tags.some((t) => t.includes(q))
      );
    });
  }, [people, query, activeTag]);

  if (people === undefined) {
    return (
      <div role="status" aria-label="Loading people" className="space-y-3">
        <Skeleton className="h-[52px] w-full" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
      </div>
    );
  }

  if (people.length === 0) {
    return <EmptyState>No one here yet. Add the first person you want to remember.</EmptyState>;
  }

  return (
    <div className="pb-24">
      <label htmlFor="people-search" className="sr-only">
        Search people
      </label>
      <TextInput
        id="people-search"
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search by name or tag"
        autoComplete="off"
      />

      {allTags.length > 0 && (
        <div className="no-scrollbar -mx-5 mt-1 flex gap-2 overflow-x-auto px-5">
          {allTags.map((tag) => (
            <Chip
              key={tag}
              selected={activeTag === tag}
              onClick={() => setActiveTag(activeTag === tag ? null : tag)}
            >
              {tag}
            </Chip>
          ))}
        </div>
      )}

      {visible.length === 0 ? (
        <EmptyState>No one matches that.</EmptyState>
      ) : (
        <ul className="mt-2 divide-y divide-line">
          {visible.map((person) => (
            <li key={person.id}>
              <Link
                href={personHref(person.id)}
                className="flex min-h-[4.5rem] items-center gap-4 py-2 transition-colors duration-quick ease-soft hover:bg-sunken active:bg-sunken"
              >
                <Avatar name={person.name} photo={person.photo} />
                <span className="min-w-0">
                  <span className="block truncate font-medium">{person.name}</span>
                  {(person.relation || person.tags.length > 0) && (
                    <span className="block truncate text-callout text-muted">
                      {person.relation || person.tags.join(", ")}
                    </span>
                  )}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
