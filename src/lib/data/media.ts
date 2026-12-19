import { db } from "../db/client";
import { newId } from "../db/ids";
import type { MediaItem } from "../db/schema";
import { notify } from "../feedback";
import { deleteWithUndo } from "./undo";

export interface MediaInput {
  blob: Blob;
  type: "image" | "video" | "audio";
  date: string;
  title?: string;
  durationMs?: number;
  personId?: string | null;
  filter?: string;
}

export async function addMedia(input: MediaInput): Promise<string> {
  const item: MediaItem = {
    id: newId(),
    blob: input.blob,
    type: input.type,
    date: input.date,
    createdAt: Date.now(),
  };
  if (input.personId) item.personId = input.personId;
  if (input.filter && input.filter !== "original") item.filter = input.filter;
  if (input.title?.trim()) item.title = input.title.trim();
  if (input.durationMs !== undefined) item.durationMs = input.durationMs;
  await db().media.add(item);
  notify(input.type === "audio" ? "Recording saved" : "Saved to your library");
  return item.id;
}

export async function deleteMedia(id: string): Promise<void> {
  const item = await db().media.get(id);
  await deleteWithUndo(db().media, id, item?.type === "audio" ? "Recording deleted" : "Deleted from your library");
}

const newestFirst = (items: MediaItem[]) => items.sort((a, b) => b.createdAt - a.createdAt);

export async function listMedia(): Promise<MediaItem[]> {
  return newestFirst(await db().media.toArray());
}

export async function listMediaForPerson(personId: string): Promise<MediaItem[]> {
  return newestFirst(await db().media.where("personId").equals(personId).toArray());
}

export async function listMediaForDate(date: string): Promise<MediaItem[]> {
  return newestFirst(await db().media.where("date").equals(date).toArray());
}
