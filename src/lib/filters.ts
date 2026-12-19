export interface MediaFilter {
  id: string;
  label: string;
  css: string;
}

/** Simple, non-destructive looks. Applied with CSS when a photo or clip is shown. */
export const MEDIA_FILTERS: readonly MediaFilter[] = [
  { id: "original", label: "Original", css: "none" },
  { id: "warm", label: "Warm", css: "sepia(0.3) saturate(1.2) contrast(1.05) brightness(1.03)" },
  { id: "cool", label: "Cool", css: "hue-rotate(-14deg) saturate(0.95) brightness(1.04) contrast(1.02)" },
  { id: "mono", label: "Mono", css: "grayscale(1) contrast(1.12)" },
  { id: "fade", label: "Fade", css: "contrast(0.88) brightness(1.1) saturate(0.8)" },
];

export function filterCss(id: string | undefined): string {
  return MEDIA_FILTERS.find((f) => f.id === id)?.css ?? "none";
}
