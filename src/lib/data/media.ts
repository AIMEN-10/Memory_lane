import { db } from "../db/client";
import { newId } from "../db/ids";
import type { MediaItem } from "../db/schema";

export interface MediaInput {
  blob: Blob;
  type: "image" | "video";
  date: string;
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
  await db().media.add(item);
  return item.id;
}

export async function deleteMedia(id: string): Promise<void> {
  await db().media.delete(id);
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
