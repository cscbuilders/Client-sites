(function () {
  // Post Office fan-mail errand. Pick up three letters at the sorting table inside the Post Office, then walk each one
  // to one of three mailboxes on the Broadway sidewalk north of Main Street. A timer and coins once a day. State in ville30.
  if (window.__vml) return; window.__vml = 1;
  var app = pc.app || pc.AppBase.getApplication(), v, world, G, room = null, out = null, tm = 0, ac = null, gm = null, hold = 0, lt = 0;
  var TX = 7.2, TZ = -6.6, RX = 7.2, RZ = -4.2, T = 90, YE = '#ffd23f', GR = '#7dff8a', CY = '#39c6ff', BK = '#3d3550';
  // [x, z, colour, name]
  var MB = [[5.7, 22, '#ff4fa3', 'pink'], [-5.7, 50, '#39c6ff', 'blue'], [5.7, 79, '#ffd23f', 'yellow']];
  var S = { d: '', paid: 0, best: 0, n: 0 };
  try { var j = JSON.parse(localStorage.getItem('ville30') || 'null'); if (j) for (var k in j) S[k] = j[k]; } catch (e) { }
  function save() { try { localStorage.setItem('ville30', JSON.stringify(S)); } catch (e) { } }
  function day() { var d = new Date(), s = d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); if (S.d !== s) { S.d = s; S.paid = 0; save(); } }
  function coins(n) { if (window.__vc) window.__vc.add(n); }
  function C(h) { return new pc.Color().fromString(h); }
  function m(c, e) { var q = new pc.StandardMaterial(); q.diffuse = C(c); q.emissive = C(e || c); q.emissiveIntensity = e ? 2.4 : 0.3; q.useMetalness = true; q.gloss = 0.5; q.update(); return q; }
  function b(t, mt, x, y, z, sx, sy, sz, r) { var e = new pc.Entity(); e.addComponent('render', { type: t, material: mt, castShadows: false }); e.setLocalPosition(x, y, z); e.setLocalScale(sx, sy, sz); if (r) e.setLocalEulerAngles(r[0], r[1], r[2]); G.addChild(e); return e; }
  function beep(f, len, type, g) {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.resume) ac.resume();
      var t = ac.currentTime, a = ac.createGain(), q = ac.createOscillator(); a.gain.setValueAtTime(g || 0.14, t); a.gain.exponentialRampToValueAtTime(0.001, t + len); a.connect(ac.destination);
      q.type = type || 'triangle'; q.frequency.value = f; q.connect(a); q.start(t); q.stop(t + len);
    } catch (e) { }
  }
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:9;user-select:none;-webkit-user-select:none;touch-action:none'; document.body.appendChild(ui);
  function el(css, html, fn) { var d = document.createElement('div'); d.style.cssText = css; d.innerHTML = html || ''; if (fn) d.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); fn(e); }); ui.appendChild(d); return d; }
  var BT = 'position:absolute;pointer-events:auto;right:10px;border-radius:12px;padding:9px 13px;font-weight:800;font-size:16px;display:none;color:#111;';
  var btn = el(BT + 'bottom:148px;background:' + CY, '&#9993; Pick up fan mail', function () { start(); }); btn.id = 'vmlBtn';
  var drop = el(BT + 'bottom:364px;background:' + YE, '&#128236; Drop a letter', function () { if (drop.i >= 0) put(drop.i); }); drop.id = 'vmlDrop'; drop.i = -1;
  var hud = el('position:absolute;pointer-events:auto;left:50%;top:202px;transform:translateX(-50%);width:min(64vw,250px);box-sizing:border-box;background:rgba(30,24,44,.94);color:#fff;border:1px solid ' + CY + ';border-radius:12px;padding:8px 10px;font-size:12px;line-height:1.35;text-align:center;display:none', '', function (e) {
    if (e.target.dataset && e.target.dataset.a === 'x') { gm = null; hold = 0; hud.style.display = 'none'; look(); beep(200, 0.2, 'sine', 0.1); }
  });
  hud.id = 'vmlHud';
  function clock(t) { t = Math.max(0, Math.ceil(t)); return Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2); }
  function paint() {
    if (!gm) return;
    var h = '<b style="font-size:14px"><span style="color:' + CY + '">&#9993; FAN MAIL</span> ' + gm.n + ' of 3 &middot; <span id="vmlT">' + (gm.go ? (gm.t > 0 ? clock(gm.t) : 'late') : clock(T)) + '</span></b><br>';
    h += gm.go ? 'Mailboxes left on north Broadway: ' + MB.filter(function (q, i) { return gm.left[i]; }).map(function (q) { return '<b style="color:' + q[2] + '">' + q[3] + '</b>'; }).join(', ') : 'Step outside to start the timer.';
    hud.innerHTML = h + ' <span data-a="x" style="display:inline-block;margin-top:3px;padding:2px 8px;border-radius:8px;background:' + BK + ';font-weight:800">Stop</span>'; hud.style.display = 'block'; gm.s = Math.ceil(gm.t);
  }
  function say(s, sec) { hud.innerHTML = s; hud.style.display = 'block'; hold = sec; }
  // Mailboxes glow while a letter is still owed to them and turn green once it is in. The table shows the letters left to take.
  function look() {
    if (out) out.forEach(function (q, i) { var w = gm && gm.left[i]; q.ring.enabled = q.beam.enabled = !!w; q.flag.render.material = gm && !gm.left[i] ? MT.gr : q.fm; q.flag.setLocalEulerAngles(0, 0, w ? 0 : 90); q.flag.setLocalPosition(q.fx, w ? 1.62 : 1.38, q.fz); });
    if (room) room.forEach(function (e) { e.enabled = !gm; });
  }
  function start() {
    var r = v.P.room; if (!r || r.n !== 'Post Office' || gm) return; day();
    gm = { left: [1, 1, 1], n: 0, t: T, go: 0, s: 0 }; hold = 0; paint(); look(); beep(523, 0.15); setTimeout(function () { beep(659, 0.2); }, 120);
  }
  function put(i) {
    if (!gm || !gm.left[i]) return; gm.left[i] = 0; gm.n++; beep(523 * Math.pow(2, gm.n / 4), 0.25); look();
    if (gm.n < 3) return paint();
    day(); var t = Math.max(0, Math.floor(gm.t)), pay = t >= 40 ? 15 : t > 0 ? 10 : 6, first = !S.paid;
    if (first) { S.paid = 1; coins(pay); } if (t > S.best) S.best = t; S.n++; save(); gm = null; look();
    [523, 659, 784, 1047].forEach(function (f, q) { setTimeout(function () { beep(f, 0.3); }, 200 + q * 110); });
    say('<div style="font-size:10px;font-weight:800;letter-spacing:1px;color:' + GR + '">FAN MAIL RUN</div><b style="font-size:15px">' + (t >= 40 ? 'Special delivery!' : t > 0 ? 'All three delivered!' : 'Delivered, a little late.') + '</b><br><span id="vmlRes">' + (t > 0 ? t + ' seconds to spare. ' : '') + (first ? '+' + pay + ' coins.' : 'Coins for the mail run come once a day.') + (S.best ? ' Best: ' + S.best + ' seconds to spare.' : '') + '</span><br><span style="opacity:.7;font-size:11px">Coins are in-game only.</span>', 8);
  }
  function sign(a, c2) {
    var c = document.createElement('canvas'); c.width = 256; c.height = 96; var g = c.getContext('2d'); g.fillStyle = '#12203a'; g.fillRect(0, 0, 256, 96); g.strokeStyle = CY; g.lineWidth = 5; g.strokeRect(4, 4, 248, 88); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#fff'; g.font = '900 34px Arial'; g.fillText(a, 128, 32); g.fillStyle = YE; g.font = '900 20px Arial'; g.fillText(c2, 128, 68);
    var t = new pc.Texture(app.graphicsDevice, { mipmaps: true }); t.setSource(c); var q = new pc.StandardMaterial(); q.diffuse = C('#000000'); q.emissive = C('#ffffff'); q.emissiveMap = t; q.emissiveIntensity = 1.6; q.update(); return q;
  }
  var MT = null;
  function mats() { if (!MT) MT = { wd: m('#6b4426'), dk: m('#1a1c24'), wh: m('#f4efe4'), let: m('#000000', '#fff3c4'), gr: m('#000000', GR), ring: m('#000000', CY) }; }
  // Outdoors: three mailboxes on the Broadway sidewalk, each with a post, a rounded box, a flag and a ground ring.
  function town() {
    mats(); G = new pc.Entity(); world.addChild(G); out = [];
    MB.forEach(function (q) {
      var x = q[0], z = q[1], s = x > 0 ? -1 : 1, bm = m(q[2]), fm = m('#000000', q[2]), o = { fm: fm, fx: x + s * 0.1, fz: z + 0.36 };
      b('box', MT.dk, x, 0.55, z, 0.16, 1.1, 0.16); b('box', bm, x, 1.3, z, 0.95, 0.5, 0.62); b('cylinder', bm, x, 1.55, z, 0.62, 0.95, 0.62, [0, 0, 90]);
      b('box', MT.dk, x + s * 0.48, 1.42, z, 0.03, 0.08, 0.4);
      o.flag = b('box', fm, o.fx, 1.62, o.fz, 0.08, 0.42, 0.05);
      o.ring = b('torus', fm, x + s * 1.3, 0.14, z, 2.4, 0.25, 2.4);
      o.beam = b('cylinder', fm, x, 4.6, z, 0.1, 5, 0.1);
      out.push(o);
    });
    look();
  }
  // Indoors: a sorting table in the back right corner of the Post Office with a sign and three glowing letters.
  function build(r) {
    mats(); G = new pc.Entity(); world.addChild(G); G.setLocalPosition(r.x, 0, r.z); room = [];
    b('box', MT.wd, TX, 0.82, TZ, 2.6, 0.12, 1.3); [[-1.15, -0.5], [1.15, -0.5], [-1.15, 0.5], [1.15, 0.5]].forEach(function (p) { b('box', MT.dk, TX + p[0], 0.4, TZ + p[1], 0.12, 0.8, 0.12); });
    b('cylinder', MT.dk, TX - 1.1, 1.3, TZ - 0.6, 0.07, 2.6, 0.07); b('cylinder', MT.dk, TX + 1.1, 1.3, TZ - 0.6, 0.07, 2.6, 0.07); b('box', sign('FAN MAIL', 'three letters to deliver'), TX, 2.5, TZ - 0.6, 2.6, 0.95, 0.08);
    b('box', MT.wh, TX, 0.9, TZ - 0.1, 2.2, 0.04, 0.9);
    for (var i = 0; i < 3; i++) room.push(b('box', MT.let, TX - 0.7 + i * 0.7, 1.02, TZ, 0.5, 0.05, 0.34, [0, i * 14 - 14, 0]));
    b('torus', MT.ring, RX, 0.14, RZ, 1.7, 0.25, 1.7);
    look();
  }
  app.on('update', function (dt) {
    if (!v) { v = window.__v; world = app.root.findByName('VilleWorld'); if (!v || !world) { v = null; return; } }
    // real seconds, because the engine caps dt on slow phones and the clock should not run slow there
    var P = v.P, r = P.room, near = false, i, at = -1, nw = Date.now(); dt = Math.min((nw - (lt || nw)) / 1000, 1); lt = nw; tm += dt;
    if (!out) town();
    if (r && r.n === 'Post Office') { if (!room) build(r); near = !gm && Math.hypot(P.x - r.x - RX, P.z - r.z - RZ) < 1.8; }
    if (near !== btn.on) { btn.on = near; btn.style.display = near ? 'block' : 'none'; }
    if (gm) {
      if (!r && !gm.go) { gm.go = 1; paint(); }
      if (gm.go) { var was = gm.t; gm.t -= dt; if (Math.ceil(gm.t) !== gm.s) { if (was > 0 && gm.t <= 0) { beep(180, 0.3, 'sine', 0.1); paint(); } else { gm.s = Math.ceil(gm.t); var e = document.getElementById('vmlT'); if (e) e.textContent = gm.t > 0 ? clock(gm.t) : 'late'; } } }
      if (!r) for (i = 0; i < 3; i++) if (gm.left[i] && Math.hypot(P.x - MB[i][0], P.z - MB[i][1]) < 2.6) at = i;
      for (i = 0; i < 3; i++) if (gm.left[i]) { var k = 1 + Math.sin(tm * 5 + i) * 0.08; out[i].ring.setLocalScale(2.4 * k, 0.25, 2.4 * k); }
    } else if (hold > 0 && (hold -= dt) <= 0) hud.style.display = 'none';
    if (at !== drop.i) { drop.i = at; drop.style.display = at >= 0 ? 'block' : 'none'; if (at >= 0) drop.style.background = MB[at][2]; }
  });
})();
