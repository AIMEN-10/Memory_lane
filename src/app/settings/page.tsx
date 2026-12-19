import { Screen } from "@/components/ui/Screen";
import { MoreBack } from "@/components/more/MoreBack";
import { SettingsScreen } from "@/components/settings/SettingsScreen";

export default function SettingsPage() {
  return (
    <Screen>
      <MoreBack />
      <SettingsScreen />
    </Screen>
  );
}
