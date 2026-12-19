"use client";

import { useEffect, useRef, useState } from "react";
import { deleteMedia } from "@/lib/data";
import type { MediaItem } from "@/lib/db/schema";
import { filterCss } from "@/lib/filters";
import { useObjectUrl } from "@/lib/useObjectUrl";
import { PlayIcon } from "@/components/ui/icons";
import { InlineConfirm } from "@/components/people/InlineParts";
import { Button } from "@/components/ui/Button";
import { formatLongDate } from "@/lib/time";

/** Thumbnails for saved photos and clips. Tap one to view it larger. */
export function MediaGrid({ items }: { items: MediaItem[] }) {
  const [open, setOpen] = useState<MediaItem | null>(null);

  return (
    <>
      <ul className="grid grid-cols-3 gap-2 md:grid-cols-4">
        {items.map((item) => (
          <li key={item.id}>
            <Thumb item={item} onOpen={() => setOpen(item)} />
          </li>
        ))}
      </ul>
      {open && <MediaViewer item={open} onClose={() => setOpen(null)} />}
    </>
  );
}

function Thumb({ item, onOpen }: { item: MediaItem; onOpen: () => void }) {
  const url = useObjectUrl(item.blob);
  const style = { filter: filterCss(item.filter) };

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Open ${item.type === "video" ? "clip" : "photo"} from ${formatLongDate(item.date)}`}
      className="relative block aspect-square w-full overflow-hidden rounded-control bg-sunken"
    >
      {url &&
        (item.type === "image" ? (
          // eslint-disable-next-line @next/next/no-img-element -- local blob URL
          <img src={url} alt="" className="h-full w-full object-cover" style={style} />
        ) : (
          <video src={`${url}#t=0.1`} muted playsInline preload="metadata" className="h-full w-full object-cover" style={style} />
        ))}
      {item.type === "video" && (
        <span className="absolute bottom-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/50 text-white">
          <PlayIcon className="h-3.5 w-3.5" />
        </span>
      )}
    </button>
  );
}

function MediaViewer({ item, onClose }: { item: MediaItem; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const url = useObjectUrl(item.blob);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const style = { filter: filterCss(item.filter) };

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-label="Photo or clip"
      className="m-auto w-[min(92vw,42rem)] rounded-card border border-line bg-surface p-4 text-ink backdrop:bg-black/60"
    >
      <p className="mb-3 text-callout text-muted">{formatLongDate(item.date)}</p>
      <div className="overflow-hidden rounded-control bg-sunken">
        {url &&
          (item.type === "image" ? (
            // eslint-disable-next-line @next/next/no-img-element -- local blob URL
            <img src={url} alt="" className="mx-auto max-h-[65dvh] w-auto max-w-full object-contain" style={style} />
          ) : (
            <video src={url} controls playsInline className="mx-auto max-h-[65dvh] w-full" style={style} />
          ))}
      </div>
      {confirming ? (
        <InlineConfirm
          message="Delete this from your library?"
          onConfirm={async () => {
            await deleteMedia(item.id);
            ref.current?.close();
          }}
          onCancel={() => setConfirming(false)}
        />
      ) : (
        <div className="mt-4 flex gap-2">
          <Button className="flex-1" onClick={() => ref.current?.close()}>
            Close
          </Button>
          <Button variant="quiet" onClick={() => setConfirming(true)}>
            Delete
          </Button>
        </div>
      )}
    </dialog>
  );
}
