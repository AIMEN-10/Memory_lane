import { db } from "../db/client";
import { formatDay, formatLongDate } from "../time";

export type SearchKind = "person" | "keyPoint" | "note" | "log" | "dream" | "reminder";

export interface SearchHit {
  id: string;
  kind: SearchKind;
  title: string;
  snippet: string;
  href: string;
  /** For sorting within a group, newest first. */
  at: number;
}

export const SEARCH_LABELS: Record<SearchKind, string> = {
  person: "People",
  keyPoint: "Key points",
  note: "Notes",
  log: "Daily log",
  dream: "Dreams",
  reminder: "Reminders",
};

const PER_GROUP = 8;

/** Every word typed must appear somewhere in the text (any order, any case). */
function matcher(query: string): (text: string) => boolean {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  return (text) => {
    const hay = text.toLowerCase();
    return terms.every((t) => hay.includes(t));
  };
}

const enc = encodeURIComponent;

export async function searchAll(query: string): Promise<SearchHit[]> {
  const q = query.trim();
  if (q.length === 0) return [];
  const match = matcher(q);
  const d = db();

  const [people, keyPoints, notes, logs, dreams, reminders] = await Promise.all([
    d.people.toArray(),
    d.keyPoints.toArray(),
    d.notes.toArray(),
    d.dailyLogs.toArray(),
    d.dreams.toArray(),
    d.reminders.toArray(),
  ]);
  const names = new Map(people.map((p) => [p.id, p.name]));
  const hits: SearchHit[] = [];

  for (const p of people) {
    if (match(`${p.name} ${p.relation} ${p.tags.join(" ")}`)) {
      hits.push({
        id: p.id,
        kind: "person",
        title: p.name,
        snippet: p.relation || p.tags.join(", "),
        href: `/people/view?id=${enc(p.id)}`,
        at: p.updatedAt,
      });
    }
  }
  for (const k of keyPoints) {
    if (match(`${names.get(k.personId) ?? ""} ${k.text}`)) {
      hits.push({
        id: k.id,
        kind: "keyPoint",
        title: names.get(k.personId) ?? "Someone",
        snippet: k.text,
        href: `/people/view?id=${enc(k.personId)}`,
        at: k.createdAt,
      });
    }
  }
  for (const n of notes) {
    if (match(`${names.get(n.personId) ?? ""} ${n.text}`)) {
      hits.push({
        id: n.id,
        kind: "note",
        title: `${names.get(n.personId) ?? "Someone"} · ${formatDay(n.createdAt)}`,
        snippet: n.text,
        href: `/people/view?id=${enc(n.personId)}`,
        at: n.createdAt,
      });
    }
  }
  for (const l of logs) {
    const tagged = l.personIds.map((id) => names.get(id) ?? "").join(" ");
    if (match(`${l.text} ${tagged}`)) {
      hits.push({
        id: l.id,
        kind: "log",
        title: formatLongDate(l.date),
        snippet: l.text,
        href: `/log/day?date=${enc(l.date)}`,
        at: l.createdAt,
      });
    }
  }
  for (const dr of dreams) {
    if (match(`${dr.text} ${dr.tags.join(" ")}`)) {
      hits.push({
        id: dr.id,
        kind: "dream",
        title: formatLongDate(dr.date),
        snippet: dr.text,
        href: `/dreams/edit?id=${enc(dr.id)}`,
        at: dr.createdAt,
      });
    }
  }
  for (const r of reminders) {
    if (match(`${r.personId ? (names.get(r.personId) ?? "") : ""} ${r.text}`)) {
      hits.push({
        id: r.id,
        kind: "reminder",
        title: r.personId ? (names.get(r.personId) ?? "Reminder") : "Reminder",
        snippet: r.text,
        href: `/reminders/edit?id=${enc(r.id)}`,
        at: r.dueAt,
      });
    }
  }

  // Newest first, at most a handful per group so one kind can't bury the rest.
  const counts = new Map<SearchKind, number>();
  return hits
    .sort((a, b) => b.at - a.at)
    .filter((h) => {
      const n = (counts.get(h.kind) ?? 0) + 1;
      counts.set(h.kind, n);
      return n <= PER_GROUP;
    });
}
