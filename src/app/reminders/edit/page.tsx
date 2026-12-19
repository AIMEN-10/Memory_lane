import { Suspense } from "react";
import { ScreenSkeleton } from "@/components/ui/Skeleton";
import { ReminderScreen } from "@/components/reminders/ReminderForm";

export default function Page() {
  return (
    <Suspense fallback={<ScreenSkeleton />}>
      <ReminderScreen mode="edit" />
    </Suspense>
  );
}
