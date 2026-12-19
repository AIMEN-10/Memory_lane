/**
 * Six soft colours used to tell areas of the app apart (stat tiles, shortcuts,
 * menu icons). Class names are written out in full so Tailwind can see them.
 */
export interface Tint {
  /** Tinted square behind an icon. */
  chip: string;
}

export const TINTS = {
  rose: { chip: "bg-tint-rose/15 text-tint-rose" },
  indigo: { chip: "bg-tint-indigo/15 text-tint-indigo" },
  teal: { chip: "bg-tint-teal/15 text-tint-teal" },
  violet: { chip: "bg-tint-violet/15 text-tint-violet" },
  amber: { chip: "bg-tint-amber/15 text-tint-amber" },
  sky: { chip: "bg-tint-sky/15 text-tint-sky" },
} as const satisfies Record<string, Tint>;

export type TintName = keyof typeof TINTS;

const ORDER: TintName[] = ["indigo", "rose", "teal", "violet", "amber", "sky"];

/** A stable tint for the nth item in a list. */
export function tintAt(index: number): Tint {
  return TINTS[ORDER[index % ORDER.length]];
}
