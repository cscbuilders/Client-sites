(function () {
  var app = pc.app || pc.AppBase.getApplication(), v, world, cam, meE, ready = false, riding = false, lx = 0, lz = 0, tm = 0, bike, yaw = 0, lean = 0, glow = [];
  var K = { x: 8, z: 22 };
  try { var sv = JSON.parse(localStorage.getItem('ville4') || 'null'); if (sv) K = sv; } catch (e) { }
  function save() { try { localStorage.setItem('ville4', JSON.stringify(K)); } catch (e) { } }
  function C(h) { return new pc.Color().fromString(h); }
  function M(c, em, g) { var m = new pc.StandardMaterial(); m.diffuse = C(c); m.emissive = C(em || c); m.emissiveIntensity = em ? 2.6 : 0.1; m.useMetalness = true; m.gloss = g || 0.6; m.update(); return m; }
  function B(type, m, x, y, z, sx, sy, sz, r) { var e = new pc.Entity(); e.addComponent('render', { type: type, material: m, castShadows: true }); e.setLocalPosition(x, y, z); e.setLocalScale(sx, sy, sz); if (r) e.setLocalEulerAngles(r[0], r[1], r[2]); bike.addChild(e); return e; }
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:7;user-select:none;-webkit-user-select:none';
  document.body.appendChild(ui);
  var btn = document.createElement('div'); btn.style.cssText = 'position:absolute;pointer-events:auto;right:10px;bottom:148px;background:#39c6ff;color:#04121c;border-radius:12px;padding:9px 13px;font-weight:800;font-size:16px;display:none'; ui.appendChild(btn);
  function offHorse() { var d = document.querySelectorAll('div'); for (var i = 0; i < d.length; i++) { if (d[i].children.length === 0 && d[i].style.display !== 'none' && (d[i].textContent || '').indexOf('Hop off ') === 0) { d[i].dispatchEvent(new Event('pointerdown', { bubbles: true, cancelable: true })); } } }
  btn.addEventListener('pointerdown', function (e) {
    e.stopPropagation(); e.preventDefault(); if (!v) return;
    if (riding) { riding = false; K.x = v.P.x + 1.5; K.z = v.P.z; save(); }
    else { offHorse(); riding = true; v.P.goal = null; }
  });
  function road(x, z) { return (Math.abs(x) < 4.6 && z > -99 && z < 99) || (z > 5.4 && z < 14.6 && x > -124 && x < 204); }
  function setup() {
    v = window.__v; world = app.root.findByName('VilleWorld'); cam = app.root.findByName('VilleCam'); if (!v || !world || !cam) return false;
    world.children.forEach(function (c) { var p = c.getLocalPosition(); if (!c.render && !c.light && !c.camera && c.children.length === 2 && Math.abs(p.x - v.P.x) < 0.2 && Math.abs(p.z - v.P.z) < 0.2) meE = c; });
    if (!meE) return false;
    bike = new pc.Entity(); world.addChild(bike);
    var wh = M('#eef2f6', null, 0.45), dk = M('#1a1d26', null, 0.5), cy = M('#000000', '#39c6ff'), pk = M('#000000', '#ff4fa3'), hl = M('#000000', '#fff6c8');
    B('capsule', wh, 0, 0.55, 0, 0.62, 2.3, 0.62, [90, 0, 0]);
    B('sphere', wh, 0, 0.62, 0.95, 0.85, 0.6, 0.9);
    B('box', dk, 0, 0.9, -0.25, 0.46, 0.14, 0.95);
    B('box', wh, 0, 0.78, -1.05, 0.5, 0.34, 0.5);
    B('box', dk, 0, 1.0, 0.72, 0.08, 0.6, 0.08, [-20, 0, 0]);
    B('cylinder', dk, 0, 1.26, 0.62, 0.07, 1.0, 0.07, [0, 0, 90]);
    B('sphere', cy, -0.5, 1.26, 0.62, 0.12, 0.12, 0.12); B('sphere', cy, 0.5, 1.26, 0.62, 0.12, 0.12, 0.12);
    B('sphere', hl, 0, 0.66, 1.36, 0.3, 0.22, 0.14);
    B('box', pk, 0, 0.74, -1.32, 0.42, 0.1, 0.05);
    B('cylinder', dk, 0, 1.25, -1.05, 0.03, 0.9, 0.03);
    B('sphere', pk, 0, 1.72, -1.05, 0.09, 0.09, 0.09);
    glow.push(B('cylinder', cy, 0, 0.2, 0.85, 0.7, 0.05, 0.7)); glow.push(B('cylinder', cy, 0, 0.2, -0.85, 0.7, 0.05, 0.7));
    B('cylinder', dk, 0, 0.27, 0.85, 0.82, 0.1, 0.82); B('cylinder', dk, 0, 0.27, -0.85, 0.82, 0.1, 0.82);
    B('box', cy, -0.32, 0.55, 0, 0.03, 0.06, 1.7); B('box', cy, 0.32, 0.55, 0, 0.03, 0.06, 1.7);
    bike.setLocalPosition(K.x, 0.3, K.z); bike.setLocalEulerAngles(0, 200, 0); lx = v.P.x; lz = v.P.z; return true;
  }
  app.on('update', function (dt) {
    if (!ready) { ready = setup(); if (!ready) return; }
    var P = v.P; tm += dt;
    if (riding && P.room) { riding = false; K.x = P.back.x + 1.6; K.z = P.back.z + 1.2; save(); }
    var dx = P.x - lx, dz = P.z - lz, d = Math.hypot(dx, dz), mv = d > 0.005 && d < 2;
    var hov = 0.32 + Math.sin(tm * 3) * 0.05;
    if (riding) {
      if (mv && road(P.x, P.z) && road(P.x + dx * 1.7, P.z + dz * 1.7)) { P.x += dx * 1.7; P.z += dz * 1.7; }
      if (mv) { var ty = Math.atan2(dx, dz) * 57.2958, df = ((ty - yaw + 540) % 360) - 180; yaw += df * Math.min(1, dt * 9); lean += ((Math.max(-22, Math.min(22, -df * 0.8))) - lean) * Math.min(1, dt * 6); } else lean += (0 - lean) * Math.min(1, dt * 5);
      bike.setLocalEulerAngles(mv ? -4 : 0, yaw, lean);
      bike.setLocalPosition(P.x, hov, P.z);
      var mp = meE.getLocalPosition(); meE.setLocalPosition(P.x, mp.y + 0.78 + hov - 0.3, P.z);
      var cp = cam.getLocalPosition(); cam.setLocalPosition(cp.x, cp.y + 0.6, cp.z);
    } else bike.setLocalPosition(K.x, hov, K.z);
    var s = 0.7 + Math.sin(tm * 8) * 0.05; glow[0].setLocalScale(s, 0.05, s); glow[1].setLocalScale(s, 0.05, s);
    lx = P.x; lz = P.z;
    var lab = P.room ? '' : riding ? 'Park hover bike' : Math.hypot(P.x - K.x, P.z - K.z) < 3.6 ? 'Ride hover bike' : '';
    if (lab !== btn.lab) { btn.lab = lab; btn.style.display = lab ? 'block' : 'none'; btn.textContent = lab; }
  });
})();
