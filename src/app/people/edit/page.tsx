import { Suspense } from "react";
import { ScreenSkeleton } from "@/components/ui/Skeleton";
import { EditPersonScreen } from "@/components/people/EditPersonScreen";

// The person's id comes from ?id= on the device, so the page itself is static.
export default function Page() {
  return (
    <Suspense fallback={<ScreenSkeleton />}>
      <EditPersonScreen />
    </Suspense>
  );
}
