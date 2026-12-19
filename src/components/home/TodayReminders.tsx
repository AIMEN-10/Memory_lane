"use client";

import Link from "next/link";
import { useMemo } from "react";
import { usePeople, useReminders } from "@/lib/data";
import { groupReminders } from "@/lib/reminderLogic";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Section } from "@/components/ui/Section";
import { Skeleton } from "@/components/ui/Skeleton";
import { ReminderRow } from "@/components/reminders/ReminderRow";

const MAX_SHOWN = 5;

export function TodayReminders() {
  const reminders = useReminders();
  const people = usePeople();
  const names = useMemo(() => new Map(people?.map((p) => [p.id, p.name])), [people]);
  const groups = useMemo(() => (reminders ? groupReminders(reminders) : null), [reminders]);

  if (!groups) {
    return (
      <Section title="Reminders">
        <Skeleton className="mt-3 h-14 w-full" />
      </Section>
    );
  }

  const due = [...groups.overdue, ...groups.today];
  const shown = due.slice(0, MAX_SHOWN);
  const total = reminders?.length ?? 0;

  return (
    <Section title="Reminders">
      {shown.length === 0 ? (
        <EmptyState>Nothing due today.</EmptyState>
      ) : (
        <ul className="mt-3 divide-y divide-line rounded-card border border-hairline border-line bg-surface px-3 shadow-card">
          {shown.map((r) => (
            <ReminderRow key={r.id} reminder={r} personName={r.personId ? names.get(r.personId) : undefined} compact />
          ))}
        </ul>
      )}
      <div className="mt-3 flex items-center gap-4">
        <ButtonLink href="/reminders/new" variant="quiet" size="sm">
          Add reminder
        </ButtonLink>
        {total > 0 && (
          <Link href="/reminders" className="flex min-h-[44px] items-center text-callout text-accent-text">
            {due.length > shown.length ? `See all (${due.length} due)` : "All reminders"}
          </Link>
        )}
      </div>
    </Section>
  );
}
