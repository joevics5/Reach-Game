import crypto from "crypto";
import { svc, setTier } from "./sb";

const API = () => (process.env.PAYSTACK_API_URL || "https://api.paystack.co").replace(/\/$/, "");
const KEY = () => process.env.PAYSTACK_SECRET_KEY || "";
export const CURRENCY = () => process.env.PAYSTACK_CURRENCY || "USD";
export const PRICE: Record<string, number> = { pro: 599, premium: 1299 }; // minor units (cents)
const GRACE_DAYS = 3; // access continues a few days past the paid month while Paystack bills or retries

export const billingOn = () => !!(KEY() && process.env.PAYSTACK_PLAN_PRO && process.env.PAYSTACK_PLAN_PREMIUM);
export function planCode(plan: string) {
  return plan === "pro" ? process.env.PAYSTACK_PLAN_PRO : plan === "premium" ? process.env.PAYSTACK_PLAN_PREMIUM : undefined;
}
export function tierForPlanCode(code?: string): "pro" | "premium" | null {
  if (!code) return null;
  if (code === process.env.PAYSTACK_PLAN_PRO) return "pro";
  if (code === process.env.PAYSTACK_PLAN_PREMIUM) return "premium";
  return null;
}

export async function ps(path: string, init: RequestInit = {}) {
  const r = await fetch(`${API()}${path}`, { ...init, headers: { authorization: `Bearer ${KEY()}`, "content-type": "application/json", ...(init.headers || {}) } });
  let j: any = {};
  try { j = await r.json(); } catch { /* */ }
  return { ok: r.ok && j.status !== false, status: r.status, data: j.data, message: j.message as string | undefined };
}

/** Verifies a webhook: the newer Paystack-Signature header when a signing secret is set, else the older X-Paystack-Signature. */
export function verifyWebhook(raw: string, h: Headers): boolean {
  const eq = (a: string, b: string) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
  const whsec = process.env.PAYSTACK_WEBHOOK_SECRET;
  const nu = h.get("paystack-signature");
  if (nu && whsec) {
    const parts = nu.split(",").map((x) => x.trim());
    const t = parts.find((x) => x.startsWith("t="))?.slice(2) || "";
    if (!t || Math.abs(Date.now() / 1000 - Number(t)) > 300) return false;
    const mac = crypto.createHmac("sha512", whsec).update(`${t}.${raw}`).digest("hex");
    return parts.filter((x) => x.startsWith("v1=")).some((x) => eq(x.slice(3).split(":").pop() || "", mac));
  }
  const old = h.get("x-paystack-signature") || "";
  if (!old || !KEY()) return false;
  return eq(old, crypto.createHmac("sha512", KEY()).update(raw).digest("hex"));
}

type Charge = { reference?: string; status?: string; amount?: number; currency?: string; metadata?: any; customer?: { customer_code?: string; email?: string }; plan?: { plan_code?: string } | null; paid_at?: string };

/** Applies a successful charge: records it once and gives the player the plan for the paid month. Safe to call twice for the same reference. */
export async function applyCharge(c: Charge, knownUser?: string): Promise<{ ok: boolean; userId?: string; tier?: string }> {
  if (c.status !== "success" || !c.reference) return { ok: false };
  const meta = typeof c.metadata === "object" && c.metadata ? c.metadata : {};
  let userId: string | undefined = knownUser || (typeof meta.user_id === "string" ? meta.user_id : undefined);
  let tier = tierForPlanCode(c.plan?.plan_code) || (meta.plan === "pro" || meta.plan === "premium" ? meta.plan : null);
  const cust = c.customer?.customer_code;
  if (!userId && cust) {
    const r = await svc(`reach_billing?customer_code=eq.${encodeURIComponent(cust)}&select=user_id,plan`);
    const row = (r.ok ? await r.json() : [])[0];
    if (row) { userId = row.user_id; if (!tier) tier = row.plan; }
  }
  if (!userId || !tier) return { ok: false };
  if (knownUser && typeof meta.user_id === "string" && meta.user_id !== knownUser) return { ok: false };
  const until = new Date(Date.now() + (31 + GRACE_DAYS) * 86400_000).toISOString();
  await svc("reach_payments?on_conflict=reference", { method: "POST", headers: { prefer: "resolution=ignore-duplicates" }, body: JSON.stringify({ reference: c.reference, user_id: userId, plan: tier, amount: c.amount || 0, currency: c.currency || CURRENCY() }) });
  await setTier(userId, tier, until);
  await svc("reach_billing?on_conflict=user_id", { method: "POST", headers: { prefer: "resolution=merge-duplicates" }, body: JSON.stringify({ user_id: userId, customer_code: cust || null, plan: tier, status: "active", updated_at: new Date().toISOString() }) });
  return { ok: true, userId, tier };
}

/** Stores the subscription code and email token Paystack needs for cancelling. */
export async function applySubscription(d: { subscription_code?: string; email_token?: string; customer?: { customer_code?: string }; plan?: { plan_code?: string } }) {
  const cust = d.customer?.customer_code;
  if (!cust || !d.subscription_code) return;
  const tier = tierForPlanCode(d.plan?.plan_code);
  await svc(`reach_billing?customer_code=eq.${encodeURIComponent(cust)}`, { method: "PATCH", body: JSON.stringify({ subscription_code: d.subscription_code, email_token: d.email_token || null, ...(tier ? { plan: tier } : {}), status: "active", updated_at: new Date().toISOString() }) });
}

export async function markCancelled(subCode?: string, cust?: string) {
  const q = subCode ? `subscription_code=eq.${encodeURIComponent(subCode)}` : cust ? `customer_code=eq.${encodeURIComponent(cust)}` : "";
  if (q) await svc(`reach_billing?${q}`, { method: "PATCH", body: JSON.stringify({ status: "cancelled", updated_at: new Date().toISOString() }) });
}

export async function billingOf(userId: string): Promise<{ subscription_code: string | null; email_token: string | null; plan: string | null; status: string } | null> {
  const r = await svc(`reach_billing?user_id=eq.${userId}&select=subscription_code,email_token,plan,status`);
  return (r.ok ? await r.json() : [])[0] || null;
}

export async function disableSubscription(code: string, token: string) {
  return ps("/subscription/disable", { method: "POST", body: JSON.stringify({ code, token }) });
}
