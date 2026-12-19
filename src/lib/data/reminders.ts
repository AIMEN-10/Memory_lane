import { db } from "../db/client";
import { newId } from "../db/ids";
import type { Reminder } from "../db/schema";
import { notify } from "../feedback";
import { deleteWithUndo } from "./undo";

export interface ReminderInput {
  text: string;
  dueAt: number;
  hasTime: boolean;
  personId?: string | null;
}

export async function getReminder(id: string): Promise<Reminder | undefined> {
  return db().reminders.get(id);
}

export async function listReminders(): Promise<Reminder[]> {
  return db().reminders.toArray();
}

/** Reminders linked to a person that are not done yet, soonest first. */
export async function listOpenReminders(personId: string): Promise<Reminder[]> {
  return db()
    .reminders.where("personId")
    .equals(personId)
    .filter((r) => !r.done)
    .sortBy("dueAt");
}

export async function addReminder(input: ReminderInput): Promise<string> {
  const now = Date.now();
  const reminder: Reminder = {
    id: newId(),
    text: input.text.trim(),
    dueAt: input.dueAt,
    hasTime: input.hasTime,
    done: false,
    createdAt: now,
    updatedAt: now,
  };
  if (input.personId) reminder.personId = input.personId;
  await db().reminders.add(reminder);
  notify("Reminder added");
  return reminder.id;
}

export async function updateReminder(id: string, input: ReminderInput): Promise<void> {
  await db().reminders.update(id, {
    text: input.text.trim(),
    dueAt: input.dueAt,
    hasTime: input.hasTime,
    personId: input.personId ?? undefined,
    // A reminder moved to a new time may notify again.
    notifiedAt: undefined,
    updatedAt: Date.now(),
  });
  notify("Reminder updated");
}

export async function setReminderDone(id: string, done: boolean): Promise<void> {
  await db().reminders.update(id, { done, updatedAt: Date.now() });
  notify(done ? "Marked done" : "Marked not done", {
    // Undo flips it back without announcing again.
    undo: () => db().reminders.update(id, { done: !done, updatedAt: Date.now() }).then(() => undefined),
  });
}

export async function deleteReminder(id: string): Promise<void> {
  await deleteWithUndo(db().reminders, id, "Reminder deleted");
}

export async function markNotified(ids: readonly string[]): Promise<void> {
  const now = Date.now();
  await db().reminders.where("id").anyOf([...ids]).modify({ notifiedAt: now });
}
