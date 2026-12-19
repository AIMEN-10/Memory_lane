/**
 * Record types. Timestamps are epoch milliseconds; calendar days (`date`) are
 * local "YYYY-MM-DD" strings so a day never shifts with the time zone.
 *
 * Every mutable record carries `updatedAt` so a sync layer can be added later
 * without a migration.
 */

export interface Person {
  id: string;
  name: string;
  photo?: Blob;
  /** "How I know them". Empty string when not set. */
  relation: string;
  /** Lower-case, de-duplicated labels. */
  tags: string[];
  /** Next planned catch-up, as epoch ms at local midnight. */
  nextCatchUpAt?: number;
  createdAt: number;
  updatedAt: number;
}

export interface KeyPoint {
  id: string;
  personId: string;
  text: string;
  pinned: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface Note {
  id: string;
  personId: string;
  text: string;
  createdAt: number;
  updatedAt: number;
}

export type Mood = 1 | 2 | 3 | 4 | 5;

export interface DailyLog {
  id: string;
  /** Several entries can share a day; `createdAt` orders them. */
  date: string;
  mood?: Mood;
  text: string;
  personIds: string[];
  createdAt: number;
  updatedAt: number;
}

export interface Dream {
  id: string;
  date: string;
  text: string;
  tags: string[];
  createdAt: number;
  updatedAt: number;
}

export interface Reminder {
  id: string;
  text: string;
  dueAt: number;
  personId?: string;
  /** False when the person gave no time; `dueAt` is then 09:00 that day. */
  hasTime?: boolean;
  done: boolean;
  /** Set once a device notification has been shown, so it never repeats. */
  notifiedAt?: number;
  createdAt: number;
  updatedAt: number;
}

export interface MediaItem {
  id: string;
  blob: Blob;
  type: "image" | "video" | "audio";
  personId?: string;
  /** Optional name, used for sound recordings. */
  title?: string;
  /** Length of a recording in milliseconds. */
  durationMs?: number;
  date: string;
  /** Id of a CSS filter (see lib/filters.ts). Applied on display, so the original is untouched. */
  filter?: string;
  createdAt: number;
}
