"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRecordCount } from "@/lib/data";
import { shouldNudgeBackup, snoozeBackupNudge } from "@/lib/backupNudge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

/** Everything lives on this device, so remind about backups now and then. */
export function BackupNudge() {
  const count = useRecordCount();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (count !== undefined) setShow(shouldNudgeBackup(count));
  }, [count]);

  if (!show) return null;

  return (
    <Card className="mt-10">
      <p className="font-medium">Back up your data</p>
      <p className="mb-4 mt-1 text-callout text-muted">
        Everything is stored only on this device. A backup file keeps it safe if the phone or browser is reset.
      </p>
      <div className="flex gap-2">
        <Link
          href="/settings"
          className="inline-flex min-h-[44px] items-center justify-center rounded-control bg-accent-gradient px-4 text-callout font-medium text-accent-ink shadow-glow hover:brightness-110"
        >
          Back up now
        </Link>
        <Button
          size="sm"
          variant="quiet"
          className="border-transparent bg-transparent"
          onClick={() => {
            snoozeBackupNudge();
            setShow(false);
          }}
        >
          Not now
        </Button>
      </div>
    </Card>
  );
}
