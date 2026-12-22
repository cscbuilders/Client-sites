/* Builds one walk-in 3D control room from one entry of studios.json. Used by The Ville and by the BRAIN Studio page.
   VilleRoom.build(app, studio, { views: 'folder/' }) returns { root, w, d, desk, solid(x, z), update(dt), destroy() } */
(function () {
  if (window.VilleRoom) return;
  var TX = {};
  function rnd(s) { var x = 7; for (var i = 0; i < s.length; i++) x = (x * 31 + s.charCodeAt(i)) | 0; return function () { x = Math.imul(x ^ x >>> 15, 2246822519) + 1 | 0; return (x >>> 0) / 4294967296; }; }
  function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }); }
  function mix(a, b, t) { a = rgb(a); b = rgb(b); return '#' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0'); }).join(''); }
  function col(h) { return new pc.Color().fromString(h); }
  function cvs(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  // colour and normal maps for a surface, drawn once per pattern and colour
  function surf(app, kind, hex) {
    var key = kind + hex; if (TX[key]) return TX[key];
    var N = 512, a = cvs(N, N), b = cvs(N, N), g = a.getContext('2d'), h = b.getContext('2d'), r = rnd(key), i, j;
    function R(x, y, w, ht, lum, z) { g.fillStyle = lum < 0 ? mix(hex, '#000000', -lum) : mix(hex, '#ffffff', lum); g.fillRect(x, y, w, ht); z = Math.round(z * 255); h.fillStyle = 'rgb(' + z + ',' + z + ',' + z + ')'; h.fillRect(x, y, w, ht); }
    function v() { return r() * 0.24 - 0.14; }
    R(0, 0, N, N, 0, 0.5);
    if (kind === 'slat') { R(0, 0, N, N, -0.72, 0); for (i = 0; i < 8; i++) R(i * 64 + 7, 0, 46, N, v(), 0.9); }
    if (kind === 'plank' || kind === 'floor') { for (i = 0; i < 8; i++) { var o = r() * N; R(0, i * 64, N, 64, -0.6, 0); R(0, i * 64 + 2, N, 60, v(), 0.8); R(o, i * 64, 3, 64, -0.6, 0); R(o + 3, i * 64 + 2, N, 60, v(), 0.8); } }
    if (kind === 'brick') { R(0, 0, N, N, 0.42, 0.2); for (i = 0; i < 16; i++) for (j = -1; j < 5; j++) R(j * 128 + (i % 2 ? 64 : 0) + 3, i * 32 + 3, 122, 26, v() * 1.6, 0.8 + r() * 0.15); }
    if (kind === 'stone') { R(0, 0, N, N, -0.5, 0); for (i = 0; i < 5; i++) { var x = -r() * 90; while (x < N) { var w = 90 + r() * 110; R(x + 4, i * 102.4 + 4, w - 7, 95, v() * 1.7, 0.7 + r() * 0.25); x += w; } } }
    if (kind === 'tile') { R(0, 0, N, N, -0.45, 0); for (i = 0; i < 8; i++) for (j = 0; j < 8; j++) R(i * 64 + 2, j * 64 + 2, 60, 60, v() * 0.7, 0.85); }
    if (kind === 'panel' || kind === 'deco') { R(0, 0, N, N, -0.12, 0.7); for (i = 0; i < 2; i++) { R(i * 256 + 26, 26, 204, 460, -0.45, 0.2); R(i * 256 + 34, 34, 188, 444, 0.05, 0.85); for (j = 0; j < 3 && kind === 'deco'; j++) R(i * 256 + 64 + j * 22, 70 + j * 40, 128 - j * 44, 380 - j * 40, j % 2 ? 0.16 : -0.14, 0.5 + j * 0.2); } }
    if (kind === 'concrete') { R(0, 0, 4, N, -0.45, 0); R(0, 254, N, 4, -0.45, 0);[[60, 60], [452, 60], [60, 452], [452, 452]].forEach(function (p) { R(p[0] - 7, p[1] - 7, 14, 14, -0.5, 0.1); }); }
    var wood = /slat|plank|floor/.test(kind), A = g.getImageData(0, 0, N, N), H = h.getImageData(0, 0, N, N), hf = new Float32Array(N * N), run = 0, blot = [], q;
    for (i = 0; i < 33 * 33; i++) blot.push(r());
    for (i = 0; i < N * N; i++) {
      var X = i % N, Y = i / N | 0; q = blot[(Y >> 4) * 33 + (X >> 4)]; var q2 = blot[(Y >> 4) * 33 + (X >> 4) + 1], q3 = blot[((Y >> 4) + 1) * 33 + (X >> 4)], fx = (X & 15) / 16, fy = (Y & 15) / 16, bl = q + (q2 - q) * fx * (1 - fy) + (q3 - q) * fy * (1 - fx);
      var gr = wood ? (kind === 'slat' ? Math.sin(X * 0.9 + Math.sin(Y * 0.02 + X * 0.1) * 3) : Math.sin(Y * 0.8 + Math.sin(X * 0.02 + Y * 0.1) * 3)) * 0.5 : 0, n = (r() - 0.5) * (wood ? 9 : 20) + gr * 11 + (bl - 0.5) * (kind === 'tile' ? 6 : 34);
      for (j = 0; j < 3; j++) A.data[i * 4 + j] += n; hf[i] = H.data[i * 4] / 255 * 3 + n * (wood ? 0.012 : 0.018);
    }
    g.putImageData(A, 0, 0);
    for (i = 0; i < N * N; i++) { X = i % N; Y = i / N | 0; var dx = hf[Y * N + (X + 1) % N] - hf[Y * N + (X + N - 1) % N], dy = hf[((Y + 1) % N) * N + X] - hf[((Y + N - 1) % N) * N + X], l = 1 / Math.sqrt(dx * dx + dy * dy + 1); H.data[i * 4] = (-dx * l * 0.5 + 0.5) * 255; H.data[i * 4 + 1] = (dy * l * 0.5 + 0.5) * 255; H.data[i * 4 + 2] = (l * 0.5 + 0.5) * 255; }
    h.putImageData(H, 0, 0);
    return TX[key] = [tex(app, a, true), tex(app, b)];
  }
  function tex(app, src, srgb) { var t = new pc.Texture(app.graphicsDevice, { width: src.width, height: src.height, format: srgb ? pc.PIXELFORMAT_SRGBA8 : pc.PIXELFORMAT_RGBA8, mipmaps: true, anisotropy: 8, addressU: pc.ADDRESS_REPEAT, addressV: pc.ADDRESS_REPEAT }); t.setSource(src); return t; }

  function build(app, s, opt) {
    var lights = [], YO = 0, W = 11, D = 9.5, HT = 3.7, root = new pc.Entity('StudioRoom'), own = [], mats = {}, needles = [], tm = 0, ac = s.accent, r = rnd(s.id);
    var grp = app.batcher.addGroup('room-' + s.id + Date.now(), false, 60);
    function keep(m) { own.push(m); return m; }
    function M(hex, gloss, metal, glow) { var k = [hex, gloss, metal, glow].join(); if (mats[k]) return mats[k]; var m = keep(new pc.StandardMaterial()); m.diffuse = col(hex); m.useMetalness = true; m.metalness = metal || 0; m.gloss = gloss || 0.3; if (glow) { m.emissive = col(hex); m.emissiveIntensity = glow; } m.update(); return mats[k] = m; }
    function T(kind, hex, u, v, gloss) { var m = keep(new pc.StandardMaterial()), t = surf(app, kind, hex); m.diffuseMap = t[0]; m.normalMap = t[1]; m.bumpiness = 1; m.useMetalness = true; m.metalness = 0; m.gloss = gloss || 0.25;[m.diffuseMapTiling, m.normalMapTiling].forEach(function (q) { q.set(u, v); }); m.diffuseMapTiling = new pc.Vec2(u, v); m.normalMapTiling = new pc.Vec2(u, v); m.update(); return m; }
    function P(c, glow, op) { var m = keep(new pc.StandardMaterial()), t = tex(app, c, true); own.push(t); m.diffuse = new pc.Color(0, 0, 0); m.emissive = new pc.Color(1, 1, 1); m.emissiveMap = t; m.emissiveIntensity = glow || 1; m.gloss = 0.7; m.update(); return m; }
    var ringMesh = pc.Mesh.fromGeometry(app.graphicsDevice, new pc.TorusGeometry({ tubeRadius: 0.028, ringRadius: 0.485, segments: 28, sides: 8 }));
    function b(t, m, x, y, z, sx, sy, sz, rx, ry, rz, par, live) { var e = new pc.Entity(), o = { castShadows: t !== 'plane', receiveShadows: true, batchGroupId: live ? -1 : grp.id }; if (t === 'torus') { o.meshInstances = [new pc.MeshInstance(ringMesh, m)]; if (sy > 1) sy = sx; } else { o.type = t; o.material = m; } e.addComponent('render', o); e.setLocalPosition(x, par ? y : y + YO, z); e.setLocalScale(sx, sy, sz); if (rx || ry || rz) e.setLocalEulerAngles(rx || 0, ry || 0, rz || 0); (par || root).addChild(e); return e; }
    var dark = M('#15120f', 0.45), chrome = M('#c9c6c0', 0.8, 1), trim = M(mix(s.wall, '#000000', 0.55), 0.4), acc = M(ac, 0.6, 0.55), warm = M('#ffd9a0', 0.5, 0, 3), cream = M('#efe6d6', 0.35);

    /* shell */
    var win = s.view !== 'live', big = /mountain|sea|skyline|desert|snow/.test(s.view), ww = big ? 8.4 : 6.2, y0 = 1.25, y1 = big ? 3.15 : 2.85, sw = (W - ww) / 2;
    b('box', T('floor', s.floor, 5, 5, 0.55), 0, -0.05, 0, W, 0.1, D);
    b('box', T(s.pattern === 'slat' ? 'slat' : 'plaster', mix(s.wall, s.light ? '#ffffff' : '#000000', s.light ? 0.4 : 0.5), 5, 5, 0.15), 0, HT + 0.05, 0, W, 0.1, D);
    var side = T(s.pattern, s.wall, D / 2.2, HT / 2.2), back = T(s.pattern, s.wall, W / 2.2, HT / 2.2);
    b('box', side, -W / 2 - 0.1, HT / 2, 0, 0.2, HT, D); b('box', side, W / 2 + 0.1, HT / 2, 0, 0.2, HT, D); b('box', back, 0, HT / 2, D / 2 + 0.1, W, HT, 0.2);
    var fz = -D / 2 - 0.1, fs = T(s.pattern, s.wall, sw / 2.2, HT / 2.2);
    b('box', fs, -W / 2 + sw / 2, HT / 2, fz, sw, HT, 0.2); b('box', fs, W / 2 - sw / 2, HT / 2, fz, sw, HT, 0.2);
    b('box', T(s.pattern, s.wall, ww / 2.2, y0 / 2.2), 0, y0 / 2, fz, ww, y0, 0.2); b('box', T(s.pattern, s.wall, ww / 2.2, (HT - y1) / 2.2), 0, (y1 + HT) / 2, fz, ww, HT - y1, 0.2);
    [-W / 2 + 0.03, W / 2 - 0.03].forEach(function (x) { b('box', trim, x, 0.09, 0, 0.05, 0.18, D); }); b('box', trim, 0, 0.09, D / 2 - 0.03, W, 0.18, 0.05);
    /* window */
    var fm = s.pattern === 'plaster' || s.light ? M('#5b4634', 0.4) : trim, wh = y1 - y0, wy = (y0 + y1) / 2;
    b('box', fm, 0, y0, fz + 0.06, ww + 0.2, 0.12, 0.4); b('box', fm, 0, y1, fz + 0.06, ww + 0.2, 0.12, 0.34);[-ww / 2, ww / 2].forEach(function (x) { b('box', fm, x, wy, fz + 0.06, 0.12, wh, 0.34); });
    if (s.view === 'porthole') { b('box', side, 0, wy, fz + 0.02, ww, wh, 0.14);[-2, 0, 2].forEach(function (x) { b('cylinder', dark, x, wy, fz + 0.1, 1.42, 0.05, 1.42, 90); b('torus', acc, x, wy, fz + 0.14, 1.5, 1.6, 1.5, 90); }); }
    else if (win)[-1, 1].forEach(function (k) { b('box', fm, k * ww / 6, wy, fz + 0.06, 0.07, wh, 0.12); });
    if (/arch|vault/.test(s.ceiling))[-1, 0, 1].forEach(function (k) { b('torus', M(mix(s.wall, '#000000', 0.25), 0.3), k * ww / 3, y1 - 0.02, fz + 0.1, ww / 3, 1.01, ww / 3, 90); });
    if (win) {
      var im = new Image(); im.crossOrigin = 'anonymous'; im.onload = function () {
        if (dead) return; var c = cvs(1024, 512); c.getContext('2d').drawImage(im, 0, 0, 1024, 512); var m = P(c, s.view === 'night' || s.view === 'stars' ? 1.2 : 1.05);
        if (s.view === 'porthole')[-2, 0, 2].forEach(function (x) { b('cylinder', m, x, wy, fz + 0.14, 1.32, 0.02, 1.32, 90, 0, 0, 0, 1); }); else b('plane', m, 0, wy + 0.15, fz - 1.6, ww * 1.5, 1, wh * 1.75, 90, 0, 0, 0, 1);
      }; im.src = opt.views + s.view + '.jpg';
      b('box', M('#0c0b0a', 0.1), -ww * 0.75 - 0.05, wy, fz - 0.9, 0.05, 6, 1.8);
    } else liveRoom();
    function liveRoom() {
      YO = 0.95; var z = fz - 0.1; var w2 = T(s.pattern, mix(s.wall, '#000000', 0.15), 4, 1.7);
      b('box', T('floor', mix(s.floor, '#000000', 0.1), 4, 3, 0.5), 0, -0.05, z - 2.6, W, 0.1, 5); b('box', w2, 0, HT / 2, z - 5, W, HT, 0.1); b('box', w2, -W / 2, HT / 2, z - 2.6, 0.1, HT, 5); b('box', w2, W / 2, HT / 2, z - 2.6, 0.1, HT, 5); 
      b('cylinder', T('panel', mix(ac, '#3a1410', 0.6), 3, 3, 0.1), 0, 0.02, z - 2.9, 3.6, 0.03, 3.6); kit(0, 0, z - 2.9);
      amp(-3.2, z - 3.6, 25); amp(3.3, z - 3.7, -25); mic(-1.9, z - 1.9); mic(2.0, z - 1.8);
      light(0, 3.4, z - 1.6, '#ffdcb4', 3.2, 8); YO = 0;
    }
    function kit(x, y, z) {
      var sh = M(ac, 0.75, 0.25), hd = cream; function dr(a, h, dx, dy, dz, tilt) { b('cylinder', sh, x + dx, y + dy, z + dz, a, h, a, tilt || 0); b('cylinder', hd, x + dx, y + dy + (tilt === 90 ? 0 : h / 2 + 0.005), z + dz + (tilt === 90 ? h / 2 + 0.005 : 0), a * 0.96, 0.02, a * 0.96, tilt || 0); b('torus', chrome, x + dx, y + dy + (tilt === 90 ? 0 : h / 2), z + dz + (tilt === 90 ? h / 2 : 0), a * 1.02, 0.5, a * 1.02, tilt || 0); }
      dr(0.62, 0.42, 0, 0.34, 0.1, 90); dr(0.32, 0.24, -0.2, 0.86, 0.05); dr(0.34, 0.26, 0.22, 0.86, 0.05); dr(0.42, 0.4, 0.62, 0.42, -0.25); dr(0.36, 0.15, -0.55, 0.62, -0.2);
      [[-0.85, 0.9, -0.05, 0.36], [-0.7, 1.35, 0.15, 0.46], [0.75, 1.38, 0.12, 0.52]].forEach(function (q) { b('cylinder', chrome, x + q[0], y + q[1] / 2, z + q[2], 0.03, q[1], 0.03); b('cylinder', M('#d9a63c', 0.85, 1), x + q[0], y + q[1], z + q[2], q[3], 0.012, q[3], 8, 0, 6); });
    }
    function amp(x, z, ry) { var e = new pc.Entity(); e.setLocalPosition(x, YO, z); e.setLocalEulerAngles(0, ry, 0); root.addChild(e); b('box', dark, 0, 0.42, 0, 0.8, 0.8, 0.4, 0, 0, 0, e); b('box', T('panel', '#7a6a50', 5, 5, 0.1), 0, 0.36, 0.2, 0.7, 0.56, 0.02, 0, 0, 0, e); b('box', acc, 0, 0.73, 0.2, 0.7, 0.1, 0.02, 0, 0, 0, e); for (var i = 0; i < 6; i++) b('cylinder', dark, -0.26 + i * 0.09, 0.73, 0.22, 0.04, 0.03, 0.04, 90, 0, 0, e); b('sphere', M('#ff4a3a', 0.5, 0, 4), 0.28, 0.73, 0.22, 0.03, 0.03, 0.03, 0, 0, 0, e); }
    function mic(x, z) { b('cylinder', dark, x, 0.02, z, 0.36, 0.03, 0.36); b('cylinder', chrome, x, 0.75, z, 0.025, 1.45, 0.025); b('cylinder', M('#b9b4aa', 0.6, 0.9), x, 1.5, z, 0.09, 0.22, 0.09); b('cylinder', dark, x, 1.5, z + 0.14, 0.2, 0.01, 0.2, 90); }

    /* ceiling */
    var bm = T('plank', mix(s.wall, '#000000', 0.42), 3, 0.3); var i, k;
    if (/beam|truss/.test(s.ceiling)) for (i = -2; i <= 2; i++) b('box', bm, i * 2.2, HT - 0.12, 0, 0.24, 0.26, D);
    if (s.ceiling === 'truss') for (i = -1; i <= 1; i++) { b('box', bm, 0, HT - 0.42, i * 3, W, 0.2, 0.2); }
    if (s.ceiling === 'curve') for (i = -4; i <= 4; i++) for (k = -5; k <= 5; k++) b('box', k % 2 ? bm : acc, k * 1, HT - 0.05 - k * k * 0.022, i * 1.05, 1.03, 0.05, 0.3, 0, 0, -k * 2.5);
    if (s.ceiling === 'vault') for (i = -1; i <= 1; i++) for (k = 0; k < 13; k++) { var an = k / 12 * Math.PI; b('box', M(mix(s.wall, '#ffffff', 0.1), 0.2), Math.cos(an) * W / 2 * 0.98, 2.35 + Math.sin(an) * 1.25, i * 3.1, 0.3, 1.32, 0.3, 0, 0, Math.atan2(Math.cos(an) * 1.25, -Math.sin(an) * W / 2) * 57.3 + 90); }
    if (s.ceiling === 'thatch') for (i = 0; i < 46; i++) b('cone', M(mix('#a97f45', '#5e4020', r() * 0.6), 0.1), (i % 23 - 11) * 0.48, HT - 0.18, i < 23 ? -3.6 : 3.8, 0.55, 0.6, 0.9, 180);
    for (i = -1; i <= 1; i++) for (k = -1; k <= 1; k += 2) { b('cylinder', dark, i * 3, HT - 0.04 - (/beam|truss/.test(s.ceiling) ? 0.5 : 0), k * 2.2, 0.2, 0.08, 0.2); b('sphere', warm, i * 3, HT - 0.09 - (/beam|truss/.test(s.ceiling) ? 0.5 : 0), k * 2.2, 0.13, 0.05, 0.13); }

    /* console */
    var ci = ['British 73', 'British 4K', 'American 5', 'Clean'].indexOf(s.console), body = ({ 'moon-studio': '#4b2a78', 'voltage-playground': '#6d9cbd', 'sound-pantry': '#dccba3', 'east-and-west-room': '#9aa2a8', 'ocean-cathedral': '#7c4d1c' })[s.id] || ['#3f4b53', '#1e1f23', '#1d3354', '#cfcfcb'][ci];
    var kc = [['#b8291f', '#d8d4cc', '#3a5f8a'], ['#d9a52e', '#3f8f5a', '#b8432f'], ['#4a8be0', '#e8e6e0', '#4a8be0'], ['#8b9196', '#555a5e', '#8b9196']][ci], CZ = -1.55, CW = 4.8, n = 24, desk = new pc.Entity(); desk.setLocalPosition(0, 0, CZ); root.addChild(desk);
    var wd = T('plank', mix(s.pattern === 'concrete' ? '#5a3a22' : s.wall, '#2a1408', 0.35), 2, 1, 0.6), bd = M(body, 0.5, 0.35);
    b('box', bd, 0, 0.62, 0, CW, 0.3, 1.15, 9, 0, 0, desk); b('box', dark, 0, 0.3, -0.2, CW - 0.4, 0.5, 0.6, 0, 0, 0, desk);[-1, 1].forEach(function (q) { b('box', wd, q * (CW / 2 + 0.06), 0.6, 0, 0.12, 0.62, 1.3, 9, 0, 0, desk); }); b('box', wd, 0, 0.66, 0.66, CW + 0.24, 0.09, 0.2, 0, 0, 0, desk);
    b('box', bd, 0, 0.98, -0.62, CW, 0.42, 0.26, -14, 0, 0, desk);
    var face = cvs(256, 160), fg = face.getContext('2d'); fg.fillStyle = '#ffdf9c'; fg.fillRect(0, 0, 256, 160); fg.strokeStyle = '#3a1d08'; fg.lineWidth = 5; fg.beginPath(); fg.arc(128, 175, 118, -2.45, -0.95); fg.stroke(); fg.strokeStyle = '#c22b12'; fg.lineWidth = 9; fg.beginPath(); fg.arc(128, 175, 118, -1.25, -0.7); fg.stroke(); fg.fillStyle = '#3a1d08'; fg.font = '700 30px Arial'; fg.textAlign = 'center'; fg.fillText('VU', 128, 128);
    var vu = P(face, 1.15);
    for (i = 0; i < 8; i++) { var vx = -CW / 2 + 0.55 + i * (CW - 1.1) / 7; b('box', dark, vx, 1.0, -0.51, 0.44, 0.3, 0.05, -14, 0, 0, desk); b('plane', vu, vx, 1.0, -0.475, 0.38, 1, 0.24, 76, 0, 0, desk); var nd = new pc.Entity(); nd.setLocalPosition(vx, 0.9, -0.435); desk.addChild(nd); b('box', M('#1b0d04', 0.2), 0, 0.09, 0, 0.007, 0.17, 0.004, 0, 0, 0, nd, 1); needles.push([nd, i]); }
    var sl = Math.tan(9 * Math.PI / 180);
    for (i = 0; i < n; i++) {
      var x = -CW / 2 + 0.17 + i * (CW - 0.34) / (n - 1); function top(z) { return 0.775 - z * sl; }
      for (k = 0; k < 6; k++) b(ci === 2 ? 'box' : 'cylinder', M(kc[k % 3], 0.6, 0.1), x, top(-0.45 + k * 0.1) + 0.02, -0.45 + k * 0.1, 0.05, 0.05, 0.05, 9, r() * 90, 0, desk);
      b('box', dark, x, top(0.32) + 0.003, 0.32, 0.016, 0.008, 0.36, 9, 0, 0, desk); var fd = 0.2 + r() * 0.22; b('box', ci === 1 ? dark : ci === 2 ? M('#3f7fd0', 0.6) : cream, x, top(fd) + 0.03, fd, 0.06, 0.045, 0.1, 9, 0, 0, desk); b('box', M(ci === 1 ? kc[i % 3] : '#c8352c', 0.5), x, top(fd) + 0.054, fd, 0.062, 0.004, 0.014, 9, 0, 0, desk);
      b('box', M(i % 5 === 1 ? '#ff4a36' : i % 3 ? '#5fd86a' : '#ffc94d', 0.4, 0, i % 5 === 1 || i % 2 ? 2.5 : 0.15), x, top(0.11) + 0.012, 0.11, 0.035, 0.015, 0.02, 9, 0, 0, desk);
      if (i % 8 === 0 && i) b('box', acc, x - 0.095, top(0) + 0.004, 0, 0.012, 0.012, 1.1, 9, 0, 0, desk);
    }
    /* screen and speakers */
    var sc = cvs(1024, 400), q = sc.getContext('2d'); q.fillStyle = '#121110'; q.fillRect(0, 0, 1024, 400);['#c8743c', '#9a6bc0', '#c9a13b', '#4c93b8', '#d25a6a', '#6da36a', '#c8743c', '#d25a6a'].forEach(function (c, j) { q.fillStyle = '#2a2623'; q.fillRect(0, j * 50 + 2, 150, 46); q.fillStyle = '#e9e0d2'; q.font = '600 20px Arial'; q.fillText(['Drums', 'Bass', 'Guitars', 'Keys', 'Vocals', 'Effects', 'Room', 'Harmony'][j], 14, j * 50 + 32); q.fillStyle = c; for (var X = 158; X < 1024; X += 4) { var h = 3 + r() * 20 * (Math.sin(X * 0.012 + j) > -0.55 ? 1 : 0.15); q.fillRect(X, j * 50 + 25 - h, 3, h * 2); } }); q.fillStyle = '#ff4a36'; q.fillRect(560, 0, 4, 400);
    b('box', dark, 0, 1.36, -0.78, 1.5, 0.62, 0.04, -4, 0, 0, desk); b('plane', P(sc, 1.05), 0, 1.36, -0.755, 1.44, 1, 0.56, 86, 0, 0, desk);
    [-1, 1].forEach(function (g) { var e = new pc.Entity(); e.setLocalPosition(g * 1.45, 1.42, -0.72); e.setLocalEulerAngles(0, -g * 22, 0); desk.addChild(e); b('box', M('#1c1815', 0.5), 0, 0, 0, 0.36, 0.56, 0.32, 0, 0, 0, e); b('cylinder', M('#e4ddd0', 0.4), 0, -0.09, 0.165, 0.27, 0.02, 0.27, 90, 0, 0, e); b('sphere', dark, 0, -0.09, 0.17, 0.11, 0.11, 0.05, 0, 0, 0, e); b('cylinder', dark, 0, 0.17, 0.165, 0.11, 0.02, 0.11, 90, 0, 0, e); b('box', acc, 0, 0.27, 0.163, 0.3, 0.01, 0.01, 0, 0, 0, e); });
    /* chair */
    b('cylinder', dark, 0.95, 0.5, 0.35, 0.56, 0.12, 0.56); b('box', dark, 0.95, 0.88, 0.66, 0.5, 0.62, 0.1, 10); b('cylinder', chrome, 0.95, 0.25, 0.35, 0.06, 0.45, 0.06); for (i = 0; i < 5; i++) b('box', chrome, 0.95 + Math.cos(i * 1.257) * 0.15, 0.07, 0.35 + Math.sin(i * 1.257) * 0.15, 0.32, 0.035, 0.05, 0, -i * 72, 0);
    /* racks */
    function rack(x, z, ry) { var e = new pc.Entity(); e.setLocalPosition(x, 0, z); e.setLocalEulerAngles(0, ry, 0); root.addChild(e); b('box', wd, 0, 0.75, 0, 0.72, 1.5, 0.6, 0, 0, 0, e); b('box', dark, 0, 0.77, 0.29, 0.62, 1.34, 0.04, 0, 0, 0, e); var pal = ['#6b3532', '#3d434c', '#26476b', '#6a4522', '#5d625f', '#1d1d1f', '#746a58', mix(ac, '#1a1512', 0.5)]; for (var j = 0; j < 8; j++) { var y = 0.21 + j * 0.16; b('box', M(pal[Math.floor(r() * 8)], 0.55, 0.4), 0, y, 0.315, 0.58, 0.145, 0.02, 0, 0, 0, e); for (var t = 0; t < 4; t++) b('cylinder', t % 2 ? dark : chrome, -0.2 + t * 0.085, y, 0.335, 0.05, 0.03, 0.05, 90, 0, 0, e); if (j % 2) b('box', warm, 0.18, y, 0.327, 0.12, 0.07, 0.006, 0, 0, 0, e); else b('sphere', M('#ff5b3a', 0.4, 0, 4), 0.22, y, 0.33, 0.02, 0.02, 0.02, 0, 0, 0, e); } }
    rack(-3.35, -1.5, 58); rack(3.35, -1.5, -58);
    b('cylinder', T('plaster', mix(ac, s.floor, 0.6), 7, 7, 0.06), 0, 0.012, 0.5, 5.6, 0.02, 3.6);

    /* furniture and props */
    function grp2(x, z, ry, f) { var e = new pc.Entity(); e.setLocalPosition(x, 0, z); e.setLocalEulerAngles(0, ry, 0); root.addChild(e); f(function (t, m, a, c, d, u, v, w, rx, ryy, rz) { return b(t, m, a, c, d, u, v, w, rx, ryy, rz, e); }); }
    var PR = {
      sofa: function (B) { var l = M(s.light ? '#8a5a38' : '#6e3a20', 0.5); B('box', l, 0, 0.3, 0, 2.1, 0.32, 0.85); B('box', l, 0, 0.65, -0.35, 2.1, 0.6, 0.22, -8);[-1, 1].forEach(function (g) { B('box', l, g * 1.06, 0.42, 0, 0.2, 0.52, 0.9); B('box', M(ac, 0.2), g * 0.7, 0.62, -0.14, 0.42, 0.4, 0.14, -20, 0, g * 8); B('box', M(mix(mix('#6e3a20', '#ffffff', 0.08), '#000000', 0.05), 0.45), g * 0.5, 0.49, 0.04, 0.94, 0.12, 0.7); }); },
      lamps: function (B) { B('cylinder', dark, 0, 0.02, 0, 0.36, 0.04, 0.36); B('cylinder', acc, 0, 0.8, 0, 0.035, 1.55, 0.035); B('cylinder', M('#ffdca6', 0.2, 0, 1.6), 0, 1.68, 0, 0.44, 0.34, 0.44); },
      guitars: function (B) { [-0.45, 0.05, 0.55].forEach(function (x, j) { var g = M([ac, '#8f2a18', '#20314a'][j], 0.85, 0.05); B('cylinder', g, x, 0.42, 0, 0.4, 0.07, 0.36, 80); B('cylinder', g, x, 0.68, -0.04, 0.3, 0.07, 0.28, 80); B('box', M('#3a2112', 0.5), x, 1.05, -0.09, 0.05, 0.72, 0.03, -10); B('box', M('#5a3318', 0.6), x, 1.46, -0.16, 0.08, 0.17, 0.03, -10); B('box', chrome, x, 0.42, 0.045, 0.1, 0.03, 0.02, -10); B('cylinder', dark, x, 0.55, 0.02, 0.1, 0.075, 0.1, 80); }); B('box', dark, 0.05, 0.12, 0.05, 1.5, 0.05, 0.3); B('box', dark, 0.05, 0.85, -0.2, 1.5, 0.05, 0.06); },
      piano: function (B) { var k = M('#0d0c0c', 0.92); B('box', k, 0, 0.62, -0.1, 1.5, 0.85, 0.5); B('box', k, 0, 0.68, 0.28, 1.5, 0.08, 0.34); B('box', cream, 0, 0.73, 0.3, 1.36, 0.025, 0.24); for (var j = 0; j < 24; j++) if (j % 7 !== 2 && j % 7 !== 6) B('box', dark, -0.63 + j * 0.055, 0.755, 0.24, 0.024, 0.03, 0.13);[-0.68, 0.68].forEach(function (x) { B('box', k, x, 0.33, 0.3, 0.08, 0.66, 0.08); }); B('box', M('#5a2c18', 0.5), 0, 0.46, 0.85, 0.8, 0.08, 0.34);[-0.32, 0.32].forEach(function (x) { B('box', k, x, 0.21, 0.85, 0.05, 0.42, 0.28); }); },
      hearth: function (B) { var m = T('stone', '#8a8078', 1, 1.4); B('box', m, -0.72, 0.9, 0, 0.5, 1.8, 0.6); B('box', m, 0.72, 0.9, 0, 0.5, 1.8, 0.6); B('box', m, 0, 2.5, 0, 1.94, 1.7, 0.6); B('box', M('#0a0807', 0.1), 0, 0.8, -0.2, 1, 1.7, 0.1); B('box', M('#4a2c18', 0.4), 0, 1.68, 0.12, 2.2, 0.14, 0.7);[-0.2, 0.05, 0.25].forEach(function (x, j) { B('cylinder', M('#3a2214', 0.1), x, 0.14, 0, 0.13, 0.7, 0.13, 0, j * 40, 84); B('cone', M(['#ff7a1e', '#ffb03a', '#ff5a14'][j], 0.1, 0, 3), x, 0.42 + j * 0.03, 0, 0.24, 0.5, 0.2); }); },
      candles: function (B) { B('box', wd, 0, 0.4, 0, 1.1, 0.8, 0.4);[-0.4, -0.15, 0.12, 0.38].forEach(function (x, j) { var h = 0.16 + (j * 7 % 3) * 0.09; B('cylinder', cream, x, 0.8 + h / 2, 0, 0.09, h, 0.09); B('sphere', M('#ffb84a', 0.1, 0, 5), x, 0.84 + h, 0, 0.035, 0.08, 0.035); }); },
      reels: function (B) { B('box', M('#7b766c', 0.5, 0.4), 0, 0.75, 0, 0.9, 1.5, 0.6);[-0.21, 0.21].forEach(function (x) { B('cylinder', chrome, x, 1.18, 0.32, 0.38, 0.03, 0.38, 90); B('cylinder', M('#3a2014', 0.4), x, 1.18, 0.33, 0.29, 0.035, 0.29, 90); B('cylinder', acc, x, 1.18, 0.34, 0.11, 0.04, 0.11, 90); B('box', warm, x, 0.8, 0.31, 0.3, 0.17, 0.02); }); B('box', dark, 0, 0.95, 0.31, 0.24, 0.08, 0.05); for (var j = 0; j < 5; j++) B('cylinder', j === 4 ? M('#d0281a', 0.5) : dark, -0.24 + j * 0.12, 0.6, 0.31, 0.06, 0.04, 0.06, 90); },
      shelves: function (B) { for (var j = 0; j < 4; j++) { B('box', wd, 0, 0.4 + j * 0.52, 0, 1.6, 0.05, 0.36); for (var t = 0, x = -0.74; x < 0.66; t++) { var w = 0.05 + r() * 0.12, h = 0.2 + r() * 0.18; B('box', M(mix([ac, '#6b4a34', '#3d4a52', '#b7a88c'][t % 4], '#000000', r() * 0.35), 0.35), x + w / 2, 0.43 + j * 0.52 + h / 2, 0, w * 0.92, h, 0.26); x += w; } }[-0.79, 0.79].forEach(function (x) { B('box', wd, x, 1.1, 0, 0.05, 2.2, 0.36); }); },
      curtain: function (B) { var m = M(mix(s.wall, '#000000', 0.1), 0.35), m2 = M(mix(s.wall, '#ffffff', 0.07), 0.4); for (var j = 0; j < 16; j++) B('cylinder', j % 2 ? m : m2, -1.2 + j * 0.16, 1.7, 0, 0.2, 3.3, 0.16); B('cylinder', acc, 0, 3.4, 0, 0.06, 2.9, 0.06, 0, 0, 90); },
      synth: function (B) { B('box', dark, 0, 1.05, -0.05, 1.8, 2.0, 0.3); for (var y = 0; y < 4; y++) for (var x = 0; x < 4; x++) { B('box', M(mix(['#2c2d31', '#8b8f92', '#3b332c', '#26476b'][(x * 3 + y) % 4], '#000000', 0.1), 0.45, 0.4), -0.66 + x * 0.44, 0.36 + y * 0.46, 0.11, 0.42, 0.44, 0.03); for (var j = 0; j < 9; j++) B('cylinder', M([ac, '#e6dfd2', '#1c1a18'][(j + x) % 3], 0.5), -0.78 + x * 0.44 + (j % 3) * 0.12, 0.24 + y * 0.46 + (j / 3 | 0) * 0.12, 0.135, 0.045, 0.03, 0.045, 90); B('sphere', M(['#ff4a36', '#5fd86a', '#ffc94d'][(x + y) % 3], 0.4, 0, 4), -0.52 + x * 0.44, 0.53 + y * 0.46, 0.13, 0.025, 0.025, 0.025); } for (j = 0; j < 7; j++) B('torus', M([ac, '#d0281a', '#e8c33a'][j % 3], 0.4), -0.5 + j * 0.17, 0.9 + (j % 3) * 0.3, 0.17, 0.4 + (j % 2) * 0.2, 0.4, 0.5, 90, 0, j * 25); },
      plants: function (B) { B('cylinder', cream, 0, 0.25, 0, 0.46, 0.5, 0.46); for (var j = 0; j < 22; j++) { var a = j * 2.4, l = 0.5 + r() * 0.5, t = 18 + r() * 48; B('sphere', M(mix('#2f6b38', '#7fae4a', r() * 0.6), 0.35), Math.cos(a) * l * 0.36 * t / 45, 0.62 + l * 0.6, Math.sin(a) * l * 0.36 * t / 45, 0.13, l, 0.035, 0, -a * 57.3, -t); } },
      art: function (B) { var c = cvs(512, 340), g = c.getContext('2d');['#f2c230', '#2f9a55', '#d23c2e', '#1b1b1b', '#e86a2c'].forEach(function (h, j) { g.fillStyle = h; for (var t = 0; t < 4; t++) { g.beginPath(); g.ellipse(r() * 512, r() * 340, 40 + r() * 150, 30 + r() * 90, r() * 3, 0, 7); g.fill(); } }); var m = keep(new pc.StandardMaterial()), t = tex(app, c, true); own.push(t); m.diffuseMap = t; m.gloss = 0.2; m.update(); B('box', dark, 0, 1.9, -0.36, 2.1, 1.4, 0.05); B('plane', m, 0, 1.9, -0.33, 2, 1, 1.3, 90); PR.sofa(B); },
      lantern: function (B) { [-0.6, 0, 0.6].forEach(function (x, j) { var y = 2.5 - j % 2 * 0.45; B('cylinder', dark, x, (y + 3.7) / 2, 0, 0.012, 3.7 - y, 0.012); B('sphere', M(ac, 0.3, 0, 2.6), x, y, 0, 0.26, 0.36, 0.26); B('torus', M('#b07a30', 0.7, 1), x, y, 0, 0.3, 0.5, 0.3); B('cone', M('#b07a30', 0.7, 1), x, y + 0.23, 0, 0.2, 0.16, 0.2); }); PR.sofa(B); },
      rings: function (B) { [-0.8, 0.8].forEach(function (x) { B('box', chrome, x, 1.5, 0, 0.08, 3, 0.08); }); for (var j = 0; j < 12; j++) { B('cylinder', dark, -0.66 + (j % 4) * 0.44, 1.7 + (j / 4 | 0) * 0.45, 0.02, 0.36, 0.1, 0.36, 90); B('sphere', M('#fff0c0', 0.4, 0, 3), -0.66 + (j % 4) * 0.44, 1.7 + (j / 4 | 0) * 0.45, 0.08, 0.24, 0.24, 0.05); } }
    };
    grp2(-W / 2 + (/curtain|synth|shelves/.test(s.prop) ? 0.25 : 0.6), 1.6, 90, PR[s.prop]);
    grp2(W / 2 - 0.55, 1.7, -90, PR[s.prop === 'guitars' ? 'sofa' : s.prop === 'curtain' ? 'piano' : s.prop === 'art' ? 'plants' : 'guitars']);
    if (s.prop !== 'lamps') grp2(W / 2 - 0.5, 3.8, 0, PR.lamps); grp2(-W / 2 + 0.55, 3.9, 0, /plants|jungle/.test(s.prop + s.view) ? PR.plants : PR.lamps);
    /* door and house sign on the back wall */
    b('box', fm, 0, 1.12, D / 2 - 0.02, 1.25, 2.24, 0.1); b('box', wd, 0, 1.08, D / 2 - 0.08, 1.05, 2.1, 0.06); b('sphere', acc, 0.4, 1.05, D / 2 - 0.14, 0.08, 0.08, 0.08);
    var sg = cvs(1024, 192), h2 = sg.getContext('2d'); h2.fillStyle = '#15100c'; h2.fillRect(0, 0, 1024, 192); h2.strokeStyle = ac; h2.lineWidth = 8; h2.strokeRect(10, 10, 1004, 172); h2.fillStyle = '#ffe9c8'; h2.textAlign = 'center'; var fz2 = 92; do { h2.font = '800 ' + fz2 + 'px "Barlow Condensed",Arial'; fz2 -= 4; } while (h2.measureText(s.name).width > 940); h2.fillText(s.name, 512, 126);
    b('plane', P(sg, 1.2), 0, 2.72, D / 2 - 0.02, 3, 1, 0.56, 90, 180);

    /* light */

    function light(x, y, z, c, i, rg, sh) { var e = new pc.Entity(); e.addComponent('light', { type: 'omni', color: col(c), intensity: i, range: rg, castShadows: !!sh, shadowResolution: 512, shadowBias: 0.2, normalOffsetBias: 0.05, falloffMode: pc.LIGHTFALLOFF_LINEAR }); e.setLocalPosition(x, y, z); root.addChild(e); lights.push(e); return e; }
    var day = win && !/night|stars|skyline/.test(s.view), wl = mix(ac, '#ffd7a6', 0.72);
    light(0, 3.0, 0.6, s.light ? '#fff1dc' : '#fff0dc', s.light ? 1.15 : 1.9, 12, 1); light(-3.9, 2.0, 2.4, wl, s.light ? 0.7 : 1.3, 7); light(3.9, 2.0, 2.4, wl, s.light ? 0.7 : 1.3, 7); light(0, 2.3, -1.2, '#fff4e6', s.light ? 0.4 : 0.9, 6); light(0, 2.1, -3.6, day ? '#d9e8f5' : wl, day ? 1.2 : 0.7, 7);
    var dead = false;
    /* Wears light that was traced offline (bake/<id>.jpg and .bin). Every shape is rebuilt into one mesh per material, so it also draws faster. */
    function wear(base) {
      function shapes(NS) {
        var P2 = Math.PI * 2, S = Math.sin, C = Math.cos, Q = [0, 0, 1, 0, 1, 1, 0, 1];
        function grid(nu, nv, f) { var v = [], u = [], q = []; for (var b = 0; b <= nv; b++) for (var a = 0; a <= nu; a++) { v.push.apply(v, f(a / nu, b / nv)); u.push(a / nu, b / nv); } for (b = 0; b < nv; b++) for (a = 0; a < nu; a++) { var o = b * (nu + 1) + a; q.push(o, o + 1, o + nu + 2, o, o + nu + 2, o + nu + 1); } return { v: v, u: u, q: q, n: [] }; }
        function disc(y, s) { var n = NS, v = [0, y, 0], u = [0.5, 0.5], q = [], N = [0, s, 0]; for (var i = 0; i < n; i++) { var t = P2 * i / n; v.push(0.5 * S(t), y, 0.5 * C(t)); u.push(0.5 + 0.5 * S(t), 0.5 - 0.5 * s * C(t)); N.push(0, s, 0); if (s > 0) q.push(0, 1 + i, 1 + (i + 1) % n); else q.push(0, 1 + (i + 1) % n, 1 + i); } return { v: v, u: u, q: q, n: N }; }
        var F = [[-1, -1, 1, 1, -1, 1, 1, 1, 1, -1, 1, 1, 0, 0, 1], [1, -1, -1, -1, -1, -1, -1, 1, -1, 1, 1, -1, 0, 0, -1], [-1, 1, 1, 1, 1, 1, 1, 1, -1, -1, 1, -1, 0, 1, 0], [-1, -1, -1, 1, -1, -1, 1, -1, 1, -1, -1, 1, 0, -1, 0], [1, -1, 1, 1, -1, -1, 1, 1, -1, 1, 1, 1, 1, 0, 0], [-1, -1, -1, -1, -1, 1, -1, 1, 1, -1, 1, -1, -1, 0, 0]];
        function rp(n) { return n.concat(n, n, n); }
        function side(g, slope) { for (var i = 0; i < g.v.length; i += 3) { var a = g.u[i / 3 * 2] * P2; g.n.push(S(a), slope, C(a)); } return g; }
        var sp = grid(20, 12, function (a, b) { return [0.5 * S(P2 * a) * S(Math.PI * b), -0.5 * C(Math.PI * b), 0.5 * C(P2 * a) * S(Math.PI * b)]; }); sp.n = sp.v.map(function (x) { return x * 2; });
        var to = grid(36, 8, function (a, b) { var r = 0.485 + 0.028 * C(P2 * b); return [r * S(P2 * a), 0.028 * S(P2 * b), r * C(P2 * a)]; }); for (var i = 0; i < to.u.length; i += 2) to.n.push(C(P2 * to.u[i + 1]) * S(P2 * to.u[i]), S(P2 * to.u[i + 1]), C(P2 * to.u[i + 1]) * C(P2 * to.u[i]));
        return { box: F.map(function (f) { return { v: f.slice(0, 12).map(function (x) { return x / 2; }), u: Q, q: [0, 1, 2, 0, 2, 3], n: rp(f.slice(12)) }; }),
          cylinder: [side(grid(NS, 1, function (a, b) { return [0.5 * S(P2 * a), b - 0.5, 0.5 * C(P2 * a)]; }), 0), disc(0.5, 1), disc(-0.5, -1)],
          cone: [side(grid(20, 1, function (a, b) { return [0.5 * (1 - b) * S(P2 * a), b - 0.5, 0.5 * (1 - b) * C(P2 * a)]; }), 0.5), disc(-0.5, -1)],
          sphere: [sp], torus: [to], plane: [{ v: [-0.5, 0, 0.5, 0.5, 0, 0.5, 0.5, 0, -0.5, -0.5, 0, -0.5], u: Q, q: [0, 1, 2, 0, 2, 3], n: rp([0, 1, 0]) }] };
      }
      return fetch(base + s.id + '.bin').then(function (r) { if (!r.ok) throw Error('no light'); return r.arrayBuffer(); }).then(function (b) { var at = 8 + new DataView(b).getUint16(2, true) * 8; return createImageBitmap(new Blob([b.slice(at)], { type: 'image/jpeg' })).then(function (im) { return [b, im]; }); }).then(function (got) {
        if (dead) return null; var dv = new DataView(got[0]), SZ = dv.getUint16(0, true), n = dv.getUint16(2, true), ex = dv.getFloat32(4, true), R = new Uint16Array(got[0].slice(8, 8 + n * 8)), im = got[1];
        var sh = shapes(20), big = shapes(64), wd = new pc.Vec3(), G = new Map(), k = 0, gone = [], inv = root.getWorldTransform().clone().invert(), w = new pc.Mat4(), nm = new pc.Mat4(), p = new pc.Vec3(), list = [];
        root.forEach(function (e) { if (e.render && e.render.meshInstances && e.render.meshInstances.length) list.push(e); });
        list.forEach(function (e) {
          var ty = e.render.type === 'asset' ? 'torus' : e.render.type, mt = e.render.meshInstances[0].material, live = e.render.batchGroupId < 0; w.mul2(inv, e.getWorldTransform()); nm.copy(w).invert().transpose();
          w.getScale(wd); ((ty === 'cylinder' && wd.x > 0.8 ? big : sh)[ty] || []).forEach(function (c) {
            var r = k * 4; k++; if (live) return; var g = G.get(mt); if (!g) G.set(mt, g = [[]]); var b = g[g.length - 1]; if (!b.p || b.p.length / 3 + c.v.length / 3 > 65000) { b = { p: [], n: [], u: [], l: [], i: [] }; if (!g[0].p) g[0] = b; else g.push(b); }
            var o = b.p.length / 3; for (var i = 0; i < c.v.length; i += 3) { p.set(c.v[i], c.v[i + 1], c.v[i + 2]); w.transformPoint(p, p); b.p.push(p.x, p.y, p.z); p.set(c.n[i], c.n[i + 1], c.n[i + 2]); nm.transformVector(p, p).normalize(); b.n.push(p.x, p.y, p.z); var a = i / 3 * 2; b.u.push(c.u[a], 1 - c.u[a + 1]); b.l.push((R[r] + 1 + c.u[a] * (R[r + 2] - 2)) / SZ, 1 - (R[r + 1] + 1 + c.u[a + 1] * (R[r + 3] - 2)) / SZ); }
            c.q.forEach(function (q) { b.i.push(o + q); });
          }); if (!live) gone.push(e);
        });
        if (k !== n) throw Error('light does not match the room ' + k + ' ' + n);
        var gd = app.graphicsDevice, tex = keep(new pc.Texture(gd, { width: SZ, height: SZ, format: pc.PIXELFORMAT_SRGBA8, mipmaps: false, minFilter: pc.FILTER_LINEAR, magFilter: pc.FILTER_LINEAR, addressU: pc.ADDRESS_CLAMP_TO_EDGE, addressV: pc.ADDRESS_CLAMP_TO_EDGE })); var cv = document.createElement('canvas'); cv.width = cv.height = SZ; var cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(im, 0, 0); var id = cx.getImageData(0, 0, SZ, SZ), D8 = id.data; for (var z = 0; z < D8.length; z += 4) { var lu = D8[z] * 0.3 + D8[z + 1] * 0.59 + D8[z + 2] * 0.11; D8[z] = lu + (D8[z] - lu) * 0.45; D8[z + 1] = lu + (D8[z + 1] - lu) * 0.45; D8[z + 2] = lu + (D8[z + 2] - lu) * 0.45; } cx.putImageData(id, 0, 0); tex.setSource(cv);
        var all = [], body = new pc.Entity(), mis = [];
        G.forEach(function (gs, mt) { mt.lightMap = tex; mt.lightMapUv = 1; mt.ambient = new pc.Color(0, 0, 0); if (mt.emissiveIntensity && (mt.emissive.r + mt.emissive.g + mt.emissive.b) > 0) mt.emissiveIntensity *= (mt.emissiveMap ? 1 : 2.2) / ex; mt.update(); all.push(mt); gs.forEach(function (b) { var m = new pc.Mesh(gd); m.setPositions(b.p); m.setNormals(b.n); m.setUvs(0, b.u); m.setUvs(1, b.l); m.setIndices(b.i); if (mt.normalMap) m.setVertexStream(pc.SEMANTIC_TANGENT, pc.calculateTangents(b.p, b.n, b.u, b.i), 4); m.update(); mis.push(new pc.MeshInstance(m, mt)); }); });
        lights.forEach(function (l) { l.enabled = false; }); gone.forEach(function (e) { e.render.batchGroupId = -1; e.enabled = true; e.removeComponent('render'); });
        body.addComponent('render', { meshInstances: mis, castShadows: false, receiveShadows: false }); root.addChild(body); app.batcher.generate([grp.id]);
        // the room reflects itself: one look around from the middle, blurred for rough things
        function shine() {
          if (dead) return; var cube = new pc.Texture(gd, { cubemap: true, width: 128, height: 128, format: pc.PIXELFORMAT_RGBA8, mipmaps: false }), E = [[0, 90, 0], [0, -90, 0], [-90, 0, 180], [90, 0, 180], [0, 180, 0], [0, 0, 0]], cams = [], q = root.getPosition();
          E.forEach(function (a, f) { var rt = new pc.RenderTarget({ colorBuffer: cube, depth: true, face: f, flipY: !gd.isWebGPU }), c = new pc.Entity(); c.addComponent('camera', { fov: 90, aspectRatioMode: pc.ASPECT_MANUAL, aspectRatio: 1, nearClip: 0.05, farClip: 60, renderTarget: rt, priority: -20 + f, layers: [app.scene.layers.getLayerByName('World').id] }); c.camera.gammaCorrection = pc.GAMMA_NONE; c.camera.toneMapping = pc.TONEMAP_LINEAR; app.root.addChild(c); c.setPosition(q.x, q.y + 1.5, q.z + 1.2); c.setEulerAngles(a[0], a[1], a[2]); cams.push([c, rt]); });
          app.once('postrender', function () { setTimeout(function () { cams.forEach(function (c) { c[0].destroy(); c[1].destroy(); }); if (dead) { cube.destroy(); return; } try { var at = keep(pc.EnvLighting.generateAtlas(cube, { size: 256 })); all.forEach(function (m) { m.envAtlas = at; m.reflectivity = 1; m.update(); }); } catch (e) { } cube.destroy(); }, 0); });
        }
        try { shine(); } catch (e) { }
        return ex * (s.light ? 0.62 : 1);
      });
    }

    return {
      root: root, w: W, d: D, desk: { x: 0, z: 0.0 }, batch: grp.id,
      solid: function (x, z) { return Math.abs(x) > W / 2 - 1.15 || z > D / 2 - 0.5 || z < -D / 2 + 0.6 || (Math.abs(x) < 2.75 && z < -0.55) || (Math.abs(x) > 2.6 && z < -0.75); },
      wear: wear,
      update: function (dt) { tm += dt; needles.forEach(function (p) { p[0].setLocalEulerAngles(0, 0, 38 - 52 * (0.45 + 0.4 * Math.sin(tm * (3.1 + p[1] * 0.37) + p[1]) * Math.sin(tm * 1.3 + p[1] * 2)) - 10); }); },
      destroy: function () { dead = true; root.destroy(); app.batcher.removeGroup(grp.id); own.forEach(function (o) { o.destroy(); }); }
    };
  }
  window.VilleRoom = { build: build };
})();
