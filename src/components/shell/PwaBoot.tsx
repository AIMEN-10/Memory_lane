"use client";

import { useEffect } from "react";
import { applyTheme, getThemePref } from "@/lib/theme";
import { captureInstallPrompt, registerServiceWorker, requestPersistence } from "@/lib/pwa";
import { notificationsEnabled, notifyDueReminders } from "@/lib/notify";

const FIRST_RUN_KEY = "ml-first-run";
const TICK_MS = 30_000;

/**
 * Invisible app-wide setup: offline support, install prompt capture, storage
 * persistence, theme colour sync and due-reminder notifications.
 */
export function PwaBoot() {
  useEffect(() => {
    applyTheme(getThemePref());
    registerServiceWorker();
    captureInstallPrompt();
    void requestPersistence();
    try {
      if (!localStorage.getItem(FIRST_RUN_KEY)) localStorage.setItem(FIRST_RUN_KEY, String(Date.now()));
    } catch {
      /* ignore */
    }

    const tick = () => {
      if (notificationsEnabled()) void notifyDueReminders();
    };
    tick();
    const timer = setInterval(tick, TICK_MS);
    const onVisible = () => {
      if (!document.hidden) tick();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  return null;
}
