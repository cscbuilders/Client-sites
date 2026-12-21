(function () {
  // Fairgrounds, round two: balloon pop booth at (-124,-25) and duck pond at (-131,-27). State in ville23.
  // Shares the 40-coins-a-day fair cap with villeFair.js by reading and writing ville10.
  if (window.__vf2) return; window.__vf2 = 1;
  var app = pc.app || pc.AppBase.getApplication(), v, world, G, ready = false, tm = 0, ac = null, bal = [], duck = [], pt = 0;
  var S = { d: '', t: 0, k: 0, bp: 0 }, fm = 0, w = -1;
  try { var j = JSON.parse(localStorage.getItem('ville23') || 'null'); if (j) for (var q in j) S[q] = j[q]; } catch (e) { }
  function save() { try { localStorage.setItem('ville23', JSON.stringify(S)); } catch (e) { } }
  function today() { var d = new Date(); return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); }
  function fair() { try { return JSON.parse(localStorage.getItem('ville10') || 'null') || {}; } catch (e) { return {}; } }
  // t = all fair coins paid today (both fair scripts). fm = what villeFair.js last saved as its own count.
  function sync() {
    var n = today(), f = fair(), o = f.d === n ? (+f.paid || 0) : 0;
    if (S.d !== n) { S.d = n; S.t = 0; S.k = 0; fm = o; w = -1; save(); }
    if (o !== w && o !== fm) { if (o > fm) S.t += o - fm; fm = o; if (S.t < o) S.t = o; save(); }
  }
  function put() { try { var f = fair(); f.d = S.d; f.paid = Math.min(40, S.t); w = f.paid; localStorage.setItem('ville10', JSON.stringify(f)); } catch (e) { } }
  function pay(n) { sync(); var p = Math.max(0, Math.min(n, 40 - S.t)); if (p && window.__vc) { window.__vc.add(p); S.t += p; save(); } return p; }
  function C(h) { return new pc.Color().fromString(h); }
  function m(c, e) { var o = new pc.StandardMaterial(); o.diffuse = C(c); o.emissive = C(e || c); o.emissiveIntensity = e ? 2.4 : 0.25; o.useMetalness = true; o.gloss = 0.5; o.update(); return o; }
  function b(t, mt, x, y, z, sx, sy, sz, p) { var e = new pc.Entity(); e.addComponent('render', { type: t, material: mt, castShadows: false }); e.setLocalPosition(x, y, z); e.setLocalScale(sx, sy, sz); (p || G).addChild(e); return e; }
  function tone(f, d, type, g) { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); var o = ac.createOscillator(), a = ac.createGain(), t = ac.currentTime; o.type = type || 'triangle'; o.frequency.value = f; a.gain.setValueAtTime(g || 0.22, t); a.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(a); a.connect(ac.destination); o.start(); o.stop(t + d); } catch (e) { } }
  var PAL = ['#ff4fa3', '#39c6ff', '#ffd23f', '#7dff8a', '#ff8a3d', '#b98cff'];
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:9;user-select:none;-webkit-user-select:none;touch-action:none'; document.body.appendChild(ui);
  function el(css, fn) { var d = document.createElement('div'); d.style.cssText = css; d.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); fn(e); }); ui.appendChild(d); return d; }
  var btn = el('position:absolute;pointer-events:auto;right:10px;bottom:364px;background:#ff8a3d;color:#111;border-radius:12px;padding:9px 13px;font-weight:800;font-size:16px;display:none', function () { if (btn.act) btn.act(); });
  var pan = el('position:absolute;pointer-events:auto;left:50%;bottom:20px;transform:translateX(-50%);width:min(94vw,380px);background:rgba(15,19,32,.96);color:#fff;border:1px solid #ff8a3d;border-radius:16px;padding:14px;display:none', function (e) {
    var t = e.target, a = t.dataset.a; while (!a && t.parentNode && t !== pan) { t = t.parentNode; a = t.dataset.a; }
    if (a === 'x') close(); else if (a === 'go') begin(); else if (a === 'c') pop(+t.dataset.i); else if (a === 'd') pick(+t.dataset.i); else if (a === 'again') start('d');
  });
  var gm = null, B = 'padding:10px;border-radius:10px;font-weight:800;text-align:center;', FOOT = '<div style="font-size:11px;opacity:.6;margin-top:8px">Fair games pay up to 40 coins a day. Coins are in-game only.</div>';
  function head(t, s) { return '<div style="font-size:10px;font-weight:800;letter-spacing:1px;color:#ff8a3d">FAIRGROUNDS</div><div style="font-size:19px;font-weight:900;margin:3px 0 6px">' + t + '</div><div id="vf2m" style="font-size:13px;opacity:.9;margin-bottom:8px;min-height:32px">' + s + '</div>'; }
  function row(a, l) { return '<div style="display:flex;gap:8px;margin-top:10px">' + (a ? '<div data-a="' + a + '" style="' + B + 'flex:2;background:#ff8a3d;color:#111;font-size:17px">' + l + '</div>' : '') + '<div data-a="x" style="' + B + 'flex:1;background:#232838">Leave</div></div>'; }
  function close() { pan.style.display = 'none'; gm = null; bal.forEach(function (e) { e.enabled = true; }); }
  function start(k) {
    sync(); gm = { k: k, on: 0 };
    if (k === 'b') pan.innerHTML = head('Balloon pop', 'Balloons puff up for a moment. Tap them before they shrink. Pop 6 in 12 seconds for 4 coins, or 10 for 8 coins.' + (S.bp ? ' Your best: ' + S.bp + '.' : '')) + row('go', 'START') + FOOT;
    else {
      var z = [0, 1, 1, 2, 2, 2, 2, 2], h = ''; for (var i = 7; i > 0; i--) { var r = Math.floor(Math.random() * (i + 1)), x = z[i]; z[i] = z[r]; z[r] = x; } gm.z = z;
      for (i = 0; i < 8; i++) h += '<div data-a="d" data-i="' + i + '" style="height:50px;border-radius:12px;background:#17405c;font-size:30px;line-height:50px;text-align:center">&#129414;</div>';
      pan.innerHTML = head('Duck pond', 'Pick a duck. The star under it is your prize: gold 6 coins, silver 3, blue 1. Prize picks left today: ' + Math.max(0, 3 - S.k) + '.') + '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">' + h + '</div>' + row() + FOOT;
    }
    pan.style.display = 'block';
  }
  function msg(s) { var e = document.getElementById('vf2m'); if (e) e.innerHTML = s; }
  function begin() {
    var h = ''; for (var i = 0; i < 12; i++) h += '<div data-a="c" data-i="' + i + '" style="height:46px;border-radius:10px;background:#232838;position:relative"><div style="position:absolute;left:50%;top:50%;width:34px;height:40px;margin:-20px 0 0 -17px;border-radius:50%;background:' + PAL[i % 6] + ';transform:scale(0);transition:transform .12s;pointer-events:none"></div></div>';
    pan.innerHTML = head('Balloon pop', '') + '<div id="vf2g" style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">' + h + '</div>' + row() + FOOT;
    gm = { k: 'b', on: 1, t: 12, n: 0, sp: 0.3, c: [], g: document.getElementById('vf2g').children }; for (i = 0; i < 12; i++) gm.c.push(0);
    bal.forEach(function (e) { e.enabled = true; }); window.__vf2g = gm.c;
  }
  function show(i, on) { gm.g[i].firstChild.style.transform = 'scale(' + (on ? 1 : 0) + ')'; }
  function pop(i) { if (!gm || !gm.on || gm.k !== 'b' || !(gm.c[i] > 0)) return; gm.c[i] = 0; show(i, 0); gm.n++; bal[(gm.n * 5) % 12].enabled = false; tone(900 + Math.random() * 300, 0.09, 'square', 0.14); }
  function endB() {
    gm.on = 0; var n = gm.n, p = pay(n >= 10 ? 8 : n >= 6 ? 4 : 0); if (n > S.bp) { S.bp = n; save(); }
    pan.innerHTML = head('Balloon pop', 'Time! You popped <b>' + n + '</b>.' + (p ? ' +' + p + ' coins (in-game only).' : n >= 6 ? ' The fair has paid all its coins for today.' : ' Pop 6 or more for coins.') + ' Best: ' + S.bp + '.') + row('go', 'PLAY AGAIN') + FOOT;
    tone(n >= 6 ? 880 : 200, 0.4);
  }
  function pick(i) {
    if (!gm || gm.k !== 'd' || gm.on) return; gm.on = 1; var z = gm.z[i], prize = S.k < 3, p = prize ? pay([6, 3, 1][z]) : 0; if (prize) { S.k++; save(); }
    var t = pan.querySelectorAll('[data-a=d]'); for (var n = 0; n < 8; n++) { t[n].innerHTML = '<span style="color:' + ['#ffd23f', '#dfe6ee', '#39c6ff'][gm.z[n]] + '">&#9733;</span>'; t[n].style.opacity = n === i ? 1 : 0.45; t[n].dataset.a = ''; }
    t[i].style.outline = '2px solid #ff8a3d';
    msg('<b>' + ['Gold star!', 'Silver star!', 'Blue star.'][z] + '</b>' + (p ? ' +' + p + (p > 1 ? ' coins' : ' coin') + ' (in-game only).' : prize ? ' The fair has paid all its coins for today.' : ' Just for fun: your 3 prize picks are used up. Come back tomorrow.') + ' Prize picks left today: ' + Math.max(0, 3 - S.k) + '.');
    t[0].parentNode.insertAdjacentHTML('afterend', '<div data-a="again" style="' + B + 'margin-top:10px;background:#ff8a3d;color:#111;font-size:17px">PICK AGAIN</div>');
    duck[i].h = 1; tone([1175, 880, 587][z], 0.5, 'sine', 0.25); if (!z) setTimeout(function () { tone(1568, 0.6, 'sine', 0.25); }, 180);
  }
  function setup() {
    v = window.__v; world = app.root.findByName('VilleWorld'); if (!v || !world) return false; G = new pc.Entity(); world.addChild(G);
    var red = m('#c0392b'), wh = m('#f1f3f5'), i;
    // balloon booth, open side faces +z
    b('box', red, -124, 0.55, -24.2, 5, 1.1, 0.5); b('box', m('#2c2c34'), -124, 2.3, -26, 5, 3.4, 0.2); b('box', red, -124, 4.5, -25.1, 5.6, 0.25, 2.6);
    [[-2.6, -24.2], [2.6, -24.2], [-2.6, -26], [2.6, -26]].forEach(function (p) { b('cylinder', wh, -124 + p[0], 2.2, p[1], 0.14, 4.4, 0.14); });
    for (i = 0; i < 5; i++) b('box', m('#000000', PAL[i]), -126 + i, 4.2, -23.85, 0.8, 0.3, 0.05);
    for (i = 0; i < 12; i++) bal.push(b('sphere', m(PAL[i % 6], PAL[i % 6]), -125.65 + (i % 4) * 1.1, 1.5 + Math.floor(i / 4) * 0.95, -25.75, 0.6, 0.72, 0.6));
    b('torus', m('#000000', '#ff8a3d'), -124, 0.14, -22, 1.6, 0.25, 1.6);
    // duck pond
    b('cylinder', m('#8a6a48'), -131, 0.25, -27, 4.4, 0.5, 4.4); b('cylinder', m('#0b3a5c', '#1c7fd0'), -131, 0.3, -27, 3.9, 0.46, 3.9);
    for (i = 0; i < 8; i++) { var d = new pc.Entity(), y = m('#ffd23f'); G.addChild(d); b('sphere', y, 0, 0, 0, 0.5, 0.36, 0.38, d); b('sphere', y, 0.2, 0.26, 0, 0.26, 0.26, 0.26, d); b('cone', m('#ff8a3d'), 0.36, 0.25, 0, 0.1, 0.16, 0.1, d).setLocalEulerAngles(0, 0, -90); d.h = 0; duck.push(d); }
    b('cylinder', wh, -133.4, 1.4, -28.6, 0.12, 2.8, 0.12); b('box', m('#000000', '#39c6ff'), -133.4, 2.9, -28.6, 1.5, 0.5, 0.1);
    b('torus', m('#000000', '#ff8a3d'), -131, 0.14, -23.4, 1.6, 0.25, 1.6);
    sync(); fm = fair().d === S.d ? (+fair().paid || 0) : 0; if (S.t < fm) { S.t = fm; save(); }
    window.addEventListener('pagehide', put); document.addEventListener('visibilitychange', function () { if (document.hidden) put(); });
    return true;
  }
  app.on('update', function (dt) {
    if (!ready) { ready = setup(); if (!ready) return; }
    var P = v.P, out = !P.room, i; tm += dt; if ((pt += dt) > 1) { pt = 0; sync(); }
    for (i = 0; i < 8; i++) { var d = duck[i], a = tm * 0.35 + i * 0.785, r = 1.05 + (i % 2) * 0.45; if (d.h > 0) d.h = Math.max(0, d.h - dt * 1.4); d.setLocalPosition(-131 + Math.cos(a) * r, 0.62 + Math.sin(tm * 2 + i) * 0.03 + Math.sin(d.h * Math.PI) * 0.9, -27 + Math.sin(a) * r); d.setLocalEulerAngles(0, -a * 57.3 - 90, 0); }
    for (i = 0; i < 12; i++) bal[i].setLocalPosition(-125.65 + (i % 4) * 1.1 + Math.sin(tm * 1.5 + i) * 0.04, 1.5 + Math.floor(i / 4) * 0.95, -25.75);
    if (gm && gm.on && gm.k === 'b') {
      gm.t -= dt; for (i = 0; i < 12; i++) if (gm.c[i] > 0 && (gm.c[i] -= dt) <= 0) show(i, 0);
      if ((gm.sp -= dt) <= 0) { gm.sp = 0.42; var f = []; for (i = 0; i < 12; i++) if (!(gm.c[i] > 0)) f.push(i); if (f.length) { i = f[Math.floor(Math.random() * f.length)]; gm.c[i] = 1.05; show(i, 1); } }
      if (gm.t <= 0) endB(); else msg('Time left: <b>' + Math.ceil(gm.t) + '</b> &nbsp; Popped: <b>' + gm.n + '</b>');
    }
    var lab = '', act = null, nb = out && Math.hypot(P.x + 124, P.z + 22) < 2.4, nd = out && Math.hypot(P.x + 131, P.z + 23.4) < 2.4;
    if (gm) { if (!(gm.k === 'b' ? nb : nd)) close(); } else if (nb) { lab = 'Pop balloons'; act = function () { start('b'); }; } else if (nd) { lab = 'Pick a duck'; act = function () { start('d'); }; }
    if (lab !== btn.lab) { btn.lab = lab; btn.textContent = lab; btn.style.display = lab ? 'block' : 'none'; } btn.act = act;
  });
})();
