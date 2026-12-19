"use client";

import Link from "next/link";
import { useMemo } from "react";
import { firstWeekday, monthGrid, monthLabel, shiftMonth, weekdayLabels } from "@/lib/calendar";
import { formatLongDate, todayKey } from "@/lib/time";
import { cn } from "@/lib/cn";
import { IconButton } from "@/components/ui/IconButton";
import { ChevronLeftIcon } from "@/components/ui/icons";
import { logDayHref } from "./links";

interface MonthCalendarProps {
  year: number;
  monthIndex: number;
  /** Days ("YYYY-MM-DD") that have an entry. */
  entryDates: ReadonlySet<string>;
  onChangeMonth: (year: number, monthIndex: number) => void;
}

export function MonthCalendar({ year, monthIndex, entryDates, onChangeMonth }: MonthCalendarProps) {
  const today = todayKey();
  const firstDay = useMemo(() => firstWeekday(), []);
  const labels = useMemo(() => weekdayLabels(firstDay), [firstDay]);
  const cells = useMemo(() => monthGrid(year, monthIndex, firstDay), [year, monthIndex, firstDay]);

  const isCurrentMonth = today.startsWith(`${year}-${String(monthIndex + 1).padStart(2, "0")}`);
  const prev = shiftMonth(year, monthIndex, -1);
  const next = shiftMonth(year, monthIndex, 1);

  return (
    <section aria-label="Calendar" className="rounded-card border border-hairline border-line bg-surface p-4 shadow-card">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="font-display text-headline font-semibold" aria-live="polite">
          {monthLabel(year, monthIndex)}
        </h2>
        <div className="-mr-2 flex">
          <IconButton label="Previous month" onClick={() => onChangeMonth(prev.year, prev.monthIndex)}>
            <ChevronLeftIcon />
          </IconButton>
          <IconButton
            label="Next month"
            disabled={isCurrentMonth}
            onClick={() => onChangeMonth(next.year, next.monthIndex)}
          >
            <ChevronLeftIcon className="rotate-180" />
          </IconButton>
        </div>
      </div>

      <div aria-hidden="true" className="grid grid-cols-7 text-center text-caption text-faint">
        {labels.map((label, i) => (
          <span key={i} className="py-1">
            {label}
          </span>
        ))}
      </div>

      <ul className="grid grid-cols-7">
        {cells.map((cell, i) => {
          if (!cell) return <li key={`pad-${i}`} aria-hidden="true" />;

          const hasEntry = entryDates.has(cell.key);
          const isToday = cell.key === today;
          const isFuture = cell.key > today;

          const face = (
            <>
              <span
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-full text-callout",
                  isToday && "bg-accent-gradient font-medium text-accent-ink shadow-glow",
                )}
              >
                {cell.day}
              </span>
              <span className={cn("h-1.5 w-1.5 rounded-full", hasEntry ? "bg-accent" : "bg-transparent")} />
            </>
          );

          return (
            <li key={cell.key} className="flex justify-center">
              {isFuture ? (
                <span className="flex min-h-[3rem] w-full flex-col items-center justify-center opacity-40">
                  {face}
                </span>
              ) : (
                <Link
                  href={logDayHref(cell.key)}
                  aria-label={`${formatLongDate(cell.key)}${hasEntry ? ", has an entry" : ""}`}
                  aria-current={isToday ? "date" : undefined}
                  className="flex min-h-[3rem] w-full flex-col items-center justify-center rounded-control hover:bg-sunken active:bg-sunken"
                >
                  {face}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
