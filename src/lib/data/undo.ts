import type { Table } from "dexie";
import { notify } from "../feedback";

/** Deletes one record and offers an Undo that puts the same record back. */
export async function deleteWithUndo<T>(table: Table<T, string>, id: string, message: string): Promise<void> {
  const record = await table.get(id);
  if (!record) return;
  await table.delete(id);
  notify(message, {
    undo: async () => {
      await table.put(record);
      notify("Restored", { kind: "info" });
    },
  });
}
