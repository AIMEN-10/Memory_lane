"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { notify, subscribeToasts, type Toast } from "@/lib/feedback";
import { CheckIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

/** Short confirmations ("Note saved") with an optional Undo. Mounted once in the layout. */
export function ToastHost() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  const dismiss = useCallback((id: number) => {
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    const active = timers.current;
    const unsubscribe = subscribeToasts((toast) => {
      setToasts((list) => [...list.slice(-2), toast]); // never more than three at once
      const lifetime = toast.undo || toast.kind === "error" ? 6000 : 3500;
      active.set(toast.id, setTimeout(() => dismiss(toast.id), lifetime));
    });
    return () => {
      unsubscribe();
      active.forEach((timer) => clearTimeout(timer));
      active.clear();
    };
  }, [dismiss]);

  // Anything that fails without being handled still gets a visible message.
  useEffect(() => {
    const onRejection = () => notify("Something went wrong. Please try again.", { kind: "error" });
    window.addEventListener("unhandledrejection", onRejection);
    return () => window.removeEventListener("unhandledrejection", onRejection);
  }, []);

  return (
    <div
      aria-live="polite"
      className={cn(
        "pointer-events-none fixed inset-x-0 z-30 flex flex-col items-center gap-2 px-4",
        "bottom-[calc(theme(spacing.tabbar)+env(safe-area-inset-bottom)+0.75rem)] md:bottom-6 md:pl-64",
      )}
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role={toast.kind === "error" ? "alert" : "status"}
          className="pointer-events-auto flex w-full max-w-md animate-settle-in items-center gap-3 rounded-control bg-ink px-4 py-2 text-callout text-canvas shadow-lift"
        >
          {toast.kind === "success" && <CheckIcon className="h-5 w-5 shrink-0" />}
          <span className="min-w-0 flex-1 break-words py-1">{toast.message}</span>
          {toast.undo && (
            <button
              type="button"
              className="-mr-2 min-h-[44px] shrink-0 rounded-control px-3 font-medium underline underline-offset-2"
              onClick={async () => {
                dismiss(toast.id);
                await toast.undo?.();
              }}
            >
              Undo
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
