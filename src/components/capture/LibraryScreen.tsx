"use client";

import { useAllMedia } from "@/lib/data";
import { BackLink } from "@/components/ui/BackLink";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { Screen } from "@/components/ui/Screen";
import { Skeleton } from "@/components/ui/Skeleton";
import { MediaGrid } from "./MediaGrid";

export function LibraryScreen() {
  const all = useAllMedia();
  const media = all?.filter((m) => m.type !== "audio");

  return (
    <Screen>
      <div className="mb-4">
        <BackLink href="/capture">Capture</BackLink>
      </div>
      <PageHeader title="Library" />
      {media === undefined ? (
        <Skeleton className="h-32 w-full" />
      ) : media.length === 0 ? (
        <EmptyState>Nothing captured yet.</EmptyState>
      ) : (
        <MediaGrid items={media} />
      )}
    </Screen>
  );
}
