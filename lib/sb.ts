import tiersCfg from "./tiers.json";

export const TIERS = tiersCfg.tiers as Record<string, { label: string; price: number; pools: Record<string, number> }>;
export const FREE_SET = new Set<string>(tiersCfg.free);
export const MAX_CALLS = tiersCfg.maxAiCallsPerPlay;
export const LIVE = tiersCfg.live as { secondsPerPlay: number; minutesPerMonth: number };
export type Pool = "browser" | "stt" | "live";

const URL_ = () => (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
const ANON = () => process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const SERVICE = () => process.env.SUPABASE_SERVICE_ROLE_KEY || "";

/** Accounts are on only when Supabase is configured. Without it (local dev, demo) the game stays open as before. */
export function accountsOn(): boolean {
  return !!(URL_() && ANON() && SERVICE());
}
export const publicConfig = () => ({ accounts: accountsOn(), supabaseUrl: URL_(), anonKey: ANON(), free: tiersCfg.free, tiers: tiersCfg.tiers, poolInfo: tiersCfg.poolInfo, upgradeUrl: process.env.NEXT_PUBLIC_UPGRADE_URL || "", live: !!((process.env.LIVE_PROVIDER || "muse").toLowerCase() === "qwen" ? (process.env.QWEN_API_KEY || process.env.DASHSCOPE_API_KEY) : process.env.MUSE_API_KEY), liveProvider: (process.env.LIVE_PROVIDER || "muse").toLowerCase() === "qwen" ? "qwen" : "muse", billing: !!(process.env.PAYSTACK_SECRET_KEY && process.env.PAYSTACK_PLAN_PRO && process.env.PAYSTACK_PLAN_PREMIUM) });

const userCache = new Map<string, { id: string; email: string; exp: number }>();

/** Checks the player's access token with Supabase Auth. Cached for a minute to avoid a round trip per AI call. */
export async function userFrom(req: Request): Promise<{ id: string; email: string } | null> {
  const h = req.headers.get("authorization") || "";
  const token = h.startsWith("Bearer ") ? h.slice(7).trim() : "";
  if (!token) return null;
  const hit = userCache.get(token);
  if (hit && hit.exp > Date.now()) return hit;
  try {
    const r = await fetch(`${URL_()}/auth/v1/user`, { headers: { apikey: ANON(), authorization: `Bearer ${token}` } });
    if (!r.ok) return null;
    const u = await r.json();
    if (!u?.id) return null;
    const out = { id: String(u.id), email: String(u.email || ""), exp: Date.now() + 60_000 };
    userCache.set(token, out);
    if (userCache.size > 2000) for (const [k, v] of userCache) if (v.exp < Date.now()) userCache.delete(k);
    return out;
  } catch {
    return null;
  }
}

export function svc(path: string, init: RequestInit = {}) {
  return fetch(`${URL_()}/rest/v1/${path}`, {
    ...init,
    headers: { apikey: SERVICE(), authorization: `Bearer ${SERVICE()}`, "content-type": "application/json", ...(init.headers || {}) },
  });
}

export async function tierOf(userId: string): Promise<string> {
  const r = await svc(`reach_profiles?user_id=eq.${userId}&select=tier,tier_until`);
  const rows = r.ok ? await r.json() : [];
  const row = rows[0];
  if (!row) {
    await svc("reach_profiles", { method: "POST", headers: { prefer: "resolution=ignore-duplicates" }, body: JSON.stringify({ user_id: userId }) });
    return "free";
  }
  if (row.tier_until && new Date(row.tier_until).getTime() < Date.now()) return "free";
  return TIERS[row.tier] ? row.tier : "free";
}

export async function usedThisMonth(userId: string): Promise<Record<string, number>> {
  const d = new Date();
  const start = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1)).toISOString();
  const r = await svc(`reach_plays?user_id=eq.${userId}&started_at=gte.${encodeURIComponent(start)}&select=pool`);
  const rows: { pool: string }[] = r.ok ? await r.json() : [];
  const out: Record<string, number> = { browser: 0, stt: 0, live: 0 };
  for (const x of rows) out[x.pool] = (out[x.pool] || 0) + 1;
  return out;
}

export async function startPlay(userId: string, challenge: string, pool: Pool, limit: number) {
  const r = await svc("rpc/reach_start_play", { method: "POST", body: JSON.stringify({ p_user: userId, p_challenge: challenge, p_pool: pool, p_limit: limit }) });
  if (!r.ok) return null;
  const rows = await r.json();
  return rows[0] as { ok: boolean; play_id: string | null; used: number } | undefined;
}

export async function endPlay(userId: string, playId: string, status: "done" | "abandoned") {
  await svc(`reach_plays?id=eq.${playId}&user_id=eq.${userId}&status=eq.active`, { method: "PATCH", body: JSON.stringify({ status, ended_at: new Date().toISOString() }) });
}

export async function bumpCalls(userId: string, playId: string): Promise<number> {
  const r = await svc("rpc/reach_bump_calls", { method: "POST", body: JSON.stringify({ p_user: userId, p_play: playId }) });
  if (!r.ok) return -1;
  return Number(await r.json());
}

/** Auth + active play check shared by /api/ai and /api/stt. Returns an error response, or null when the call may go ahead. */
export async function guardPlay(req: Request, opts: { review?: boolean; pool?: Pool }): Promise<{ status: number; error: string } | null> {
  if (!accountsOn()) return null;
  const u = await userFrom(req);
  if (!u) return { status: 401, error: "sign_in" };
  const playId = req.headers.get("x-play-id") || "";
  if (!/^[0-9a-f-]{36}$/i.test(playId)) return { status: 402, error: "no_play" };
  const n = await bumpCalls(u.id, playId);
  if (n < 0) return { status: 402, error: "no_play" };
  if (n > MAX_CALLS) return { status: 429, error: "play_call_cap" };
  return null;
}

export async function getMemory(userId: string, ids: string[]): Promise<Record<string, { note: string; plays: number }>> {
  const list = ids.map((i) => `"${i}"`).join(",");
  const r = await svc(`reach_memory?user_id=eq.${userId}&cast_id=in.(${encodeURIComponent(list)})&select=cast_id,note,plays`);
  const rows: { cast_id: string; note: string; plays: number }[] = r.ok ? await r.json() : [];
  const out: Record<string, { note: string; plays: number }> = {};
  for (const x of rows) out[x.cast_id] = { note: x.note, plays: x.plays };
  return out;
}

export async function remember(userId: string, castId: string, note: string) {
  await svc("rpc/reach_remember", { method: "POST", body: JSON.stringify({ p_user: userId, p_cast: castId, p_note: note }) });
}

export async function profileOf(userId: string): Promise<{ tier: string; until: string | null }> {
  const r = await svc(`reach_profiles?user_id=eq.${userId}&select=tier,tier_until`);
  const row = (r.ok ? await r.json() : [])[0];
  if (!row) return { tier: "free", until: null };
  if (row.tier_until && new Date(row.tier_until).getTime() < Date.now()) return { tier: "free", until: null };
  return { tier: TIERS[row.tier] ? row.tier : "free", until: row.tier_until || null };
}

export async function setTier(userId: string, tier: string, until: string | null) {
  await svc("reach_profiles?on_conflict=user_id", { method: "POST", headers: { prefer: "resolution=merge-duplicates" }, body: JSON.stringify({ user_id: userId, tier, tier_until: until }) });
}
