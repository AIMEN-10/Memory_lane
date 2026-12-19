import type { Person } from "./db/schema";

export type CatchUpReason = "planned" | "quiet";

export interface CatchUp {
  person: Person;
  reason: CatchUpReason;
  /** Planned date, or the time of the last note. */
  at: number;
}

const startOfDay = (ts: number): number => {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

/**
 * Who to reach out to: people whose planned catch-up is today or overdue come
 * first, then people you have noted before but not spoken to in a while
 * (unless a future catch-up is already planned).
 */
export function computeCatchUps(
  people: readonly Person[],
  lastTalked: ReadonlyMap<string, number>,
  now = Date.now(),
  quietDays = 30,
  limit = 5,
): CatchUp[] {
  const endOfToday = startOfDay(now) + 24 * 60 * 60 * 1000;
  const quietBefore = now - quietDays * 24 * 60 * 60 * 1000;

  const planned: CatchUp[] = [];
  const quiet: CatchUp[] = [];

  for (const person of people) {
    if (person.nextCatchUpAt !== undefined) {
      if (person.nextCatchUpAt < endOfToday) planned.push({ person, reason: "planned", at: person.nextCatchUpAt });
      continue; // a plan exists, so no "quiet" nudge either way
    }
    const last = lastTalked.get(person.id);
    if (last !== undefined && last < quietBefore) quiet.push({ person, reason: "quiet", at: last });
  }

  planned.sort((a, b) => a.at - b.at);
  quiet.sort((a, b) => a.at - b.at);
  return [...planned, ...quiet].slice(0, limit);
}
