import { PageHeader } from "@/components/ui/PageHeader";
import { Screen } from "@/components/ui/Screen";
import { FloatingAction } from "@/components/ui/FloatingAction";
import { BackLink } from "@/components/ui/BackLink";
import { RemindersScreen } from "@/components/reminders/RemindersScreen";

export default function RemindersPage() {
  return (
    <Screen>
      <div className="mb-4">
        <BackLink href="/">Today</BackLink>
      </div>
      <PageHeader title="Reminders" />
      <RemindersScreen />
      <FloatingAction href="/reminders/new">Add reminder</FloatingAction>
    </Screen>
  );
}
