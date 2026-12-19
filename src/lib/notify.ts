import { db } from "./db/client";
import { dueForNotification } from "./reminderLogic";
import { markNotified } from "./data/reminders";
import { hasPasscode } from "./lock";

const FLAG = "ml-notify";

export const notificationsSupported = (): boolean => typeof window !== "undefined" && "Notification" in window;

export function notificationsEnabled(): boolean {
  try {
    return notificationsSupported() && Notification.permission === "granted" && localStorage.getItem(FLAG) === "1";
  } catch {
    return false;
  }
}

export type EnableResult = "enabled" | "denied" | "unsupported";

export async function enableNotifications(): Promise<EnableResult> {
  if (!notificationsSupported()) return "unsupported";
  const permission = await Notification.requestPermission();
  if (permission !== "granted") return "denied";
  localStorage.setItem(FLAG, "1");
  return "enabled";
}

export function disableNotifications(): void {
  localStorage.removeItem(FLAG);
}

async function show(title: string, body: string, tag: string): Promise<void> {
  const options: NotificationOptions = { body, tag, icon: "/icons/icon-192.png", badge: "/icons/icon-192.png" };
  const reg = "serviceWorker" in navigator ? await navigator.serviceWorker.getRegistration() : undefined;
  if (reg) await reg.showNotification(title, options);
  else new Notification(title, options);
}

/**
 * Shows a notification for each reminder that came due today. Runs while the
 * app is open; without a push server a browser cannot wake a closed app.
 */
export async function notifyDueReminders(now = Date.now()): Promise<number> {
  if (!notificationsEnabled()) return 0;
  const all = await db().reminders.toArray();
  const due = dueForNotification(all, now);
  if (due.length === 0) return 0;

  // With a passcode set, keep reminder text off the lock screen.
  const hide = hasPasscode();
  for (const r of due) {
    await show("Memory Lane", hide ? "You have a reminder." : r.text, `reminder-${r.id}`);
  }
  await markNotified(due.map((r) => r.id));
  return due.length;
}
