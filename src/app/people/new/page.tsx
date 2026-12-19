import { BackLink } from "@/components/ui/BackLink";
import { PageHeader } from "@/components/ui/PageHeader";
import { Screen } from "@/components/ui/Screen";
import { PersonForm } from "@/components/people/PersonForm";

export default function NewPersonPage() {
  return (
    <Screen>
      <div className="mb-4">
        <BackLink href="/people">People</BackLink>
      </div>
      <PageHeader title="Add person" />
      <PersonForm />
    </Screen>
  );
}
