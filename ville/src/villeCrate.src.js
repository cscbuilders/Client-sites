(function () {
  // Pop-Up Market: the Lucky Crate. Open it once a day for one of twelve made-up stickers, and keep them in a sticker book.
  // Stickers are free and in-game only. Nothing here is for sale.
  if (window.__vlc) return; window.__vlc = 1;
  var app = pc.app || pc.AppBase.getApplication(), v, world, G, o = null, tm = 0, ac = null, open = 0, pop = 0;
  var ROOM = 'Pop-Up Market', SX = -6.6, SZ = -7.2, RX = -6.6, RZ = -4.6, OR = '#ff8a3d', YE = '#ffd23f', DK = '#3a2a1c';
  // Twelve made-up stickers: name, icon, colour.
  var T = [['Starlight Guitar', '&#127928;', '#ff4fa3'], ['Golden Mic', '&#127908;', '#ffd23f'], ['Rocket Boot', '&#128098;', '#ff8a3d'], ['Sleepy Moon', '&#127769;', '#b98cff'],
    ['Neon Cactus', '&#127797;', '#7dff8a'], ['Thunder Drum', '&#129345;', '#ff6b6b'], ['Lucky Clover', '&#127808;', '#4be08a'], ['Comet Fiddle', '&#127931;', '#39c6ff'],
    ['Sparkle Star', '&#127775;', '#ffe36b'], ['Hover Bus', '&#128652;', '#5fd0ff'], ['Robot Roadie', '&#129302;', '#c9d0d6'], ['Rainbow Encore', '&#127752;', '#ff9ad1']];
  var S = { d: '', own: [], last: -1, n: 0, done: 0 };
  try { var j = JSON.parse(localStorage.getItem('ville33') || 'null'); if (j) for (var k in j) S[k] = j[k]; } catch (e) { }
  if (!S.own || !S.own.length) S.own = [];
  function save() { try { localStorage.setItem('ville33', JSON.stringify(S)); } catch (e) { } }
  function today() { var d = new Date(); return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); }
  function has(i) { return S.own.indexOf(i) >= 0; }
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
  var btn = el('position:absolute;pointer-events:auto;right:10px;bottom:148px;background:' + OR + ';color:#111;border-radius:12px;padding:9px 13px;font-weight:800;font-size:16px;display:none', '&#127873; Lucky crate', function () { card(); });
  btn.id = 'vlcBtn';
  var pan = el('position:absolute;pointer-events:auto;left:50%;bottom:20px;transform:translateX(-50%);width:min(94vw,380px);box-sizing:border-box;background:rgba(34,24,16,.96);color:#fff;border:1px solid ' + OR + ';border-radius:16px;padding:14px;display:none', '', function (e) {
    var t = e.target.closest ? e.target.closest('[data-a]') : e.target, a = t && t.dataset && t.dataset.a;
    if (a === 'x') close(); else if (a === 'go') crack(); else if (a === 'bk') card();
  });
  pan.id = 'vlcPan';
  var B = 'padding:10px;border-radius:10px;font-weight:800;text-align:center;';
  function close() { pan.style.display = 'none'; open = 0; }
  function head(t) { return '<div style="font-size:10px;font-weight:800;letter-spacing:1px;color:' + OR + '">POP-UP MARKET &middot; LUCKY CRATE</div><div style="font-size:19px;font-weight:900;margin:3px 0 8px">' + t + '</div>'; }
  // The sticker book: twelve slots, a question mark for each sticker not found yet.
  function book() {
    var h = '<div id="vlcBook" style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px">';
    for (var i = 0; i < 12; i++) {
      var k = has(i);
      h += '<div style="border-radius:10px;padding:6px 2px;text-align:center;min-height:52px;background:' + (k ? '#4a3524' : '#2a2018') + ';border:2px ' + (k ? 'solid ' + T[i][2] : 'dashed #5a4636') + '"><div style="font-size:22px;line-height:1.2;opacity:' + (k ? 1 : 0.45) + '">' + (k ? T[i][1] : '?') + '</div><div style="font-size:9px;font-weight:800;line-height:1.1;opacity:' + (k ? 1 : 0.5) + '">' + (k ? T[i][0] : 'Not yet') + '</div></div>';
    }
    return h + '</div>';
  }
  function card(msg) {
    var r = v.P.room; if (!r || r.n !== ROOM) return; open = 1;
    var can = S.d !== today(), n = S.own.length;
    pan.innerHTML = head('Sticker book: <span id="vlcN">' + n + ' of 12</span>') + (msg || '') + book() +
      '<div style="font-size:12px;opacity:.8;margin:8px 0">' + (can ? 'Today\'s crate is waiting. One free sticker a day.' : 'You opened today\'s crate. Come back tomorrow for another sticker.') + ' Stickers are free and stay in the game.</div>' +
      '<div style="display:flex;gap:8px">' + (can ? '<div data-a="go" id="vlcGo" style="' + B + 'flex:1;background:' + OR + ';color:#111">Open the crate</div>' : '') + '<div data-a="x" style="' + B + 'flex:1;background:#4a3524">Close</div></div>';
    pan.style.display = 'block';
  }
  function crack() {
    var d = today(); if (S.d === d) return card();
    // sticker ids not owned yet come first, so the book fills in twelve visits; after that the crate gives spares
    var left = [], i; for (i = 0; i < 12; i++) if (!has(i)) left.push(i);
    var isNew = left.length > 0, id = isNew ? left[Math.floor(Math.random() * left.length)] : Math.floor(Math.random() * 12), bonus = 0;
    S.d = d; S.last = id; S.n = (S.n || 0) + 1; if (isNew) S.own.push(id);
    if (S.own.length >= 12 && !S.done) { S.done = 1; bonus = 25; coins(bonus); }
    save(); pop = 1; paint(); if (o) { o.st.render.material = m('#000000', T[id][2]); }
    [523, 659, 784, 1047].forEach(function (f, q) { setTimeout(function () { beep(f, 0.3); }, q * 110); });
    card('<div id="vlcGot" style="display:flex;align-items:center;gap:10px;background:#4a3524;border:2px solid ' + T[id][2] + ';border-radius:12px;padding:8px 10px;margin-bottom:8px"><span style="font-size:34px">' + T[id][1] + '</span><span style="font-size:14px;line-height:1.35"><b>' + T[id][0] + '</b><br>' + (isNew ? 'A new sticker for your book!' : 'A spare. Your book is already full!') +
      (bonus ? '<br><b style="color:' + YE + '">Book complete! +' + bonus + ' coins.</b> <span style="opacity:.7;font-size:11px">Coins are in-game only.</span>' : '') + '</span></div>');
  }
  // The wall board: one canvas, a coloured dot for each sticker found, a grey ring for the rest.
  var cv = null, tex = null;
  function paint() {
    if (!cv) return; var g = cv.getContext('2d'); g.fillStyle = '#2a1d12'; g.fillRect(0, 0, 256, 192); g.strokeStyle = OR; g.lineWidth = 5; g.strokeRect(4, 4, 248, 184);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.font = '900 24px Arial'; g.fillText('LUCKY CRATE', 128, 26);
    g.fillStyle = YE; g.font = '800 14px Arial'; g.fillText('STICKERS  ' + S.own.length + ' / 12', 128, 50);
    for (var i = 0; i < 12; i++) {
      var x = 44 + (i % 4) * 56, y = 82 + Math.floor(i / 4) * 40; g.beginPath(); g.arc(x, y, 15, 0, 7);
      if (has(i)) { g.fillStyle = T[i][2]; g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 5, y - 5, 4, 0, 7); g.fill(); } else { g.strokeStyle = '#6a543f'; g.lineWidth = 3; g.stroke(); }
    }
    if (tex) tex.upload();
  }
  function build(r) {
    if (o) return; G = new pc.Entity(); world.addChild(G); G.setLocalPosition(r.x, 0, r.z);
    var wd = m('#a3764a'), dk = m(DK), gl = m('#000000', YE);
    cv = document.createElement('canvas'); cv.width = 256; cv.height = 192; paint();
    tex = new pc.Texture(app.graphicsDevice, { mipmaps: true }); tex.setSource(cv);
    var q = new pc.StandardMaterial(); q.diffuse = C('#000000'); q.emissive = C('#ffffff'); q.emissiveMap = tex; q.emissiveIntensity = 1.5; q.update();
    b('box', q, SX, 2.5, SZ - 1.48, 2.8, 2.1, 0.06);
    // the crate: a wooden box with dark bands, a hinged lid and a glowing sticker that pops out
    b('box', wd, SX, 0.6, SZ, 1.7, 1.2, 1.2); [-0.6, 0.6].forEach(function (x) { b('box', dk, SX + x, 0.6, SZ, 0.14, 1.24, 1.24); });
    b('box', gl, SX, 0.75, SZ + 0.62, 0.3, 0.3, 0.04);
    var hinge = new pc.Entity(); G.addChild(hinge); hinge.setLocalPosition(SX, 1.2, SZ - 0.6);
    b('box', wd, 0, 0.07, 0.6, 1.76, 0.14, 1.26, hinge); b('box', dk, 0, 0.08, 0.6, 0.14, 0.16, 1.3, hinge);
    var st = b('box', m('#000000', S.last >= 0 ? T[S.last][2] : YE), SX, 1.0, SZ, 0.55, 0.55, 0.06);
    // two small sticker rolls beside it
    b('cylinder', m('#ff4fa3'), SX + 1.35, 0.2, SZ + 0.2, 0.5, 0.4, 0.5); b('cylinder', m('#39c6ff'), SX + 1.5, 0.55, SZ + 0.15, 0.4, 0.3, 0.4);
    b('torus', m('#000000', OR), RX, 0.14, RZ, 1.7, 0.25, 1.7);
    o = { h: hinge, st: st, a: 0 };
  }
  app.on('update', function (dt) {
    if (!v) { v = window.__v; world = app.root.findByName('VilleWorld'); if (!v || !world) { v = null; return; } }
    var P = v.P, r = P.room, near = false; tm += dt;
    if (r && r.n === ROOM) {
      build(r); near = Math.hypot(P.x - r.x - RX, P.z - r.z - RZ) < 1.8;
      if (open && !near) { close(); pop = 0; }
      // the lid swings open and the sticker floats up while a fresh sticker is on show
      var want = pop && open ? 1 : 0; o.a += (want - o.a) * Math.min(1, dt * 5);
      o.h.setLocalEulerAngles(-70 * o.a, 0, 0); o.st.enabled = o.a > 0.05;
      if (o.st.enabled) { o.st.setLocalPosition(SX, 1.0 + o.a * 0.9 + Math.sin(tm * 2.4) * 0.05, SZ); o.st.setLocalEulerAngles(0, tm * 70, 0); }
    } else if (open) { close(); pop = 0; }
    var on = near && !open; if (on !== btn.on) { btn.on = on; btn.style.display = on ? 'block' : 'none'; }
  });
})();
