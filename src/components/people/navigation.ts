"use client";

import { useRouter } from "next/navigation";

/** Go back where the person came from; fall back to a sensible screen on a fresh launch. */
export function useGoBack(fallback: string): () => void {
  const router = useRouter();
  return () => {
    if (window.history.length > 1) router.back();
    else router.replace(fallback);
  };
}
