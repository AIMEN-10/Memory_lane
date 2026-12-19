"use client";

import type { Mood } from "@/lib/db/schema";
import { cn } from "@/lib/cn";
import { MOODS, MoodIcon } from "./MoodIcon";

interface MoodPickerProps {
  value: Mood | null;
  onChange: (mood: Mood | null) => void;
}

/** Five soft faces. Tap the chosen one again to clear it. */
export function MoodPicker({ value, onChange }: MoodPickerProps) {
  return (
    <div role="group" aria-label="Mood" className="grid grid-cols-5 gap-2">
      {MOODS.map(({ value: mood, label }) => {
        const selected = value === mood;
        return (
          <button
            key={mood}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(selected ? null : mood)}
            className={cn(
              "flex min-h-[4.25rem] flex-col items-center justify-center gap-1 rounded-control border border-hairline",
              "transition-colors duration-quick ease-soft",
              selected
                ? "border-transparent bg-accent-soft text-accent-text"
                : "border-line text-muted hover:bg-sunken active:bg-sunken",
            )}
          >
            <MoodIcon mood={mood} className="h-7 w-7" />
            <span className="text-caption">{label}</span>
          </button>
        );
      })}
    </div>
  );
}
