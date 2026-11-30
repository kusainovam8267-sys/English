import { NextResponse } from "next/server";

export const runtime = "nodejs";

/**
 * Server-side speech provider (optional).
 *  - POST JSON  { mode: "tts", text, rate }  → audio/mpeg   (OpenAI TTS)
 *  - POST form  mode=stt, audio=<file>       → { transcript } (OpenAI Whisper)
 * When SPEECH_PROVIDER != "openai" or no key is set, returns 501 and the client
 * keeps using the browser Web Speech API.
 */
function enabled() {
  return process.env.SPEECH_PROVIDER === "openai" && !!process.env.OPENAI_API_KEY;
}

export async function POST(req: Request) {
  if (!enabled()) {
    return NextResponse.json({ error: "server speech provider not configured; use browser Web Speech API" }, { status: 501 });
  }
  const key = process.env.OPENAI_API_KEY!;
  const type = req.headers.get("content-type") ?? "";

  if (type.includes("application/json")) {
    const { text, rate } = (await req.json()) as { text?: string; rate?: number };
    if (!text) return NextResponse.json({ error: "text required" }, { status: 400 });
    const res = await fetch("https://api.openai.com/v1/audio/speech", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({ model: "gpt-4o-mini-tts", voice: "alloy", input: text.slice(0, 600), speed: rate ?? 1, response_format: "mp3" }),
    });
    if (!res.ok) return NextResponse.json({ error: "tts failed" }, { status: 502 });
    return new Response(res.body, { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "public, max-age=86400" } });
  }

  if (type.includes("multipart/form-data")) {
    const form = await req.formData();
    const audio = form.get("audio");
    if (!(audio instanceof Blob)) return NextResponse.json({ error: "audio required" }, { status: 400 });
    if (audio.size > 5_000_000) return NextResponse.json({ error: "audio too large" }, { status: 413 });
    const out = new FormData();
    out.append("file", audio, "speech.webm");
    out.append("model", "whisper-1");
    out.append("language", "en");
    const res = await fetch("https://api.openai.com/v1/audio/transcriptions", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}` },
      body: out,
    });
    if (!res.ok) return NextResponse.json({ error: "stt failed" }, { status: 502 });
    const data = (await res.json()) as { text?: string };
    return NextResponse.json({ transcript: data.text ?? "" });
  }

  return NextResponse.json({ error: "unsupported content type" }, { status: 415 });
}
