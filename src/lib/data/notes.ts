import { db } from "../db/client";
import { newId } from "../db/ids";
import type { Note } from "../db/schema";
import { notify } from "../feedback";
import { deleteWithUndo } from "./undo";

/** Newest first. */
export async function listNotes(personId: string): Promise<Note[]> {
  const notes = await db().notes.where("personId").equals(personId).sortBy("createdAt");
  return notes.reverse();
}

export async function addNote(personId: string, text: string): Promise<void> {
  const now = Date.now();
  await db().notes.add({ id: newId(), personId, text: text.trim(), createdAt: now, updatedAt: now });
  notify("Note saved");
}

export async function updateNoteText(id: string, text: string): Promise<void> {
  await db().notes.update(id, { text: text.trim(), updatedAt: Date.now() });
  notify("Note updated");
}

export async function deleteNote(id: string): Promise<void> {
  await deleteWithUndo(db().notes, id, "Note deleted");
}
