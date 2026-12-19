"use client";

import { useMemo } from "react";
import { usePeople, useReminders } from "@/lib/data";
import { groupReminders } from "@/lib/reminderLogic";
import { EmptyState } from "@/components/ui/EmptyState";
import { Section } from "@/components/ui/Section";
import { Skeleton } from "@/components/ui/Skeleton";
import { ReminderRow } from "./ReminderRow";
import type { Reminder } from "@/lib/db/schema";

export function RemindersScreen() {
  const reminders = useReminders();
  const people = usePeople();

  const groups = useMemo(() => (reminders ? groupReminders(reminders) : null), [reminders]);
  const names = useMemo(() => new Map(people?.map((p) => [p.id, p.name])), [people]);

  if (!groups || people === undefined) {
    return (
      <div role="status" aria-label="Loading reminders">
        <Skeleton className="h-16 w-full" />
      </div>
    );
  }

  const open = groups.overdue.length + groups.today.length + groups.upcoming.length;
  if (open === 0 && groups.done.length === 0) {
    return <EmptyState>No reminders yet. Add one to remember a follow-up.</EmptyState>;
  }

  const list = (items: Reminder[]) => (
    <ul className="mt-2 divide-y divide-line">
      {items.map((r) => (
        <ReminderRow key={r.id} reminder={r} personName={r.personId ? names.get(r.personId) : undefined} />
      ))}
    </ul>
  );

  return (
    <div>
      {open === 0 && <EmptyState>All caught up.</EmptyState>}
      {groups.overdue.length > 0 && <Section title="Overdue">{list(groups.overdue)}</Section>}
      {groups.today.length > 0 && <Section title="Today">{list(groups.today)}</Section>}
      {groups.upcoming.length > 0 && <Section title="Upcoming">{list(groups.upcoming)}</Section>}
      {groups.done.length > 0 && <Section title="Done">{list(groups.done.slice(0, 15))}</Section>}
    </div>
  );
}
