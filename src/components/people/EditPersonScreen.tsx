"use client";

import { usePerson } from "@/lib/data";
import { BackLink } from "@/components/ui/BackLink";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { Screen } from "@/components/ui/Screen";
import { ScreenSkeleton } from "@/components/ui/Skeleton";
import { PersonForm } from "./PersonForm";
import { personHref, useIdParam } from "./useIdParam";

export function EditPersonScreen() {
  const id = useIdParam();
  const person = usePerson(id);

  if (person === undefined) return <ScreenSkeleton />;

  if (person === null) {
    return (
      <Screen>
        <BackLink href="/people">People</BackLink>
        <EmptyState>We couldn&rsquo;t find this person.</EmptyState>
      </Screen>
    );
  }

  return (
    <Screen>
      <div className="mb-4">
        <BackLink href={personHref(person.id)}>{person.name}</BackLink>
      </div>
      <PageHeader title="Edit person" />
      <PersonForm person={person} />
    </Screen>
  );
}
