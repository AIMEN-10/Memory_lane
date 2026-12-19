"use client";

import Link from "next/link";
import { useKeyPoints, useNotes, useOpenReminders, usePerson } from "@/lib/data";
import { formatDay, formatDayTime, formatRelativeDay } from "@/lib/time";
import { Avatar } from "@/components/ui/Avatar";
import { BackLink } from "@/components/ui/BackLink";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { PinIcon } from "@/components/ui/icons";
import { Screen } from "@/components/ui/Screen";
import { Section } from "@/components/ui/Section";
import { ScreenSkeleton } from "@/components/ui/Skeleton";
import { NoteComposer } from "./NoteComposer";
import { personHref, useIdParam } from "./useIdParam";

/** Pinned points always come first; the rest fill up to this many in total. */
const MAX_SHOWN = 6;

export function MeetView() {
  const id = useIdParam();
  const person = usePerson(id);
  const keyPoints = useKeyPoints(id);
  const notes = useNotes(id);
  const reminders = useOpenReminders(id);

  if (person === undefined || keyPoints === undefined || notes === undefined || reminders === undefined) {
    return <ScreenSkeleton />;
  }

  if (person === null) {
    return (
      <Screen>
        <BackLink href="/people">People</BackLink>
        <EmptyState>We couldn&rsquo;t find this person.</EmptyState>
      </Screen>
    );
  }

  const pinnedCount = keyPoints.filter((k) => k.pinned).length;
  const shownCount = Math.max(pinnedCount, MAX_SHOWN);
  const shownPoints = keyPoints.slice(0, shownCount);
  const hiddenCount = keyPoints.length - shownPoints.length;
  const recentNotes = notes.slice(0, 3);
  const lastTalked = notes[0]?.createdAt;

  return (
    <Screen>
      <div className="mb-6">
        <BackLink href={personHref(person.id)}>{person.name}</BackLink>
      </div>

      <header className="mb-8 flex items-center gap-4">
        <Avatar name={person.name} photo={person.photo} size="lg" />
        <div className="min-w-0">
          <h1 className="break-words text-title font-semibold">{person.name}</h1>
          <p className="text-callout text-muted">
            {lastTalked === undefined
              ? "No conversations noted yet"
              : `Last talked ${formatRelativeDay(lastTalked).toLowerCase()}, ${formatDay(lastTalked)}`}
          </p>
          {person.nextCatchUpAt !== undefined && (
            <p className="text-callout text-muted">Next catch-up {formatDay(person.nextCatchUpAt)}</p>
          )}
        </div>
      </header>

      <Card>
        <Section title="Key points">
          {shownPoints.length === 0 ? (
            <EmptyState>No key points yet.</EmptyState>
          ) : (
            <ul className="mt-3 space-y-3">
              {shownPoints.map((point) => (
                <li key={point.id} className="flex gap-3">
                  <span className="mt-1 h-5 w-5 shrink-0 text-accent-text">
                    {point.pinned && <PinIcon filled className="h-5 w-5" />}
                  </span>
                  <p className="whitespace-pre-wrap break-words">
                    {point.pinned && <span className="sr-only">Pinned: </span>}
                    {point.text}
                  </p>
                </li>
              ))}
            </ul>
          )}
          {hiddenCount > 0 && (
            <Link
              href={personHref(person.id)}
              className="mt-3 inline-flex min-h-[44px] items-center text-callout text-accent-text"
            >
              See all {keyPoints.length} key points
            </Link>
          )}
        </Section>
      </Card>

      <Section title="Recent notes">
        {recentNotes.length === 0 ? (
          <EmptyState>No notes yet.</EmptyState>
        ) : (
          <ul className="mt-3 divide-y divide-line">
            {recentNotes.map((note) => (
              <li key={note.id} className="py-3 first:pt-0">
                <p className="mb-1 text-caption text-faint">{formatDayTime(note.createdAt)}</p>
                <p className="line-clamp-4 whitespace-pre-wrap break-words">{note.text}</p>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Open follow-ups">
        {reminders.length === 0 ? (
          <EmptyState>Nothing waiting on a follow-up.</EmptyState>
        ) : (
          <ul className="mt-3 divide-y divide-line">
            {reminders.map((r) => (
              <li key={r.id} className="flex items-baseline justify-between gap-4 py-3 first:pt-0">
                <span className="break-words">{r.text}</span>
                <span className="shrink-0 text-callout text-muted">{formatRelativeDay(r.dueAt)}</span>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <div className="mt-10">
        <NoteComposer personId={person.id} id="meet-note" />
      </div>
    </Screen>
  );
}
