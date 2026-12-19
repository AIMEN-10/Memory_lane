"use client";

import Link from "next/link";
import { useDashboard } from "@/lib/data";
import { formatRelativeDay } from "@/lib/time";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";

export function RecentActivity() {
  const data = useDashboard();
  if (!data) return <Skeleton className="mt-3 h-20 w-full" />;
  if (data.recent.length === 0) {
    return <EmptyState>Notes, entries, dreams and recordings will show up here.</EmptyState>;
  }

  return (
    <ul className="mt-3 divide-y divide-line overflow-hidden rounded-card border border-hairline border-line bg-surface shadow-card">
      {data.recent.map((item) => (
        <li key={`${item.kind}-${item.id}`}>
          <Link
            href={item.href}
            className="block px-4 py-3 transition-colors duration-quick ease-soft hover:bg-sunken active:bg-sunken"
          >
            <span className="flex items-baseline justify-between gap-3 text-callout text-muted">
              <span className="min-w-0 truncate">{item.title}</span>
              <span className="shrink-0 text-caption text-faint">{formatRelativeDay(item.at)}</span>
            </span>
            {item.snippet && <span className="line-clamp-2 break-words">{item.snippet}</span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}
