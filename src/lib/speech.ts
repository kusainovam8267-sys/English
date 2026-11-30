"use client";

/**
 * Speech layer. Default provider is the browser Web Speech API (free, offline-ish).
 * Set NEXT_PUBLIC_SPEECH_PROVIDER=openai (and OPENAI_API_KEY on the server) to
 * route TTS/STT through /api/speech instead — the UI code doesn't change.
 */
const PROVIDER = process.env.NEXT_PUBLIC_SPEECH_PROVIDER === "openai" ? "server" : "browser";

let cachedVoice: SpeechSynthesisVoice | null = null;
let currentAudio: HTMLAudioElement | null = null;

function pickVoice(): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  if (cachedVoice) return cachedVoice;
  const voices = window.speechSynthesis.getVoices();
  const en = voices.filter((v) => v.lang.toLowerCase().startsWith("en"));
  cachedVoice =
    en.find((v) => /google us english|samantha|aria|jenny/i.test(v.name)) ??
    en.find((v) => v.lang === "en-US") ??
    en[0] ??
    null;
  return cachedVoice;
}

if (typeof window !== "undefined" && "speechSynthesis" in window) {
  window.speechSynthesis.onvoiceschanged = () => {
    cachedVoice = null;
    pickVoice();
  };
}

export function ttsSupported() {
  return typeof window !== "undefined" && ("speechSynthesis" in window || PROVIDER === "server");
}

export async function speak(text: string, opts: { rate?: number; lang?: string } = {}): Promise<void> {
  if (typeof window === "undefined") return;
  stopSpeaking();
  const rate = opts.rate ?? 1;
  const lang = opts.lang ?? "en-US";

  if (PROVIDER === "server" && lang.startsWith("en")) {
    try {
      const res = await fetch("/api/speech", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "tts", text, rate }),
      });
      if (res.ok && res.headers.get("content-type")?.startsWith("audio")) {
        const url = URL.createObjectURL(await res.blob());
        currentAudio = new Audio(url);
        await new Promise<void>((resolve) => {
          currentAudio!.onended = () => resolve();
          currentAudio!.onerror = () => resolve();
          currentAudio!.play().catch(() => resolve());
        });
        URL.revokeObjectURL(url);
        return;
      }
    } catch {
      /* fall through to browser TTS */
    }
  }

  if (!("speechSynthesis" in window)) return;
  await new Promise<void>((resolve) => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    u.rate = rate;
    if (lang.startsWith("en")) {
      const v = pickVoice();
      if (v) u.voice = v;
    } else {
      const v = window.speechSynthesis.getVoices().find((x) => x.lang.toLowerCase().startsWith(lang.slice(0, 2)));
      if (v) u.voice = v;
    }
    u.onend = () => resolve();
    u.onerror = () => resolve();
    window.speechSynthesis.speak(u);
  });
}

export function stopSpeaking() {
  if (typeof window === "undefined") return;
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }
}

/* ------------------------------ STT ------------------------------ */

// Minimal typing for the (still prefixed in some browsers) Web Speech recognition API.
interface RecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string; confidence: number }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
}

function getRecognitionCtor(): (new () => RecognitionLike) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => RecognitionLike; webkitSpeechRecognition?: new () => RecognitionLike };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function sttSupported(): boolean {
  if (PROVIDER === "server") return typeof navigator !== "undefined" && !!navigator.mediaDevices?.getUserMedia;
  return !!getRecognitionCtor();
}

export interface RecognitionHandle {
  stop(): void;
  result: Promise<{ transcript: string; alternatives: string[] }>;
}

/** Start listening. Resolves with the transcript when the user stops talking (or stop() is called). */
export function listen(lang = "en-US"): RecognitionHandle {
  if (PROVIDER === "server") return listenViaServer();

  const Ctor = getRecognitionCtor();
  if (!Ctor) {
    return { stop() {}, result: Promise.reject(new Error("not-supported")) };
  }
  const rec = new Ctor();
  rec.lang = lang;
  rec.interimResults = false;
  rec.maxAlternatives = 5;
  rec.continuous = false;
  let alternatives: string[] = [];
  const result = new Promise<{ transcript: string; alternatives: string[] }>((resolve, reject) => {
    rec.onresult = (e) => {
      const first = e.results[0];
      alternatives = Array.from(first).map((a) => a.transcript);
    };
    rec.onerror = (e) => {
      if (e.error === "no-speech") resolve({ transcript: "", alternatives: [] });
      else reject(new Error(e.error));
    };
    rec.onend = () => resolve({ transcript: alternatives[0] ?? "", alternatives });
  });
  // Some browsers never fire onend without a working mic: hard-stop and resolve empty.
  const safety = setTimeout(() => rec.stop(), 8000);
  const guarded = Promise.race([
    result,
    new Promise<{ transcript: string; alternatives: string[] }>((r) => setTimeout(() => r({ transcript: "", alternatives: [] }), 10000)),
  ]).finally(() => clearTimeout(safety));
  try {
    rec.start();
  } catch {
    return { stop() {}, result: Promise.reject(new Error("start-failed")) };
  }
  return {
    stop: () => {
      rec.stop();
      setTimeout(() => rec.abort(), 1500);
    },
    result: guarded,
  };
}

/** Record with MediaRecorder, send to /api/speech (Whisper). */
function listenViaServer(): RecognitionHandle {
  let recorder: MediaRecorder | null = null;
  let stopTimer: ReturnType<typeof setTimeout>;
  const result = (async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    recorder = new MediaRecorder(stream);
    const chunks: Blob[] = [];
    recorder.ondataavailable = (e) => chunks.push(e.data);
    const done = new Promise<void>((r) => (recorder!.onstop = () => r()));
    recorder.start();
    stopTimer = setTimeout(() => recorder?.state === "recording" && recorder.stop(), 6000);
    await done;
    stream.getTracks().forEach((t) => t.stop());
    const form = new FormData();
    form.append("mode", "stt");
    form.append("audio", new Blob(chunks, { type: recorder.mimeType || "audio/webm" }), "speech.webm");
    const res = await fetch("/api/speech", { method: "POST", body: form });
    const data = (await res.json()) as { transcript?: string; error?: string };
    if (!res.ok) throw new Error(data.error ?? "stt-failed");
    return { transcript: data.transcript ?? "", alternatives: data.transcript ? [data.transcript] : [] };
  })();
  return {
    stop: () => {
      clearTimeout(stopTimer);
      if (recorder?.state === "recording") recorder.stop();
    },
    result,
  };
}
