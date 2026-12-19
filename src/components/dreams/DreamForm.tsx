"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { addDream, deleteDream, updateDream, useDream } from "@/lib/data";
import type { Dream } from "@/lib/db/schema";
import { isDateKey, todayKey } from "@/lib/time";
import { BackLink } from "@/components/ui/BackLink";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field, TextArea, TextInput } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/PageHeader";
import { Screen } from "@/components/ui/Screen";
import { ScreenSkeleton } from "@/components/ui/Skeleton";
import { TagInput } from "@/components/ui/TagInput";
import { InlineConfirm } from "@/components/people/InlineParts";
import { useGoBack } from "@/components/people/navigation";

export function DreamScreen({ mode }: { mode: "new" | "edit" }) {
  const id = useSearchParams().get("id");
  const dream = useDream(mode === "edit" ? id : null);

  if (dream === undefined) return <ScreenSkeleton />;

  if (mode === "edit" && dream === null) {
    return (
      <Screen>
        <BackLink href="/dreams">Dreams</BackLink>
        <EmptyState>We couldn&rsquo;t find this dream.</EmptyState>
      </Screen>
    );
  }

  return <DreamForm dream={dream ?? undefined} />;
}

function DreamForm({ dream }: { dream?: Dream }) {
  const goBack = useGoBack("/dreams");
  const [date, setDate] = useState(dream?.date ?? todayKey());
  const [text, setText] = useState(dream?.text ?? "");
  const [tags, setTags] = useState<string[]>(dream?.tags ?? []);
  const [textError, setTextError] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    if (text.trim() === "") {
      setTextError("Write a few words so you can recall it later.");
      return;
    }
    setSaving(true);
    const input = { date: isDateKey(date) ? date : todayKey(), text, tags };
    if (dream) await updateDream(dream.id, input);
    else await addDream(input);
    goBack();
  };

  return (
    <Screen>
      <div className="mb-4">
        <BackLink href="/dreams">Dreams</BackLink>
      </div>
      <PageHeader title={dream ? "Edit dream" : "New dream"} />

      <form onSubmit={onSubmit} noValidate className="space-y-6">
        <Field label="What do you remember?" htmlFor="dream-text" error={textError}>
          <TextArea
            id="dream-text"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (textError) setTextError("");
            }}
            className="min-h-[14rem]"
            autoFocus={!dream}
            aria-invalid={textError ? true : undefined}
          />
        </Field>

        <Field label="Night of" htmlFor="dream-date">
          <TextInput
            id="dream-date"
            type="date"
            value={date}
            max={todayKey()}
            onChange={(e) => setDate(e.target.value)}
          />
        </Field>

        <Field label="Tags" htmlFor="dream-tags" hint="Optional. Press Enter or comma after each tag.">
          <TagInput id="dream-tags" value={tags} onChange={setTags} />
        </Field>

        <div className="flex gap-3 pt-2">
          <Button type="submit" disabled={saving} className="flex-1">
            Save
          </Button>
          <Button type="button" variant="quiet" onClick={goBack}>
            Cancel
          </Button>
        </div>

        {dream && (
          <div className="pt-6">
            {confirmingDelete ? (
              <InlineConfirm
                message="Delete this dream?"
                onConfirm={async () => {
                  await deleteDream(dream.id);
                  goBack();
                }}
                onCancel={() => setConfirmingDelete(false)}
              />
            ) : (
              <Button type="button" variant="quiet" className="w-full" onClick={() => setConfirmingDelete(true)}>
                Delete dream
              </Button>
            )}
          </div>
        )}
      </form>
    </Screen>
  );
}
