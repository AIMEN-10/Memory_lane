"use client";

import { deleteMedia, usePeople } from "@/lib/data";
import type { MediaItem } from "@/lib/db/schema";
import { formatDuration } from "@/lib/audio";
import { formatDay, formatTimeOfDay } from "@/lib/time";
import { useObjectUrl } from "@/lib/useObjectUrl";
import { IconButton } from "@/components/ui/IconButton";
import { TrashIcon } from "@/components/ui/icons";

/** Saved sound recordings with a player each. Deleting offers Undo. */
export function AudioList({ items, showPerson = true }: { items: MediaItem[]; showPerson?: boolean }) {
  const people = usePeople();
  const names = new Map(people?.map((p) => [p.id, p.name]));

  return (
    <ul className="divide-y divide-line">
      {items.map((item) => (
        <AudioRow key={item.id} item={item} personName={showPerson && item.personId ? names.get(item.personId) : undefined} />
      ))}
    </ul>
  );
}

function AudioRow({ item, personName }: { item: MediaItem; personName?: string }) {
  const url = useObjectUrl(item.blob);
  const label = item.title || `Recording at ${formatTimeOfDay(item.createdAt)}`;
  const meta = [
    formatDay(item.createdAt),
    item.durationMs !== undefined ? formatDuration(item.durationMs) : null,
    personName ?? null,
  ]
    .filter(Boolean)
    .join(" \u00b7 ");

  return (
    <li className="py-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="break-words font-medium">{label}</p>
          <p className="text-caption text-faint">{meta}</p>
        </div>
        <IconButton label={`Delete ${label}`} className="-mr-2 shrink-0" onClick={() => deleteMedia(item.id)}>
          <TrashIcon />
        </IconButton>
      </div>
      {url && <audio controls preload="metadata" src={url} aria-label={label} className="mt-2 w-full" />}
    </li>
  );
}
