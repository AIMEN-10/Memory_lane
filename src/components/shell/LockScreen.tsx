"use client";

import { useEffect, useRef, useState } from "react";
import { eraseAllData } from "@/lib/backup";
import { passcodeLength, removePasscode, verifyPasscode } from "@/lib/lock";
import { Button } from "@/components/ui/Button";
import { TextInput } from "@/components/ui/Field";
import { InlineConfirm } from "@/components/people/InlineParts";

const FREE_ATTEMPTS = 5;

export function LockScreen({ onUnlock }: { onUnlock: () => void }) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [failures, setFailures] = useState(0);
  const [waitUntil, setWaitUntil] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [confirmingReset, setConfirmingReset] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const length = passcodeLength();

  useEffect(() => inputRef.current?.focus(), []);

  // Tick while a wait is active so the message counts down.
  useEffect(() => {
    if (waitUntil <= Date.now()) return;
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, [waitUntil]);

  const waitSeconds = Math.max(0, Math.ceil((waitUntil - now) / 1000));

  const attempt = async (value: string) => {
    if (busy || waitSeconds > 0 || value.length === 0) return;
    setBusy(true);
    setError("");
    try {
      if (await verifyPasscode(value)) {
        onUnlock();
        return;
      }
      const next = failures + 1;
      setFailures(next);
      setPin("");
      setError("That passcode is not right.");
      if (next >= FREE_ATTEMPTS) {
        // 30s, 60s, 120s ... after five misses.
        const seconds = 30 * 2 ** (next - FREE_ATTEMPTS);
        setWaitUntil(Date.now() + seconds * 1000);
        setNow(Date.now());
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not check the passcode.");
    } finally {
      setBusy(false);
      inputRef.current?.focus();
    }
  };

  return (
    <div className="flex min-h-dvh items-center justify-center bg-canvas px-5">
      <form
        className="w-full max-w-xs space-y-5 rounded-card border border-hairline border-line bg-surface p-6 text-center shadow-lift"
        onSubmit={(e) => {
          e.preventDefault();
          void attempt(pin);
        }}
      >
        <span
          aria-hidden="true"
          className="mx-auto flex h-14 w-14 items-center justify-center rounded-[18px] bg-accent-gradient text-accent-ink shadow-glow"
        >
          <svg viewBox="0 0 24 24" className="h-7 w-7" fill="currentColor">
            <path d="M12 20.5s-7.5-4.6-7.5-10.4a4.3 4.3 0 0 1 7.5-2.8 4.3 4.3 0 0 1 7.5 2.8c0 5.8-7.5 10.4-7.5 10.4Z" />
          </svg>
        </span>
        <h1 className="font-display text-title font-semibold">Memory Lane</h1>
        <label htmlFor="unlock-pin" className="block text-body text-muted">
          Enter your passcode
        </label>
        <TextInput
          ref={inputRef}
          id="unlock-pin"
          type="password"
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete="off"
          maxLength={8}
          value={pin}
          disabled={waitSeconds > 0}
          onChange={(e) => {
            const value = e.target.value.replace(/\D/g, "");
            setPin(value);
            if (length !== null && value.length === length) void attempt(value);
          }}
          className="text-center text-headline tracking-[0.4em]"
        />
        <p role="alert" className="min-h-[1.5rem] text-callout">
          {waitSeconds > 0 ? `Too many tries. Wait ${waitSeconds}s.` : error}
        </p>
        <Button type="submit" className="w-full" disabled={busy || waitSeconds > 0 || pin.length === 0}>
          Unlock
        </Button>

        {confirmingReset ? (
          <div className="text-left">
            <InlineConfirm
              message="Erase everything on this device and remove the passcode? You can restore from a backup file afterwards."
              confirmLabel="Erase and reset"
              onConfirm={async () => {
                await eraseAllData();
                removePasscode();
                onUnlock();
              }}
              onCancel={() => setConfirmingReset(false)}
            />
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmingReset(true)}
            className="min-h-[44px] text-callout text-muted underline-offset-4 hover:underline"
          >
            Forgot passcode?
          </button>
        )}
      </form>
    </div>
  );
}
