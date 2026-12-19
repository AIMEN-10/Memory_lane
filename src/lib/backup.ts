import { db } from "./db/client";
import { base64ToBytes, bytesToBase64 } from "./base64";

/*
  One JSON file holds everything. Photos and clips are stored inline as base64
  ({"$blob": {type, data}}), so the file is self-contained and portable.
*/

const FORMAT = "memory-lane";
const VERSION = 1;

const TABLES = ["people", "keyPoints", "notes", "dailyLogs", "dreams", "reminders", "media"] as const;
type TableName = (typeof TABLES)[number];

export class ImportError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ImportError";
  }
}

async function encodeValue(value: unknown): Promise<unknown> {
  if (value instanceof Blob) {
    const bytes = new Uint8Array(await value.arrayBuffer());
    return { $blob: { type: value.type, data: bytesToBase64(bytes) } };
  }
  return value;
}

async function encodeRecord(record: object): Promise<Record<string, unknown>> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(record)) out[key] = await encodeValue(value);
  return out;
}

function decodeRecord(record: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(record)) {
    if (value && typeof value === "object" && "$blob" in value) {
      const { type, data } = (value as { $blob: { type: string; data: string } }).$blob;
      out[key] = new Blob([base64ToBytes(data) as BlobPart], { type });
    } else {
      out[key] = value;
    }
  }
  return out;
}

export async function exportAll(): Promise<Blob> {
  const d = db();
  const data: Record<string, unknown[]> = {};
  for (const name of TABLES) {
    const rows = await d.table(name).toArray();
    data[name] = await Promise.all(rows.map((row) => encodeRecord(row)));
  }
  const payload = { app: FORMAT, version: VERSION, exportedAt: new Date().toISOString(), data };
  return new Blob([JSON.stringify(payload)], { type: "application/json" });
}

export type ImportCounts = Record<TableName, number>;

/**
 * Adds everything from a backup file. Existing records with the same id are
 * replaced; nothing else is removed, so importing the same file twice is safe.
 */
export async function importAll(json: string): Promise<ImportCounts> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    throw new ImportError("That file is not a valid backup.");
  }

  const file = parsed as { app?: unknown; version?: unknown; data?: Record<string, unknown> };
  if (file?.app !== FORMAT || typeof file.data !== "object" || file.data === null) {
    throw new ImportError("That file is not a Memory Lane backup.");
  }
  if (typeof file.version !== "number" || file.version > VERSION) {
    throw new ImportError("This backup was made by a newer version of the app.");
  }

  const counts = Object.fromEntries(TABLES.map((t) => [t, 0])) as ImportCounts;
  const records = {} as Record<TableName, Array<Record<string, unknown>>>;

  for (const name of TABLES) {
    const rows = file.data[name];
    if (rows === undefined) {
      records[name] = [];
      continue;
    }
    if (!Array.isArray(rows)) throw new ImportError(`The backup's "${name}" section is damaged.`);
    records[name] = rows.map((row) => {
      if (!row || typeof row !== "object" || typeof (row as { id?: unknown }).id !== "string") {
        throw new ImportError(`The backup's "${name}" section is damaged.`);
      }
      return decodeRecord(row as Record<string, unknown>);
    });
  }

  const d = db();
  await d.transaction("rw", TABLES.map((t) => d.table(t)), async () => {
    for (const name of TABLES) {
      const rows = records[name];
      if (name === "dailyLogs") {
        // One entry per day: an incoming entry replaces a different one for the same date.
        for (const log of rows) {
          const existing = await d.dailyLogs.where("date").equals(log.date as string).first();
          if (existing && existing.id !== log.id) await d.dailyLogs.delete(existing.id);
        }
      }
      if (rows.length > 0) await d.table(name).bulkPut(rows);
      counts[name] = rows.length;
    }
  });
  return counts;
}

/** Removes every record on this device. */
export async function eraseAllData(): Promise<void> {
  const d = db();
  await d.transaction("rw", TABLES.map((t) => d.table(t)), async () => {
    for (const name of TABLES) await d.table(name).clear();
  });
}

export function backupFileName(now = new Date()): string {
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `memory-lane-${now.getFullYear()}-${mm}-${dd}.json`;
}
