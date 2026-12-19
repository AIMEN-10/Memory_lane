/**
 * Random id that also works on plain-http pages (e.g. testing over the local
 * network), where `crypto.randomUUID` is unavailable.
 */
export function newId(): string {
  const c = globalThis.crypto;
  if (typeof c.randomUUID === "function") return c.randomUUID();
  const bytes = c.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}
