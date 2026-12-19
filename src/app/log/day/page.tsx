import { Suspense } from "react";
import { ScreenSkeleton } from "@/components/ui/Skeleton";
import { LogDayScreen } from "@/components/log/LogDayScreen";

// The day comes from ?date= on the device, so the page itself is static.
export default function Page() {
  return (
    <Suspense fallback={<ScreenSkeleton />}>
      <LogDayScreen />
    </Suspense>
  );
}
