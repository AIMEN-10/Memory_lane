import { db } from "../db/client";
import { newId } from "../db/ids";
import type { Person } from "../db/schema";
import { notify } from "../feedback";
import { normalizeTags } from "../tags";

export interface PersonInput {
  name: string;
  relation: string;
  tags: string[];
  /** `undefined` leaves the photo alone, `null` removes it. */
  photo?: Blob | null;
  /** `undefined` leaves the date alone, `null` clears it. */
  nextCatchUpAt?: number | null;
}

export async function getPerson(id: string): Promise<Person | undefined> {
  return db().people.get(id);
}

export async function listPeople(): Promise<Person[]> {
  const people = await db().people.toArray();
  return people.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" }));
}

export async function createPerson(input: PersonInput): Promise<string> {
  const now = Date.now();
  const person: Person = {
    id: newId(),
    name: input.name.trim(),
    relation: input.relation.trim(),
    tags: normalizeTags(input.tags),
    createdAt: now,
    updatedAt: now,
  };
  if (input.photo) person.photo = input.photo;
  if (typeof input.nextCatchUpAt === "number") person.nextCatchUpAt = input.nextCatchUpAt;
  await db().people.add(person);
  notify("Person added");
  return person.id;
}

export async function updatePerson(id: string, input: Partial<PersonInput>): Promise<void> {
  const changes: Partial<Person> = { updatedAt: Date.now() };
  if (input.name !== undefined) changes.name = input.name.trim();
  if (input.relation !== undefined) changes.relation = input.relation.trim();
  if (input.tags !== undefined) changes.tags = normalizeTags(input.tags);
  // Dexie removes a property when it is updated to `undefined`.
  if (input.photo !== undefined) changes.photo = input.photo ?? undefined;
  if (input.nextCatchUpAt !== undefined) changes.nextCatchUpAt = input.nextCatchUpAt ?? undefined;
  await db().people.update(id, changes);
  notify("Changes saved");
}

/** Removes the person and everything that only makes sense with them. */
export async function deletePerson(id: string): Promise<void> {
  const d = db();
  await d.transaction(
    "rw",
    [d.people, d.keyPoints, d.notes, d.reminders, d.media, d.dailyLogs],
    async () => {
      await d.keyPoints.where("personId").equals(id).delete();
      await d.notes.where("personId").equals(id).delete();
      await d.reminders.where("personId").equals(id).delete();
      // Keep photos and clips; they just lose their link to this person.
      await d.media.where("personId").equals(id).modify((m) => {
        delete m.personId;
      });
      // Daily entries stay; only the tag goes.
      await d.dailyLogs
        .where("personIds")
        .equals(id)
        .modify((log) => {
          log.personIds = log.personIds.filter((p) => p !== id);
        });
      await d.people.delete(id);
    },
  );
  notify("Person deleted");
}
