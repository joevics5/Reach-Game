/* Reach accounts, tiers and play counting (client side).
 * Talks to /api/config, /api/play and Supabase Auth (email code). With no Supabase configured on the server
 * accounts stay off and the game behaves as before. Also off while the player uses their own Gemini key. */
(function () {
  var SKEY = 'reach-session-v1', VKEY = 'reach-voice-v1';
  var A = { on: false, cfg: null, me: null, playId: null, pool: 'browser', ready: null };
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function loadS() { try { return JSON.parse(localStorage.getItem(SKEY) || 'null'); } catch (e) { return null; } }
  function saveS(s) { try { if (s) localStorage.setItem(SKEY, JSON.stringify(s)); else localStorage.removeItem(SKEY); } catch (e) { /* storage blocked */ } }
  function ownKey() { return !!(window.ReachAI && window.ReachAI.active()); }
  /** Accounts apply only when the server has them and the player is not using their own Gemini key. */
  A.needed = function () { return A.on && !ownKey(); };

  function sb(path, body) {
    return fetch(A.cfg.supabaseUrl + path, { method: 'POST', headers: { 'content-type': 'application/json', apikey: A.cfg.anonKey }, body: JSON.stringify(body) });
  }
  function keep(j) { if (j && j.access_token) saveS({ access_token: j.access_token, refresh_token: j.refresh_token, expires_at: j.expires_at || Math.floor(Date.now() / 1000) + (j.expires_in || 3600) }); }
  async function token() {
    var s = loadS(); if (!s) return '';
    if (s.expires_at * 1000 - Date.now() < 60000) {
      try {
        var r = await sb('/auth/v1/token?grant_type=refresh_token', { refresh_token: s.refresh_token });
        if (!r.ok) { saveS(null); return ''; }
        var j = await r.json(); keep(j); return j.access_token;
      } catch (e) { return s.access_token; }
    }
    return s.access_token;
  }
  A.headers = async function (extra) {
    var h = extra || {}, t = await token();
    if (t) h.authorization = 'Bearer ' + t;
    if (A.playId) h['x-play-id'] = A.playId;
    return h;
  };

  A.refresh = async function () {
    if (!A.on) return null;
    try {
      var r = await fetch('/api/play', { headers: await A.headers() });
      var j = await r.json(); A.me = j.signedIn ? j : null;
    } catch (e) { /* keep the last known status */ }
    A.chip(); return A.me;
  };
  A.init = function () {
    A.ready = fetch('/api/config').then(function (r) { return r.json(); }).then(function (c) {
      A.cfg = c; A.on = !!c.accounts;
      if (!A.on) return;
      return A.refresh();
    }).catch(function () { A.on = false; }).then(function () { A.chip(); if (window.ReachRefreshLists) window.ReachRefreshLists(); });
    return A.ready;
  };

  function left(pool) { var p = A.me && A.me.pools[pool]; return p ? p.limit - p.used : 0; }
  A.left = left;
  A.tier = function () { return A.me ? A.me.tier : 'free'; };
  A.isLocked = function (chKey) { return A.needed() && A.tier() === 'free' && A.cfg.free.indexOf(chKey) < 0; };

  /** Which voice pool a new play would use: the best one this plan has left. Live voice is used only when the game has it. */
  A.pickPool = function () {
    var pref = ''; try { pref = localStorage.getItem(VKEY) || ''; } catch (e) { /* */ }
    if (pref === 'browser' || !A.me) return 'browser';
    if (window.ReachLive && window.ReachLive.available() && !A.liveOff && left('live') > 0) return 'live';
    if (left('stt') > 0 && window.MediaRecorder) return 'stt';
    return 'browser';
  };
  A.voiceMode = function () { return A.needed() ? (A.playId ? A.pool : A.pickPool()) : 'browser'; };

  A.chip = function () {
    var b = $('acct'); if (!b) return;
    b.hidden = !A.needed();
    if (!A.on) return;
    if (!A.me) { b.textContent = 'Sign in'; return; }
    var left0 = 0, lim = 0; Object.keys(A.me.pools).forEach(function (p) { left0 += Math.max(0, A.me.pools[p].limit - A.me.pools[p].used); lim += A.me.pools[p].limit; });
    b.textContent = A.me.label + ' · ' + left0 + ' plays left';
  };

  /* ---- modal ---- */
  function modal(html, onclose) {
    var m = $('modal'); if (!m) return;
    m.innerHTML = '<div class="mbox" role="dialog" aria-modal="true">' + html + '<div class="btns" style="margin-top:14px"><button class="ghost" id="mclose">Close</button></div></div>';
    m.hidden = false;
    $('mclose').addEventListener('click', function () { A.close(); if (onclose) onclose(); });
    return m;
  }
  A.close = function () { var m = $('modal'); if (m) { m.hidden = true; m.innerHTML = ''; } };
  function planTable() {
    var T = A.cfg.tiers, cur = A.tier();
    return '<div class="plans">' + ['free', 'pro', 'premium'].map(function (k) {
      var t = T[k], pl = t.pools;
      var lines = ['Browser voice: ' + pl.browser + ' plays a month'];
      if (pl.stt) lines.push('Whisper speech-to-text: ' + pl.stt + ' plays');
      if (pl.live) lines.push('Live voice conversation: ' + pl.live + ' plays' + (window.ReachLive && window.ReachLive.available() ? '' : ' (coming soon)'));
      lines.push(k === 'free' ? 'A hand-picked set of ' + A.cfg.free.length + ' challenges' : 'All challenges, including the group scenes');
      var cta = k === cur ? '<span class="pill c">Your plan</span>' : (k !== 'free' && A.cfg.billing ? '<button class="cta" data-buy="' + k + '">' + (cur === 'free' ? 'Upgrade' : 'Switch') + ' to ' + esc(t.label) + '</button>' : k !== 'free' && A.cfg.upgradeUrl ? '<a class="cta" href="' + esc(A.cfg.upgradeUrl) + '?plan=' + k + '" target="_blank" rel="noopener">Upgrade</a>' : (k !== 'free' ? '<span class="note">Payments open soon</span>' : ''));
      return '<div class="plan' + (k === cur ? ' cur' : '') + '"><b>' + esc(t.label) + '</b><div class="pr">' + (t.price ? '$' + t.price + '<small>/mo</small>' : 'Free') + '</div><ul>' + lines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>' + cta + '</div>';
    }).join('') + '</div>';
  }
  A.plans = function (why) { modal((why ? '<p class="lede" style="margin:0 0 8px">' + esc(why) + '</p>' : '') + '<h2>Plans</h2>' + planTable()); };

  A.panel = function () {
    if (!A.on) return;
    if (!A.me) return A.signIn();
    var rows = Object.keys(A.me.pools).map(function (p) { var q = A.me.pools[p]; return '<div class="qrow"><span>' + esc(A.cfg.poolInfo[p] || p) + '</span><b>' + Math.max(0, q.limit - q.used) + ' of ' + q.limit + ' left</b></div>'; }).join('');
    var pref = ''; try { pref = localStorage.getItem(VKEY) || ''; } catch (e) { /* */ }
    var until = A.me.until ? new Date(A.me.until).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '';
    var billNote = A.me.tier !== 'free' && until ? '<p class="note">' + (A.me.renews ? 'Renews around ' : 'Ends ') + esc(until) + '.</p>' : '';
    modal('<h2>' + esc(A.me.label) + ' plan</h2><p class="note">' + esc(A.me.email) + '. Plays reset on the 1st of each month (UTC).</p>' + billNote + (A.me.canCancel ? '<div class="btns"><button class="ghost" id="cancelsub">Cancel renewal</button></div>' : '') + '<div class="box">' + rows + '</div>' +
      '<label class="chk"><input type="checkbox" id="vbrowser"' + (pref === 'browser' ? ' checked' : '') + '> <span>Always use browser voice (save my Pro plays)</span></label>' + planTable() +
      '<div class="btns"><button class="ghost" id="signout">Sign out</button></div>');
    if ($('cancelsub')) $('cancelsub').addEventListener('click', async function () { var btn = this; modal('<h2>Stop renewing?</h2><p class="note">You keep your plan until the end of the paid period.</p><div class="btns" style="margin-top:12px"><button class="cta" id="csyes">Stop renewing</button></div>'); await new Promise(function (go) { $('csyes').addEventListener('click', function () { go(); }); $('mclose').addEventListener('click', function () { A.panel(); }); }); this.disabled = true; try { var r = await fetch('/api/billing/cancel', { method: 'POST', headers: await A.headers() }); if (!r.ok) throw 0; await A.refresh(); A.panel(); } catch (e) { this.disabled = false; alert('Could not cancel just now. Try again in a minute.'); } });
    $('vbrowser').addEventListener('change', function () { try { localStorage.setItem(VKEY, this.checked ? 'browser' : ''); } catch (e) { /* */ } });
    $('signout').addEventListener('click', function () { saveS(null); A.me = null; A.chip(); A.close(); if (window.ReachRefreshLists) window.ReachRefreshLists(); });
  };

  A.signIn = function (why) {
    return new Promise(function (resolve) {
      var email = '';
      function stepEmail() {
        modal((why ? '<p class="lede" style="margin:0 0 8px">' + esc(why) + '</p>' : '') + '<h2>Sign in</h2><p class="note">We email you a 6-digit code. No password.</p><input class="fld" id="aemail" type="email" autocomplete="email" placeholder="you@example.com" style="width:100%"><div class="btns" style="margin-top:10px"><button class="cta" id="asend">Send code</button></div><div class="note" id="amsg" aria-live="polite"></div>', function () { resolve(false); });
        $('asend').addEventListener('click', async function () {
          email = $('aemail').value.trim().toLowerCase();
          if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { $('amsg').textContent = 'Enter a valid email.'; return; }
          this.disabled = true; $('amsg').textContent = 'Sending...';
          try { var r = await sb('/auth/v1/otp', { email: email, create_user: true }); if (!r.ok) throw 0; stepCode(); } catch (e) { $('amsg').textContent = 'Could not send the code. Try again in a minute.'; this.disabled = false; }
        });
      }
      function stepCode() {
        modal('<h2>Enter your code</h2><p class="note">Sent to ' + esc(email) + '. It can take a minute.</p><input class="fld" id="acode" inputmode="numeric" autocomplete="one-time-code" maxlength="8" placeholder="123456" style="width:100%;letter-spacing:.3em;text-align:center"><div class="btns" style="margin-top:10px"><button class="cta" id="averify">Verify</button><button class="ghost" id="aback">Use another email</button></div><div class="note" id="amsg" aria-live="polite"></div>', function () { resolve(false); });
        $('aback').addEventListener('click', stepEmail);
        $('averify').addEventListener('click', async function () {
          var c = $('acode').value.replace(/\D/g, ''); if (c.length < 6) { $('amsg').textContent = 'Enter the 6-digit code.'; return; }
          this.disabled = true;
          try { var r = await sb('/auth/v1/verify', { type: 'email', email: email, token: c }); if (!r.ok) throw 0; keep(await r.json()); await A.refresh(); A.close(); if (window.ReachRefreshLists) window.ReachRefreshLists(); resolve(true); }
          catch (e) { $('amsg').textContent = 'That code did not work. Check it and try again.'; this.disabled = false; }
        });
      }
      stepEmail();
    });
  };

  /** Called when the player first speaks or sends. Counts one play and returns true when the conversation may go ahead. */
  A.beginPlay = function (chKey, onlyPool) {
    if (!A.needed()) return Promise.resolve(true);
    if (A.playId) return Promise.resolve(true);
    if (!A.starting) A.starting = A.beginPlay0(chKey, onlyPool).then(function (r) { A.starting = null; return r; }, function (e) { A.starting = null; throw e; });
    return A.starting; // one start at a time: a double tap on Send must not count two plays
  };
  A.beginPlay0 = async function (chKey, onlyPool) {
    if (!A.me) { var ok = await A.signIn('Sign in to play. Your free plays and plan are saved to your account.'); if (!ok) return false; }
    if (A.isLocked(chKey)) { A.plans('This challenge is part of Pro.'); return false; }
    var pool = onlyPool || A.pickPool(), tries = 0;
    while (tries++ < 3) {
      var r, j;
      try { r = await fetch('/api/play', { method: 'POST', headers: await A.headers({ 'content-type': 'application/json' }), body: JSON.stringify({ action: 'start', challenge: chKey, pool: pool }) }); j = await r.json(); }
      catch (e) { return A.fail('Could not reach the server. Check your connection and try again.'); }
      if (r.ok && j.ok) { A.playId = j.playId; A.pool = j.pool; A.refresh(); return true; }
      if (r.status === 401) { saveS(null); A.me = null; A.chip(); var ok2 = await A.signIn('Your session ended. Sign in again.'); if (!ok2) return false; continue; }
      if (j.error === 'locked') { A.plans('This challenge is part of Pro.'); return false; }
      if (j.error === 'quota' && pool !== 'browser' && !onlyPool) { pool = 'browser'; continue; }
      if (j.error === 'quota') { await A.refresh(); A.plans('You have used all ' + j.limit + ' plays in this pool for the month.'); return false; }
      if (j.error === 'tier') { A.plans('That voice mode is not part of your plan.'); return false; }
      return A.fail('Something went wrong starting the play. Try again.');
    }
    return false;
  };
  A.fail = function (t) { modal('<p>' + esc(t) + '</p>'); return false; };
  A.endPlay = async function (result) {
    var id = A.playId; if (!id) return; A.playId = null; if (window.ReachLive) window.ReachLive.stop();
    try { await fetch('/api/play', { method: 'POST', keepalive: true, headers: await A.headers({ 'content-type': 'application/json' }), body: JSON.stringify({ action: 'end', playId: id, result: result }) }); } catch (e) { /* the server also caps plays that stay open */ }
    A.refresh();
  };
  A.newChallenge = function () { A.playId = null; if (window.ReachLive) window.ReachLive.stop(); };

  A.errMsg = function (e) {
    var c = e && e.code;
    if (c === 'sign_in') return 'Your session ended. Open the account button at the top and sign in again.';
    if (c === 'no_play') return 'This play is no longer active. Go back and start the challenge again.';
    if (c === 'play_call_cap') return 'This play has reached its message limit.';
    return '';
  };

  /* ---- what characters remember about this player: on the account when signed in, otherwise in this browser ---- */
  var MKEY = 'reach-mem-v1';
  function localMem() { try { return JSON.parse(localStorage.getItem(MKEY) || '{}') || {}; } catch (e) { return {}; } }
  A.memGet = async function (ids) {
    ids = (ids || []).filter(Boolean); if (!ids.length) return {};
    if (A.needed() && A.me) {
      try { var r = await fetch('/api/memory?ids=' + encodeURIComponent(ids.join(',')), { headers: await A.headers() }); if (r.ok) return (await r.json()).notes || {}; } catch (e) { /* fall through to nothing */ }
      return {};
    }
    var m = localMem(), out = {}; ids.forEach(function (i) { if (m[i]) out[i] = m[i]; }); return out;
  };
  A.memPut = async function (id, note) {
    if (!id || !note) return;
    if (A.needed() && A.me) { try { await fetch('/api/memory', { method: 'POST', headers: await A.headers({ 'content-type': 'application/json' }), body: JSON.stringify({ castId: id, note: note }) }); } catch (e) { /* best effort */ } return; }
    var m = localMem(), o = m[id] || { plays: 0 }; m[id] = { note: String(note).slice(0, 400), plays: (o.plays || 0) + 1 };
    try { localStorage.setItem(MKEY, JSON.stringify(m)); } catch (e) { /* storage blocked */ }
  };

  window.ReachAccount = A;
  function boot() { A.init().then(A.afterCheckout); }
  document.addEventListener('DOMContentLoaded', boot);
  if (document.readyState !== 'loading') boot();
  document.addEventListener('click', function (e) {
    var t = e.target; if (!t) return;
    if (t.id === 'acct') A.panel();
    if (t.dataset && t.dataset.buy) A.buy(t.dataset.buy, t);
  });
  /** Opens Paystack checkout for a plan. Needs a signed-in player. */
  A.buy = async function (plan, btn) {
    if (!A.me) { var ok = await A.signIn('Sign in first so your plan is saved to your account.'); if (!ok) return; }
    if (btn) { btn.disabled = true; btn.textContent = 'Opening checkout...'; }
    try {
      var r = await fetch('/api/billing/checkout', { method: 'POST', headers: await A.headers({ 'content-type': 'application/json' }), body: JSON.stringify({ plan: plan }) });
      var j = await r.json();
      if (r.ok && j.url) { window.location.href = j.url; return; }
      A.fail(j.error === 'already' ? 'You are already on that plan.' : 'Checkout could not start. Try again in a minute.');
    } catch (e) { A.fail('Could not reach the server. Check your connection and try again.'); }
  };
  /** Back from Paystack: confirm the payment straight away, then fall back to polling while the webhook catches up. */
  A.afterCheckout = async function () {
    var q = new URLSearchParams(location.search), ref = q.get('reference') || q.get('trxref');
    if (q.get('paid') !== '1' && !ref) return;
    try { history.replaceState(null, '', location.pathname); } catch (e) { /* */ }
    await A.ready; if (!A.me) return;
    modal('<h2>Confirming your payment...</h2><p class="note">This takes a few seconds.</p>');
    for (var i = 0; i < 8; i++) {
      try { if (ref) await fetch('/api/billing/verify?reference=' + encodeURIComponent(ref), { headers: await A.headers() }); } catch (e) { /* */ }
      await A.refresh();
      if (A.me && A.me.tier !== 'free') { A.close(); A.panel(); return; }
      await new Promise(function (r) { setTimeout(r, 3000); });
    }
    A.close(); A.fail('Your payment is still being confirmed. Your plan will appear within a few minutes. If it does not, contact support with your email.');
  };
})();
