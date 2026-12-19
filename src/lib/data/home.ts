import { db } from "../db/client";
import { computeCatchUps, type CatchUp } from "../catchUp";
import { listPeople } from "./people";

/** When each person last had a note, newest note wins. */
async function lastTalkedMap(): Promise<Map<string, number>> {
  const last = new Map<string, number>();
  await db()
    .notes.orderBy("createdAt")
    .reverse()
    .each((note) => {
      if (!last.has(note.personId)) last.set(note.personId, note.createdAt);
    });
  return last;
}

export async function listCatchUps(): Promise<CatchUp[]> {
  const [people, last] = await Promise.all([listPeople(), lastTalkedMap()]);
  return computeCatchUps(people, last);
}

export async function countEverything(): Promise<number> {
  const d = db();
  const counts = await Promise.all([
    d.people.count(),
    d.notes.count(),
    d.dailyLogs.count(),
    d.dreams.count(),
    d.reminders.count(),
    d.media.count(),
  ]);
  return counts.reduce((a, b) => a + b, 0);
}
