(function () {
  // Countryside: horseshoe toss timing game. Ring at (134,17.5) just north of Main Street, stake at (134,23.5).
  if (window.__vsh) return; window.__vsh = 1;
  var app = pc.app || pc.AppBase.getApplication(), v, world, G, ready = false, tm = 0, ac = null;
  var RX = 134, RZ = 17.5, SZ = 23.5, MAXP = 12;
  var S = { d: '', paid: 0, best: 0, n: 0, ring: 0 };
  try { var j = JSON.parse(localStorage.getItem('ville35') || 'null'); if (j) for (var k in j) S[k] = j[k]; } catch (e) { }
  function save() { try { localStorage.setItem('ville35', JSON.stringify(S)); } catch (e) { } }
  function day() { var d = new Date(), s = d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); if (S.d !== s) { S.d = s; S.paid = 0; save(); } }
  function pay(n) { day(); var p = Math.max(0, Math.min(n, MAXP - S.paid)); if (p && window.__vc) { window.__vc.add(p); S.paid += p; save(); } return p; }
  function C(h) { return new pc.Color().fromString(h); }
  function m(c, e) { var o = new pc.StandardMaterial(); o.diffuse = C(c); o.emissive = C(e || c); o.emissiveIntensity = e ? 2.2 : 0.15; o.useMetalness = true; o.gloss = 0.45; o.update(); return o; }
  function b(t, mt, x, y, z, sx, sy, sz, p) { var e = new pc.Entity(); e.addComponent('render', { type: t, material: mt, castShadows: false }); e.setLocalPosition(x, y, z); e.setLocalScale(sx, sy, sz); (p || G).addChild(e); return e; }
  function tone(f, d, type, g) { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); var o = ac.createOscillator(), a = ac.createGain(), t = ac.currentTime; o.type = type || 'triangle'; o.frequency.value = f; a.gain.setValueAtTime(g || 0.2, t); a.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(a); a.connect(ac.destination); o.start(); o.stop(t + d); } catch (e) { } }
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:9;user-select:none;-webkit-user-select:none;touch-action:none'; document.body.appendChild(ui);
  function el(css, html, fn) { var d = document.createElement('div'); d.style.cssText = css; d.innerHTML = html || ''; if (fn) d.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); fn(e); }); ui.appendChild(d); return d; }
  var btn = el('position:absolute;pointer-events:auto;right:10px;bottom:364px;background:#c9d1d9;color:#14181d;border-radius:12px;padding:9px 13px;font-weight:800;font-size:16px;display:none', 'Toss horseshoes', function () { start(); });
  var pan = el('position:absolute;pointer-events:auto;left:50%;bottom:20px;transform:translateX(-50%);width:min(94vw,380px);background:rgba(15,19,32,.96);color:#fff;border:1px solid #c9d1d9;border-radius:16px;padding:14px;display:none', '', function (e) { var a = e.target.dataset.a; if (a === 'x') close(); else if (a === 'go') go(); });
  var gm = null, shoes = [], B = 'padding:10px;border-radius:10px;font-weight:800;text-align:center;';
  window.__vshS = function () { return { open: !!gm, left: gm ? gm.left : 0, pts: gm ? gm.pts : 0, p: gm ? gm.p : 0, fly: !!(gm && gm.fly), over: !!(gm && gm.over), best: S.best, paid: S.paid, ring: S.ring }; };
  function close() { pan.style.display = 'none'; gm = null; shoes.forEach(function (s) { s.enabled = false; }); }
  function paint(msg) {
    var over = gm.over;
    pan.innerHTML = '<div style="font-size:10px;font-weight:800;letter-spacing:1px;color:#c9d1d9">COUNTRYSIDE</div><div style="font-size:19px;font-weight:900;margin:3px 0 6px">Horseshoe toss</div><div style="font-size:13px;opacity:.85;margin-bottom:8px">' + (over ? 'Round over: <b>' + gm.pts + '</b> points. Best round: ' + S.best + '.' : 'Shoes left: <b>' + gm.left + '</b> &middot; Points: <b>' + gm.pts + '</b>. Tap TOSS when the dot is in the green.') + (msg ? '<br><b>' + msg + '</b>' : '') + '</div><div style="position:relative;height:26px;border-radius:13px;background:#232838;overflow:hidden"><div style="position:absolute;left:30%;width:40%;top:0;bottom:0;background:#8a7a2a"></div><div style="position:absolute;left:44%;width:12%;top:0;bottom:0;background:#2fbf71"></div><div id="vshd" style="position:absolute;top:3px;width:20px;height:20px;margin-left:-10px;border-radius:50%;background:#fff;left:0%"></div></div><div style="display:flex;gap:8px;margin-top:10px"><div data-a="go" style="' + B + 'flex:2;background:#c9d1d9;color:#14181d">' + (over ? 'PLAY AGAIN' : 'TOSS') + '</div><div data-a="x" style="' + B + 'flex:1;background:#232838">Close</div></div><div style="font-size:11px;opacity:.6;margin-top:8px">Ringer 3, leaner 2, close 1. Coins are in-game only, up to ' + MAXP + ' a day here.</div>';
  }
  function start() { gm = { left: 3, pts: 0, p: 0, dir: 1, sp: 0.85, fly: null, over: false, i: 0 }; shoes.forEach(function (s) { s.enabled = false; }); paint(''); pan.style.display = 'block'; if (v.Z) v.Z.yaw = Math.PI; v.P.goal = null; }
  function go() {
    if (!gm) return; if (gm.over) { start(); return; } if (gm.fly) return;
    var err = Math.abs(gm.p - 0.5), pts = err < 0.06 ? 3 : err < 0.12 ? 2 : err < 0.2 ? 1 : 0, s = shoes[gm.i % 3];
    gm.fly = { t: 0, s: s, pts: pts, tz: pts === 3 ? SZ : SZ + (gm.p - 0.5) * 7 + (gm.p < 0.5 ? -0.25 : 0.25), tx: RX + (pts === 3 ? 0 : ((gm.i * 37) % 7 - 3) * 0.12) };
    s.enabled = true; gm.i++; gm.left--; tone(240, 0.12, 'triangle', 0.14);
  }
  function land() {
    var f = gm.fly, pts = f.pts, msg = pts === 3 ? 'RINGER! +3' : pts === 2 ? 'Leaner. +2' : pts === 1 ? 'Close. +1' : 'Missed the pit.';
    gm.fly = null; gm.pts += pts; gm.sp += 0.22; if (pts === 3) { S.ring++; tone(880, 0.5, 'sine', 0.22); tone(1320, 0.6, 'sine', 0.14); } else tone(pts ? 420 : 140, 0.25, 'triangle', 0.2);
    if (gm.left <= 0) { gm.over = true; var p = pay(gm.pts * 2), nb = gm.pts > S.best; if (nb) S.best = gm.pts; S.n++; save(); msg += (nb && gm.pts ? ' New best round!' : '') + (p ? ' +' + p + ' coins.' : ''); }
    paint(msg);
  }
  function setup() {
    G = new pc.Entity('VilleShoe'); world.addChild(G);
    var sand = m('#cbb383'), wood = m('#6b4a2e'), steel = m('#b9c0c8'), glow = m('#c9d1d9', '#c9d1d9');
    b('torus', glow, RX, 0.09, RZ, 2.1, 0.2, 2.1);
    b('box', sand, RX, 0.05, SZ, 3, 0.1, 3.2); b('box', wood, RX, 0.14, SZ + 1.65, 3.2, 0.28, 0.14); b('box', wood, RX - 1.57, 0.14, SZ, 0.14, 0.28, 3.3); b('box', wood, RX + 1.57, 0.14, SZ, 0.14, 0.28, 3.3);
    b('cylinder', steel, RX, 0.5, SZ, 0.09, 0.9, 0.09);
    for (var i = 0; i < 3; i++) { var s = b('torus', steel, RX, 0.14, SZ, 0.62, 0.32, 0.62); s.enabled = false; shoes.push(s); }
    // sign on two posts behind the pit, facing the player
    var cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; var g = cv.getContext('2d'); g.fillStyle = '#3a2817'; g.fillRect(0, 0, 512, 128); g.strokeStyle = '#e8d9b0'; g.lineWidth = 6; g.strokeRect(6, 6, 500, 116); g.fillStyle = '#e8d9b0'; g.textAlign = 'center'; g.font = '900 64px Georgia,serif'; g.fillText('HORSESHOES', 256, 86);
    var tx = new pc.Texture(app.graphicsDevice, { width: 512, height: 128, format: pc.PIXELFORMAT_RGBA8, mipmaps: true }); tx.setSource(cv);
    var sm = new pc.StandardMaterial(); sm.diffuseMap = tx; sm.emissiveMap = tx; sm.emissive = new pc.Color(1, 1, 1); sm.emissiveIntensity = 0.35; sm.update();
    var h = new pc.Entity(); G.addChild(h); h.setLocalPosition(RX, 0, SZ + 2.4); h.setLocalEulerAngles(0, -90, 0);
    var p = new pc.Entity(); p.addComponent('render', { type: 'plane', material: sm, castShadows: false }); p.setLocalPosition(-0.08, 2.3, 0); p.setLocalEulerAngles(0, 0, 90); p.rotateLocal(0, -90, 0); p.setLocalScale(3.2, 1, 0.8); h.addChild(p);
    b('box', wood, RX, 2.3, SZ + 2.44, 3.3, 0.9, 0.06); b('box', wood, RX - 1.5, 1.15, SZ + 2.44, 0.14, 2.3, 0.14); b('box', wood, RX + 1.5, 1.15, SZ + 2.44, 0.14, 2.3, 0.14);
  }
  app.on('update', function (dt) {
    if (!ready) { v = window.__v; world = app.root.findByName('VilleWorld'); if (!v || !world) return; try { setup(); } catch (e) { window.__err && window.__err.push('shoe: ' + e.message); } ready = true; }
    dt = Math.min(dt, 0.05); tm += dt;
    var P = v.P, near = !P.room && Math.hypot(P.x - RX, P.z - RZ) < 2.4;
    if (gm && !near) close();
    var show = near && !gm; if (show !== btn.on) { btn.on = show; btn.style.display = show ? 'block' : 'none'; }
    if (!gm) return;
    if (gm.fly) {
      var f = gm.fly; f.t += dt / 0.9; var k = Math.min(1, f.t), z = RZ + 0.8 + (f.tz - RZ - 0.8) * k, x = RX + (f.tx - RX) * k, y = 1.3 + (0.14 - 1.3) * k + Math.sin(k * Math.PI) * 2.2;
      f.s.setLocalPosition(x, y, z); f.s.setLocalEulerAngles(k < 1 ? tm * 420 : (f.pts === 2 ? 38 : 0), 0, 0); if (k >= 1) land();
    } else if (!gm.over) {
      gm.p += gm.dir * gm.sp * dt; if (gm.p > 1) { gm.p = 1; gm.dir = -1; } if (gm.p < 0) { gm.p = 0; gm.dir = 1; }
      var d = document.getElementById('vshd'); if (d) d.style.left = (gm.p * 100) + '%';
    }
  });
})();
