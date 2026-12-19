"use client";

import { useEffect, useRef, useState } from "react";
import { ImportError, backupFileName, eraseAllData, exportAll, importAll, type ImportCounts } from "@/lib/backup";
import { lastExportAt, markExported } from "@/lib/backupNudge";
import { downloadBlob } from "@/lib/download";
import { formatBytes, requestPersistence, storageEstimate } from "@/lib/pwa";
import { formatDay } from "@/lib/time";
import { Button } from "@/components/ui/Button";
import { InlineConfirm } from "@/components/people/InlineParts";

function summarize(c: ImportCounts): string {
  const parts: string[] = [];
  const add = (n: number, one: string, many: string) => n > 0 && parts.push(`${n} ${n === 1 ? one : many}`);
  add(c.people, "person", "people");
  add(c.notes, "note", "notes");
  add(c.dailyLogs, "daily entry", "daily entries");
  add(c.dreams, "dream", "dreams");
  add(c.reminders, "reminder", "reminders");
  add(c.media, "photo or clip", "photos and clips");
  return parts.length ? `Imported ${parts.join(", ")}.` : "The backup was empty.";
}

export function DataSection() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<"export" | "import" | null>(null);
  const [status, setStatus] = useState("");
  const [isError, setIsError] = useState(false);
  const [lastExport, setLastExport] = useState(0);
  const [usage, setUsage] = useState<{ usage: number; quota: number } | null>(null);
  const [persisted, setPersisted] = useState<boolean | null>(null);
  const [confirmingErase, setConfirmingErase] = useState(false);

  const refreshStorage = async () => {
    setUsage(await storageEstimate());
    setPersisted(await requestPersistence());
  };

  useEffect(() => {
    setLastExport(lastExportAt());
    void refreshStorage();
  }, []);

  const report = (message: string, error = false) => {
    setStatus(message);
    setIsError(error);
  };

  const onExport = async () => {
    setBusy("export");
    report("");
    try {
      downloadBlob(await exportAll(), backupFileName());
      markExported();
      setLastExport(Date.now());
      report("Backup saved to your downloads.");
    } catch {
      report("The backup could not be created.", true);
    } finally {
      setBusy(null);
    }
  };

  const onImport = async (file: File | undefined) => {
    if (!file) return;
    setBusy("import");
    report("");
    try {
      report(summarize(await importAll(await file.text())));
      void refreshStorage();
    } catch (e) {
      report(e instanceof ImportError ? e.message : "The backup could not be imported.", true);
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-4">
      <p className="text-callout text-muted">
        Everything is stored only on this device. Export one file with all your data (including photos and clips), and
        import it on any device. Importing adds and updates; it never deletes what you already have.
      </p>

      <div className="flex flex-wrap gap-2">
        <Button variant="quiet" onClick={() => void onExport()} disabled={busy !== null}>
          {busy === "export" ? "Preparing\u2026" : "Export backup"}
        </Button>
        <Button variant="quiet" onClick={() => fileRef.current?.click()} disabled={busy !== null}>
          {busy === "import" ? "Importing\u2026" : "Import backup"}
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          aria-label="Choose a backup file"
          onChange={(e) => {
            void onImport(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>

      <p role="status" className={isError ? "text-callout" : "text-callout text-muted"}>
        {status}
      </p>

      <dl className="space-y-1 text-callout">
        <div className="flex justify-between gap-4">
          <dt className="text-muted">Last backup</dt>
          <dd>{lastExport ? formatDay(lastExport) : "Never"}</dd>
        </div>
        {usage && (
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Space used</dt>
            <dd>{formatBytes(usage.usage)}</dd>
          </div>
        )}
        {persisted !== null && (
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Protected from clean-up</dt>
            <dd>{persisted ? "Yes" : "Not guaranteed"}</dd>
          </div>
        )}
      </dl>

      <div className="pt-2">
        {confirmingErase ? (
          <InlineConfirm
            message="Delete everything on this device? Export a backup first, because this can't be undone."
            confirmLabel="Delete everything"
            onConfirm={async () => {
              await eraseAllData();
              setConfirmingErase(false);
              report("All data was deleted from this device.");
              void refreshStorage();
            }}
            onCancel={() => setConfirmingErase(false)}
          />
        ) : (
          <Button variant="quiet" size="sm" onClick={() => setConfirmingErase(true)}>
            Delete all data
          </Button>
        )}
      </div>
    </div>
  );
}
