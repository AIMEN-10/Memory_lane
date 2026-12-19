"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { addMedia, useAllMedia, usePeople } from "@/lib/data";
import { MAX_RECORDING_MS, formatDuration, pickAudioMime } from "@/lib/audio";
import { isDateKey, todayKey } from "@/lib/time";
import { useObjectUrl } from "@/lib/useObjectUrl";
import { cn } from "@/lib/cn";
import { MoreBack } from "@/components/more/MoreBack";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field, Select, TextInput } from "@/components/ui/Field";
import { MicIcon, StopIcon } from "@/components/ui/icons";
import { PageHeader } from "@/components/ui/PageHeader";
import { Screen } from "@/components/ui/Screen";
import { Section } from "@/components/ui/Section";
import { Skeleton } from "@/components/ui/Skeleton";
import { AudioList } from "./AudioList";

type Phase = "idle" | "recording" | "review";
interface Take {
  blob: Blob;
  durationMs: number;
}

function micErrorMessage(err: unknown): string {
  const name = err instanceof DOMException ? err.name : "";
  if (name === "NotAllowedError" || name === "SecurityError") {
    return "The microphone is blocked. Allow it in your browser's site settings, then try again.";
  }
  if (name === "NotFoundError" || name === "OverconstrainedError") return "No microphone was found on this device.";
  if (name === "NotReadableError") return "The microphone is being used by another app.";
  return "Could not start recording.";
}

export function RecorderScreen() {
  const params = useSearchParams();
  const people = usePeople();
  const all = useAllMedia();
  const recordings = useMemo(() => all?.filter((m) => m.type === "audio"), [all]);

  const [phase, setPhase] = useState<Phase>("idle");
  const [elapsed, setElapsed] = useState(0);
  const [level, setLevel] = useState(0);
  const [error, setError] = useState("");
  const [take, setTake] = useState<Take | null>(null);
  const [title, setTitle] = useState("");
  const [personId, setPersonId] = useState(params.get("person") ?? "");
  const [date, setDate] = useState("");
  const [saving, setSaving] = useState(false);

  const recorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const audioCtx = useRef<AudioContext | null>(null);
  const raf = useRef(0);
  const tick = useRef<ReturnType<typeof setInterval>>();
  const startedAt = useRef(0);
  const chunks = useRef<Blob[]>([]);
  const cancelled = useRef(false);

  useEffect(() => {
    const fromUrl = params.get("date");
    setDate(isDateKey(fromUrl) && fromUrl <= todayKey() ? fromUrl : todayKey());
  }, [params]);

  const releaseDevices = useCallback(() => {
    cancelAnimationFrame(raf.current);
    clearInterval(tick.current);
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    void audioCtx.current?.close().catch(() => undefined);
    audioCtx.current = null;
    setLevel(0);
  }, []);

  // Leaving the screen mid-recording discards it and frees the microphone.
  useEffect(
    () => () => {
      cancelled.current = true;
      if (recorder.current && recorder.current.state !== "inactive") recorder.current.stop();
      releaseDevices();
    },
    [releaseDevices],
  );

  const stop = useCallback(() => {
    if (recorder.current && recorder.current.state !== "inactive") recorder.current.stop();
  }, []);

  const start = async () => {
    setError("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Recording needs a secure connection (https) or localhost.");
      return;
    }
    const mimeType = pickAudioMime();
    if (!mimeType) {
      setError("This browser cannot record audio.");
      return;
    }

    try {
      const media = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.current = media;
      cancelled.current = false;
      chunks.current = [];

      // A live level meter, so you can see the microphone is hearing you.
      const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctx();
      audioCtx.current = ctx;
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      ctx.createMediaStreamSource(media).connect(analyser);
      const samples = new Uint8Array(analyser.fftSize);
      const loop = () => {
        analyser.getByteTimeDomainData(samples);
        let sum = 0;
        for (const s of samples) sum += ((s - 128) / 128) ** 2;
        setLevel(Math.min(1, Math.sqrt(sum / samples.length) * 4));
        raf.current = requestAnimationFrame(loop);
      };
      loop();

      const rec = new MediaRecorder(media, { mimeType });
      recorder.current = rec;
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.current.push(e.data);
      };
      rec.onstop = () => {
        const durationMs = Date.now() - startedAt.current;
        releaseDevices();
        if (cancelled.current) return;
        setTake({ blob: new Blob(chunks.current, { type: rec.mimeType || mimeType }), durationMs });
        setPhase("review");
      };

      startedAt.current = Date.now();
      rec.start(500);
      setElapsed(0);
      setPhase("recording");
      tick.current = setInterval(() => {
        const ms = Date.now() - startedAt.current;
        setElapsed(ms);
        if (ms >= MAX_RECORDING_MS) stop();
      }, 200);
    } catch (err) {
      releaseDevices();
      setError(micErrorMessage(err));
    }
  };

  const reset = () => {
    setTake(null);
    setTitle("");
    setPhase("idle");
    setElapsed(0);
  };

  const save = async () => {
    if (!take || saving) return;
    setSaving(true);
    try {
      await addMedia({
        blob: take.blob,
        type: "audio",
        date: isDateKey(date) ? date : todayKey(),
        personId: personId || null,
        title,
        durationMs: take.durationMs,
      });
      reset();
    } finally {
      setSaving(false);
    }
  };

  const recording = phase === "recording";

  return (
    <Screen>
      <MoreBack />
      <PageHeader title="Sound recorder" subtitle="Voice notes and sounds, saved on this device" />

      {phase !== "review" ? (
        <Card className="flex flex-col items-center gap-5 py-8 text-center">
          <p className="text-title font-semibold tabular-nums" aria-live="off">
            {formatDuration(elapsed)}
          </p>

          <div className="h-2 w-48 overflow-hidden rounded-full bg-sunken" aria-hidden="true">
            <div
              className="h-full rounded-full bg-accent transition-[width] duration-quick ease-soft"
              style={{ width: `${Math.round(level * 100)}%` }}
            />
          </div>

          <button
            type="button"
            onClick={recording ? stop : start}
            aria-label={recording ? "Stop recording" : "Start recording"}
            className={cn(
              "flex h-20 w-20 items-center justify-center rounded-full text-accent-ink transition-colors duration-quick ease-soft",
              "bg-accent active:opacity-90",
            )}
          >
            {recording ? <StopIcon className="h-8 w-8" /> : <MicIcon className="h-8 w-8" />}
          </button>

          <p role="status" className="min-h-[1.5rem] text-callout text-muted">
            {error ||
              (recording
                ? `Recording. Tap to stop (up to ${MAX_RECORDING_MS / 60000} minutes).`
                : "Tap the microphone to start.")}
          </p>
        </Card>
      ) : (
        take && <ReviewCard take={take} title={title} setTitle={setTitle} personId={personId} setPersonId={setPersonId} date={date} setDate={setDate} people={people} saving={saving} onSave={save} onDiscard={reset} />
      )}

      <Section title="Saved recordings">
        {recordings === undefined ? (
          <Skeleton className="mt-3 h-16 w-full" />
        ) : recordings.length === 0 ? (
          <EmptyState>No recordings yet.</EmptyState>
        ) : (
          <div className="mt-2">
            <AudioList items={recordings} />
          </div>
        )}
      </Section>
    </Screen>
  );
}

