// Live-voice relay: browser <-> this Worker <-> Meta Muse Realtime Voice.
// The browser never sees the Meta key. The Worker checks the player (Supabase token), their Elite plan and an active
// 'live' play, then opens the upstream socket, sends the handshake with the key, forwards allowed frames, and counts
// connected seconds into reach_plays.live_seconds (Meta bills per connected second).
// @ts-nocheck
import { accountsOn, userFrom, tierOf, svc, TIERS, LIVE } from "../lib/sb";

const MUSE_URL = () => (process.env.MUSE_WS_URL || "wss://api.meta.ai/v1/voice/realtime");
const MODEL = "muse-realtime-voice-1.0";
const ALLOWED = new Set(["input_audio_buffer.append", "input_audio_buffer.commit", "response.create", "response.cancel", "conversation.item.create"]);

const INSTRUCTIONS =
  "You are only the voice of a character in a practice-conversation game. You never decide what to say. " +
  "When a developer instruction starts with SAY:, speak exactly the quoted words, in a natural human tone, and add nothing. " +
  "When you hear the player speak and there is no SAY instruction, stay silent and wait.";

const hash = (s: string) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
const list = (v?: string) => (v || "").split(",").map((x) => x.trim()).filter(Boolean);
/** A stable voice per character name, from the comma lists in MUSE_VOICES_F / MUSE_VOICES_M (voice IDs come from Meta's table). */
function voiceFor(name: string, gender: string) {
  const l = list(gender === "woman" || gender === "female" ? process.env.MUSE_VOICES_F : process.env.MUSE_VOICES_M);
  return l.length ? l[hash(name) % l.length] : "";
}
const deepMerge = (a: any, b: any) => { for (const k of Object.keys(b || {})) a[k] = b[k] && typeof b[k] === "object" && !Array.isArray(b[k]) ? deepMerge(a[k] && typeof a[k] === "object" ? a[k] : {}, b[k]) : b[k]; return a; };

export function handshake(key: string, voice: string) {
  const session: any = {
    instructions: INSTRUCTIONS,
    audio: { input: { format: { type: "audio/pcm", rate: 24000 } }, output: { format: { type: "audio/pcm", rate: 24000 } } },
    max_output_tokens: 300,
  };
  if (voice) session.audio.output.voice = voice;
  // Settings that differ per account or that Meta changes (for example turn_detection) can be merged in without code: MUSE_SESSION_JSON.
  try { if (process.env.MUSE_SESSION_JSON) deepMerge(session, JSON.parse(process.env.MUSE_SESSION_JSON)); } catch { /* ignore bad JSON */ }
  return { authorization: { access_token: key }, model: MODEL, session };
}

/** Only these client frames reach Meta, and a developer instruction can only be short plain text. */
export function allowFrame(raw: string): boolean {
  if (typeof raw !== "string" || raw.length > 90_000) return false;
  let j: any; try { j = JSON.parse(raw); } catch { return false; }
  const type = j?.message?.type || j?.type;
  if (!ALLOWED.has(type)) return false;
  if (type === "conversation.item.create") {
    const item = j?.message?.item || j?.message;
    if (item?.role !== "developer") return false;
    const text = JSON.stringify(item.content || "");
    if (text.length > 1500) return false;
  }
  return true;
}

