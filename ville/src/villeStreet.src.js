(function () {
  if (window.__vsr2) return; window.__vsr2 = 1;
  var app = pc.app || pc.AppBase.getApplication(), v, world, G, ready = false, tm = 0, ac = null, folk = [], st = 0, step = 0, timer = null, shot = 0, tipI = -1;
  function C(h) { return new pc.Color().fromString(h); }
  function m(c, e) { var o = new pc.StandardMaterial(); o.diffuse = C(c); o.emissive = C(e || c); o.emissiveIntensity = e ? 2.4 : 0.25; o.useMetalness = true; o.gloss = 0.4; o.update(); return o; }
  function b(t, mt, x, y, z, sx, sy, sz, p) { var e = new pc.Entity(); e.addComponent('render', { type: t, material: mt, castShadows: false }); e.setLocalPosition(x, y, z); e.setLocalScale(sx, sy, sz); (p || G).addChild(e); return e; }
  function tone(f, d, type, g) { if (!ac || !f) return; try { var o = ac.createOscillator(), a = ac.createGain(), t = ac.currentTime; o.type = type; o.frequency.value = f; a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(a); a.connect(ac.destination); o.start(); o.stop(t + d); } catch (e) { } }
  var ST = [{ n: 'Neon FM', bpm: 250, l: [392, 0, 494, 587, 0, 494, 392, 0, 440, 0, 523, 659, 0, 523, 440, 0], bs: [98, 0, 0, 98, 0, 0, 98, 0, 110, 0, 0, 110, 0, 0, 110, 0] }, { n: 'Porch Radio', bpm: 340, l: [330, 392, 0, 440, 392, 0, 330, 294, 262, 0, 294, 330, 0, 294, 262, 0], bs: [131, 0, 0, 0, 98, 0, 0, 0, 87, 0, 0, 0, 98, 0, 0, 0] }, { n: 'Rocket 3050', bpm: 190, l: [523, 659, 784, 659, 523, 659, 784, 1047, 494, 587, 740, 587, 494, 587, 740, 988], bs: [131, 131, 0, 131, 131, 0, 131, 0, 123, 123, 0, 123, 123, 0, 123, 0] }];
  var TIPS = ['Try the stage by the Downtown tube stop.', 'Fish bite best off the end of the dock.', 'The Ferris wheel has the best view in town.', 'Spin the wheel at the Fairgrounds once a day.', 'Stunt gates pay when you are on wheels.', 'The campfire out east has a song idea for you.'];
  var css = document.createElement('style'); css.textContent = 'body.vph>div{visibility:hidden!important}'; document.head.appendChild(css);
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:9;user-select:none;-webkit-user-select:none;touch-action:none'; document.body.appendChild(ui);
  function el(css, html, fn) { var d = document.createElement('div'); d.style.cssText = css; d.innerHTML = html || ''; if (fn) d.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); fn(e); }); ui.appendChild(d); return d; }
  var CH = 'position:absolute;pointer-events:auto;left:10px;background:rgba(12,15,24,.78);color:#fff;border:1px solid rgba(255,255,255,.25);border-radius:12px;padding:7px 11px;font-weight:700;font-size:13px;';
  el(CH + 'top:366px', '&#128247; Photo', function () { shot = 5; document.body.classList.add('vph'); });
  var rc = el(CH + 'top:400px', '', function () { st = (st + 1) % 4; radio(); });
  var tip = el('position:absolute;left:50%;bottom:504px;transform:translateX(-50%);background:#fff;color:#111;border-radius:14px;padding:8px 13px;font-weight:700;font-size:13px;display:none;max-width:80vw;text-align:center');
  function radio() {
    if (timer) { clearInterval(timer); timer = null; } rc.innerHTML = '&#128251; ' + (st ? ST[st - 1].n : 'Radio: off'); rc.style.borderColor = st ? '#ffd23f' : 'rgba(255,255,255,.25)'; if (!st) return;
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.resume) ac.resume(); } catch (e) { ac = null; }
    var s = ST[st - 1]; step = 0; timer = setInterval(function () { var i = step++ % 16; tone(s.l[i], 0.22, 'square', 0.05); tone(s.bs[i], 0.3, 'triangle', 0.12); }, s.bpm);
  }
  function setup() {
    v = window.__v; world = app.root.findByName('VilleWorld'); if (!v || !world) return false; G = new pc.Entity(); world.addChild(G);
    var cols = ['#ff4fa3', '#39c6ff', '#ffd23f', '#7dff8a', '#ff8a3d', '#b98cff'];
    for (var i = 0; i < 6; i++) { var e = new pc.Entity(); G.addChild(e); b('capsule', m(cols[i]), 0, 0.85, 0, 0.55, 1.5, 0.55, e); b('sphere', m(i % 2 ? '#e9c9a8' : '#b98a64'), 0, 1.85, 0, 0.45, 0.45, 0.45, e); b('cylinder', m('#2a2c32'), 0, 2.1, 0, 0.6, 0.12, 0.6, e); folk.push({ e: e, x: i % 2 ? 5.1 : -5.4, z: 20 + i * 12, d: i % 2 ? 1 : -1, s: 1.1 + (i % 3) * 0.3 }); }
    radio(); return true;
  }
  app.on('update', function (dt) {
    if (!ready) { ready = setup(); if (!ready) return; }
    var P = v.P, out = !P.room, near = -1; tm += dt;
    if (shot > 0 && (shot -= dt) <= 0) document.body.classList.remove('vph');
    folk.forEach(function (f, i) { var stop = out && Math.hypot(P.x - f.x, P.z - f.z) < 3; if (stop) near = i; else { f.z += f.d * f.s * dt; if (f.z > 96) { f.z = 96; f.d = -1; } if (f.z < 18) { f.z = 18; f.d = 1; } } f.e.setLocalPosition(f.x, stop ? 0 : Math.abs(Math.sin(tm * 6 + i)) * 0.06, f.z); f.e.setLocalEulerAngles(0, stop ? Math.atan2(P.x - f.x, P.z - f.z) * 57.3 : (f.d > 0 ? 0 : 180), 0); });
    if (near !== tipI) { tipI = near; tip.style.display = near < 0 ? 'none' : 'block'; if (near >= 0) tip.textContent = TIPS[near]; }
  });
})();
