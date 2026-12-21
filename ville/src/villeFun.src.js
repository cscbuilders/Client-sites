(function () {
  var app = pc.app || pc.AppBase.getApplication(), v, world, ready = false, tm = 0, G, recs = [], wheel, dog, dx = 0, dz = 0, fw = [], fwT = 2, bal, blimp, tT = 0, spinT = 0, legs = [];
  var F = { xp: 0, streak: 0, last: '', spin: '', rec: {} };
  try { var sv = JSON.parse(localStorage.getItem('ville6') || 'null'); if (sv) F = sv; } catch (e) { }
  function save() { try { localStorage.setItem('ville6', JSON.stringify(F)); } catch (e) { } }
  function day(o) { var d = new Date(Date.now() - (o || 0) * 864e5); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function C(h) { return new pc.Color().fromString(h); }
  var MC = {};
  function m(c, e) { var k = c + '|' + (e || ''); if (MC[k]) return MC[k]; var o = new pc.StandardMaterial(); o.diffuse = C(c); o.emissive = C(e || c); o.emissiveIntensity = e ? 2.6 : 0.25; o.useMetalness = true; o.gloss = 0.5; o.update(); return MC[k] = o; }
  function b(t, mt, x, y, z, sx, sy, sz, r) { var e = new pc.Entity(); e.addComponent('render', { type: t, material: mt, castShadows: false }); e.setLocalPosition(x, y, z); e.setLocalScale(sx, sy, sz); if (r) e.setLocalEulerAngles(r[0], r[1], r[2]); G.addChild(e); return e; }
  function grp(x, y, z) { G = new pc.Entity(); world.addChild(G); G.setLocalPosition(x, y, z); return G; }
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:8;user-select:none;-webkit-user-select:none'; document.body.appendChild(ui);
  function el(css) { var d = document.createElement('div'); d.style.cssText = css; ui.appendChild(d); return d; }
  var toast = el('position:absolute;left:50%;top:128px;transform:translateX(-50%);background:rgba(12,15,24,.88);color:#ffd23f;border:1px solid rgba(255,210,63,.6);border-radius:12px;padding:9px 13px;font-size:14px;font-weight:800;text-align:center;max-width:80vw;display:none');
  var lvl = el('position:absolute;left:10px;top:230px;background:rgba(12,15,24,.72);color:#fff;border:1px solid rgba(255,255,255,.25);border-radius:12px;padding:6px 9px;font-weight:800;font-size:12px');
  var btn = el('position:absolute;pointer-events:auto;right:10px;bottom:310px;background:#ffd23f;color:#111;border-radius:12px;padding:9px 13px;font-weight:800;font-size:16px;display:none');
  var Q = [];
  function say(t) { Q.push(t); }
  function give(n, why) { if (window.__vc) window.__vc.add(n); F.xp += n; save(); say('+' + n + ' coins \u00b7 ' + why); paint(); }
  var TI = [[0, 'Opener'], [50, 'Local Act'], [150, 'Road Dog'], [400, 'Headliner'], [1000, 'Legend']];
  function title() { var t = TI[0][1]; TI.forEach(function (q) { if (F.xp >= q[0]) t = q[1]; }); return t; }
  function paint() { lvl.innerHTML = '&#11088; ' + title(); }
  var FORT = ['A full room is coming. Keep playing.', 'Somebody is humming your hook right now.', 'Your next co-write is the one.', 'Say yes to the odd gig.', 'Tune twice, play once.', 'The best song you have is the one you have not finished.', 'A stranger tonight is a fan tomorrow.', 'Load in early. Leave them wanting more.'];
  var near = null;
  btn.addEventListener('pointerdown', function (e) {
    e.stopPropagation(); e.preventDefault();
    if (near === 'spin') { if (F.spin === day()) { say('You already spun today. Come back tomorrow.'); return; } F.spin = day(); spinT = 2.2; var p = [10, 15, 20, 25, 30, 40, 50, 100][Math.floor(Math.random() * 8)]; setTimeout(function () { give(p, 'daily spin'); }, 2200); save(); }
    else if (near === 'wish') say(FORT[Math.floor(Math.random() * FORT.length)]);
  });
  var RP = [[199, -10, 'Ville Lake'], [-95, -54, 'Fairgrounds'], [0, -96, 'North Broadway'], [-120, 10, 'West Main'], [200, 10, 'East Main'], [118, 26, 'Countryside']];
  function setup() {
    v = window.__v; world = app.root.findByName('VilleWorld'); if (!v || !world) return false;
    RP.forEach(function (r, i) { if (F.rec[i]) return; grp(r[0], 1.6, r[1]); b('cylinder', m('#000000', '#ffd23f'), 0, 0, 0, 1.6, 0.08, 1.6, [90, 0, 0]); b('cylinder', m('#1a1c24'), 0, 0, 0.05, 0.55, 0.1, 0.55, [90, 0, 0]); b('torus', m('#000000', '#ffffff'), 0, 0, 0, 2, 0.2, 2, [90, 0, 0]); recs.push({ e: G, i: i, x: r[0], z: r[1], n: r[2] }); });
    grp(-106, 0, -28); b('cylinder', m('#2a2c32'), 0, 2, 0, 0.3, 4, 0.3); b('box', m('#000000', '#ff3040'), 0, 5.7, 0.2, 0.3, 0.6, 0.1);
    wheel = new pc.Entity(); wheel.setLocalPosition(0, 3.6, 0.25); G.addChild(wheel); var g0 = G; G = wheel;
    ['#ff4fa3', '#39c6ff', '#ffd23f', '#7dff8a', '#ff8a3d', '#b98cff', '#ff3040', '#ffffff'].forEach(function (c, i) { var a = i * 45 * 0.01745; b('box', m('#000000', c), Math.cos(a) * 1.1, Math.sin(a) * 1.1, 0, 1.4, 0.8, 0.1, [0, 0, i * 45]); }); b('cylinder', m('#f1f3f5'), 0, 0, 0.1, 0.5, 0.2, 0.5, [90, 0, 0]); G = g0;
    grp(37, 0, 34); b('cylinder', m('#c9d0d6'), 0, 0.35, 0, 4, 0.7, 4); b('cylinder', m('#000000', '#39c6ff'), 0, 0.72, 0, 3.5, 0.04, 3.5); b('cylinder', m('#c9d0d6'), 0, 1.2, 0, 0.5, 1.8, 0.5); b('cylinder', m('#c9d0d6'), 0, 2.1, 0, 1.6, 0.2, 1.6); b('sphere', m('#000000', '#bfe9ff'), 0, 2.6, 0, 0.6, 0.9, 0.6);
    dog = grp(v.P.x - 1.5, 0, v.P.z + 1); var br = m('#b5803f'), dk = m('#3a2616');
    b('box', br, 0, 0.55, 0, 0.4, 0.4, 0.95); b('box', br, 0, 0.85, 0.55, 0.36, 0.36, 0.4); b('box', dk, 0, 0.8, 0.8, 0.18, 0.16, 0.2); b('box', dk, -0.17, 1.02, 0.5, 0.1, 0.22, 0.14); b('box', dk, 0.17, 1.02, 0.5, 0.1, 0.22, 0.14); b('box', br, 0, 0.85, -0.55, 0.08, 0.4, 0.08, [-35, 0, 0]); b('box', m('#000000', '#ff3040'), 0, 0.72, 0.38, 0.42, 0.08, 0.1);
    [[-0.14, 0.33], [0.14, 0.33], [-0.14, -0.33], [0.14, -0.33]].forEach(function (p) { legs.push(b('box', br, p[0], 0.2, p[1], 0.1, 0.4, 0.1)); });
    dx = v.P.x - 1.5; dz = v.P.z + 1;
    bal = grp(-60, 46, -40); b('sphere', m('#ff4fa3'), 0, 0, 0, 9, 11, 9); b('sphere', m('#ffd23f'), 0, 0, 0, 9.2, 4, 9.2); b('box', m('#6b4426'), 0, -8, 0, 1.6, 1.4, 1.6); b('cylinder', m('#f1f3f5'), 0, -6, 0, 2, 3, 2);
    blimp = grp(0, 52, 0); b('sphere', m('#e8eef4'), 0, 0, 0, 7, 7, 22); b('box', m('#000000', '#39c6ff'), 3.4, 0, 0, 0.2, 2.6, 10); b('box', m('#000000', '#39c6ff'), -3.4, 0, 0, 0.2, 2.6, 10); b('box', m('#2a2c32'), 0, -3.8, 1, 1.6, 1.2, 4); b('box', m('#ff4fa3'), 0, 0, -10, 0.3, 5, 3); b('box', m('#ff4fa3'), 0, 0, -10, 5, 0.3, 3);
    for (var i = 0; i < 36; i++) { grp(250, -50, -10); var e = b('sphere', m('#000000', ['#ff4fa3', '#39c6ff', '#ffd23f', '#7dff8a'][i % 4]), 0, 0, 0, 0.7, 0.7, 0.7); fw.push({ e: G, t: 9, vx: 0, vy: 0, vz: 0, k: i % 12 }); }
    paint();
    if (F.last !== day()) { F.streak = F.last === day(1) ? F.streak + 1 : 1; F.last = day(); save(); var n = Math.min(50, 5 * F.streak); setTimeout(function () { give(n, 'day ' + F.streak + ' streak'); }, 2500); }
    return true;
  }
  app.on('update', function (dt) {
    if (!ready) { ready = setup(); if (!ready) return; }
    var P = v.P, out = !P.room, i; tm += dt;
    if (tT > 0) { tT -= dt; if (tT <= 0) toast.style.display = 'none'; } else if (Q.length) { toast.textContent = Q.shift(); toast.style.display = 'block'; tT = 2.6; }
    for (i = recs.length - 1; i >= 0; i--) { var r = recs[i]; r.e.setLocalEulerAngles(0, tm * 90, 0); r.e.setLocalPosition(r.x, 1.6 + Math.sin(tm * 2 + i) * 0.25, r.z); if (out && Math.hypot(P.x - r.x, P.z - r.z) < 3) { F.rec[r.i] = 1; r.e.enabled = false; recs.splice(i, 1); give(50, 'gold record at ' + r.n); } }
    wheel.rotateLocal(0, 0, (spinT > 0 ? 900 : 20) * dt); if (spinT > 0) spinT -= dt;
    var tx = P.x - 1.4, tz = P.z + 1.2, d = Math.hypot(tx - dx, tz - dz); dog.enabled = out;
    if (d > 25) { dx = tx; dz = tz; } else if (d > 1.2) { var s = Math.min(1, dt * (d > 6 ? 5 : 2.6)); dog.setLocalEulerAngles(0, Math.atan2(tx - dx, tz - dz) * 57.3, 0); dx += (tx - dx) * s; dz += (tz - dz) * s; legs.forEach(function (l, k) { l.setLocalEulerAngles(Math.sin(tm * 14 + (k % 3 ? 3.14 : 0)) * 30, 0, 0); }); }
    dog.setLocalPosition(dx, 0, dz);
    bal.setLocalPosition(-60 + Math.sin(tm * 0.03) * 150, 46 + Math.sin(tm * 0.4) * 2, -40 + Math.cos(tm * 0.021) * 70);
    var a = tm * 0.05; blimp.setLocalPosition(Math.sin(a) * 120 + 30, 55, Math.cos(a) * 80); blimp.setLocalEulerAngles(0, a * 57.3 + 90, 0);
    fwT -= dt; if (fwT <= 0) { fwT = 3 + Math.random() * 3; var g = Math.floor(Math.random() * 3), ox = 230 + Math.random() * 40, oy = 26 + Math.random() * 14, oz = -30 + Math.random() * 40; fw.forEach(function (f, k) { if (k % 3 !== g) return; var th = Math.random() * 6.28, ph = Math.random() * 3.14; f.e.setLocalPosition(ox, oy, oz); f.vx = Math.sin(ph) * Math.cos(th) * 9; f.vy = Math.cos(ph) * 9; f.vz = Math.sin(ph) * Math.sin(th) * 9; f.t = 0; }); }
    fw.forEach(function (f) { if (f.t > 2.2) { if (f.t < 9) { f.e.setLocalPosition(250, -50, -10); f.t = 9; } return; } f.t += dt; var p = f.e.getLocalPosition(); f.vy -= 5 * dt; f.e.setLocalPosition(p.x + f.vx * dt, p.y + f.vy * dt, p.z + f.vz * dt); });
    near = null; if (out) { if (Math.hypot(P.x + 106, P.z + 28) < 6) near = 'spin'; else if (Math.hypot(P.x - 37, P.z - 34) < 5.5) near = 'wish'; }
    var lb = near === 'spin' ? 'Spin the wheel' : near === 'wish' ? 'Make a wish' : ''; if (lb !== btn.lab) { btn.lab = lb; btn.style.display = lb ? 'block' : 'none'; btn.textContent = lb; }
  });
})();
