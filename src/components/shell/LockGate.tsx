"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AUTO_LOCK_MS, LOCK_NOW_EVENT, hasPasscode } from "@/lib/lock";
import { LockScreen } from "./LockScreen";

type Status = "checking" | "locked" | "open";

/**
 * Shows the passcode screen instead of the app while locked. The app's screens
 * are not rendered at all until it is unlocked. It locks on open, after the app
 * has been in the background for a minute, and on "Lock now".
 */
export function LockGate({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>("checking");
  const hiddenAt = useRef(0);

  useEffect(() => {
    setStatus(hasPasscode() ? "locked" : "open");

    const onVisibility = () => {
      if (document.hidden) {
        hiddenAt.current = Date.now();
      } else if (hiddenAt.current && Date.now() - hiddenAt.current > AUTO_LOCK_MS && hasPasscode()) {
        setStatus("locked");
      }
    };
    const onLockNow = () => setStatus(hasPasscode() ? "locked" : "open");

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener(LOCK_NOW_EVENT, onLockNow);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener(LOCK_NOW_EVENT, onLockNow);
    };
  }, []);

  if (status === "checking") return <div className="min-h-dvh bg-canvas" aria-busy="true" />;
  if (status === "locked") return <LockScreen onUnlock={() => setStatus("open")} />;
  return <>{children}</>;
}