export async function handleLive(request: Request, env: any, ctx: any) {
  const key = process.env.MUSE_API_KEY;
  if (!key || !accountsOn()) return new Response("live_off", { status: 501 });
  const pair = new WebSocketPair();
  const [client, server] = Object.values(pair) as any[];
  server.accept();

  let state: "auth" | "connecting" | "ready" | "closed" = "auth";
  let upstream: any = null, uid = "", playId = "", base = 0, t0 = 0, tick: any = null, cap: any = null;
  let finish!: () => void; const finished = new Promise<void>((r) => (finish = r)); ctx.waitUntil(finished);
  const note = (o: any) => { try { server.send(JSON.stringify({ reach: o.reach, ...o })); } catch { /* */ } };

  const save = async () => {
    if (!uid || !playId || !t0) return;
    const secs = base + Math.max(0, Math.round((Date.now() - t0) / 1000));
    try { await svc(`reach_plays?id=eq.${playId}&user_id=eq.${uid}`, { method: "PATCH", body: JSON.stringify({ live_seconds: secs }) }); } catch { /* next tick retries */ }
  };
  const cleanup = async (code = 1000, reason = "") => {
    if (state === "closed") return; state = "closed";
    clearTimeout(authTimer); clearInterval(tick); clearTimeout(cap);
    try { upstream?.close(1000, "bye"); } catch { /* */ }
    await save();   // save before the client sees the close, so a voice change reads the right total
    try { server.close(code, reason.slice(0, 100)); } catch { /* */ }
    finish();
  };
  const authTimer = setTimeout(() => cleanup(4001, "auth_timeout"), 10_000);

  async function authenticate(raw: string) {
    let a: any; try { a = JSON.parse(raw); } catch { return cleanup(4001, "bad_auth"); }
    if (a?.reach !== "auth" || typeof a.token !== "string") return cleanup(4001, "bad_auth");
    playId = String(a.playId || "");
    if (!/^[0-9a-f-]{36}$/i.test(playId)) return cleanup(4002, "no_play");
    const u = await userFrom(new Request("https://x/", { headers: { authorization: "Bearer " + a.token } }));
    if (!u) return cleanup(4001, "sign_in");
    uid = u.id;
    const tier = await tierOf(uid);
    if (!((TIERS[tier]?.pools as any)?.live > 0)) return cleanup(4003, "not_elite");
    // The play must be this player's, active, and counted in the live pool.
    const pr = await svc(`reach_plays?id=eq.${playId}&user_id=eq.${uid}&status=eq.active&pool=eq.live&select=live_seconds`);
    const pl = pr.ok ? await pr.json() : [];
    if (!pl[0]) return cleanup(4002, "no_play");
    base = Number(pl[0].live_seconds) || 0;
    const d = new Date(), start = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1)).toISOString();
    const mr = await svc(`reach_plays?user_id=eq.${uid}&pool=eq.live&started_at=gte.${encodeURIComponent(start)}&select=live_seconds`);
    const rows = mr.ok ? await mr.json() : [];
    const monthUsed = rows.reduce((n: number, r: any) => n + (Number(r.live_seconds) || 0), 0);
    const left = Math.min(LIVE.secondsPerPlay - base, LIVE.minutesPerMonth * 60 - monthUsed);
    if (left <= 5) return cleanup(4004, "live_quota");

    const name = String(a.name || "").slice(0, 40), gender = a.gender === "woman" ? "woman" : "man";
    let ws: any;
    try {
      const r = await fetch(MUSE_URL().replace(/^ws/, "http"), { headers: { Upgrade: "websocket" } });
      ws = r.webSocket; if (!ws) throw new Error("no_ws");
    } catch { return cleanup(4005, "upstream_unreachable"); }
    ws.accept(); upstream = ws;
    ws.addEventListener("message", (e: any) => { if (state === "ready" && typeof e.data === "string") { try { server.send(e.data); } catch { /* */ } } });
    ws.addEventListener("close", (e: any) => cleanup(e.code === 1008 ? 4006 : 1000, "upstream_closed"));
    ws.addEventListener("error", () => cleanup(4005, "upstream_error"));
    ws.send(JSON.stringify(handshake(key!, voiceFor(name, gender))));
    t0 = Date.now(); state = "ready";
    tick = setInterval(save, 10_000);
    cap = setTimeout(() => { note({ reach: "limit" }); cleanup(4004, "live_quota"); }, left * 1000);
    note({ reach: "ready", left });
  }

  server.addEventListener("message", (e: any) => {
    const raw = e.data;
    if (state === "auth") { state = "connecting"; clearTimeout(authTimer); authenticate(raw).catch(() => cleanup(4005, "relay_error")); return; }
    if (state !== "ready") return;
    if (allowFrame(raw)) { try { upstream.send(raw); } catch { /* */ } }
  });
  server.addEventListener("close", () => cleanup());
  server.addEventListener("error", () => cleanup());
  return new Response(null, { status: 101, webSocket: client });
}
