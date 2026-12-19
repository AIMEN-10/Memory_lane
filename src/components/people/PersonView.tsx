"use client";

import Link from "next/link";
import { updatePerson, usePerson } from "@/lib/data";
import { fromDateInputValue, formatDay, toDateInputValue } from "@/lib/time";
import { Avatar } from "@/components/ui/Avatar";
import { BackLink } from "@/components/ui/BackLink";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TagPill } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field, TextInput } from "@/components/ui/Field";
import { Screen } from "@/components/ui/Screen";
import { Section } from "@/components/ui/Section";
import { ScreenSkeleton } from "@/components/ui/Skeleton";
import { AttachedMedia } from "@/components/capture/AttachedMedia";
import { KeyPointsSection } from "./KeyPointsSection";
import { NoteComposer } from "./NoteComposer";
import { PersonTimeline } from "./PersonTimeline";
import { editHref, meetHref, useIdParam } from "./useIdParam";

export function PersonView() {
  const id = useIdParam();
  const person = usePerson(id);

  if (person === undefined) return <ScreenSkeleton />;

  if (person === null) {
    return (
      <Screen>
        <BackLink href="/people">People</BackLink>
        <EmptyState>We couldn&rsquo;t find this person.</EmptyState>
      </Screen>
    );
  }

  return (
    <Screen>
      <div className="mb-6 flex items-center justify-between">
        <BackLink href="/people">People</BackLink>
        <Link
          href={editHref(person.id)}
          className="flex min-h-[44px] items-center rounded-control px-2 text-body text-accent-text"
        >
          Edit
        </Link>
      </div>

      <header className="mb-6 overflow-hidden rounded-[28px] border border-hairline border-line bg-surface pb-6 text-center shadow-card">
        <div aria-hidden="true" className="hero h-28" />
        <div className="-mt-12 flex flex-col items-center px-5">
          <Avatar name={person.name} photo={person.photo} size="xl" className="ring-4" />
          <h1 className="mt-3 break-words font-display text-title font-semibold">{person.name}</h1>
          {person.relation && <p className="text-callout text-muted">{person.relation}</p>}
        </div>
      </header>

      {person.tags.length > 0 && (
        <ul className="mb-6 flex flex-wrap justify-center gap-2" aria-label="Tags">
          {person.tags.map((tag) => (
            <li key={tag}>
              <TagPill>{tag}</TagPill>
            </li>
          ))}
        </ul>
      )}

      <ButtonLink href={meetHref(person.id)} className="w-full">
        Before you meet
      </ButtonLink>

      <Section title="Next catch-up">
        <Card className="mt-3">
          <Field label="Planned date" htmlFor="catchup-date">
            <div className="flex gap-2">
              <TextInput
                id="catchup-date"
                type="date"
                value={toDateInputValue(person.nextCatchUpAt)}
                onChange={(e) =>
                  updatePerson(person.id, { nextCatchUpAt: fromDateInputValue(e.target.value) ?? null })
                }
              />
              {person.nextCatchUpAt !== undefined && (
                <Button
                  variant="quiet"
                  onClick={() => updatePerson(person.id, { nextCatchUpAt: null })}
                  aria-label="Clear planned date"
                >
                  Clear
                </Button>
              )}
            </div>
          </Field>
          {person.nextCatchUpAt === undefined ? (
            <p className="mt-3 text-callout text-muted">Nothing planned yet.</p>
          ) : (
            <p className="mt-3 text-callout text-muted">Planned for {formatDay(person.nextCatchUpAt)}.</p>
          )}
        </Card>
      </Section>

      <Section title="Key points">
        <div className="mt-3">
          <KeyPointsSection personId={person.id} />
        </div>
      </Section>

      <AttachedMedia personId={person.id} />

      <Section title="Timeline">
        <div className="mt-3 mb-4">
          <NoteComposer personId={person.id} id="person-note" />
        </div>
        <PersonTimeline personId={person.id} />
      </Section>
    </Screen>
  );
}
