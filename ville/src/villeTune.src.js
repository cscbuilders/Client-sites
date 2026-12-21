(function () {
  // Six String Supply: Tune Up. Six strings, one at a time. Stop the swinging needle in the green to tune each one. A strum plays when all six are in tune.
  if (window.__vtu) return; window.__vtu = 1;
  var app = pc.app || pc.AppBase.getApplication(), v, world, G, o = null, tm = 0, ac = null, gm = null;
  var ROOM = 'Six String Supply', GX = -6.6, GZ = -2.9, DX = -4.9, RX = -6.6, RZ = -0.6, OR = '#ff8a3d', GR = '#7dff8a', RD = '#ff6b6b', YE = '#ffd23f';
  var NM = ['E', 'A', 'D', 'G', 'B', 'E'], FQ = [82.41, 110, 146.83, 196, 246.94, 329.63], SP = [2.1, 2.4, 2.8, 3.2, 3.6, 4], ZW = [0.26, 0.25, 0.23, 0.22, 0.2, 0.19];
  var S = { d: '', paid: 0, best: 0, n: 0 };
  try { var j = JSON.parse(localStorage.getItem('ville27') || 'null'); if (j) for (var k in j) S[k] = j[k]; } catch (e) { }
  function save() { try { localStorage.setItem('ville27', JSON.stringify(S)); } catch (e) { } }
  function day() { var d = new Date(), s = d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); if (S.d !== s) { S.d = s; S.paid = 0; save(); } }
  function coins(n) { if (window.__vc) window.__vc.add(n); }
  function C(h) { return new pc.Color().fromString(h); }
  function m(c, e) { var q = new pc.StandardMaterial(); q.diffuse = C(c); q.emissive = C(e || c); q.emissiveIntensity = e ? 2.4 : 0.25; q.useMetalness = true; q.gloss = 0.6; q.update(); return q; }
  function b(t, mt, x, y, z, sx, sy, sz, p) { var e = new pc.Entity(); e.addComponent('render', { type: t, material: mt, castShadows: false }); e.setLocalPosition(x, y, z); e.setLocalScale(sx, sy, sz); (p || G).addChild(e); return e; }
  // A plucked string: two oscillators an octave apart with a quick fade.
  function pluck(f, at, g) {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.resume) ac.resume();
      var t = ac.currentTime + (at || 0), a = ac.createGain(); a.gain.setValueAtTime(g || 0.2, t); a.gain.exponentialRampToValueAtTime(0.001, t + 1.3); a.connect(ac.destination);
      [1, 2].forEach(function (h) { var q = ac.createOscillator(), w = ac.createGain(); q.type = h < 2 ? 'triangle' : 'sawtooth'; q.frequency.value = f * h; w.gain.value = h < 2 ? 1 : 0.18; q.connect(w); w.connect(a); q.start(t); q.stop(t + 1.3); });
    } catch (e) { }
  }
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:9;user-select:none;-webkit-user-select:none;touch-action:none'; document.body.appendChild(ui);
  function el(css, html, fn) { var d = document.createElement('div'); d.style.cssText = css; d.innerHTML = html || ''; if (fn) d.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); fn(e); }); ui.appendChild(d); return d; }
  var btn = el('position:absolute;pointer-events:auto;right:10px;bottom:148px;background:' + OR + ';color:#111;border-radius:12px;padding:9px 13px;font-weight:800;font-size:16px;display:none', '&#127928; Tune the guitar', function () { start(); });
  btn.id = 'vtuBtn';
  var pan = el('position:absolute;pointer-events:auto;left:50%;bottom:20px;transform:translateX(-50%);width:min(94vw,380px);box-sizing:border-box;background:rgba(30,18,10,.96);color:#fff;border:1px solid ' + OR + ';border-radius:16px;padding:14px;display:none', '', function (e) {
    var t = e.target.closest ? e.target.closest('[data-a]') : e.target, a = t && t.dataset && t.dataset.a;
    if (a === 'x') close(); else if (a === 'go') start(); else if (a === 's') stop();
  });
  pan.id = 'vtuPan';
  var B = 'padding:10px;border-radius:10px;font-weight:800;text-align:center;', ndl = null;
  function close() { pan.style.display = 'none'; gm = null; ndl = null; paint(); }
  function head(t) { return '<div style="font-size:10px;font-weight:800;letter-spacing:1px;color:' + OR + '">SIX STRING SUPPLY &middot; TUNE UP</div><div style="font-size:19px;font-weight:900;margin:3px 0 8px">' + t + '</div>'; }
  function chips() {
    var h = '<div style="display:flex;gap:6px;margin-bottom:10px">';
    NM.forEach(function (n, i) { var dn = gm.i > i, cu = gm.i === i; h += '<div style="flex:1;text-align:center;padding:6px 0;border-radius:8px;font-weight:900;font-size:15px;background:' + (dn ? GR : '#3a2616') + ';color:' + (dn ? '#111' : '#fff') + ';border:2px solid ' + (cu ? YE : 'transparent') + '">' + n + (dn ? ' &#10003;' : '') + '</div>'; });
    return h + '</div>';
  }
  // Wall strings: green when tuned, yellow for the one being tuned, red for the rest.
  function paint() { if (!o) return; for (var i = 0; i < 6; i++) o.s[i].render.material = !gm ? o.mw : gm.i > i ? o.mg : gm.i === i ? o.my : o.mr; }
  function start() {
    var r = v.P.room; if (!r || r.n !== ROOM) return; day();
    gm = { i: 0, taps: 0, ph: 'go', p: Math.random() * 6.28, pos: 0, t: 0 }; pan.style.display = 'block'; draw(); pluck(110, 0, 0.12);
  }
  function draw(msg) {
    var z = ZW[gm.i] * 50;
    pan.innerHTML = head('String ' + (gm.i + 1) + ' of 6: ' + NM[gm.i]) + chips() +
      '<div style="position:relative;height:38px;border-radius:10px;background:#3a2616;overflow:hidden"><div style="position:absolute;top:0;bottom:0;left:' + (50 - z) + '%;width:' + (2 * z) + '%;background:' + GR + ';opacity:.85"></div><div style="position:absolute;left:8px;top:11px;font-size:12px;opacity:.7">low</div><div style="position:absolute;right:8px;top:11px;font-size:12px;opacity:.7">high</div><div id="vtuN" style="position:absolute;top:0;bottom:0;width:6px;margin-left:-3px;left:50%;background:#fff;border-radius:3px;box-shadow:0 0 6px #000"></div></div>' +
      '<div id="vtuM" style="font-size:13px;min-height:18px;margin:8px 0">' + (msg || 'Tap when the needle is in the green.') + '</div>' +
      '<div style="display:flex;gap:8px"><div data-a="s" id="vtuS" style="' + B + 'flex:2;background:' + OR + ';color:#111;font-size:18px;padding:14px 6px">Stop the needle</div><div data-a="x" style="' + B + 'flex:1;background:#3a2616;font-size:13px;padding:14px 6px">Leave</div></div>';
    ndl = document.getElementById('vtuN'); paint();
  }
  function stop() {
    if (!gm || gm.ph !== 'go') return; gm.taps++; var p = gm.pos, ok = Math.abs(p) <= ZW[gm.i], ms = document.getElementById('vtuM'); o.vb = 0.5; o.vi = gm.i;
    if (ok) { pluck(FQ[gm.i]); gm.ph = 'ok'; gm.t = 0.8; if (ms) ms.innerHTML = '<b style="color:' + GR + '">In tune! That is a nice ' + NM[gm.i] + '.</b>'; if (ndl) ndl.style.background = GR; }
    else { pluck(FQ[gm.i] * Math.pow(2, p * 0.09), 0, 0.16); gm.ph = 'miss'; gm.t = 0.7; if (ms) ms.innerHTML = '<b style="color:' + RD + '">' + (p < 0 ? 'Too low.' : 'Too high.') + ' Try again.</b>'; if (ndl) ndl.style.background = RD; }
  }
  function end() {
    day(); var n = gm.taps, pay = n <= 6 ? 15 : n <= 9 ? 10 : 6, first = !S.paid; if (first) { S.paid = 1; coins(pay); } if (!S.best || n < S.best) S.best = n; S.n++; save(); gm.ph = 'res'; gm.i = 6; ndl = null; paint();
    FQ.forEach(function (f, i) { pluck(f, i * 0.07, 0.13); }); o.vb = 1.2; o.vi = -1;
    pan.innerHTML = head(n <= 6 ? 'Perfect tuning!' : 'All six in tune!') + chips() + '<div id="vtuR" style="font-size:14px;line-height:1.5">You tuned up in ' + n + ' taps. ' + (first ? '+' + pay + ' coins' + (n <= 6 ? ' (the most you can get: six taps for six strings).' : '.') : 'Coins for tuning come once a day.') + ' Fewest taps so far: ' + S.best + '.<br><span style="opacity:.7;font-size:12px">Coins are in-game only.</span></div><div style="display:flex;gap:8px;margin-top:10px"><div data-a="go" style="' + B + 'flex:1;background:' + OR + ';color:#111">Tune again</div><div data-a="x" style="' + B + 'flex:1;background:#3a2616">Done</div></div>';
  }
  function sign() {
    var c = document.createElement('canvas'); c.width = 256; c.height = 192; var g = c.getContext('2d'); g.fillStyle = '#1a120a'; g.fillRect(0, 0, 256, 192); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#fff'; g.font = '900 34px Arial'; g.fillText('TUNE UP', 128, 26);
    g.lineWidth = 16; g.strokeStyle = '#5a3a22'; g.beginPath(); g.arc(128, 170, 104, Math.PI * 1.2, Math.PI * 1.8); g.stroke();
    g.strokeStyle = GR; g.beginPath(); g.arc(128, 170, 104, Math.PI * 1.44, Math.PI * 1.56); g.stroke();
    g.fillStyle = OR; g.font = '700 15px Arial'; g.fillText('low', 34, 150); g.fillText('high', 222, 150);
    var t = new pc.Texture(app.graphicsDevice, { mipmaps: true }); t.setSource(c); var q = new pc.StandardMaterial(); q.diffuse = C('#000000'); q.emissive = C('#ffffff'); q.emissiveMap = t; q.emissiveIntensity = 1.6; q.update(); return q;
  }
  function build(r) {
    if (o) return; G = new pc.Entity(); world.addChild(G); G.setLocalPosition(r.x, 0, r.z);
    o = { s: [], vb: 0, vi: -1, mw: m('#e9e9e9'), mg: m('#000000', GR), my: m('#000000', YE), mr: m('#000000', RD) };
    var wd = m('#6b4426'), dk = m('#1a1c24'), bd = m('#c8632a');
    // a big guitar on a stand
    b('box', dk, GX, 0.12, GZ, 1.5, 0.12, 0.7); b('box', dk, GX, 0.9, GZ - 0.22, 0.1, 1.7, 0.1);
    b('box', bd, GX, 1.05, GZ, 1.25, 1.5, 0.24); b('cylinder', bd, GX, 0.95, GZ, 1.5, 0.24, 1.5, null).setLocalEulerAngles(90, 0, 0);
    b('cylinder', dk, GX, 1.25, GZ + 0.13, 0.42, 0.02, 0.42).setLocalEulerAngles(90, 0, 0); b('box', dk, GX, 0.6, GZ + 0.14, 0.5, 0.1, 0.04);
    b('box', wd, GX, 2.65, GZ + 0.04, 0.26, 1.9, 0.1); b('box', dk, GX, 3.82, GZ + 0.04, 0.36, 0.5, 0.1);
    for (var i = 0; i < 6; i++) { o.s.push(b('box', o.mw, GX - 0.1 + i * 0.04, 2.15, GZ + 0.16, 0.022, 3.1, 0.022)); b('sphere', m('#c9d0d6'), GX + (i < 3 ? -0.24 : 0.24), 3.68 + (i % 3) * 0.14, GZ + 0.04, 0.1, 0.1, 0.1); }
    // the tuner dial beside it
    b('cylinder', dk, DX, 0.9, GZ, 0.08, 1.8, 0.08); b('box', dk, DX, 0.06, GZ, 0.7, 0.12, 0.7);
    b('box', dk, DX, 2.35, GZ, 1.8, 1.4, 0.12); b('box', sign(), DX, 2.35, GZ + 0.07, 1.7, 1.28, 0.02);
    o.pv = new pc.Entity(); G.addChild(o.pv); o.pv.setLocalPosition(DX, 1.86, GZ + 0.1); b('box', m('#000000', '#ffffff'), 0, 0.36, 0, 0.05, 0.72, 0.02, o.pv); b('sphere', m('#000000', OR), DX, 1.86, GZ + 0.1, 0.14, 0.14, 0.06);
    b('torus', m('#000000', OR), RX, 0.14, RZ, 1.7, 0.25, 1.7);
  }
  app.on('update', function (dt) {
    if (!v) { v = window.__v; world = app.root.findByName('VilleWorld'); if (!v || !world) { v = null; return; } }
    var P = v.P, r = P.room, near = false, pos; tm += dt;
    if (r && r.n === ROOM) {
      build(r); near = Math.hypot(P.x - r.x - RX, P.z - r.z - RZ) < 1.8;
      if (gm && !near) close();
      if (gm) {
        if (gm.ph === 'go') { gm.p += Math.min(dt, 0.05) * SP[gm.i]; gm.pos = Math.sin(gm.p); if (ndl) ndl.style.left = (50 + gm.pos * 48) + '%'; }
        else if (gm.ph !== 'res' && (gm.t -= dt) <= 0) {
          if (gm.ph === 'ok') { gm.i++; if (gm.i >= 6) end(); else { gm.ph = 'go'; gm.p = Math.random() * 6.28; draw(); } }
          else { gm.ph = 'go'; if (ndl) ndl.style.background = '#fff'; var ms = document.getElementById('vtuM'); if (ms) ms.innerHTML = 'Tap when the needle is in the green.'; }
        }
      }
      pos = gm && gm.ph !== 'res' ? gm.pos : Math.sin(tm * 1.2) * 0.5; o.pv.setLocalEulerAngles(0, 0, -pos * 52);
      if (o.vb > 0) { o.vb -= dt; for (var i = 0; i < 6; i++) o.s[i].setLocalScale((o.vi < 0 || o.vi === i) && o.vb > 0 ? 0.022 + Math.abs(Math.sin(tm * 60 + i)) * 0.03 : 0.022, 3.1, 0.022); }
    } else if (gm) close();
    var on = near && !gm; if (on !== btn.on) { btn.on = on; btn.style.display = on ? 'block' : 'none'; }
  });
})();
