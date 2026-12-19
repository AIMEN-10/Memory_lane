import { db } from "../db/client";
import type { Mood } from "../db/schema";
import { groupReminders } from "../reminderLogic";
import { formatDay, toDateInputValue } from "../time";

export interface WeekDay {
  date: string;
  /** Number of entries written that day. */
  count: number;
  /** Average mood of that day's entries, rounded. */
  mood: Mood | null;
}

export interface RecentItem {
  id: string;
  kind: "note" | "entry" | "dream" | "recording" | "media";
  title: string;
  snippet: string;
  at: number;
  href: string;
}

export interface DashboardData {
  people: number;
  entriesThisMonth: number;
  /** Consecutive days with at least one entry, counting back from today (or yesterday). */
  streak: number;
  week: WeekDay[];
  reminders: { open: number; overdue: number; dueToday: number };
  dreamsThisMonth: number;
  photosAndClips: number;
  recordings: number;
  recent: RecentItem[];
}

/** Local "YYYY-MM-DD" for `offset` days from today. */
function dayKey(offset: number, now: number): string {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + offset);
  return toDateInputValue(d.getTime());
}

const enc = encodeURIComponent;

export async function loadDashboard(now = Date.now()): Promise<DashboardData> {
  const d = db();
  const month = dayKey(0, now).slice(0, 7);

  const [people, logs, dreams, reminders, photos, clips, recordings, notes, media] = await Promise.all([
    d.people.toArray(),
    d.dailyLogs.toArray(),
    d.dreams.toArray(),
    d.reminders.toArray(),
    d.media.where("type").equals("image").count(),
    d.media.where("type").equals("video").count(),
    d.media.where("type").equals("audio").count(),
    d.notes.orderBy("createdAt").reverse().limit(3).toArray(),
    d.media.orderBy("createdAt").reverse().limit(3).toArray(),
  ]);

  // Entries per day, and the days that have at least one.
  const byDate = new Map<string, number[]>();
  for (const log of logs) {
    const moods = byDate.get(log.date) ?? [];
    if (log.mood) moods.push(log.mood);
    byDate.set(log.date, moods);
  }
  const countByDate = new Map<string, number>();
  for (const log of logs) countByDate.set(log.date, (countByDate.get(log.date) ?? 0) + 1);

  const week: WeekDay[] = [];
  for (let offset = -6; offset <= 0; offset++) {
    const date = dayKey(offset, now);
    const moods = byDate.get(date) ?? [];
    const avg = moods.length ? (Math.round(moods.reduce((a, b) => a + b, 0) / moods.length) as Mood) : null;
    week.push({ date, count: countByDate.get(date) ?? 0, mood: avg });
  }

  let streak = 0;
  let cursor = countByDate.has(dayKey(0, now)) ? 0 : countByDate.has(dayKey(-1, now)) ? -1 : null;
  while (cursor !== null && countByDate.has(dayKey(cursor, now))) {
    streak++;
    cursor--;
  }

  const groups = groupReminders(reminders, now);
  const names = new Map(people.map((p) => [p.id, p.name]));

  const recent: RecentItem[] = [
    ...notes.map((n): RecentItem => ({
      id: n.id,
      kind: "note",
      title: `Note about ${names.get(n.personId) ?? "someone"}`,
      snippet: n.text,
      at: n.createdAt,
      href: `/people/view?id=${enc(n.personId)}`,
    })),
    ...[...logs]
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 3)
      .map((l): RecentItem => ({
        id: l.id,
        kind: "entry",
        title: `Entry for ${formatDay(new Date(`${l.date}T12:00:00`).getTime(), now)}`,
        snippet: l.text,
        at: l.createdAt,
        href: `/log/day?date=${enc(l.date)}`,
      })),
    ...[...dreams]
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 3)
      .map((x): RecentItem => ({
        id: x.id,
        kind: "dream",
        title: "Dream",
        snippet: x.text,
        at: x.createdAt,
        href: `/dreams/edit?id=${enc(x.id)}`,
      })),
    ...media.map((m): RecentItem => ({
      id: m.id,
      kind: m.type === "audio" ? "recording" : "media",
      title: m.type === "audio" ? "Recording" : m.type === "video" ? "Clip" : "Photo",
      snippet: m.title ?? "",
      at: m.createdAt,
      href: m.type === "audio" ? "/recorder" : "/capture/library",
    })),
  ]
    .sort((a, b) => b.at - a.at)
    .slice(0, 5);

  return {
    people: people.length,
    entriesThisMonth: logs.filter((l) => l.date.startsWith(month)).length,
    streak,
    week,
    reminders: {
      open: groups.overdue.length + groups.today.length + groups.upcoming.length,
      overdue: groups.overdue.length,
      dueToday: groups.today.length,
    },
    dreamsThisMonth: dreams.filter((x) => x.date.startsWith(month)).length,
    photosAndClips: photos + clips,
    recordings,
    recent,
  };
}
