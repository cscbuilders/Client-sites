(function () {
  var app = pc.app || pc.AppBase.getApplication(), v, world, cam, ready = false, lx = 0, lz = 0, tm = 0, drv = null, yaw = 0, alt = 0, hx = 0, hz = 0, ax = 0, az = 0, coins = [], G, rot = [], img, zz = 0, tipT = 0, bx = 0, bz = 0;
  var W = { c: 0, own: {}, at: {} };
  try { var sv = JSON.parse(localStorage.getItem('ville5') || 'null'); if (sv) W = sv; } catch (e) { }
  function save() { try { localStorage.setItem('ville5', JSON.stringify(W)); } catch (e) { } }
  function C(h) { return new pc.Color().fromString(h); }
  var MC = {};
  function m(c, e, g) { var k = c + '|' + (e || '') + (g || ''); if (MC[k]) return MC[k]; var o = new pc.StandardMaterial(); o.diffuse = C(c); o.emissive = C(e || c); o.emissiveIntensity = e ? 2.4 : 0.12; o.useMetalness = true; o.metalness = g ? 0.5 : 0; o.gloss = g || 0.4; o.update(); return MC[k] = o; }
  function b(t, mt, x, y, z, sx, sy, sz, r) { var e = new pc.Entity(); e.addComponent('render', { type: t, material: mt, castShadows: true }); e.setLocalPosition(x, y, z); e.setLocalScale(sx, sy, sz); if (r) e.setLocalEulerAngles(r[0], r[1], r[2]); G.addChild(e); return e; }
  var DK = '#14161c', GL = '#0c1016', CH = '#d5dae0';
  function wheels(w, zs, r) { zs.forEach(function (z) { [-1, 1].forEach(function (s) { b('cylinder', m(DK), s * w, r / 2, z, r, 0.45, r, [0, 0, 90]); b('cylinder', m(CH, null, 0.9), s * (w + 0.24), r / 2, z, r * 0.5, 0.03, r * 0.5, [0, 0, 90]); }); }); }
  function lamps(w, y, zf, zb) { [-1, 1].forEach(function (s) { b('box', m('#000000', '#fff6c8'), s * w, y, zf, 0.4, 0.26, 0.06); b('box', m('#000000', '#ff2a2a'), s * w, y, zb, 0.4, 0.26, 0.06); }); }
  function truck(c, c2, cab, hgt) {
    var bd = m(c, null, 0.8), y = 0.55 + hgt;
    b('box', bd, 0, y, 0, 2.1, 0.8, 5.6); b('box', m(c2, null, 0.8), 0, y - 0.12, 0, 2.14, 0.22, 5.62);
    b('box', bd, 0, y + 0.85, 0.45, 2.0, 0.9, cab); b('box', m(GL, null, 0.95), 0, y + 0.9, 0.45, 2.04, 0.6, cab - 0.3); b('box', m(GL, null, 0.95), 0, y + 0.9, 0.45, 1.7, 0.6, cab + 0.04);
    b('box', m(DK), 0, y + 0.42, -1.75, 1.8, 0.04, 1.9); [-1, 1].forEach(function (s) { b('box', bd, s * 0.98, y + 0.6, -1.75, 0.14, 0.42, 2.1); }); b('box', bd, 0, y + 0.6, -2.74, 2.1, 0.42, 0.12);
    b('box', m(CH, null, 0.9), 0, y - 0.25, 2.86, 2.2, 0.28, 0.2); b('box', m(CH, null, 0.9), 0, y - 0.25, -2.86, 2.2, 0.28, 0.2); b('box', m(DK), 0, y + 0.1, 2.81, 1.3, 0.46, 0.06);
    lamps(0.82, y + 0.1, 2.82, -2.82); wheels(1.0, [1.8, -1.75], 0.85 + hgt * 0.5);
  }
  var V = [
    { id: 'pk', n: 'Classic Pickup', d: 'Old-school square body, two-tone red and white.', p: 60, k: 1.8, mk: function () { truck('#b3261e', '#f1f3f5', 1.7, 0); } },
    { id: 'wt', n: 'Work Truck', d: 'Big crew-cab truck for hauling gear to the gig.', p: 120, k: 2.1, mk: function () { truck('#1f3f7a', '#14161c', 2.5, 0.25); b('box', m('#000000', '#ffd23f'), 0, 2.25, 0.45, 1.2, 0.1, 0.3); } },
    { id: 'vt', n: 'Volt Truck', d: 'Angular steel electric truck. Quiet and quick.', p: 200, k: 2.7, mk: function () {
      var s = m('#b9c0c8', null, 0.92); b('box', s, 0, 0.95, 0, 2.2, 0.75, 5.8); b('box', s, 0, 1.72, 1.35, 2.16, 0.12, 2.7, [-24, 0, 0]); b('box', s, 0, 1.72, -1.4, 2.16, 0.12, 3.1, [21, 0, 0]);
      b('box', m(GL, null, 0.95), 0, 1.5, 0.2, 2.1, 0.62, 3.2); b('box', m('#000000', '#ffffff'), 0, 1.22, 2.91, 2.1, 0.07, 0.05); b('box', m('#000000', '#ff2a2a'), 0, 1.22, -2.91, 2.1, 0.07, 0.05); b('box', m(DK), 0, 0.5, 0, 2.3, 0.3, 5.9); wheels(1.05, [1.9, -1.9], 1.0);
    } },
    { id: 'tb', n: 'Tour Bus', d: 'Your own tour bus. Slow, but it is a tour bus.', p: 300, k: 1.3, mk: function () {
      b('box', m('#d9dde2', null, 0.85), 0, 2, 0, 2.8, 2.9, 10); b('box', m(GL, null, 0.95), 0, 2.5, 0, 2.84, 0.95, 9); b('box', m('#000000', '#ff4fa3'), 0, 1.4, 0, 2.86, 0.12, 10.02); b('box', m('#000000', '#39c6ff'), 0, 1.2, 0, 2.86, 0.08, 10.02);
      b('box', m(GL, null, 0.95), 0, 2.4, 5.02, 2.5, 1.4, 0.05); b('box', m('#000000', '#ffd23f'), 0, 3.2, 5.03, 1.8, 0.3, 0.04); lamps(1, 1.1, 5.03, -5.03); wheels(1.3, [3.4, -2.6, -3.7], 1.1);
    } },
    { id: 'hc', n: 'Helicopter', d: 'Take off from any road and fly over The Ville.', p: 500, k: 3, fly: 1, mk: function () {
      var c = m('#111318', null, 0.85); b('sphere', c, 0, 1.6, 0, 2.2, 2.1, 3.6); b('sphere', m(GL, null, 0.97), 0, 1.7, 0.75, 2, 1.7, 2.4); b('box', c, 0, 1.9, -3, 0.4, 0.5, 4); b('box', c, 0, 2.5, -4.9, 0.14, 1.5, 0.8);
      b('box', m('#000000', '#ff4fa3'), 0, 1.3, -0.2, 2.24, 0.1, 2.6); [-1, 1].forEach(function (s) { b('box', m(CH, null, 0.9), s * 0.95, 0.12, 0.2, 0.12, 0.12, 3.6); b('cylinder', m(CH, null, 0.9), s * 0.9, 0.45, 1, 0.07, 0.7, 0.07); b('cylinder', m(CH, null, 0.9), s * 0.9, 0.45, -0.6, 0.07, 0.7, 0.07); });
      b('cylinder', m(CH, null, 0.9), 0, 2.8, 0, 0.14, 0.5, 0.14); var r = new pc.Entity(); r.setLocalPosition(0, 3.05, 0); G.addChild(r); var g0 = G; G = r; b('box', m(DK), 0, 0, 0, 8.4, 0.05, 0.34); b('box', m(DK), 0, 0, 0, 0.34, 0.05, 8.4); G = g0;
      var t = new pc.Entity(); t.setLocalPosition(0.14, 2.9, -4.9); G.addChild(t); G = t; b('box', m(CH), 0, 0, 0, 0.04, 1.5, 0.16); G = g0; rot = [r, t]; b('sphere', m('#000000', '#ff2a2a'), 0, 0.72, -1, 0.2, 0.2, 0.2);
    } }
    ,{ id: 'db', n: 'Dirt Bike', d: 'Goes anywhere: grass, hills and the Countryside.', p: 180, k: 1.3, any: 1, mk: function () {
      [1.25, -1.25].forEach(function (z) { b('cylinder', m(DK), 0, 0.75, z, 1.5, 0.3, 1.5, [0, 0, 90]); b('cylinder', m(CH, null, 0.9), 0, 0.75, z, 0.6, 0.34, 0.6, [0, 0, 90]); });
      b('box', m('#ff6a1a', null, 0.8), 0, 1.25, 0.1, 0.4, 0.5, 1.7); b('box', m(DK), 0, 1.55, -0.55, 0.36, 0.14, 1.1); b('box', m('#ff6a1a', null, 0.8), 0, 1.6, 1.25, 0.34, 0.08, 0.9, [-12, 0, 0]); b('box', m('#ff6a1a', null, 0.8), 0, 1.5, -1.3, 0.3, 0.07, 0.8, [14, 0, 0]);
      b('box', m(CH, null, 0.9), 0, 1.5, 1.0, 0.1, 1.5, 0.1, [-22, 0, 0]); b('cylinder', m(DK), 0, 2.15, 0.75, 0.08, 1.2, 0.08, [0, 0, 90]); b('box', m('#000000', '#fff6c8'), 0, 1.85, 1.1, 0.3, 0.3, 0.06); b('box', m(CH, null, 0.9), 0.24, 0.9, -0.7, 0.12, 0.12, 1.3);
    } },
    { id: 'bt', n: 'Lake Boat', d: 'Waits for you at the Ville Lake dock.', p: 150, k: 2.4, boat: 1, mk: function () {
      var w = m('#f4f6f8', null, 0.85); b('box', w, 0, 0.45, -0.4, 2.3, 0.9, 4.6); b('cone', w, 0, 0.45, 2.9, 2.3, 2.2, 0.9, [90, 0, 0]); b('box', m('#000000', '#ff4fa3'), 0, 0.62, -0.4, 2.34, 0.12, 4.62); b('box', m('#12303f'), 0, 0.92, -0.4, 1.9, 0.04, 4.2);
      b('box', m(GL, null, 0.95), 0, 1.3, 1.1, 1.9, 0.7, 0.08, [-22, 0, 0]); b('box', m('#c8322c'), -0.5, 1.1, -0.2, 0.7, 0.4, 0.7); b('box', m('#c8322c'), 0.5, 1.1, -0.2, 0.7, 0.4, 0.7); b('box', m('#c8322c'), 0, 1.1, -1.9, 1.8, 0.4, 0.6);
      b('box', m(DK), 0, 0.9, -2.95, 0.6, 1.1, 0.5); b('box', m('#000000', '#39c6ff'), 0, 0.12, -0.4, 2.6, 0.03, 5.6);
    } }
  ];
  var ENT = {};
  function ent(o) { if (ENT[o.id]) return ENT[o.id]; G = new pc.Entity(); world.addChild(G); o.mk(); return ENT[o.id] = G; }
  function by(id) { for (var i = 0; i < V.length; i++) if (V[i].id === id) return V[i]; }
  function road(x, z) { return (Math.abs(x) < 4.6 && z > -99 && z < 99) || (z > 5.4 && z < 14.6 && x > -124 && x < 204); }
  // UI
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:7;user-select:none;-webkit-user-select:none'; document.body.appendChild(ui);
  function el(css, fn) { var d = document.createElement('div'); d.style.cssText = css; if (fn) d.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); fn(e); }); ui.appendChild(d); return d; }
  var chip = el('position:absolute;pointer-events:auto;left:10px;top:196px;background:rgba(12,15,24,.72);color:#ffd23f;border:1px solid rgba(255,210,63,.5);border-radius:12px;padding:6px 9px;font-weight:800;font-size:12px', function () { open(); });
  function paintChip() { chip.innerHTML = '&#129689; ' + W.c + ' &middot; Garage'; }
  window.__vc = { add: function (n) { W.c += n; save(); paintChip(); }, get: function () { return W.c; } };
  var act = el('position:absolute;pointer-events:auto;right:10px;bottom:202px;background:#ff8a3d;color:#111;border-radius:12px;padding:9px 13px;font-weight:800;font-size:16px;display:none', function () { if (act.fn) act.fn(); });
  var tip = el('position:absolute;left:50%;top:92px;transform:translateX(-50%);background:rgba(12,15,24,.8);color:#fff;border-radius:10px;padding:6px 10px;font-size:12px;font-weight:700;display:none');
  var sheet = el('position:absolute;inset:0;pointer-events:auto;background:rgba(6,8,14,.94);display:none;overflow:auto;padding:14px;box-sizing:border-box;color:#fff');
  function open() {
    var h = '<div style="display:flex;justify-content:space-between;align-items:center"><div style="font-size:20px;font-weight:900;letter-spacing:2px">GARAGE</div><div data-x="1" style="padding:8px 14px;border-radius:10px;background:#39c6ff;color:#04121c;font-weight:800">Close</div></div><div style="font-size:10px;font-weight:800;letter-spacing:1px;color:#ffd23f;margin-top:4px">VILLE COINS &middot; IN-GAME ONLY, NOT REAL MONEY</div><div style="font-size:15px;font-weight:800;margin:8px 0">&#129689; ' + W.c + ' coins</div><div style="font-size:12px;opacity:.8;margin-bottom:10px">Pick up the gold coins on the streets. They come back after a while.</div>';
    V.forEach(function (o) {
      var own = W.own[o.id], can = W.c >= o.p;
      h += '<div style="padding:12px;border-radius:12px;background:rgba(255,255,255,.07);margin-bottom:8px"><div style="font-weight:900;font-size:16px">' + o.n + '</div><div style="font-size:12px;opacity:.85;margin:3px 0 9px">' + o.d + '</div><div data-v="' + o.id + '" style="text-align:center;padding:10px;border-radius:10px;font-weight:900;' + (own ? 'background:#7dff8a;color:#111">Bring it here' : can ? 'background:#ffd23f;color:#111">Unlock &middot; ' + o.p + ' coins' : 'background:rgba(255,255,255,.12);color:rgba(255,255,255,.6)">' + o.p + ' coins &middot; you need ' + (o.p - W.c) + ' more') + '</div></div>';
    });
    sheet.innerHTML = h; sheet.style.display = 'block';
  }
  sheet.addEventListener('click', function (e) {
    var t = e.target; if (t.dataset.x) { sheet.style.display = 'none'; return; }
    var o = t.dataset.v && by(t.dataset.v); if (!o) return;
    if (!W.own[o.id]) { if (W.c < o.p) return; W.c -= o.p; W.own[o.id] = 1; if (o.boat) { W.at.bt = { x: 196, z: -14.5, y: 90 }; place(o); tipT = 6; } save(); paintChip(); open(); return; }
    var P = v.P; if (P.room || drv) { sheet.style.display = 'none'; return; }
    if (o.boat) { W.at.bt = { x: 196, z: -14.5, y: 90 }; save(); place(o); sheet.style.display = 'none'; tipT = 5; return; }
    W.at[o.id] = { x: P.x + (o.id === 'tb' || o.fly ? 5 : 3.4), z: P.z, y: 0 }; save(); place(o); sheet.style.display = 'none';
  });
  function place(o) { var a = W.at[o.id]; if (a) { var e = ent(o); e.enabled = true; e.setLocalPosition(a.x, 0, a.z); e.setLocalEulerAngles(0, a.y || 0, 0); } }
  function setup() {
    v = window.__v; world = app.root.findByName('VilleWorld'); cam = app.root.findByName('VilleCam'); if (!v || !world || !cam) return false;
    var cm = m('#000000', '#ffd23f'), pts = [], i;
    for (i = -90; i <= 90; i += 12) pts.push([i % 24 ? 2.6 : -2.6, i]);
    for (i = -116; i <= 196; i += 13) pts.push([i, i % 2 ? 7.6 : 12.4]);
    pts.forEach(function (p) { if (Math.abs(p[0]) < 6 && p[1] > 4 && p[1] < 16) return; var e = new pc.Entity(); e.addComponent('render', { type: 'cylinder', material: cm, castShadows: false }); e.setLocalScale(0.9, 0.12, 0.9); e.setLocalPosition(p[0], 1.1, p[1]); world.addChild(e); coins.push({ e: e, x: p[0], z: p[1], t: 0 }); });
    V.forEach(function (o) { if (W.own[o.id] && W.at[o.id]) place(o); });
    paintChip(); lx = v.P.x; lz = v.P.z; return true;
  }
  app.on('update', function (dt) {
    if (!ready) { ready = setup(); if (!ready) return; }
    var P = v.P, o = drv && by(drv), e, i; tm += dt;
    if (drv && P.room) { W.at[drv] = { x: P.back.x + 3.4, z: P.back.z, y: yaw }; place(o); drv = null; o = null; save(); v.Z.zoom = zz || 1; }
    var dx = P.x - lx, dz = P.z - lz, d = Math.hypot(dx, dz), mv = d > 0.004 && d < 2;
    var px = P.x, pz = P.z;
    if (o && (o.fly || o.boat)) {
      P.x = ax; P.z = az; P.goal = null; if (mv) { hx += dx * o.k; hz += dz * o.k; var ty = Math.atan2(dx, dz) * 57.2958, df = ((ty - yaw + 540) % 360) - 180; yaw += df * Math.min(1, dt * 4); }
      hx = Math.max(-135, Math.min(300, hx)); hz = Math.max(-110, Math.min(110, hz)); if (o.boat) { var dl = Math.hypot(hx - 250, hz + 10); if (dl > 56) { hx = 250 + (hx - 250) * 56 / dl; hz = -10 + (hz + 10) * 56 / dl; } }
      alt += ((o.boat ? 0 : 11) - alt) * Math.min(1, dt * 1.2); e = ENT[drv]; e.setLocalPosition(hx, alt + Math.sin(tm * 2) * 0.15, hz); e.setLocalEulerAngles(mv ? (o.boat ? -4 : 7) : 0, yaw, 0);
      var cp = cam.getLocalPosition(); cam.setLocalPosition(cp.x + hx - ax, cp.y + alt + 1.5, cp.z + hz - az); px = hx; pz = hz;
    } else if (o) {
      if (mv && (o.any || (road(P.x, P.z) && road(P.x + dx * o.k, P.z + dz * o.k)))) { P.x += dx * o.k; P.z += dz * o.k; }
      if (mv) { var t2 = Math.atan2(dx, dz) * 57.2958, d2 = ((t2 - yaw + 540) % 360) - 180; yaw += d2 * Math.min(1, dt * 7); }
      e = ENT[drv]; e.setLocalPosition(P.x, 0, P.z); e.setLocalEulerAngles(0, yaw, 0);
      var c2 = cam.getLocalPosition(); cam.setLocalPosition(c2.x, c2.y + 1.4, c2.z); px = P.x; pz = P.z;
    }
    if (rot.length) { var sp = (drv === 'hc' ? 1400 : 0) * dt; rot[0].rotateLocal(0, sp, 0); rot[1].rotateLocal(sp, 0, 0); }
    if (drv) { if (!img) img = document.querySelector('img[style*="transform-origin"]'); if (img) img.style.display = 'none'; }
    lx = P.x; lz = P.z;
    // coins
    for (i = 0; i < coins.length; i++) { var c = coins[i]; if (c.t > 0) { c.t -= dt; if (c.t <= 0) c.e.enabled = true; continue; } c.e.setLocalEulerAngles(90, tm * 140, 0); if (!P.room && !(o && (o.fly || o.boat)) && Math.abs(px - c.x) < 2.2 && Math.abs(pz - c.z) < 2.2) { c.t = 90; c.e.enabled = false; W.c += 5; save(); paintChip(); } }
    // action
    var lb = '', fn = null, tp = '';
    if (!P.room) {
      if (o && o.boat) { if (Math.hypot(hx - 192, hz + 10) < 12) { lb = 'Dock the boat'; fn = function () { P.x = bx; P.z = bz; W.at.bt = { x: 196, z: -14.5, y: 90 }; save(); place(o); drv = null; lx = P.x; lz = P.z; v.Z.zoom = zz || 1; }; } else tp = 'Head back to the dock to get off'; }
      else if (o && o.fly) { var nr = Math.abs(hx) < 10 && hz > -98 && hz < 98 ? [Math.max(-3.6, Math.min(3.6, hx)), hz] : hz > 0 && hz < 20 && hx > -123 && hx < 203 ? [hx, Math.max(6.4, Math.min(13.6, hz))] : null; if (nr) { lb = 'Land'; fn = function () { hx = nr[0]; hz = nr[1]; P.x = hx; P.z = hz; W.at.hc = { x: hx + 4.5, z: hz, y: yaw }; save(); place(o); drv = null; alt = 0; lx = P.x; lz = P.z; v.Z.zoom = zz || 1; }; } else tp = 'Fly over a road to land'; }
      else if (o) { lb = 'Get out'; fn = function () { W.at[drv] = { x: P.x + Math.cos(yaw * 0.01745) * 3, z: P.z - Math.sin(yaw * 0.01745) * 3, y: yaw }; save(); place(o); drv = null; v.Z.zoom = zz || 1; }; }
      else for (i = 0; i < V.length; i++) { var q = V[i], a = W.own[q.id] && W.at[q.id]; if (a && Math.hypot(P.x - a.x, P.z - a.z) < (q.id === 'tb' || q.fly || q.boat ? 9 : 4.6)) { if (q.fly && !road(P.x, P.z)) { tp = 'Stand on a road to take off'; break; } lb = (q.fly ? 'Take off: ' : q.boat ? 'Board the ' : 'Drive ') + q.n; fn = (function (q, a) { return function () { drv = q.id; yaw = a.y || 0; P.goal = null; zz = v.Z.zoom; v.Z.zoom = Math.max(zz || 1, q.fly ? 2.6 : q.id === 'tb' || q.boat ? 2.4 : 1.9); if (q.fly) { ax = P.x; az = P.z; hx = a.x; hz = a.z; alt = 0; } if (q.boat) { bx = P.x; bz = P.z; P.x = ax = 190; P.z = az = 10; hx = 198; hz = -10; alt = 0; } lx = P.x; lz = P.z; }; })(q, a); break; } }
    }
    act.fn = fn; if (lb !== act.lab) { act.lab = lb; act.style.display = lb ? 'block' : 'none'; act.textContent = lb; }
    if (tipT > 0) { tipT -= dt; if (!tp) tp = 'Your boat is at the Ville Lake dock. Take the tube to Ville Lake.'; }
    if (tp !== tip.lab) { tip.lab = tp; tip.style.display = tp ? 'block' : 'none'; tip.textContent = tp; }
  });
})();
