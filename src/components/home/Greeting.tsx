"use client";

import { useEffect, useState, type ReactNode } from "react";
import { TodayDate } from "@/components/shell/TodayDate";

function greetingFor(hour: number): string {
  if (hour < 5) return "Still up?";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

/** Home's header: the date, then a time-of-day greeting in large type. */
export function Greeting({ action }: { action?: ReactNode }) {
  const [text, setText] = useState("Hello");
  useEffect(() => setText(greetingFor(new Date().getHours())), []);

  return (
    <header className="mb-6 flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="min-h-[1.4rem] text-callout text-muted">
          <TodayDate />
        </p>
        <h1 className="bg-gradient-to-r from-ink via-accent-text to-warm bg-clip-text font-display text-[2.5rem] font-semibold leading-[1.1] tracking-tight text-transparent">
          {text}
        </h1>
      </div>
      {action ? <div className="shrink-0 pt-1">{action}</div> : null}
    </header>
  );
}
