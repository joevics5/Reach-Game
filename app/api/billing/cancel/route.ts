import { NextRequest, NextResponse } from "next/server";
import { accountsOn, userFrom } from "@/lib/sb";
import { billingOf, billingOn, disableSubscription, markCancelled } from "@/lib/paystack";

export const runtime = "nodejs";

/** POST: stop renewing. Access continues until the end of the paid period. */
export async function POST(req: NextRequest) {
  if (!accountsOn() || !billingOn()) return NextResponse.json({ error: "billing_off" }, { status: 501 });
  const u = await userFrom(req);
  if (!u) return NextResponse.json({ error: "sign_in" }, { status: 401 });
  const b = await billingOf(u.id);
  if (!b?.subscription_code || !b.email_token || b.status !== "active") return NextResponse.json({ error: "no_subscription" }, { status: 404 });
  const r = await disableSubscription(b.subscription_code, b.email_token);
  if (!r.ok) return NextResponse.json({ error: "cancel_failed" }, { status: 502 });
  await markCancelled(b.subscription_code);
  return NextResponse.json({ ok: true });
}
