"use client";

import { useLogForDate } from "@/lib/data";
import { todayKey } from "@/lib/time";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { MoodIcon, moodLabel } from "@/components/log/MoodIcon";

/** The single prompt on Home: write today's log, or open it if it is already written. */
export function TodayLogCard() {
  const log = useLogForDate(todayKey());

  if (log === undefined) return <Skeleton className="h-[8.5rem] w-full rounded-card" />;

  return (
    <Card>
      {log === null ? (
        <>
          <p className="mb-4 text-headline font-semibold">How was today?</p>
          <ButtonLink href="/log/day" className="w-full">
            Write today&rsquo;s log
          </ButtonLink>
        </>
      ) : (
        <>
          <p className="mb-1 flex items-center gap-2 text-headline font-semibold">
            Today is logged
            {log.mood && (
              <>
                <MoodIcon mood={log.mood} className="h-6 w-6 text-muted" />
                <span className="sr-only">Mood: {moodLabel(log.mood)}</span>
              </>
            )}
          </p>
          {log.text && <p className="mb-4 line-clamp-2 text-muted">{log.text}</p>}
          <ButtonLink href="/log/day" variant="quiet" className="mt-3 w-full">
            Open today&rsquo;s log
          </ButtonLink>
        </>
      )}
    </Card>
  );
}
