const startOfDay = (ts: number): number => {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

const DAY = 24 * 60 * 60 * 1000;

/** "12 Dec" for this year, "12 Dec 2025" otherwise. */
export function formatDay(ts: number, now = Date.now()): string {
  const sameYear = new Date(ts).getFullYear() === new Date(now).getFullYear();
  return new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "short",
    ...(sameYear ? {} : { year: "numeric" }),
  }).format(ts);
}

export function formatDayTime(ts: number, now = Date.now()): string {
  const time = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(ts);
  return `${formatDay(ts, now)}, ${time}`;
}

/** Calendar-day based: "Today", "Yesterday", "3 days ago", "2 weeks ago", "5 months ago". */
export function formatRelativeDay(ts: number, now = Date.now()): string {
  const days = Math.round((startOfDay(now) - startOfDay(ts)) / DAY);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days === -1) return "Tomorrow";
  if (days < 0) return `In ${-days} days`;
  const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: "always" });
  if (days < 14) return rtf.format(-days, "day");
  if (days < 60) return rtf.format(-Math.round(days / 7), "week");
  if (days < 365) return rtf.format(-Math.round(days / 30), "month");
  return rtf.format(-Math.round(days / 365), "year");
}

/** Epoch ms at local midnight -> value for <input type="date">. */
export function toDateInputValue(ts: number | undefined): string {
  if (ts === undefined) return "";
  const d = new Date(ts);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

/** <input type="date"> value -> epoch ms at local midnight (or undefined). */
export function fromDateInputValue(value: string): number | undefined {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, m - 1, d).getTime();
}

/** Today as a local "YYYY-MM-DD" key. */
export function todayKey(now = Date.now()): string {
  return toDateInputValue(now);
}

export function isDateKey(value: string | null | undefined): value is string {
  if (!value) return false;
  const ts = fromDateInputValue(value);
  return ts !== undefined && toDateInputValue(ts) === value;
}

/** "Sunday, 13 December" (adds the year when it is not this year). */
export function formatLongDate(key: string, now = Date.now()): string {
  const ts = fromDateInputValue(key);
  if (ts === undefined) return key;
  const sameYear = new Date(ts).getFullYear() === new Date(now).getFullYear();
  return new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
    ...(sameYear ? {} : { year: "numeric" }),
  }).format(ts);
}

/** "Sun 13 Dec" for lists. */
export function formatShortDate(key: string): string {
  const ts = fromDateInputValue(key);
  if (ts === undefined) return key;
  return new Intl.DateTimeFormat(undefined, { weekday: "short", day: "numeric", month: "short" }).format(ts);
}

/** A point inside the day, so daily entries sort between notes of that day. */
export function dayMiddle(key: string): number {
  return (fromDateInputValue(key) ?? 0) + 12 * 60 * 60 * 1000;
}

/** "3:42 PM" */
export function formatTimeOfDay(ts: number): string {
  return new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(ts);
}
