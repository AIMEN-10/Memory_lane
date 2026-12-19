import { Suspense } from "react";
import { ScreenSkeleton } from "@/components/ui/Skeleton";
import { PersonView } from "@/components/people/PersonView";

// The person's id comes from ?id= on the device, so the page itself is static.
export default function Page() {
  return (
    <Suspense fallback={<ScreenSkeleton />}>
      <PersonView />
    </Suspense>
  );
}
