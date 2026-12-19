"use client";

import { useState } from "react";
import { normalizeTags } from "@/lib/tags";
import { controlClass } from "./Field";
import { cn } from "@/lib/cn";

interface TagInputProps {
  id: string;
  value: string[];
  onChange: (tags: string[]) => void;
}

/** Type a tag, press Enter or comma to add it. Tap a tag to remove it. */
export function TagInput({ id, value, onChange }: TagInputProps) {
  const [draft, setDraft] = useState("");

  const commit = () => {
    if (!draft.trim()) return;
    onChange(normalizeTags([...value, ...draft.split(",")]));
    setDraft("");
  };

  return (
    <div className={cn(
        controlClass,
        "flex min-h-[52px] flex-wrap items-center gap-2 py-2",
        "focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent-text",
      )}>
      {value.map((tag) => (
        <button
          key={tag}
          type="button"
          onClick={() => onChange(value.filter((t) => t !== tag))}
          aria-label={`Remove tag ${tag}`}
          className="rounded-full bg-accent-soft px-3 py-1 text-callout text-accent-text"
        >
          {tag} <span aria-hidden="true">&times;</span>
        </button>
      ))}
      <input
        id={id}
        value={draft}
        onChange={(e) => {
          const next = e.target.value;
          if (next.includes(",")) {
            onChange(normalizeTags([...value, ...next.split(",")]));
            setDraft("");
          } else {
            setDraft(next);
          }
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            commit();
          } else if (e.key === "Backspace" && draft === "" && value.length > 0) {
            onChange(value.slice(0, -1));
          }
        }}
        onBlur={commit}
        enterKeyHint="done"
        placeholder={value.length === 0 ? "family, college, work" : ""}
        className="min-w-[8ch] flex-1 bg-transparent py-1 text-body text-ink outline-none"
      />
    </div>
  );
}
