import { PageHeader } from "@/components/ui/PageHeader";
import { Screen } from "@/components/ui/Screen";
import { FloatingAction } from "@/components/ui/FloatingAction";
import { LogHome } from "@/components/log/LogHome";

export default function LogPage() {
  return (
    <Screen>
      <PageHeader title="Log" />
      <LogHome />
      <FloatingAction href="/log/day">Today&rsquo;s log</FloatingAction>
    </Screen>
  );
}
