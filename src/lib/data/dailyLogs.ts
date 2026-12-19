import { db } from "../db/client";
import { newId } from "../db/ids";
import type { DailyLog, Mood } from "../db/schema";
import { notify } from "../feedback";
import { deleteWithUndo } from "./undo";

export interface DailyLogInput {
  /** Local calendar day, "YYYY-MM-DD". A day can have any number of entries. */
  date: string;
  /** `null` means no mood. */
  mood: Mood | null;
  text: string;
  personIds: string[];
}

export type DailyLogEdit = Omit<DailyLogInput, "date">;

export async function addDailyLog(input: DailyLogInput): Promise<string> {
  const now = Date.now();
  const log: DailyLog = {
    id: newId(),
    date: input.date,
    text: input.text.trim(),
    personIds: [...new Set(input.personIds)],
    createdAt: now,
    updatedAt: now,
  };
  if (input.mood !== null) log.mood = input.mood;
  await db().dailyLogs.add(log);
  notify("Entry added");
  return log.id;
}

export async function updateDailyLog(id: string, edit: DailyLogEdit): Promise<void> {
  await db().dailyLogs.update(id, {
    text: edit.text.trim(),
    personIds: [...new Set(edit.personIds)],
    // Dexie removes the property when it is updated to `undefined`.
    mood: edit.mood ?? undefined,
    updatedAt: Date.now(),
  });
  notify("Entry updated");
}

export async function deleteDailyLog(id: string): Promise<void> {
  await deleteWithUndo(db().dailyLogs, id, "Entry deleted");
}

const newestFirst = (a: DailyLog, b: DailyLog) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt;

/** All entries for one day, newest first. */
export async function listLogsForDate(date: string): Promise<DailyLog[]> {
  const logs = await db().dailyLogs.where("date").equals(date).toArray();
  return logs.sort(newestFirst);
}

/** Entries in one month, newest first. `monthIndex` is 0-11. */
export async function listLogsInMonth(year: number, monthIndex: number): Promise<DailyLog[]> {
  const mm = String(monthIndex + 1).padStart(2, "0");
  // "YYYY-MM-32" sorts after every real day of the month.
  const logs = await db()
    .dailyLogs.where("date")
    .between(`${year}-${mm}-01`, `${year}-${mm}-32`, true, false)
    .toArray();
  return logs.sort(newestFirst);
}

/** Entries that tag this person, newest first. */
export async function listLogsForPerson(personId: string): Promise<DailyLog[]> {
  const logs = await db().dailyLogs.where("personIds").equals(personId).toArray();
  return logs.sort(newestFirst);
}
