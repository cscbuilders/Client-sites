(function () {
  // Hat Bar and Boots & Brims: Match the Pairs. Twelve face-down cards, six pairs of hats and boots drawn as simple shapes.
  if (window.__vpr) return; window.__vpr = 1;
  var app = pc.app || pc.AppBase.getApplication(), v, world, G, built = {}, o = null, tm = 0, ac = null, gm = null;
  var ROOMS = { 'Hat Bar': 1, 'Boots & Brims': 1 }, TX = 4.2, TZ = 0.6, RX = 4.2, RZ = 2.8, YE = '#ffd23f', GR = '#7dff8a', PU = '#b98cff', BK = '#3d3550';
  // Six pictures, all made of plain shapes. [name, colour, svg body]
  var K = [
    ['Cowboy hat', '#c9a06a', '<ellipse cx="20" cy="28" rx="18" ry="5"/><path d="M10 27Q11 9 16 12Q20 15 24 12Q29 9 30 27Z"/><rect x="10.5" y="22" width="19" height="3" fill="#5a2f1c"/>'],
    ['Top hat', '#b98cff', '<rect x="11" y="7" width="18" height="21"/><rect x="4" y="27" width="32" height="5" rx="2"/><rect x="11" y="21" width="18" height="4" fill="#ffd23f"/>'],
    ['Ball cap', '#39c6ff', '<path d="M7 27A12.500 13 0 0 1 32 27Z"/><rect x="24" y="24" width="14" height="4" rx="2"/><circle cx="19.5" cy="13" r="2" fill="#fff"/>'],
    ['Cowboy boot', '#c8322c', '<path d="M13 4H25V21Q37 23 37 31V33H13Z"/><rect x="13" y="33" width="7" height="4" fill="#5a2f1c"/><rect x="22" y="33" width="15" height="2" fill="#5a2f1c"/><path d="M13 4L19 9L25 4Z" fill="#fff"/>'],
    ['Rain boot', '#ffd23f', '<path d="M12 4H24V23H31Q37 23 37 30V34H12Z"/><rect x="12" y="4" width="12" height="4" fill="#ff8a3d"/><rect x="12" y="34" width="25" height="3" fill="#8a6a1c"/>'],
    ['Snow boot', '#ff4fa3', '<path d="M14 9H25V23Q36 24 36 34H14Z"/><rect x="11" y="4" width="17" height="7" rx="3.5" fill="#fff"/><rect x="14" y="34" width="22" height="3" fill="#fff"/><circle cx="23" cy="16" r="1.5" fill="#fff"/><circle cx="23" cy="21" r="1.5" fill="#fff"/>']
  ];
  var S = { d: '', paid: 0, best: 0, n: 0 };
  try { var j = JSON.parse(localStorage.getItem('ville29') || 'null'); if (j) for (var k in j) S[k] = j[k]; } catch (e) { }
  function save() { try { localStorage.setItem('ville29', JSON.stringify(S)); } catch (e) { } }
  function day() { var d = new Date(), s = d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); if (S.d !== s) { S.d = s; S.paid = 0; save(); } }
  function coins(n) { if (window.__vc) window.__vc.add(n); }
  function C(h) { return new pc.Color().fromString(h); }
  function m(c, e) { var q = new pc.StandardMaterial(); q.diffuse = C(c); q.emissive = C(e || c); q.emissiveIntensity = e ? 2.4 : 0.3; q.useMetalness = true; q.gloss = 0.5; q.update(); return q; }
  function b(t, mt, x, y, z, sx, sy, sz) { var e = new pc.Entity(); e.addComponent('render', { type: t, material: mt, castShadows: false }); e.setLocalPosition(x, y, z); e.setLocalScale(sx, sy, sz); G.addChild(e); return e; }
  function beep(f, len, type, g) {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.resume) ac.resume();
      var t = ac.currentTime, a = ac.createGain(), q = ac.createOscillator(); a.gain.setValueAtTime(g || 0.14, t); a.gain.exponentialRampToValueAtTime(0.001, t + len); a.connect(ac.destination);
      q.type = type || 'triangle'; q.frequency.value = f; q.connect(a); q.start(t); q.stop(t + len);
    } catch (e) { }
  }
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:9;user-select:none;-webkit-user-select:none;touch-action:none'; document.body.appendChild(ui);
  function el(css, html, fn) { var d = document.createElement('div'); d.style.cssText = css; d.innerHTML = html || ''; if (fn) d.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); fn(e); }); ui.appendChild(d); return d; }
  var btn = el('position:absolute;pointer-events:auto;right:10px;bottom:148px;background:' + YE + ';color:#111;border-radius:12px;padding:9px 13px;font-weight:800;font-size:16px;display:none', '&#127183; Match the pairs', function () { start(); });
  btn.id = 'vprBtn';
  var pan = el('position:absolute;pointer-events:auto;left:50%;bottom:20px;transform:translateX(-50%);width:min(94vw,380px);box-sizing:border-box;background:rgba(30,24,44,.96);color:#fff;border:1px solid ' + YE + ';border-radius:16px;padding:14px;display:none', '', function (e) {
    var t = e.target.closest ? e.target.closest('[data-a]') : e.target, a = t && t.dataset && t.dataset.a;
    if (a === 'x') close(); else if (a === 'go') start(); else if (a === 'c') tap(+t.dataset.i);
  });
  pan.id = 'vprPan';
  var B = 'padding:10px;border-radius:10px;font-weight:800;text-align:center;';
  function close() { pan.style.display = 'none'; gm = null; table(); }
  function head(t) { return '<div style="font-size:10px;font-weight:800;letter-spacing:1px;color:' + YE + '">' + (gm ? gm.rn : '').toUpperCase().replace('&', '&amp;') + ' &middot; MATCH THE PAIRS</div><div style="font-size:19px;font-weight:900;margin:3px 0 8px">' + t + '</div>'; }
  function pic(k, s) { return '<svg viewBox="0 0 40 40" width="' + s + '" height="' + s + '" fill="' + K[k][1] + '" style="display:block;margin:auto;pointer-events:none">' + K[k][2] + '</svg>'; }
  // The twelve 3D cards on the table follow the game: face down is dark, face up shows its colour, a found pair glows.
  function table() {
    if (!o) return;
    for (var i = 0; i < 12; i++) {
      var up = gm && (gm.up[i] || gm.dn[i]);
      o.c[i].render.material = !gm ? o.mb : gm.dn[i] ? o.mg[gm.k[i]] : up ? o.mk[gm.k[i]] : o.mb;
      o.c[i].setLocalPosition(o.c[i].px, up ? 1.0 : 0.95, o.c[i].pz);
    }
  }
  function start() {
    var r = v.P.room; if (!r || !ROOMS[r.n]) return; day();
    var d = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5], i, q, t;
    for (i = 11; i > 0; i--) { q = Math.floor(Math.random() * (i + 1)); t = d[i]; d[i] = d[q]; d[q] = t; }
    gm = { rn: r.n, k: d, up: [], dn: [], a: -1, b: -1, w: 0, n: 0, tr: 0, ph: 'go' };
    pan.style.display = 'block'; draw('Tap a card to turn it over.'); table(); beep(330, 0.2);
  }
  function card(i) {
    var dn = gm.dn[i], up = gm.up[i] || dn, c = document.getElementById('vprC' + i); if (!c) return;
    c.style.background = dn ? '#22402a' : up ? '#f4efe4' : BK; c.style.borderColor = dn ? GR : up ? YE : PU;
    c.innerHTML = up ? pic(gm.k[i], 40) : '<div style="font-size:22px;font-weight:900;color:' + PU + ';line-height:40px;pointer-events:none">?</div>';
    if (up) c.setAttribute('data-k', gm.k[i]); else c.removeAttribute('data-k');
  }
  function note(s) { var e = document.getElementById('vprM'); if (e) e.innerHTML = s; e = document.getElementById('vprN'); if (e) e.innerHTML = gm.n + ' of 6 pairs &middot; ' + gm.tr + ' tries'; }
  function draw(msg) {
    var h = head('Find the six matching pairs') + '<div id="vprN" style="font-size:12px;margin-bottom:8px"></div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:7px">';
    for (var i = 0; i < 12; i++) h += '<div data-a="c" data-i="' + i + '" id="vprC' + i + '" style="height:52px;padding:4px 0;box-sizing:border-box;border-radius:10px;border:2px solid ' + PU + ';text-align:center"></div>';
    pan.innerHTML = h + '</div><div id="vprM" style="font-size:13px;min-height:18px;margin:8px 0"></div><div data-a="x" style="' + B + 'background:' + BK + ';font-size:13px">Leave</div>';
    for (i = 0; i < 12; i++) card(i); note(msg);
  }
  function back() { if (gm.a >= 0) { gm.up[gm.a] = 0; card(gm.a); } if (gm.b >= 0) { gm.up[gm.b] = 0; card(gm.b); } gm.a = gm.b = -1; gm.w = 0; table(); }
  function tap(i) {
    if (!gm || gm.ph !== 'go' || gm.dn[i] || gm.up[i]) return;
    if (gm.w > 0) back();
    gm.up[i] = 1; card(i);
    if (gm.a < 0) { gm.a = i; beep(440, 0.12); note('Now find its twin.'); table(); return; }
    gm.b = i; gm.tr++;
    if (gm.k[gm.a] === gm.k[i]) {
      gm.dn[gm.a] = gm.dn[i] = 1; gm.up[gm.a] = gm.up[i] = 0; card(gm.a); card(i); gm.a = gm.b = -1; gm.n++; beep(523 * Math.pow(2, gm.n / 12), 0.2); table();
      if (gm.n >= 6) end(); else note('<b style="color:' + GR + '">A pair! ' + K[gm.k[i]][0] + 's.</b>');
    } else { gm.w = 1; beep(180, 0.2, 'sine', 0.1); table(); note('Not a pair. Remember where they are.'); }
  }
  function end() {
    day(); gm.ph = 'res'; var tr = gm.tr, pay = tr <= 9 ? 15 : tr <= 13 ? 10 : 6, first = !S.paid;
    if (first) { S.paid = 1; coins(pay); } if (!S.best || tr < S.best) S.best = tr; S.n++; save();
    [523, 659, 784, 1047].forEach(function (f, k) { setTimeout(function () { beep(f, 0.3); }, k * 110); });
    pan.innerHTML = head(tr <= 9 ? 'Sharp memory!' : 'All six pairs found!') + '<div id="vprRes" style="font-size:14px;line-height:1.5">You matched every hat and boot in ' + tr + ' tries. ' + (first ? '+' + pay + ' coins.' : 'Coins for matching come once a day.') + ' Fewest tries so far: ' + S.best + '.<br><span style="opacity:.7;font-size:12px">Coins are in-game only.</span></div>' +
      '<div style="display:flex;gap:8px;margin-top:10px"><div data-a="go" style="' + B + 'flex:1;background:' + YE + ';color:#111">Play again</div><div data-a="x" style="' + B + 'flex:1;background:' + BK + '">Done</div></div>';
  }
  function sign() {
    var c = document.createElement('canvas'); c.width = 256; c.height = 96; var g = c.getContext('2d'); g.fillStyle = '#1e182c'; g.fillRect(0, 0, 256, 96); g.strokeStyle = YE; g.lineWidth = 5; g.strokeRect(4, 4, 248, 88); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#fff'; g.font = '900 27px Arial'; g.fillText('MATCH THE PAIRS', 128, 32); g.fillStyle = YE; g.font = '900 22px Arial'; g.fillText('hats and boots', 128, 68);
    var t = new pc.Texture(app.graphicsDevice, { mipmaps: true }); t.setSource(c); var q = new pc.StandardMaterial(); q.diffuse = C('#000000'); q.emissive = C('#ffffff'); q.emissiveMap = t; q.emissiveIntensity = 1.6; q.update(); return q;
  }
  var MT = null;
  function build(r) {
    if (built[r.n]) { o = built[r.n]; return; }
    if (!MT) MT = { wd: m('#6b4426'), felt: m('#1f6b4a'), dk: m('#1a1c24'), back: m('#3a2a66'), sg: sign(), ring: m('#000000', YE), mk: K.map(function (q) { return m(q[1]); }), mg: K.map(function (q) { return m('#000000', q[1]); }) };
    G = new pc.Entity(); world.addChild(G); G.setLocalPosition(r.x, 0, r.z);
    o = built[r.n] = { c: [], mb: MT.back, mk: MT.mk, mg: MT.mg };
    // a felt-topped card table with a sign behind it
    b('box', MT.wd, TX, 0.82, TZ, 2.7, 0.12, 1.7); b('box', MT.felt, TX, 0.9, TZ, 2.5, 0.04, 1.5);
    [[-1.2, -0.7], [1.2, -0.7], [-1.2, 0.7], [1.2, 0.7]].forEach(function (p) { b('box', MT.dk, TX + p[0], 0.4, TZ + p[1], 0.12, 0.8, 0.12); });
    b('cylinder', MT.dk, TX - 1.1, 1.3, TZ - 1.1, 0.07, 2.6, 0.07); b('cylinder', MT.dk, TX + 1.1, 1.3, TZ - 1.1, 0.07, 2.6, 0.07); b('box', MT.sg, TX, 2.5, TZ - 1.1, 2.6, 0.95, 0.08);
    for (var i = 0; i < 12; i++) { var e = b('box', MT.back, 0, 0, 0, 0.42, 0.04, 0.34); e.px = TX - 0.84 + (i % 4) * 0.56; e.pz = TZ - 0.45 + Math.floor(i / 4) * 0.45; o.c.push(e); }
    b('torus', MT.ring, RX, 0.14, RZ, 1.7, 0.25, 1.7);
    table();
  }
  app.on('update', function (dt) {
    if (!v) { v = window.__v; world = app.root.findByName('VilleWorld'); if (!v || !world) { v = null; return; } }
    var P = v.P, r = P.room, near = false; tm += dt;
    if (r && ROOMS[r.n]) {
      build(r); near = Math.hypot(P.x - r.x - RX, P.z - r.z - RZ) < 1.8;
      if (gm && (!near || gm.rn !== r.n)) close();
      if (gm && gm.ph === 'go' && gm.w > 0 && (gm.w -= Math.min(dt, 0.1)) <= 0) back();
    } else if (gm) close();
    var on = near && !gm; if (on !== btn.on) { btn.on = on; btn.style.display = on ? 'block' : 'none'; }
  });
})();
