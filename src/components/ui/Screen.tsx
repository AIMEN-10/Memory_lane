import type { ReactNode } from "react";

/**
 * Wrapper for every screen: consistent padding and the single, quiet entrance
 * (a short fade with a tiny slide). It is at least one screen tall, so a
 * floating action at its end sits at the bottom even on short pages.
 */
export function Screen({ children }: { children: ReactNode }) {
  return (
    <div
      className={
        "flex min-h-[calc(100dvh-theme(spacing.tabbar)-env(safe-area-inset-bottom))] animate-settle-in flex-col " +
        "px-5 pb-6 pt-[max(2rem,env(safe-area-inset-top))] md:min-h-dvh md:px-8 md:pt-12"
      }
    >
      {children}
    </div>
  );
}
