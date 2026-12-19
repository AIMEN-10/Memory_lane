"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createPerson, deletePerson, updatePerson } from "@/lib/data";
import type { Person } from "@/lib/db/schema";
import { resizeImage } from "@/lib/image";
import { fromDateInputValue, toDateInputValue } from "@/lib/time";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Field, TextInput } from "@/components/ui/Field";
import { TagInput } from "@/components/ui/TagInput";
import { InlineConfirm } from "./InlineParts";
import { personHref } from "./useIdParam";

/** Used for both "Add person" and "Edit person". Pass `person` to edit. */
export function PersonForm({ person }: { person?: Person }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(person?.name ?? "");
  const [relation, setRelation] = useState(person?.relation ?? "");
  const [tags, setTags] = useState<string[]>(person?.tags ?? []);
  const [catchUp, setCatchUp] = useState(toDateInputValue(person?.nextCatchUpAt));
  const [photo, setPhoto] = useState<Blob | null>(person?.photo ?? null);
  const [photoDirty, setPhotoDirty] = useState(false);

  const [nameError, setNameError] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const onPickPhoto = async (file: File | undefined) => {
    if (!file) return;
    setPhotoError("");
    try {
      setPhoto(await resizeImage(file));
      setPhotoDirty(true);
    } catch {
      setPhotoError("That photo could not be used. Try a different one.");
    }
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    if (name.trim() === "") {
      setNameError("Add a name to save.");
      return;
    }
    setSaving(true);
    const nextCatchUpAt = fromDateInputValue(catchUp);

    if (person) {
      await updatePerson(person.id, {
        name,
        relation,
        tags,
        nextCatchUpAt: nextCatchUpAt ?? null,
        ...(photoDirty ? { photo } : {}),
      });
      router.replace(personHref(person.id));
    } else {
      const id = await createPerson({ name, relation, tags, photo, nextCatchUpAt });
      router.replace(personHref(id));
    }
  };

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <div className="flex items-center gap-4">
        <Avatar name={name || "?"} photo={photo ?? undefined} size="lg" />
        <div>
          <div className="flex gap-2">
            <Button type="button" variant="quiet" size="sm" onClick={() => fileRef.current?.click()}>
              {photo ? "Change photo" : "Add photo"}
            </Button>
            {photo && (
              <Button
                type="button"
                variant="quiet"
                size="sm"
                className="border-transparent bg-transparent"
                onClick={() => {
                  setPhoto(null);
                  setPhotoDirty(true);
                }}
              >
                Remove
              </Button>
            )}
          </div>
          {photoError && (
            <p role="alert" className="mt-2 text-callout">
              {photoError}
            </p>
          )}
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          aria-label="Choose a photo"
          onChange={(e) => {
            void onPickPhoto(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>

      <Field label="Name" htmlFor="person-name" error={nameError}>
        <TextInput
          id="person-name"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (nameError) setNameError("");
          }}
          autoComplete="off"
          autoCapitalize="words"
          aria-invalid={nameError ? true : undefined}
        />
      </Field>

      <Field label="How I know them" htmlFor="person-relation" hint="Optional. For example: college friend, Sara's brother.">
        <TextInput
          id="person-relation"
          value={relation}
          onChange={(e) => setRelation(e.target.value)}
          autoComplete="off"
        />
      </Field>

      <Field label="Tags" htmlFor="person-tags" hint="Optional. Press Enter or comma after each tag.">
        <TagInput id="person-tags" value={tags} onChange={setTags} />
      </Field>

      <Field label="Next catch-up" htmlFor="person-catchup" hint="Optional.">
        <TextInput
          id="person-catchup"
          type="date"
          value={catchUp}
          onChange={(e) => setCatchUp(e.target.value)}
        />
      </Field>

      <div className="flex gap-3 pt-2">
        <Button type="submit" disabled={saving} className="flex-1">
          Save
        </Button>
        <Button type="button" variant="quiet" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>

      {person && (
        <div className="pt-6">
          {confirmingDelete ? (
            <InlineConfirm
              message={`Delete ${person.name}? Their key points, notes and reminders are deleted too. Saved photos and clips stay.`}
              confirmLabel="Delete person"
              onConfirm={async () => {
                await deletePerson(person.id);
                router.replace("/people");
              }}
              onCancel={() => setConfirmingDelete(false)}
            />
          ) : (
            <Button
              type="button"
              variant="quiet"
              className="w-full"
              onClick={() => setConfirmingDelete(true)}
            >
              Delete person
            </Button>
          )}
        </div>
      )}
    </form>
  );
}
