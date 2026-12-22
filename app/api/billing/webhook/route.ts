import { NextRequest, NextResponse } from "next/server";
import { accountsOn } from "@/lib/sb";
import { applyCharge, applySubscription, markCancelled, verifyWebhook } from "@/lib/paystack";

export const runtime = "nodejs";

/** Paystack events. Always answer 200 after a valid signature so Paystack does not retry for days. */
export async function POST(req: NextRequest) {
  if (!accountsOn()) return NextResponse.json({ ok: false }, { status: 501 });
  const raw = await req.text();
  if (!verifyWebhook(raw, req.headers)) return NextResponse.json({ ok: false }, { status: 401 });
  let ev: { event?: string; data?: any };
  try { ev = JSON.parse(raw); } catch { return NextResponse.json({ ok: true }); }
  const d = ev.data || {};
  try {
    if (ev.event === "charge.success") await applyCharge(d);
    else if (ev.event === "subscription.create") await applySubscription(d);
    else if (ev.event === "subscription.disable" || ev.event === "subscription.not_renew") await markCancelled(d.subscription_code, d.customer?.customer_code);
    // invoice.payment_failed needs no action: the paid period simply ends and the player drops to Free.
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 }); // let Paystack retry
  }
  return NextResponse.json({ ok: true });
}
