import Dexie, { type Table } from "dexie";
import type {
  DailyLog,
  Dream,
  KeyPoint,
  MediaItem,
  Note,
  Person,
  Reminder,
} from "./schema";

class MemoryLaneDB extends Dexie {
  people!: Table<Person, string>;
  keyPoints!: Table<KeyPoint, string>;
  notes!: Table<Note, string>;
  dailyLogs!: Table<DailyLog, string>;
  dreams!: Table<Dream, string>;
  reminders!: Table<Reminder, string>;
  media!: Table<MediaItem, string>;

  constructor() {
    super("memory-lane");

    // Only index what we query by. Booleans (pinned, done) are not valid
    // IndexedDB keys, so those are filtered in code instead.
    this.version(1).stores({
      people: "id, name, *tags, createdAt",
      keyPoints: "id, personId, createdAt",
      notes: "id, personId, createdAt",
      dailyLogs: "id, &date, *personIds",
      dreams: "id, date, *tags",
      reminders: "id, dueAt, personId",
      media: "id, personId, date",
    });

    // v2: several log entries per day (the `date` index is no longer unique)
    // and media indexed by type and time, for sound recordings and the dashboard.
    this.version(2).stores({
      dailyLogs: "id, date, *personIds",
      media: "id, personId, date, type, createdAt",
    });
  }
}

let instance: MemoryLaneDB | null = null;

/** Lazy, so importing this module on the server never touches IndexedDB. */
export function db(): MemoryLaneDB {
  if (!instance) instance = new MemoryLaneDB();
  return instance;
}
