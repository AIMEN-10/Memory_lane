"use client";

import Link from "next/link";
import { useCatchUps } from "@/lib/data";
import { formatDay, formatRelativeDay } from "@/lib/time";
import { Avatar } from "@/components/ui/Avatar";
import { EmptyState } from "@/components/ui/EmptyState";
import { Section } from "@/components/ui/Section";
import { Skeleton } from "@/components/ui/Skeleton";
import { meetHref } from "@/components/people/useIdParam";

/** People worth reaching out to. Tapping one opens their Before-you-meet card. */
export function CatchUpSection() {
  const catchUps = useCatchUps();

  return (
    <Section title="Catch up">
      {catchUps === undefined ? (
        <Skeleton className="mt-3 h-16 w-full" />
      ) : catchUps.length === 0 ? (
        <EmptyState>No catch-ups due yet.</EmptyState>
      ) : (
        <ul className="mt-2 divide-y divide-line">
          {catchUps.map(({ person, reason, at }) => (
            <li key={person.id}>
              <Link
                href={meetHref(person.id)}
                className="flex min-h-[4.5rem] items-center gap-4 py-2 transition-colors duration-quick ease-soft hover:bg-sunken active:bg-sunken"
              >
                <Avatar name={person.name} photo={person.photo} />
                <span className="min-w-0">
                  <span className="block truncate font-medium">{person.name}</span>
                  <span className="block truncate text-callout text-muted">
                    {reason === "planned"
                      ? `Planned for ${formatDay(at)}`
                      : `Last talked ${formatRelativeDay(at).toLowerCase()}`}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
