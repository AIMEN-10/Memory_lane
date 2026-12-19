"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MORE_GROUPS, PRIMARY, TABS, isActive, type NavItem } from "@/lib/nav";
import { cn } from "@/lib/cn";
import { NAV_ICONS } from "./navIcons";

/**
 * Phones: a bottom bar with the four daily places plus More.
 * Tablet and desktop (including Windows): a left sidebar listing everything.
 */
export function TabBar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main"
      className={cn(
        "fixed z-10 border border-hairline border-line bg-surface/90 backdrop-blur-xl",
        "inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+0.75rem)] rounded-[2rem] shadow-lift",
        "md:inset-y-0 md:bottom-0 md:left-0 md:right-auto md:w-60 md:overflow-y-auto md:rounded-none md:border-0 md:border-r md:bg-surface/80 md:shadow-none",
      )}
    >
      <div className="hidden items-center gap-3 px-6 pb-5 pt-10 md:flex">
        <span
          aria-hidden="true"
          className="flex h-9 w-9 items-center justify-center rounded-[12px] bg-accent-gradient text-accent-ink shadow-glow"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
            <path d="M12 20.5s-7.5-4.6-7.5-10.4a4.3 4.3 0 0 1 7.5-2.8 4.3 4.3 0 0 1 7.5 2.8c0 5.8-7.5 10.4-7.5 10.4Z" />
          </svg>
        </span>
        <p className="font-display text-headline font-semibold">Memory Lane</p>
      </div>

      <ul className="mx-auto grid max-w-xl grid-cols-5 px-2 md:hidden">
        {TABS.map((tab) => (
          <li key={tab.id}>
            <TabLink item={tab} active={isActive(tab, pathname)} layout="tab" />
          </li>
        ))}
      </ul>

      <div className="hidden px-3 pb-8 md:block">
        <ul className="flex flex-col gap-1">
          {PRIMARY.map((entry) => (
            <li key={entry.id}>
              <TabLink item={entry} active={isActive(entry, pathname)} layout="side" />
            </li>
          ))}
        </ul>
        {MORE_GROUPS.map((group) => (
          <div key={group.title}>
            <p className="px-3 pb-1 pt-6 text-caption text-faint">{group.title}</p>
            <ul className="flex flex-col gap-1">
              {group.items.map((entry) => (
                <li key={entry.id}>
                  <TabLink item={entry} active={isActive(entry, pathname)} layout="side" />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </nav>
  );
}

function TabLink({ item, active, layout }: { item: NavItem; active: boolean; layout: "tab" | "side" }) {
  const Icon = NAV_ICONS[item.id];

  if (layout === "side") {
    return (
      <Link
        href={item.href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "flex min-h-[44px] items-center gap-3 rounded-control px-3 text-body transition-colors duration-quick ease-soft",
          active ? "bg-accent-soft text-accent-text shadow-soft" : "text-muted hover:bg-sunken",
        )}
      >
        <Icon className="h-6 w-6" />
        <span className={active ? "font-medium" : undefined}>{item.label}</span>
      </Link>
    );
  }

  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex min-h-[3.5rem] flex-col items-center justify-center gap-0.5 pt-1.5 text-caption transition-colors duration-quick ease-soft",
        active ? "text-accent-text" : "text-muted",
      )}
    >
      <span
        className={cn(
          "flex h-8 w-14 items-center justify-center rounded-full transition-colors duration-quick ease-soft",
          active && "bg-accent-gradient text-accent-ink shadow-glow",
        )}
      >
        <Icon />
      </span>
      <span className={active ? "font-medium" : undefined}>{item.label}</span>
    </Link>
  );
}
