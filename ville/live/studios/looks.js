// Pick Your Studio: real room looks. Loaded only when a look is picked; one look is built at a time and destroyed on the next swap.
// Original primitive geometry + the shared Wolves Den texture set (CC0, see tex/wolves/LICENSES.md). No audio, gear or collision is touched here.
// Catalog entries (studios.json) drive colours; the "geo" tables below drive shapes. Looks without an entry stay look-only.
(function () {
  if (window.__wdLooks) return;
  var A = null, cur = null, canv = {};
  var REAL = { 'wolves-den-studio': 1, 'moon-studio': 1, 'grizzly-creek': 1 };

  function col(h) { return new pc.Color().fromString(h); }
  function E(type, mt, x, y, z, sx, sy, sz, rot, par) {
    var e = new pc.Entity(); e.addComponent('render', { type: type, material: mt, castShadows: false, receiveShadows: false });
    e.setLocalPosition(x, y, z); e.setLocalScale(sx, sy, sz); if (rot) e.setLocalEulerAngles(rot[0], rot[1], rot[2]); par.addChild(e); cur.n++; return e;
  }
  function G(name, par, x, y, z, ry) { var g = new pc.Entity(name); par.addChild(g); g.setLocalPosition(x || 0, y || 0, z || 0); if (ry) g.setLocalEulerAngles(0, ry, 0); return g; }
  function lamp(par, x, y, z, c, inten, rng) {
    var e = new pc.Entity(); e.addComponent('light', { type: 'omni', color: col(c), intensity: inten, range: rng, castShadows: false });
    e.setLocalPosition(x, y, z); par.addChild(e); A.CRS.lights.push(e); cur.lights.push(e); return e;
  }
  // canvas materials are cached per key so repeated swaps never grow memory
  function cm(key, w, h, fn, ei) { if (!canv[key]) canv[key] = A.canvasMat(w, h, fn, ei == null ? 0.6 : ei); return canv[key]; }

  // a rack face: n units of outboard gear (original artwork: plates, knobs, meters, LEDs)
  function rackFace(key, base, accent, plates) {
    return cm(key, 256, 512, function (g) {
      g.fillStyle = '#0b0b0d'; g.fillRect(0, 0, 256, 512);
      var n = plates.length, h = 512 / n;
      for (var i = 0; i < n; i++) {
        var y = i * h, p = plates[i];
        g.fillStyle = p === 'meter' ? '#1a1511' : base; g.fillRect(6, y + 4, 244, h - 8);
        g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(6, y + h - 7, 244, 3); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(6, y + 4, 244, 2);
        if (p === 'meter') {
          g.fillStyle = '#e9d9a8'; g.fillRect(24, y + 14, 90, h - 28); g.strokeStyle = '#2a2015'; g.lineWidth = 2; g.beginPath(); g.moveTo(40, y + h - 20); g.lineTo(88, y + 22); g.stroke();
          g.fillStyle = '#e9d9a8'; g.fillRect(140, y + 14, 90, h - 28); g.beginPath(); g.moveTo(156, y + h - 20); g.lineTo(190, y + 22); g.stroke();
        } else if (p === 'knobs') {
          for (var k = 0; k < 6; k++) { g.fillStyle = '#101010'; g.beginPath(); g.arc(34 + k * 38, y + h / 2, 11, 0, 6.3); g.fill(); g.fillStyle = accent; g.fillRect(33 + k * 38, y + h / 2 - 11, 2, 9); }
        } else if (p === 'comp') {
          for (var k2 = 0; k2 < 3; k2++) { g.fillStyle = '#101010'; g.beginPath(); g.arc(46 + k2 * 70, y + h / 2, 15, 0, 6.3); g.fill(); g.fillStyle = accent; g.fillRect(45 + k2 * 70, y + h / 2 - 15, 3, 12); }
          g.fillStyle = '#4fd37a'; g.fillRect(222, y + 14, 8, 8); g.fillStyle = '#d6a12f'; g.fillRect(222, y + 28, 8, 8);
        } else { g.fillStyle = accent; g.fillRect(16, y + h / 2 - 2, 224, 4); for (var j = 0; j < 8; j++) { g.fillStyle = '#0b0b0d'; g.fillRect(24 + j * 28, y + 12, 12, h - 24); } }
        g.fillStyle = '#8a8a90'; g.fillRect(10, y + 8, 4, 4); g.fillRect(242, y + 8, 4, 4); g.fillRect(10, y + h - 14, 4, 4); g.fillRect(242, y + h - 14, 4, 4);
      }
    }, 0.55);
  }
  function rack(par, x, z, ry, wood, face, h) {
    h = h || 1.9; var g = G('rack', par, x, 0, z, ry);
    E('box', wood, 0, h / 2, 0, 0.62, h, 0.5, null, g);
    E('box', face, 0, h / 2 + 0.02, 0.256, 0.54, h - 0.16, 0.012, null, g);
    E('box', wood, 0, h + 0.03, 0, 0.7, 0.06, 0.58, null, g);
    return g;
  }
  function sofa(par, x, z, ry, mt, wood) {
    var g = G('sofa', par, x, 0, z, ry);
    E('box', mt, 0, 0.4, 0, 2.3, 0.4, 0.95, null, g); E('box', mt, 0, 0.78, -0.36, 2.3, 0.5, 0.22, null, g);
    E('box', mt, -1.1, 0.62, 0.02, 0.22, 0.4, 0.95, null, g); E('box', mt, 1.1, 0.62, 0.02, 0.22, 0.4, 0.95, null, g);
    [-0.7, 0.0, 0.7].forEach(function (cx) { E('box', mt, cx, 0.66, 0.1, 0.66, 0.12, 0.66, null, g); });
    [[-1.05, -0.4], [1.05, -0.4], [-1.05, 0.4], [1.05, 0.4]].forEach(function (p) { E('cylinder', wood, p[0], 0.1, p[1], 0.08, 0.2, 0.08, null, g); });
    return g;
  }
  function floorLamp(par, x, z, stem, shade, c, inten) {
    var g = G('lamp', par, x, 0, z);
    E('cylinder', stem, 0, 0.02, 0, 0.32, 0.04, 0.32, null, g); E('cylinder', stem, 0, 0.8, 0, 0.03, 1.6, 0.03, null, g); E('cylinder', shade, 0, 1.72, 0, 0.42, 0.34, 0.42, null, g);
    lamp(g, 0, 1.7, 0, c, inten, 3.8); return g;
  }
  // a strip along a curve in the x/y plane running along z (slats or ribs): points are [x, y]
  function arcRun(par, mt, pts, depth, thick, z, extra) {
    for (var i = 0; i < pts.length - 1; i++) {
      var a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy) + (extra || 0.02);
      E('box', mt, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z, L, thick, depth, [0, 0, Math.atan2(dy, dx) * 180 / Math.PI], par);
    }
  }

  var LOOKS = {
    // ------------------------------------------------------------------ Moon Studio: plum fabric panels, curved timber slat ceiling, amber live room, lamps
    'moon-studio': function (st, L) {
      var fab = A.pbr('fabric', 1.2, 1.2, '#7a58a8', { gloss: 0.05, bump: 1.2, fill: 0.4 }), fabD = A.pbr('fabric', 1.2, 1.2, '#4a3070', { gloss: 0.05, bump: 1.2, fill: 0.4 });
      var wood = A.pbr('slat', 2, 1, '#d9b48a', { gloss: 0.55, bump: 0.9, fill: 0.4 }), woodD = A.pbr('slat', 1, 1, '#a88460', { gloss: 0.5, bump: 0.9, fill: 0.4 });
      var brass = A.BRASS(), velvet = A.pbr('leather', 1, 1, '#8a3d6a', { gloss: 0.25, bump: 0.5, fill: 0.4 }), rugM = A.pbr('rug', 2, 2, '#6a4a8c', { gloss: 0.1, bump: 1, fill: 0.4 });
      var shade = A.flat('#000', { em: '#ffb45a', ei: 1.6 }), stem = brass;
      // wall panels: fabric blocks with timber battens, dado and cornice
      function run(par, axis, fixed, a, b, sgn) {
        var w = 0.92, n = Math.max(1, Math.floor((b - a) / (w + 0.08))), step = (b - a) / n;
        for (var i = 0; i < n; i++) {
          var c = a + step * (i + 0.5), alt = i % 2 ? fabD : fab;
          if (axis === 'x') { E('box', alt, fixed, 1.5, c, 0.07, 2.0, step - 0.1, null, par); E('box', woodD, fixed, 1.5, a + step * i, 0.09, 2.1, 0.07, null, par); }
          else { E('box', alt, c, 1.5, fixed, step - 0.1, 2.0, 0.07, null, par); E('box', woodD, a + step * i, 1.5, fixed, 0.07, 2.1, 0.09, null, par); }
        }
        if (axis === 'x') { E('box', wood, fixed, 0.25, (a + b) / 2, 0.1, 0.5, b - a, null, par); E('box', wood, fixed, 2.78, (a + b) / 2, 0.14, 0.12, b - a, null, par); }
        else { E('box', wood, (a + b) / 2, 0.25, fixed, b - a, 0.5, 0.1, null, par); E('box', wood, (a + b) / 2, 2.78, fixed, b - a, 0.12, 0.14, null, par); }
      }
      run(L.W, 'x', -4.82, -4.4, 2.4, 0); run(L.E, 'x', 4.82, -4.4, 1.6, 0); run(L.E, 'x', 4.82, 3.6, 4.4, 0); run(L.S, 'z', 4.82, -4.4, 4.4, 0);
      // curved timber slat ceiling: a shallow dome hanging under the flat ceiling
      var sl = 17;
      for (var i = 0; i < sl; i++) {
        var x0 = -4.8 + (9.6 / sl) * i, x1 = x0 + 9.6 / sl;
        function yy(x) { return 3.12 - 0.62 * (1 - (x / 4.8) * (x / 4.8)); }
        var a = [x0, yy(x0)], b = [x1 - 0.03, yy(x1 - 0.03)], dx = b[0] - a[0], dy = b[1] - a[1];
        E('box', i % 3 === 2 ? woodD : wood, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0, Math.sqrt(dx * dx + dy * dy), 0.05, 9.4, [0, 0, Math.atan2(dy, dx) * 180 / Math.PI], L.C);
      }
      var rp = []; for (var k = 0; k <= 12; k++) { var rx = -4.8 + 9.6 * k / 12; rp.push([rx, 3.07 - 0.62 * (1 - (rx / 4.8) * (rx / 4.8))]); }
      [-3.2, 0, 3.2].forEach(function (z) { arcRun(L.C, woodD, rp, 0.14, 0.08, z); });
      // window: plum velvet curtains with a brass rail and an amber-lit live room behind the glass
      E('box', brass, 0, 2.62, -4.7, 6.3, 0.03, 0.03, null, L.G); E('box', brass, -3.15, 2.62, -4.7, 0.07, 0.07, 0.07, null, L.G); E('box', brass, 3.15, 2.62, -4.7, 0.07, 0.07, 0.07, null, L.G);
      [-1, 1].forEach(function (s) { for (var f = 0; f < 4; f++) E('box', velvet, s * (2.55 + f * 0.2), 1.62, -4.68 + (f % 2) * 0.05, 0.2, 2.0, 0.07, null, L.G); });
      E('box', woodD, 0, 0.5, -4.6, 6.2, 0.04, 0.5, null, L.G);
      // outboard racks in plum cabinets, round rug, velvet sofa, floor lamps, round table
      var face = rackFace('moon_rack', '#2a1d3a', '#e0a04a', ['meter', 'knobs', 'comp', 'knobs', 'plate', 'comp']);
      [-1, 1].forEach(function (s) { rack(L.G, s * 4.5, -3.2, -s * 90, woodD, face); });
      E('cylinder', rugM, -3.2, 0.014, 0.9, 3.0, 0.028, 3.0, null, L.G); E('cylinder', fabD, -3.2, 0.03, 0.9, 2.1, 0.01, 2.1, null, L.G);
      sofa(L.G, -4.1, 0.9, 90, velvet, woodD);
      E('cylinder', wood, -2.9, 0.38, 0.9, 0.8, 0.04, 0.8, null, L.G); E('cylinder', brass, -2.9, 0.18, 0.9, 0.08, 0.36, 0.08, null, L.G);
      floorLamp(L.G, -4.3, -0.5, stem, shade, '#ffb45a', 1.5); floorLamp(L.G, -4.3, 2.4, stem, shade, '#ffb45a', 1.3); floorLamp(L.G, 4.2, 4.2, stem, shade, '#ffb45a', 1.2);
      // live room (own layout): dark amber fabric walls, riser with a rug, gobo screens, a keyboard rig, pendant lamps
      var amber = A.flat('#000', { em: '#ff9a3a', ei: 1.3 }), afab = A.pbr('fabric', 3, 1.2, '#7a4a22', { gloss: 0.05, bump: 1.2, fill: 0.45 }), blk = A.flat('#17141a', { gloss: 0.5, fill: 0.3 });
      E('box', afab, -4.45, 1.6, -9.0, 0.1, 3.0, 8.2, null, L.LV); E('box', afab, 4.45, 1.6, -9.0, 0.1, 3.0, 8.2, null, L.LV); E('box', afab, 0, 1.6, -13.0, 8.8, 3.0, 0.1, null, L.LV);
      E('box', woodD, 0, 0.08, -10.6, 3.6, 0.16, 2.4, null, L.LV); E('cylinder', rugM, 0, 0.18, -10.6, 2.6, 0.02, 2.6, null, L.LV);
      E('box', blk, -3.0, 0.45, -9.0, 1.3, 0.9, 0.6, null, L.LV); E('box', A.flat('#e9e2d0', { gloss: 0.5, fill: 0.5 }), -3.0, 0.93, -8.8, 1.2, 0.04, 0.3, null, L.LV);
      [[-1.6, -7.2, 10], [2.2, -7.6, -12], [3.6, -9.4, -80]].forEach(function (g) { E('box', fabD, g[0], 0.9, g[1], 1.3, 1.8, 0.12, [0, g[2], 0], L.LV); E('box', woodD, g[0], 0.05, g[1], 1.4, 0.1, 0.3, [0, g[2], 0], L.LV); });
      [-2.5, 0, 2.5].forEach(function (x) { E('cylinder', brass, x, 2.9, -9.2, 0.03, 0.4, 0.03, null, L.LV); E('cylinder', amber, x, 2.6, -9.2, 0.5, 0.22, 0.5, null, L.LV); });
      L.live = lamp(L.LV, 0, 2.5, -8.6, '#ff9a3a', 1.9, 9);
      lamp(L.G, 0, 2.5, 0.5, '#f1d6ff', 1.6, 8); lamp(L.G, 0, 2.3, 3.2, '#ffd9a8', 1.3, 7); lamp(L.G, -2.5, 2.3, -1.5, '#e6d0ff', 1.0, 6);
      L.fill = '#b89ad8';
    },

    // ------------------------------------------------------------------ Grizzly Creek: cedar plank walls, exposed trusses, forest window on a porch, stone hearth
    'grizzly-creek': function (st, L) {
      var plank = A.pbr('floor', 3, 1, '#c08a58', { gloss: 0.3, bump: 1.2, fill: 0.4 }), plankD = A.pbr('floor', 1.5, 1.5, '#8a5a38', { gloss: 0.35, bump: 1.2, fill: 0.4 });
      var beam = A.pbr('slat', 1, 3, '#8d6240', { gloss: 0.4, bump: 1, fill: 0.4 }), brass = A.BRASS(), stone = A.pbr('brick', 2, 2, '#8e8a84', { gloss: 0.25, bump: 1.2, fill: 0.4 });
      var leather = A.pbr('leather', 1, 1, '#9a5a2e', { gloss: 0.4, bump: 0.8, fill: 0.4 }), rugM = A.pbr('rug', 2, 2, '#a85a3a', { gloss: 0.1, bump: 1, fill: 0.4 });
      var fire = A.flat('#000', { em: '#ff7a1c', ei: 2.4 });
      function planks(par, axis, fixed, a, b, y0, y1) {
        var h = 0.23, n = Math.floor((y1 - y0) / h);
        for (var i = 0; i < n; i++) {
          var y = y0 + h * (i + 0.5), mt = i % 3 === 1 ? plankD : plank;
          if (axis === 'x') E('box', mt, fixed, y, (a + b) / 2, 0.07, h - 0.018, b - a, null, par); else E('box', mt, (a + b) / 2, y, fixed, b - a, h - 0.018, 0.07, null, par);
        }
      }
      planks(L.W, 'x', -4.82, -4.4, 2.4, 0.0, 2.9); planks(L.E, 'x', 4.82, -4.4, 1.6, 0.0, 2.9); planks(L.E, 'x', 4.82, 3.6, 4.4, 0.0, 2.9); planks(L.S, 'z', 4.82, -4.4, 4.4, 0.0, 2.9);
      [[-4.78, -4.4], [-4.78, 2.4], [4.78, -4.4], [4.78, 1.6], [4.78, 3.6], [4.78, 4.4], [-4.4, 4.78], [4.4, 4.78], [0, 4.78]].forEach(function (p) {
        var par = p[0] < 0 && Math.abs(p[1]) < 4.5 ? L.W : p[0] > 0 && Math.abs(p[1]) < 4.5 ? L.E : L.S; E('box', beam, p[0], 1.45, p[1], Math.abs(p[0]) > 4 ? 0.2 : 0.22, 2.9, Math.abs(p[0]) > 4 ? 0.22 : 0.2, null, par);
      });
      // exposed trusses with king posts and angled braces, purlins along the room
      [-3.0, 0, 3.0].forEach(function (z) {
        E('box', beam, 0, 2.85, z, 9.6, 0.28, 0.2, null, L.C); E('box', beam, 0, 3.03, z, 0.2, 0.36, 0.2, null, L.C);
        [-1, 1].forEach(function (s) { E('box', beam, s * 2.4, 2.98, z, 3.0, 0.16, 0.16, [0, 0, -s * 14], L.C); });
      });
      [-3.6, -1.5, 1.5, 3.6].forEach(function (z) { E('box', beam, 0, 3.12, z, 9.6, 0.1, 0.1, null, L.C); });
      // window becomes a porch with a forest view (shared forest backdrop from the studio catalog)
      // layered forest (original, drawn in code): dawn sky, far ridge, three tree layers at different depths, two mist sheets
      var sky = cm('gz_sky', 8, 256, function (g) { var gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#6f8fa8'); gr.addColorStop(0.55, '#e9c9a0'); gr.addColorStop(1, '#f3e2c4'); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); }, 1.0);
      E('plane', sky, 0, 3.0, -13.5, 30, 1, 10, [90, 0, 0], L.G);
      var layers = [[-12.5, 'gz_far', '#7c9488', 0.62, 1.6, 9, 1.2, 1], [-10.5, 'gz_mid', '#4f6e5c', 0.9, 1.9, 7, 1.0, 1], [-8.6, 'gz_near', '#2c4a38', 1.0, 2.6, 5, 0.8, 1], [-7.2, 'gz_front', '#16301f', 1.0, 3.4, 3.4, 0.7, 1]];
      layers.forEach(function (ly, li) {
        var m = A.layerMat(ly[1], 2048, 512, function (g) {
          var seed = 7 + li * 13; function r() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
          g.fillStyle = ly[2];
          if (li === 0) { g.beginPath(); g.moveTo(0, 512); for (var x = 0; x <= 2048; x += 32) g.lineTo(x, 330 - 60 * Math.sin(x / 210) - 40 * Math.sin(x / 70 + 2) - r() * 12); g.lineTo(2048, 512); g.fill(); }
          var n = [60, 34, 22, 12][li];
          for (var i = 0; i < n; i++) {
            var x0 = r() * 2048, h = 150 + r() * 240 * (0.6 + li * 0.35), w = h * (0.32 + r() * 0.1), tiers = 7;
            g.fillRect(x0 - 3, 512 - h * 0.12, 6, h * 0.14);
            for (var t = 0; t < tiers; t++) { var ty = 512 - h * 0.1 - (h * 0.9) * t / tiers, tw = w * (1 - t / tiers) * 0.5 + 4; g.beginPath(); g.moveTo(x0 - tw, ty); g.lineTo(x0 + tw, ty); g.lineTo(x0, ty - h * 0.26); g.fill(); }
          }
        });
        E('plane', m, 0, ly[4], ly[0], 24, 1, ly[5], [90, 0, 0], L.G);
      });
      [-9.4, -7.9].forEach(function (z, i) { E('plane', A.layerMat('gz_mist' + i, 512, 128, function (g) { var gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(255,244,230,0)'); gr.addColorStop(0.5, 'rgba(255,244,230,' + (0.5 - i * 0.15) + ')'); gr.addColorStop(1, 'rgba(255,244,230,0)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 128); }), 0, 1.1 + i * 0.3, z, 24, 1, 2.6, [90, 0, 0], L.G); });
      E('box', beam, 0, 2.55, -4.72, 6.2, 0.28, 0.22, null, L.G); E('box', beam, 0, 0.93, -4.68, 6.2, 0.1, 0.34, null, L.G);
      [-2.9, 2.9].forEach(function (x) { E('box', beam, x, 1.75, -4.72, 0.22, 1.8, 0.22, null, L.G); });
      E('box', plankD, 0, 0.02, -5.7, 9.6, 0.05, 2.0, null, L.G);
      [-4.6, -2.3, 0, 2.3, 4.6].forEach(function (x) { E('box', beam, x, 0.55, -6.5, 0.14, 1.1, 0.14, null, L.G); }); E('box', beam, 0, 1.1, -6.5, 9.4, 0.12, 0.12, null, L.G);
      // hearth on the west wall, leather sofa facing it, woven rug, cedar gear cabinets with brass meters
      var hg = G('hearth', L.G, -4.55, 0, 0.9, 90);
      E('box', stone, 0, 1.1, -0.15, 1.9, 2.2, 0.55, null, hg); E('box', plankD, 0, 1.4, 0.2, 1.1, 0.8, 0.06, null, hg); E('box', fire, 0, 0.45, 0.14, 0.78, 0.5, 0.02, null, hg);
      E('box', stone, 0, 0.1, 0.25, 1.9, 0.2, 0.5, null, hg); E('box', beam, 0, 1.78, 0.18, 2.3, 0.12, 0.34, null, hg); E('box', brass, 0, 1.88, 0.2, 0.9, 0.02, 0.05, null, hg);
      E('box', stone, 0, 2.55, -0.18, 0.9, 0.7, 0.5, null, hg);
      lamp(L.G, -3.9, 0.7, 0.9, '#ff8a30', 2.2, 5.5);
      E('box', rugM, -2.9, 0.014, 0.9, 2.6, 0.028, 3.0, null, L.G);
      sofa(L.G, -2.5, 0.9, -90, leather, beam);
      var face = rackFace('grizzly_rack', '#2a1a10', '#d9a441', ['meter', 'meter', 'knobs', 'comp', 'knobs', 'plate']);
      [-1, 1].forEach(function (s) { rack(L.G, s * 4.5, -3.2, -s * 90, beam, face); });
      lamp(L.G, 0, 2.5, -4.2, '#cfeed6', 1.6, 8); lamp(L.G, 0, 2.4, 2.2, '#ffd9a0', 1.6, 8); lamp(L.G, 2.5, 2.3, -1.0, '#ffd9a0', 1.1, 6);
      L.live = null; L.fill = '#c08a58';
    }
  };

  function destroyCur() {
    if (!cur) return;
    cur.lights.forEach(function (l) { var i = A.CRS.lights.indexOf(l); if (i >= 0) A.CRS.lights.splice(i, 1); });
    cur.root.forEach(function (r) { r.destroy(); }); cur = null;
  }

  window.__wdLooks = {
    real: REAL,
    init: function (api) { A = api; A.layerMat = layerMat; if (!A.viewMat) A.viewMat = function (v) { return viewMat(v); }; },
    // returns { ok, entities, lights } ; 'wolves-den-studio' restores the default room
    apply: function (id, st) {
      if (!A) return null; destroyCur(); var d = A.dressing; A.GL.enabled = true;
      var def = id === 'wolves-den-studio' || !LOOKS[id];
      d.forEach(function (g) { g.enabled = def; });
      if (A.liveLightBase) { A.liveLightBase.light.color = col('#ffedd6'); A.liveLightBase.enabled = true; }
      if (def) return { ok: true, entities: 0, lights: 0 };
      cur = { n: 0, lights: [], root: [] };
      var L = { W: G('lkW', A.GW), E: G('lkE', A.GE), S: G('lkS', A.GS), C: G('lkC', A.ceilE), G: G('lkG', A.GC), LV: G('lkLive', id === 'moon-studio' ? A.GC : A.GL) };
      cur.root = [L.W, L.E, L.S, L.C, L.G, L.LV];
      LOOKS[id](st, L);
      if (id === 'grizzly-creek') { A.GL.enabled = false; if (A.liveLightBase) A.liveLightBase.enabled = false; }
      else { A.GL.enabled = id !== 'moon-studio'; if (L.live && A.liveLightBase) A.liveLightBase.enabled = false; }
      return { ok: true, entities: cur.n, lights: cur.lights.length };
    }
  };


  var lmats = {};
  function layerMat(key, w, h, fn) {
    if (lmats[key]) return lmats[key];
    var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d'); fn(g);
    var t = new pc.Texture(A.app.graphicsDevice, { mipmaps: true }); t.setSource(c); t.addressU = t.addressV = pc.ADDRESS_CLAMP_TO_EDGE;
    var m = new pc.StandardMaterial(); m.diffuse = col('#000000'); m.emissive = col('#ffffff'); m.emissiveMap = t; m.emissiveIntensity = 1; m.opacityMap = t; m.opacityMapChannel = 'a'; m.blendType = pc.BLEND_NORMAL; m.depthWrite = false; m.useLighting = false; m.update();
    lmats[key] = m; return m;
  }
  var vmats = {};
  function viewMat(v) {
    if (vmats[v]) return vmats[v];
    var m = new pc.StandardMaterial(); m.diffuse = col('#000000'); m.emissive = col('#ffffff'); m.emissiveIntensity = 1; m.useLighting = false; m.update(); vmats[v] = m;
    var img = new Image(); img.crossOrigin = 'anonymous';
    img.onload = function () { var t = new pc.Texture(A.app.graphicsDevice, { mipmaps: true }); t.setSource(img); t.addressU = t.addressV = pc.ADDRESS_CLAMP_TO_EDGE; m.emissiveMap = t; m.update(); };
    img.src = A.BASE + 'studios/views/' + v + '.jpg'; return m;
  }
})();
