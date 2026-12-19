import { db } from "../db/client";
import { newId } from "../db/ids";
import type { KeyPoint } from "../db/schema";
import { notify } from "../feedback";
import { deleteWithUndo } from "./undo";

export const MAX_PINNED = 5;

export class PinLimitError extends Error {
  constructor() {
    super(`You can pin up to ${MAX_PINNED} key points.`);
    this.name = "PinLimitError";
  }
}

/** Pinned first, then newest first. */
export function sortKeyPoints(points: readonly KeyPoint[]): KeyPoint[] {
  return [...points].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return b.createdAt - a.createdAt;
  });
}

export async function listKeyPoints(personId: string): Promise<KeyPoint[]> {
  const points = await db().keyPoints.where("personId").equals(personId).toArray();
  return sortKeyPoints(points);
}

export async function addKeyPoint(personId: string, text: string): Promise<void> {
  const now = Date.now();
  await db().keyPoints.add({
    id: newId(),
    personId,
    text: text.trim(),
    pinned: false,
    createdAt: now,
    updatedAt: now,
  });
  notify("Key point added");
}

export async function updateKeyPointText(id: string, text: string): Promise<void> {
  await db().keyPoints.update(id, { text: text.trim(), updatedAt: Date.now() });
  notify("Key point updated");
}

export async function setKeyPointPinned(id: string, pinned: boolean): Promise<void> {
  const d = db();
  await d.transaction("rw", d.keyPoints, async () => {
    const point = await d.keyPoints.get(id);
    if (!point) return;
    if (pinned) {
      const pinnedCount = await d.keyPoints
        .where("personId")
        .equals(point.personId)
        .filter((k) => k.pinned && k.id !== id)
        .count();
      if (pinnedCount >= MAX_PINNED) throw new PinLimitError();
    }
    await d.keyPoints.update(id, { pinned, updatedAt: Date.now() });
  });
  notify(pinned ? "Pinned" : "Unpinned");
}

export async function deleteKeyPoint(id: string): Promise<void> {
  await deleteWithUndo(db().keyPoints, id, "Key point deleted");
}
