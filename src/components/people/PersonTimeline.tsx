"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { deleteNote, updateNoteText, useLogsForPerson, useNotes } from "@/lib/data";
import type { DailyLog, Note } from "@/lib/db/schema";
import { dayMiddle, formatDay, formatDayTime, formatTimeOfDay } from "@/lib/time";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconButton } from "@/components/ui/IconButton";
import { EditIcon, TrashIcon } from "@/components/ui/icons";
import { Skeleton } from "@/components/ui/Skeleton";
import { MoodIcon, moodLabel } from "@/components/log/MoodIcon";
import { logDayHref } from "@/components/log/links";
import { InlineEditor } from "./InlineParts";

type Entry =
  | { kind: "note"; at: number; note: Note }
  | { kind: "log"; at: number; log: DailyLog };

/** Notes plus any daily entries that tag this person, newest first. */
export function PersonTimeline({ personId }: { personId: string }) {
  const notes = useNotes(personId);
  const logs = useLogsForPerson(personId);

  const entries = useMemo<Entry[]>(() => {
    const merged: Entry[] = [
      ...(notes ?? []).map((note): Entry => ({ kind: "note", at: note.createdAt, note })),
      ...(logs ?? []).map((log): Entry => ({ kind: "log", at: dayMiddle(log.date), log })),
    ];
    const created = (e: Entry) => (e.kind === "note" ? e.note.createdAt : e.log.createdAt);
    // Newest first; entries from the same day keep the order they were written in.
    return merged.sort((a, b) => b.at - a.at || created(b) - created(a));
  }, [notes, logs]);

  if (notes === undefined || logs === undefined) return <Skeleton className="mt-2 h-14 w-full" />;
  if (entries.length === 0) return <EmptyState>Notes and daily entries will collect here.</EmptyState>;

  return (
    <ul className="divide-y divide-line">
      {entries.map((entry) =>
        entry.kind === "note" ? (
          <NoteItem key={entry.note.id} note={entry.note} />
        ) : (
          <LogItem key={entry.log.id} log={entry.log} />
        ),
      )}
    </ul>
  );
}

function LogItem({ log }: { log: DailyLog }) {
  return (
    <li>
      <Link
        href={logDayHref(log.date)}
        className="block py-3 transition-colors duration-quick ease-soft hover:bg-sunken active:bg-sunken"
      >
        <span className="mb-1 flex items-center gap-2 text-caption text-faint">
          Daily log &middot; {formatDay(dayMiddle(log.date))}, {formatTimeOfDay(log.createdAt)}
          {log.mood && (
            <>
              <MoodIcon mood={log.mood} className="h-4 w-4" />
              <span className="sr-only">Mood: {moodLabel(log.mood)}</span>
            </>
          )}
        </span>
        {log.text ? (
          <span className="line-clamp-3 whitespace-pre-wrap break-words">{log.text}</span>
        ) : (
          <span className="text-muted">Tagged in this day.</span>
        )}
      </Link>
    </li>
  );
}

function NoteItem({ note }: { note: Note }) {
  const [mode, setMode] = useState<"view" | "edit">("view");

  return (
    <li className="py-3">
      {mode === "edit" ? (
        <InlineEditor
          initial={note.text}
          label="Edit note"
          onSave={async (text) => {
            await updateNoteText(note.id, text);
            setMode("view");
          }}
          onCancel={() => setMode("view")}
        />
      ) : (
        <>
          <p className="whitespace-pre-wrap break-words">{note.text}</p>
          <div className="flex items-center justify-between">
            <span className="text-caption text-faint">{formatDayTime(note.createdAt)}</span>
            <div className="-mr-2 flex">
              <IconButton label="Edit note" onClick={() => setMode("edit")}>
                <EditIcon />
              </IconButton>
              <IconButton label="Delete note" onClick={() => deleteNote(note.id)}>
                <TrashIcon />
              </IconButton>
            </div>
          </div>
        </>
      )}
    </li>
  );
}
