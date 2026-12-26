// Live-voice relay: browser <-> this Worker <-> Meta Muse Realtime Voice.
// The browser never sees the Meta key. The Worker checks the player (Supabase token), their Elite plan and an active
// 'live' play, then opens the upstream socket, sends the handshake with the key, forwards allowed frames, and counts
// connected seconds into reach_plays.live_seconds (Meta bills per connected second).
// @ts-nocheck
import { accountsOn, userFrom, tierOf, svc, TIERS, LIVE } from "../lib/sb";

// Two voice providers, chosen by LIVE_PROVIDER ("muse" default, or "qwen"). Both only hear and speak; the game's own engine writes the lines.
//  muse: Meta Muse Realtime Voice, billed per connected second, key MUSE_API_KEY, server-side turn detection, SAY as a `developer` item.
//  qwen: Alibaba Qwen Audio 3.1 Realtime Flash, billed per token, key QWEN_API_KEY, push-to-talk (the browser detects the end of speech
//        and commits), SAY as a `user` text item, mic 16 kHz in / voice 24 kHz out. Endpoint: QWEN_WS_URL, else QWEN_WORKSPACE_ID, else dashscope-intl.
export type Provider = "muse" | "qwen";
export const providerName = (): Provider => ((process.env.LIVE_PROVIDER || "muse").toLowerCase() === "qwen" ? "qwen" : "muse");
export const providerKey = (p: Provider = providerName()) => (p === "qwen" ? (process.env.QWEN_API_KEY || process.env.DASHSCOPE_API_KEY) : process.env.MUSE_API_KEY) || "";

const MUSE_URL = () => (process.env.MUSE_WS_URL || "wss://api.meta.ai/v1/voice/realtime");
const MODEL = "muse-realtime-voice-1.0";
const QWEN_MODEL = () => process.env.QWEN_MODEL || "qwen-audio-3.1-realtime-flash";
export function qwenUrl() {
  let u = process.env.QWEN_WS_URL
    || (process.env.QWEN_WORKSPACE_ID ? `wss://${process.env.QWEN_WORKSPACE_ID}.ap-southeast-1.maas.aliyuncs.com/api-ws/v1/realtime` : "wss://dashscope-intl.aliyuncs.com/api-ws/v1/realtime");
  if (!/[?&]model=/.test(u)) u += (u.includes("?") ? "&" : "?") + "model=" + encodeURIComponent(QWEN_MODEL());   // a second ?model= makes Alibaba answer 1007
  return u;
}
const ALLOWED: Record<Provider, Set<string>> = {
  muse: new Set(["input_audio_buffer.append", "input_audio_buffer.commit", "response.create", "response.cancel", "conversation.item.create"]),
  qwen: new Set(["input_audio_buffer.append", "input_audio_buffer.commit", "input_audio_buffer.clear", "response.create", "response.cancel", "conversation.item.create"]),
};

const INSTRUCTIONS =
  "You are only the voice of a character in a practice-conversation game. You never decide what to say. " +
  "When a developer instruction starts with SAY:, speak exactly the quoted words, in a natural human tone, and add nothing. " +
  "When you hear the player speak and there is no SAY instruction, stay silent and wait.";
const QWEN_INSTRUCTIONS =
  "You are only the voice of a character in a practice-conversation game. You never decide what to say. " +
  "When a user message starts with SAY:, speak exactly the quoted words, in a natural human tone, and add nothing: no greeting, no comment, no extra words. " +
  "Audio from the player is only context. Never answer it yourself.";

