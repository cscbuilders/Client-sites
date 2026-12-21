(function () {
  // Vinyl Barn: Sort the Stack. Eight records with made-up titles; tap them in A to Z order before the timer runs out.
  if (window.__vvb) return; window.__vvb = 1;
  var app = pc.app || pc.AppBase.getApplication(), v, world, G, o = null, tm = 0, ac = null, gm = null;
  var ROOM = 'Vinyl Barn', SX = -7.2, SZ = -7.9, RX = -7.2, RZ = -4.6, TIME = 30, YE = '#ffd23f', GR = '#7dff8a', RD = '#ff6b6b', PK = '#ff4fa3';
  var PAL = ['#ff4fa3', '#39c6ff', '#ffd23f', '#7dff8a', '#ff8a3d', '#b98cff', '#c8322c', '#2f6fd8'];
  // Every title is made up for The Ville. One title per first letter, so A to Z is always clear.
  var T = ['Armadillo Moonwalk', 'Banjo on Mars', 'Cactus Lullaby', 'Dust Bunny Boogie', 'Electric Hayloft', 'Fiddle in Zero G', 'Glitter Tractor', 'Hologram Hoedown', 'Jellybean Jamboree', 'Kazoo Sunrise', 'Laser Lasso', 'Moon Pie Serenade', 'Neon Possum', 'Overalls in Orbit', 'Pickle Jar Polka', 'Rusty Rocket Reel', 'Spaceboot Shuffle', 'Turnip Truck Tango', 'Whistle Stop Wobble', 'Yodel Protocol', 'Zigzag Hayride'];
  var S = { d: '', paid: 0, best: 0, n: 0 };
  try { var j = JSON.parse(localStorage.getItem('ville28') || 'null'); if (j) for (var k in j) S[k] = j[k]; } catch (e) { }
  function save() { try { localStorage.setItem('ville28', JSON.stringify(S)); } catch (e) { } }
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
  var btn = el('position:absolute;pointer-events:auto;right:10px;bottom:148px;background:' + YE + ';color:#111;border-radius:12px;padding:9px 13px;font-weight:800;font-size:16px;display:none', '&#128191; Sort the records', function () { start(); });
  btn.id = 'vvbBtn';
  var pan = el('position:absolute;pointer-events:auto;left:50%;bottom:20px;transform:translateX(-50%);width:min(94vw,380px);box-sizing:border-box;background:rgba(30,24,44,.96);color:#fff;border:1px solid ' + YE + ';border-radius:16px;padding:14px;display:none', '', function (e) {
    var t = e.target.closest ? e.target.closest('[data-a]') : e.target, a = t && t.dataset && t.dataset.a;
    if (a === 'x') close(); else if (a === 'go') start(); else if (a === 'r') tap(+t.dataset.i);
  });
  pan.id = 'vvbPan';
  var B = 'padding:10px;border-radius:10px;font-weight:800;text-align:center;';
  function close() { pan.style.display = 'none'; gm = null; shelf(); }
  function head(t) { return '<div style="font-size:10px;font-weight:800;letter-spacing:1px;color:' + YE + '">VINYL BARN &middot; SORT THE STACK</div><div style="font-size:19px;font-weight:900;margin:3px 0 8px">' + t + '</div>'; }
  // Move the 3D sleeves: sorted ones drop to the lower shelf in A to Z order, the rest stay up top.
  function shelf() {
    if (!o) return;
    for (var i = 0; i < 8; i++) {
      var dn = gm && gm.dn[i], k = dn ? gm.rank[i] : i;
      o.s[i].setLocalPosition(SX - 1.4 + k * 0.4, dn ? 1.06 : 2.06, SZ + 0.25); o.s[i].setLocalEulerAngles(dn ? 0 : -12, 0, 0);
      o.s[i].render.material = dn ? o.mg : o.mc[i];
    }
  }
  function start() {
    var r = v.P.room; if (!r || r.n !== ROOM) return; day();
    var pool = T.slice(), pick = [], i, q;
    for (i = 0; i < 8; i++) pick.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    var sorted = pick.slice().sort();
    // shuffle until the grid is not already in order
    do { for (i = 7; i > 0; i--) { q = Math.floor(Math.random() * (i + 1)); var t = pick[i]; pick[i] = pick[q]; pick[q] = t; } } while (pick.join() === sorted.join());
    gm = { ti: pick, rank: pick.map(function (s) { return sorted.indexOf(s); }), dn: [0, 0, 0, 0, 0, 0, 0, 0], n: 0, t: TIME, miss: 0, ph: 'go', bad: -1, bt: 0 };
    pan.style.display = 'block'; draw(); shelf(); beep(330, 0.2);
  }
  function draw(msg) {
    var h = head('Tap the records from A to Z') + '<div style="height:8px;border-radius:4px;background:#3d3550;overflow:hidden;margin-bottom:6px"><div id="vvbT" style="height:100%;width:100%;background:' + GR + '"></div></div>' +
      '<div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:8px"><span id="vvbC">' + gm.n + ' of 8 sorted</span><span id="vvbS">' + Math.ceil(gm.t) + 's left</span></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">';
    for (var i = 0; i < 8; i++) {
      var dn = gm.dn[i], bad = gm.bad === i;
      h += '<div data-a="r" data-i="' + i + '" id="vvbR' + i + '" style="display:flex;align-items:center;gap:7px;padding:8px 7px;border-radius:10px;min-height:34px;background:' + (dn ? '#22402a' : bad ? '#5a2030' : '#3d3550') + ';border:2px solid ' + (dn ? GR : bad ? RD : 'transparent') + ';opacity:' + (dn ? 0.75 : 1) + '">' +
        '<div style="flex:none;width:26px;height:26px;border-radius:50%;background:radial-gradient(circle,' + PAL[i] + ' 0 28%,#111 30% 100%);text-align:center;line-height:26px;font-size:12px;font-weight:900;color:#111">' + (dn ? gm.rank[i] + 1 : '') + '</div>' +
        '<div style="font-size:13px;font-weight:800;line-height:1.15">' + gm.ti[i] + '</div></div>';
    }
    pan.innerHTML = h + '</div><div id="vvbM" style="font-size:13px;min-height:18px;margin:8px 0">' + (msg || 'Start with the title closest to A.') + '</div><div data-a="x" style="' + B + 'background:#3d3550;font-size:13px">Leave</div>';
  }
  function tap(i) {
    if (!gm || gm.ph !== 'go' || gm.dn[i]) return;
    if (gm.rank[i] === gm.n) {
      gm.dn[i] = 1; gm.n++; gm.bad = -1; beep(392 * Math.pow(2, gm.n / 12), 0.18); shelf();
      if (gm.n >= 8) end(true); else draw('<b style="color:' + GR + '">Yes! Next one.</b>');
    } else { gm.miss++; gm.t = Math.max(0, gm.t - 2); gm.bad = i; gm.bt = 0.6; beep(140, 0.25, 'sawtooth', 0.1); draw('<b style="color:' + RD + '">Not yet. That costs 2 seconds.</b>'); }
  }
  function end(win) {
    day(); gm.ph = 'res'; var used = Math.round((TIME - gm.t) * 10) / 10, left = gm.t, pay = left >= 15 ? 15 : left >= 7 ? 10 : 6, first = false, h;
    if (win) {
      first = !S.paid; if (first) { S.paid = 1; coins(pay); } if (!S.best || used < S.best) S.best = used; S.n++; save();
      [523, 659, 784, 1047].forEach(function (f, k) { setTimeout(function () { beep(f, 0.3); }, k * 110); });
      h = head(gm.miss ? 'Stack sorted!' : 'Perfect sort!') + '<div id="vvbRes" style="font-size:14px;line-height:1.5">All eight records are in A to Z order in ' + used + ' seconds' + (gm.miss ? ' with ' + gm.miss + ' wrong tap' + (gm.miss > 1 ? 's' : '') : '') + '. ' + (first ? '+' + pay + ' coins.' : 'Coins for sorting come once a day.') + ' Best time so far: ' + S.best + ' seconds.<br><span style="opacity:.7;font-size:12px">Coins are in-game only.</span></div>';
    } else {
      beep(196, 0.5, 'sawtooth', 0.1);
      h = head('Time is up!') + '<div id="vvbRes" style="font-size:14px;line-height:1.5">You sorted ' + gm.n + ' of 8 records. Have another go: say the first letters out loud, A, B, C...</div>';
    }
    pan.innerHTML = h + '<div style="display:flex;gap:8px;margin-top:10px"><div data-a="go" style="' + B + 'flex:1;background:' + YE + ';color:#111">' + (win ? 'Sort again' : 'Try again') + '</div><div data-a="x" style="' + B + 'flex:1;background:#3d3550">Done</div></div>';
  }
  function sign() {
    var c = document.createElement('canvas'); c.width = 256; c.height = 96; var g = c.getContext('2d'); g.fillStyle = '#1e182c'; g.fillRect(0, 0, 256, 96); g.strokeStyle = YE; g.lineWidth = 5; g.strokeRect(4, 4, 248, 88); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#fff'; g.font = '900 30px Arial'; g.fillText('SORT THE STACK', 128, 32); g.fillStyle = YE; g.font = '900 26px Arial'; g.fillText('A  to  Z', 128, 68);
    var t = new pc.Texture(app.graphicsDevice, { mipmaps: true }); t.setSource(c); var q = new pc.StandardMaterial(); q.diffuse = C('#000000'); q.emissive = C('#ffffff'); q.emissiveMap = t; q.emissiveIntensity = 1.6; q.update(); return q;
  }
  function build(r) {
    if (o) return; G = new pc.Entity(); world.addChild(G); G.setLocalPosition(r.x, 0, r.z);
    o = { s: [], mc: [], mg: m('#000000', GR) };
    var wd = m('#6b4426'), dk = m('#1a1c24');
    // a two-shelf record rack against the back wall
    b('box', wd, SX - 1.75, 1.45, SZ, 0.12, 2.9, 0.7); b('box', wd, SX + 1.75, 1.45, SZ, 0.12, 2.9, 0.7); b('box', dk, SX, 1.45, SZ - 0.32, 3.5, 2.9, 0.06);
    b('box', wd, SX, 0.7, SZ, 3.5, 0.1, 0.7); b('box', wd, SX, 1.7, SZ, 3.5, 0.1, 0.7); b('box', wd, SX, 2.9, SZ, 3.6, 0.1, 0.8);
    b('box', sign(), SX, 3.5, SZ, 3, 1.1, 0.08);
    for (var i = 0; i < 8; i++) { o.mc.push(m(PAL[i])); o.s.push(b('box', o.mc[i], 0, 0, 0, 0.34, 0.62, 0.05)); }
    // a little record player beside the rack, with a record that turns
    b('box', dk, SX + 2.9, 0.5, SZ + 0.1, 1.2, 1, 1); b('box', m('#c8632a'), SX + 2.9, 1.06, SZ + 0.1, 1.05, 0.12, 0.9);
    o.rec = b('cylinder', m('#111111'), SX + 2.85, 1.15, SZ + 0.1, 0.72, 0.03, 0.72); b('box', m('#000000', PK), 0.3, 0.6, 0, 0.16, 0.2, 0.16, o.rec); b('cylinder', m('#000000', YE), SX + 2.85, 1.17, SZ + 0.1, 0.24, 0.03, 0.24);
    b('torus', m('#000000', YE), RX, 0.14, RZ, 1.7, 0.25, 1.7);
    shelf();
  }
  app.on('update', function (dt) {
    if (!v) { v = window.__v; world = app.root.findByName('VilleWorld'); if (!v || !world) { v = null; return; } }
    var P = v.P, r = P.room, near = false; tm += dt;
    if (r && r.n === ROOM) {
      build(r); near = Math.hypot(P.x - r.x - RX, P.z - r.z - RZ) < 1.8;
      if (gm && !near) close();
      if (gm && gm.ph === 'go') {
        gm.t -= Math.min(dt, 0.1);
        if (gm.bad >= 0 && (gm.bt -= dt) <= 0) { var c = document.getElementById('vvbR' + gm.bad); if (c) { c.style.background = '#3d3550'; c.style.borderColor = 'transparent'; } gm.bad = -1; }
        if (gm.t <= 0) { gm.t = 0; end(false); }
        else { var bar = document.getElementById('vvbT'), sc = document.getElementById('vvbS'); if (bar) { bar.style.width = (gm.t / TIME * 100) + '%'; bar.style.background = gm.t < 8 ? RD : gm.t < 15 ? YE : GR; } if (sc) sc.innerHTML = Math.ceil(gm.t) + 's left'; }
      }
      o.rec.setLocalEulerAngles(0, tm * 200, 0);
    } else if (gm) close();
    var on = near && !gm; if (on !== btn.on) { btn.on = on; btn.style.display = on ? 'block' : 'none'; }
  });
})();
