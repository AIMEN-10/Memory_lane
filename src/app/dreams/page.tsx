import { PageHeader } from "@/components/ui/PageHeader";
import { Screen } from "@/components/ui/Screen";
import { FloatingAction } from "@/components/ui/FloatingAction";
import { MoreBack } from "@/components/more/MoreBack";
import { DreamsList } from "@/components/dreams/DreamsList";

export default function DreamsPage() {
  return (
    <Screen>
      <MoreBack />
      <PageHeader title="Dreams" />
      <DreamsList />
      <FloatingAction href="/dreams/new">Write a dream</FloatingAction>
    </Screen>
  );
}
