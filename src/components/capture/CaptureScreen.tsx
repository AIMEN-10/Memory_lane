"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { addMedia, usePeople } from "@/lib/data";
import { MEDIA_FILTERS, filterCss } from "@/lib/filters";
import { resizeImage } from "@/lib/image";
import { isDateKey, todayKey } from "@/lib/time";
import { useObjectUrl } from "@/lib/useObjectUrl";
import { cn } from "@/lib/cn";
import { BackLink } from "@/components/ui/BackLink";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Field, Select, TextInput } from "@/components/ui/Field";
import { IconButton } from "@/components/ui/IconButton";
import { FlipIcon, GridIcon } from "@/components/ui/icons";
import { IconLink } from "@/components/ui/IconLink";
import { PageHeader } from "@/components/ui/PageHeader";
import { Screen } from "@/components/ui/Screen";
import { Segmented } from "@/components/ui/Segmented";

const MAX_SECONDS = 10;
type Mode = "photo" | "video";
type Phase = "idle" | "starting" | "live" | "review";
interface Captured {
  blob: Blob;
  type: "image" | "video";
}

const VIDEO_TYPES = ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm", "video/mp4"];
const pickVideoType = (): string | undefined =>
  typeof MediaRecorder === "undefined" ? undefined : VIDEO_TYPES.find((t) => MediaRecorder.isTypeSupported(t));

const cameraSupported = (): boolean =>
  typeof navigator !== "undefined" && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== "undefined";

