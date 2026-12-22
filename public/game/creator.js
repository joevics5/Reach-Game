/* Reach avatar creator (optional). The player can build their own character with the same parts the cast uses.
   Saved in this browser. With nothing saved, the player is a default character with fair skin.
   Only options that have been tested in the seated and standing poses are offered (no skirts or gowns, no heaviest build). */
(function () {
  var KEY = 'reach-avatar-v1';
  var SK = [0xF3D2B8, 0xE8BE98, 0xD9A87C, 0xC68A5E, 0xA9704A, 0x8D5A3B, 0x6B4128, 0x4A2C1A];
  var HC = [0x0d0d0d, 0x2a1a10, 0x5a3a22, 0x8a5a2b, 0x9b3d1f, 0xd8b56a, 0xb0b0b0];
  var TC = [0xE74C3C, 0x3498DB, 0xF1C40F, 0x2ECC71, 0xECF0F1, 0x9B59B6, 0xE67E22, 0x1ABC9C, 0xFF6FB5, 0x34495E, 0x2f6f4f, 0xb03060];
  var BC = [0x2C3E50, 0x34495E, 0x1B1B1B, 0x7F8C8D, 0x3E5C76, 0x5C4033];
  var BUILDS = [['Slim', .92], ['Average', 1], ['Broad', 1.2]];
  var HAIR = { w: [['Long', 'long'], ['Bob', 'bob'], ['Bun', 'bun'], ['Ponytail', 'ponytail'], ['Afro', 'afro']], m: [['Short', 'short'], ['Low cut', 'lowcut'], ['Buzz', 'buzz'], ['Quiff', 'quiff'], ['Spiky', 'spiky'], ['Curly', 'curly'], ['Afro', 'afro'], ['Bald', 'bald']] };
  var TOPS = { w: [['T-shirt', 'tee'], ['Long sleeve', 'long'], ['Polo', 'polo'], ['Blouse', 'blouse'], ['Tank', 'tank'], ['Crop top', 'crop']], m: [['T-shirt', 'tee'], ['Long sleeve', 'long'], ['Polo', 'polo'], ['Shirt', 'dress'], ['Suit', 'suit']] };
  var BOTS = [['Jeans', 'jeans'], ['Trousers', 'trousers'], ['Shorts', 'shorts']];
  var C = {};
  function $(id) { return document.getElementById(id); }
  function hex(n) { return '#' + ('000000' + n.toString(16)).slice(-6); }

  /** The character you play when you have not made one: fair skin, simple outfit. */
  C.defaults = function (woman) {
    return { woman: !!woman, face: woman ? 2 : 3, build: 1, sk: SK[0], hair: HC[2], style: woman ? 'long' : 'short', styleFixed: true, beard: false, glasses: false, top: 'tee', bottom: 'jeans', sh: 0xF7B500, pn: 0x1b3a5c, dress: false };
  };
  C.saved = function () { try { var s = JSON.parse(localStorage.getItem(KEY) || 'null'); return s && typeof s === 'object' ? s : null; } catch (e) { return null; } };
  function store(l) { try { if (l) localStorage.setItem(KEY, JSON.stringify(l)); else localStorage.removeItem(KEY); } catch (e) { /* storage blocked */ } }
  /** Look used for the player in a scene. */
  C.meLook = function (woman) {
    var s = C.saved(), l = s ? s : C.defaults(woman);
    var o = {}; for (var k in l) o[k] = l[k]; o.styleFixed = true; o.dress = false; return o;
  };

  /* ---- UI ---- */
  var L, preview = null;
  function sw(list, cur, key) { return '<div class="cr-sw">' + list.map(function (c) { return '<button class="cr-c' + (c === cur ? ' on' : '') + '" data-k="' + key + '" data-v="' + c + '" style="background:' + hex(c) + '" aria-label="' + key + ' colour"></button>'; }).join('') + '</div>'; }
  function chips(list, cur, key) { return '<div class="cr-ch">' + list.map(function (x) { return '<button class="' + (x[1] === cur ? 'on' : '') + '" data-k="' + key + '" data-v="' + x[1] + '">' + x[0] + '</button>'; }).join('') + '</div>'; }
  function body() {
    var sx = L.woman ? 'w' : 'm', faces = [];
    for (var i = 0; i < 10; i++) faces.push([String(i + 1), i]);
    return '<div class="cr-row"><div class="cr-pv"><canvas id="crcv" width="280" height="340"></canvas></div><div class="cr-ctl">' +
      '<label class="lbl">Body</label>' + chips([['Woman', 'w'], ['Man', 'm']], sx, 'sex') +
      '<label class="lbl">Skin tone</label>' + sw(SK, L.sk, 'sk') +
      '<label class="lbl">Face</label>' + chips(faces, L.face, 'face') +
      '<label class="lbl">Build</label>' + chips(BUILDS.map(function (b) { return [b[0], b[1]]; }), L.build, 'build') +
      '<label class="lbl">Hair</label>' + chips(HAIR[sx], L.style, 'style') + sw(HC, L.hair, 'hair') +
      '<div class="cr-ch">' + (L.woman ? '' : '<button class="' + (L.beard ? 'on' : '') + '" data-k="beard" data-v="t">Beard</button>') + '<button class="' + (L.glasses ? 'on' : '') + '" data-k="glasses" data-v="t">Glasses</button></div>' +
      '<label class="lbl">Top</label>' + chips(TOPS[sx], L.top, 'top') + sw(TC, L.sh, 'sh') +
      '<label class="lbl">Bottom</label>' + chips(BOTS, L.bottom, 'bottom') + sw(BC, L.pn, 'pn') +
      '</div></div>';
  }
  function render(keepPreview) {
    var m = $('modal'); if (!m) return;
    m.innerHTML = '<div class="mbox cr" role="dialog" aria-modal="true"><h2>Your avatar</h2><p class="note">Optional. This is how you appear in every challenge. If you skip it you play as the default character.</p>' + body() +
      '<div class="btns" style="margin-top:14px"><button class="cta" id="crsave">Save</button><button class="ghost" id="crreset">Use default</button><button class="ghost" id="crclose">Close</button></div></div>';
    m.hidden = false;
    m.querySelectorAll('[data-k]').forEach(function (b) { b.addEventListener('click', function () { change(b.dataset.k, b.dataset.v); }); });
    $('crsave').addEventListener('click', function () { store(L); C.close(); if (window.ReachRefreshBrief) window.ReachRefreshBrief(); });
    $('crreset').addEventListener('click', function () { store(null); L = C.defaults(false); C.close(); if (window.ReachRefreshBrief) window.ReachRefreshBrief(); });
    $('crclose').addEventListener('click', C.close);
    startPreview();
  }
  function change(k, v) {
    if (k === 'sex') { var w = v === 'w'; if (w !== L.woman) { var d = C.defaults(w); d.sk = L.sk; d.sh = L.sh; d.pn = L.pn; d.hair = L.hair; d.build = L.build; d.glasses = L.glasses; d.top = L.top; d.bottom = L.bottom; if (TOPS[w ? 'w' : 'm'].every(function (t) { return t[1] !== d.top; })) d.top = 'tee'; L = d; } }
    else if (k === 'beard' || k === 'glasses') L[k] = !L[k];
    else if (k === 'face') L.face = +v;
    else if (k === 'build') L.build = +v;
    else if (k === 'sk' || k === 'hair' || k === 'sh' || k === 'pn') L[k] = +v;
    else L[k] = v;
    render();
  }

  function startPreview() {
    stopPreview();
    var T = window.THREE, cv = $('crcv'); if (!T || !cv || !window.ReachAvatar) return;
    try {
      var r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); r.setSize(280, 340, false);
      var sc = new T.Scene(); sc.add(new T.HemisphereLight(0xffffff, 0x554466, .95)); var dl = new T.DirectionalLight(0xffffff, .7); dl.position.set(2, 4, 3); sc.add(dl);
      var look = {}; for (var k in L) look[k] = L[k]; look.lod = 'hi'; look.styleFixed = true; look.dress = false;
      var c = window.ReachAvatar.make(look); sc.add(c.g);
      var box = new T.Box3().setFromObject(c.g), h = Math.max(1.2, box.max.y - box.min.y), cy = (box.max.y + box.min.y) / 2;
      var cam = new T.PerspectiveCamera(32, 280 / 340, .1, 50); cam.position.set(0, cy + .02, (h * 1.9 + .6) * .66); cam.lookAt(0, cy, 0);
      var t0 = performance.now(), last = t0, alive = true;
      preview = { stop: function () { alive = false; try { r.dispose(); r.forceContextLoss(); } catch (e) { /* */ } } };
      (function loop(now) {
        if (!alive) return; requestAnimationFrame(loop);
        var dt = Math.min(.05, (now - last) / 1000); last = now; c.g.rotation.y = .5 + Math.sin((now - t0) / 1800) * .6;
        try { if (window.__FW && window.__FW.pose) window.__FW.pose(c, 'idle', dt, 0, (now - t0) / 1000); } catch (e) { /* pose is cosmetic */ }
        r.render(sc, cam);
      })(t0);
    } catch (e) { /* no WebGL: the controls still work, the preview stays empty */ }
  }
  function stopPreview() { if (preview) { preview.stop(); preview = null; } }
  C.close = function () { stopPreview(); var m = $('modal'); if (m) { m.hidden = true; m.innerHTML = ''; } };
  C.open = function () { L = C.saved() || C.defaults(false); render(); };

  document.addEventListener('click', function (e) { if (e.target && e.target.id === 'avbtn') C.open(); });
  window.ReachCreator = C;
})();
