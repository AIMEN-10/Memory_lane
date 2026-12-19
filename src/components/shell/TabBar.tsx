"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentType, SVGProps } from "react";
import { TABS, isActive, type TabId } from "@/lib/nav";
import { cn } from "@/lib/cn";
import {
  DreamsIcon,
  LogIcon,
  PeopleIcon,
  SettingsIcon,
  TodayIcon,
} from "@/components/ui/icons";

const ICONS: Record<TabId, ComponentType<SVGProps<SVGSVGElement>>> = {
  today: TodayIcon,
  people: PeopleIcon,
  log: LogIcon,
  dreams: DreamsIcon,
  settings: SettingsIcon,
};

/** Bottom tab bar on phones; a left sidebar from tablet width up (desktop, Windows). */
export function TabBar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main"
      className={cn(
        "fixed z-10 border-line bg-canvas/90 backdrop-blur-md",
        "inset-x-0 bottom-0 border-t",
        "md:inset-y-0 md:right-auto md:w-60 md:border-r md:border-t-0 md:bg-canvas md:backdrop-blur-none",
      )}
    >
      <p className="hidden px-6 pb-6 pt-10 text-headline font-semibold md:block">Memory Lane</p>
      <ul
        className={cn(
          "mx-auto grid max-w-xl grid-cols-5 px-2 pb-[env(safe-area-inset-bottom)]",
          "md:flex md:max-w-none md:flex-col md:gap-1 md:px-3 md:pb-0",
        )}
      >
        {TABS.map((tab) => {
          const active = isActive(tab, pathname);
          const Icon = ICONS[tab.id];
          return (
            <li key={tab.id}>
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-[3.5rem] flex-col items-center justify-center gap-0.5 pt-1.5 text-caption",
                  "transition-colors duration-quick ease-soft",
                  "md:min-h-[44px] md:flex-row md:justify-start md:gap-3 md:rounded-control md:px-3 md:pt-0 md:text-body",
                  active ? "text-accent-text md:bg-accent-soft" : "text-muted md:hover:bg-sunken",
                )}
              >
                <span
                  className={cn(
                    "flex h-7 w-12 items-center justify-center rounded-full transition-colors duration-quick ease-soft",
                    "md:h-auto md:w-auto md:rounded-none",
                    active && "bg-accent-soft md:bg-transparent",
                  )}
                >
                  <Icon />
                </span>
                <span className={active ? "font-medium" : undefined}>{tab.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
