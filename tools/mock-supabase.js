// Tiny in-memory stand-in for Supabase Auth + the Reach tables, for testing accounts offline.
// node tools/mock-supabase.js [port]   (code for every email is 123456; email containing "pro" gets the pro tier)
const http = require('http'), crypto = require('crypto');
const port = +process.argv[2] || 4010;
const profiles = {}, plays = [], billing = {}, payments = {};
const uid = (e) => crypto.createHash('md5').update(e).digest('hex').replace(/^(.{8})(.{4})(.{4})(.{4})(.{12}).*/, '$1-$2-$3-$4-$5');
const send = (res, code, obj) => { res.writeHead(code, { 'content-type': 'application/json', 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' }); res.end(obj === undefined ? '' : JSON.stringify(obj)); };
http.createServer((req, res) => {
  if (req.method === 'OPTIONS') return send(res, 204);
  let b = ''; req.on('data', (c) => (b += c)); req.on('end', () => {
    const body = b ? JSON.parse(b) : {}, u = new URL(req.url, 'http://x'), p = u.pathname;
    if (p === '/auth/v1/otp') return send(res, 200, {});
    if (p === '/auth/v1/verify') { if (body.token !== '123456') return send(res, 400, { msg: 'bad' }); return send(res, 200, { access_token: 'tok-' + body.email, refresh_token: 'r', expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600 }); }
    if (p === '/auth/v1/user') { const t = (req.headers.authorization || '').slice(7); if (!t.startsWith('tok-')) return send(res, 401, {}); const e = t.slice(4); return send(res, 200, { id: uid(e), email: e }); }
    if (p === '/rest/v1/reach_profiles') {
      if (req.method === 'POST') { const id = body.user_id; profiles[id] = Object.assign(profiles[id] || { tier: 'free' }, body.tier ? { tier: body.tier, tier_until: body.tier_until } : {}); return send(res, 201); }
      const id = u.searchParams.get('user_id').replace('eq.', ''); const row = profiles[id];
      return send(res, 200, row ? [row] : []);
    }
    if (p === '/rest/v1/reach_plays') {
      const q = (k) => { const v = u.searchParams.get(k); return v ? v.replace(/^(eq|gte)\./, '') : null; };
      if (req.method === 'PATCH') { const id = q('id'); const x = plays.find((r) => r.id === id && (!q('user_id') || r.user_id === q('user_id')) && (q('status') !== 'active' || r.status === 'active')); if (x) Object.assign(x, JSON.parse(b)); return send(res, 204); }
      const rows = plays.filter((r) => (!q('user_id') || r.user_id === q('user_id')) && (!q('id') || r.id === q('id')) && (!q('status') || r.status === q('status')) && (!q('pool') || r.pool === q('pool')));
      return send(res, 200, rows.map((r) => ({ id: r.id, pool: r.pool, status: r.status, live_seconds: r.live_seconds || 0 })));
    }
    if (p === '/rest/v1/rpc/reach_start_play') {
      const n = plays.filter((q) => q.user_id === body.p_user && q.pool === body.p_pool).length;
      if (n >= body.p_limit) return send(res, 200, [{ ok: false, play_id: null, used: n }]);
      const id = crypto.randomUUID(); plays.push({ id, user_id: body.p_user, pool: body.p_pool, status: 'active', ai_calls: 0, challenge: body.p_challenge });
      return send(res, 200, [{ ok: true, play_id: id, used: n + 1 }]);
    }
    if (p === '/rest/v1/rpc/reach_bump_calls') { const x = plays.find((q) => q.id === body.p_play && q.user_id === body.p_user && q.status === 'active'); if (!x) return send(res, 200, -1); x.ai_calls++; return send(res, 200, x.ai_calls); }
    if (p === '/rest/v1/reach_payments') { if (!payments[body.reference]) payments[body.reference] = body; return send(res, 201); }
    if (p === '/rest/v1/reach_billing') {
      if (req.method === 'POST') { billing[body.user_id] = Object.assign(billing[body.user_id] || {}, body); return send(res, 201); }
      if (req.method === 'PATCH') { const q = [...u.searchParams.entries()][0]; const v = q[1].replace('eq.', ''); Object.values(billing).forEach((r) => { if (r[q[0]] === v) Object.assign(r, body); }); return send(res, 204); }
      const uidq = u.searchParams.get('user_id'), cq = u.searchParams.get('customer_code');
      const rows = Object.values(billing).filter((r) => (uidq ? r.user_id === uidq.replace('eq.', '') : r.customer_code === cq.replace('eq.', '')));
      return send(res, 200, rows);
    }
    if (p === '/__admin/setpro') { profiles[uid(body.email)] = { tier: body.tier || 'pro' }; return send(res, 200, {}); }
    if (p === '/__admin/billing') return send(res, 200, { billing, payments });
    if (p === '/__admin/tier') { for (const k in profiles) profiles[k].tier = body.tier; profiles['*'] = { tier: body.tier }; return send(res, 200, {}); }
    if (p === '/__admin/plays') return send(res, 200, plays);
    send(res, 404, {});
  });
}).listen(port, () => console.log('mock supabase on', port));
