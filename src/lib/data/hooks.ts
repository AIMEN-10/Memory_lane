"use client";

import { useLiveQuery } from "dexie-react-hooks";
import type { DailyLog, Dream, KeyPoint, MediaItem, Note, Person, Reminder } from "../db/schema";
import type { CatchUp } from "../catchUp";
import { getPerson, listPeople } from "./people";
import { listKeyPoints } from "./keyPoints";
import { listNotes } from "./notes";
import { getReminder, listOpenReminders, listReminders } from "./reminders";
import { getDream, listDreams } from "./dreams";
import { listMedia, listMediaForDate, listMediaForPerson } from "./media";
import { countEverything, listCatchUps } from "./home";
import { searchAll, type SearchHit } from "./search";
import { listLogsForDate, listLogsForPerson, listLogsInMonth } from "./dailyLogs";
import { loadDashboard, type DashboardData } from "./dashboard";

/*
  Every hook returns `undefined` while loading, then the data. Screens render a
  skeleton for `undefined`, so there is no flash of "empty" before data arrives.
  Results update on their own whenever the underlying tables change.
*/

export function usePeople(): Person[] | undefined {
  return useLiveQuery(() => listPeople(), []);
}

/** `null` means "no such person"; `undefined` means "still loading". */
export function usePerson(id: string | null): Person | null | undefined {
  return useLiveQuery(async () => (id ? ((await getPerson(id)) ?? null) : null), [id]);
}

export function useKeyPoints(personId: string | null): KeyPoint[] | undefined {
  return useLiveQuery(async () => (personId ? listKeyPoints(personId) : []), [personId]);
}

export function useNotes(personId: string | null): Note[] | undefined {
  return useLiveQuery(async () => (personId ? listNotes(personId) : []), [personId]);
}

export function useOpenReminders(personId: string | null): Reminder[] | undefined {
  return useLiveQuery(async () => (personId ? listOpenReminders(personId) : []), [personId]);
}

/** Every entry for one day, newest first; `undefined` while loading. */
export function useLogsForDate(date: string): DailyLog[] | undefined {
  return useLiveQuery(() => listLogsForDate(date), [date]);
}

export function useDashboard(): DashboardData | undefined {
  return useLiveQuery(() => loadDashboard(), []);
}

export function useLogsInMonth(year: number, monthIndex: number): DailyLog[] | undefined {
  return useLiveQuery(() => listLogsInMonth(year, monthIndex), [year, monthIndex]);
}

export function useLogsForPerson(personId: string | null): DailyLog[] | undefined {
  return useLiveQuery(async () => (personId ? listLogsForPerson(personId) : []), [personId]);
}

export function useReminders(): Reminder[] | undefined {
  return useLiveQuery(() => listReminders(), []);
}

export function useReminder(id: string | null): Reminder | null | undefined {
  return useLiveQuery(async () => (id ? ((await getReminder(id)) ?? null) : null), [id]);
}

export function useDreams(): Dream[] | undefined {
  return useLiveQuery(() => listDreams(), []);
}

export function useDream(id: string | null): Dream | null | undefined {
  return useLiveQuery(async () => (id ? ((await getDream(id)) ?? null) : null), [id]);
}

export function useAllMedia(): MediaItem[] | undefined {
  return useLiveQuery(() => listMedia(), []);
}

export function useMediaForPerson(personId: string | null): MediaItem[] | undefined {
  return useLiveQuery(async () => (personId ? listMediaForPerson(personId) : []), [personId]);
}

export function useMediaForDate(date: string): MediaItem[] | undefined {
  return useLiveQuery(() => listMediaForDate(date), [date]);
}

export function useCatchUps(): CatchUp[] | undefined {
  return useLiveQuery(() => listCatchUps(), []);
}

/** Total number of records, to decide whether a backup nudge makes sense. */
export function useRecordCount(): number | undefined {
  return useLiveQuery(() => countEverything(), []);
}

/** Live results for a search box; `undefined` only before the first answer. */
export function useSearch(query: string): SearchHit[] | undefined {
  return useLiveQuery(() => searchAll(query), [query]);
}
