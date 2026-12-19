import { PageHeader } from "@/components/ui/PageHeader";
import { Screen } from "@/components/ui/Screen";
import { FloatingAction } from "@/components/ui/FloatingAction";
import { DreamsList } from "@/components/dreams/DreamsList";

export default function DreamsPage() {
  return (
    <Screen>
      <PageHeader title="Dreams" />
      <DreamsList />
      <FloatingAction href="/dreams/new">Write a dream</FloatingAction>
    </Screen>
  );
}
