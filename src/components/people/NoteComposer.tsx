"use client";

import { useEffect, useRef, useState } from "react";
import { addNote } from "@/lib/data";
import { Button } from "@/components/ui/Button";
import { Field, TextArea } from "@/components/ui/Field";

interface NoteComposerProps {
  personId: string;
  id: string;
}

/** Write a note right after talking. Clears itself once saved. */
export function NoteComposer({ personId, id }: NoteComposerProps) {
  const [text, setText] = useState("");
  const [saved, setSaved] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => () => clearTimeout(timer.current), []);

  const empty = text.trim() === "";

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (empty) return;
        const value = text;
        setText("");
        await addNote(personId, value);
        setSaved(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setSaved(false), 2000);
      }}
    >
      <Field label="Add note after talking" htmlFor={id}>
        <TextArea
          id={id}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="What did you talk about?"
        />
      </Field>
      <div className="mt-3 flex items-center gap-3">
        <Button type="submit" disabled={empty}>
          Save note
        </Button>
        <p role="status" className="text-callout text-muted">
          {saved ? "Saved" : ""}
        </p>
      </div>
    </form>
  );
}
