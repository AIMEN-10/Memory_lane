import { Suspense } from "react";
import { ScreenSkeleton } from "@/components/ui/Skeleton";
import { RecorderScreen } from "@/components/recorder/RecorderScreen";

export default function Page() {
  return (
    <Suspense fallback={<ScreenSkeleton />}>
      <RecorderScreen />
    </Suspense>
  );
}
