"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { addReminder, deleteReminder, updateReminder, usePeople, useReminder } from "@/lib/data";
import type { Reminder } from "@/lib/db/schema";
import { combineDateTime } from "@/lib/reminderLogic";
import { toDateInputValue, todayKey } from "@/lib/time";
import { BackLink } from "@/components/ui/BackLink";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field, Select, TextInput } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/PageHeader";
import { Screen } from "@/components/ui/Screen";
import { ScreenSkeleton } from "@/components/ui/Skeleton";
import { InlineConfirm } from "@/components/people/InlineParts";
import { useGoBack } from "@/components/people/navigation";

function timeValue(r: Reminder | undefined): string {
  if (!r?.hasTime) return "";
  const d = new Date(r.dueAt);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

/** Add (?person= pre-selects someone) or edit (?id=) a reminder. */
export function ReminderScreen({ mode }: { mode: "new" | "edit" }) {
  const params = useSearchParams();
  const id = mode === "edit" ? params.get("id") : null;
  const reminder = useReminder(id);
  const people = usePeople();

  if (people === undefined || reminder === undefined) return <ScreenSkeleton />;

  if (mode === "edit" && reminder === null) {
    return (
      <Screen>
        <BackLink href="/reminders">Reminders</BackLink>
        <EmptyState>We couldn&rsquo;t find this reminder.</EmptyState>
      </Screen>
    );
  }

  return (
    <ReminderForm
      reminder={reminder ?? undefined}
      people={people}
      presetPersonId={mode === "new" ? params.get("person") : null}
    />
  );
}

function ReminderForm({
  reminder,
  people,
  presetPersonId,
}: {
  reminder?: Reminder;
  people: Array<{ id: string; name: string }>;
  presetPersonId: string | null;
}) {
  const goBack = useGoBack("/reminders");
  const [text, setText] = useState(reminder?.text ?? "");
  const [date, setDate] = useState(reminder ? toDateInputValue(reminder.dueAt) : todayKey());
  const [time, setTime] = useState(timeValue(reminder));
  const [personId, setPersonId] = useState(
    reminder?.personId ?? (presetPersonId && people.some((p) => p.id === presetPersonId) ? presetPersonId : ""),
  );
  const [textError, setTextError] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    if (text.trim() === "") {
      setTextError("Write what you want to be reminded about.");
      return;
    }
    const due = combineDateTime(date, time);
    if (!due) return;
    setSaving(true);
    const input = { text, ...due, personId: personId || null };
    if (reminder) await updateReminder(reminder.id, input);
    else await addReminder(input);
    goBack();
  };

  return (
    <Screen>
      <div className="mb-4">
        <BackLink href="/reminders">Reminders</BackLink>
      </div>
      <PageHeader title={reminder ? "Edit reminder" : "New reminder"} />

      <form onSubmit={onSubmit} noValidate className="space-y-6">
        <Field label="What to remember" htmlFor="reminder-text" error={textError}>
          <TextInput
            id="reminder-text"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (textError) setTextError("");
            }}
            placeholder="Ask Ali about his exam"
            autoComplete="off"
            autoFocus={!reminder}
            aria-invalid={textError ? true : undefined}
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Date" htmlFor="reminder-date">
            <TextInput id="reminder-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
          </Field>
          <Field label="Time" htmlFor="reminder-time" hint="Optional.">
            <TextInput id="reminder-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
          </Field>
        </div>

        <Field label="About" htmlFor="reminder-person" hint="Optional. Shows up as a follow-up on their page.">
          <Select id="reminder-person" value={personId} onChange={(e) => setPersonId(e.target.value)}>
            <option value="">No one in particular</option>
            {people.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
        </Field>

        <div className="flex gap-3 pt-2">
          <Button type="submit" disabled={saving} className="flex-1">
            Save
          </Button>
          <Button type="button" variant="quiet" onClick={goBack}>
            Cancel
          </Button>
        </div>

        {reminder && (
          <div className="pt-6">
            {confirmingDelete ? (
              <InlineConfirm
                message="Delete this reminder?"
                onConfirm={async () => {
                  await deleteReminder(reminder.id);
                  goBack();
                }}
                onCancel={() => setConfirmingDelete(false)}
              />
            ) : (
              <Button type="button" variant="quiet" className="w-full" onClick={() => setConfirmingDelete(true)}>
                Delete reminder
              </Button>
            )}
          </div>
        )}
      </form>
    </Screen>
  );
}
