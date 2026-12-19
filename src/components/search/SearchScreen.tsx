"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { SEARCH_LABELS, useSearch, type SearchHit, type SearchKind } from "@/lib/data";
import { BackLink } from "@/components/ui/BackLink";
import { EmptyState } from "@/components/ui/EmptyState";
import { TextInput } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/PageHeader";
import { Screen } from "@/components/ui/Screen";
import { Section } from "@/components/ui/Section";

const ORDER: SearchKind[] = ["person", "keyPoint", "note", "log", "dream", "reminder"];

export function SearchScreen() {
  const [query, setQuery] = useState("");
  const hits = useSearch(query);
  const trimmed = query.trim();

  const groups = useMemo(() => {
    const map = new Map<SearchKind, SearchHit[]>();
    for (const hit of hits ?? []) map.set(hit.kind, [...(map.get(hit.kind) ?? []), hit]);
    return ORDER.filter((k) => map.has(k)).map((k) => ({ kind: k, hits: map.get(k) ?? [] }));
  }, [hits]);

  return (
    <Screen>
      <div className="mb-4">
        <BackLink href="/">Today</BackLink>
      </div>
      <PageHeader title="Search" />

      <label htmlFor="search-all" className="sr-only">
        Search everything
      </label>
      <TextInput
        id="search-all"
        type="search"
        autoFocus
        autoComplete="off"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search people, notes, days, dreams"
      />

      <div className="mt-6" aria-live="polite">
        {trimmed === "" ? (
          <EmptyState>Find anything you have written. Everything is searched on this device.</EmptyState>
        ) : hits !== undefined && groups.length === 0 ? (
          <EmptyState>Nothing found.</EmptyState>
        ) : (
          groups.map(({ kind, hits: list }) => (
            <Section key={kind} title={SEARCH_LABELS[kind]}>
              <ul className="mt-2 divide-y divide-line">
                {list.map((hit) => (
                  <li key={`${hit.kind}-${hit.id}`}>
                    <Link
                      href={hit.href}
                      className="block py-3 transition-colors duration-quick ease-soft hover:bg-sunken active:bg-sunken"
                    >
                      <span className="block text-callout text-muted">{hit.title}</span>
                      {hit.snippet && <span className="line-clamp-2 break-words">{hit.snippet}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            </Section>
          ))
        )}
      </div>
    </Screen>
  );
}
