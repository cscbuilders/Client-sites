// The Ville: real-look building fronts. Re-skins the existing buildings with varied brick colors,
// proper windows with reflective glass, all-glass towers and glass storefronts. Textures are drawn in code; no downloads.
(function () {
  if (window.__vfc) return; window.__vfc = 1;
  var app = pc.app || pc.AppBase.getApplication(), dev = app.graphicsDevice, done = false, wait = 2.5, sd = 11;
  function R() { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function T(c) { var t = new pc.Texture(dev, { mipmaps: true }); t.setSource(c); t.anisotropy = 4; t.addressU = t.addressV = pc.ADDRESS_REPEAT; return t; }
  function sh(hex, f) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, k = 1 + f; return 'rgb(' + Math.max(0, Math.min(255, r * k | 0)) + ',' + Math.max(0, Math.min(255, g * k | 0)) + ',' + Math.max(0, Math.min(255, b * k | 0)) + ')'; }
  function gray(v) { v = Math.max(0, Math.min(255, v * 255 | 0)); return 'rgb(' + v + ',' + v + ',' + v + ')'; }
  // height canvas -> normal map texture
  function normal(hc, k) {
    var w = hc.width, h = hc.height, s = hc.getContext('2d').getImageData(0, 0, w, h).data, o = cv(w, h), og = o.getContext('2d'), im = og.createImageData(w, h), d = im.data, x, y, i;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      var l = s[(y * w + (x + w - 1) % w) * 4], r = s[(y * w + (x + 1) % w) * 4], u = s[(((y + h - 1) % h) * w + x) * 4], dn = s[(((y + 1) % h) * w + x) * 4];
      var nx = (l - r) / 255 * k, ny = (dn - u) / 255 * k, q = 1 / Math.sqrt(nx * nx + ny * ny + 1); i = (y * w + x) * 4;
      d[i] = (nx * q * 0.5 + 0.5) * 255; d[i + 1] = (ny * q * 0.5 + 0.5) * 255; d[i + 2] = (q * 0.5 + 0.5) * 255; d[i + 3] = 255;
    }
    og.putImageData(im, 0, 0); return T(o);
  }
  function glass(g, x, y, w, h, a, b) {
    var gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(x, y, w, h);
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.globalAlpha = 0.13; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x + w * 0.1, y + h); g.lineTo(x + w * 0.55, y); g.lineTo(x + w * 0.8, y); g.lineTo(x + w * 0.35, y + h); g.fill(); g.restore();
  }
  // every layout draws color (g), height (hg) and gloss (gg) for one 512 x 512 tile
  function brickField(g, hg, gg, base, mortar) {
    g.fillStyle = mortar; g.fillRect(0, 0, 512, 512); hg.fillStyle = gray(0.38); hg.fillRect(0, 0, 512, 512); gg.fillStyle = gray(0.12); gg.fillRect(0, 0, 512, 512);
    for (var y = 0; y < 64; y++) for (var x = -1; x < 23; x++) {
      var v = R(), f = R() < 0.07 ? -0.32 : -0.13 + v * 0.26, bx = x * 24 + (y % 2) * 12 + 1, by = y * 8 + 1;
      g.fillStyle = sh(base, f); g.fillRect(bx, by, 22, 6); hg.fillStyle = gray(0.72 + v * 0.12); hg.fillRect(bx, by, 22, 6);
    }
    // floor line: a soldier course along the bottom of the tile
    g.fillStyle = sh(base, -0.3); g.fillRect(0, 488, 512, 18); hg.fillStyle = gray(0.95); hg.fillRect(0, 488, 512, 18); g.fillStyle = mortar; for (var i = 0; i < 64; i++) g.fillRect(i * 8, 488, 1, 18);
  }
  function sash(g, hg, gg, frame, stone) {
    [128, 384].forEach(function (cx) {
      g.fillStyle = stone; g.fillRect(cx - 64, 70, 128, 26); g.fillRect(cx - 62, 396, 124, 15); hg.fillStyle = gray(1); hg.fillRect(cx - 64, 70, 128, 26); hg.fillRect(cx - 62, 396, 124, 15);
      g.fillStyle = sh(stone, -0.18); g.fillRect(cx - 64, 93, 128, 3); g.fillRect(cx - 62, 408, 124, 3);
      g.fillStyle = frame; g.fillRect(cx - 52, 96, 104, 300); hg.fillStyle = gray(0.5); hg.fillRect(cx - 52, 96, 104, 300); gg.fillStyle = gray(0.45); gg.fillRect(cx - 52, 96, 104, 300);
      [[104, 138], [250, 138]].forEach(function (q) {
        glass(g, cx - 44, q[0], 88, q[1], '#7d9bb5', '#22313f'); hg.fillStyle = gray(0.15); hg.fillRect(cx - 44, q[0], 88, q[1]); gg.fillStyle = gray(0.92); gg.fillRect(cx - 44, q[0], 88, q[1]);
        g.fillStyle = frame; g.fillRect(cx - 2, q[0], 4, q[1]); hg.fillStyle = gray(0.5); hg.fillRect(cx - 2, q[0], 4, q[1]);
      });
    });
  }
  function industrial(g, hg, gg, frame, stone) {
    g.fillStyle = '#3b3f45'; g.fillRect(40, 62, 432, 26); hg.fillStyle = gray(1); hg.fillRect(40, 62, 432, 26); g.fillStyle = '#2a2d31'; for (var b = 0; b < 9; b++) g.fillRect(58 + b * 50, 70, 5, 5);
    g.fillStyle = stone; g.fillRect(44, 398, 424, 16); hg.fillRect(44, 398, 424, 16);
    g.fillStyle = frame; g.fillRect(52, 88, 408, 310); hg.fillStyle = gray(0.5); hg.fillRect(52, 88, 408, 310); gg.fillStyle = gray(0.5); gg.fillRect(52, 88, 408, 310);
    for (var r = 0; r < 4; r++) for (var c = 0; c < 5; c++) { var x = 58 + c * 80.4, y = 94 + r * 76; glass(g, x, y, 75, 71, '#86a3b8', '#263544'); hg.fillStyle = gray(0.15); hg.fillRect(x, y, 75, 71); gg.fillStyle = gray(0.92); gg.fillRect(x, y, 75, 71); }
  }
  function curtain(g, hg, gg) {
    g.fillStyle = '#23272d'; g.fillRect(0, 0, 512, 512); hg.fillStyle = gray(0.9); hg.fillRect(0, 0, 512, 512); gg.fillStyle = gray(0.55); gg.fillRect(0, 0, 512, 512);
    var s = 512 / 3;
    for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) {
      var x = c * s + 4, y = r * s + 4, w = s - 8, v = R() * 0.16 - 0.08;
      glass(g, x, y, w, 116, sh('#b4cfe2', v), sh('#4a6d8b', v)); g.fillStyle = sh('#3d566d', v); g.fillRect(x, y + 120, w, s - 128);
      hg.fillStyle = gray(0.3); hg.fillRect(x, y, w, s - 8); gg.fillStyle = gray(0.95); gg.fillRect(x, y, w, 116); gg.fillStyle = gray(0.75); gg.fillRect(x, y + 120, w, s - 128);
    }
    g.globalAlpha = 0.1; g.fillStyle = '#fff'; for (var i = 0; i < 5; i++) { g.beginPath(); g.ellipse(R() * 512, R() * 512, 90 + R() * 120, 30 + R() * 40, 0, 0, 6.3); g.fill(); } g.globalAlpha = 1;
    g.fillStyle = '#23272d'; for (var k = 0; k < 4; k++) { g.fillRect(k * s - 4, 0, 8, 512); g.fillRect(0, k * s - 4, 512, 8); }
  }
  function ribbon(g, hg, gg, wall) {
    g.fillStyle = wall; g.fillRect(0, 0, 512, 512); hg.fillStyle = gray(0.8); hg.fillRect(0, 0, 512, 512); gg.fillStyle = gray(0.22); gg.fillRect(0, 0, 512, 512);
    for (var i = 0; i < 2600; i++) { g.fillStyle = R() < 0.5 ? 'rgba(0,0,0,.035)' : 'rgba(255,255,255,.05)'; g.fillRect(R() * 512, R() * 512, 3, 3); }
    g.fillStyle = sh(wall, -0.16); hg.fillStyle = gray(0.55); [0, 256].forEach(function (x) { g.fillRect(x, 0, 2, 512); hg.fillRect(x, 0, 3, 512); }); g.fillRect(0, 60, 512, 2); g.fillRect(0, 440, 512, 2); hg.fillRect(0, 60, 512, 3); hg.fillRect(0, 440, 512, 3);
    g.fillStyle = '#2b2f35'; g.fillRect(0, 128, 512, 238); hg.fillStyle = gray(0.5); hg.fillRect(0, 128, 512, 238); gg.fillStyle = gray(0.5); gg.fillRect(0, 128, 512, 238);
    for (var c = 0; c < 4; c++) { glass(g, c * 128 + 5, 136, 118, 222, '#8fb0c8', '#243443'); hg.fillStyle = gray(0.15); hg.fillRect(c * 128 + 5, 136, 118, 222); gg.fillStyle = gray(0.93); gg.fillRect(c * 128 + 5, 136, 118, 222); }
    g.fillStyle = '#c8a96a'; g.fillRect(0, 468, 512, 10);
  }
  // window lights for a block of 2 x 2 tiles, drawn at 256 x 256; q lists the windows of one tile in 128 px units
  function lights(q, p, only) {
    var c = cv(256, 256), g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256);
    for (var ty = 0; ty < 2; ty++) for (var tx = 0; tx < 2; tx++) q.forEach(function (w) {
      if (only ? only.indexOf(ty * 2 + tx) < 0 : R() > p) return; var x = tx * 128 + w[0], y = ty * 128 + w[1], gr = g.createLinearGradient(0, y, 0, y + w[3]), k = R();
      gr.addColorStop(0, k < 0.7 ? '#ffd9a0' : '#cfe6ff'); gr.addColorStop(1, k < 0.7 ? '#c98a3c' : '#7fa4c4'); g.fillStyle = gr; g.fillRect(x, y, w[2], w[3]);
      g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(x, y + w[3] * 0.62, w[2], w[3] * 0.38); if (R() < 0.5) g.fillRect(x, y, w[2], w[3] * (0.15 + R() * 0.3));
    });
    return T(c);
  }
  function make(draw, bump) { var a = cv(512, 512), b = cv(512, 512), c = cv(512, 512); draw(a.getContext('2d'), b.getContext('2d'), c.getContext('2d')); return { d: T(a), h: b, n: null, g: T(c), bump: bump }; }
  var LY = {}, ST = [], GL, SHOP, STRIPE;
  function build() {
    var eS = lights([[21, 26, 22, 34], [21, 62, 22, 35], [85, 26, 22, 34], [85, 62, 22, 35]], 0.2), eI = lights([[15, 24, 99, 74]], 1, [2]), eG = lights([[1, 1, 41, 29], [44, 1, 41, 29], [86, 1, 41, 29], [1, 44, 41, 29], [44, 44, 41, 29], [86, 44, 41, 29], [1, 86, 41, 29], [44, 86, 41, 29], [86, 86, 41, 29]], 0.1), eR = lights([[1, 34, 30, 55], [33, 34, 30, 55], [65, 34, 30, 55], [97, 34, 30, 55]], 0.2);
    function brick(base, mortar, frame, stone, ind) { var s = make(function (g, hg, gg) { brickField(g, hg, gg, base, mortar); (ind ? industrial : sash)(g, hg, gg, frame, stone); }, 0.55); s.e = ind ? eI : eS; s.key = ind ? 'I' : 'S'; return s; }
    ST = [
      brick('#8e4636', '#b9ada0', '#ece7dc', '#d9d2c4', 0),      // 0 red brick, white sash windows
      brick('#4f3d32', '#857a6e', '#1f2226', '#a9a294', 1),      // 1 dark brown brick, steel factory windows
      brick('#e4dfd3', '#b3ab9c', '#23262b', '#8c8577', 0),      // 2 white painted brick, black windows
      brick('#3a3d43', '#22252a', '#c08a4a', '#6c6f75', 1),      // 3 charcoal brick, bronze factory windows
      brick('#c29a6c', '#ded3bf', '#3a2c22', '#ece4d2', 0),      // 4 buff brick, dark wood windows
      (function () { var s = make(function (g, hg, gg) { ribbon(g, hg, gg, '#e7e3da'); }, 0.25); s.e = eR; s.key = 'R'; return s; })(), // 5 white stucco, ribbon windows
      brick('#7f917c', '#a9b3a4', '#f0ece2', '#dcd6c8', 0),      // 6 sage green painted brick, white windows
      brick('#34455c', '#222d3c', '#f0ece2', '#c9c3b6', 0)       // 7 navy painted brick, white windows
    ];
    GL = make(curtain, 0.3); GL.e = eG; GL.key = 'G';
    // normal maps are shared by layout: bricks and windows sit in the same places for every color
    ST.concat([GL]).forEach(function (s) { if (!LY[s.key]) LY[s.key] = normal(s.h, s.key === 'G' ? 2.2 : 3.2); s.n = LY[s.key]; s.h = null; });
    var sc = cv(64, 16), sg = sc.getContext('2d'); sg.fillStyle = '#fff'; sg.fillRect(0, 0, 64, 16); sg.fillStyle = '#b9b9b9'; sg.fillRect(32, 0, 32, 16); STRIPE = T(sc);
    var a = cv(512, 256), g = a.getContext('2d'), e = cv(256, 128), eg = e.getContext('2d');
    g.fillStyle = '#1c1f24'; g.fillRect(0, 0, 512, 256); eg.fillStyle = '#000'; eg.fillRect(0, 0, 256, 128);
    for (var i = 0; i < 4; i++) {
      var x = i * 128 + 6; glass(g, x, 40, 116, 180, '#5d7183', '#141b22'); glass(g, x, 8, 116, 26, '#6b8296', '#2a3947');
      var gr = eg.createLinearGradient(0, 20, 0, 110); gr.addColorStop(0, '#ffdca8'); gr.addColorStop(1, '#8a5522'); eg.fillStyle = gr; eg.fillRect(x / 2, 20, 58, 90);
      eg.fillStyle = 'rgba(20,10,0,.6)'; for (var k = 0; k < 3; k++) { eg.fillRect(x / 2 + 5 + k * 18, 70 + (k % 2) * 8, 12, 40 - (k % 2) * 8); eg.fillRect(x / 2 + 4, 44, 50, 3); }
    }
    g.fillStyle = '#2b2f35'; g.fillRect(0, 222, 512, 34);
    var m = new pc.StandardMaterial(); m.diffuseMap = T(a); m.emissiveMap = T(e); m.emissive = new pc.Color(1, 1, 1); m.emissiveIntensity = 0.8; m.useMetalness = true; m.metalness = 0; m.gloss = 0.85; m.update(); SHOP = m;
  }
  var MC = {};
  function mat(s, tx, ty, tint) {
    var k = ST.indexOf(s) + '_' + tx + '_' + ty + '_' + (tint ? tint.join() : ''); if (MC[k]) return MC[k];
    var m = new pc.StandardMaterial(), v = new pc.Vec2(tx, ty); m.diffuseMap = s.d; m.diffuseMapTiling = v; if (tint) m.diffuse = new pc.Color(tint[0], tint[1], tint[2]);
    m.normalMap = s.n; m.normalMapTiling = v; m.bumpiness = s.bump; m.glossMap = s.g; m.glossMapChannel = 'r'; m.glossMapTiling = v; m.gloss = 1; m.useMetalness = true; m.metalness = 0;
    m.emissiveMap = s.e; m.emissiveMapTiling = new pc.Vec2(tx / 2, ty / 2); m.emissive = new pc.Color(1, 1, 1); m.emissiveIntensity = 0.6; m.update(); MC[k] = m; return m;
  }
  var TINT = [[1, 1, 1], [0.72, 0.95, 0.92], [1, 0.84, 0.62], [0.56, 0.62, 0.7], [0.8, 0.86, 1]];
  function apply(world) {
    var low = 0, tall = 0, ids = {}, ORD = [0, 2, 3, 5, 4, 7, 8, 1, 6, 0, 2, 4, 7, 3, 5, 6, 1, 8], aw = [];
    world.children.forEach(function (c) {
      if (!c.render || c.render.type !== 'box' || !c.render.meshInstances[0]) return;
      var m = c.render.meshInstances[0].material, s = c.getLocalScale(), p = c.getLocalPosition(), nm = null;
      if (m.diffuseMap && m.emissiveMap && s.y >= 5) {
        var tx = Math.max(1, Math.round(m.diffuseMapTiling.x)), ty = Math.max(1, Math.round(m.diffuseMapTiling.y)), ground = Math.abs(p.y - s.y / 2) < 0.05;
        if (ground && s.y <= 16) { var oi = ORD[low++ % ORD.length]; nm = oi === 8 ? mat(GL, tx, Math.max(1, Math.round(s.y / 9)), TINT[low % TINT.length]) : mat(ST[oi], tx, ty); }
        else nm = mat(GL, tx, Math.max(1, Math.round(s.y / 7.5)), TINT[tall++ % TINT.length]);
      } else if (!m.diffuseMap && m.emissiveMap && m.emissiveMap.width === 256 && m.emissiveMap.height === 128 && s.y > 3 && s.y < 3.5) nm = SHOP;
      else if (!m.diffuseMap && !m.emissiveMap && Math.abs(p.y - 4) < 0.01 && Math.abs(s.y - 0.5) < 0.01 && Math.abs(m.emissiveIntensity - 0.35) < 0.01 && aw.indexOf(m) < 0) aw.push(m);
      if (nm) { c.render.material = nm; if (c.render.batchGroupId >= 0) ids[c.render.batchGroupId] = 1; }
    });
    // awnings: striped canvas in a calmer shade of each place's own color, no glow
    aw.forEach(function (m) { var d = m.diffuse, a = (d.r + d.g + d.b) / 3; m.diffuse = new pc.Color((d.r * 0.72 + a * 0.28) * 0.82, (d.g * 0.72 + a * 0.28) * 0.82, (d.b * 0.72 + a * 0.28) * 0.82); m.diffuseMap = STRIPE; m.diffuseMapTiling = new pc.Vec2(7, 1); m.emissiveIntensity = 0; m.emissive = new pc.Color(0, 0, 0); m.gloss = 0.1; m.update(); });
    Object.keys(ids).forEach(function (id) { try { app.batcher.markGroupDirty(+id); } catch (e) { } });
  }
  app.on('update', function (dt) {
    if (done) return; var w = app.root.findByName('VilleWorld'); if (!window.__v || !w) return; wait -= dt; if (wait > 0) return; done = true;
    try { build(); apply(w); } catch (e) { window.__err && window.__err.push('facade: ' + e.message); }
  });
})();
