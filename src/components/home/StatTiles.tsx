"use client";

import Link from "next/link";
import { useDashboard } from "@/lib/data";
import { Skeleton } from "@/components/ui/Skeleton";
import { BellIcon, CameraIcon, DreamsIcon, LogIcon, MicIcon, PeopleIcon } from "@/components/ui/icons";
import { TINTS, type Tint } from "@/lib/tints";
import type { ComponentType, SVGProps } from "react";

interface Tile {
  href: string;
  label: string;
  value: number;
  note?: string;
  attention?: boolean;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
  tint: Tint;
}

/** Six numbers, each one a link to where it lives. */
export function StatTiles() {
  const data = useDashboard();
  if (!data) return <Skeleton className="h-[23rem] w-full rounded-card" />;

  const { reminders } = data;
  const tiles: Tile[] = [
    {
      href: "/reminders",
      label: "Open reminders",
      value: reminders.open,
      note:
        reminders.overdue > 0
          ? `${reminders.overdue} overdue`
          : reminders.dueToday > 0
            ? `${reminders.dueToday} due today`
            : "Nothing due today",
      attention: reminders.overdue > 0,
      Icon: BellIcon,
      tint: TINTS.rose,
    },
    { href: "/people", label: "People", value: data.people, Icon: PeopleIcon, tint: TINTS.indigo },
    {
      href: "/log",
      label: "Entries this month",
      value: data.entriesThisMonth,
      note: data.streak > 0 ? `${data.streak}-day streak` : "No streak yet",
      Icon: LogIcon,
      tint: TINTS.teal,
    },
    { href: "/dreams", label: "Dreams this month", value: data.dreamsThisMonth, Icon: DreamsIcon, tint: TINTS.violet },
    { href: "/capture/library", label: "Photos and clips", value: data.photosAndClips, Icon: CameraIcon, tint: TINTS.amber },
    { href: "/recorder", label: "Recordings", value: data.recordings, Icon: MicIcon, tint: TINTS.sky },
  ];

  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
      {tiles.map((tile) => (
        <li key={tile.label} className={tile === tiles[0] ? "col-span-2 md:col-span-3" : undefined}>
          <Link
            href={tile.href}
            className="block h-full rounded-card border border-hairline border-line bg-surface p-4 shadow-card transition-[transform,box-shadow] duration-quick ease-soft hover:shadow-lift active:scale-[0.98]"
          >
            <span className="flex items-start justify-between gap-2">
              <span
                className={`font-display font-semibold tabular-nums leading-none ${tile === tiles[0] ? "text-[3.25rem]" : "text-title"}`}
              >
                {tile.value}
              </span>
              <span
                className={`flex shrink-0 items-center justify-center ${tile.tint.chip} ${tile === tiles[0] ? "h-14 w-14 rounded-[20px]" : "h-10 w-10 rounded-control"}`}
              >
                <tile.Icon className={tile === tiles[0] ? "h-7 w-7" : "h-5 w-5"} />
              </span>
            </span>
            <span className="mt-3 block text-callout text-muted">{tile.label}</span>
            {tile.note && (
              <span className={tile.attention ? "mt-1 block text-caption font-medium text-tint-rose" : "mt-1 block text-caption text-faint"}>
                {tile.note}
              </span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}
