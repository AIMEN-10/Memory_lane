"use client";

import { useMediaForDate, useMediaForPerson } from "@/lib/data";
import { Section } from "@/components/ui/Section";
import { AudioList } from "@/components/recorder/AudioList";
import { MediaGrid } from "./MediaGrid";

/**
 * Photos, clips and recordings attached to one person or one day.
 * Renders nothing when there are none, so empty screens stay quiet.
 */
export function AttachedMedia({ personId, date }: { personId?: string; date?: string }) {
  const forPerson = useMediaForPerson(personId ?? null);
  const forDate = useMediaForDate(date ?? "");
  const items = personId ? forPerson : forDate;

  if (!items || items.length === 0) return null;
  const visual = items.filter((i) => i.type !== "audio");
  const audio = items.filter((i) => i.type === "audio");

  return (
    <Section title="Photos and recordings">
      {visual.length > 0 && (
        <div className="mt-3">
          <MediaGrid items={visual} />
        </div>
      )}
      {audio.length > 0 && (
        <div className="mt-3">
          <AudioList items={audio} showPerson={Boolean(date)} />
        </div>
      )}
    </Section>
  );
}
