"use client";

import { useSearchParams } from "next/navigation";

/**
 * Person screens are static pages that read `?id=` on the device. That keeps
 * every route pre-renderable, so the whole app can be cached for offline use.
 */
export function useIdParam(): string | null {
  return useSearchParams().get("id");
}

export const personHref = (id: string) => `/people/view?id=${encodeURIComponent(id)}`;
export const meetHref = (id: string) => `/people/meet?id=${encodeURIComponent(id)}`;
export const editHref = (id: string) => `/people/edit?id=${encodeURIComponent(id)}`;
