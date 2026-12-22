// Creates the two monthly plans in your Paystack account and prints the codes for your env vars.
// PAYSTACK_SECRET_KEY=sk_test_... node tools/paystack-setup.js [USD|NGN]
const key = process.env.PAYSTACK_SECRET_KEY, cur = (process.argv[2] || process.env.PAYSTACK_CURRENCY || 'USD').toUpperCase();
if (!key) { console.error('Set PAYSTACK_SECRET_KEY first.'); process.exit(1); }
const plans = [['Reach Pro', 599, 'PAYSTACK_PLAN_PRO'], ['Reach Premium', 1299, 'PAYSTACK_PLAN_PREMIUM']];
(async () => {
  for (const [name, usd, env] of plans) {
    const amount = cur === 'USD' ? usd : Math.round(usd * 1.0) * 1; // for NGN pass your own prices in the dashboard instead
    const r = await fetch('https://api.paystack.co/plan', { method: 'POST', headers: { authorization: 'Bearer ' + key, 'content-type': 'application/json' }, body: JSON.stringify({ name, amount, interval: 'monthly', currency: cur }) });
    const j = await r.json();
    if (!j.status) { console.error(name, 'failed:', j.message); process.exitCode = 1; continue; }
    console.log(env + '=' + j.data.plan_code + '   # ' + name + ' ' + (amount / 100) + ' ' + cur + ' monthly');
  }
})();