export function CaptureScreen() {
  const params = useSearchParams();
  const people = usePeople();

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval>>();
  const startedAt = useRef(0);

  const [mode, setMode] = useState<Mode>("photo");
  const [facing, setFacing] = useState<"user" | "environment">("environment");
  const [filter, setFilter] = useState("original");
  const [phase, setPhase] = useState<Phase>("idle");
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [captured, setCaptured] = useState<Captured | null>(null);
  const [message, setMessage] = useState("");
  const [canUseCamera, setCanUseCamera] = useState(true);

  const [personId, setPersonId] = useState("");
  const [date, setDate] = useState(todayKey());
  const [saving, setSaving] = useState(false);

  // Pre-select a person / day when opened from their page.
  useEffect(() => {
    const person = params.get("person");
    if (person) setPersonId(person);
    const day = params.get("date");
    if (isDateKey(day)) setDate(day);
    setCanUseCamera(cameraSupported());
  }, [params]);

  const stopStream = useCallback(() => {
    clearInterval(timerRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  // Always release the camera when leaving the screen.
  useEffect(() => stopStream, [stopStream]);

  const startStream = useCallback(
    async (nextMode: Mode, nextFacing: "user" | "environment") => {
      stopStream();
      setPhase("starting");
      setMessage("");
      const video: MediaTrackConstraints = { facingMode: nextFacing, width: { ideal: 1280 }, height: { ideal: 720 } };
      try {
        let stream: MediaStream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({ video, audio: nextMode === "video" });
        } catch (e) {
          // No microphone or it was refused: still allow a silent clip.
          if (nextMode === "video" && e instanceof DOMException && e.name !== "NotAllowedError") throw e;
          stream = await navigator.mediaDevices.getUserMedia({ video, audio: false });
        }
        streamRef.current = stream;
        const el = videoRef.current;
        if (el) {
          el.srcObject = stream;
          await el.play().catch(() => undefined);
        }
        setPhase("live");
      } catch (e) {
        setPhase("idle");
        setMessage(
          e instanceof DOMException && e.name === "NotAllowedError"
            ? "Camera access was blocked. Allow it in your browser's site settings, or choose a file instead."
            : "No camera could be started. You can choose a photo or clip from your device instead.",
        );
      }
    },
    [stopStream],
  );

  const changeMode = (next: Mode) => {
    setMode(next);
    if (phase === "live") void startStream(next, facing);
  };

  const flip = () => {
    const next = facing === "user" ? "environment" : "user";
    setFacing(next);
    void startStream(mode, next);
  };

  const takePhoto = () => {
    const el = videoRef.current;
    if (!el || !el.videoWidth) return;
    const scale = Math.min(1, 1600 / Math.max(el.videoWidth, el.videoHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(el.videoWidth * scale);
    canvas.height = Math.round(el.videoHeight * scale);
    canvas.getContext("2d")?.drawImage(el, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (blob) setCaptured({ blob, type: "image" });
        setPhase("review");
      },
      "image/jpeg",
      0.9,
    );
  };

  const stopRecording = useCallback(() => {
    clearInterval(timerRef.current);
    if (recorderRef.current && recorderRef.current.state !== "inactive") recorderRef.current.stop();
  }, []);

  const startRecording = () => {
    const stream = streamRef.current;
    if (!stream) return;
    const mimeType = pickVideoType();
    const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    chunksRef.current = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };
    recorder.onstop = () => {
      setRecording(false);
      const blob = new Blob(chunksRef.current, { type: recorder.mimeType || mimeType || "video/webm" });
      if (blob.size > 0) {
        setCaptured({ blob, type: "video" });
        setPhase("review");
      }
    };
    recorderRef.current = recorder;
    recorder.start();
    startedAt.current = Date.now();
    setElapsed(0);
    setRecording(true);
    timerRef.current = setInterval(() => {
      const seconds = (Date.now() - startedAt.current) / 1000;
      setElapsed(Math.min(seconds, MAX_SECONDS));
      if (seconds >= MAX_SECONDS) stopRecording();
    }, 100);
  };

  const onShutter = () => {
    if (mode === "photo") takePhoto();
    else if (recording) stopRecording();
    else startRecording();
  };

  /** Fallback for devices without a usable camera: pick a file instead. */
  const onPickFile = async (file: File | undefined) => {
    if (!file) return;
    setMessage("");
    try {
      if (file.type.startsWith("image/")) {
        setCaptured({ blob: await resizeImage(file, 1600), type: "image" });
      } else if (file.type.startsWith("video/")) {
        const seconds = await videoDuration(file);
        if (seconds > MAX_SECONDS + 0.5) {
          setMessage(`Clips can be up to ${MAX_SECONDS} seconds. Pick a shorter one.`);
          return;
        }
        setCaptured({ blob: file, type: "video" });
      } else {
        setMessage("Choose a photo or a short video.");
        return;
      }
      setPhase("review");
    } catch {
      setMessage("That file could not be used. Try a different one.");
    }
  };

  const onSave = async () => {
    if (!captured || saving) return;
    setSaving(true);
    await addMedia({
      blob: captured.blob,
      type: captured.type,
      date: isDateKey(date) ? date : todayKey(),
      personId: personId || null,
      filter,
    });
    setSaving(false);
    setCaptured(null);
    setMessage("Saved to your library.");
    if (streamRef.current) setPhase("live");
    else setPhase("idle");
  };

  const discard = () => {
    setCaptured(null);
    setPhase(streamRef.current ? "live" : "idle");
  };

  const previewUrl = useObjectUrl(captured?.blob);
  const live = phase === "live";
  const reviewing = phase === "review" && captured !== null;

  return (
    <Screen>
      <div className="mb-4">
        <BackLink href="/">Today</BackLink>
      </div>
      <PageHeader
        title="Capture"
        action={
          <IconLink href="/capture/library" label="Open library">
            <GridIcon />
          </IconLink>
        }
      />

      <div
        className="relative aspect-[3/4] w-full overflow-hidden rounded-card border border-line bg-sunken md:aspect-video"
        aria-live="polite"
      >
        {/* Live preview. The filter is applied with CSS; the saved original stays untouched. */}
        <video
          ref={videoRef}
          playsInline
          muted
          className={cn("h-full w-full object-cover", !live && "invisible")}
          style={{ filter: filterCss(filter), transform: facing === "user" ? "scaleX(-1)" : undefined }}
        />

        {reviewing && previewUrl && (
          <div className="absolute inset-0 bg-sunken">
            {captured.type === "image" ? (
              // eslint-disable-next-line @next/next/no-img-element -- local blob URL
              <img src={previewUrl} alt="Captured photo" className="h-full w-full object-cover" style={{ filter: filterCss(filter) }} />
            ) : (
              <video src={previewUrl} controls playsInline className="h-full w-full object-cover" style={{ filter: filterCss(filter) }} />
            )}
          </div>
        )}

        {!live && !reviewing && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center">
            {phase === "starting" ? (
              <p className="text-muted">Starting camera&hellip;</p>
            ) : (
              <>
                <p className="text-muted">
                  {canUseCamera ? "Take a photo or a clip of up to 10 seconds. Everything stays on this device." : "This browser can't open a camera."}
                </p>
                {canUseCamera && <Button onClick={() => void startStream(mode, facing)}>Start camera</Button>}
                <label className="inline-flex min-h-[44px] cursor-pointer items-center rounded-control border border-line bg-surface px-4 text-callout font-medium hover:bg-sunken">
                  Choose a file
                  <input
                    type="file"
                    accept="image/*,video/*"
                    className="sr-only"
                    onChange={(e) => {
                      void onPickFile(e.target.files?.[0]);
                      e.target.value = "";
                    }}
                  />
                </label>
              </>
            )}
          </div>
        )}

        {recording && (
          <div className="absolute inset-x-0 top-0 h-1 bg-black/20">
            <div className="h-full bg-accent" style={{ width: `${(elapsed / MAX_SECONDS) * 100}%` }} />
          </div>
        )}
      </div>

      <p role="status" className="mt-3 min-h-[1.5rem] text-callout text-muted">
        {message || (recording ? `Recording ${Math.ceil(elapsed)} / ${MAX_SECONDS}s` : "")}
      </p>

      <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:px-0" role="group" aria-label="Filter">
        {MEDIA_FILTERS.map((f) => (
          <Chip key={f.id} selected={filter === f.id} onClick={() => setFilter(f.id)}>
            {f.label}
          </Chip>
        ))}
      </div>

      {reviewing ? (
        <div className="mt-4 space-y-5">
          <Field label="Attach to" htmlFor="capture-person" hint="Optional.">
            <Select id="capture-person" value={personId} onChange={(e) => setPersonId(e.target.value)}>
              <option value="">No one in particular</option>
              {people?.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Day" htmlFor="capture-date">
            <TextInput id="capture-date" type="date" value={date} max={todayKey()} onChange={(e) => setDate(e.target.value)} />
          </Field>
          <div className="flex gap-3">
            <Button className="flex-1" onClick={() => void onSave()} disabled={saving}>
              Save
            </Button>
            <Button variant="quiet" onClick={discard}>
              Discard
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-4 space-y-5">
          <Segmented
            label="Capture mode"
            value={mode}
            onChange={changeMode}
            options={[
              { value: "photo", label: "Photo" },
              { value: "video", label: "Video" },
            ]}
          />
          <div className="flex items-center justify-between">
            <span className="w-11" />
            <button
              type="button"
              onClick={onShutter}
              disabled={!live}
              aria-label={mode === "photo" ? "Take photo" : recording ? "Stop recording" : "Start recording"}
              className="flex h-[72px] w-[72px] items-center justify-center rounded-full border-2 border-accent-text disabled:opacity-40"
            >
              <span
                className={cn(
                  "block bg-accent transition-all duration-calm ease-soft",
                  recording ? "h-6 w-6 rounded-md" : "h-14 w-14 rounded-full",
                )}
              />
            </button>
            <IconButton label="Switch camera" onClick={flip} disabled={!live || recording}>
              <FlipIcon />
            </IconButton>
          </div>
        </div>
      )}
    </Screen>
  );
}

function videoDuration(file: Blob): Promise<number> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const el = document.createElement("video");
    el.preload = "metadata";
    el.onloadedmetadata = () => {
      URL.revokeObjectURL(url);
      resolve(el.duration);
    };
    el.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("unreadable"));
    };
    el.src = url;
  });
}
