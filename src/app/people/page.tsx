import { PageHeader } from "@/components/ui/PageHeader";
import { Screen } from "@/components/ui/Screen";
import { FloatingAction } from "@/components/ui/FloatingAction";
import { PeopleList } from "@/components/people/PeopleList";

export default function PeoplePage() {
  return (
    <Screen>
      <PageHeader title="People" />
      <PeopleList />
      <FloatingAction href="/people/new">Add person</FloatingAction>
    </Screen>
  );
}
