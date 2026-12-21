(function () {
  if (window.__vor) return; window.__vor = 1;
  var app = pc.app || pc.AppBase.getApplication(), v, world, G, built = {}, tubs = {}, tm = 0, ac = null, gm = null;
  var S = { d: '', paid: {}, n: 0 };
  try { var j = JSON.parse(localStorage.getItem('ville17') || 'null'); if (j) for (var k in j) S[k] = j[k]; } catch (e) { }
  function save() { try { localStorage.setItem('ville17', JSON.stringify(S)); } catch (e) { } }
  function day() { var d = new Date(), s = d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); if (S.d !== s) { S.d = s; S.paid = {}; save(); } }
  function coins(n) { if (window.__vc) window.__vc.add(n); }
  function C(h) { return new pc.Color().fromString(h); }
  function m(c, e) { var o = new pc.StandardMaterial(); o.diffuse = C(c); o.emissive = C(e || c); o.emissiveIntensity = e ? 2.4 : 0.25; o.useMetalness = true; o.gloss = 0.6; o.update(); return o; }
  function b(t, mt, x, y, z, sx, sy, sz) { var e = new pc.Entity(); e.addComponent('render', { type: t, material: mt, castShadows: false }); e.setLocalPosition(x, y, z); e.setLocalScale(sx, sy, sz); G.addChild(e); return e; }
  function tone(f, d, g, at) { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.resume) ac.resume(); var o = ac.createOscillator(), a = ac.createGain(), t = ac.currentTime + (at || 0); o.type = 'triangle'; o.frequency.value = f; a.gain.setValueAtTime(g || 0.2, t); a.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(a); a.connect(ac.destination); o.start(t); o.stop(t + d); } catch (e) { } }
  // Each kitchen: accent color, what the order is called, six toppings [picture, name, tub color].
  var K = {
    'Neon Taco': ['#7dff8a', 'taco', [['&#129388;', 'Lettuce', '#5fd06a'], ['&#127813;', 'Tomato', '#e0463c'], ['&#129472;', 'Cheese', '#ffd23f'], ['&#127798;', 'Pepper', '#ff5a2a'], ['&#129361;', 'Avocado', '#9bbf4a'], ['&#127805;', 'Corn', '#ffe27a']]],
    'Hot Chicken 3050': ['#ff8a3d', 'hot chicken plate', [['&#129362;', 'Pickles', '#7fb85a'], ['&#127838;', 'Bread', '#e2b673'], ['&#127798;', 'Hot spice', '#ff3a1a'], ['&#127855;', 'Honey', '#ffb93a'], ['&#129388;', 'Slaw', '#bfe3a0'], ['&#129480;', 'Butter', '#fff0a0']]]
  };
  var SX = 3.4, SZ = 2.8, LEN = [3, 4, 5];
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:9;user-select:none;-webkit-user-select:none;touch-action:none'; document.body.appendChild(ui);
  function el(css, html, fn) { var d = document.createElement('div'); d.style.cssText = css; d.innerHTML = html || ''; if (fn) d.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); fn(e); }); ui.appendChild(d); return d; }
  var btn = el('position:absolute;pointer-events:auto;right:10px;bottom:148px;background:#ffd23f;color:#111;border-radius:12px;padding:9px 13px;font-weight:800;font-size:16px;display:none', 'Work the order window', function () { start(); });
  btn.id = 'vorBtn';
  var pan = el('position:absolute;pointer-events:auto;left:50%;bottom:20px;transform:translateX(-50%);width:min(94vw,380px);background:rgba(15,19,32,.96);color:#fff;border:1px solid #ffd23f;border-radius:16px;padding:14px;display:none', '', function (e) { var t = e.target.closest ? e.target.closest('[data-a]') : e.target, a = t && t.dataset.a; if (a === 'x') close(); else if (a === 'go') start(); else if (a === 't') tap(+t.dataset.i, t); });
  pan.id = 'vorPan';
  var B = 'padding:10px;border-radius:10px;font-weight:800;text-align:center;';
  function close() { pan.style.display = 'none'; gm = null; }
  function head(t) { return '<div style="font-size:10px;font-weight:800;letter-spacing:1px;color:' + gm.c + '">' + gm.r.toUpperCase() + ' &middot; ORDER UP</div><div style="font-size:19px;font-weight:900;margin:3px 0 8px">' + t + '</div>'; }
  function slots(show) {
    var h = '<div style="display:flex;gap:6px;justify-content:center;min-height:58px;margin-bottom:10px">';
    gm.ord.forEach(function (k, i) { var on = show || i < gm.i, q = gm.T[k]; h += '<div' + (show ? ' data-k="' + k + '"' : '') + ' style="width:54px;border-radius:10px;padding:5px 0;text-align:center;font-size:9px;background:#232838;border:1px solid ' + (on ? gm.c : 'rgba(255,255,255,.15)') + '"><div style="font-size:24px;line-height:30px">' + (on ? q[0] : '&#10067;') + '</div>' + (on ? q[1] : '&nbsp;') + '</div>'; });
    return h + '</div>';
  }
  function order() { var a = [0, 1, 2, 3, 4, 5], o = []; for (var i = 0; i < LEN[gm.lv]; i++) o.push(a.splice(Math.floor(Math.random() * a.length), 1)[0]); gm.ord = o; gm.i = 0; gm.ph = 'show'; gm.t = 2; paint(''); tone(880, 0.12); tone(1320, 0.2, 0.2, 0.12); }
  function start() {
    var r = v.P.room; if (!r || !K[r.n]) return; day();
    gm = { r: r.n, c: K[r.n][0], w: K[r.n][1], T: K[r.n][2], lv: 0 }; pan.style.borderColor = gm.c; pan.style.display = 'block'; order();
  }
  function paint(msg) {
    var h = head('Order ' + (gm.lv + 1) + ' of 3');
    if (gm.ph === 'show') h += '<div style="font-size:13px;opacity:.85;margin-bottom:8px">Remember this ' + gm.w + '. It hides in two seconds.</div>' + slots(1);
    else {
      h += '<div style="font-size:13px;opacity:.85;margin-bottom:8px">' + (msg || 'Now tap the toppings in the same order.') + '</div>' + slots(0) + '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">';
      gm.T.forEach(function (q, i) { h += '<div data-a="t" data-i="' + i + '" style="' + B + 'background:#232838;border:1px solid rgba(255,255,255,.2);font-size:11px"><div style="font-size:26px;line-height:32px;pointer-events:none">' + q[0] + '</div>' + q[1] + '</div>'; });
      h += '</div>';
    }
    pan.innerHTML = h + '<div data-a="x" style="' + B + 'background:#232838;margin-top:10px;font-size:13px">Leave the window</div>';
  }
  function tap(i, t) {
    if (!gm || gm.ph !== 'tap') return; var tb = tubs[gm.r]; if (tb && tb[i]) tb[i].t = 0.25;
    if (gm.ord[gm.i] !== i) { tone(150, 0.25, 0.15); gm.ph = 'res'; pan.innerHTML = head('Mixed up') + '<div style="font-size:13px;opacity:.85;margin-bottom:8px">That one was not next. Here is what they asked for:</div>' + slots(1) + '<div style="display:flex;gap:8px"><div data-a="go" style="' + B + 'flex:2;background:' + gm.c + ';color:#111">Start over</div><div data-a="x" style="' + B + 'flex:1;background:#232838">Leave</div></div>'; return; }
    gm.i++; tone(520 + gm.i * 90, 0.15);
    if (gm.i < gm.ord.length) { paint('Good. Keep going.'); return; }
    S.n++; gm.lv++; tone(784, 0.15, 0.2, 0.1); tone(1047, 0.3, 0.2, 0.22);
    if (gm.lv < 3) { save(); order(); return; }
    day(); var first = !S.paid[gm.r]; if (first) { S.paid[gm.r] = 1; coins(12); } save(); gm.ph = 'res';
    pan.innerHTML = head('Order up! All three out the window') + '<div style="font-size:14px;line-height:1.5">' + (first ? '+12 coins.' : 'Coins for this kitchen come once a day.') + ' You have filled ' + S.n + ' orders in all.<br><span style="opacity:.7;font-size:12px">Coins are in-game only.</span></div><div style="display:flex;gap:8px;margin-top:10px"><div data-a="go" style="' + B + 'flex:1;background:' + gm.c + ';color:#111">Another rush</div><div data-a="x" style="' + B + 'flex:1;background:#232838">Done</div></div>';
  }
  function build(r) {
    if (built[r.n]) return; built[r.n] = 1; G = new pc.Entity(); world.addChild(G); G.setLocalPosition(r.x, 0, r.z);
    var k = K[r.n], gl = m('#000000', k[0]), tb = [];
    b('box', m('#2a2c36'), SX, 0.55, SZ - 1.7, 3, 1.1, 0.9); b('box', m('#e9edf2'), SX, 1.13, SZ - 1.7, 3.2, 0.08, 1.05);
    k[2].forEach(function (q, i) { tb.push({ e: b('cylinder', m(q[2], q[2]), SX - 1.2 + i * 0.48, 1.27, SZ - 1.7, 0.36, 0.2, 0.36), t: 0 }); });
    [-1.5, 1.5].forEach(function (x) { b('cylinder', m('#c9d0d6'), SX + x, 1.6, SZ - 2.1, 0.07, 3.2, 0.07); });
    b('box', m('#1a1d28'), SX, 3, SZ - 2.1, 3.2, 0.7, 0.1); b('box', gl, SX, 3, SZ - 2.04, 2.4, 0.16, 0.03); b('box', gl, SX, 3.42, SZ - 2.1, 3.3, 0.06, 0.14);
    b('torus', m('#000000', '#ffd23f'), SX, 0.14, SZ, 1.6, 0.25, 1.6);
    tubs[r.n] = tb;
  }
  app.on('update', function (dt) {
    if (!v) { v = window.__v; world = app.root.findByName('VilleWorld'); if (!v || !world) { v = null; return; } }
    var P = v.P, r = P.room, near = false; tm += dt;
    if (r && K[r.n]) {
      build(r); near = Math.hypot(P.x - r.x - SX, P.z - r.z - SZ) < 1.8;
      tubs[r.n].forEach(function (q) { if (q.t > 0) { q.t -= dt; var s = q.t > 0 ? 0.5 : 0.36; q.e.setLocalScale(s, q.t > 0 ? 0.34 : 0.2, s); } });
    }
    if (gm) {
      if (!near || !r || r.n !== gm.r) close();
      else if (gm.ph === 'show' && (gm.t -= dt) <= 0) { gm.ph = 'tap'; paint(''); }
    }
    var on = near && !gm; if (on !== btn.on) { btn.on = on; btn.style.display = on ? 'block' : 'none'; }
  });
})();
