(function () {
  // The Ville: diner jukebox and milkshake tap game in Moon Pie Diner and Rocket Diner (batch 16).
  if (window.__vdi) return; window.__vdi = 1;
  var app = pc.app || pc.AppBase.getApplication(), v, world, G, built = {}, ac = null, tm = 0;
  var S = { d: '', paid: {}, n: 0, best: 0 };
  try { var j = JSON.parse(localStorage.getItem('ville18') || 'null'); if (j) for (var k in j) S[k] = j[k]; } catch (e) { }
  function save() { try { localStorage.setItem('ville18', JSON.stringify(S)); } catch (e) { } }
  function day() { var d = new Date(), s = d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); if (S.d !== s) { S.d = s; S.paid = {}; save(); } }
  function coins(n) { if (window.__vc) window.__vc.add(n); }
  function C(h) { return new pc.Color().fromString(h); }
  function m(c, e) { var o = new pc.StandardMaterial(); o.diffuse = C(c); o.emissive = C(e || c); o.emissiveIntensity = e ? 2.4 : 0.25; o.useMetalness = true; o.gloss = 0.6; o.update(); return o; }
  function b(t, mt, x, y, z, sx, sy, sz, r) { var e = new pc.Entity(); e.addComponent('render', { type: t, material: mt, castShadows: false }); e.setLocalPosition(x, y, z); e.setLocalScale(sx, sy, sz); if (r) e.setLocalEulerAngles(r[0], r[1], r[2]); G.addChild(e); return e; }
  function tone(f, d, type, g) { if (!f) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.resume) ac.resume(); var o = ac.createOscillator(), a = ac.createGain(), t = ac.currentTime; o.type = type || 'square'; o.frequency.value = f; a.gain.setValueAtTime(g || 0.06, t); a.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(a); a.connect(ac.destination); o.start(t); o.stop(t + d); } catch (e) { } }
  var COL = { 'Moon Pie Diner': '#39c6ff', 'Rocket Diner': '#ff4fa3' };
  // Note table (0 is a rest). Every tune below was written for The Ville.
  var F = [0, 196, 220, 247, 262, 294, 330, 349, 392, 440, 494, 523, 587, 659];
  var SONGS = [
    ['Moon Pie Shuffle', 190, [4, 6, 8, 6, 9, 8, 6, 0, 5, 6, 8, 9, 8, 6, 5, 4], [4, 0, 4, 0, 7, 0, 7, 0, 8, 0, 8, 0, 4, 0, 8, 0], '#39c6ff'],
    ['Rocket Hop', 140, [8, 8, 11, 8, 9, 9, 12, 9, 10, 10, 13, 10, 12, 11, 9, 8], [4, 4, 0, 4, 5, 5, 0, 5, 6, 6, 0, 6, 8, 8, 8, 0], '#ff4fa3'],
    ['Neon Lullaby', 300, [6, 0, 8, 9, 11, 0, 9, 8, 6, 0, 5, 6, 4, 0, 0, 0], [4, 0, 0, 0, 2, 0, 0, 0, 7, 0, 0, 0, 8, 0, 4, 0], '#b98cff'],
    ['Two-Lane Boogie', 165, [4, 6, 8, 9, 8, 6, 4, 6, 7, 9, 11, 12, 11, 9, 8, 5], [4, 4, 6, 6, 8, 8, 6, 6, 7, 7, 9, 9, 8, 8, 5, 5], '#ffd23f']
  ];
  var FLAV = [['Strawberry', '#ff8fb8'], ['Chocolate', '#8a5a3a'], ['Vanilla', '#fff2c8'], ['Blue moon', '#7fd0ff']];
  var NEED = 20, TIME = 8;
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:9;user-select:none;-webkit-user-select:none;touch-action:none'; document.body.appendChild(ui);
  function el(css, html, fn) { var d = document.createElement('div'); d.style.cssText = css; d.innerHTML = html || ''; if (fn) d.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); fn(e); }); ui.appendChild(d); return d; }
  var btn = el('position:absolute;pointer-events:auto;right:10px;bottom:148px;background:#39c6ff;color:#111;border-radius:12px;padding:9px 13px;font-weight:800;font-size:16px;display:none', '', function () { if (btn.act) btn.act(); });
  btn.id = 'vdiBtn';
  var pan = el('position:absolute;pointer-events:auto;left:50%;bottom:20px;transform:translateX(-50%);width:min(94vw,380px);background:rgba(15,19,32,.97);color:#fff;border:1px solid #39c6ff;border-radius:16px;padding:14px;display:none', '', function (e) { var t = e.target; while (t && t !== pan && !t.dataset.a) t = t.parentNode; if (!t || t === pan) return; var a = t.dataset.a; if (a === 'x') close(); else if (a === 's') play(+t.dataset.i); else if (a === 'k') shakeTap(); else if (a === 'g') shake(); });
  pan.id = 'vdiPan';
  var open = '', room = '', col = '#39c6ff', song = -1, step = 0, timer = null, sk = null, B = 'padding:10px;border-radius:10px;font-weight:800;text-align:center;';
  function stop() { if (timer) { clearInterval(timer); timer = null; } song = -1; }
  function close() { pan.style.display = 'none'; open = ''; sk = null; }
  function head(s, t) { return '<div style="font-size:10px;font-weight:800;letter-spacing:1px;color:' + col + '">' + room.toUpperCase() + ' &middot; ' + s + '</div><div style="font-size:19px;font-weight:900;margin:3px 0 6px">' + t + '</div>'; }
  function juke() { open = 'j'; paintJuke(); pan.style.display = 'block'; }
  function paintJuke() {
    var h = head('JUKEBOX', 'Pick a tune') + '<div style="font-size:13px;opacity:.85;margin-bottom:6px">Four tunes made for The Ville. Tap one to play it, tap it again to stop. No coins needed.</div>';
    SONGS.forEach(function (s, i) { var on = i === song; h += '<div data-a="s" data-i="' + i + '" style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;padding:10px 12px;border-radius:10px;font-weight:800;font-size:15px;background:' + (on ? s[4] : '#232838') + ';color:' + (on ? '#111' : '#fff') + '"><span>&#127925; ' + s[0] + '</span><span style="font-size:12px">' + (on ? 'Playing &middot; stop' : 'Play') + '</span></div>'; });
    pan.innerHTML = h + '<div data-a="x" style="' + B + 'background:#0f1320;border:1px solid #232838;margin-top:9px;font-size:13px">Close (the tune keeps playing while you are in the diner)</div>';
  }
  function play(i) {
    if (i === song) { stop(); if (open === 'j') paintJuke(); return; }
    stop(); song = i; step = 0; var s = SONGS[i];
    timer = setInterval(function () { var k = step++ % 16; tone(F[s[2][k]], 0.2, 'square', 0.05); tone(F[s[3][k]] / 2, 0.28, 'triangle', 0.12); }, s[1]);
    if (open === 'j') paintJuke();
  }
  function shake() { day(); open = 'm'; var f = FLAV[S.n % 4]; sk = { n: 0, t: TIME, go: 0, end: 0, f: f }; var o = built[room]; if (o) o.fillM.diffuse = C(f[1]), o.fillM.emissive = C(f[1]), o.fillM.update(); paintShake(''); pan.style.display = 'block'; }
  function paintShake(msg) {
    var p = Math.min(100, sk.n / NEED * 100), h = head('SHAKE BAR', sk.end ? msg : sk.f[0] + ' milkshake');
    if (!sk.end) h += '<div style="font-size:13px;opacity:.85;margin-bottom:8px">Tap SHAKE ' + NEED + ' times in ' + TIME + ' seconds to fill the glass. The clock starts on your first tap.</div>';
    h += '<div style="display:flex;gap:10px;align-items:flex-end"><div style="position:relative;width:54px;height:92px;border:3px solid #c9d0d6;border-top:none;border-radius:0 0 12px 12px;overflow:hidden;flex:none"><div id="vdiFill" style="position:absolute;left:0;right:0;bottom:0;height:' + p + '%;background:' + sk.f[1] + '"></div></div><div style="flex:1"><div style="font-size:13px;font-weight:800"><span id="vdiN">' + sk.n + '</span> of ' + NEED + ' &middot; <span id="vdiT">' + sk.t.toFixed(1) + '</span>s</div>';
    if (sk.end) h += '<div style="font-size:13px;line-height:1.45;margin-top:6px">' + sk.end + '</div><div style="display:flex;gap:8px;margin-top:8px"><div data-a="g" style="' + B + 'flex:2;background:' + col + ';color:#111">Shake another</div><div data-a="x" style="' + B + 'flex:1;background:#232838">Leave</div></div>';
    else h += '<div style="display:flex;gap:8px;margin-top:8px"><div data-a="k" id="vdiK" style="' + B + 'flex:2;background:' + col + ';color:#111;font-size:20px;padding:16px 10px">SHAKE</div><div data-a="x" style="' + B + 'flex:1;background:#232838;padding:16px 6px">Leave</div></div>';
    pan.innerHTML = h + '</div></div><div style="font-size:11px;opacity:.6;margin-top:8px">A full glass pays 8 coins, once a day in each diner. Coins are in-game only.</div>';
  }
  function shakeTap() {
    if (!sk || sk.end) return; sk.go = 1; sk.n++; tone(300 + sk.n * 22, 0.07, 'triangle', 0.15);
    var f = document.getElementById('vdiFill'), n = document.getElementById('vdiN'); if (f) f.style.height = Math.min(100, sk.n / NEED * 100) + '%'; if (n) n.textContent = sk.n;
    if (sk.n >= NEED) finish(true);
  }
  function finish(ok) {
    S.n++; if (sk.n > S.best) S.best = sk.n; var first = ok && !S.paid[room]; if (first) { S.paid[room] = 1; coins(8); } save();
    sk.end = ok ? 'Thick and frosty with ' + sk.t.toFixed(1) + ' seconds to spare. ' + (first ? '<b>+8 coins (in-game only).</b>' : 'Coins for this shake bar come once a day.') : 'The glass was only ' + Math.round(sk.n / NEED * 100) + '% full when the bell rang. Tap faster next time.';
    if (ok) { tone(784, 0.15, 'triangle', 0.2); setTimeout(function () { tone(1047, 0.35, 'triangle', 0.2); }, 130); } else tone(150, 0.3, 'square', 0.1);
    paintShake(ok ? 'Order up!' : 'So close');
  }
  function build(r) {
    if (built[r.n]) return; var c = COL[r.n], o = { lit: [] }; built[r.n] = o; G = new pc.Entity(); world.addChild(G); G.setLocalPosition(r.x, 0, r.z);
    // jukebox, front faces the door
    b('box', m('#8a2a22'), 3.6, 1, 1.2, 1.4, 2, 0.9); b('cylinder', m('#8a2a22'), 3.6, 2, 1.2, 1.4, 0.9, 1.4, [90, 0, 0]); b('box', m('#000000', '#ffe2a8'), 3.6, 1.75, 1.67, 1, 0.5, 0.03); b('box', m('#2a2c32'), 3.6, 0.8, 1.67, 1, 0.9, 0.03);
    for (var i = 0; i < 4; i++) o.lit.push(b('box', m('#000000', SONGS[i][4]), 3.15 + i * 0.3, 1.25, 1.69, 0.2, 0.16, 0.03));
    o.arch = b('torus', m('#000000', '#ffd23f'), 3.6, 2, 1.66, 1.5, 0.5, 1.5, [90, 0, 0]);
    b('torus', m('#000000', '#ffd23f'), 3.6, 0.14, 2.9, 1.6, 0.25, 1.6);
    // shake bar on the counter
    b('box', m('#c9d0d6'), -3.4, 1.75, -5.3, 0.5, 1, 0.5); b('box', m('#000000', c), -3.4, 2.3, -5.3, 0.7, 0.14, 0.7); b('cylinder', m('#c9d0d6'), -3.4, 1.7, -4.95, 0.05, 0.6, 0.05);
    b('cylinder', m('#dfe9f0'), -3.4, 1.45, -4.95, 0.3, 0.44, 0.3); o.fillM = m('#ff8fb8'); o.fill = b('cylinder', o.fillM, -3.4, 1.7, -4.95, 0.24, 0.02, 0.24); b('sphere', m('#c8322c'), -3.4, 1.78, -4.95, 0.12, 0.12, 0.12);
    b('torus', m('#000000', c), -3.2, 0.14, -1.4, 1.6, 0.25, 1.6);
  }
  app.on('update', function (dt) {
    if (!v) { v = window.__v; world = app.root.findByName('VilleWorld'); if (!v || !world) { v = null; return; } }
    var P = v.P, r = P.room, lab = '', act = null, here = r && COL[r.n], nj = false, ns = false; tm += dt;
    if (here) {
      build(r); if (room !== r.n) { stop(); close(); room = r.n; col = COL[room]; pan.style.borderColor = col; btn.style.background = col; }
      var x = P.x - r.x, z = P.z - r.z, o = built[room]; nj = Math.hypot(x - 3.6, z - 2.9) < 1.8; ns = Math.hypot(x + 3.2, z + 1.4) < 1.8;
      o.lit.forEach(function (e, i) { var s = i === song ? 1.6 + Math.sin(tm * 10) * 0.5 : 1; e.setLocalScale(0.2, 0.16 * s, 0.03); });
      o.arch.setLocalScale(1.5, 0.5, song >= 0 ? 1.5 + Math.sin(tm * 8) * 0.05 : 1.5);
      var p = sk ? Math.min(1, sk.n / NEED) : 0; o.fill.setLocalScale(0.24, 0.02 + p * 0.4, 0.24); o.fill.setLocalPosition(-3.4, 1.25 + (0.02 + p * 0.4) / 2, -4.95);
    } else if (room) { stop(); close(); room = ''; }
    if (open === 'j' && !nj) close(); if (open === 'm' && !ns) close();
    if (!open) { if (nj) { lab = 'Play the jukebox'; act = juke; } else if (ns) { lab = 'Make a milkshake'; act = shake; } }
    if (sk && sk.go && !sk.end) { sk.t -= dt; if (sk.t <= 0) { sk.t = 0; finish(false); } else { var te = document.getElementById('vdiT'); if (te) te.textContent = sk.t.toFixed(1); } }
    if (lab !== btn.lab) { btn.lab = lab; btn.textContent = lab; btn.style.display = lab ? 'block' : 'none'; } btn.act = act;
  });
})();
