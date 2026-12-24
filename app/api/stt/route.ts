import { NextRequest, NextResponse } from "next/server";
import { allow } from "@/lib/rate";
import { guardPlay } from "@/lib/sb";

export const runtime = "nodejs";
export const maxDuration = 30;

const MAX_BYTES = 2_500_000; // about 2 minutes of compressed speech; a spoken turn is far shorter

/** Pro speech-to-text: the browser records a short clip and posts it here; Groq Whisper returns the text. The key never leaves the server. */
export async function POST(req: NextRequest) {
  const key = process.env.GROQ_API_KEY?.trim();
  if (!key) return NextResponse.json({ error: "stt_off" }, { status: 501 });
  const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (!allow("stt:" + ip, 60)) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  const denied = await guardPlay(req, {});
  if (denied) return NextResponse.json({ error: denied.error }, { status: denied.status });

  const type = req.headers.get("content-type") || "audio/webm";
  if (!/^audio\/(webm|ogg|mp4|mpeg|wav|x-m4a|m4a)/.test(type)) return NextResponse.json({ error: "bad_audio" }, { status: 400 });
  const buf = await req.arrayBuffer();
  if (buf.byteLength < 800 || buf.byteLength > MAX_BYTES) return NextResponse.json({ error: "bad_audio" }, { status: 400 });

  const ext = type.includes("ogg") ? "ogg" : type.includes("mp4") || type.includes("m4a") ? "m4a" : type.includes("wav") ? "wav" : type.includes("mpeg") ? "mp3" : "webm";
  const fd = new FormData();
  fd.append("file", new Blob([buf], { type }), `clip.${ext}`);
  fd.append("model", process.env.GROQ_STT_MODEL || "whisper-large-v3-turbo");
  fd.append("response_format", "json");
  fd.append("temperature", "0");
  fd.append("language", "en");
  try {
    const r = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", { method: "POST", headers: { authorization: `Bearer ${key}` }, body: fd });
    if (!r.ok) return NextResponse.json({ error: r.status === 429 ? "rate_limited" : "stt_failed" }, { status: r.status === 429 ? 429 : 502 });
    const j = await r.json();
    return NextResponse.json({ text: String(j.text || "").trim().slice(0, 280) });
  } catch {
    return NextResponse.json({ error: "stt_failed" }, { status: 502 });
  }
}
