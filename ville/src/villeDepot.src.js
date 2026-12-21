(function () {
  // The Ville: Tour Bus Depot tour map (five made-up towns) and a load-the-bus packing game (batch 18).
  if (window.__vdp) return; window.__vdp = 1;
  var app = pc.app || pc.AppBase.getApplication(), v, world, G, o = null, ac = null, tm = 0, ROOM = 'Tour Bus Depot';
  var S = { d: '', paid: 0, best: 0, n: 0 };
  try { var j = JSON.parse(localStorage.getItem('ville21') || 'null'); if (j) for (var k in j) S[k] = j[k]; } catch (e) { }
  function save() { try { localStorage.setItem('ville21', JSON.stringify(S)); } catch (e) { } }
  function day() { var d = new Date(), s = d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); if (S.d !== s) { S.d = s; S.paid = 0; save(); } return d; }
  function coins(n) { if (window.__vc) window.__vc.add(n); }
  function C(h) { return new pc.Color().fromString(h); }
  function m(c, e) { var q = new pc.StandardMaterial(); q.diffuse = C(c); q.emissive = C(e || c); q.emissiveIntensity = e ? 2.4 : 0.25; q.useMetalness = true; q.gloss = 0.6; q.update(); return q; }
  function b(t, mt, x, y, z, sx, sy, sz, r) { var e = new pc.Entity(); e.addComponent('render', { type: t, material: mt, castShadows: false }); e.setLocalPosition(x, y, z); e.setLocalScale(sx, sy, sz); if (r) e.setLocalEulerAngles(r[0], r[1], r[2]); G.addChild(e); return e; }
  function tone(f, d, type, g) { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.resume) ac.resume(); var q = ac.createOscillator(), a = ac.createGain(), t = ac.currentTime; q.type = type || 'triangle'; q.frequency.value = f; a.gain.setValueAtTime(g || 0.12, t); a.gain.exponentialRampToValueAtTime(0.001, t + d); q.connect(a); a.connect(ac.destination); q.start(t); q.stop(t + d); } catch (e) { } }
  // Five made-up tour stops. Dot spots match the route already painted on the depot wall.
  var TOWN = [
    ['Banjo Bend', 10, 75, '#ff4fa3', 'Where the tour starts. The whole town claps on two and four.'],
    ['Fiddle Falls', 27, 31, '#39c6ff', 'The stage sits beside a waterfall, so bring a towel for your amp.'],
    ['Neon Mesa', 47, 61, '#7dff8a', 'Desert show under a sky full of signs. Loudest sing-along on the route.'],
    ['Reverb Ridge', 66, 23, '#ffd23f', 'A canyon stage where every note comes back twice.'],
    ['Encore Harbor', 80, 55, '#ff8a3d', 'Last stop. Nobody leaves until the third encore.']
  ];
  // Gear: name, weight, icon, colour. Heaviest goes on the bus first.
  var GEAR = [
    ['Bass amp', 90, '&#128266;', '#ff4fa3'], ['Drum case', 75, '&#129345;', '#39c6ff'], ['Speaker', 60, '&#128264;', '#b98cff'],
    ['Keyboard', 45, '&#127929;', '#7dff8a'], ['Guitar case', 30, '&#127928;', '#ffd23f'], ['Pedal board', 20, '&#127899;', '#ff8a3d'],
    ['Mic stand', 12, '&#127908;', '#c9d0d6'], ['Snack cooler', 8, '&#129482;', '#7fd0ff'], ['Set list binder', 2, '&#128210;', '#fff2c8']
  ];
  var NEED = 6, TIME = 20, PAY = 10;
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:9;user-select:none;-webkit-user-select:none;touch-action:none'; document.body.appendChild(ui);
  function el(css, fn) { var d = document.createElement('div'); d.style.cssText = css; d.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); fn(e); }); ui.appendChild(d); return d; }
  var btn = el('position:absolute;pointer-events:auto;right:10px;bottom:148px;background:#ffd23f;color:#111;border-radius:12px;padding:9px 13px;font-weight:800;font-size:16px;display:none', function () { if (btn.act) btn.act(); });
  btn.id = 'vdpBtn';
  var pan = el('position:absolute;pointer-events:auto;left:50%;bottom:20px;transform:translateX(-50%);width:min(94vw,380px);box-sizing:border-box;background:rgba(15,19,32,.97);color:#fff;border:1px solid #ffd23f;border-radius:16px;padding:14px;display:none', function (e) {
    var t = e.target; while (t && t !== pan && !(t.dataset && t.dataset.a)) t = t.parentNode; if (!t || t === pan) return; var a = t.dataset.a;
    if (a === 'x') close(); else if (a === 't') { sel = +t.dataset.i; tone(392 + sel * 60, 0.15); paintMap(); } else if (a === 'g') tap(+t.dataset.i); else if (a === 'go') load();
  });
  pan.id = 'vdpPan';
  var open = '', sel = 0, gm = null, B = 'padding:10px;border-radius:10px;font-weight:800;text-align:center;';
  function close() { pan.style.display = 'none'; open = ''; gm = null; }
  function head(s, t) { return '<div style="font-size:10px;font-weight:800;letter-spacing:1px;color:#ffd23f">TOUR BUS DEPOT &middot; ' + s + '</div><div style="font-size:19px;font-weight:900;margin:3px 0 6px">' + t + '</div>'; }
  function today() { var d = day(); return Math.floor((d - new Date(d.getFullYear(), 0, 1)) / 864e5) % 5; }
  function map() { open = 'm'; sel = today(); paintMap(); pan.style.display = 'block'; }
  function paintMap() {
    var td = today(), pts = TOWN.map(function (t) { return t[1] * 3.4 + ',' + t[2] * 1.5; }).join(' '), t = TOWN[sel];
    var h = head('TOUR MAP', 'Five stops, one bus') + '<div style="position:relative;height:150px;background:#07101f;border-radius:10px;overflow:hidden"><svg viewBox="0 0 340 150" preserveAspectRatio="none" style="position:absolute;left:0;top:0;width:100%;height:100%"><polyline points="' + pts + '" fill="none" stroke="#ffd23f" stroke-width="2" stroke-dasharray="7 5"/></svg>';
    TOWN.forEach(function (q, i) {
      h += '<div data-a="t" data-i="' + i + '" style="position:absolute;left:' + q[1] + '%;top:' + q[2] + '%;transform:translate(-50%,-50%);padding:9px;text-align:center"><div style="width:' + (i === sel ? 18 : 13) + 'px;height:' + (i === sel ? 18 : 13) + 'px;border-radius:50%;margin:0 auto;background:' + q[3] + ';border:2px solid ' + (i === sel ? '#fff' : '#07101f') + '"></div><div style="font-size:10px;font-weight:800;white-space:nowrap;margin-top:2px">' + (i === td ? '&#128652; ' : '') + q[0] + '</div></div>';
    });
    h += '</div><div style="margin-top:8px;padding:9px 11px;border-radius:10px;background:#232838;border-left:4px solid ' + t[3] + '"><div style="font-size:14px;font-weight:900">Stop ' + (sel + 1) + ': ' + t[0] + (sel === td ? ' <span style="color:#ffd23f;font-size:11px">&middot; the bus is here today</span>' : '') + '</div><div style="font-size:13px;line-height:1.4;opacity:.9;margin-top:2px">' + t[4] + '</div></div>';
    pan.innerHTML = h + '<div style="font-size:11px;opacity:.6;margin-top:7px">Tap a stop to read about it. These towns are made up for The Ville.</div><div data-a="x" style="' + B + 'background:#0f1320;border:1px solid #232838;margin-top:8px;font-size:13px">Close</div>';
  }
  function load() {
    day(); open = 'g'; var pool = GEAR.map(function (g, i) { return i; }), pick = [];
    while (pick.length < NEED) pick.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    gm = { tiles: pick, ord: pick.slice().sort(function (a, c) { return GEAR[c][1] - GEAR[a][1]; }), k: 0, t: TIME, go: 0, end: '', bad: -1 };
    stack(); paintLoad(); pan.style.display = 'block';
  }
  function stack() { if (!o) return; o.box.forEach(function (e, i) { var on = gm && i < gm.k; e.enabled = !!on; if (on) { var g = GEAR[gm.ord[i]], mt = e.render.meshInstances[0].material; mt.diffuse = C(g[3]); mt.emissive = C(g[3]); mt.update(); } }); }
  function paintLoad() {
    var h = head('LOAD-IN', gm.end ? gm.title : 'Load the bus');
    if (gm.end) {
      h += '<div style="font-size:13px;line-height:1.45">' + gm.end + '</div><div style="display:flex;gap:8px;margin-top:10px"><div data-a="go" style="' + B + 'flex:2;background:#ffd23f;color:#111">Load again</div><div data-a="x" style="' + B + 'flex:1;background:#232838">Leave</div></div>';
    } else {
      h += '<div style="font-size:13px;opacity:.85;margin-bottom:7px">Heaviest gear goes on first. Tap all ' + NEED + ' from heaviest to lightest. A wrong tap costs 2 seconds. The clock starts on your first tap.</div><div style="font-size:13px;font-weight:800;margin-bottom:6px">Loaded <span id="vdpN">' + gm.k + '</span> of ' + NEED + ' &middot; <span id="vdpT">' + gm.t.toFixed(1) + '</span>s</div><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px">';
      gm.tiles.forEach(function (gi) {
        var g = GEAR[gi], done = gm.ord.indexOf(gi) < gm.k, bad = gm.bad === gi;
        h += '<div data-a="g" data-i="' + gi + '" style="' + B + 'padding:8px 4px;background:' + (done ? '#1d3a2a' : bad ? '#5a2030' : '#232838') + ';border:2px solid ' + (done ? '#7dff8a' : bad ? '#ff4f6a' : g[3]) + ';opacity:' + (done ? 0.55 : 1) + '"><div style="font-size:24px;line-height:1.1">' + (done ? '&#9989;' : g[2]) + '</div><div style="font-size:11px">' + g[0] + '</div><div style="font-size:12px;color:' + g[3] + '">' + g[1] + ' lb</div></div>';
      });
      h += '</div><div data-a="x" style="' + B + 'background:#0f1320;border:1px solid #232838;margin-top:8px;font-size:13px">Leave</div>';
    }
    pan.innerHTML = h + '<div style="font-size:11px;opacity:.6;margin-top:8px">A full load pays ' + PAY + ' coins, once a day. Coins are in-game only.' + (S.best ? ' Best load: ' + S.best.toFixed(1) + 's.' : '') + '</div>';
  }
  function tap(gi) {
    if (!gm || gm.end) return; var at = gm.ord.indexOf(gi); if (at < gm.k) return; gm.go = 1;
    if (at === gm.k) { gm.k++; gm.bad = -1; tone(330 + gm.k * 55, 0.12); stack(); if (gm.k >= NEED) return finish(true); }
    else { gm.bad = gi; gm.t = Math.max(0.1, gm.t - 2); tone(150, 0.2, 'square', 0.08); }
    paintLoad();
  }
  function finish(ok) {
    var used = TIME - gm.t; gm.title = ok ? 'Doors shut, wheels up!' : 'The bus had to wait'; S.n++;
    if (ok) {
      var first = !S.paid, rec = !S.best || used < S.best; if (rec) S.best = used; if (first) { S.paid = 1; coins(PAY); }
      gm.end = 'All ' + NEED + ' pieces loaded in ' + used.toFixed(1) + ' seconds.' + (rec ? ' That is your best load yet.' : '') + ' ' + (first ? '<b>+' + PAY + ' coins (in-game only).</b>' : 'Coins for loading come once a day.');
      tone(523, 0.15); setTimeout(function () { tone(659, 0.15); }, 120); setTimeout(function () { tone(784, 0.35); }, 240);
    } else { gm.end = 'Time ran out with ' + gm.k + ' of ' + NEED + ' on board. Look at the weights and go heaviest first.'; tone(150, 0.35, 'square', 0.1); }
    save(); paintLoad();
  }
  function build(r) {
    o = { box: [], pin: [] }; G = new pc.Entity(); world.addChild(G); G.setLocalPosition(r.x, 0, r.z);
    // town name board under the wall map, plus a glowing pin on each painted stop
    var c = document.createElement('canvas'); c.width = 512; c.height = 96; var g = c.getContext('2d'); g.fillStyle = '#07101f'; g.fillRect(0, 0, 512, 96); g.font = '900 17px Arial'; g.textAlign = 'center';
    TOWN.forEach(function (t, i) { var x = i < 3 ? 86 + i * 170 : 171 + (i - 3) * 170, y = i < 3 ? 36 : 78; g.fillStyle = t[3]; g.fillText((i + 1) + '. ' + t[0].toUpperCase(), x, y); });
    var tx = new pc.Texture(app.graphicsDevice, { mipmaps: true }); tx.setSource(c); var bm = new pc.StandardMaterial(); bm.diffuse = C('#000000'); bm.emissive = C('#ffffff'); bm.emissiveMap = tx; bm.emissiveIntensity = 2; bm.update();
    b('box', bm, 6.6, 1.5, -8.75, 5.4, 1, 0.06);
    [[26, 96], [70, 40], [120, 78], [170, 30], [226, 70]].forEach(function (p, i) { o.pin.push(b('sphere', m('#000000', TOWN[i][3]), 6.6 + (p[0] / 256 - 0.5) * 5.4, 3.4 + (0.5 - p[1] / 128) * 2.7, -8.68, 0.22, 0.22, 0.1)); });
    b('torus', m('#000000', '#ffd23f'), 6.6, 0.14, -6.2, 1.6, 0.25, 1.6);
    // gear cart beside the bus and the stack that grows as gear is loaded
    b('box', m('#3a3f48'), -2.6, 0.35, 0.3, 1.6, 0.12, 1.1); [[-0.7, -0.45], [0.7, -0.45], [-0.7, 0.45], [0.7, 0.45]].forEach(function (q) { b('cylinder', m('#111111'), -2.6 + q[0], 0.15, 0.3 + q[1], 0.28, 0.1, 0.28, [0, 0, 90]); });
    b('box', m('#ff4fa3'), -2.95, 0.75, 0.3, 0.7, 0.7, 0.8); b('box', m('#39c6ff'), -2.2, 0.62, 0.3, 0.6, 0.44, 0.7); b('box', m('#ffd23f'), -2.2, 0.96, 0.3, 0.5, 0.24, 0.5);
    b('box', m('#000000', '#ffd23f'), -4.94, 1.5, 2.4, 0.05, 1.5, 2.2);
    for (var i = 0; i < NEED; i++) { var e = b('box', m('#ffffff'), -4.7, 0.9 + Math.floor(i / 2) * 0.46, 1.9 + (i % 2) * 1, 0.4, 0.42, 0.9); e.enabled = false; o.box.push(e); }
    b('torus', m('#000000', '#7dff8a'), -2.6, 0.14, 2.6, 1.6, 0.25, 1.6);
  }
  app.on('update', function (dt) {
    if (!v) { v = window.__v; world = app.root.findByName('VilleWorld'); if (!v || !world) { v = null; return; } }
    var P = v.P, r = P.room, lab = '', act = null, nm = false, nl = false; tm += dt;
    if (r && r.n === ROOM) {
      if (!o) build(r);
      var x = P.x - r.x, z = P.z - r.z, td = today(); nm = Math.hypot(x - 6.6, z + 6.2) < 1.9; nl = Math.hypot(x + 2.6, z - 2.6) < 1.9;
      o.pin.forEach(function (e, i) { var s = i === td ? 0.3 + Math.sin(tm * 5) * 0.08 : 0.22; e.setLocalScale(s, s, 0.1); });
    } else if (open) close();
    if (open === 'm' && !nm) close(); if (open === 'g' && !nl) close();
    if (!open) { if (nm) { lab = 'Look at the tour map'; act = map; } else if (nl) { lab = 'Load the bus'; act = load; } }
    if (gm && gm.go && !gm.end) { gm.t -= dt; if (gm.t <= 0) { gm.t = 0; finish(false); } else { var te = document.getElementById('vdpT'); if (te) te.textContent = gm.t.toFixed(1); } }
    if (lab !== btn.lab) { btn.lab = lab; btn.textContent = lab; btn.style.display = lab ? 'block' : 'none'; } btn.act = act;
  });
})();
