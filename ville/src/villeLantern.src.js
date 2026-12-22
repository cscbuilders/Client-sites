(function () {
  // Ville Lake dock: launch one paper lantern a day. Every lantern you have launched keeps glowing out on the lake.
  if (window.__vln) return; window.__vln = 1;
  var app = pc.app || pc.AppBase.getApplication(), v, world, G, ready = false, tm = 0, ac = null;
  var RX = 190.5, RZ = -10, MAX = 10, WY = 0.14;
  var REST = [[214, -16], [221, -4], [228, -20], [219, 6], [233, -9], [240, -24], [226, 10], [236, 2], [245, -14], [231, -30]];
  var S = { d: '', n: 0 };
  try { var j = JSON.parse(localStorage.getItem('ville34') || 'null'); if (j) for (var k in j) S[k] = j[k]; } catch (e) { }
  function save() { try { localStorage.setItem('ville34', JSON.stringify(S)); } catch (e) { } }
  function day() { var d = new Date(); return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); }
  function C(h) { return new pc.Color().fromString(h); }
  function m(c, e, i) { var o = new pc.StandardMaterial(); o.diffuse = C(c); o.emissive = C(e || c); o.emissiveIntensity = e ? (i || 2.2) : 0.2; o.update(); return o; }
  function b(t, mt, x, y, z, sx, sy, sz, p) { var e = new pc.Entity(); e.addComponent('render', { type: t, material: mt, castShadows: false }); e.setLocalPosition(x, y, z); e.setLocalScale(sx, sy, sz); (p || G).addChild(e); return e; }
  function tone(f, d, w) { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); var o = ac.createOscillator(), a = ac.createGain(), t = ac.currentTime + (w || 0); o.type = 'sine'; o.frequency.value = f; a.gain.setValueAtTime(0.16, t); a.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(a); a.connect(ac.destination); o.start(t); o.stop(t + d); } catch (e) { } }
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:9;user-select:none;-webkit-user-select:none;touch-action:none'; document.body.appendChild(ui);
  var btn = document.createElement('div'); btn.style.cssText = 'position:absolute;pointer-events:auto;right:10px;bottom:364px;background:#ffb347;color:#201204;border-radius:12px;padding:9px 13px;font-weight:800;font-size:16px;display:none;max-width:62vw;text-align:center';
  btn.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); tap(); }); ui.appendChild(btn);
  var paper, base, flame, lans = [], fly = null, note = '', noteT = 0;
  window.__vlnS = function () { return { n: S.n, today: S.d === day(), shown: lans.length, fly: !!fly, x: fly ? fly.e.getLocalPosition().x : 0 }; };
  function lantern(x, z) {
    var e = new pc.Entity(); G.addChild(e); e.setLocalPosition(x, WY, z); e.setLocalScale(1.6, 1.6, 1.6);
    b('box', base, 0, 0.03, 0, 0.62, 0.06, 0.62, e); b('box', paper, 0, 0.36, 0, 0.46, 0.56, 0.46, e); b('box', base, 0, 0.66, 0, 0.5, 0.04, 0.5, e); b('box', flame, 0, 0.3, 0, 0.16, 0.26, 0.16, e);
    var o = { e: e, x: x, z: z, ph: lans.length * 1.7 }; lans.push(o); return o;
  }
  function say(s) { note = s; noteT = 3.2; }
  function tap() {
    if (S.d === day()) { say('One a day. Come back tomorrow.'); return; }
    S.d = day(); S.n++; save();
    var i = (S.n - 1) % MAX, o;
    if (lans.length >= MAX) { o = lans[i]; } else o = lantern(201.5, RZ);
    o.e.setLocalPosition(201.5, WY, RZ); fly = { e: o.e, o: o, t: 0, tx: REST[i][0], tz: REST[i][1] };
    if (window.__vc) window.__vc.add(5); tone(660, 0.5); tone(880, 0.7, 0.18); tone(990, 0.9, 0.36);
    if (v.Z) v.Z.yaw = -Math.PI / 2; v.P.goal = null; say('Lantern launched. +5 in-game coins.');
  }
  function setup() {
    G = new pc.Entity('VilleLantern'); world.addChild(G);
    paper = m('#ffb347', '#ff9a2e', 2.6); base = m('#4a3020'); flame = m('#fff2b0', '#fff2b0', 3.2);
    var ring = m('#ffb347', '#ffb347', 2);
    b('torus', ring, RX, 0.7, RZ, 2.1, 0.2, 2.1);
    // a small stand of lanterns at the edge of the dock
    b('box', base, RX, 0.95, RZ - 1.55, 1.5, 0.6, 0.5); [-0.45, 0, 0.45].forEach(function (dx) { b('box', paper, RX + dx, 1.5, RZ - 1.55, 0.3, 0.42, 0.3); b('box', base, RX + dx, 1.74, RZ - 1.55, 0.34, 0.04, 0.34); });
    var n = Math.min(S.n, MAX); for (var i = 0; i < n; i++) lantern(REST[i][0], REST[i][1]);
  }
  app.on('update', function (dt) {
    if (!ready) { v = window.__v; world = app.root.findByName('VilleWorld'); if (!v || !world) return; try { setup(); } catch (e) { window.__err && window.__err.push('lantern: ' + e.message); } ready = true; }
    dt = Math.min(dt, 0.05); tm += dt;
    for (var i = 0; i < lans.length; i++) { var o = lans[i]; if (fly && fly.o === o) continue; o.e.setLocalPosition(o.x + Math.sin(tm * 0.11 + o.ph) * 0.7, WY + Math.sin(tm * 1.3 + o.ph) * 0.035, o.z + Math.cos(tm * 0.09 + o.ph) * 0.7); }
    if (fly) {
      fly.t += dt / 45; var k = Math.min(1, fly.t), q = 1 - (1 - k) * (1 - k), x = 201.5 + (fly.tx - 201.5) * q, z = RZ + (fly.tz - RZ) * q;
      fly.e.setLocalPosition(x, WY + Math.sin(tm * 1.3) * 0.035, z); if (k >= 1) { fly.o.x = fly.tx; fly.o.z = fly.tz; fly = null; }
    }
    var P = v.P, near = !P.room && Math.hypot(P.x - RX, P.z - RZ) < 2.3, lab = '';
    if (noteT > 0) noteT -= dt;
    if (near) lab = noteT > 0 ? note : S.d === day() ? 'Lantern launched &middot; ' + S.n + ' so far' : 'Launch a lantern';
    if (lab !== btn.lab) { btn.lab = lab; btn.style.display = lab ? 'block' : 'none'; btn.innerHTML = lab; }
  });
})();
