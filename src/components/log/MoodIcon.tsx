import type { SVGProps } from "react";
import type { Mood } from "@/lib/db/schema";

export const MOODS: ReadonlyArray<{ value: Mood; label: string }> = [
  { value: 1, label: "Rough" },
  { value: 2, label: "Low" },
  { value: 3, label: "Okay" },
  { value: 4, label: "Good" },
  { value: 5, label: "Great" },
];

const MOUTHS: Record<Mood, string> = {
  1: "M8.4 16.4c1-1.5 2.3-2.2 3.6-2.2s2.6.7 3.6 2.2",
  2: "M9 15.8c.9-.8 1.9-1.1 3-1.1s2.1.3 3 1.1",
  3: "M9 15.2h6",
  4: "M9 14.6c.9.8 1.9 1.2 3 1.2s2.1-.4 3-1.2",
  5: "M8.4 14c1 1.6 2.3 2.4 3.6 2.4s2.6-.8 3.6-2.4",
};

export function moodLabel(mood: Mood): string {
  return MOODS.find((m) => m.value === mood)?.label ?? "";
}

/** Soft line-drawn face. Decorative; pair it with a visible or sr-only label. */
export function MoodIcon({ mood, ...props }: { mood: Mood } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <circle cx="12" cy="12" r="8.75" />
      <circle cx="9.3" cy="10" r=".55" fill="currentColor" />
      <circle cx="14.7" cy="10" r=".55" fill="currentColor" />
      <path d={MOUTHS[mood]} />
    </svg>
  );
}
