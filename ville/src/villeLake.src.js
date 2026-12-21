(function () {
  // Ville Lake shore: stone skipping timing game at (184.5,-5) and four ducks paddling near the dock.
  if (window.__vlk) return; window.__vlk = 1;
  var app = pc.app || pc.AppBase.getApplication(), v, world, G, ready = false, tm = 0, ac = null;
  var RX = 184.5, RZ = -5, DX = 197, DZ = -0.8, DR = 3, MAXP = 12;
  var S = { d: '', paid: 0, best: 0, n: 0 };
  try { var j = JSON.parse(localStorage.getItem('ville22') || 'null'); if (j) for (var k in j) S[k] = j[k]; } catch (e) { }
  function save() { try { localStorage.setItem('ville22', JSON.stringify(S)); } catch (e) { } }
  function day() { var d = new Date(), s = d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); if (S.d !== s) { S.d = s; S.paid = 0; save(); } }
  function pay(n) { day(); var p = Math.max(0, Math.min(n, MAXP) - S.paid); if (p && window.__vc) { window.__vc.add(p); S.paid += p; save(); } return p; }
  function C(h) { return new pc.Color().fromString(h); }
  function m(c, e) { var o = new pc.StandardMaterial(); o.diffuse = C(c); o.emissive = C(e || c); o.emissiveIntensity = e ? 2.4 : 0.25; o.useMetalness = true; o.gloss = 0.5; o.update(); return o; }
  function b(t, mt, x, y, z, sx, sy, sz, p, r) { var e = new pc.Entity(); e.addComponent('render', { type: t, material: mt, castShadows: false }); e.setLocalPosition(x, y, z); e.setLocalScale(sx, sy, sz); if (r) e.setLocalEulerAngles(r[0], r[1], r[2]); (p || G).addChild(e); return e; }
  function tone(f, d, type, g) { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); var o = ac.createOscillator(), a = ac.createGain(), t = ac.currentTime; o.type = type || 'triangle'; o.frequency.value = f; a.gain.setValueAtTime(g || 0.2, t); a.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(a); a.connect(ac.destination); o.start(); o.stop(t + d); } catch (e) { } }
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:9;user-select:none;-webkit-user-select:none;touch-action:none'; document.body.appendChild(ui);
  function el(css, html, fn) { var d = document.createElement('div'); d.style.cssText = css; d.innerHTML = html || ''; if (fn) d.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); fn(e); }); ui.appendChild(d); return d; }
  var btn = el('position:absolute;pointer-events:auto;right:10px;bottom:364px;background:#39c6ff;color:#04121c;border-radius:12px;padding:9px 13px;font-weight:800;font-size:16px;display:none', '', function () { if (btn.act) btn.act(); });
  var pan = el('position:absolute;pointer-events:auto;left:50%;bottom:20px;transform:translateX(-50%);width:min(94vw,380px);background:rgba(15,19,32,.96);color:#fff;border:1px solid #39c6ff;border-radius:16px;padding:14px;display:none', '', function (e) { var a = e.target.dataset.a; if (a === 'x') close(); else if (a === 'go') go(); });
  var gm = null, st = null, stone, rings = [], ducks = [], B = 'padding:10px;border-radius:10px;font-weight:800;text-align:center;';
  window.__vlkS = function () { return { open: !!gm, fly: !!st, skips: st ? st.n : (gm ? gm.last : 0), p: st ? st.p : 0, g: st ? st.g : 0, best: S.best, paid: S.paid, ducks: ducks.length }; };
  function close() { pan.style.display = 'none'; gm = null; st = null; if (stone) stone.enabled = false; }
  function paint(msg) {
    var fl = !!st, g = fl ? st.g : 0.3;
    pan.innerHTML = '<div style="font-size:10px;font-weight:800;letter-spacing:1px;color:#39c6ff">VILLE LAKE</div><div style="font-size:19px;font-weight:900;margin:3px 0 6px">Stone skipping</div><div style="font-size:13px;opacity:.85;margin-bottom:8px">' + (fl ? 'Skips: <b id="vlkn">' + st.n + '</b>. Tap SKIP each time the dot is in the green.' : 'Tap THROW, then tap SKIP each time the stone comes down to the water (dot in the green).') + (msg ? '<br><b>' + msg + '</b>' : '') + '</div><div style="position:relative;height:26px;border-radius:13px;background:#232838;overflow:hidden"><div id="vlkg" style="position:absolute;top:0;bottom:0;right:0;width:' + (g * 100) + '%;background:#7dff8a"></div><div id="vlkm" style="position:absolute;top:3px;width:20px;height:20px;margin-left:-10px;border-radius:50%;background:#fff;left:0"></div></div><div style="display:flex;gap:8px;margin-top:10px"><div data-a="go" style="' + B + 'flex:2;background:#39c6ff;color:#04121c;font-size:18px">' + (fl ? 'SKIP' : 'THROW') + '</div><div data-a="x" style="' + B + 'flex:1;background:#232838">Leave</div></div><div style="font-size:11px;opacity:.6;margin-top:6px">Best: ' + S.best + ' skips. 2 coins a skip, up to ' + MAXP + ' coins a day. Coins are in-game only.</div>';
  }
  function start() { gm = { last: 0 }; st = null; paint(''); pan.style.display = 'block'; if (v.Z) { v.Z.yaw = -Math.PI / 2; } v.P.goal = null; }
  function hop() { st.p = 0; st.ok = 0; st.x0 = st.x1; st.len *= 0.93; st.x1 = st.x0 + st.len; st.dur = Math.max(0.5, st.dur - 0.04); st.g = Math.max(0.12, st.g - 0.02); st.h = Math.max(0.5, st.h * 0.88); var gz = document.getElementById('vlkg'); if (gz) gz.style.width = (st.g * 100) + '%'; }
  function splash(x, big) { for (var i = 0; i < rings.length; i++) if (rings[i].t > 1.2) { rings[i].t = 0; rings[i].big = big ? 2 : 1; rings[i].e.setLocalPosition(x, 0.13, RZ); rings[i].e.enabled = true; break; } }
  function end(msg) {
    var n = st.n, p = pay(n * 2), nb = n > S.best; if (nb) S.best = n; S.n++; save(); splash(st.x1, 1); tone(110, 0.35, 'sine', 0.25); st = null; stone.enabled = false; gm.last = n;
    paint((msg ? msg + ' ' : '') + (n ? n + (n === 1 ? ' skip.' : ' skips.') : 'Plop. No skips.') + (nb && n ? ' New best!' : '') + (p ? ' +' + p + ' coins.' : '') + ' Throw again.');
  }
  function go() {
    if (!gm) return;
    if (!st) { st = { n: 0, p: 0, ok: 0, bad: 0, x0: RX + 0.6, x1: 191.5, len: 3.6, dur: 0.95, g: 0.3, h: 1.6, y0: 1.5 }; stone.enabled = true; tone(300, 0.12, 'triangle', 0.15); paint(''); return; }
    if (st.ok || st.bad) return;
    if (st.p >= 1 - st.g) { st.ok = 1; } else { st.bad = 1; }
  }
  function duck(i) {
    var e = new pc.Entity(), w = i === 3 ? m('#f4f1e6') : m(i === 1 ? '#7a5a3a' : '#ffd23f'), o = m('#ff8a3d');
    b('sphere', w, 0, 0.22, 0, 0.62, 0.46, 0.95, e); b('sphere', w, 0, 0.62, 0.36, 0.38, 0.38, 0.38, e); b('box', o, 0, 0.58, 0.6, 0.16, 0.07, 0.2, e); b('box', w, 0, 0.36, -0.5, 0.26, 0.16, 0.22, e, [-30, 0, 0]);
    var k = m('#111111'); b('sphere', k, 0.13, 0.69, 0.47, 0.07, 0.07, 0.07, e); b('sphere', k, -0.13, 0.69, 0.47, 0.07, 0.07, 0.07, e);
    G.addChild(e); ducks.push({ e: e, a: i * 0.62, r: DR + (i % 2) * 0.35 });
  }
  function setup() {
    v = window.__v; world = app.root.findByName('VilleWorld'); if (!v || !world) return false; G = new pc.Entity(); world.addChild(G);
    b('torus', m('#000000', '#39c6ff'), RX, 0.14, RZ, 1.6, 0.25, 1.6);
    var gr = m('#8d949c'); [[-1.9, 0.2, 0.5], [-2.2, -0.5, 0.36], [-1.7, -0.9, 0.42], [-2.4, 0.5, 0.3], [-1.5, 0.9, 0.34]].forEach(function (q) { b('sphere', gr, RX + q[0], 0.1, RZ + q[1], q[2], q[2] * 0.4, q[2] * 0.8); });
    b('cylinder', m('#8a6a48'), RX - 1.9, 0.9, RZ + 1.7, 0.12, 1.8, 0.12); b('box', m('#f1f3f5'), RX - 1.9, 1.75, RZ + 1.7, 0.08, 0.6, 1.5); b('sphere', m('#000000', '#39c6ff'), RX - 1.84, 1.75, RZ + 1.7, 0.1, 0.34, 0.34);
    stone = b('sphere', m('#5d6670'), 0, 0, 0, 0.34, 0.12, 0.34); stone.enabled = false;
    var rm = m('#000000', '#d8f3ff'); for (var i = 0; i < 6; i++) { var r = b('torus', rm, 0, -5, 0, 0.5, 0.12, 0.5); r.enabled = false; rings.push({ e: r, t: 9, big: 1 }); }
    for (i = 0; i < 4; i++) duck(i);
    return true;
  }
  app.on('update', function (dt) {
    if (!ready) { ready = setup(); if (!ready) return; }
    var P = v.P, out = !P.room; tm += dt;
    ducks.forEach(function (d, i) { d.a += dt * 0.16; var x = DX + Math.cos(d.a) * d.r, z = DZ + Math.sin(d.a) * d.r * 0.6; d.e.setLocalPosition(x, 0.1 + Math.sin(tm * 2.2 + i * 1.7) * 0.035, z); d.e.setLocalEulerAngles(Math.sin(tm * 2.2 + i * 1.7) * 3, Math.atan2(-Math.sin(d.a), Math.cos(d.a) * 0.6) * 57.2958, 0); });
    rings.forEach(function (r) { if (r.t > 1.2) return; r.t += dt; var s = (0.5 + r.t * 2.2) * r.big; r.e.setLocalScale(s, 0.12, s); if (r.t > 1.2) r.e.enabled = false; });
    if (st) {
      st.p += dt / st.dur; var p = Math.min(1, st.p);
      stone.setLocalPosition(st.x0 + (st.x1 - st.x0) * p, 0.16 + (st.n ? 0 : st.y0 * (1 - p)) + Math.sin(p * Math.PI) * st.h, RZ); stone.setLocalEulerAngles(0, tm * 720, 8);
      var mk = document.getElementById('vlkm'); if (mk) mk.style.left = (p * 100) + '%';
      if (st.p >= 1) {
        if (st.ok) { st.n++; splash(st.x1); tone(520 + st.n * 45, 0.16, 'sine', 0.2); var c = document.getElementById('vlkn'); if (c) c.textContent = st.n; if (st.n >= 14) end('All the way out!'); else hop(); }
        else end(st.bad ? 'Too early.' : 'Too late.');
      }
    }
    var near = out && Math.hypot(P.x - RX, P.z - RZ) < 2.4, lab = '';
    if (gm) { if (!near) close(); } else if (near) lab = 'Skip a stone';
    if (lab !== btn.lab) { btn.lab = lab; btn.textContent = lab; btn.style.display = lab ? 'block' : 'none'; } btn.act = lab ? start : null;
  });
})();
