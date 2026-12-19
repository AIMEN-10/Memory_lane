import { db } from "../db/client";
import { newId } from "../db/ids";
import type { DailyLog, Mood } from "../db/schema";

export interface DailyLogInput {
  /** Local calendar day, "YYYY-MM-DD". There is one entry per day. */
  date: string;
  /** `null` clears the mood. */
  mood: Mood | null;
  text: string;
  personIds: string[];
}

export async function getLogByDate(date: string): Promise<DailyLog | undefined> {
  return db().dailyLogs.where("date").equals(date).first();
}

/** Creates the day's entry, or replaces it if one already exists. */
export async function saveDailyLog(input: DailyLogInput): Promise<void> {
  const d = db();
  const now = Date.now();
  await d.transaction("rw", d.dailyLogs, async () => {
    const existing = await d.dailyLogs.where("date").equals(input.date).first();
    const text = input.text.trim();
    const personIds = [...new Set(input.personIds)];

    if (existing) {
      await d.dailyLogs.update(existing.id, {
        text,
        personIds,
        // Dexie removes the property when it is updated to `undefined`.
        mood: input.mood ?? undefined,
        updatedAt: now,
      });
      return;
    }

    const log: DailyLog = {
      id: newId(),
      date: input.date,
      text,
      personIds,
      createdAt: now,
      updatedAt: now,
    };
    if (input.mood !== null) log.mood = input.mood;
    await d.dailyLogs.add(log);
  });
}

export async function deleteDailyLog(id: string): Promise<void> {
  await db().dailyLogs.delete(id);
}

/** Entries in one month, newest day first. `monthIndex` is 0-11. */
export async function listLogsInMonth(year: number, monthIndex: number): Promise<DailyLog[]> {
  const mm = String(monthIndex + 1).padStart(2, "0");
  // "YYYY-MM-32" sorts after every real day of the month.
  const logs = await db()
    .dailyLogs.where("date")
    .between(`${year}-${mm}-01`, `${year}-${mm}-32`, true, false)
    .toArray();
  return logs.sort((a, b) => b.date.localeCompare(a.date));
}

/** Entries that tag this person, newest day first. */
export async function listLogsForPerson(personId: string): Promise<DailyLog[]> {
  const logs = await db().dailyLogs.where("personIds").equals(personId).toArray();
  return logs.sort((a, b) => b.date.localeCompare(a.date));
}
