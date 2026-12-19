import type { Reminder } from "./db/schema";
import { formatDay, formatRelativeDay, fromDateInputValue } from "./time";

export const DEFAULT_REMINDER_HOUR = 9;

const startOfDay = (ts: number): number => {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

export interface ReminderGroups {
  overdue: Reminder[];
  today: Reminder[];
  upcoming: Reminder[];
  done: Reminder[];
}

/** Open reminders are grouped by calendar day, so "today" never turns overdue at 9:01. */
export function groupReminders(reminders: readonly Reminder[], now = Date.now()): ReminderGroups {
  const today = startOfDay(now);
  const tomorrow = today + 24 * 60 * 60 * 1000;
  const groups: ReminderGroups = { overdue: [], today: [], upcoming: [], done: [] };

  for (const r of reminders) {
    if (r.done) groups.done.push(r);
    else if (r.dueAt < today) groups.overdue.push(r);
    else if (r.dueAt < tomorrow) groups.today.push(r);
    else groups.upcoming.push(r);
  }

  const byDue = (a: Reminder, b: Reminder) => a.dueAt - b.dueAt;
  groups.overdue.sort(byDue);
  groups.today.sort(byDue);
  groups.upcoming.sort(byDue);
  groups.done.sort((a, b) => b.updatedAt - a.updatedAt);
  return groups;
}

/** Reminders that came due today and have not produced a notification yet. */
export function dueForNotification(reminders: readonly Reminder[], now = Date.now()): Reminder[] {
  const today = startOfDay(now);
  return reminders.filter((r) => !r.done && !r.notifiedAt && r.dueAt <= now && r.dueAt >= today);
}

/** Date ("YYYY-MM-DD") plus optional time ("HH:MM") to a due timestamp. */
export function combineDateTime(date: string, time: string): { dueAt: number; hasTime: boolean } | null {
  const day = fromDateInputValue(date);
  if (day === undefined) return null;
  const match = /^(\d{2}):(\d{2})$/.exec(time);
  const d = new Date(day);
  if (match) {
    d.setHours(Number(match[1]), Number(match[2]), 0, 0);
    return { dueAt: d.getTime(), hasTime: true };
  }
  d.setHours(DEFAULT_REMINDER_HOUR, 0, 0, 0);
  return { dueAt: d.getTime(), hasTime: false };
}

const timeFormat = () => new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" });

/** "Today, 3:00 pm", "Tomorrow", "Overdue, 2 days ago", "12 Dec". */
export function formatDue(r: Pick<Reminder, "dueAt" | "hasTime" | "done">, now = Date.now()): string {
  const days = Math.round((startOfDay(r.dueAt) - startOfDay(now)) / 86400000);
  const time = r.hasTime ? `, ${timeFormat().format(r.dueAt)}` : "";
  if (!r.done && days < 0) return `Overdue, ${formatRelativeDay(r.dueAt).toLowerCase()}`;
  if (days === 0) return `Today${time}`;
  if (days === 1) return `Tomorrow${time}`;
  return `${formatDay(r.dueAt, now)}${time}`;
}
