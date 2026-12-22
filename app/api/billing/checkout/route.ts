import { NextRequest, NextResponse } from "next/server";
import { accountsOn, profileOf, userFrom } from "@/lib/sb";
import { CURRENCY, PRICE, billingOn, billingOf, disableSubscription, planCode, ps } from "@/lib/paystack";

export const runtime = "nodejs";

/** POST {plan:'pro'|'premium'} -> Paystack checkout URL for a monthly subscription. */
export async function POST(req: NextRequest) {
  if (!accountsOn() || !billingOn()) return NextResponse.json({ error: "billing_off" }, { status: 501 });
  const u = await userFrom(req);
  if (!u) return NextResponse.json({ error: "sign_in" }, { status: 401 });
  let b: { plan?: string };
  try { b = await req.json(); } catch { return NextResponse.json({ error: "bad_request" }, { status: 400 }); }
  const plan = b.plan;
  if (plan !== "pro" && plan !== "premium") return NextResponse.json({ error: "bad_request" }, { status: 400 });
  const cur = await profileOf(u.id);
  const bill = await billingOf(u.id);
  if (cur.tier === plan && bill?.status === "active") return NextResponse.json({ error: "already" }, { status: 409 });
  // Switching plans: stop the old subscription so the player is never billed twice.
  if (bill?.subscription_code && bill.email_token && bill.status === "active" && bill.plan && bill.plan !== plan) await disableSubscription(bill.subscription_code, bill.email_token);
  const origin = req.headers.get("origin") || new URL(req.url).origin;
  const r = await ps("/transaction/initialize", {
    method: "POST",
    body: JSON.stringify({ email: u.email, amount: PRICE[plan], currency: CURRENCY(), plan: planCode(plan), callback_url: `${origin}/?paid=1`, metadata: { user_id: u.id, plan } }),
  });
  if (!r.ok || !r.data?.authorization_url) return NextResponse.json({ error: "checkout_failed" }, { status: 502 });
  return NextResponse.json({ url: r.data.authorization_url as string, reference: r.data.reference as string });
}
