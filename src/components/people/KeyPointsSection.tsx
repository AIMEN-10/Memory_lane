"use client";

import { useState } from "react";
import {
  MAX_PINNED,
  PinLimitError,
  addKeyPoint,
  deleteKeyPoint,
  setKeyPointPinned,
  updateKeyPointText,
  useKeyPoints,
} from "@/lib/data";
import type { KeyPoint } from "@/lib/db/schema";
import { formatDay } from "@/lib/time";
import { Button } from "@/components/ui/Button";
import { TextInput } from "@/components/ui/Field";
import { IconButton } from "@/components/ui/IconButton";
import { EditIcon, PinIcon, TrashIcon } from "@/components/ui/icons";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { InlineConfirm, InlineEditor } from "./InlineParts";

export function KeyPointsSection({ personId }: { personId: string }) {
  const points = useKeyPoints(personId);
  const [draft, setDraft] = useState("");
  const [pinError, setPinError] = useState<string | null>(null);

  const pinnedCount = points?.filter((p) => p.pinned).length ?? 0;

  return (
    <div>
      <form
        className="mb-2 flex gap-2"
        onSubmit={async (e) => {
          e.preventDefault();
          const text = draft.trim();
          if (!text) return;
          setDraft("");
          await addKeyPoint(personId, text);
        }}
      >
        <TextInput
          aria-label="New key point"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Something to remember"
          enterKeyHint="done"
        />
        <Button type="submit" disabled={draft.trim() === ""}>
          Add
        </Button>
      </form>

      {pinError ? (
        <p role="alert" className="mb-2 text-callout">
          {pinError}
        </p>
      ) : pinnedCount >= MAX_PINNED ? (
        <p className="mb-2 text-caption text-muted">You can pin up to {MAX_PINNED}.</p>
      ) : null}

      {points === undefined ? (
        <Skeleton className="mt-2 h-14 w-full" />
      ) : points.length === 0 ? (
        <EmptyState>Nothing to remember yet.</EmptyState>
      ) : (
        <ul className="divide-y divide-line">
          {points.map((point) => (
            <KeyPointItem
              key={point.id}
              point={point}
              pinLocked={!point.pinned && pinnedCount >= MAX_PINNED}
              onPinError={setPinError}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

function KeyPointItem({
  point,
  pinLocked,
  onPinError,
}: {
  point: KeyPoint;
  pinLocked: boolean;
  onPinError: (message: string | null) => void;
}) {
  const [mode, setMode] = useState<"view" | "edit" | "delete">("view");

  const togglePin = async () => {
    onPinError(null);
    try {
      await setKeyPointPinned(point.id, !point.pinned);
    } catch (err) {
      if (err instanceof PinLimitError) onPinError(err.message);
      else throw err;
    }
  };

  return (
    <li className="py-3">
      {mode === "edit" ? (
        <InlineEditor
          initial={point.text}
          label="Edit key point"
          onSave={async (text) => {
            await updateKeyPointText(point.id, text);
            setMode("view");
          }}
          onCancel={() => setMode("view")}
        />
      ) : (
        <>
          <p className="whitespace-pre-wrap break-words">{point.text}</p>
          <div className="flex items-center justify-between">
            <span className="text-caption text-faint">Added {formatDay(point.createdAt)}</span>
            <div className="-mr-2 flex">
              <IconButton
                label={point.pinned ? "Unpin key point" : "Pin key point"}
                aria-pressed={point.pinned}
                disabled={pinLocked}
                onClick={togglePin}
                className={cn(point.pinned && "text-accent-text")}
              >
                <PinIcon filled={point.pinned} />
              </IconButton>
              <IconButton label="Edit key point" onClick={() => setMode("edit")}>
                <EditIcon />
              </IconButton>
              <IconButton label="Delete key point" onClick={() => setMode("delete")}>
                <TrashIcon />
              </IconButton>
            </div>
          </div>
          {mode === "delete" && (
            <InlineConfirm
              message="Delete this key point?"
              onConfirm={() => deleteKeyPoint(point.id)}
              onCancel={() => setMode("view")}
            />
          )}
        </>
      )}
    </li>
  );
}
