/* Reach decor: event banners, posters, bunting and balloons per scene (canvas textures, no image files).
   ReachDecor.apply(K, sceneName) is called after a scene is set up and adds the pieces to W.dyn.
   Edit the TABLE to change any wording. For a birthday scene use p:'birthday' with t:'HAPPY BIRTHDAY!' (plus bunting and balloons, see the gathering entry). Item kinds:
     banner  {t, s?, w, h, bg, fg, ac?, wall:'back'|'left'|'right'|'front', x?, z?, y?, pole?}   a fabric banner (pole:true = free-standing on two poles, for open-air scenes)
     bunting {w, colors?, wall, x?, y?}     a string of flags
     balloons {x, z, colors?}               a cluster of balloons on strings */
(function () {
  var P = {   // palettes: background, text, accent
    wedding: { bg: '#f7efe2', fg: '#6b4a2b', ac: '#c9a24a' }, birthday: { bg: '#ff5fa2', fg: '#ffffff', ac: '#ffd23f' },
    corp: { bg: '#10264a', fg: '#ffffff', ac: '#4fb3ff' }, tv: { bg: '#a3101e', fg: '#ffffff', ac: '#ffd23f' }, tvdark: { bg: '#0d1020', fg: '#ffffff', ac: '#ff3b4e' },
    sale: { bg: '#d62828', fg: '#ffffff', ac: '#ffe24a' }, green: { bg: '#1f6f4a', fg: '#ffffff', ac: '#f2d675' }, warm: { bg: '#8a4b1f', fg: '#fff3e0', ac: '#ffb454' },
    night: { bg: '#1b1530', fg: '#ffe9c2', ac: '#ff8fb8' }, school: { bg: '#14325c', fg: '#ffffff', ac: '#f2c14e' }, red: { bg: '#b3202e', fg: '#ffffff', ac: '#ffffff' },
    teal: { bg: '#0f6b73', fg: '#ffffff', ac: '#9bf0e1' }, cream: { bg: '#f4ead7', fg: '#3a2a18', ac: '#b9863a' }, black: { bg: '#15151a', fg: '#ffffff', ac: '#ffb454' }
  };
  var FLAGS = [0xff5a5f, 0xffc145, 0x3bb273, 0x4d9de0, 0xe15bd4, 0xffffff];
  var WEDF = [0xffffff, 0xf3e3c3, 0xf7c6d0, 0xffffff, 0xd8e6c8];
  var SCHOOLF = [0x14325c, 0xf2c14e, 0xffffff, 0xb3202e];

  /* scene -> items. Banner sizes are in metres. */
  var TABLE = {
    bar: [{ k: 'banner', t: 'LIVE MUSIC', s: 'Every Friday night', w: 3, h: .9, p: 'night', wall: 'left', x: -3.5 }],
    restaurant: [{ k: 'banner', t: "ROSA'S", s: 'Table for two since 1998', w: 2.8, h: .9, p: 'cream', wall: 'back', x: -3.2 }],
    busstop: [{ k: 'banner', t: 'NIGHT BUS 14', s: 'Last bus 23:40', w: 2.6, h: .8, p: 'corp', wall: 'back', x: 3, pole: true }],
    cafe: [{ k: 'banner', t: 'THE GARDEN TABLE', s: 'Family restaurant', w: 3.2, h: .9, p: 'green', wall: 'back', x: 3.2 }],
    street: [{ k: 'banner', t: 'BRIDAL & SUITS', s: 'Wedding season sale', w: 3.2, h: .9, p: 'sale', wall: 'back', x: -2.6, pole: true }],
    doubledate: [{ k: 'banner', t: 'LA LUNA', s: 'Date night menu', w: 2.8, h: .9, p: 'night', wall: 'back', x: -3.4 }],
    gardenwedding: [{ k: 'banner', t: 'AMARA WEDS DANIEL', s: 'Forever starts today', w: 5, h: 1.3, p: 'wedding', wall: 'back', pole: true, y: 2.5 },
      { k: 'bunting', w: 9, c: WEDF, wall: 'back', y: 3.4, pole: true }, { k: 'balloons', x: -3.4, z: -6.9, c: [0xffffff, 0xf3e3c3, 0xf7c6d0] }, { k: 'balloons', x: 3.4, z: -6.9, c: [0xffffff, 0xf3e3c3, 0xf7c6d0] }],
    riverpark: [{ k: 'banner', t: 'RIVERSIDE SUMMER CONCERT', s: 'Saturday, 6pm on the lawn', w: 4, h: 1, p: 'teal', wall: 'back', pole: true }],
    speeddating: [{ k: 'banner', t: 'SPEED DATING NIGHT', s: '5 minutes. One bell. New faces.', w: 4.6, h: 1.1, p: 'night', wall: 'back' }, { k: 'bunting', w: 8, c: [0xff8fb8, 0xffd23f, 0xffffff], wall: 'back', y: 3.15 }],
    socialevent: [{ k: 'banner', t: 'NEW VOICES', s: 'Gallery opening night', w: 3.6, h: 1, p: 'black', wall: 'back' }],
    gathering: [{ k: 'banner', t: 'FRIDAY NIGHT HANGOUT', s: 'Good friends. Good vibes', w: 5, h: 1.2, p: 'birthday', wall: 'back', pole: true }, { k: 'bunting', w: 9, c: FLAGS, wall: 'back', y: 3.3, pole: true },
      { k: 'balloons', x: -3.6, z: -5.6, c: FLAGS }, { k: 'balloons', x: 3.6, z: -5.6, c: FLAGS }],
    bookcafe: [{ k: 'banner', t: 'PAGES & PERKS', s: 'Books. Coffee. Quiet.', w: 2.8, h: .9, p: 'warm', wall: 'back', x: 1.2 }],
    stadium: [{ k: 'banner', t: 'CITY FC', s: 'Matchday. Home of the fans', w: 5, h: 1.2, p: 'red', wall: 'back', pole: true }, { k: 'bunting', w: 12, c: [0xb3202e, 0xffffff], wall: 'back', y: 3.4, pole: true }],
    park: [{ k: 'banner', t: 'CITY PARK SUMMER FEST', s: 'Sunday, all day', w: 4, h: 1, p: 'green', wall: 'back', pole: true }],
    cafeteria: [{ k: 'banner', t: 'WELCOME BACK, STUDENTS', s: 'Pizza Friday. Lunch 12 to 2', w: 4.4, h: 1, p: 'school', wall: 'back' }, { k: 'bunting', w: 8, c: SCHOOLF, wall: 'back', y: 3.1 }],
    club: [{ k: 'banner', t: 'DEBATE CLUB', s: 'New members welcome. Thursdays', w: 3.8, h: 1, p: 'school', wall: 'back' }],
    salon: [{ k: 'banner', t: 'THE SALOON', s: 'Cuts. Colour. Style.', w: 3, h: .9, p: 'black', wall: 'back', x: 2.5 }],
    petpark: [{ k: 'banner', t: 'DOG PARK', s: 'Leashes on. Friends welcome', w: 3.2, h: .9, p: 'green', wall: 'back', pole: true }],
    bookshop: [{ k: 'banner', t: 'BOOKWORM', s: 'Weekend sale. 20% off', w: 3.2, h: .9, p: 'warm', wall: 'back', x: 2.2 }],
    richbay: [{ k: 'banner', t: 'RICH BAY CLUB', s: 'Members only', w: 3.2, h: .9, p: 'black', wall: 'back' }],
    gym: [{ k: 'banner', t: 'NO EXCUSES', s: 'Iron Works Gym', w: 3.8, h: 1, p: 'black', wall: 'back' }],
    conference: [{ k: 'banner', t: 'TECHSUMMIT 2026', s: 'Build. Connect. Launch.', w: 5, h: 1.2, p: 'corp', wall: 'back' }],
    boardroom: [{ k: 'banner', t: 'NORTHWIND GROUP', s: 'Quarterly board review', w: 2.2, h: .7, p: 'corp', wall: 'back', x: -5 }],
    sharktank: [{ k: 'banner', t: 'THE TANK', s: 'Pitch night. Five investors', w: 4, h: 1, p: 'tvdark', wall: 'back' }],
    shop: [{ k: 'banner', t: 'GRAND OPENING', s: 'Welcome to our first day', w: 4, h: 1, p: 'sale', wall: 'back' }, { k: 'bunting', w: 7, c: FLAGS, wall: 'back', y: 3.1 }],
    clientoffice: [{ k: 'banner', t: 'VANCE & CO.', s: 'Brand and marketing', w: 2.8, h: .8, p: 'corp', wall: 'back', x: -2.2 }],
    loan: [{ k: 'banner', t: 'SUMMIT BANK', s: 'Business loans', w: 3, h: .9, p: 'corp', wall: 'back', x: -2.2 }],
    citystreet: [{ k: 'banner', t: 'MARKET DAY', s: 'Fresh. Local. Today', w: 3.6, h: 1, p: 'sale', wall: 'back', pole: true, x: -3 }],
    influencerhub: [{ k: 'banner', t: 'LAUNCH DAY!', s: 'New collection live now', w: 3.8, h: 1, p: 'birthday', wall: 'back' }],
    coworking: [{ k: 'banner', t: 'COWORK HUB', s: 'Coffee. Wi-Fi. Ideas', w: 3, h: .9, p: 'teal', wall: 'back', x: 2.6 }],
    rallyhall: [{ k: 'banner', t: 'COMMUNITY VOTE', s: 'Tonight, your voice counts', w: 5.5, h: 1.3, p: 'school', wall: 'back' }],
    clubhall: [{ k: 'banner', t: 'CLUB FAIR', s: 'Find your people. Sign up today', w: 6, h: 1.3, p: 'school', wall: 'back' }],
    networkhall: [{ k: 'banner', t: 'BUSINESS NETWORKING NIGHT', s: 'Meet. Connect. Grow.', w: 6, h: 1.2, p: 'corp', wall: 'back' }],
    wedding: [{ k: 'banner', t: 'DANIEL WEDS PRIYA', s: 'Together forever', w: 5, h: 1.2, p: 'wedding', wall: 'back' }, { k: 'bunting', w: 9, c: WEDF, wall: 'back', y: 3.2 }],
    graduation: [{ k: 'banner', t: 'CLASS OF 2026', s: 'Congratulations, graduates!', w: 6, h: 1.4, p: 'school', wall: 'back' }, { k: 'bunting', w: 11, c: SCHOOLF, wall: 'back', y: 3.4 }],
    debate: [{ k: 'banner', t: 'INTER-SCHOOL DEBATE', s: 'This house would ban homework', w: 4.6, h: 1, p: 'school', wall: 'back' }],
    qa: [{ k: 'banner', t: 'LEADERSHIP FORUM 2026', s: 'Open Q&A with the audience', w: 5.4, h: 1.2, p: 'corp', wall: 'back' }],
    press: [{ k: 'banner', t: 'NORTHWIND', s: 'PRESS CONFERENCE', w: 5, h: 1.3, p: 'corp', wall: 'back' }],
    campaignhall: [{ k: 'banner', t: 'A BETTER TOWN', s: 'Town hall meeting. Your voice counts', w: 6, h: 1.4, p: 'red', wall: 'back' }, { k: 'bunting', w: 12, c: [0xb3202e, 0xffffff, 0x14325c], wall: 'back', y: 3.4 }],
    tvstudio: [{ k: 'banner', t: 'NTV 8', s: 'THE DANA WHITFIELD SHOW  |  LIVE: TONIGHT\'S GUEST', w: 5.6, h: 1.3, p: 'tv', wall: 'back' }],
    storycircle: [{ k: 'banner', t: 'CAMPFIRE STORIES', s: 'Tell us a tale', w: 3.6, h: 1, p: 'warm', wall: 'back', pole: true }],
    interview: [{ k: 'banner', t: 'BRIGHTWAVE', s: 'Careers. Join the team', w: 3.2, h: .9, p: 'teal', wall: 'back', x: -2.4 }],
    electronics: [{ k: 'banner', t: 'VOLTBOX', s: 'MEGA SALE. Up to 50% off', w: 4.4, h: 1.1, p: 'sale', wall: 'back' }],
    beverage: [{ k: 'banner', t: 'ZEST CORNER', s: 'Fresh. Cold. Yours', w: 3.4, h: .9, p: 'teal', wall: 'back' }],
    bank: [{ k: 'banner', t: 'STERLING BANK', s: 'Banking you can trust', w: 3, h: .9, p: 'corp', wall: 'back', x: -2 }],
    rooftop: [{ k: 'banner', t: 'BUSINESS MIXER', s: 'Rooftop reception', w: 5, h: 1.1, p: 'night', wall: 'back' }, { k: 'bunting', w: 10, c: [0xffe9c2, 0xffb454, 0xffffff], wall: 'back', y: 3.3 }],
    carlot: [{ k: 'banner', t: 'USED CARS', s: 'Big weekend sale', w: 5, h: 1.2, p: 'sale', wall: 'back', pole: true }, { k: 'bunting', w: 12, c: [0xff3b30, 0xffffff, 0xffd60a], wall: 'back', y: 3.3, pole: true }],
    designstudio: [{ k: 'banner', t: 'STUDIO NINE', s: 'Design and branding', w: 2.8, h: .8, p: 'black', wall: 'back', x: -1.6 }]
  };

  /* ---------- drawing ---------- */
  function fit(x, text, maxW, size, weight) { do { x.font = weight + ' ' + size + 'px Figtree,Arial,sans-serif'; if (x.measureText(text).width <= maxW || size < 14) break; size -= 4; } while (true); return size; }
  function bannerTex(it, K) {
    var p = P[it.p] || P.corp, W = 1024, H = Math.max(160, Math.round(1024 * it.h / it.w));
    return K.tex(W, H, function (x, w, h) {
      var g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, p.bg); g.addColorStop(1, shade(p.bg, -18)); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.strokeStyle = p.ac; x.lineWidth = Math.max(6, h * .035); x.strokeRect(h * .07, h * .07, w - h * .14, h - h * .14);
      x.fillStyle = p.ac; [h * .07, w - h * .07].forEach(function (cx) { [h * .07, h - h * .07].forEach(function (cy) { x.beginPath(); x.arc(cx, cy, h * .045, 0, 6.3); x.fill(); }); });
      x.textAlign = 'center'; x.textBaseline = 'middle';
      var hasS = !!it.s, ts = fit(x, it.t, w - h * .6, Math.round(h * (hasS ? .46 : .6)), '800');
      x.fillStyle = p.fg; x.font = '800 ' + ts + 'px Figtree,Arial,sans-serif'; x.fillText(it.t, w / 2, h * (hasS ? .4 : .52));
      if (hasS) { var ss = fit(x, it.s, w - h * .7, Math.round(h * .19), '600'); x.fillStyle = p.ac; x.font = '600 ' + ss + 'px Figtree,Arial,sans-serif'; x.fillText(it.s, w / 2, h * .74); }
    });
  }
  function shade(hex, d) { var n = parseInt(hex.slice(1), 16), r = Math.max(0, Math.min(255, (n >> 16) + d)), g = Math.max(0, Math.min(255, ((n >> 8) & 255) + d)), b = Math.max(0, Math.min(255, (n & 255) + d)); return 'rgb(' + r + ',' + g + ',' + b + ')'; }
  function buntingTex(cols, K) {
    return K.tex(1024, 128, function (x, w, h) {
      x.clearRect(0, 0, w, h); x.strokeStyle = '#d8d0c0'; x.lineWidth = 3; x.beginPath();
      var n = 16, sag = h * .22; for (var i = 0; i <= 64; i++) { var u = i / 64, y = 6 + Math.sin(u * Math.PI) * sag; i ? x.lineTo(u * w, y) : x.moveTo(0, y); } x.stroke();
      for (var f = 0; f < n; f++) { var u0 = (f + .15) / n, u1 = (f + .85) / n, um = (u0 + u1) / 2, y0 = 6 + Math.sin(u0 * Math.PI) * sag, y1 = 6 + Math.sin(u1 * Math.PI) * sag, ym = 6 + Math.sin(um * Math.PI) * sag; x.fillStyle = '#' + ('000000' + cols[f % cols.length].toString(16)).slice(-6); x.beginPath(); x.moveTo(u0 * w, y0); x.lineTo(u1 * w, y1); x.lineTo(um * w, ym + h * .55); x.closePath(); x.fill(); }
    });
  }

  /* ---------- placement ---------- */
  function frame(S, it) {   // position/rotation for a wall (or a free-standing spot near that wall)
    var rx = S.rx, rz = S.rz, wall = it.wall || 'back', inset = .07, o = { x: 0, z: 0, ry: 0 };
    if (wall === 'back') { o.z = -rz + (it.pole ? 1.4 : inset); o.x = it.x || 0; o.ry = 0; }
    else if (wall === 'front') { o.z = rz - inset; o.x = it.x || 0; o.ry = Math.PI; }
    else if (wall === 'left') { o.x = -rx + inset; o.z = it.x || 0; o.ry = Math.PI / 2; }
    else { o.x = rx - inset; o.z = it.x || 0; o.ry = -Math.PI / 2; }
    return o;
  }
  var R = {
    table: TABLE,
    apply: function (K, scene) {
      var W = K.W, S = W.S, items = TABLE[scene]; if (!items || !S || !W.dyn) return 0; var n = 0;
      items.forEach(function (it) {
        var f = frame(S, it), g = new THREE.Group(); g.position.set(f.x, 0, f.z); g.rotation.y = f.ry; W.dyn.add(g);
        if (it.k === 'banner') {
          var y = it.y || (it.pole ? 2.35 : 2.55), tx = bannerTex(it, K), m = new THREE.Mesh(new THREE.PlaneGeometry(it.w, it.h), new THREE.MeshBasicMaterial({ map: tx, side: THREE.DoubleSide })); m.position.set(0, y, 0); g.add(m);
          if (it.pole) { [-1, 1].forEach(function (s) { K.cy(g, .045, y + it.h / 2 + .2, 0x3a3a40, s * (it.w / 2 + .08), (y + it.h / 2 + .2) / 2, 0); K.sp(g, .08, 0xffd23f, s * (it.w / 2 + .08), y + it.h / 2 + .2, 0); }); }
          else { [-1, 1].forEach(function (s) { K.cy(g, .012, .25, 0x2a2a2a, s * it.w * .42, y + it.h / 2 + .12, 0); }); }
        } else if (it.k === 'bunting') {
          var bw = it.w, bm = new THREE.Mesh(new THREE.PlaneGeometry(bw, bw / 8), new THREE.MeshBasicMaterial({ map: buntingTex(it.c || FLAGS, K), transparent: true, side: THREE.DoubleSide, depthWrite: false })); bm.position.set(0, it.y || 3.1, 0); g.add(bm);
          if (it.pole) { [-1, 1].forEach(function (s) { K.cy(g, .04, 3.6, 0x3a3a40, s * (bw / 2 + .05), 1.8, 0); }); }
        } else if (it.k === 'balloons') {
          g.position.set(it.x, 0, it.z); g.rotation.y = 0; var cs = it.c || FLAGS;
          for (var i = 0; i < 6; i++) { var bx0 = (i % 3 - 1) * .32 + (Math.random() - .5) * .1, bz0 = (i > 2 ? .2 : -.1), by0 = 1.9 + (i % 2) * .35 + Math.random() * .2; K.sp(g, .22, cs[i % cs.length], bx0, by0, bz0).scale.y = .27; K.cy(g, .004, by0 - .1, 0xdddddd, bx0 * .5, (by0 - .1) / 2, bz0 * .5); }
          K.cy(g, .09, .06, 0x444444, 0, .03, 0);
        }
        n++;
      });
      return n;
    }
  };
  window.ReachDecor = R;
})();
