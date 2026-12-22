import { NextRequest, NextResponse } from "next/server";
import { accountsOn, userFrom } from "@/lib/sb";
import { applyCharge, billingOn, ps } from "@/lib/paystack";

export const runtime = "nodejs";

/** GET ?reference=... : called when the player returns from checkout, so the plan updates without waiting for the webhook. */
export async function GET(req: NextRequest) {
  if (!accountsOn() || !billingOn()) return NextResponse.json({ ok: false }, { status: 501 });
  const u = await userFrom(req);
  if (!u) return NextResponse.json({ ok: false }, { status: 401 });
  const ref = req.nextUrl.searchParams.get("reference") || "";
  if (!/^[A-Za-z0-9_.=-]{6,80}$/.test(ref)) return NextResponse.json({ ok: false }, { status: 400 });
  const r = await ps(`/transaction/verify/${encodeURIComponent(ref)}`);
  if (!r.ok || !r.data) return NextResponse.json({ ok: false }, { status: 502 });
  const done = await applyCharge(r.data, u.id);
  return NextResponse.json({ ok: done.ok, tier: done.tier || null });
}
