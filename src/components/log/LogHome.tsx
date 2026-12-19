"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useLogsInMonth } from "@/lib/data";
import { formatShortDate, formatTimeOfDay } from "@/lib/time";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { MonthCalendar } from "./MonthCalendar";
import { MoodIcon, moodLabel } from "./MoodIcon";
import { logDayHref } from "./links";

export function LogHome() {
  // The current month is only known on the device, so it is set after mount.
  const [view, setView] = useState<{ year: number; monthIndex: number } | null>(null);
  useEffect(() => {
    const now = new Date();
    setView({ year: now.getFullYear(), monthIndex: now.getMonth() });
  }, []);

  const logs = useLogsInMonth(view?.year ?? 0, view?.monthIndex ?? 0);
  const entryDates = useMemo(() => new Set(logs?.map((l) => l.date)), [logs]);

  if (!view) {
    return (
      <div role="status" aria-label="Loading">
        <Skeleton className="h-[22rem] w-full" />
      </div>
    );
  }

  return (
    <div className="pb-24">
      <MonthCalendar
        year={view.year}
        monthIndex={view.monthIndex}
        entryDates={entryDates}
        onChangeMonth={(year, monthIndex) => setView({ year, monthIndex })}
      />

      <div className="mt-8">
        {logs === undefined ? (
          <Skeleton className="h-16 w-full" />
        ) : logs.length === 0 ? (
          <EmptyState>Nothing written this month.</EmptyState>
        ) : (
          <ul className="divide-y divide-line">
            {logs.map((log) => (
              <li key={log.id}>
                <Link
                  href={logDayHref(log.date)}
                  className="flex min-h-[4.5rem] items-start gap-4 py-3 transition-colors duration-quick ease-soft hover:bg-sunken active:bg-sunken"
                >
                  <span className="w-24 shrink-0">
                    <span className="block text-callout text-muted">{formatShortDate(log.date)}</span>
                    <span className="block text-caption text-faint">{formatTimeOfDay(log.createdAt)}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    {log.text ? (
                      <span className="line-clamp-2 whitespace-pre-wrap break-words">{log.text}</span>
                    ) : (
                      <span className="text-muted">{log.mood ? moodLabel(log.mood) : "Tagged people"}</span>
                    )}
                  </span>
                  {log.mood && (
                    <>
                      <MoodIcon mood={log.mood} className="mt-0.5 h-6 w-6 shrink-0 text-muted" />
                      <span className="sr-only">Mood: {moodLabel(log.mood)}</span>
                    </>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
