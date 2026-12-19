"use client";

import type { ReactNode } from "react";
import { useDashboard, useLogsForDate } from "@/lib/data";
import { formatTimeOfDay, todayKey } from "@/lib/time";
import { ButtonLink } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { MoodIcon, moodLabel } from "@/components/log/MoodIcon";

/** The gradient card at the top of Home: the one bold surface in the app. */
function Hero({ children }: { children: ReactNode }) {
  const streak = useDashboard()?.streak ?? 0;
  return (
    <div className="hero relative animate-rise overflow-hidden rounded-[28px] p-6 text-white shadow-hero">
      {/* A winding lane with waypoints: the memory-lane motif. */}
      <svg aria-hidden="true" viewBox="0 0 200 160" fill="none" className="pointer-events-none absolute right-0 top-0 h-full w-[60%] text-white">
        <path d="M205 152C150 152 158 96 108 96S66 44 14 32" stroke="currentColor" strokeOpacity=".4" strokeWidth="2" strokeDasharray="1 8" strokeLinecap="round" />
        <circle cx="14" cy="32" r="7" fill="currentColor" fillOpacity=".85" />
        <circle cx="108" cy="96" r="5" fill="currentColor" fillOpacity=".55" />
        <circle cx="178" cy="134" r="4" fill="currentColor" fillOpacity=".35" />
      </svg>
      <span aria-hidden="true" className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-white/10" />
      <span aria-hidden="true" className="pointer-events-none absolute -bottom-20 right-8 h-40 w-40 rounded-full bg-white/[0.07]" />
      <div className="relative">
        {streak > 0 && (
          <span className="mb-3 inline-flex rounded-full bg-white/15 px-3 py-1 text-caption font-medium backdrop-blur-sm">
            {streak}-day streak
          </span>
        )}
        {children}
      </div>
    </div>
  );
}

/** The single prompt on Home: write today's first entry, or add another one. */
export function TodayLogCard() {
  const logs = useLogsForDate(todayKey());

  if (logs === undefined) return <Skeleton className="h-[10rem] w-full rounded-[28px]" />;

  if (logs.length === 0) {
    return (
      <Hero>
        <p className="font-display text-[1.75rem] font-semibold leading-tight">How was today?</p>
        <p className="mt-1 text-callout text-white/90">Take a minute to write it down.</p>
        <ButtonLink href="/log/day" variant="light" className="mt-5 w-full">
          Write today&rsquo;s log
        </ButtonLink>
      </Hero>
    );
  }

  const latest = logs[0];
  return (
    <Hero>
      <p className="flex items-center gap-2 font-display text-[1.75rem] font-semibold leading-tight">
        {logs.length === 1 ? "1 entry today" : `${logs.length} entries today`}
        {latest.mood && (
          <>
            <MoodIcon mood={latest.mood} className="h-7 w-7 text-white" />
            <span className="sr-only">Latest mood: {moodLabel(latest.mood)}</span>
          </>
        )}
      </p>
      <p className="mt-1 text-caption text-white/85">Latest at {formatTimeOfDay(latest.createdAt)}</p>
      {latest.text && <p className="mt-3 line-clamp-2 text-white/95">{latest.text}</p>}
      <ButtonLink href="/log/day" variant="light" className="mt-5 w-full">
        Add another entry
      </ButtonLink>
    </Hero>
  );
}
