"use client";

import { useEffect, useState } from "react";
import {
  LOCK_NOW_EVENT,
  PIN_MAX,
  PIN_MIN,
  hasPasscode,
  isValidPin,
  removePasscode,
  setPasscode,
  verifyPasscode,
} from "@/lib/lock";
import { Button } from "@/components/ui/Button";
import { Field, TextInput } from "@/components/ui/Field";

type Mode = "idle" | "set" | "change" | "remove";

const pinProps = {
  type: "password",
  inputMode: "numeric" as const,
  pattern: "[0-9]*",
  autoComplete: "off",
  maxLength: PIN_MAX,
};

export function PasscodeSection() {
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<Mode>("idle");
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => setEnabled(hasPasscode()), []);

  const reset = () => {
    setMode("idle");
    setCurrent("");
    setNext("");
    setConfirm("");
    setError("");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setError("");
    setBusy(true);
    try {
      if (mode !== "set" && !(await verifyPasscode(current))) {
        setError("Your current passcode is not right.");
        return;
      }
      if (mode === "remove") {
        removePasscode();
        setEnabled(false);
        reset();
        return;
      }
      if (!isValidPin(next)) {
        setError(`Use ${PIN_MIN} to ${PIN_MAX} digits.`);
        return;
      }
      if (next !== confirm) {
        setError("The two passcodes don't match.");
        return;
      }
      await setPasscode(next);
      setEnabled(true);
      reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      <p className="text-callout text-muted">
        Ask for a passcode whenever the app opens, and after a minute in the background. It keeps casual snoopers
        out; your data is not encrypted on the device.
      </p>

      {mode === "idle" ? (
        enabled ? (
          <div className="flex flex-wrap gap-2">
            <Button variant="quiet" size="sm" onClick={() => window.dispatchEvent(new Event(LOCK_NOW_EVENT))}>
              Lock now
            </Button>
            <Button variant="quiet" size="sm" onClick={() => setMode("change")}>
              Change passcode
            </Button>
            <Button variant="quiet" size="sm" onClick={() => setMode("remove")}>
              Remove passcode
            </Button>
          </div>
        ) : (
          <Button variant="quiet" onClick={() => setMode("set")}>
            Set a passcode
          </Button>
        )
      ) : (
        <form onSubmit={submit} className="space-y-4 rounded-control bg-sunken p-4">
          {mode !== "set" && (
            <Field label="Current passcode" htmlFor="pin-current">
              <TextInput id="pin-current" value={current} onChange={(e) => setCurrent(e.target.value.replace(/\D/g, ""))} {...pinProps} />
            </Field>
          )}
          {mode !== "remove" && (
            <>
              <Field label="New passcode" htmlFor="pin-new" hint={`${PIN_MIN} to ${PIN_MAX} digits.`}>
                <TextInput id="pin-new" value={next} onChange={(e) => setNext(e.target.value.replace(/\D/g, ""))} {...pinProps} />
              </Field>
              <Field label="Repeat new passcode" htmlFor="pin-confirm">
                <TextInput id="pin-confirm" value={confirm} onChange={(e) => setConfirm(e.target.value.replace(/\D/g, ""))} {...pinProps} />
              </Field>
            </>
          )}
          <p role="alert" className="min-h-[1.25rem] text-callout">
            {error}
          </p>
          <div className="flex gap-2">
            <Button type="submit" size="sm" disabled={busy}>
              {mode === "remove" ? "Remove passcode" : "Save passcode"}
            </Button>
            <Button type="button" size="sm" variant="quiet" className="border-transparent bg-transparent" onClick={reset}>
              Cancel
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