const hash = (s: string) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
const list = (v?: string) => (v || "").split(",").map((x) => x.trim()).filter(Boolean);
/** A stable voice per character name, from the comma lists in MUSE_VOICES_F / _M or QWEN_VOICES_F / _M (voice IDs come from the provider's table). */
function voiceFor(name: string, gender: string, p: Provider = "muse") {
  const f = gender === "woman" || gender === "female", pre = p === "qwen" ? "QWEN" : "MUSE";
  const l = list(process.env[`${pre}_VOICES_${f ? "F" : "M"}`]);
  if (l.length) return l[hash(name) % l.length];
  return p === "qwen" ? "longanqian_v3.1" : "";   // the one Qwen voice Alibaba's page names; Muse falls back to its own default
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

/** The Qwen session settings: push-to-talk (no turn detection), instructions, and the voice, which Alibaba only accepts in the first update. */
export function qwenSessionUpdate(voice: string) {
  const session: any = {
    modalities: ["audio", "text"], voice, instructions: QWEN_INSTRUCTIONS,
    input_audio_format: "pcm", output_audio_format: "pcm", turn_detection: null,
  };
  try { if (process.env.QWEN_SESSION_JSON) deepMerge(session, JSON.parse(process.env.QWEN_SESSION_JSON)); } catch { /* ignore bad JSON */ }
  return { type: "session.update", session };
}

/** Only these client frames reach the provider, and the instruction item can only be short plain text starting with SAY: . */
export function allowFrame(raw: string, p: Provider = "muse"): boolean {
  if (typeof raw !== "string" || raw.length > 90_000) return false;
  let j: any; try { j = JSON.parse(raw); } catch { return false; }
  const type = j?.message?.type || j?.type;
  if (!ALLOWED[p].has(type)) return false;
  if (type === "conversation.item.create") {
    if (p === "qwen") {
      const item = j?.item;
      if (item?.type !== "message" || item?.role !== "user" || !Array.isArray(item.content) || item.content.length !== 1) return false;
      const c = item.content[0];
      if (c?.type !== "input_text" || typeof c.text !== "string" || !c.text.startsWith("SAY: ") || c.text.length > 1500) return false;
      return true;
    }
    const item = j?.message?.item || j?.message;
    if (item?.role !== "developer") return false;
    const text = JSON.stringify(item.content || "");
    if (text.length > 1500) return false;
  }
  return true;
}

export async function handleLive(request: Request, env: any, ctx: any) {
  const prov = providerName(), key = providerKey(prov);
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
      const headers: any = { Upgrade: "websocket" };
      if (prov === "qwen") headers.Authorization = "Bearer " + key;   // Alibaba authenticates in the upgrade request; Meta wants the key in the first frame
      const r = await fetch((prov === "qwen" ? qwenUrl() : MUSE_URL()).replace(/^ws/, "http"), { headers });
      ws = r.webSocket; if (!ws) throw new Error("no_ws");
    } catch { return cleanup(4005, "upstream_unreachable"); }
    ws.accept(); upstream = ws;
    const voice = voiceFor(name, gender, prov);
    let configured = false;
    const configure = () => { if (configured) return; configured = true; try { ws.send(JSON.stringify(qwenSessionUpdate(voice))); } catch { /* */ } };
    ws.addEventListener("message", (e: any) => {
      if (typeof e.data !== "string") return;
      if (prov === "qwen" && !configured && e.data.includes("session.created")) configure();   // settings go in once the server says hello
      if (state === "ready") { try { server.send(e.data); } catch { /* */ } }
    });
    ws.addEventListener("close", (e: any) => cleanup(e.code === 1008 ? 4006 : 1000, "upstream_closed"));
    ws.addEventListener("error", () => cleanup(4005, "upstream_error"));
    if (prov === "qwen") setTimeout(configure, 3000);   // safety: send the settings even if the hello was missed
    else ws.send(JSON.stringify(handshake(key!, voice)));
    t0 = Date.now(); state = "ready";
    tick = setInterval(save, 10_000);
    cap = setTimeout(() => { note({ reach: "limit" }); cleanup(4004, "live_quota"); }, left * 1000);
    note({ reach: "ready", left, provider: prov });
  }

  server.addEventListener("message", (e: any) => {
    const raw = e.data;
    if (state === "auth") { state = "connecting"; clearTimeout(authTimer); authenticate(raw).catch(() => cleanup(4005, "relay_error")); return; }
    if (state !== "ready") return;
    if (allowFrame(raw, prov)) { try { upstream.send(raw); } catch { /* */ } }
  });
  server.addEventListener("close", () => cleanup());
  server.addEventListener("error", () => cleanup());
  return new Response(null, { status: 101, webSocket: client });
}
