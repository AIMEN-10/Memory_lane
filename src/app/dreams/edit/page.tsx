import { Suspense } from "react";
import { ScreenSkeleton } from "@/components/ui/Skeleton";
import { DreamScreen } from "@/components/dreams/DreamForm";

export default function Page() {
  return (
    <Suspense fallback={<ScreenSkeleton />}>
      <DreamScreen mode="edit" />
    </Suspense>
  );
}
