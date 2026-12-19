/*
  Tiny event bus for "something happened" messages. The data layer calls
  notify() after a change succeeds; ToastHost (in the layout) shows it.
  No React in here, so it can be used from anywhere.
*/

export type ToastKind = "success" | "info" | "error";

export interface Toast {
  id: number;
  message: string;
  kind: ToastKind;
  /** When present the toast shows an Undo button that calls this. */
  undo?: () => void | Promise<void>;
}

export interface NotifyOptions {
  kind?: ToastKind;
  undo?: Toast["undo"];
}

type Listener = (toast: Toast) => void;

const listeners = new Set<Listener>();
let nextId = 1;

export function notify(message: string, options: NotifyOptions = {}): void {
  const toast: Toast = { id: nextId++, message, kind: options.kind ?? "success", undo: options.undo };
  listeners.forEach((listener) => listener(toast));
  // A tiny tap on phones that support it. Harmless elsewhere.
  if (toast.kind === "success" && typeof navigator !== "undefined" && "vibrate" in navigator) {
    try {
      navigator.vibrate(8);
    } catch {
      /* some browsers block it; no problem */
    }
  }
}

export function subscribeToasts(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
