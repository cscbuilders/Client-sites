(function () {
  // Band Aid Clinic: Pack the Gig Bag. A list of six things shows for a few seconds, then a tray of ten. Tap only the six that were on the list.
  if (window.__vgb) return; window.__vgb = 1;
  var app = pc.app || pc.AppBase.getApplication(), v, world, G, o = null, tm = 0, ac = null, gm = null;
  var ROOM = 'Band Aid Clinic', SX = -6, SZ = -7.4, RX = -6, RZ = -4.8, LOOK = 6000, GR = '#7dff8a', YE = '#ffd23f', RD = '#ff6b6b', DK = '#16302a';
  var PAL = ['#ff4fa3', '#39c6ff', '#ffd23f', '#7dff8a', '#ff8a3d', '#b98cff'];
  // Plain gig gear, nothing branded. Ten of these are dealt each game: six go on the list, four are extras.
  var T = [['Guitar', '&#127928;'], ['Microphone', '&#127908;'], ['Drum', '&#129345;'], ['Headphones', '&#127911;'], ['Set list', '&#128203;'], ['Power cable', '&#128268;'], ['Keyboard', '&#127929;'], ['Trumpet', '&#127930;'], ['Fiddle', '&#127931;'], ['Flashlight', '&#128294;'], ['Batteries', '&#128267;'], ['Water bottle', '&#128167;'], ['Stage hat', '&#129312;'], ['Tool kit', '&#129520;']];
  var S = { d: '', paid: 0, best: -1, n: 0 };
  try { var j = JSON.parse(localStorage.getItem('ville32') || 'null'); if (j) for (var k in j) S[k] = j[k]; } catch (e) { }
  function save() { try { localStorage.setItem('ville32', JSON.stringify(S)); } catch (e) { } }
  function day() { var d = new Date(), s = d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); if (S.d !== s) { S.d = s; S.paid = 0; save(); } }
  function coins(n) { if (window.__vc) window.__vc.add(n); }
  function C(h) { return new pc.Color().fromString(h); }
  function m(c, e) { var q = new pc.StandardMaterial(); q.diffuse = C(c); q.emissive = C(e || c); q.emissiveIntensity = e ? 2.4 : 0.3; q.useMetalness = true; q.gloss = 0.5; q.update(); return q; }
  function b(t, mt, x, y, z, sx, sy, sz, p) { var e = new pc.Entity(); e.addComponent('render', { type: t, material: mt, castShadows: false }); e.setLocalPosition(x, y, z); e.setLocalScale(sx, sy, sz); (p || G).addChild(e); return e; }
  function beep(f, len, type, g) {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.resume) ac.resume();
      var t = ac.currentTime, a = ac.createGain(), q = ac.createOscillator(); a.gain.setValueAtTime(g || 0.14, t); a.gain.exponentialRampToValueAtTime(0.001, t + len); a.connect(ac.destination);
      q.type = type || 'triangle'; q.frequency.value = f; q.connect(a); q.start(t); q.stop(t + len);
    } catch (e) { }
  }
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:9;user-select:none;-webkit-user-select:none;touch-action:none'; document.body.appendChild(ui);
  function el(css, html, fn) { var d = document.createElement('div'); d.style.cssText = css; d.innerHTML = html || ''; if (fn) d.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); fn(e); }); ui.appendChild(d); return d; }
  var btn = el('position:absolute;pointer-events:auto;right:10px;bottom:148px;background:' + GR + ';color:#111;border-radius:12px;padding:9px 13px;font-weight:800;font-size:16px;display:none', '&#127890; Pack the gig bag', function () { start(); });
  btn.id = 'vgbBtn';
  var pan = el('position:absolute;pointer-events:auto;left:50%;bottom:20px;transform:translateX(-50%);width:min(94vw,380px);box-sizing:border-box;background:rgba(18,34,32,.96);color:#fff;border:1px solid ' + GR + ';border-radius:16px;padding:14px;display:none', '', function (e) {
    var t = e.target.closest ? e.target.closest('[data-a]') : e.target, a = t && t.dataset && t.dataset.a;
    if (a === 'x') close(); else if (a === 'go') start(); else if (a === 'rdy') tray(); else if (a === 'r') tap(+t.dataset.i);
  });
  pan.id = 'vgbPan';
  var B = 'padding:10px;border-radius:10px;font-weight:800;text-align:center;';
  function close() { pan.style.display = 'none'; gm = null; bag(0); }
  function head(t) { return '<div style="font-size:10px;font-weight:800;letter-spacing:1px;color:' + GR + '">BAND AID CLINIC &middot; PACK THE GIG BAG</div><div style="font-size:19px;font-weight:900;margin:3px 0 8px">' + t + '</div>'; }
  // The 3D bag fills up: one glowing block for each thing packed.
  function bag(n) { if (o) for (var i = 0; i < 6; i++) o.s[i].enabled = i < n; }
  function mix(a) { for (var i = a.length - 1; i > 0; i--) { var q = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[q]; a[q] = t; } return a; }
  function cell(it, extra, css) { return '<div ' + extra + ' style="display:flex;align-items:center;gap:7px;padding:8px 7px;border-radius:10px;min-height:30px;' + css + '"><span style="font-size:20px">' + it[1] + '</span><span style="font-size:13px;font-weight:800;line-height:1.15">' + it[0] + '</span></div>'; }
  function start() {
    var r = v.P.room; if (!r || r.n !== ROOM) return; day();
    var ten = mix(T.slice()).slice(0, 10), i;
    // the first six dealt are the list; the tray shows all ten in a new order
    gm = { it: ten, ord: mix([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]), st: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], n: 0, miss: 0, ph: 'look', t0: Date.now() };
    var h = head('Remember these six') + '<div style="height:8px;border-radius:4px;background:#2c4a44;overflow:hidden;margin-bottom:8px"><div id="vgbT" style="height:100%;width:100%;background:' + YE + '"></div></div><div id="vgbL" style="display:grid;grid-template-columns:1fr 1fr;gap:6px">';
    for (i = 0; i < 6; i++) h += cell(ten[i], '', 'background:#2c4a44');
    pan.innerHTML = h + '</div><div style="font-size:13px;margin:8px 0">This is tonight\'s packing list. It hides in a moment, then you pick these six out of a tray of ten.</div><div style="display:flex;gap:8px"><div data-a="rdy" style="' + B + 'flex:1;background:' + GR + ';color:#111">I\'m ready</div><div data-a="x" style="' + B + 'flex:1;background:#2c4a44">Leave</div></div>';
    pan.style.display = 'block'; bag(0); beep(330, 0.2);
  }
  function tray(msg) {
    if (!gm) return; gm.ph = 'go';
    var h = head('Tap the six from the list') + '<div style="font-size:12px;margin-bottom:8px"><span id="vgbC">' + gm.n + ' of 6 packed</span> &middot; <span id="vgbX">' + gm.miss + ' wrong</span></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">';
    for (var q = 0; q < 10; q++) {
      var i = gm.ord[q], s = gm.st[i];
      h += cell(gm.it[i], 'data-a="r" data-i="' + i + '" id="vgbR' + i + '"', 'background:' + (s === 1 ? '#22402a' : s === 2 ? '#5a2030' : '#2c4a44') + ';border:2px solid ' + (s === 1 ? GR : s === 2 ? RD : 'transparent') + ';opacity:' + (s ? 0.7 : 1));
    }
    pan.innerHTML = h + '</div><div id="vgbM" style="font-size:13px;min-height:18px;margin:8px 0">' + (msg || 'Four of these were not on the list. Leave those out.') + '</div><div data-a="x" style="' + B + 'background:#2c4a44;font-size:13px">Leave</div>';
  }
  function tap(i) {
    if (!gm || gm.ph !== 'go' || gm.st[i]) return;
    if (i < 6) {
      gm.st[i] = 1; gm.n++; bag(gm.n); beep(392 * Math.pow(2, gm.n / 6), 0.18);
      if (gm.n >= 6) end(); else tray('<b style="color:' + GR + '">In the bag!</b>');
    } else { gm.st[i] = 2; gm.miss++; beep(140, 0.25, 'sawtooth', 0.1); tray('<b style="color:' + RD + '">That one was not on the list.</b>'); }
  }
  function end() {
    day(); gm.ph = 'res'; var ms = gm.miss, pay = ms === 0 ? 15 : ms < 3 ? 10 : 6, first = !S.paid;
    if (first) { S.paid = 1; coins(pay); } if (S.best < 0 || ms < S.best) S.best = ms; S.n++; save();
    [523, 659, 784, 1047].forEach(function (f, k) { setTimeout(function () { beep(f, 0.3); }, k * 110); });
    pan.innerHTML = head(ms ? 'Bag packed!' : 'Perfect pack!') + '<div id="vgbRes" style="font-size:14px;line-height:1.5">All six things are in the gig bag' + (ms ? ' with ' + ms + ' wrong pick' + (ms > 1 ? 's' : '') : ' and nothing extra') + '. ' + (first ? '+' + pay + ' coins.' : 'Coins for packing come once a day.') + ' Bags packed so far: ' + S.n + '.<br><span style="opacity:.7;font-size:12px">Coins are in-game only.</span></div>' +
      '<div style="display:flex;gap:8px;margin-top:10px"><div data-a="go" style="' + B + 'flex:1;background:' + GR + ';color:#111">Pack again</div><div data-a="x" style="' + B + 'flex:1;background:#2c4a44">Done</div></div>';
  }
  function sign() {
    var c = document.createElement('canvas'); c.width = 256; c.height = 96; var g = c.getContext('2d'); g.fillStyle = '#12221f'; g.fillRect(0, 0, 256, 96); g.strokeStyle = GR; g.lineWidth = 5; g.strokeRect(4, 4, 248, 88); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#fff'; g.font = '900 30px Arial'; g.fillText('PACK THE', 128, 32); g.fillStyle = GR; g.font = '900 34px Arial'; g.fillText('GIG BAG', 128, 66);
    var t = new pc.Texture(app.graphicsDevice, { mipmaps: true }); t.setSource(c); var q = new pc.StandardMaterial(); q.diffuse = C('#000000'); q.emissive = C('#ffffff'); q.emissiveMap = t; q.emissiveIntensity = 1.6; q.update(); return q;
  }
  function build(r) {
    if (o) return; G = new pc.Entity(); world.addChild(G); G.setLocalPosition(r.x, 0, r.z);
    o = { s: [] };
    var wd = m('#c9d0d6'), dk = m(DK), cv = m('#2f6f5e');
    // a packing table in the back left corner, under the heartbeat screen
    b('box', wd, SX, 0.86, SZ, 3.4, 0.1, 1.3); [-1.5, 1.5].forEach(function (x) { b('box', dk, SX + x, 0.42, SZ, 0.12, 0.84, 1.1); });
    b('box', sign(), SX, 2.36, SZ - 1.28, 2.4, 0.85, 0.06);
    // the open gig bag: a base, four low sides and a flipped-back lid
    b('box', cv, SX, 0.97, SZ, 1.9, 0.12, 0.9); b('box', cv, SX, 1.2, SZ - 0.45, 1.9, 0.5, 0.08); b('box', cv, SX, 1.2, SZ + 0.45, 1.9, 0.5, 0.08);
    b('box', cv, SX - 0.95, 1.2, SZ, 0.08, 0.5, 0.9); b('box', cv, SX + 0.95, 1.2, SZ, 0.08, 0.5, 0.9); b('box', cv, SX, 1.6, SZ - 0.56, 1.9, 0.45, 0.08).setLocalEulerAngles(-20, 0, 0);
    b('box', m('#000000', GR), SX, 1.2, SZ + 0.5, 0.5, 0.14, 0.03);
    for (var i = 0; i < 6; i++) { o.s.push(b(i % 2 ? 'box' : 'sphere', m('#000000', PAL[i]), SX - 0.7 + (i % 3) * 0.7, 1.22, SZ - 0.18 + (i > 2 ? 0.38 : 0), 0.3, 0.3, 0.3)); o.s[i].enabled = false; }
    // a small crate of loose gear beside the bag
    b('box', m('#8a5a3a'), SX + 1.25, 1.1, SZ + 0.1, 0.6, 0.4, 0.6); b('cylinder', m(PAL[4]), SX + 1.25, 1.45, SZ + 0.1, 0.12, 0.5, 0.12); b('sphere', m(PAL[1]), SX + 1.38, 1.38, SZ + 0.22, 0.22, 0.22, 0.22);
    b('torus', m('#000000', GR), RX, 0.14, RZ, 1.7, 0.25, 1.7);
  }
  app.on('update', function (dt) {
    if (!v) { v = window.__v; world = app.root.findByName('VilleWorld'); if (!v || !world) { v = null; return; } }
    var P = v.P, r = P.room, near = false, i; tm += dt;
    if (r && r.n === ROOM) {
      build(r); near = Math.hypot(P.x - r.x - RX, P.z - r.z - RZ) < 1.8;
      if (gm && !near) close();
      if (gm && gm.ph === 'look') {
        // real seconds, so a slow phone does not get a longer or shorter look
        var f = 1 - (Date.now() - gm.t0) / LOOK, bar = document.getElementById('vgbT');
        if (f <= 0) tray(); else if (bar) bar.style.width = (f * 100) + '%';
      }
      for (i = 0; i < 6; i++) if (o.s[i].enabled) o.s[i].setLocalEulerAngles(0, tm * 60 + i * 40, 0);
    } else if (gm) close();
    var on = near && !gm; if (on !== btn.on) { btn.on = on; btn.style.display = on ? 'block' : 'none'; }
  });
})();
