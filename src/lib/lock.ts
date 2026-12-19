import { base64ToBytes, bytesToBase64 } from "./base64";
import { notify } from "./feedback";

/*
  Optional passcode. Only a salted PBKDF2-SHA-256 hash is stored, never the
  passcode itself. This keeps casual access out; it does not encrypt the data.
*/

const KEY = "ml-lock";
const ITERATIONS = 150_000;
export const PIN_MIN = 4;
export const PIN_MAX = 8;

interface LockRecord {
  salt: string;
  hash: string;
  iterations: number;
  length: number;
}

export function isValidPin(pin: string): boolean {
  return /^\d+$/.test(pin) && pin.length >= PIN_MIN && pin.length <= PIN_MAX;
}

function read(): LockRecord | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as LockRecord) : null;
  } catch {
    return null;
  }
}

export const hasPasscode = (): boolean => read() !== null;
export const passcodeLength = (): number | null => read()?.length ?? null;

async function derive(pin: string, salt: Uint8Array, iterations: number): Promise<Uint8Array> {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) throw new Error("A passcode needs a secure connection (https or localhost).");
  const key = await subtle.importKey("raw", new TextEncoder().encode(pin), "PBKDF2", false, ["deriveBits"]);
  const bits = await subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: salt as BufferSource, iterations }, key, 256);
  return new Uint8Array(bits);
}

function equal(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

export async function setPasscode(pin: string): Promise<void> {
  if (!isValidPin(pin)) throw new Error(`Use ${PIN_MIN} to ${PIN_MAX} digits.`);
  const salt = globalThis.crypto.getRandomValues(new Uint8Array(16));
  const hash = await derive(pin, salt, ITERATIONS);
  const record: LockRecord = {
    salt: bytesToBase64(salt),
    hash: bytesToBase64(hash),
    iterations: ITERATIONS,
    length: pin.length,
  };
  localStorage.setItem(KEY, JSON.stringify(record));
  notify("Passcode turned on");
}

export async function verifyPasscode(pin: string): Promise<boolean> {
  const record = read();
  if (!record) return true;
  const hash = await derive(pin, base64ToBytes(record.salt), record.iterations);
  return equal(hash, base64ToBytes(record.hash));
}

export function removePasscode(): void {
  localStorage.removeItem(KEY);
  notify("Passcode turned off", { kind: "info" });
}

/** Auto-lock after the app has been in the background this long. */
export const AUTO_LOCK_MS = 60_000;
export const LOCK_NOW_EVENT = "ml-lock-now";
