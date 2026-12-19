import { Suspense } from "react";
import { ScreenSkeleton } from "@/components/ui/Skeleton";
import { CaptureScreen } from "@/components/capture/CaptureScreen";

export default function Page() {
  return (
    <Suspense fallback={<ScreenSkeleton />}>
      <CaptureScreen />
    </Suspense>
  );
}
