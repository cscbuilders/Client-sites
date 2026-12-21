(function () {
  var app = pc.app || pc.AppBase.getApplication(), v, world, ready = false, tm = 0, G, crowd = [], conf = [], lights = [], play = null, ac = null, best = 0, SX = 10, SZ = 45;
  try { best = +(localStorage.getItem('ville7') || 0); } catch (e) { }
  function C(h) { return new pc.Color().fromString(h); }
  var MC = {};
  function m(c, e) { var k = c + '|' + (e || ''); if (MC[k]) return MC[k]; var o = new pc.StandardMaterial(); o.diffuse = C(c); o.emissive = C(e || c); o.emissiveIntensity = e ? 2.6 : 0.25; o.useMetalness = true; o.gloss = 0.45; o.update(); return MC[k] = o; }
  function b(t, mt, x, y, z, sx, sy, sz, r) { var e = new pc.Entity(); e.addComponent('render', { type: t, material: mt, castShadows: false }); e.setLocalPosition(x, y, z); e.setLocalScale(sx, sy, sz); if (r) e.setLocalEulerAngles(r[0], r[1], r[2]); G.addChild(e); return e; }
  var PAL = ['#ff4fa3', '#39c6ff', '#ffd23f', '#7dff8a', '#ff8a3d', '#b98cff'];
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:9;user-select:none;-webkit-user-select:none;touch-action:none'; document.body.appendChild(ui);
  function el(css, html) { var d = document.createElement('div'); d.style.cssText = css; d.innerHTML = html || ''; ui.appendChild(d); return d; }
  var btn = el('position:absolute;pointer-events:auto;right:10px;bottom:364px;background:#ff4fa3;color:#fff;border-radius:12px;padding:9px 13px;font-weight:800;font-size:16px;display:none', 'Play a set');
  var pan = el('position:absolute;inset:0;display:none;pointer-events:auto;background:linear-gradient(rgba(6,8,14,0),rgba(6,8,14,.55))');
  pan.innerHTML = '<div id="vsT" style="position:absolute;left:50%;top:70px;transform:translateX(-50%);color:#fff;font-weight:900;font-size:18px;text-shadow:0 0 10px #ff4fa3;white-space:nowrap"></div><div style="position:absolute;left:50%;top:110px;bottom:150px;width:70px;margin-left:-35px;border-radius:14px;background:rgba(12,15,24,.6);border:1px solid rgba(255,255,255,.3);overflow:hidden"><div id="vsK" style="position:absolute;inset:0"></div><div style="position:absolute;left:0;right:0;bottom:36px;height:6px;background:#ffd23f;box-shadow:0 0 12px #ffd23f"></div></div><div id="vsH" style="position:absolute;left:50%;bottom:34px;width:220px;height:96px;margin-left:-110px;border-radius:20px;background:#ffd23f;color:#111;font-weight:900;font-size:26px;display:flex;align-items:center;justify-content:center;box-shadow:0 0 22px rgba(255,210,63,.7)">TAP</div><div id="vsF" style="position:absolute;left:50%;bottom:140px;transform:translateX(-50%);color:#fff;font-weight:900;font-size:20px;text-shadow:0 0 8px #000"></div>';
  var T = pan.querySelector('#vsT'), K = pan.querySelector('#vsK'), H = pan.querySelector('#vsH'), F = pan.querySelector('#vsF');
  var card = el('position:absolute;pointer-events:auto;left:50%;top:50%;transform:translate(-50%,-50%);width:min(86vw,340px);background:#0f1320;color:#fff;border:1px solid #ff4fa3;border-radius:16px;padding:16px;display:none;text-align:center');
  card.addEventListener('pointerdown', function (e) { e.stopPropagation(); if (e.target.dataset.x) card.style.display = 'none'; });
  var SC = [196, 220, 247, 294, 330, 392, 440, 494];
  function tone(f, d, type, g) { if (!ac) return; try { var o = ac.createOscillator(), a = ac.createGain(); o.type = type || 'triangle'; o.frequency.value = f; a.gain.setValueAtTime(g || 0.22, ac.currentTime); a.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + d); o.connect(a); a.connect(ac.destination); o.start(); o.stop(ac.currentTime + d); } catch (e) { } }
  function start() {
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.resume) ac.resume(); } catch (e) { ac = null; }
    var notes = [], t = 2, i; for (i = 0; i < 40; i++) { if (i % 8 !== 7 && (i < 8 || (i * 7) % 5 !== 0)) notes.push({ t: t, n: SC[(i * 3 + (i >> 2)) % 8], d: null, s: 0 }); t += i > 24 && i % 2 ? 0.3 : 0.52; }
    K.innerHTML = ''; notes.forEach(function (n, k) { var d = document.createElement('div'); d.style.cssText = 'position:absolute;left:50%;width:44px;height:44px;margin-left:-22px;border-radius:50%;top:-60px;background:' + PAL[k % 6] + ';box-shadow:0 0 10px ' + PAL[k % 6]; K.appendChild(d); n.d = d; });
    play = { t: 0, notes: notes, hit: 0, miss: 0, combo: 0, lock: 0, end: t + 1.2 }; pan.style.display = 'block'; btn.style.display = 'none'; v.P.goal = null; F.textContent = ''; crowd.forEach(function (c) { c.e.enabled = false; });
  }
  function tap() {
    if (!play || play.t < play.lock) return; var bestN = null, bd = 0.2; play.notes.forEach(function (n) { var d = Math.abs(n.t - play.t); if (!n.s && d < bd) { bd = d; bestN = n; } });
    if (bestN) { bestN.s = 1; bestN.d.style.display = 'none'; play.hit++; play.combo++; tone(bestN.n, 0.5); tone(bestN.n * 2, 0.25, 'sine', 0.08); F.textContent = bd < 0.08 ? 'Perfect!' : 'Nice!'; H.style.transform = 'scale(.94)'; setTimeout(function () { H.style.transform = ''; }, 80); }
    else { play.combo = 0; play.lock = play.t + 0.35; tone(90, 0.15, 'square', 0.08); F.textContent = 'Off beat'; }
  }
  H.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); tap(); });
  pan.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
  btn.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); start(); });
  function finish() {
    var n = play.notes.length, pct = Math.round(play.hit / n * 100), coins = Math.round(play.hit * 1.5), fans = Math.round(pct / 4); play = null; pan.style.display = 'none';
    if (window.__vc && coins) window.__vc.add(coins); if (pct > best) { best = pct; try { localStorage.setItem('ville7', best); } catch (e) { } }
    if (pct >= 80) conf.forEach(function (c) { c.t = 0; c.e.setLocalPosition((Math.random() - 0.5) * 8, 6 + Math.random() * 3, -2 + Math.random() * 6); c.vx = (Math.random() - 0.5) * 3; c.vz = (Math.random() - 0.5) * 3; });
    [392, 494, 587].forEach(function (f, i) { setTimeout(function () { tone(f, 0.7); }, i * 120); });
    card.innerHTML = '<div style="font-size:10px;font-weight:800;letter-spacing:1px;color:#ff4fa3">BROADWAY STREET STAGE</div><div style="font-size:24px;font-weight:900;margin:6px 0">' + (pct >= 90 ? 'Encore!' : pct >= 70 ? 'Great set' : pct >= 40 ? 'Good set' : 'Tough crowd') + '</div><div style="font-size:15px;line-height:1.5">You hit ' + pct + '% of the notes.<br>+' + coins + ' coins &middot; ' + fans + ' new fans in the crowd<br><span style="opacity:.7;font-size:12px">Best set: ' + best + '% &middot; coins are in-game only</span></div><div data-x="1" style="margin-top:12px;padding:10px;border-radius:10px;font-weight:800;background:#39c6ff;color:#04121c">Take a bow</div>'; card.style.display = 'block';
  }
  function setup() {
    v = window.__v; world = app.root.findByName('VilleWorld'); if (!v || !world) return false;
    G = new pc.Entity(); world.addChild(G); G.setLocalPosition(SX, 0, SZ);
    b('box', m('#2a2c32'), 0, 0.3, 0, 9, 0.6, 5); b('box', m('#000000', '#ff4fa3'), 0, 0.62, -2.45, 9, 0.04, 0.1); b('box', m('#000000', '#39c6ff'), 0, 0.62, 2.45, 9, 0.04, 0.1);
    [-4.3, 4.3].forEach(function (x) { b('cylinder', m('#c9d0d6'), x, 3.2, 2.2, 0.16, 5.2, 0.16); }); b('box', m('#c9d0d6'), 0, 5.8, 2.2, 9, 0.2, 0.3);
    for (var i = 0; i < 6; i++) lights.push(b('sphere', m('#000000', PAL[i]), -3.5 + i * 1.4, 5.5, 2.2, 0.5, 0.5, 0.5));
    b('box', m('#14161c'), -3.2, 1.3, 1.6, 1.2, 1.4, 0.7); b('box', m('#14161c'), 3.2, 1.3, 1.6, 1.2, 1.4, 0.7); b('cylinder', m('#14161c'), 0, 1.4, -0.6, 0.05, 1.6, 0.05); b('sphere', m('#c9d0d6'), 0, 2.25, -0.6, 0.2, 0.24, 0.2);
    b('cylinder', m('#8a2a22'), 1.8, 1.1, 1.4, 1.1, 0.7, 1.1); b('cylinder', m('#f1f3f5'), 1.8, 1.47, 1.4, 1.05, 0.03, 1.05); b('cylinder', m('#d9b44a', null), 2.7, 1.9, 1.2, 0.8, 0.03, 0.8);
    for (i = 0; i < 24; i++) { var e = new pc.Entity(); G.addChild(e); var g0 = G; G = e; b('capsule', m(PAL[i % 6]), 0, 0.62, 0, 0.5, 0.62, 0.5); b('sphere', m('#e9c9a8'), 0, 1.42, 0, 0.4, 0.4, 0.4); G = g0; var cx = -5 + (i % 8) * 1.45 + ((i >> 3) % 2) * 0.6, cz = -4.2 - (i >> 3) * 1.5; e.setLocalPosition(cx, 0, cz); e.enabled = false; crowd.push({ e: e, x: cx, z: cz }); }
    for (i = 0; i < 30; i++) { var c = b('box', m('#000000', PAL[i % 6]), 0, -20, 0, 0.18, 0.02, 0.3); conf.push({ e: c, t: 9, vx: 0, vz: 0 }); }
    return true;
  }
  app.on('update', function (dt) {
    if (!ready) { ready = setup(); if (!ready) return; }
    var P = v.P, i; tm += dt;
    lights.forEach(function (l, k) { var s = 0.4 + 0.25 * Math.abs(Math.sin(tm * (play ? 6 : 1.5) + k)); l.setLocalScale(s, s, s); });
    conf.forEach(function (c) { if (c.t > 4) return; c.t += dt; var p = c.e.getLocalPosition(); c.e.setLocalPosition(p.x + c.vx * dt, p.y - 2.2 * dt, p.z + c.vz * dt); c.e.setLocalEulerAngles(tm * 300, tm * 200, 0); if (c.t > 4) c.e.setLocalPosition(0, -20, 0); });
    if (play) {
      play.t += dt; var h = K.clientHeight - 36, n = play.notes;
      for (i = 0; i < n.length; i++) { var q = n[i]; if (q.s) continue; var y = h - (q.t - play.t) * 260 - 22; if (y > -60) q.d.style.top = y + 'px'; if (play.t - q.t > 0.22) { q.s = 2; q.d.style.opacity = 0.2; play.miss++; play.combo = 0; } }
      T.textContent = 'Hits ' + play.hit + '   Combo ' + play.combo;
      var want = Math.min(24, Math.round(play.hit * 0.8)); crowd.forEach(function (c, k) { c.e.enabled = k < want; if (k < want) c.e.setLocalPosition(c.x, Math.abs(Math.sin(tm * 7 + k)) * (0.15 + play.combo * 0.02), c.z); });
      P.x = SX; P.z = SZ - 0.4; P.goal = null; v.Z.yaw += (3.14 - v.Z.yaw) * Math.min(1, dt * 3); v.Z.pitch += (0.42 - v.Z.pitch) * Math.min(1, dt * 3);
      if (play.t > play.end) finish();
      return;
    }
    var on = !P.room && card.style.display === 'none' && Math.abs(P.x - SX) < 5 && Math.abs(P.z - SZ) < 3.6;
    if (on !== btn.on) { btn.on = on; btn.style.display = on ? 'block' : 'none'; }
  });
})();
