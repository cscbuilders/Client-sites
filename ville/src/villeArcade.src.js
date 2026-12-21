(function () {
  var app = pc.app || pc.AppBase.getApplication(), v, world, room = null, built = null, ST = [], SOL = [], lx = 0, lz = 0, svT = 0, done = false;
  var APP = 'https://www.centerstagehq.app/dashboard?arcade=';
  function C(h) { return new pc.Color().fromString(h); }
  var MC = {};
  function M(c, em, gl) { var k = c + '|' + (em || '') + (gl || ''); if (MC[k]) return MC[k]; var m = new pc.StandardMaterial(); m.diffuse = C(c); m.emissive = C(em || c); m.emissiveIntensity = em ? 2.2 : 0.45; m.useMetalness = true; m.gloss = gl || 0.3; m.update(); return MC[k] = m; }
  function T(fn, w, h, ei) { var c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d')); var t = new pc.Texture(app.graphicsDevice, { mipmaps: true }); t.setSource(c); var m = new pc.StandardMaterial(); m.diffuse = C('#000000'); m.emissive = C('#ffffff'); m.emissiveMap = t; m.emissiveIntensity = ei || 2; m.update(); m.tx = t; return m; }
  function sign(text, col) { return T(function (g) { g.fillStyle = '#0a0c14'; g.fillRect(0, 0, 256, 64); g.strokeStyle = col; g.lineWidth = 4; g.strokeRect(3, 3, 250, 58); g.textAlign = 'center'; g.textBaseline = 'middle'; var s = 30; g.font = '900 ' + s + 'px Arial'; while (g.measureText(text).width > 236 && s > 10) { s -= 2; g.font = '900 ' + s + 'px Arial'; } g.shadowColor = col; g.shadowBlur = 12; g.fillStyle = '#fff'; g.fillText(text, 128, 33); }, 256, 64); }
  function screen(col) { return T(function (g) { g.fillStyle = '#06070d'; g.fillRect(0, 0, 64, 64); for (var i = 0; i < 26; i++) { g.fillStyle = [col, '#ffffff', '#ffd23f', '#39c6ff'][i % 4]; g.fillRect(Math.random() * 58, Math.random() * 58, 3 + Math.random() * 8, 3 + Math.random() * 5); } }, 64, 64, 1.6); }
  var G;
  function B(type, m, x, y, z, sx, sy, sz, r) { var e = new pc.Entity(); e.addComponent('render', { type: type, material: m, castShadows: false }); e.setLocalPosition(x, y, z); e.setLocalScale(sx, sy, sz); if (r) e.setLocalEulerAngles(r[0], r[1], r[2]); G.addChild(e); return e; }
  function st(id, name, blurb, fx, fz) { ST.push({ id: id, n: name, b: blurb, x: fx, z: fz }); }
  function sol(x, z, w, d) { SOL.push([x - w / 2 - 0.35, x + w / 2 + 0.35, z - d / 2 - 0.35, z + d / 2 + 0.35]); }
  var NE = ['#ff4fa3', '#39c6ff', '#ffd23f', '#7dff8a', '#ff8a3d', '#b98cff'], dark = null, chrome = null;
  function legs(x, z, w, d, h) { [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (p) { B('cylinder', chrome, x + p[0] * (w / 2 - 0.12), h / 2, z + p[1] * (d / 2 - 0.12), 0.1, h, 0.1); }); }
  function upright(i, id, name, blurb, x, z) {
    var c = NE[i % 6]; B('box', dark, x, 1.05, z, 1.5, 2.1, 1.3); B('box', M(c), x - 0.78, 1.05, z, 0.06, 2.1, 1.3); B('box', M(c), x + 0.78, 1.05, z, 0.06, 2.1, 1.3);
    B('box', screen(c), x, 1.55, z + 0.62, 1.15, 0.85, 0.1, [-12, 0, 0]); B('box', dark, x, 0.95, z + 0.82, 1.5, 0.12, 0.5, [14, 0, 0]); B('sphere', M('#000000', c), x - 0.3, 1.08, z + 0.85, 0.14, 0.14, 0.14); B('cylinder', M('#000000', '#ffd23f'), x + 0.25, 1.03, z + 0.9, 0.13, 0.05, 0.13);
    B('box', sign(name, c), x, 2.35, z + 0.3, 1.5, 0.45, 0.7); sol(x, z, 1.5, 1.3); st(id, name, blurb, x, z + 1.9);
  }
  function pinball(i, id, name, blurb, x, z) {
    var c = NE[i]; B('box', M('#3a1d14', null, 0.5), x, 0.95, z, 2.7, 0.35, 1.35, [0, 0, 5]); B('box', T(function (g) { var gr = g.createLinearGradient(0, 0, 128, 0); gr.addColorStop(0, '#1a1030'); gr.addColorStop(1, c); g.fillStyle = gr; g.fillRect(0, 0, 128, 64); for (var k = 0; k < 9; k++) { g.fillStyle = ['#ffd23f', '#fff', '#39c6ff'][k % 3]; g.beginPath(); g.arc(18 + (k * 37) % 100, 12 + (k * 23) % 44, 5, 0, 7); g.fill(); } }, 128, 64, 1.5), x, 1.14, z, 2.5, 0.04, 1.15, [0, 0, 5]);
    B('box', M('#9fd8ff', null, 0.95), x, 1.2, z, 2.6, 0.03, 1.25, [0, 0, 5]).render.material.opacity = 1; B('box', M('#3a1d14', null, 0.5), x - 1.25, 1.95, z, 0.5, 1.5, 1.35); B('box', sign(name, c), x - 0.98, 2.0, z, 0.06, 1.2, 1.2);
    legs(x, z, 2.5, 1.2, 0.8); sol(x, z, 2.7, 1.35); st(id, name, blurb, x + 2.4, z);
  }
  function pool(id, name, blurb, x, z, c) {
    B('box', M('#4a2a18', null, 0.6), x, 0.82, z, 4.5, 0.3, 2.5); B('box', M('#1f7a4a'), x, 0.985, z, 4.1, 0.04, 2.1); legs(x, z, 4.2, 2.2, 0.7);
    for (var k = 0; k < 7; k++) B('sphere', M(['#ffd23f', '#c8322c', '#2f6fd8', '#f4f6f8', '#111111', '#ff8a3d', '#7a2fd8'][k], null, 0.9), x - 1.2 + (k % 4) * 0.55 + Math.floor(k / 4) * 0.3, 1.07, z - 0.4 + Math.floor(k / 4) * 0.5 + (k % 2) * 0.2, 0.13, 0.13, 0.13);
    B('box', M('#000000', c), x, 3.4, z, 2.6, 0.1, 0.3); B('box', sign(name, c), x, 3.75, z, 2.2, 0.5, 0.08); sol(x, z, 4.5, 2.5); st(id, name, blurb, x, z + 2.6);
  }
  function build() {
    G = new pc.Entity(); world.addChild(G); var X = 2600, Z = 1500; G.setLocalPosition(X, 0, Z);
    dark = M('#15161d', null, 0.5); chrome = M('#c9d0d6', null, 0.9);
    var carpet = T(function (g) { g.fillStyle = '#1b1232'; g.fillRect(0, 0, 128, 128); for (var i = 0; i < 46; i++) { g.strokeStyle = NE[i % 6]; g.lineWidth = 2; g.beginPath(); var a = Math.random() * 128, b = Math.random() * 128; if (i % 3) { g.moveTo(a, b); g.lineTo(a + 10, b + 6); g.lineTo(a + 2, b + 12); } else g.arc(a, b, 5, 0, 5); g.stroke(); } }, 128, 128, 0.4);
    carpet.tx.addressU = carpet.tx.addressV = pc.ADDRESS_REPEAT; carpet.emissiveMapTiling = new pc.Vec2(5, 4.5); carpet.update();
    B('box', carpet, 0, 0, 0, 36, 0.2, 32); B('box', M('#0e0f16'), 0, 8.1, 0, 36, 0.2, 32); var wl = M('#231a3d');
    B('box', wl, 0, 4, -15.6, 36, 8, 0.3); B('box', wl, -17.6, 4, 0, 0.3, 8, 32); B('box', wl, 17.6, 4, 0, 0.3, 8, 32);
    for (var n = 0; n < 5; n++) B('box', M('#000000', NE[n]), -14 + n * 7, 7.9, 0, 0.18, 0.1, 28);
    B('box', T(function (g) { g.fillStyle = '#0a0c14'; g.fillRect(0, 0, 512, 128); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 84px Georgia'; g.shadowColor = '#b98cff'; g.shadowBlur = 26; g.fillStyle = '#b98cff'; g.fillText('ARCADE 3050', 256, 66); g.fillStyle = '#fff'; g.shadowBlur = 8; g.fillText('ARCADE 3050', 256, 66); }, 512, 128, 2.4), 0, 6.3, -15.4, 14, 3, 0.1);
    B('box', M('#000000', '#7dff8a'), 0, 0.12, 14.2, 3, 0.04, 1.4);
    var up = [['encore', 'Encore', 'Keep the spotlight in the air and knock out the marquee lights.'], ['hush-the-heckler', 'Hush the Heckler', 'Hush the hecklers before they duck. Leave the fans alone.'], ['jukebox-match', 'Jukebox Match', 'Flip record sleeves and find the pairs before time runs out.'], ['dirt-road-dash', 'Dirt Road Dash', 'A dirt bike over hills at dusk. Land on your wheels.'], ['drum-solo', 'Drum Solo', 'Hear the beat, then play it back in time.'], ['slide-guitar', 'Slide Guitar', 'Keep your finger on the glowing line up the neck.'], ['dj-scratch', 'DJ Scratch', 'Scratch the record in time and keep the crowd happy.'], ['mic-drop', 'Mic Drop', 'Drop the mic into the stand at just the right moment.'], ['hit-the-note', 'Hit the Note', 'Tap the notes as they cross the line, right on the beat.'], ['roadie-run', 'Roadie Run', 'Get the gear to the stage before showtime.']];
    up.forEach(function (u, i) { upright(i, u[0], u[1], u[2], -13.5 + i * 3, -14); });
    pinball(0, 'honky-tonk-pinball', 'Honky-Tonk Pinball', 'A neon bar table: drum bumpers, a jukebox jackpot and a guitar-neck ramp.', -15.2, -7);
    pinball(1, 'tour-bus-pinball', 'Tour Bus Pinball', 'A highway at dusk: tire bumpers, four cities and the bus door jackpot.', -15.2, -3);
    pool('eight-ball', '8-Ball', 'You against the house on a neon table. Sink yours, then the 8.', -6, -6, '#7dff8a'); pool('nine-ball', '9-Ball', 'Nine balls, lowest first. Sink the 9 to win.', -6, 1.5, '#39c6ff');
    B('box', M('#f4f6f8', null, 0.9), 3, 0.9, -6, 3.6, 0.25, 2); B('box', M('#000000', '#39c6ff'), 3, 1.03, -6, 3.3, 0.02, 1.7); B('box', M('#000000', '#ff4fa3'), 3, 1.05, -6, 0.05, 0.02, 1.7); legs(3, -6, 3.4, 1.8, 0.78); B('cylinder', M('#ff4fa3'), 2, 1.1, -6, 0.3, 0.1, 0.3); B('cylinder', M('#39c6ff'), 4, 1.1, -5.6, 0.3, 0.1, 0.3); B('box', sign('Air Hockey', '#39c6ff'), 3, 3.5, -6, 2.2, 0.5, 0.08); sol(3, -6, 3.6, 2); st('air-hockey', 'Air Hockey', 'You against the house drummer. First to seven.', 3, -3.9);
    B('box', M('#c9a06a', null, 0.85), 15.3, 0.12, -3, 2, 0.06, 17); B('box', dark, 14.2, 0.2, -3, 0.2, 0.3, 17); B('box', M('#000000', '#ff4fa3'), 14.2, 0.37, -3, 0.06, 0.04, 17);
    for (var p = 0; p < 10; p++) { var rw = p < 4 ? 0 : p < 7 ? 1 : p < 9 ? 2 : 3, ix = p < 4 ? p : p < 7 ? p - 4 : p < 9 ? p - 7 : 0; B('cylinder', M('#f4f6f8', null, 0.8), 15.3 + (ix - (3 - rw) / 2) * 0.36, 0.38, -11 + rw * 0.32, 0.14, 0.46, 0.14); }
    B('sphere', M('#2f6fd8', null, 0.95), 15.3, 0.33, 5.2, 0.36, 0.36, 0.36); B('box', sign('Bowling', '#ff4fa3'), 15.3, 3.6, -11.6, 2.2, 0.6, 0.08); sol(15.3, -3.4, 2, 16); st('bowling', 'Bowling', 'Ten frames on a neon lane, scored the real way.', 15.3, 7);
    B('box', dark, 10.5, 0.55, -8, 1.7, 1.1, 4.4); B('box', M('#c9a06a', null, 0.8), 10.5, 1.13, -7.6, 1.4, 0.05, 3.4, [-6, 0, 0]); B('box', dark, 10.5, 2.1, -10, 1.7, 2, 0.4);
    [[0, 2.7, 0.5, '#ffd23f'], [0, 2.1, 0.75, '#ff4fa3'], [0, 1.6, 1.0, '#39c6ff']].forEach(function (r) { B('torus', M('#000000', r[3]), 10.5, r[1], -9.75, r[2], 0.5, r[2], [90, 0, 0]); });
    B('box', sign('Skee-Ball Speakers', '#ffd23f'), 10.5, 3.4, -9.8, 1.8, 0.45, 0.08); sol(10.5, -8, 1.7, 4.4); st('skee-ball', 'Skee-Ball Speakers', 'Nine balls up the lane into the speaker rings.', 10.5, -4.9);
    B('cylinder', T(function (g) { g.fillStyle = '#111'; g.fillRect(0, 0, 64, 64); for (var r = 30; r > 2; r -= 7) { g.fillStyle = (r / 7 | 0) % 2 ? '#c8322c' : '#f4f6f8'; g.beginPath(); g.arc(32, 32, r, 0, 7); g.fill(); } g.fillStyle = '#7dff8a'; g.beginPath(); g.arc(32, 32, 3, 0, 7); g.fill(); }, 64, 64, 1.3), 17.3, 2.2, 11, 1.5, 0.1, 1.5, [0, 0, 90]); B('box', sign('Darts', '#7dff8a'), 17.35, 3.4, 11, 0.06, 0.45, 1.6); st('darts', 'Darts', 'Doubles, trebles and the bull. Your hand sways.', 14.6, 11);
    B('box', M('#1f7a4a'), 5, 0.16, 3, 5.4, 0.12, 2.4); B('cylinder', M('#000000'), 7, 0.23, 3, 0.3, 0.02, 0.3); B('cylinder', chrome, 7, 0.9, 3, 0.04, 1.4, 0.04); B('box', M('#000000', '#ff4fa3'), 7.2, 1.45, 3, 0.4, 0.26, 0.02); B('box', dark, 5.4, 0.3, 2.4, 0.5, 0.36, 0.5); B('box', sign('Backstage Putt', '#7dff8a'), 5, 3.4, 3, 2.2, 0.5, 0.08); st('backstage-putt', 'Backstage Putt', 'Nine holes of putt-putt around amps and drums.', 2.6, 5);
    [[8.6, 8], [8.6, 12]].forEach(function (b, i) { B('box', M('#c9a06a', null, 0.5), b[0], 0.3, b[1], 1.1, 0.06, 2, [i ? 12 : -12, 0, 0]); B('cylinder', M('#000000'), b[0], 0.37, b[1] + (i ? 0.45 : -0.45), 0.34, 0.02, 0.34, [i ? 12 : -12, 0, 0]); }); B('box', M('#c8322c'), 9.2, 0.42, 8.4, 0.3, 0.1, 0.3); B('box', sign('Cornhole', '#ff8a3d'), 8.6, 3.4, 10, 2, 0.5, 0.08); st('cornhole', 'Cornhole', 'In the hole is three, on the board is one.', 6.6, 10);
    B('box', M('#7a2a22'), -15.4, 0.55, 8, 2.4, 1.1, 4); B('box', M('#3a1d14'), -16.6, 2.2, 8, 0.4, 2.2, 4); for (var cn = 0; cn < 8; cn++) B('cylinder', chrome, -16.3, 1.75 + (cn % 2) * 0.9, 6.5 + (cn >> 1) * 1, 0.26, 0.36, 0.26); B('box', sign('Tin Can Gallery', '#ffd23f'), -16.3, 3.7, 8, 0.06, 0.5, 2.6); sol(-15.4, 8, 2.4, 4); st('tin-can-gallery', 'Tin Can Gallery', 'A county-fair booth: pop the tin targets.', -12.8, 8);
    B('box', dark, -8, 0.5, 11, 1.6, 1, 1.6); var gl = M('#9fd8ff', null, 0.95); gl.opacity = 0.25; gl.blendType = pc.BLEND_NORMAL; gl.depthWrite = false; gl.update(); B('box', gl, -8, 1.75, 11, 1.5, 1.5, 1.5); B('box', dark, -8, 2.6, 11, 1.6, 0.2, 1.6); for (var cp = 0; cp < 9; cp++) B('sphere', M(NE[cp % 6]), -8.4 + (cp % 3) * 0.4, 1.12, 10.6 + Math.floor(cp / 3) * 0.4, 0.32, 0.32, 0.32); B('cylinder', chrome, -8, 2.2, 11, 0.04, 0.7, 0.04); B('box', sign('Claw Machine', '#ff4fa3'), -8, 2.95, 11.5, 1.6, 0.4, 0.6); sol(-8, 11, 1.6, 1.6); st('claw-machine', 'Claw Machine', 'Ten grabs at merch capsules. This claw never cheats.', -8, 13);
    B('cylinder', dark, 0, 0.6, 8, 0.5, 1.2, 0.5); B('box', T(function (g) { g.fillStyle = '#0a0c14'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#ffd23f'; g.font = '900 26px Arial'; g.textAlign = 'center'; g.fillText('ALL', 64, 48); g.fillText('GAMES', 64, 86); }, 128, 128, 2), 0, 1.5, 8, 1.2, 0.9, 0.1, [-15, 0, 0]); sol(0, 8, 0.8, 0.8); st('menu', 'All Arcade Games', 'The full menu: every game in the Center Stage HQ arcade.', 0, 9.9);
    ST.forEach(function (s) { s.x += X; s.z += Z; }); SOL.forEach(function (s) { s[0] += X; s[1] += X; s[2] += Z; s[3] += Z; });
    return { x: X, z: Z, w: 34, d: 30, n: 'ARC' };
  }
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:7;user-select:none;-webkit-user-select:none'; document.body.appendChild(ui);
  var actB = document.createElement('div'); actB.style.cssText = 'position:absolute;pointer-events:auto;right:10px;bottom:40px;background:#ffd23f;color:#111;border-radius:12px;padding:10px 14px;font-weight:800;font-size:16px;display:none'; ui.appendChild(actB);
  var card = document.createElement('div'); card.style.cssText = 'position:absolute;pointer-events:auto;left:50%;top:50%;transform:translate(-50%,-50%);width:min(88vw,360px);background:#0f1320;color:#fff;border:1px solid #b98cff;border-radius:16px;padding:16px;display:none'; ui.appendChild(card);
  var cur = null;
  actB.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); if (cur === 'exit') { var P = v.P; P.x = P.back.x; P.z = P.back.z; P.room = null; room = null; P.goal = null; save(); } else if (cur) { card.innerHTML = '<div style="font-size:10px;font-weight:800;letter-spacing:1px;color:#b98cff">ARCADE 3050 &middot; CENTER STAGE HQ</div><div style="font-size:22px;font-weight:900;margin:6px 0">' + cur.n + '</div><div style="font-size:14px;line-height:1.45;opacity:.9">' + cur.b + '</div><a href="' + APP + cur.id + '" target="_blank" rel="noopener" style="display:block;margin-top:14px;text-align:center;padding:12px;border-radius:10px;font-weight:900;background:#ffd23f;color:#111;text-decoration:none">Play in the CSHQ app</a><div style="font-size:11px;opacity:.65;margin-top:8px">Opens the real game in the Center Stage HQ app in a new tab. Close that tab to come back here.</div><div data-x="1" style="margin-top:10px;text-align:center;padding:9px;border-radius:10px;font-weight:800;background:#39c6ff;color:#04121c">Back to the arcade</div>'; card.style.display = 'block'; } });
  card.addEventListener('pointerdown', function (e) { e.stopPropagation(); }); card.addEventListener('click', function (e) { if (e.target.dataset.x) card.style.display = 'none'; else if (e.target.tagName === 'A') save(); });
  function save() { try { var P = v.P; localStorage.setItem('ville3', JSON.stringify({ t: Date.now(), x: P.room ? P.back.x : P.x, z: P.room ? P.back.z : P.z, a: room ? 1 : 0, ax: P.x, az: P.z })); } catch (e) { } }
  function enter(P) { if (!built) built = build(); if (!P.back) P.back = { x: P.x, z: P.z }; P.room = built; room = built; P.x = built.x; P.z = built.z + 12.5; P.goal = null; v.Z.yaw = 0; lx = P.x; lz = P.z; }
  app.on('update', function (dt) {
    if (!v) { v = window.__v; world = app.root.findByName('VilleWorld'); if (!v || !world) { v = null; return; } }
    var P = v.P;
    if (!done) { done = true; try { var s = JSON.parse(localStorage.getItem('ville3') || 'null'); if (s && Date.now() - s.t < 432e5) { P.x = s.x; P.z = s.z; if (s.a) { P.back = { x: s.x, z: s.z }; enter(P); P.x = s.ax; P.z = s.az; lx = P.x; lz = P.z; } } } catch (e) { } }
    if (P.room && P.room.n === 'Arcade 3050') enter(P);
    if (room && P.room !== room) room = null;
    svT += dt; if (svT > 2) { svT = 0; save(); }
    var lab = '';
    if (room) {
      for (var i = 0; i < SOL.length; i++) { var b = SOL[i]; if (P.x > b[0] && P.x < b[1] && P.z > b[2] && P.z < b[3]) { P.x = lx; P.z = lz; P.goal = null; break; } }
      lx = P.x; lz = P.z; cur = null;
      if (card.style.display === 'none') {
        if (Math.hypot(P.x - room.x, P.z - (room.z + 14.2)) < 2.4) { cur = 'exit'; lab = 'Exit to The Ville'; }
        else { var bd = 2.3; ST.forEach(function (s) { var d = Math.hypot(P.x - s.x, P.z - s.z); if (d < bd) { bd = d; cur = s; } }); if (cur) lab = (cur.id === 'menu' ? 'See ' : 'Play ') + cur.n; }
      }
    }
    if (lab !== actB.lab) { actB.lab = lab; actB.style.display = lab ? 'block' : 'none'; actB.textContent = lab; }
  });
})();
