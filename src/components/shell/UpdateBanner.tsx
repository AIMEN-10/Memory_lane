"use client";

import { useSyncExternalStore } from "react";
import { applyUpdate, subscribeUpdate, updateReady } from "@/lib/pwa";
import { Button } from "@/components/ui/Button";

/** Appears when a newer version has been downloaded in the background. */
export function UpdateBanner() {
  const ready = useSyncExternalStore(subscribeUpdate, updateReady, () => false);
  if (!ready) return null;

  return (
    <div
      role="status"
      className={
        "fixed inset-x-4 z-20 mx-auto flex max-w-md items-center justify-between gap-3 rounded-card border border-hairline border-line bg-surface p-3 pl-5 shadow-lift " +
        "bottom-[calc(theme(spacing.tabbar)+env(safe-area-inset-bottom)+0.75rem)] md:bottom-6 md:left-60"
      }
    >
      <p className="text-callout">A new version is ready.</p>
      <Button size="sm" onClick={applyUpdate}>
        Reload
      </Button>
    </div>
  );
}
