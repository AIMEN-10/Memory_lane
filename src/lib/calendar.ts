import { toDateInputValue } from "./time";

/** First day of the week for the device's locale: 0 = Sunday ... 6 = Saturday. */
export function firstWeekday(): number {
  try {
    const locale = new Intl.Locale(navigator.language) as Intl.Locale & {
      getWeekInfo?: () => { firstDay: number };
      weekInfo?: { firstDay: number };
    };
    const info = locale.getWeekInfo?.() ?? locale.weekInfo;
    if (info) return info.firstDay % 7; // Intl uses 1 = Monday ... 7 = Sunday
  } catch {
    /* fall through to the default */
  }
  return 1; // Monday
}

export function weekdayLabels(firstDay: number): string[] {
  const fmt = new Intl.DateTimeFormat(undefined, { weekday: "narrow" });
  // 1 January 2023 was a Sunday.
  return Array.from({ length: 7 }, (_, i) => fmt.format(new Date(2023, 0, 1 + ((firstDay + i) % 7))));
}

export interface CalendarCell {
  key: string; // "YYYY-MM-DD"
  day: number;
}

/** Cells for one month, with `null` padding so day 1 lands in the right column. */
export function monthGrid(year: number, monthIndex: number, firstDay: number): Array<CalendarCell | null> {
  const lead = (new Date(year, monthIndex, 1).getDay() - firstDay + 7) % 7;
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const cells: Array<CalendarCell | null> = Array.from({ length: lead }, () => null);
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push({ key: toDateInputValue(new Date(year, monthIndex, day).getTime()), day });
  }
  return cells;
}

export function monthLabel(year: number, monthIndex: number): string {
  return new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric" }).format(
    new Date(year, monthIndex, 1),
  );
}

export function shiftMonth(year: number, monthIndex: number, delta: number): { year: number; monthIndex: number } {
  const d = new Date(year, monthIndex + delta, 1);
  return { year: d.getFullYear(), monthIndex: d.getMonth() };
}
