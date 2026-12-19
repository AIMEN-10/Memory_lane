import { db } from "../db/client";
import { newId } from "../db/ids";
import type { Dream } from "../db/schema";
import { notify } from "../feedback";
import { normalizeTags } from "../tags";
import { deleteWithUndo } from "./undo";

export interface DreamInput {
  date: string;
  text: string;
  tags: string[];
}

export async function getDream(id: string): Promise<Dream | undefined> {
  return db().dreams.get(id);
}

/** Newest night first. */
export async function listDreams(): Promise<Dream[]> {
  const dreams = await db().dreams.toArray();
  return dreams.sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
}

export async function addDream(input: DreamInput): Promise<string> {
  const now = Date.now();
  const dream: Dream = {
    id: newId(),
    date: input.date,
    text: input.text.trim(),
    tags: normalizeTags(input.tags),
    createdAt: now,
    updatedAt: now,
  };
  await db().dreams.add(dream);
  notify("Dream saved");
  return dream.id;
}

export async function updateDream(id: string, input: DreamInput): Promise<void> {
  await db().dreams.update(id, {
    date: input.date,
    text: input.text.trim(),
    tags: normalizeTags(input.tags),
    updatedAt: Date.now(),
  });
  notify("Dream updated");
}

export async function deleteDream(id: string): Promise<void> {
  await deleteWithUndo(db().dreams, id, "Dream deleted");
}
