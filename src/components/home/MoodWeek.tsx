"use client";

import Link from "next/link";
import { useDashboard } from "@/lib/data";
import { formatLongDate, fromDateInputValue, todayKey } from "@/lib/time";
import { cn } from "@/lib/cn";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { MoodIcon, moodLabel } from "@/components/log/MoodIcon";
import { logDayHref } from "@/components/log/links";

const weekday = new Intl.DateTimeFormat(undefined, { weekday: "short" });

/** The last seven days at a glance: a mood face for each day you wrote. */
export function MoodWeek() {
  const data = useDashboard();
  if (!data) return <Skeleton className="h-[7.5rem] w-full rounded-card" />;
  const today = todayKey();

  return (
    <Card className="p-3">
      <ul className="grid grid-cols-7">
        {data.week.map((day) => {
          const ts = fromDateInputValue(day.date) ?? 0;
          const summary =
            day.count === 0
              ? "no entries"
              : `${day.count} ${day.count === 1 ? "entry" : "entries"}${day.mood ? `, mood ${moodLabel(day.mood)}` : ""}`;
          return (
            <li key={day.date}>
              <Link
                href={logDayHref(day.date)}
                aria-label={`${formatLongDate(day.date)}: ${summary}`}
                className={cn(
                  "flex min-h-[5.5rem] flex-col items-center justify-center gap-1.5 rounded-control transition-colors duration-quick ease-soft hover:bg-sunken active:bg-sunken",
                  day.date === today && "bg-accent-soft ring-1 ring-inset ring-accent/30",
                )}
              >
                <span className="text-caption text-muted">{weekday.format(ts).slice(0, 3)}</span>
                {day.mood ? (
                  <MoodIcon mood={day.mood} className="h-6 w-6 text-accent-text" />
                ) : day.count > 0 ? (
                  <span className="h-2.5 w-2.5 rounded-full bg-accent" />
                ) : (
                  <span className="h-2.5 w-2.5 rounded-full border border-line" />
                )}
                <span className="h-4 text-caption text-faint">{day.count > 1 ? `\u00d7${day.count}` : ""}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
