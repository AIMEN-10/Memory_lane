import { PageHeader } from "@/components/ui/PageHeader";
import { Section } from "@/components/ui/Section";
import { Card } from "@/components/ui/Card";
import { AppearanceSection } from "./AppearanceSection";
import { DataSection } from "./DataSection";
import { InstallSection } from "./InstallSection";
import { NotificationsSection } from "./NotificationsSection";
import { PasscodeSection } from "./PasscodeSection";

export function SettingsScreen() {
  return (
    <>
      <PageHeader title="Settings" />
      <div className="space-y-10 pb-6">
        <Section title="Appearance">
          <Card className="mt-3">
            <AppearanceSection />
          </Card>
        </Section>
        <Section title="Passcode lock">
          <Card className="mt-3">
            <PasscodeSection />
          </Card>
        </Section>
        <Section title="Reminders">
          <Card className="mt-3">
            <NotificationsSection />
          </Card>
        </Section>
        <Section title="Your data">
          <Card className="mt-3">
            <DataSection />
          </Card>
        </Section>
        <Section title="Install">
          <Card className="mt-3">
            <InstallSection />
          </Card>
        </Section>
        <p className="text-callout text-muted">
          Memory Lane 1.0. Private by design: no accounts, no tracking, no server. Everything stays on this device.
        </p>
      </div>
    </>
  );
}
