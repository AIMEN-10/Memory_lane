interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

let deferred: BeforeInstallPromptEvent | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

/** Call once at startup: the install event fires early, before Settings opens. */
export function captureInstallPrompt(): void {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferred = e as BeforeInstallPromptEvent;
    emit();
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    emit();
  });
}

export function subscribeInstall(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const canPromptInstall = (): boolean => deferred !== null;

export async function promptInstall(): Promise<"accepted" | "dismissed" | "unavailable"> {
  if (!deferred) return "unavailable";
  const event = deferred;
  deferred = null;
  emit();
  await event.prompt();
  return (await event.userChoice).outcome;
}

export function isStandalone(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export function isIos(): boolean {
  return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

/** Ask the browser not to evict our data when the device is low on space. */
export async function requestPersistence(): Promise<boolean> {
  try {
    if (!navigator.storage?.persist) return false;
    return (await navigator.storage.persisted()) || (await navigator.storage.persist());
  } catch {
    return false;
  }
}

export async function storageEstimate(): Promise<{ usage: number; quota: number } | null> {
  try {
    const { usage, quota } = await navigator.storage.estimate();
    return usage !== undefined && quota !== undefined ? { usage, quota } : null;
  } catch {
    return null;
  }
}

let waitingWorker: ServiceWorker | null = null;
let applyingUpdate = false;
const updateListeners = new Set<() => void>();
const emitUpdate = () => updateListeners.forEach((l) => l());

export function subscribeUpdate(listener: () => void): () => void {
  updateListeners.add(listener);
  return () => updateListeners.delete(listener);
}

export const updateReady = (): boolean => waitingWorker !== null;

/** Switch to the downloaded version; the page reloads once it takes over. */
export function applyUpdate(): void {
  applyingUpdate = true;
  waitingWorker?.postMessage({ type: "SKIP_WAITING" });
}

export function registerServiceWorker(): void {
  if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
  const build = process.env.NEXT_PUBLIC_BUILD_ID ?? "dev";

  // Reload only when the person asked for the update (the very first install
  // also changes the controller, and must not reload anything).
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (applyingUpdate) window.location.reload();
  });

  navigator.serviceWorker
    .register(`/sw.js?v=${build}`, { scope: "/" })
    .then((registration) => {
      const markWaiting = (worker: ServiceWorker | null) => {
        if (worker && navigator.serviceWorker.controller) {
          waitingWorker = worker;
          emitUpdate();
        }
      };
      markWaiting(registration.waiting);
      registration.addEventListener("updatefound", () => {
        const installing = registration.installing;
        installing?.addEventListener("statechange", () => {
          if (installing.state === "installed") markWaiting(installing);
        });
      });
      // Look for a new version whenever the app comes back to the front.
      document.addEventListener("visibilitychange", () => {
        if (!document.hidden) void registration.update().catch(() => undefined);
      });
    })
    .catch(() => {
      /* offline support is a bonus; the app still works without it */
    });
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let i = 0;
  while (value >= 1024 && i < units.length - 1) {
    value /= 1024;
    i++;
  }
  return `${value.toFixed(value < 10 ? 1 : 0)} ${units[i]}`;
}
