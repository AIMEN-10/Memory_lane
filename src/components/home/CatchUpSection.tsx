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
        <ul className="no-scrollbar -mx-5 mt-3 flex snap-x gap-3 overflow-x-auto px-5 pb-3 pt-1">
          {catchUps.map(({ person, reason, at }) => (
            <li key={person.id} className="w-40 shrink-0 snap-start">
              <Link
                href={meetHref(person.id)}
                className="flex h-full flex-col items-center rounded-card border border-hairline border-line bg-surface px-3 py-5 text-center shadow-card transition-[transform,box-shadow] duration-quick ease-soft hover:shadow-lift active:scale-[0.98]"
              >
                <Avatar name={person.name} photo={person.photo} size="lg" />
                <span className="mt-3 block w-full truncate font-medium">{person.name}</span>
                <span className="mt-0.5 block w-full truncate text-caption text-muted">
                  {reason === "planned"
                    ? `Planned for ${formatDay(at)}`
                    : `Last talked ${formatRelativeDay(at).toLowerCase()}`}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
