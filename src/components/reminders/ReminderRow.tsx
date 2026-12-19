"use client";

import Link from "next/link";
import { setReminderDone } from "@/lib/data";
import type { Reminder } from "@/lib/db/schema";
import { formatDue } from "@/lib/reminderLogic";
import { CheckCircle } from "@/components/ui/CheckCircle";
import { IconLink } from "@/components/ui/IconLink";
import { EditIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { personHref } from "@/components/people/useIdParam";

interface ReminderRowProps {
  reminder: Reminder;
  personName?: string;
  /** Hide the edit link (used where space is tight). */
  compact?: boolean;
}

export function ReminderRow({ reminder, personName, compact = false }: ReminderRowProps) {
  const overdue = !reminder.done && formatDue(reminder).startsWith("Overdue");

  return (
    <li className="flex items-start gap-3 py-2">
      <div className="pt-0.5">
        <CheckCircle
          checked={reminder.done}
          label={`${reminder.done ? "Mark not done" : "Mark done"}: ${reminder.text}`}
          onChange={(done) => setReminderDone(reminder.id, done)}
        />
      </div>
      <div className="min-w-0 flex-1 py-2.5">
        <p className={cn("break-words", reminder.done && "text-muted line-through")}>{reminder.text}</p>
        <p className="text-callout text-muted">
          <span className={cn(overdue && "text-ink")}>{formatDue(reminder)}</span>
          {personName && reminder.personId && (
            <>
              {" \u00b7 "}
              <Link href={personHref(reminder.personId)} className="text-accent-text">
                {personName}
              </Link>
            </>
          )}
        </p>
      </div>
      {!compact && (
        <IconLink href={`/reminders/edit?id=${encodeURIComponent(reminder.id)}`} label={`Edit reminder: ${reminder.text}`}>
          <EditIcon />
        </IconLink>
      )}
    </li>
  );
}
