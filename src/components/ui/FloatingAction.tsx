import Link from "next/link";
import type { ReactNode } from "react";
import { PlusIcon } from "./icons";

/**
 * The one primary action of a list screen. It sits at the end of the page and
 * sticks above the tab bar while you scroll, so it is always within thumb
 * reach on a phone and stays inside the content column on a wide window.
 * Render it as the last child of <Screen>.
 */
export function FloatingAction({ href, children }: { href: string; children: ReactNode }) {
  return (
    <div
      className={
        "pointer-events-none sticky mt-auto flex justify-end pt-6 " +
        "bottom-[calc(theme(spacing.tabbar)+env(safe-area-inset-bottom)+1rem)] md:bottom-6"
      }
    >
      <Link
        href={href}
        className={
          "pointer-events-auto flex min-h-[56px] items-center gap-2 rounded-card bg-accent px-5 text-body font-medium text-accent-ink " +
          "transition-opacity duration-quick ease-soft hover:opacity-90 active:opacity-90"
        }
      >
        <PlusIcon className="h-5 w-5" />
        {children}
      </Link>
    </div>
  );
}
