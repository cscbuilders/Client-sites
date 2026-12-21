(function () {
  var app = pc.app || pc.AppBase.getApplication(), v, world, cam, meE, sun, ready = false, fp = false, room = null, ROOMS = {}, atl = [], curEnv = -1, inside = false;
  function C(h) { return new pc.Color().fromString(h); }
  var MC = {};
  function M(c, em, gl) { var k = c + (em || '') + (gl || ''); if (MC[k]) return MC[k]; var m = new pc.StandardMaterial(); m.diffuse = C(c); if (em) { m.emissive = C(em); m.emissiveIntensity = 2; } else { m.emissive = C(c); m.emissiveIntensity = 0.5; } m.useMetalness = true; m.gloss = gl || 0.3; m.update(); return MC[k] = m; }
  function B(p, type, m, x, y, z, sx, sy, sz) { var e = new pc.Entity(); e.addComponent('render', { type: type, material: m, castShadows: false }); e.setLocalPosition(x, y, z); e.setLocalScale(sx, sy, sz); p.addChild(e); return e; }
  function signM(text, col) {
    var c = document.createElement('canvas'); c.width = 512; c.height = 128; var g = c.getContext('2d'); g.fillStyle = '#0c0f18'; g.fillRect(0, 0, 512, 128); g.strokeStyle = col; g.lineWidth = 6; g.strokeRect(6, 6, 500, 116);
    g.textAlign = 'center'; g.textBaseline = 'middle'; var s = 64; g.font = '900 ' + s + 'px Georgia,serif'; while (g.measureText(text).width > 460 && s > 20) { s -= 4; g.font = '900 ' + s + 'px Georgia,serif'; }
    g.shadowColor = col; g.shadowBlur = 20; g.fillStyle = '#fff'; g.fillText(text, 256, 66);
    var t = new pc.Texture(app.graphicsDevice, { mipmaps: true }); t.setSource(c); var m = new pc.StandardMaterial(); m.diffuse = C('#000000'); m.emissive = C('#ffffff'); m.emissiveMap = t; m.emissiveIntensity = 2.2; m.update(); return m;
  }
  // name: [color, wall, kind, items...]; item: [label, cost(neg = pays you), energy, fans, ownOnce]
  var S = {
    'Boots & Brims': ['#ff4fa3', '#6b4a36', '', ['Stage boots', 60, 0, 2, 1], ['Cowboy hat', 35, 0, 1, 1]],
    'Vinyl Barn': ['#ffd23f', '#3d3550', '', ['Classic vinyl', 18, 5, 0, 0], ['Record player', 70, 0, 1, 1]],
    'Neon Taco': ['#7dff8a', '#2f4a3c', 't', ['Taco plate', 9, 30, 0, 0], ['Horchata', 4, 10, 0, 0]],
    'Six String Supply': ['#ff8a3d', '#4a3526', '', ['Guitar strings', 12, 0, 1, 0], ['Fuzz pedal', 80, 0, 4, 1]],
    'Songwriter Lounge': ['#b98cff', '#33294a', 's', ['JOB: Play open mic', -30, -20, 3, 0], ['Coffee', 4, 12, 0, 0]],
    'Broadway Boot Scoot': ['#7dff8a', '#4a3526', 's', ['Line dance lesson', 10, 0, 1, 0], ['JOB: Dance contest', -20, -15, 1, 0]],
    'Hot Chicken 3050': ['#ff8a3d', '#5a2a22', 't', ['Hot chicken plate', 11, 35, 0, 0], ['Sweet tea', 3, 8, 0, 0]],
    'Hat Bar': ['#b98cff', '#3a3f48', '', ['Custom hat', 45, 0, 2, 1], ['Hat band', 12, 0, 1, 1]],
    'Steel Guitar Saloon': ['#ff4fa3', '#4a2a22', 's', ['JOB: Play a set', -60, -35, 6, 0], ['Sweet tea', 3, 8, 0, 0]],
    'Moon Pie Diner': ['#39c6ff', '#e6e1d6', 't', ['Burger', 10, 30, 0, 0], ['Moon pie', 3, 10, 0, 0]],
    'Ville Hotel': ['#ffd23f', '#3b4660', 'b', ['Power nap', 15, 50, 0, 0], ['Full night stay', 40, 100, 0, 0]],
    'Post Office': ['#39c6ff', '#d9dde2', '', ['Send fan mail', 5, 0, 2, 0], ['Tour postcards', 8, 0, 3, 0]],
    'Arcade 3050': ['#b98cff', '#1e1a36', 'a', ['Play a round', 3, 5, 1, 0], ['Arcade pass', 25, 0, 2, 1]],
    'Studio Row': ['#ff8a3d', '#2c2c34', 's', ['Book a session', 50, -20, 10, 0], ['JOB: Session player', -45, -30, 2, 0]],
    'Rocket Diner': ['#ff4fa3', '#dfe6ea', 't', ['Rocket burger', 12, 40, 0, 0], ['Shake', 5, 12, 0, 0]],
    'Strike City Bowl': ['#7dff8a', '#27324a', 'a', ['Bowl a game', 8, 10, 1, 0], ['Shoe rental', 3, 0, 0, 0]],
    'Band Aid Clinic': ['#7dff8a', '#eef3f2', 'c', ['Patch-up (full energy)', 15, 100, 0, 0], ['Vitamin pack', 6, 20, 0, 0]],
    'Tour Bus Depot': ['#ffd23f', '#3a3f48', '', ['JOB: Load-in shift', -40, -30, 0, 0], ['Bus snack', 4, 10, 0, 0]],
    'Volt Up Charging': ['#39c6ff', '#22303f', '', ['JOB: Charger shift', -25, -15, 0, 0], ['Energy drink', 4, 15, 0, 0]],
    'Pop-Up Market': ['#ff8a3d', '#5a4a3a', '', ['Handmade poster', 14, 0, 1, 1], ['Kettle corn', 5, 12, 0, 0]]
  };
  var names = Object.keys(S), G = { cash: 75, en: 80, fans: 0, own: {} };
  try { var sv = JSON.parse(localStorage.getItem('ville1') || 'null'); if (sv) G = sv; } catch (e) { }
  function save() { try { localStorage.setItem('ville1', JSON.stringify(G)); } catch (e) { } }
  function build(n) {
    if (ROOMS[n]) return ROOMS[n];
    var d = S[n], i = names.indexOf(n), x = 600 + i * 110, z = 1150, g = new pc.Entity(); world.addChild(g);
    var wall = M(d[1]), dark = M('#22252c', null, 0.6), neon = M('#000000', d[0]);
    B(g, 'box', M('#8a7a68', null, 0.6), x, 0, z, 90, 0.2, 80); B(g, 'box', M('#17181d'), x, 7.1, z, 90, 0.2, 80);
    B(g, 'box', wall, x, 3.5, z - 9, 22, 7, 0.3); B(g, 'box', wall, x - 11, 3.5, z, 0.3, 7, 18); B(g, 'box', wall, x + 11, 3.5, z, 0.3, 7, 18);
    B(g, 'box', signM(n.toUpperCase(), d[0]), x, 5.3, z - 8.75, 10, 2, 0.1);
    B(g, 'box', dark, x, 0.6, z - 5.2, 8, 1.2, 1.5); B(g, 'box', neon, x, 1.22, z - 5.2, 8, 0.05, 1.5); B(g, 'box', neon, x, 0.12, z + 8, 3, 0.04, 1.4);
    for (var l = 0; l < 3; l++) B(g, 'sphere', M('#000000', '#ffe2a8'), x - 6 + l * 6, 6.3, z - 1, 0.5, 0.5, 0.5);
    var cols = [d[0], '#f4f6f8', '#2f6fd8', '#c8322c', '#ffd23f', '#22252c'];
    [-10.4, 10.4].forEach(function (sx) {
      for (var r = 0; r < 2; r++) { B(g, 'box', M('#f6f3ec'), x + sx, 1.3 + r * 1.5, z, 1, 0.1, 12); for (var q = 0; q < 6; q++) B(g, 'box', M(cols[(q + r) % 6]), x + sx, 1.7 + r * 1.5, z - 5 + q * 2, 0.7, 0.65, 0.9); }
    });
    var k = d[2];
    if (k === 's') { B(g, 'box', M('#5a3a26'), x + 5, 0.4, z + 3, 7, 0.8, 5); B(g, 'cylinder', dark, x + 5, 1.6, z + 3, 0.08, 1.7, 0.08); B(g, 'sphere', M('#d9dde2', null, 0.8), x + 5, 2.5, z + 3, 0.28, 0.28, 0.28); }
    if (k === 't') for (var t = 0; t < 4; t++) { B(g, 'cylinder', M('#6b4426'), x - 5 + (t % 2) * 5, 0.5, z + 1 + Math.floor(t / 2) * 4, 1.7, 1, 1.7); }
    if (k === 'b') for (var b = 0; b < 2; b++) { B(g, 'box', M('#f4f6f8'), x - 5 + b * 10, 0.5, z + 3, 3, 0.8, 5); B(g, 'box', M(d[0]), x - 5 + b * 10, 0.95, z + 4, 3, 0.15, 3); }
    if (k === 'c') { B(g, 'box', M('#000000', '#ff3040'), x, 3, z - 8.7, 0.6, 2, 0.1); B(g, 'box', M('#000000', '#ff3040'), x, 3, z - 8.7, 2, 0.6, 0.1); B(g, 'box', M('#f4f6f8'), x + 6, 0.6, z + 2, 2.4, 0.9, 5); }
    if (k === 'a') for (var a = 0; a < 4; a++) { B(g, 'box', dark, x - 6 + a * 4, 1.2, z + 4, 1.6, 2.4, 1.4); B(g, 'box', M('#000000', cols[a]), x - 6 + a * 4, 1.7, z + 3.28, 1.2, 0.9, 0.05); }
    return ROOMS[n] = { x: x, z: z, w: 22, d: 18, n: n };
  }
  // UI
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:6;user-select:none;-webkit-user-select:none';
  document.body.appendChild(ui);
  var BTN = 'position:absolute;pointer-events:auto;background:rgba(12,15,24,.72);color:#fff;border:1px solid rgba(255,255,255,.25);border-radius:12px;padding:9px 13px;font-weight:700;font-size:14px;';
  function el(css, html, fn) { var d = document.createElement('div'); d.style.cssText = css; d.innerHTML = html || ''; if (fn) d.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); fn(e); }); ui.appendChild(d); return d; }
  var hud = el('position:absolute;left:10px;top:66px;color:#fff;font-size:12px;font-weight:800;background:rgba(12,15,24,.6);border-radius:10px;padding:6px 9px;line-height:1.5');
  function paint() { hud.innerHTML = '<span style="color:#7dff8a">Cash $' + G.cash + '</span><br>Energy ' + G.en + '<br>Fans ' + G.fans + '<br><span style="font-size:9px;opacity:.7">IN-GAME ONLY</span>'; }
  paint();
  var viewB = el(BTN + 'left:10px;bottom:128px;', 'View: 3rd', function () { fp = !fp; viewB.innerHTML = fp ? 'View: 1st' : 'View: 3rd'; if (meE) meE.enabled = !fp; cam.camera.fov = fp ? 74 : 62; });
  var actB = el(BTN + 'right:10px;bottom:40px;background:#ffd23f;color:#111;font-size:16px;display:none;', '', function () { if (actB.z) actB.z(); });
  var card = el('position:absolute;pointer-events:auto;left:50%;top:50%;transform:translate(-50%,-50%);width:min(88vw,370px);background:#0f1320;color:#fff;border:1px solid #39c6ff;border-radius:16px;padding:16px;display:none;');
  var msg = '';
  function shop() {
    var d = S[room.n], h = '<div style="font-size:10px;font-weight:800;letter-spacing:1px;color:#39c6ff">&#9654; IN-GAME STORE &middot; VILLE CASH, NOT REAL MONEY</div><div style="font-size:20px;font-weight:900;margin:6px 0;color:' + d[0] + '">' + room.n + '</div><div style="font-size:12px;opacity:.85">Cash $' + G.cash + ' &middot; Energy ' + G.en + ' &middot; Fans ' + G.fans + '</div>';
    for (var i = 3; i < d.length; i++) {
      var it = d[i], own = it[4] && G.own[room.n + i], pay = it[1] < 0;
      h += '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:10px;padding:9px;border-radius:10px;background:rgba(255,255,255,.07)"><div><div style="font-weight:800;font-size:14px">' + it[0] + '</div><div style="font-size:11px;opacity:.75">' + (it[2] ? (it[2] > 0 ? '+' : '') + it[2] + ' energy ' : '') + (it[3] ? '+' + it[3] + ' fans' : '') + '</div></div><div data-i="' + i + '" style="padding:8px 11px;border-radius:9px;font-weight:800;font-size:13px;white-space:nowrap;background:' + (own ? '#444' : pay ? '#7dff8a' : '#ffd23f') + ';color:#111">' + (own ? 'Owned' : pay ? 'Earn $' + (-it[1]) : '$' + it[1]) + '</div></div>';
    }
    card.innerHTML = h + '<div style="font-size:12px;min-height:16px;margin-top:8px;color:#ffd23f">' + msg + '</div><div data-x="1" style="margin-top:8px;text-align:center;padding:9px;border-radius:10px;font-weight:800;background:#39c6ff;color:#04121c">Close</div>';
    card.style.display = 'block';
  }
  card.addEventListener('pointerdown', function (e) {
    e.stopPropagation(); var t = e.target; while (t && t !== card && !t.dataset.i && !t.dataset.x) t = t.parentNode; if (!t || t === card) return;
    if (t.dataset.x) { card.style.display = 'none'; msg = ''; return; }
    var i = +t.dataset.i, it = S[room.n][i];
    if (it[4] && G.own[room.n + i]) msg = 'You already own that.';
    else if (it[1] > G.cash) msg = 'Not enough Ville cash. Try a JOB.';
    else if (it[2] < 0 && G.en + it[2] < 0) msg = 'Too tired. Eat or rest first.';
    else { G.cash -= it[1]; G.en = Math.max(0, Math.min(100, G.en + it[2])); G.fans += it[3]; if (it[4]) G.own[room.n + i] = 1; msg = it[1] < 0 ? 'Nice work. You earned $' + (-it[1]) + '.' : 'Got it: ' + it[0] + '.'; save(); paint(); }
    shop();
  });
  function sky(i) {
    var st = [['#1b2a6b', '#d9578f', '#ffb070', '#7a6a66'], ['#0f5fd6', '#9fdcff', '#e6f7ff', '#8a9098'], ['#04030f', '#3a1f6a', '#c2377e', '#1a1830']][i];
    var c = document.createElement('canvas'); c.width = 256; c.height = 128; var g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 128);
    gr.addColorStop(0, st[0]); gr.addColorStop(0.4, st[1]); gr.addColorStop(0.5, st[2]); gr.addColorStop(0.53, st[3]); gr.addColorStop(1, st[3]); g.fillStyle = gr; g.fillRect(0, 0, 256, 128);
    var t = new pc.Texture(app.graphicsDevice, { mipmaps: false }); t.setSource(c); t.projection = pc.TEXTUREPROJECTION_EQUIRECT; return t;
  }
  function env(i) {
    try {
      if (!atl[i]) { var src = pc.EnvLighting.generateLightingSource(sky(i)); atl[i] = pc.EnvLighting.generateAtlas(src); src.destroy(); }
      app.scene.envAtlas = atl[i]; app.scene.skyboxIntensity = [0.9, 1, 0.5][i]; var sl = app.scene.layers.getLayerByName('Skybox'); if (sl) sl.enabled = false;
      if (i === 0) { sun.light.color = C('#ffd6b0'); app.scene.ambientLight = C('#a8a4c4'); var fg = app.scene.fog; if (fg && typeof fg === 'object') fg.color = C('#e8b8a0'); }
    } catch (e) { }
  }
  app.on('update', function () {
    if (!ready) {
      v = window.__v; world = app.root.findByName('VilleWorld'); cam = app.root.findByName('VilleCam'); if (!v || !world || !cam) return;
      world.children.forEach(function (c) { if (c.light) sun = c; var p = c.getLocalPosition(); if (!c.render && !c.light && !c.camera && Math.abs(p.x - v.P.x) < 0.2 && Math.abs(p.z - v.P.z) < 0.2) meE = c; });
      ready = true;
    }
    var P = v.P, Z = v.Z, li = sun.light.intensity, ei = li < 1 ? 2 : li > 3 ? 1 : 0;
    if (ei !== curEnv && (Math.abs(li - 2.9) < 0.01 || Math.abs(li - 3.1) < 0.01 || Math.abs(li - 0.5) < 0.01)) { curEnv = ei; env(ei); }
    if (room && P.room !== room) room = null;
    var ins = !!P.room;
    if (ins !== inside) { inside = ins; if (ins) { sun.light.color = C('#ffffff'); app.scene.skyboxIntensity = 0.3; } else { curEnv = -1; sun.light.intensity = [2.3, 2.6, 0.35][ei]; } }
    var z = null, lab = '';
    if (card.style.display === 'none') {
      if (room) {
        if (Math.hypot(P.x - room.x, P.z - (room.z + 8)) < 2.6) { lab = 'Exit to street'; z = function () { P.x = P.back.x; P.z = P.back.z; P.room = null; room = null; P.goal = null; }; }
        else if (Math.hypot(P.x - room.x, P.z - (room.z - 3.4)) < 3.4) { lab = 'Shop here'; z = function () { msg = ''; shop(); }; }
      } else if (!P.room) for (var i = 0; i < names.length; i++) {
        var d = v.door[names[i]]; if (d && Math.hypot(P.x - d.x, P.z - d.z) < 4) { lab = 'Enter ' + names[i]; z = (function (n, d) { return function () { var r = build(n); P.back = { x: d.x, z: d.z }; P.room = r; room = r; P.x = r.x; P.z = r.z + 6; P.goal = null; Z.yaw = 0; }; })(names[i], d); break; }
      }
    }
    if (lab !== actB.lab) { actB.lab = lab; actB.style.display = lab ? 'block' : 'none'; actB.innerHTML = lab; }
    actB.z = z;
    if (fp) {
      var p = Math.max(-0.7, Math.min(1.3, (Z.pitch - 0.2) * 1.6)), cx = Math.sin(Z.yaw) * Math.cos(p), cz = Math.cos(Z.yaw) * Math.cos(p);
      cam.setLocalPosition(P.x, 1.68, P.z); cam.lookAt(P.x - cx, 1.68 - Math.sin(p), P.z - cz); if (meE) meE.enabled = false;
    }
  });
})();
