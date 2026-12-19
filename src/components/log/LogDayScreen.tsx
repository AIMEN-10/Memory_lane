"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { addDailyLog, deleteDailyLog, updateDailyLog, useLogsForDate, usePeople } from "@/lib/data";
import type { DailyLog, Mood } from "@/lib/db/schema";
import { formatLongDate, formatTimeOfDay, isDateKey, todayKey } from "@/lib/time";
import { BackLink } from "@/components/ui/BackLink";
import { Button } from "@/components/ui/Button";
import { Chip, TagPill } from "@/components/ui/Chip";
import { Field, TextArea } from "@/components/ui/Field";
import { IconButton } from "@/components/ui/IconButton";
import { EditIcon, TrashIcon } from "@/components/ui/icons";
import { PageHeader } from "@/components/ui/PageHeader";
import { Screen } from "@/components/ui/Screen";
import { Section } from "@/components/ui/Section";
import { ScreenSkeleton } from "@/components/ui/Skeleton";
import { AttachedMedia } from "@/components/capture/AttachedMedia";
import { MoodIcon, moodLabel } from "./MoodIcon";
import { MoodPicker } from "./MoodPicker";

type PersonLite = { id: string; name: string };

/** The date comes from ?date=, defaulting to today. Future days are not allowed. */
function useDateParam(): string {
  const raw = useSearchParams().get("date");
  const today = todayKey();
  return isDateKey(raw) && raw <= today ? raw : today;
}

export function LogDayScreen() {
  const date = useDateParam();
  const logs = useLogsForDate(date);
  const people = usePeople();

  if (logs === undefined || people === undefined) return <ScreenSkeleton />;

  const isToday = date === todayKey();
  const names = new Map(people.map((p) => [p.id, p.name]));

  return (
    <Screen>
      <div className="mb-4">
        <BackLink href="/log">Log</BackLink>
      </div>
      <PageHeader title={isToday ? "Today" : formatLongDate(date)} subtitle={isToday ? formatLongDate(date) : undefined} />

      <Section title={logs.length === 0 ? "New entry" : "Add another entry"}>
        <div className="mt-3">
          <EntryForm key={date} date={date} people={people} submitLabel="Add entry" />
        </div>
      </Section>

      {logs.length > 0 && (
        <Section title={logs.length === 1 ? "1 entry" : `${logs.length} entries`}>
          <ul className="mt-2 divide-y divide-line">
            {logs.map((log) => (
              <EntryItem key={log.id} log={log} people={people} names={names} />
            ))}
          </ul>
        </Section>
      )}

      <AttachedMedia date={date} />
    </Screen>
  );
}

function EntryItem({
  log,
  people,
  names,
}: {
  log: DailyLog;
  people: PersonLite[];
  names: Map<string, string>;
}) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <li className="py-4">
        <EntryForm date={log.date} people={people} entry={log} submitLabel="Save changes" onDone={() => setEditing(false)} />
      </li>
    );
  }

  const tagged = log.personIds.map((id) => names.get(id)).filter((n): n is string => Boolean(n));

  return (
    <li className="py-4">
      <p className="mb-1 flex items-center gap-2 text-caption text-faint">
        {formatTimeOfDay(log.createdAt)}
        {log.mood && (
          <>
            <MoodIcon mood={log.mood} className="h-4 w-4" />
            <span className="sr-only">Mood: {moodLabel(log.mood)}</span>
          </>
        )}
      </p>
      {log.text ? (
        <p className="whitespace-pre-wrap break-words">{log.text}</p>
      ) : (
        <p className="text-muted">{log.mood ? moodLabel(log.mood) : "Tagged people"}</p>
      )}
      {tagged.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-2" aria-label="People in this entry">
          {tagged.map((name) => (
            <li key={name}>
              <TagPill>{name}</TagPill>
            </li>
          ))}
        </ul>
      )}
      <div className="-mr-2 flex justify-end">
        <IconButton label="Edit entry" onClick={() => setEditing(true)}>
          <EditIcon />
        </IconButton>
        <IconButton label="Delete entry" onClick={() => deleteDailyLog(log.id)}>
          <TrashIcon />
        </IconButton>
      </div>
    </li>
  );
}

/** Creates a new entry, or edits `entry` when given. A new entry clears itself after saving. */
function EntryForm({
  date,
  people,
  entry,
  submitLabel,
  onDone,
}: {
  date: string;
  people: PersonLite[];
  entry?: DailyLog;
  submitLabel: string;
  onDone?: () => void;
}) {
  const [mood, setMood] = useState<Mood | null>(entry?.mood ?? null);
  const [text, setText] = useState(entry?.text ?? "");
  const [personIds, setPersonIds] = useState<string[]>(entry?.personIds ?? []);
  const [saving, setSaving] = useState(false);

  const textId = entry ? `log-text-${entry.id}` : "log-text";
  const hasContent = mood !== null || text.trim() !== "" || personIds.length > 0;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasContent || saving) return;
    setSaving(true);
    try {
      if (entry) {
        await updateDailyLog(entry.id, { mood, text, personIds });
      } else {
        await addDailyLog({ date, mood, text, personIds });
        setMood(null);
        setText("");
        setPersonIds([]);
      }
      onDone?.();
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="space-y-2">
        <p className="text-callout font-medium">How are you feeling?</p>
        <MoodPicker value={mood} onChange={setMood} />
      </div>

      <Field label="What happened?" htmlFor={textId}>
        <TextArea
          id={textId}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Whatever you want to remember"
          className="min-h-[9rem] text-body"
        />
      </Field>

      <div className="space-y-1">
        <p className="text-callout font-medium">People in this entry</p>
        {people.length === 0 ? (
          <p className="py-2 text-callout text-muted">
            Add people to tag them here.{" "}
            <Link href="/people/new" className="text-accent-text">
              Add a person
            </Link>
          </p>
        ) : (
          <ul className="-mt-1 flex flex-wrap gap-x-2" aria-label="People in this entry">
            {people.map((p) => (
              <li key={p.id}>
                <Chip
                  selected={personIds.includes(p.id)}
                  onClick={() => setPersonIds((ids) => (ids.includes(p.id) ? ids.filter((i) => i !== p.id) : [...ids, p.id]))}
                >
                  {p.name}
                </Chip>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex gap-3">
        <Button type="submit" disabled={!hasContent || saving} className="min-w-[8rem]">
          {submitLabel}
        </Button>
        {entry && (
          <Button type="button" variant="quiet" onClick={onDone}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
