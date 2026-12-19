const LAST_EXPORT = "ml-last-export";
const SNOOZE = "ml-nudge-snooze";
const FIRST_RUN = "ml-first-run";
const DAY = 24 * 60 * 60 * 1000;

const num = (key: string): number => {
  try {
    return Number(localStorage.getItem(key)) || 0;
  } catch {
    return 0;
  }
};

export const lastExportAt = (): number => num(LAST_EXPORT);

export function markExported(now = Date.now()): void {
  try {
    localStorage.setItem(LAST_EXPORT, String(now));
  } catch {
    /* ignore */
  }
}

export function snoozeBackupNudge(now = Date.now()): void {
  try {
    localStorage.setItem(SNOOZE, String(now + 7 * DAY));
  } catch {
    /* ignore */
  }
}

/** Nudge once data exists and no backup has been made for a week (first time) or a month (after). */
export function shouldNudgeBackup(recordCount: number, now = Date.now()): boolean {
  if (recordCount === 0) return false;
  if (num(SNOOZE) > now) return false;
  const last = num(LAST_EXPORT);
  if (last) return now - last > 30 * DAY;
  const first = num(FIRST_RUN);
  return first > 0 && now - first > 7 * DAY;
}
