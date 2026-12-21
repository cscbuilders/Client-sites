(function () {
  if (window.__vex) return; window.__vex = 1;
  var app = pc.app || pc.AppBase.getApplication(), v, world, G, ready = false, tm = 0, ac = null, board, gates = [], picks = [], snow = [], lx = 0, lz = 0, mon = new Date().getMonth();
  var S = { on: 0, pk: {}, all: 0 };
  try { var j = JSON.parse(localStorage.getItem('ville12') || 'null'); if (j) for (var k in j) S[k] = j[k]; } catch (e) { }
  function save() { try { localStorage.setItem('ville12', JSON.stringify(S)); } catch (e) { } }
  function ls(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function coins(n) { if (window.__vc) window.__vc.add(n); }
  function C(h) { return new pc.Color().fromString(h); }
  function m(c, e) { var o = new pc.StandardMaterial(); o.diffuse = C(c); o.emissive = C(e || c); o.emissiveIntensity = e ? 2.4 : 0.25; o.useMetalness = true; o.gloss = 0.5; o.update(); return o; }
  function b(t, mt, x, y, z, sx, sy, sz, r, p) { var e = new pc.Entity(); e.addComponent('render', { type: t, material: mt, castShadows: false }); e.setLocalPosition(x, y, z); e.setLocalScale(sx, sy, sz); if (r) e.setLocalEulerAngles(r[0], r[1], r[2]); (p || G).addChild(e); return e; }
  function tone(f, d, g, at) { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); var o = ac.createOscillator(), a = ac.createGain(), t = ac.currentTime + (at || 0); o.type = 'triangle'; o.frequency.value = f; a.gain.setValueAtTime(g || 0.2, t); a.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(a); a.connect(ac.destination); o.start(t); o.stop(t + d); } catch (e) { } }
  function road(x, z) { return (Math.abs(x) < 4.6 && z > -99 && z < 99) || (z > 5.4 && z < 14.6 && x > -124 && x < 204); }
  var RIDES = { pk: 'Classic Pickup', wt: 'Work Truck', vt: 'Volt Truck', tb: 'Tour Bus', hc: 'Helicopter', db: 'Dirt Bike', bt: 'Lake Boat' };
  var PK = [[2, -90], [-2, -55], [3, -15], [-3, 45], [2, 90], [-110, 8], [-70, 12], [-30, 7], [40, 12], [90, 8], [150, 12], [185, 10]], GZ = [-92, -45, 28, 84], PAL = ['#ff4fa3', '#39c6ff', '#ffd23f', '#7dff8a'];
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:9;user-select:none;-webkit-user-select:none;touch-action:none'; document.body.appendChild(ui);
  function el(css, html, fn) { var d = document.createElement('div'); d.style.cssText = css; d.innerHTML = html || ''; if (fn) d.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); fn(e); }); ui.appendChild(d); return d; }
  var chip = el('position:absolute;pointer-events:auto;left:10px;top:332px;background:rgba(12,15,24,.78);color:#fff;border:1px solid rgba(255,255,255,.25);border-radius:12px;padding:7px 11px;font-weight:700;font-size:13px', '', function () { S.on = S.on ? 0 : 1; save(); paintChip(); say(S.on ? 'Skateboard out. It is quick on the roads.' : 'Skateboard put away.'); });
  var btn = el('position:absolute;pointer-events:auto;right:10px;bottom:364px;background:#b98cff;color:#111;border-radius:12px;padding:9px 13px;font-weight:800;font-size:16px;display:none', 'Open your trophy shelf', function () { shelf(); });
  var card = el('position:absolute;pointer-events:auto;left:50%;top:50%;transform:translate(-50%,-50%);width:min(86vw,340px);background:#0f1320;color:#fff;border:1px solid #b98cff;border-radius:16px;padding:16px;display:none', '', function (e) { if (e.target.dataset.x) card.style.display = 'none'; });
  var toast = el('position:absolute;left:50%;bottom:462px;transform:translateX(-50%);background:rgba(12,15,24,.85);color:#fff;border:1px solid #b98cff;border-radius:12px;padding:8px 13px;font-weight:700;font-size:13px;display:none;white-space:nowrap'), tt = 0;
  function say(s) { toast.innerHTML = s; toast.style.display = 'block'; tt = 3; }
  function paintChip() { chip.innerHTML = '&#128761; Board: ' + (S.on ? 'on' : 'off'); chip.style.borderColor = S.on ? '#7dff8a' : 'rgba(255,255,255,.25)'; }
  function row(a, c) { return '<div style="display:flex;justify-content:space-between;padding:7px 0;border-top:1px solid rgba(255,255,255,.12);font-size:14px"><span>' + a + '</span><b>' + c + '</b></div>'; }
  function shelf() {
    var f = ls('ville6') || {}, g = ls('ville5') || {}, q = ls('ville8') || {}, s9 = ls('ville9') || {}, s7 = 0, own = []; try { s7 = +(localStorage.getItem('ville7') || 0); } catch (e) { }
    for (var k in (g.own || {})) if (RIDES[k]) own.push(RIDES[k]);
    card.innerHTML = '<div style="font-size:10px;font-weight:800;letter-spacing:1px;color:#b98cff">HOME &middot; VILLE PINES</div><div style="font-size:20px;font-weight:900;margin:4px 0 8px">Your trophy shelf</div>' + row('Gold records found', Object.keys(f.rec || {}).length + ' of 6') + row('Guitar picks found', Object.keys(S.pk).length + ' of 12') + row('Best street set', s7 + '%') + row('Best booth take', (s9.best || 0) + ' of 5') + row('Kinds of fish caught', Object.keys(q.fish || {}).length + ' of 7') + row('Ferris wheel rides', q.rides || 0) + '<div style="padding:7px 0;border-top:1px solid rgba(255,255,255,.12);font-size:14px">Rides in your garage<br><b>' + (own.length ? own.join(', ') : 'None yet. Coins unlock them in the Garage.') + '</b></div><div data-x="1" style="margin-top:10px;padding:10px;border-radius:10px;font-weight:800;text-align:center;background:#b98cff;color:#111">Close</div>'; card.style.display = 'block';
  }
  function setup() {
    v = window.__v; world = app.root.findByName('VilleWorld'); if (!v || !world) return false; G = new pc.Entity(); world.addChild(G);
    board = new pc.Entity(); G.addChild(board); b('box', m('#ff4fa3', '#ff4fa3'), 0, 0.16, 0, 0.42, 0.06, 1.5, null, board); [-0.5, 0.5].forEach(function (z) { b('cylinder', m('#f1f3f5'), 0, 0.08, z, 0.14, 0.5, 0.14, [0, 0, 90], board); }); board.enabled = false;
    GZ.forEach(function (z, i) { var c = m('#000000', PAL[i]); b('box', c, -4.9, 2.6, z, 0.3, 5.2, 0.3); b('box', c, 4.9, 2.6, z, 0.3, 5.2, 0.3); var top = b('box', c, 0, 5.3, z, 10.1, 0.3, 0.3); b('box', m('#000000', '#ffffff'), 0, 4.6, z, 2.4, 0.5, 0.1); gates.push({ z: z, t: 0, e: top }); });
    PK.forEach(function (q, i) { var e = b('cone', m('#000000', '#b98cff'), q[0], 0.9, q[1], 0.6, 0.12, 0.6, [90, 0, 0]); e.enabled = !S.pk[i]; picks.push(e); });
    var hx = -73, hz = 56; b('box', m('#3a3d48'), hx, 0.06, hz, 10, 0.1, 9); b('box', m('#e7dcc8'), hx, 1.9, hz + 2, 7, 3.6, 4.4); b('box', m('#8a2a22'), hx, 4.1, hz + 2, 7.8, 0.9, 5.2); b('box', m('#6a4a30'), hx, 0.25, hz - 1.2, 7, 0.3, 2); b('box', m('#5a3a22'), hx - 2, 1.2, hz - 0.22, 1.1, 2.2, 0.1); b('box', m('#000000', '#ffd89a'), hx + 1.6, 2.1, hz - 0.22, 1.6, 1.2, 0.1); [-3.3, 3.3].forEach(function (x) { b('cylinder', m('#f1f3f5'), hx + x, 1.6, hz - 2, 0.16, 3, 0.16); }); b('box', m('#8a2a22'), hx, 3.2, hz - 1.2, 7.4, 0.2, 2.4);
    b('box', m('#2a2c32'), hx + 3.9, 1.2, hz - 3.4, 2.6, 2.2, 0.3); var rec = (ls('ville6') || {}).rec || {}, n = Object.keys(rec).length; for (var i = 0; i < 6; i++) b('cylinder', m(i < n ? '#d9b44a' : '#3a3d48', i < n ? '#ffd23f' : null), hx + 3.1 + (i % 3) * 0.8, 1.7 - (i > 2 ? 0.9 : 0), hz - 3.58, 0.6, 0.04, 0.6, [90, 0, 0]);
    b('torus', m('#000000', '#b98cff'), hx + 2, 0.16, hz - 4.6, 1.6, 0.25, 1.6);
    if (mon === 11) { var tx = -9, tz = 3; b('cylinder', m('#5a3a22'), tx, 0.5, tz, 0.5, 1, 0.5); [[3.2, 2.2, 1.9], [2.5, 2, 3.4], [1.7, 1.8, 4.8]].forEach(function (q) { b('cone', m('#1f7a3a'), tx, q[2], tz, q[0], q[1], q[0]); }); b('sphere', m('#000000', '#ffd23f'), tx, 6, tz, 0.5, 0.5, 0.5); for (i = 0; i < 14; i++) { var a = i * 1.9, r = 1.45 - i * 0.085; b('sphere', m('#000000', PAL[i % 4]), tx + Math.cos(a) * r, 1.4 + i * 0.3, tz + Math.sin(a) * r, 0.2, 0.2, 0.2); } for (i = 0; i < 50; i++) snow.push({ e: b('sphere', m('#ffffff', '#ffffff'), 0, -20, 0, 0.09, 0.09, 0.09), x: (Math.random() - 0.5) * 30, y: Math.random() * 12, z: (Math.random() - 0.5) * 30, s: 1.2 + Math.random() }); }
    if (mon === 9) for (i = 0; i < 10; i++) { b('sphere', m('#ff8a3d'), i % 2 ? 5.4 : -5.4, 0.35, 16 + i * 8, 0.8, 0.65, 0.8); b('cylinder', m('#3a6a2a'), i % 2 ? 5.4 : -5.4, 0.72, 16 + i * 8, 0.1, 0.2, 0.1); }
    paintChip(); lx = v.P.x; lz = v.P.z; return true;
  }
  app.on('update', function (dt) {
    if (!ready) { ready = setup(); if (!ready) return; }
    var P = v.P, out = !P.room; tm += dt; if (tt > 0 && (tt -= dt) <= 0) toast.style.display = 'none';
    var dx = P.x - lx, dz = P.z - lz, d = Math.hypot(dx, dz), sp = dt > 0 ? d / Math.min(dt, 0.05) : 0, ride = false;
    if (S.on && out && d > 0.005 && d < 2 && sp < 7.5 && road(P.x, P.z)) { var nx = P.x + dx * 0.8, nz = P.z + dz * 0.8; if (road(nx, nz)) { P.x = nx; P.z = nz; sp *= 1.8; } ride = true; board.setLocalPosition(P.x, 0, P.z); board.setLocalEulerAngles(0, Math.atan2(dx, dz) * 57.3, 0); }
    if (board.enabled !== ride) board.enabled = ride;
    if (out && d < 3) gates.forEach(function (g) { if (g.t > 0) { g.t -= dt; return; } if (Math.abs(P.x) < 4.6 && (lz - g.z) * (P.z - g.z) <= 0 && lz !== P.z && sp > 9) { g.t = 45; coins(5); say('&#11088; Stunt gate! +5 coins (in-game only)'); tone(660, 0.15); tone(990, 0.3, 0.2, 0.1); } });
    gates.forEach(function (g) { var s = g.t > 0 ? 0.12 : 0.3 + 0.08 * Math.sin(tm * 4 + g.z); g.e.setLocalScale(10.1, s, s); });
    if (out) picks.forEach(function (e, i) { if (!e.enabled) return; e.setLocalEulerAngles(90, tm * 120, 0); if (Math.hypot(P.x - PK[i][0], P.z - PK[i][1]) < 1.6) { e.enabled = false; S.pk[i] = 1; var n = Object.keys(S.pk).length; coins(3); tone(784, 0.2); if (n >= 12 && !S.all) { S.all = 1; coins(100); say('&#127928; All 12 guitar picks found! +100 coins'); } else say('&#127928; Guitar pick ' + n + ' of 12 &middot; +3 coins'); save(); } });
    if (snow.length) snow.forEach(function (f) { f.y -= f.s * dt; if (f.y < 0) f.y = 12; f.e.setLocalPosition(out ? P.x + f.x : 0, out ? f.y : -20, P.z + f.z); });
    lx = P.x; lz = P.z;
    var on = out && card.style.display === 'none' && Math.hypot(P.x + 71, P.z - 51.4) < 2.4; if (on !== btn.on) { btn.on = on; btn.style.display = on ? 'block' : 'none'; }
  });
})();
