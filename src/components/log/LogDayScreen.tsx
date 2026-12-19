"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { deleteDailyLog, saveDailyLog, useLogForDate, usePeople } from "@/lib/data";
import type { DailyLog, Mood } from "@/lib/db/schema";
import { formatLongDate, isDateKey, todayKey } from "@/lib/time";
import { BackLink } from "@/components/ui/BackLink";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Field, TextArea } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/PageHeader";
import { Screen } from "@/components/ui/Screen";
import { ScreenSkeleton } from "@/components/ui/Skeleton";
import { InlineConfirm } from "@/components/people/InlineParts";
import { MoodPicker } from "./MoodPicker";
import Link from "next/link";

/** The date comes from ?date=, defaulting to today. Future days are not allowed. */
function useDateParam(): string {
  const raw = useSearchParams().get("date");
  const today = todayKey();
  return isDateKey(raw) && raw <= today ? raw : today;
}

export function LogDayScreen() {
  const date = useDateParam();
  const log = useLogForDate(date);
  const people = usePeople();

  if (log === undefined || people === undefined) return <ScreenSkeleton />;

  return <LogForm key={date} date={date} log={log} people={people} />;
}

function LogForm({
  date,
  log,
  people,
}: {
  date: string;
  log: DailyLog | null;
  people: Array<{ id: string; name: string }>;
}) {
  const router = useRouter();
  const [mood, setMood] = useState<Mood | null>(log?.mood ?? null);
  const [text, setText] = useState(log?.text ?? "");
  const [personIds, setPersonIds] = useState<string[]>(log?.personIds ?? []);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => () => clearTimeout(timer.current), []);

  const isToday = date === todayKey();
  const hasContent = mood !== null || text.trim() !== "" || personIds.length > 0;

  const touched = () => {
    setSaved(false);
  };

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasContent || saving) return;
    setSaving(true);
    await saveDailyLog({ date, mood, text, personIds });
    setSaving(false);
    setSaved(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setSaved(false), 2500);
  };

  return (
    <Screen>
      <div className="mb-4">
        <BackLink href="/log">Log</BackLink>
      </div>
      <PageHeader title={isToday ? "Today" : formatLongDate(date)} subtitle={isToday ? formatLongDate(date) : undefined} />

      <form onSubmit={onSave} className="space-y-8">
        <div className="space-y-2">
          <p className="text-callout font-medium">
            How are you feeling?
          </p>
          <MoodPicker
            value={mood}
            onChange={(m) => {
              setMood(m);
              touched();
            }}
          />
        </div>

        <Field label="Write about the day" htmlFor="log-text">
          <TextArea
            id="log-text"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              touched();
            }}
            placeholder="Whatever you want to remember about today"
            className="min-h-[14rem] text-body"
          />
        </Field>

        <div className="space-y-1">
          <p className="text-callout font-medium">People in this day</p>
          {people.length === 0 ? (
            <p className="py-2 text-callout text-muted">
              Add people to tag them here.{" "}
              <Link href="/people/new" className="text-accent-text">
                Add a person
              </Link>
            </p>
          ) : (
            <ul className="-mt-1 flex flex-wrap gap-x-2" aria-label="People in this day">
              {people.map((p) => (
                <li key={p.id}>
                  <Chip
                    selected={personIds.includes(p.id)}
                    onClick={() => {
                      setPersonIds((ids) => (ids.includes(p.id) ? ids.filter((i) => i !== p.id) : [...ids, p.id]));
                      touched();
                    }}
                  >
                    {p.name}
                  </Chip>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex items-center gap-3">
          <Button type="submit" disabled={!hasContent || saving} className="min-w-[7rem]">
            Save
          </Button>
          <p role="status" className="text-callout text-muted">
            {saved ? "Saved" : ""}
          </p>
        </div>
      </form>

      {log && (
        <div className="mt-10">
          {confirmingDelete ? (
            <InlineConfirm
              message="Delete this day's entry?"
              onConfirm={async () => {
                await deleteDailyLog(log.id);
                router.replace("/log");
              }}
              onCancel={() => setConfirmingDelete(false)}
            />
          ) : (
            <Button variant="quiet" className="w-full" onClick={() => setConfirmingDelete(true)}>
              Delete entry
            </Button>
          )}
        </div>
      )}
    </Screen>
  );
}
