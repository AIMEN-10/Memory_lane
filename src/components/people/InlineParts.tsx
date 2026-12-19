"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { TextArea } from "@/components/ui/Field";

/** Two-step delete that stays in the page (no browser dialogs). */
export function InlineConfirm({
  message,
  confirmLabel = "Delete",
  onConfirm,
  onCancel,
}: {
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div role="alert" className="mt-2 rounded-control bg-sunken p-4">
      <p className="mb-3 text-callout">{message}</p>
      <div className="flex gap-2">
        <Button size="sm" variant="quiet" onClick={onConfirm}>
          {confirmLabel}
        </Button>
        <Button size="sm" variant="quiet" onClick={onCancel} className="border-transparent bg-transparent">
          Keep
        </Button>
      </div>
    </div>
  );
}

/** Small editor that replaces a piece of text in place. */
export function InlineEditor({
  initial,
  label,
  onSave,
  onCancel,
}: {
  initial: string;
  label: string;
  onSave: (text: string) => Promise<void> | void;
  onCancel: () => void;
}) {
  const [text, setText] = useState(initial);
  const [saving, setSaving] = useState(false);
  const empty = text.trim() === "";

  return (
    <form
      className="mt-1"
      onSubmit={async (e) => {
        e.preventDefault();
        if (empty || saving) return;
        setSaving(true);
        await onSave(text);
      }}
    >
      <TextArea
        aria-label={label}
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="min-h-[5.5rem]"
        autoFocus
      />
      <div className="mt-2 flex gap-2">
        <Button type="submit" size="sm" disabled={empty || saving}>
          Save
        </Button>
        <Button type="button" size="sm" variant="quiet" onClick={onCancel} className="border-transparent bg-transparent">
          Cancel
        </Button>
      </div>
    </form>
  );
}
