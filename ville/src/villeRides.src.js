(function () {
  // The Ville: golf cart and hot rod, two free rides that are faster on the roads (batch 11).
  if (window.__vrd) return; window.__vrd = 1;
  var app = pc.app || pc.AppBase.getApplication(), v, world, meE = null, ready = false, cur = null, lx = 0, lz = 0, tm = 0, ac = null, grp;
  // n: name, k: extra speed on roads, s: seat height, x/z: where it is parked
  var R = [{ n: 'golf cart', k: 0.9, s: 0.7, x: -22, z: 13.3, yaw: 90, c: '#7dff8a' }, { n: 'hot rod', k: 2.1, s: 0.6, x: 52, z: 13.3, yaw: 90, c: '#ff5a2a' }];
  try { var j = JSON.parse(localStorage.getItem('ville13') || 'null'); if (j && j.length === 2) j.forEach(function (q, i) { if (isFinite(q[0]) && isFinite(q[1])) { R[i].x = q[0]; R[i].z = q[1]; } }); } catch (e) { }
  function save() { try { localStorage.setItem('ville13', JSON.stringify(R.map(function (r) { return [Math.round(r.x * 10) / 10, Math.round(r.z * 10) / 10]; }))); } catch (e) { } }
  function C(h) { return new pc.Color().fromString(h); }
  function m(c, e, g) { var o = new pc.StandardMaterial(); o.diffuse = C(c); o.emissive = C(e || c); o.emissiveIntensity = e ? 2.5 : 0.2; o.useMetalness = true; o.gloss = g || 0.6; o.update(); return o; }
  function b(t, mt, x, y, z, sx, sy, sz, r) { var e = new pc.Entity(); e.addComponent('render', { type: t, material: mt, castShadows: false }); e.setLocalPosition(x, y, z); e.setLocalScale(sx, sy, sz); if (r) e.setLocalEulerAngles(r[0], r[1], r[2]); grp.addChild(e); return e; }
  function tone(f, d, at) { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.resume) ac.resume(); var o = ac.createOscillator(), a = ac.createGain(), t = ac.currentTime + (at || 0); o.type = 'square'; o.frequency.value = f; a.gain.setValueAtTime(0.08, t); a.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(a); a.connect(ac.destination); o.start(t); o.stop(t + d); } catch (e) { } }
  function road(x, z) { return (Math.abs(x) < 4.6 && z > -99 && z < 99) || (z > 5.4 && z < 14.6 && x > -124 && x < 204); }
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:9;user-select:none;-webkit-user-select:none;touch-action:none'; document.body.appendChild(ui);
  var btn = document.createElement('div'); btn.id = 'vrdBtn'; btn.style.cssText = 'position:absolute;pointer-events:auto;right:10px;bottom:418px;background:#7dff8a;color:#111;border-radius:12px;padding:9px 13px;font-weight:800;font-size:16px;display:none'; ui.appendChild(btn);
  // Step off any other ride first so speeds never stack.
  function offOthers() { var d = document.querySelectorAll('div'); for (var i = 0; i < d.length; i++) { var t = d[i].textContent || ''; if (d[i] !== btn && d[i].children.length === 0 && d[i].style.display !== 'none' && (t.indexOf('Hop off ') === 0 || t === 'Park hover bike' || t === 'Get out' || t === 'Land')) d[i].dispatchEvent(new Event('pointerdown', { bubbles: true, cancelable: true })); } }
  function findMe() { var P = v.P; meE = null; world.children.forEach(function (c) { var p = c.getLocalPosition(); if (!meE && !c.render && !c.light && !c.camera && c.children.length === 2 && Math.abs(p.x - P.x) < 0.2 && Math.abs(p.z - P.z) < 0.2 && R.every(function (r) { return r.e !== c; })) meE = c; }); }
  btn.addEventListener('pointerdown', function (e) {
    e.stopPropagation(); e.preventDefault(); if (!ready) return; var P = v.P;
    if (cur) { cur.x = P.x + 1.6; cur.z = P.z; cur = null; save(); tone(330, 0.12); return; }
    if (!btn.near) return; offOthers(); findMe(); cur = btn.near; cur.y = cur.yaw; P.goal = null; tone(440, 0.12); tone(cur.k > 1 ? 330 : 554, 0.2, 0.14);
  });
  function wheel(dk, x, z, r, w) { b('cylinder', dk, x, r / 2, z, r, w, r, [0, 0, 90]); b('cylinder', m('#c9d0d6', null, 0.9), x + (x > 0 ? 1 : -1) * (w / 2 + 0.005), r / 2, z, r * 0.5, 0.02, r * 0.5, [0, 0, 90]); }
  function setup() {
    v = window.__v; world = app.root.findByName('VilleWorld'); if (!v || !world) return false;
    var dk = m('#1a1d26', null, 0.4), hl = m('#000000', '#fff6c8'), tl = m('#000000', '#ff2a2a'), wh = m('#f1f3f5');
    // golf cart (front is +z)
    grp = R[0].e = new pc.Entity(); world.addChild(grp); var gr = m('#3fbf6a');
    b('box', gr, 0, 0.62, 0, 1.5, 0.45, 2.5); b('box', gr, 0, 0.95, 1, 1.4, 0.3, 0.5); b('box', wh, 0, 0.95, -0.35, 1.3, 0.2, 0.7); b('box', wh, 0, 1.3, -0.72, 1.3, 0.7, 0.14); b('box', gr, 0, 0.95, -1.05, 1.4, 0.3, 0.4);
    [[-0.68, 1.15], [0.68, 1.15], [-0.68, -0.85], [0.68, -0.85]].forEach(function (q) { b('cylinder', wh, q[0], 1.6, q[1], 0.07, 1.4, 0.07); }); b('box', wh, 0, 2.33, 0.15, 1.6, 0.1, 2.3); b('box', m('#000000', '#7dff8a'), 0, 2.4, 0.15, 1.3, 0.05, 2);
    b('cylinder', dk, 0, 1.25, 0.72, 0.05, 0.6, 0.05, [35, 0, 0]); b('torus', dk, 0, 1.5, 0.55, 0.5, 0.5, 0.5, [-55, 0, 0]);
    b('sphere', hl, -0.5, 0.75, 1.27, 0.24, 0.24, 0.1); b('sphere', hl, 0.5, 0.75, 1.27, 0.24, 0.24, 0.1); b('box', tl, 0, 0.75, -1.27, 1.1, 0.1, 0.05);
    wheel(dk, -0.8, 0.85, 0.6, 0.24); wheel(dk, 0.8, 0.85, 0.6, 0.24); wheel(dk, -0.8, -0.85, 0.6, 0.24); wheel(dk, 0.8, -0.85, 0.6, 0.24);
    b('cylinder', wh, 0.66, 2.9, -0.95, 0.03, 1.1, 0.03); b('box', m('#000000', '#ffd23f'), 0.66, 3.3, -0.75, 0.04, 0.3, 0.4);
    // hot rod
    grp = R[1].e = new pc.Entity(); world.addChild(grp); var rd = m('#c8221c', null, 0.85), fl = m('#000000', '#ff8a3d'), ch = m('#c9d0d6', null, 0.95);
    b('box', rd, 0, 0.62, -0.3, 1.5, 0.5, 2.6); b('box', rd, 0, 0.62, 1.55, 1.05, 0.42, 1.3); b('box', ch, 0, 0.62, 2.23, 0.9, 0.36, 0.08); b('box', ch, 0, 0.92, 1.4, 0.5, 0.2, 0.7); b('cylinder', ch, 0, 1.12, 1.4, 0.3, 0.2, 0.3);
    b('box', dk, 0, 0.9, -0.1, 1.2, 0.08, 0.9); b('box', dk, 0, 1.15, -0.62, 1.2, 0.5, 0.12); b('box', m('#8fe9ff', '#39c6ff'), 0, 1.15, 0.38, 1.3, 0.5, 0.06, [-18, 0, 0]); b('box', rd, 0, 0.98, -1.2, 1.5, 0.3, 0.8);
    [-1, 1].forEach(function (s) { b('box', fl, s * 0.76, 0.66, 0.5, 0.02, 0.16, 1.5); b('box', m('#000000', '#ffd23f'), s * 0.77, 0.62, 0.9, 0.02, 0.08, 0.9); b('cylinder', ch, s * 0.62, 0.38, -0.6, 0.12, 2.2, 0.12, [90, 0, 0]); b('sphere', hl, s * 0.36, 0.72, 2.26, 0.26, 0.26, 0.1); b('box', tl, s * 0.5, 0.7, -1.61, 0.3, 0.14, 0.04); });
    wheel(dk, -0.72, 1.6, 0.62, 0.22); wheel(dk, 0.72, 1.6, 0.62, 0.22); wheel(dk, -0.9, -1, 0.95, 0.42); wheel(dk, 0.9, -1, 0.95, 0.42);
    R[1].fx = [b('cone', fl, -0.62, 0.38, -1.85, 0.2, 0.5, 0.2, [-90, 0, 0]), b('cone', fl, 0.62, 0.38, -1.85, 0.2, 0.5, 0.2, [-90, 0, 0])];
    R.forEach(function (r) { r.y = r.yaw; r.e.setLocalPosition(r.x, 0, r.z); r.e.setLocalEulerAngles(0, r.yaw, 0); });
    lx = v.P.x; lz = v.P.z; return true;
  }
  app.on('update', function (dt) {
    if (!ready) { ready = setup(); if (!ready) return; }
    var P = v.P; tm += dt;
    if (cur && P.room) { cur.x = P.back.x - 1.8; cur.z = P.back.z + 1.4; cur = null; save(); }
    var dx = P.x - lx, dz = P.z - lz, d = Math.hypot(dx, dz), mv = d > 0.005 && d < 2;
    if (cur) {
      if (mv && road(P.x, P.z) && road(P.x + dx * cur.k, P.z + dz * cur.k)) { P.x += dx * cur.k; P.z += dz * cur.k; }
      if (mv) { var ty = Math.atan2(dx, dz) * 57.2958, df = ((ty - cur.y + 540) % 360) - 180; cur.y += df * Math.min(1, dt * 8); }
      cur.x = P.x; cur.z = P.z; cur.e.setLocalPosition(P.x, mv ? Math.sin(tm * 30) * 0.015 : 0, P.z); cur.e.setLocalEulerAngles(0, cur.y, 0);
      if (meE) { var mp = meE.getLocalPosition(); meE.setLocalPosition(P.x, mp.y + cur.s, P.z); }
    }
    R.forEach(function (r) { if (r !== cur) r.e.setLocalPosition(r.x, 0, r.z); });
    var on = cur === R[1] && mv, s = on ? 0.2 + Math.random() * 0.12 : 0.01; R[1].fx.forEach(function (e) { e.setLocalScale(s, on ? 0.5 + Math.random() * 0.4 : 0.01, s); });
    lx = P.x; lz = P.z;
    var near = null, lab = ''; if (!P.room) { if (cur) lab = 'Park the ' + cur.n; else { R.forEach(function (r) { if (!near && Math.hypot(P.x - r.x, P.z - r.z) < 3.4) near = r; }); if (near) lab = 'Drive the ' + near.n; } }
    btn.near = near;
    if (lab !== btn.lab) { btn.lab = lab; btn.textContent = lab; btn.style.display = lab ? 'block' : 'none'; btn.style.background = (cur || near || R[0]).c; }
  });
})();
