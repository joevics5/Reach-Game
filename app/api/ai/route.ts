import { NextRequest, NextResponse } from "next/server";
import { mockReply } from "@/lib/mock";
import { allow } from "@/lib/rate";
import { guardPlay } from "@/lib/sb";

export const runtime = "nodejs";
export const maxDuration = 60;

type Turn = { role: "user" | "assistant"; content: string };

const MAX_TURNS = 60;
const MAX_CHARS = 20_000;

function pickJson(text: string): unknown {
  const a = text.indexOf("{");
  const b = text.lastIndexOf("}");
  if (a < 0 || b <= a) throw new Error("no json");
  return JSON.parse(text.slice(a, b + 1));
}

function clean(raw: unknown): Turn[] | null {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > MAX_TURNS) return null;
  const out: Turn[] = [];
  let chars = 0;
  for (const t of raw) {
    if (!t || (t.role !== "user" && t.role !== "assistant") || typeof t.content !== "string") return null;
    chars += t.content.length;
    out.push({ role: t.role, content: t.content });
  }
  if (chars > MAX_CHARS || out[0].role !== "user" || out[out.length - 1].role !== "user") return null;
  return out;
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local"; // Cloudflare sets cf-connecting-ip; Vercel sets x-forwarded-for
  if (!allow(ip, Number(process.env.AI_RATE_LIMIT) || 120)) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }
  // With accounts on, every AI call needs a signed-in player and an active play (see /api/play).
  const denied = await guardPlay(req, {});
  if (denied) return NextResponse.json({ error: denied.error }, { status: denied.status });
  let body: { turns?: unknown; tier?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
  const turns = clean(body.turns);
  if (!turns) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  const review = body.tier === "default";

  // Gemini: up to two keys and three models. Each model is tried with key 1, then key 2; on a failure
  // (quota, outage, unknown model, empty or broken reply) it moves on to the next. A key the API rejects is skipped for the rest.
  const gkeys = [process.env.GEMINI_API_KEY, process.env.GEMINI_API_KEY_2].filter((k): k is string => !!k && k.trim().length > 0).map((k) => k.trim());
  if (gkeys.length) {
    // Same conversion as public/game/ai.js: the first turn is the character's rules (system instruction).
    let sys: string | null = null;
    const contents: { role: string; parts: { text: string }[] }[] = [];
    turns.forEach((t, i) => {
      if (i === 0 && t.role === "user" && turns.length > 1) { sys = t.content; return; }
      const role = t.role === "assistant" ? "model" : "user";
      const last = contents[contents.length - 1];
      if (last && last.role === role) last.parts.push({ text: t.content });
      else contents.push({ role, parts: [{ text: t.content }] });
    });
    const fromEnv = (v?: string) => (v || "").split(",").map((m) => m.trim()).filter(Boolean);
    const models = review
      ? fromEnv(process.env.GEMINI_MODELS_REVIEW).length ? fromEnv(process.env.GEMINI_MODELS_REVIEW) : ["gemini-3.8-flash", "gemini-3.6-flash", "gemini-3.5-flash-lite"]
      : fromEnv(process.env.GEMINI_MODELS_QUICK).length ? fromEnv(process.env.GEMINI_MODELS_QUICK) : ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-3.6-flash"];
    const gbody: Record<string, unknown> = { contents, generationConfig: { responseMimeType: "application/json", maxOutputTokens: review ? 8192 : 2048 } };
    if (sys) gbody.systemInstruction = { parts: [{ text: sys }] };
    const t0 = Date.now();
    const deadKeys = new Set<number>();
    let sawRate = false;
    for (const gmodel of models.slice(0, 3)) {
      for (let ki = 0; ki < gkeys.length; ki++) {
        if (deadKeys.has(ki)) continue;
        const left = 55_000 - (Date.now() - t0);
        if (left < 4_000) break;
        try {
          const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(gmodel)}:generateContent`, {
            method: "POST",
            headers: { "content-type": "application/json", "x-goog-api-key": gkeys[ki] },
            body: JSON.stringify(gbody),
            signal: AbortSignal.timeout(Math.min(left, 25_000)),
          });
          if (!r.ok) {
            if (r.status === 429) sawRate = true;
            if (r.status === 400 || r.status === 401 || r.status === 403) { if (r.status !== 400) deadKeys.add(ki); }
            console.error("gemini error", r.status, gmodel, "key", ki + 1, (await r.text()).slice(0, 200));
            continue;
          }
          const data = await r.json();
          const text: string = (data.candidates?.[0]?.content?.parts || []).map((c: { text?: string }) => c.text || "").join("");
          return NextResponse.json(pickJson(text), { headers: { "x-ai-mode": "live", "x-ai-model": gmodel, "x-ai-key": String(ki + 1) } });
        } catch (e) {
          console.error("gemini attempt failed", gmodel, "key", ki + 1, e instanceof Error ? e.message : e);
        }
      }
    }
    return NextResponse.json({ error: sawRate ? "rate_limited" : "upstream" }, { status: sawRate ? 429 : 502 });
  }

  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) {
    // Demo mode
    return NextResponse.json(mockReply(turns, review), { headers: { "x-ai-mode": "demo" } });
  }

  const model = review ? process.env.AI_MODEL_DEFAULT || "claude-sonnet-5-5" : process.env.AI_MODEL_QUICK || "claude-haiku-5-5";
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model, max_tokens: review ? 1400 : 600, temperature: review ? 0.3 : 0.9, messages: turns }),
      signal: AbortSignal.timeout(50_000),
    });
    if (r.status === 429) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
    if (!r.ok) {
      console.error("anthropic error", r.status, (await r.text()).slice(0, 300));
      return NextResponse.json({ error: "upstream" }, { status: 502 });
    }
    const data = await r.json();
    const text: string = (data.content || []).map((c: { type: string; text?: string }) => (c.type === "text" ? c.text : "")).join("");
    return NextResponse.json(pickJson(text), { headers: { "x-ai-mode": "live" } });
  } catch (e) {
    console.error("ai route failed", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "upstream" }, { status: 502 });
  }
}