function ReviewCard({
  take,
  title,
  setTitle,
  personId,
  setPersonId,
  date,
  setDate,
  people,
  saving,
  onSave,
  onDiscard,
}: {
  take: Take;
  title: string;
  setTitle: (v: string) => void;
  personId: string;
  setPersonId: (v: string) => void;
  date: string;
  setDate: (v: string) => void;
  people: Array<{ id: string; name: string }> | undefined;
  saving: boolean;
  onSave: () => void;
  onDiscard: () => void;
}) {
  const url = useObjectUrl(take.blob);

  return (
    <Card className="space-y-5">
      <p className="text-headline font-semibold">Listen, then save</p>
      {url && <audio controls src={url} aria-label="Your new recording" className="w-full" />}
      <p className="text-caption text-faint">Length {formatDuration(take.durationMs)}</p>

      <Field label="Title" htmlFor="rec-title" hint="Optional.">
        <TextInput id="rec-title" value={title} onChange={(e) => setTitle(e.target.value)} autoComplete="off" />
      </Field>
      <Field label="Attach to" htmlFor="rec-person" hint="Optional.">
        <Select id="rec-person" value={personId} onChange={(e) => setPersonId(e.target.value)}>
          <option value="">No one in particular</option>
          {people?.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Day" htmlFor="rec-date">
        <TextInput id="rec-date" type="date" value={date} max={todayKey()} onChange={(e) => setDate(e.target.value)} />
      </Field>

      <div className="flex gap-3">
        <Button className="flex-1" onClick={onSave} disabled={saving}>
          Save recording
        </Button>
        <Button variant="quiet" onClick={onDiscard}>
          Discard
        </Button>
      </div>
    </Card>
  );
}
