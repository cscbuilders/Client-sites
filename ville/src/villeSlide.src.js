(function () {
  // Steel Guitar Saloon: Slide Along. Drag the slide bar to stay on the glowing target for twenty seconds. A steel guitar tone follows the bar. Score is time on target.
  if (window.__vsg) return; window.__vsg = 1;
  var app = pc.app || pc.AppBase.getApplication(), v, world, G, o = null, tm = 0, ac = null, au = null, gm = null, drag = false;
  var ROOM = 'Steel Guitar Saloon', SX = 6.8, SZ = -5.8, RX = 6.8, RZ = -3.2, PK = '#ff4fa3', GR = '#7dff8a', YE = '#ffd23f', DKB = '#3a1f2a', LEN = 20000;
  var S = { d: '', paid: 0, best: 0, n: 0 };
  try { var j = JSON.parse(localStorage.getItem('ville31') || 'null'); if (j) for (var k in j) S[k] = j[k]; } catch (e) { }
  function save() { try { localStorage.setItem('ville31', JSON.stringify(S)); } catch (e) { } }
  function day() { var d = new Date(), s = d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); if (S.d !== s) { S.d = s; S.paid = 0; save(); } }
  function coins(n) { if (window.__vc) window.__vc.add(n); }
  function C(h) { return new pc.Color().fromString(h); }
  function m(c, e) { var q = new pc.StandardMaterial(); q.diffuse = C(c); q.emissive = C(e || c); q.emissiveIntensity = e ? 2.4 : 0.25; q.useMetalness = true; q.gloss = 0.6; q.update(); return q; }
  function b(t, mt, x, y, z, sx, sy, sz, p) { var e = new pc.Entity(); e.addComponent('render', { type: t, material: mt, castShadows: false }); e.setLocalPosition(x, y, z); e.setLocalScale(sx, sy, sz); (p || G).addChild(e); return e; }
  // The steel guitar voice: one held note that glides with the bar, plus a soft harmony that fades in while on target.
  function freq(p) { return 164.81 * Math.pow(2, p); }
  function toneOn() {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.resume) ac.resume(); toneOff();
      var t = ac.currentTime, g = ac.createGain(), f = ac.createBiquadFilter(), a = ac.createOscillator(), h = ac.createOscillator(), hg = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain();
      f.type = 'lowpass'; f.frequency.value = 1500; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.09, t + 0.3); f.connect(g); g.connect(ac.destination);
      a.type = 'sawtooth'; a.frequency.value = freq(0.5); a.connect(f);
      h.type = 'triangle'; h.frequency.value = freq(0.5) * 1.5; hg.gain.value = 0; h.connect(hg); hg.connect(g);
      l.frequency.value = 5.5; lg.gain.value = 2.2; l.connect(lg); lg.connect(a.frequency); lg.connect(h.frequency);
      a.start(t); h.start(t); l.start(t); au = { g: g, a: a, h: h, hg: hg, l: l };
    } catch (e) { au = null; }
  }
  function toneSet(p, on) { if (!au) return; try { var t = ac.currentTime, f = freq(p); au.a.frequency.setTargetAtTime(f, t, 0.03); au.h.frequency.setTargetAtTime(f * 1.5, t, 0.03); au.hg.gain.setTargetAtTime(on ? 0.5 : 0, t, 0.08); } catch (e) { } }
  function toneOff() { if (!au) return; var q = au; au = null; try { var t = ac.currentTime; q.g.gain.cancelScheduledValues(t); q.g.gain.setTargetAtTime(0.0001, t, 0.12); q.a.stop(t + 0.7); q.h.stop(t + 0.7); q.l.stop(t + 0.7); } catch (e) { } }
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:9;user-select:none;-webkit-user-select:none;touch-action:none'; document.body.appendChild(ui);
  function el(css, html, fn) { var d = document.createElement('div'); d.style.cssText = css; d.innerHTML = html || ''; if (fn) d.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); fn(e); }); ui.appendChild(d); return d; }
  var btn = el('position:absolute;pointer-events:auto;right:10px;bottom:148px;background:' + PK + ';color:#111;border-radius:12px;padding:9px 13px;font-weight:800;font-size:16px;display:none', '&#127928; Play the steel guitar', function () { start(); });
  btn.id = 'vsgBtn';
  var trk = null, bar = null, tgt = null, clk = null, pct = null;
  var pan = el('position:absolute;pointer-events:auto;left:50%;bottom:20px;transform:translateX(-50%);width:min(94vw,380px);box-sizing:border-box;background:rgba(30,12,20,.96);color:#fff;border:1px solid ' + PK + ';border-radius:16px;padding:14px;display:none;touch-action:none', '', function (e) {
    var t = e.target.closest ? e.target.closest('[data-a]') : e.target, a = t && t.dataset && t.dataset.a;
    if (a === 'x') close(); else if (a === 'go') start(); else if (a === 't' && gm && gm.ph !== 'res') { drag = true; move(e); }
  });
  pan.id = 'vsgPan';
  function move(e) { if (!trk || !gm) return; var r = trk.getBoundingClientRect(); gm.pos = Math.max(0, Math.min(1, (e.clientX - r.left) / (r.width || 1))); if (bar) bar.style.left = gm.pos * 100 + '%'; }
  window.addEventListener('pointermove', function (e) { if (drag && gm) { move(e); e.stopPropagation(); } }, true);
  function up() { drag = false; }
  window.addEventListener('pointerup', up, true); window.addEventListener('pointercancel', up, true);
  document.addEventListener('visibilitychange', function () { if (document.hidden && gm) close(); });
  var B = 'padding:10px;border-radius:10px;font-weight:800;text-align:center;';
  function close() { pan.style.display = 'none'; gm = null; drag = false; trk = bar = tgt = clk = pct = null; toneOff(); }
  function head(t) { return '<div style="font-size:10px;font-weight:800;letter-spacing:1px;color:' + PK + '">STEEL GUITAR SALOON &middot; SLIDE ALONG</div><div style="font-size:19px;font-weight:900;margin:3px 0 8px">' + t + '</div>'; }
  function start() {
    var r = v.P.room, h, i; if (!r || r.n !== ROOM) return; day();
    gm = { ph: 'rdy', t0: Date.now(), last: Date.now(), on: 0, all: 0, pos: 0.5, c: 0.5, w: 0.11, p: Math.random() * 6.28, q: Math.random() * 6.28, hit: false };
    h = head('Stay on the glow') + '<div style="display:flex;justify-content:space-between;font-size:13px;font-weight:800;margin-bottom:8px"><span id="vsgC">Get ready...</span><span id="vsgP" style="color:' + GR + '">On target 0%</span></div>' +
      '<div data-a="t" id="vsgT" style="position:relative;height:74px;border-radius:12px;background:' + DKB + ';overflow:hidden;touch-action:none">';
    for (i = 1; i < 12; i++) h += '<div style="position:absolute;top:0;bottom:0;left:' + (i * 100 / 12) + '%;width:2px;background:rgba(255,255,255,.16);pointer-events:none"></div>';
    for (i = 0; i < 6; i++) h += '<div style="position:absolute;left:0;right:0;top:' + (12 + i * 10) + 'px;height:1px;background:rgba(255,255,255,.4);pointer-events:none"></div>';
    h += '<div id="vsgG" style="position:absolute;top:0;bottom:0;left:40%;width:20%;background:' + GR + ';opacity:.45;border-radius:8px;pointer-events:none"></div>' +
      '<div id="vsgB" style="position:absolute;top:3px;bottom:3px;left:50%;width:22px;margin-left:-11px;border-radius:11px;background:linear-gradient(90deg,#8d97a3,#fff,#8d97a3);box-shadow:0 0 8px #000;pointer-events:none"></div></div>' +
      '<div style="font-size:12px;opacity:.8;margin:8px 0">Drag the silver bar along the strings. Keep it inside the green glow for 20 seconds.</div>' +
      '<div data-a="x" style="' + B + 'background:' + DKB + ';font-size:13px">Leave</div>';
    pan.innerHTML = h; pan.style.display = 'block';
    trk = document.getElementById('vsgT'); bar = document.getElementById('vsgB'); tgt = document.getElementById('vsgG'); clk = document.getElementById('vsgC'); pct = document.getElementById('vsgP');
    toneOn();
  }
  function end() {
    day(); var sc = Math.round(gm.on / Math.max(1, gm.all) * 100), pay = sc >= 75 ? 15 : sc >= 50 ? 10 : sc >= 25 ? 6 : 0, first = !S.paid && pay > 0;
    if (first) { S.paid = 1; coins(pay); } if (sc > S.best) S.best = sc; S.n++; save(); gm.ph = 'res'; drag = false; trk = bar = tgt = clk = pct = null; toneOff();
    pan.innerHTML = head(sc >= 75 ? 'Smooth as butter!' : sc >= 50 ? 'Sweet sliding!' : sc >= 25 ? 'Getting the feel!' : 'Keep practicing!') +
      '<div id="vsgR" style="font-size:14px;line-height:1.5">On target ' + sc + '% of the time. ' + (first ? '+' + pay + ' coins.' : pay > 0 ? 'Coins for sliding come once a day.' : 'Stay on the glow a quarter of the time or more to earn coins.') + ' Best so far: ' + S.best + '%.<br><span style="opacity:.7;font-size:12px">Coins are in-game only.</span></div>' +
      '<div style="display:flex;gap:8px;margin-top:10px"><div data-a="go" style="' + B + 'flex:1;background:' + PK + ';color:#111">Play again</div><div data-a="x" style="' + B + 'flex:1;background:' + DKB + '">Done</div></div>';
  }
  function sign() {
    var c = document.createElement('canvas'); c.width = 256; c.height = 96; var g = c.getContext('2d'); g.fillStyle = '#1a0c14'; g.fillRect(0, 0, 256, 96); g.strokeStyle = PK; g.lineWidth = 5; g.strokeRect(4, 4, 248, 88); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#fff'; g.font = '900 38px Arial'; g.fillText('SLIDE ALONG', 128, 38); g.fillStyle = YE; g.font = '700 17px Arial'; g.fillText('stay on the glow', 128, 72);
    var t = new pc.Texture(app.graphicsDevice, { mipmaps: true }); t.setSource(c); var q = new pc.StandardMaterial(); q.diffuse = C('#000000'); q.emissive = C('#ffffff'); q.emissiveMap = t; q.emissiveIntensity = 1.6; q.update(); return q;
  }
  function build(r) {
    if (o) return; G = new pc.Entity(); world.addChild(G); G.setLocalPosition(r.x, 0, r.z);
    var dk = m('#1a1c24'), sv = m('#c9d0d6'), wd = m('#7a2f3f'), i;
    o = {};
    // a pedal steel guitar on four legs, with a stool behind it
    [-1.25, 1.25].forEach(function (x) { [-0.28, 0.28].forEach(function (z) { b('cylinder', sv, SX + x, 0.55, SZ + z, 0.07, 1.1, 0.07); }); });
    b('box', wd, SX, 1.16, SZ, 2.9, 0.16, 0.8); b('box', dk, SX, 1.25, SZ, 2.5, 0.03, 0.56);
    for (i = 1; i < 10; i++) b('box', sv, SX - 1.25 + i * 0.25, 1.27, SZ, 0.02, 0.01, 0.56);
    for (i = 0; i < 6; i++) b('box', m('#000000', '#ffe9b0'), SX, 1.3, SZ - 0.2 + i * 0.08, 2.6, 0.012, 0.012);
    b('box', sv, SX - 1.36, 1.3, SZ, 0.16, 0.1, 0.62); b('box', sv, SX + 1.36, 1.3, SZ, 0.16, 0.1, 0.62);
    b('box', dk, SX, 0.2, SZ + 0.05, 2.4, 0.05, 0.05); for (i = 0; i < 3; i++) b('box', sv, SX - 0.5 + i * 0.5, 0.14, SZ + 0.3, 0.2, 0.05, 0.5);
    o.tg = b('box', m('#000000', GR), SX, 1.275, SZ, 0.5, 0.012, 0.56);
    o.br = b('cylinder', sv, SX, 1.36, SZ, 0.1, 0.62, 0.1); o.br.setLocalEulerAngles(90, 0, 0);
    b('cylinder', sv, SX, 0.4, SZ - 1, 0.1, 0.8, 0.1); b('cylinder', wd, SX, 0.85, SZ - 1, 0.6, 0.12, 0.6);
    b('box', dk, SX, 3.3, -8.72, 3.1, 1.2, 0.08); b('box', sign(), SX, 3.3, -8.66, 3, 1.1, 0.02);
    b('torus', m('#000000', PK), RX, 0.14, RZ, 1.7, 0.25, 1.7);
  }
  app.on('update', function (dt) {
    if (!v) { v = window.__v; world = app.root.findByName('VilleWorld'); if (!v || !world) { v = null; return; } }
    var P = v.P, r = P.room, near = false, n, d, e, hit, pos = 0.5, c = 0.5, w = 0.1; tm += dt;
    if (r && r.n === ROOM) {
      build(r); near = Math.hypot(P.x - r.x - RX, P.z - r.z - RZ) < 1.8;
      if (gm && !near) close();
      if (gm && gm.ph !== 'res') {
        // real seconds, because the engine caps dt and a dt clock runs slow on a slow phone
        n = Date.now(); d = Math.min(250, n - gm.last); gm.last = n; e = n - gm.t0 - 1500;
        if (gm.ph === 'rdy' && e >= 0) { gm.ph = 'go'; e = 0; }
        if (gm.ph === 'go') {
          var s = e / 1000, k = 1 + s / 60; gm.c = Math.max(0.1, Math.min(0.9, 0.5 + 0.29 * Math.sin(0.9 * k * s + gm.p) + 0.13 * Math.sin(2.1 * k * s + gm.q))); gm.w = 0.11 - 0.02 * Math.min(1, s / 20);
          hit = Math.abs(gm.pos - gm.c) <= gm.w; gm.all += d; if (hit) gm.on += d;
          if (hit !== gm.hit) { gm.hit = hit; if (tgt) tgt.style.opacity = hit ? '.9' : '.45'; }
          if (clk) clk.textContent = 'Time left ' + Math.max(0, Math.ceil((LEN - e) / 1000)) + 's'; if (pct) pct.textContent = 'On target ' + Math.round(gm.on / Math.max(1, gm.all) * 100) + '%';
        }
        if (tgt) { tgt.style.left = (gm.c - gm.w) * 100 + '%'; tgt.style.width = gm.w * 200 + '%'; }
        toneSet(gm.pos, gm.hit);
        if (gm.ph === 'go' && e >= LEN) end();
      }
      if (gm && gm.ph !== 'res') { pos = gm.pos; c = gm.c; w = gm.w; } else { pos = 0.5 + 0.35 * Math.sin(tm * 0.8); c = pos; }
      o.br.setLocalPosition(SX - 1.25 + pos * 2.5, 1.36, SZ); o.tg.setLocalPosition(SX - 1.25 + c * 2.5, 1.275, SZ); o.tg.setLocalScale(w * 5, 0.012, 0.56);
    } else if (gm) close();
    var on = near && !gm; if (on !== btn.on) { btn.on = on; btn.style.display = on ? 'block' : 'none'; }
  });
})();
