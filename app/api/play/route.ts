import { NextRequest, NextResponse } from "next/server";
import { FREE_SET, TIERS, Pool, accountsOn, endPlay, profileOf, startPlay, usedThisMonth, userFrom } from "@/lib/sb";
import { billingOf, billingOn } from "@/lib/paystack";

export const runtime = "nodejs";

const POOLS: Pool[] = ["browser", "stt", "live"];

async function status(userId: string) {
  const { tier, until } = await profileOf(userId);
  const used = await usedThisMonth(userId);
  const pools: Record<string, { used: number; limit: number }> = {};
  for (const [p, limit] of Object.entries(TIERS[tier].pools)) pools[p] = { used: used[p] || 0, limit };
  const bill = billingOn() && tier !== "free" ? await billingOf(userId) : null;
  return { tier, label: TIERS[tier].label, pools, until, renews: bill ? bill.status === "active" : false, canCancel: !!(bill && bill.status === "active" && bill.subscription_code) };
}

/** GET: who am I, which tier, what is left this month. */
export async function GET(req: NextRequest) {
  if (!accountsOn()) return NextResponse.json({ accounts: false });
  const u = await userFrom(req);
  if (!u) return NextResponse.json({ accounts: true, signedIn: false });
  return NextResponse.json({ accounts: true, signedIn: true, email: u.email, ...(await status(u.id)) });
}

/**
 * POST {action:'start', challenge:'toasting:1', pool:'browser'|'stt'|'live'} -> counts one play and returns its id.
 * POST {action:'end', playId, result:'done'|'abandoned'} -> closes it.
 * A play is counted when the player sends the first message, not when a challenge is opened.
 */
export async function POST(req: NextRequest) {
  if (!accountsOn()) return NextResponse.json({ ok: true, playId: null, accounts: false });
  const u = await userFrom(req);
  if (!u) return NextResponse.json({ ok: false, error: "sign_in" }, { status: 401 });
  let b: { action?: string; challenge?: string; pool?: string; playId?: string; result?: string };
  try {
    b = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "bad_request" }, { status: 400 });
  }
  if (b.action === "end") {
    if (typeof b.playId === "string" && /^[0-9a-f-]{36}$/i.test(b.playId)) await endPlay(u.id, b.playId, b.result === "done" ? "done" : "abandoned");
    return NextResponse.json({ ok: true });
  }
  if (b.action !== "start" || typeof b.challenge !== "string" || !/^[a-z]+:\d{1,3}$/.test(b.challenge) || !POOLS.includes(b.pool as Pool)) {
    return NextResponse.json({ ok: false, error: "bad_request" }, { status: 400 });
  }
  const { tier } = await profileOf(u.id);
  const pool = b.pool as Pool;
  const limit = TIERS[tier].pools[pool];
  if (!limit) return NextResponse.json({ ok: false, error: "tier", tier, pool }, { status: 403 });
  if (tier === "free" && !FREE_SET.has(b.challenge)) return NextResponse.json({ ok: false, error: "locked", tier }, { status: 403 });
  const r = await startPlay(u.id, b.challenge, pool, limit);
  if (!r) return NextResponse.json({ ok: false, error: "server" }, { status: 500 });
  if (!r.ok) return NextResponse.json({ ok: false, error: "quota", tier, pool, used: r.used, limit }, { status: 402 });
  return NextResponse.json({ ok: true, playId: r.play_id, pool, used: r.used, limit, tier });
}
