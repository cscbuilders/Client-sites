(function () {
  if (window.__vpi) return; window.__vpi = 1;
  var app = pc.app || pc.AppBase.getApplication(), v, world, G = null, ac = null, open = false, pos = 0, busy = 0, keys3 = [], lit = [0, 0, 0, 0, 0, 0, 0, 0], tmr = [];
  var S = { d: '', won: 0, n: 0 };
  try { var j = JSON.parse(localStorage.getItem('ville15') || 'null'); if (j) for (var k in j) S[k] = j[k]; } catch (e) { }
  function save() { try { localStorage.setItem('ville15', JSON.stringify(S)); } catch (e) { } }
  function today() { var d = new Date(); return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); }
  function day() { var s = today(); if (S.d !== s) { S.d = s; S.won = 0; save(); } }
  function coins(n) { if (window.__vc) window.__vc.add(n); }
  function C(h) { return new pc.Color().fromString(h); }
  function m(c, e) { var o = new pc.StandardMaterial(); o.diffuse = C(c); o.emissive = C(e || c); o.emissiveIntensity = e ? 2.4 : 0.25; o.useMetalness = true; o.gloss = 0.6; o.update(); return o; }
  function b(t, mt, x, y, z, sx, sy, sz) { var e = new pc.Entity(); e.addComponent('render', { type: t, material: mt, castShadows: false }); e.setLocalPosition(x, y, z); e.setLocalScale(sx, sy, sz); G.addChild(e); return e; }
  // C major scale, low C to high C
  var F = [261.63, 293.66, 329.63, 349.23, 392, 440, 493.88, 523.25], NM = ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'C'], PAL = ['#ff4fa3', '#ff8a3d', '#ffd23f', '#7dff8a', '#5cf2e0', '#39c6ff', '#b98cff', '#ffffff'];
  function note(i, at) { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.resume) ac.resume(); var t = ac.currentTime + (at || 0), a = ac.createGain(); a.gain.setValueAtTime(0.28, t); a.gain.exponentialRampToValueAtTime(0.001, t + 0.9); a.connect(ac.destination); [[1, 'triangle'], [2, 'sine']].forEach(function (q) { var o = ac.createOscillator(); o.type = q[1]; o.frequency.value = F[i] * q[0]; o.connect(a); o.start(t); o.stop(t + 0.9); }); } catch (e) { } }
  // Tune of the day: six notes made from the date, small steps so it is easy to sing back.
  function tune() {
    var s = today(), h = 7, i, T = [], n, st = [-2, -1, 1, 2, 1, -1, 2, -2, 3];
    for (i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 2147483647;
    function r(k) { h = (h * 48271) % 2147483647; return h % k; }
    n = r(5) + 1; T.push(n);
    for (i = 1; i < 6; i++) { var q = n + st[r(9)]; if (q < 0 || q > 7 || q === n) q = n + (n > 3 ? -1 : 1); n = q; T.push(n); }
    return T;
  }
  var T = tune(), TD = today();
  window.__vpt = function () { return T.slice(); };
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:9;user-select:none;-webkit-user-select:none;touch-action:none'; document.body.appendChild(ui);
  function el(css, html, fn) { var d = document.createElement('div'); d.style.cssText = css; d.innerHTML = html || ''; if (fn) d.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); fn(e); }); ui.appendChild(d); return d; }
  var btn = el('position:absolute;pointer-events:auto;right:10px;bottom:148px;background:#ffd23f;color:#111;border-radius:12px;padding:9px 13px;font-weight:800;font-size:16px;display:none', 'Play the lobby piano', function () { show(); });
  btn.id = 'vpiBtn';
  var pan = el('position:absolute;pointer-events:auto;left:50%;bottom:20px;transform:translateX(-50%);width:min(94vw,380px);background:rgba(15,19,32,.96);color:#fff;border:1px solid #ffd23f;border-radius:16px;padding:14px;display:none', '', function (e) { var t = e.target, a = t.dataset.a; if (a === 'x') close(); else if (a === 'h') hear(); else if (a === 'k') press(+t.dataset.i); });
  pan.id = 'vpiPan';
  var B = 'padding:10px;border-radius:10px;font-weight:800;text-align:center;';
  function paint() {
    var h = '<div style="font-size:10px;font-weight:800;letter-spacing:1px;color:#ffd23f">VILLE HOTEL &middot; LOBBY</div><div style="font-size:19px;font-weight:900;margin:3px 0 4px">Lobby piano</div><div id="vpiMsg" style="font-size:13px;opacity:.9;min-height:34px"></div><div id="vpiDots" style="margin:4px 0 8px"></div><div style="display:flex;gap:4px">';
    for (var i = 0; i < 8; i++) h += '<div data-a="k" data-i="' + i + '" style="flex:1;height:96px;border-radius:0 0 9px 9px;background:#f4f1ea;color:#111;font-weight:900;font-size:13px;display:flex;align-items:flex-end;justify-content:center;padding-bottom:7px;border-top:7px solid ' + PAL[i] + ';box-sizing:border-box">' + NM[i] + '</div>';
    pan.innerHTML = h + '</div><div style="display:flex;gap:8px;margin-top:10px"><div data-a="h" style="' + B + 'flex:2;background:#ffd23f;color:#111">&#127925; Hear the tune of the day</div><div data-a="x" style="' + B + 'flex:1;background:#232838">Leave</div></div><div style="font-size:11px;opacity:.6;margin-top:6px">Copy the tune for 15 coins, once a day. Coins are in-game only.</div>';
    dots(); msg(S.won ? 'You copied today\'s tune. Play anything you like. A new tune comes tomorrow.' : 'Play anything you like, or tap Hear the tune and copy its 6 notes.');
  }
  function msg(s) { var d = document.getElementById('vpiMsg'); if (d) d.innerHTML = s; }
  function dots() { var d = document.getElementById('vpiDots'), h = '', i; if (!d) return; for (i = 0; i < 6; i++) h += '<span style="display:inline-block;width:14px;height:14px;margin-right:6px;border-radius:50%;background:' + (S.won || i < pos ? '#7dff8a' : '#232838') + '"></span>'; d.innerHTML = h; }
  function flash(i) { lit[i] = 0.3; var q = pan.querySelector('[data-i="' + i + '"]'); if (q) { q.style.background = PAL[i]; setTimeout(function () { q.style.background = '#f4f1ea'; }, 220); } }
  function stop() { tmr.forEach(clearTimeout); tmr = []; busy = 0; }
  function show() { day(); if (TD !== today()) { TD = today(); T = tune(); } pos = 0; open = true; paint(); pan.style.display = 'block'; }
  function close() { stop(); open = false; pan.style.display = 'none'; }
  function hear() {
    stop(); busy = 1; pos = 0; dots(); msg('Listen and watch the keys light up...');
    T.forEach(function (n, i) { tmr.push(setTimeout(function () { note(n); flash(n); }, 250 + i * 520)); });
    tmr.push(setTimeout(function () { busy = 0; msg('Your turn. Play the same 6 notes.'); }, 250 + 6 * 520));
  }
  function press(i) {
    if (busy) return; note(i); flash(i); if (S.won) return;
    if (i === T[pos]) pos++; else { var had = pos; pos = i === T[0] ? 1 : 0; if (had > 1) msg('Not quite. Start the tune again, or tap Hear the tune.'); }
    if (pos >= 6) {
      day(); S.won = 1; S.n = (S.n || 0) + 1; save(); coins(15); pos = 0; dots();
      msg('&#127881; That is the tune of the day! +15 coins (in-game only). Tunes copied so far: ' + S.n + '.');
      [0, 2, 4, 7].forEach(function (n, q) { note(n, 0.5 + q * 0.12); });
    } else dots();
  }
  function build(r) {
    G = new pc.Entity(); world.addChild(G); G.setLocalPosition(r.x, 0, r.z);
    var x = -3.8, z = -5.8, wd = m('#1c1c22'), i;
    b('box', wd, x, 0.75, z - 0.35, 2.6, 1.5, 0.7); b('box', wd, x, 1.56, z - 0.35, 2.7, 0.12, 0.8); b('box', wd, x, 0.86, z + 0.25, 2.6, 0.12, 0.6);
    [-1.2, 1.2].forEach(function (s) { b('box', wd, x + s, 0.4, z + 0.45, 0.14, 0.8, 0.14); });
    b('box', m('#f4f1ea'), x, 0.94, z + 0.27, 2.3, 0.05, 0.46);
    for (i = 0; i < 8; i++) keys3.push(b('box', m('#000000', PAL[i]), x - 1.01 + i * 0.288, 0.98, z + 0.27, 0.24, 0.04, 0.42));
    b('box', m('#000000', '#ffd23f'), x, 1.9, z - 0.35, 1.6, 0.3, 0.06); b('box', m('#f4f1ea'), x, 1.28, z - 0.02, 0.7, 0.5, 0.04);
    b('box', m('#7a1f2a'), x, 0.5, z + 1.2, 1.5, 0.14, 0.55); [-0.6, 0.6].forEach(function (s) { b('box', wd, x + s, 0.22, z + 1.2, 0.1, 0.44, 0.45); });
    b('torus', m('#000000', '#ffd23f'), x, 0.14, z + 2.2, 1.6, 0.25, 1.6);
  }
  app.on('update', function (dt) {
    if (!v) { v = window.__v; world = app.root.findByName('VilleWorld'); if (!v || !world) { v = null; return; } }
    var P = v.P, r = P.room, here = !!(r && r.n === 'Ville Hotel'), near = false, i;
    if (here) { if (!G) build(r); near = Math.hypot(P.x - (r.x - 3.8), P.z - (r.z - 3.6)) < 2.4; }
    if (G) for (i = 0; i < 8; i++) { if (lit[i] > 0) lit[i] -= dt; keys3[i].setLocalScale(0.24, lit[i] > 0 ? 0.16 : 0.04, 0.42); }
    if (open && !near) close();
    var on = near && !open; if (on !== btn.on) { btn.on = on; btn.style.display = on ? 'block' : 'none'; }
  });
})();
