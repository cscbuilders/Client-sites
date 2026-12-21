(function () {
  // Volt Up Charging: a charge-up timing game. Stop the meter in the green three times to fill the big battery.
  if (window.__vvo) return; window.__vvo = 1;
  var app = pc.app || pc.AppBase.getApplication(), v, world, G, o = null, tm = 0, ac = null, gm = null, lit = 0;
  var ROOM = 'Volt Up Charging', CX = 0, CZ = 0.4, RZ = 2.3, BL = '#39c6ff', GR = '#7dff8a';
  var S = { d: '', paid: 0, n: 0, p: 0 };
  try { var j = JSON.parse(localStorage.getItem('ville19') || 'null'); if (j) for (var k in j) S[k] = j[k]; } catch (e) { }
  function save() { try { localStorage.setItem('ville19', JSON.stringify(S)); } catch (e) { } }
  function day() { var d = new Date(), s = d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); if (S.d !== s) { S.d = s; S.paid = 0; save(); } }
  function coins(n) { if (window.__vc) window.__vc.add(n); }
  function C(h) { return new pc.Color().fromString(h); }
  function m(c, e) { var q = new pc.StandardMaterial(); q.diffuse = C(c); q.emissive = C(e || c); q.emissiveIntensity = e ? 2.4 : 0.25; q.useMetalness = true; q.gloss = 0.6; q.update(); return q; }
  function b(t, mt, x, y, z, sx, sy, sz) { var e = new pc.Entity(); e.addComponent('render', { type: t, material: mt, castShadows: false }); e.setLocalPosition(x, y, z); e.setLocalScale(sx, sy, sz); G.addChild(e); return e; }
  function tone(f, d, g, at, ty) { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.resume) ac.resume(); var q = ac.createOscillator(), a = ac.createGain(), t = ac.currentTime + (at || 0); q.type = ty || 'triangle'; q.frequency.value = f; a.gain.setValueAtTime(g || 0.18, t); a.gain.exponentialRampToValueAtTime(0.001, t + d); q.connect(a); a.connect(ac.destination); q.start(t); q.stop(t + d); } catch (e) { } }
  // Three rounds: [green zone width, meter sweeps per second]
  var LV = [[0.28, 0.6], [0.22, 0.8], [0.17, 1]];
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:9;user-select:none;-webkit-user-select:none;touch-action:none'; document.body.appendChild(ui);
  function el(css, html, fn) { var d = document.createElement('div'); d.style.cssText = css; d.innerHTML = html || ''; if (fn) d.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); fn(e); }); ui.appendChild(d); return d; }
  var btn = el('position:absolute;pointer-events:auto;right:10px;bottom:148px;background:#ffd23f;color:#111;border-radius:12px;padding:9px 13px;font-weight:800;font-size:16px;display:none', 'Charge the big battery', function () { start(); });
  btn.id = 'vvoBtn';
  var pan = el('position:absolute;pointer-events:auto;left:50%;bottom:20px;transform:translateX(-50%);width:min(94vw,380px);background:rgba(15,19,32,.96);color:#fff;border:1px solid ' + BL + ';border-radius:16px;padding:14px;display:none', '', function (e) {
    var t = e.target.closest ? e.target.closest('[data-a]') : e.target, a = t && t.dataset.a;
    if (a === 'x') close(); else if (a === 'go') start(); else if (a === 's') stop();
  });
  pan.id = 'vvoPan';
  var B = 'padding:10px;border-radius:10px;font-weight:800;text-align:center;';
  function close() { pan.style.display = 'none'; gm = null; }
  function head(t) { return '<div style="font-size:10px;font-weight:800;letter-spacing:1px;color:' + BL + '">VOLT UP CHARGING &middot; CHARGE-UP</div><div style="font-size:19px;font-weight:900;margin:3px 0 8px">' + t + '</div>'; }
  function q(id) { return document.getElementById(id); }
  function start() { var r = v.P.room; if (!r || r.n !== ROOM) return; day(); gm = { lv: 0, miss: 0 }; lit = 0; pan.style.display = 'block'; round(''); tone(440, 0.12); }
  function round(msg) {
    var L = LV[gm.lv]; gm.ph = 'run'; gm.w = L[0]; gm.z = 0.08 + Math.random() * (0.84 - L[0]); gm.x = Math.random() < 0.5 ? 0 : 1; gm.dir = gm.x ? -1 : 1;
    var cells = ''; for (var i = 0; i < 3; i++) cells += '<span style="display:inline-block;width:26px;height:12px;border-radius:4px;margin-right:5px;background:' + (i < gm.lv ? GR : '#232838') + ';border:1px solid rgba(255,255,255,.25)"></span>';
    pan.innerHTML = head('Charge ' + (gm.lv + 1) + ' of 3') + '<div style="margin-bottom:6px">' + cells + '</div><div id="vvoMsg" style="font-size:13px;opacity:.85;margin-bottom:8px">' + (msg || 'Tap Stop when the white marker is inside the green.') + '</div>' +
      '<div style="position:relative;height:30px;border-radius:10px;background:#232838;border:1px solid rgba(255,255,255,.2);overflow:hidden;margin-bottom:10px"><div id="vvoZ" style="position:absolute;top:0;bottom:0;left:' + (gm.z * 100) + '%;width:' + (gm.w * 100) + '%;background:' + GR + '"></div><div id="vvoM" style="position:absolute;top:0;bottom:0;width:6px;margin-left:-3px;left:' + (gm.x * 100) + '%;background:#fff;box-shadow:0 0 8px #fff"></div></div>' +
      '<div data-a="s" id="vvoStop" style="' + B + 'background:#ffd23f;color:#111;font-size:22px;padding:20px 10px">&#9889; Stop!</div><div data-a="x" style="' + B + 'background:#232838;margin-top:10px;font-size:13px">Leave the charger</div>';
  }
  function stop() {
    if (!gm || gm.ph !== 'run') return;
    if (gm.x < gm.z || gm.x > gm.z + gm.w) { gm.miss++; gm.ph = 'wait'; gm.t = 0.7; tone(140, 0.25, 0.14, 0, 'sawtooth'); var e = q('vvoMsg'); if (e) e.innerHTML = 'Just missed the green. Try that one again.'; return; }
    gm.lv++; lit = gm.lv; tone(330 + gm.lv * 160, 0.2); tone(660 + gm.lv * 160, 0.25, 0.15, 0.1);
    if (gm.lv < 3) { gm.ph = 'wait'; gm.t = 0.7; gm.ok = 1; var e2 = q('vvoMsg'); if (e2) e2.innerHTML = 'In the green! Next one is quicker.'; return; }
    day(); var first = !S.paid, perf = !gm.miss, pay = perf ? 15 : 10; if (first) { S.paid = 1; coins(pay); } S.n++; if (perf) S.p++; save(); gm.ph = 'res';
    tone(1047, 0.4, 0.15, 0.25);
    pan.innerHTML = head(perf ? 'Perfect charge!' : 'Fully charged!') + '<div style="font-size:14px;line-height:1.5">' + (first ? '+' + pay + ' coins' + (perf ? ' (5 extra for no misses).' : '.') : 'Coins for charging come once a day.') + ' Batteries charged: ' + S.n + ', perfect: ' + S.p + '.<br><span style="opacity:.7;font-size:12px">Coins are in-game only.</span></div><div style="display:flex;gap:8px;margin-top:10px"><div data-a="go" style="' + B + 'flex:1;background:' + BL + ';color:#111">Charge again</div><div data-a="x" style="' + B + 'flex:1;background:#232838">Done</div></div>';
  }
  function build(r) {
    if (o) return; G = new pc.Entity(); world.addChild(G); G.setLocalPosition(r.x, 0, r.z); o = { c: [], on: m('#000000', GR), off: m('#000000', '#1c4a2a') };
    b('cylinder', m('#101826'), CX, 0.2, CZ, 2, 0.4, 2); b('cylinder', m('#000000', '#1a2c44'), CX, 1.9, CZ, 1.2, 3, 1.2);
    for (var i = 0; i < 3; i++) o.c.push(b('cylinder', o.off, CX, 0.95 + i * 0.95, CZ, 1.26, 0.7, 1.26));
    b('cylinder', m('#c9d0d6'), CX, 3.55, CZ, 0.5, 0.3, 0.5); o.top = b('sphere', m('#000000', '#ffd23f'), CX, 3.95, CZ, 0.5, 0.5, 0.5);
    b('torus', m('#000000', BL), CX, 0.42, CZ, 2.1, 0.2, 2.1);
    b('torus', m('#000000', '#ffd23f'), CX, 0.14, RZ + 0.4, 1.6, 0.25, 1.6);
  }
  app.on('update', function (dt) {
    if (!v) { v = window.__v; world = app.root.findByName('VilleWorld'); if (!v || !world) { v = null; return; } }
    var P = v.P, r = P.room, near = false; tm += dt;
    if (r && r.n === ROOM) {
      build(r); near = Math.hypot(P.x - r.x - CX, P.z - r.z - RZ - 0.4) < 1.7;
      var n = gm ? lit : S.paid ? 3 : 0; if (n !== o.n) { o.n = n; o.c.forEach(function (e, i) { e.render.meshInstances[0].material = i < n ? o.on : o.off; }); }
      var s = n === 3 ? 0.55 + Math.sin(tm * 6) * 0.1 : 0.4; o.top.setLocalScale(s, s, s);
    }
    if (gm) {
      if (!near) close();
      else if (gm.ph === 'run') { gm.x += gm.dir * LV[gm.lv][1] * dt; if (gm.x > 1) { gm.x = 1; gm.dir = -1; } else if (gm.x < 0) { gm.x = 0; gm.dir = 1; } var e = q('vvoM'); if (e) e.style.left = (gm.x * 100) + '%'; }
      else if (gm.ph === 'wait' && (gm.t -= dt) <= 0) { var k = gm.ok; gm.ok = 0; round(k ? '' : 'Try again. Tap Stop when the marker is inside the green.'); }
    }
    var on = near && !gm; if (on !== btn.on) { btn.on = on; btn.style.display = on ? 'block' : 'none'; }
  });
})();
