(function () {
  // STUDIO ROW BLOCK (private preview, NOT in manifest.json). Replaces the Wolves Den street front built by villeWolves2.js with a single,
  // more believable Nashville 3050 block: weathered running-bond brick (original procedural textures), recessed windows and door, stone sills,
  // lintels and cornice, brass, a neighbouring loading-dock warehouse with road cases, concrete sidewalk with seams, kerb, patched asphalt,
  // warm window light, a localized hologram and a hover-cargo dock. Original geometry only. Visual only: no gameplay, storage or purchases.
  if (window.__vsrb) return; window.__vsrb = 1;
  var app = pc.app || pc.AppBase.getApplication();
  var BASE = window.__VL || 'https://raw.githubusercontent.com/cscbuilders/client-sites/ville/ville/live/';
  var TX = BASE + 'tex/studiorow/';
  window.__vsrSol = [[70.4, 86.2, -10.6, 3.8]];                         // world rects the player can't enter (warehouse + dock); villeWolves2 reads this
  window.__vsrStats = { entities: 0 };
  var anim = [];
  function C(h) { return new pc.Color().fromString(h); }
  var assets = {};
  function tex(n, srgb, dir) { dir = dir || TX; if (assets[dir + n]) return assets[dir + n]; var a = new pc.Asset('vsr_' + n, 'texture', { url: dir + n }, { srgb: !!srgb, anisotropy: 8, mipmaps: true }); app.assets.add(a); app.assets.load(a); return assets[dir + n] = a; }
  function on(a, fn) { if (a.resource) fn(a.resource); else a.ready(function (x) { fn(x.resource); }); }
  var mats = {};
  // textured PBR material shared per key/tint/options (tiling is baked into the batched UVs, so one material serves every piece size)
  function pbr(key, w, h, tile, tint, o) {
    o = o || {}; var id = [key, tint, o.gloss, o.bump, o.fill, o.metal].join('|'), dir = o.dir || TX;
    if (!mats[id]) {
      var FL = o.fill == null ? 0.2 : o.fill, m = new pc.StandardMaterial(); m.diffuse = C(tint || '#ffffff'); m.useMetalness = true; m.metalness = o.metal || 0; m.gloss = o.gloss == null ? 0.3 : o.gloss;
      var tc = C(tint || '#ffffff'); if (FL && !(o.metal > 0.5)) m.emissive = new pc.Color(tc.r * FL, tc.g * FL, tc.b * FL);
      on(tex(key + '_c.jpg', true, dir), function (t) { m.diffuseMap = t; if (m.emissive.r + m.emissive.g + m.emissive.b > 0) m.emissiveMap = t; m.update(); });
      on(tex(key + '_n.jpg', false, dir), function (t) { m.normalMap = t; m.bumpiness = o.bump == null ? 1.1 : o.bump; m.update(); });
      on(tex(key + '_r.jpg', false, dir), function (t) { m.glossMap = t; m.glossMapChannel = 'r'; m.glossInvert = true; m.gloss = o.gloss == null ? 0.9 : o.gloss * 2.4; m.update(); });
      m.update(); m.__tan = 1; mats[id] = m;
    }
    return { m: mats[id], uv: [Math.max(0.25, Math.round(w / tile * 4) / 4), Math.max(0.25, Math.round(h / tile * 4) / 4)] };
  }
  var plain = {};
  function flat(c, o) {
    o = o || {}; var k = c + '|' + (o.em || '') + (o.metal || 0) + (o.gloss || '') + (o.op || '') + (o.fill == null ? '' : o.fill) + (o.add ? 1 : 0); if (plain[k]) return plain[k];
    var m = new pc.StandardMaterial(); m.diffuse = C(c); m.useMetalness = true; m.metalness = o.metal || 0; m.gloss = o.gloss == null ? 0.4 : o.gloss;
    if (o.em) { m.emissive = C(o.em); m.emissiveIntensity = o.ei || 2; } else if (!o.op && (o.metal || 0) < 0.5) { var fc = C(c), ff = o.fill != null ? o.fill : 0.22; m.emissive = new pc.Color(fc.r * ff, fc.g * ff, fc.b * ff); }
    if (o.op) { m.opacity = o.op; m.blendType = o.add ? pc.BLEND_ADDITIVEALPHA : pc.BLEND_NORMAL; m.depthWrite = false; }
    m.update(); return plain[k] = m;
  }
  function cmat(w, h, fn, o) {                                         // canvas texture with alpha: o.glow = emissive, o.add = additive, o.ei, o.fill
    o = o || {}; var c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'));
    var t = new pc.Texture(app.graphicsDevice, { mipmaps: true }); t.setSource(c); var m = new pc.StandardMaterial(); m.useLighting = !!o.lit;
    if (o.lit) { m.diffuse = C('#ffffff'); m.diffuseMap = t; m.emissive = new pc.Color(.2, .2, .2); m.emissiveMap = t; m.emissiveIntensity = o.fill || .25; } else { m.diffuse = C('#000000'); m.emissive = C('#ffffff'); m.emissiveMap = t; m.emissiveIntensity = o.ei || 1.6; }
    if (o.alpha) { m.opacityMap = t; m.opacityMapChannel = 'a'; m.blendType = o.add ? pc.BLEND_ADDITIVEALPHA : pc.BLEND_NORMAL; m.depthWrite = false; m.alphaTest = 0; }
    if (o.dbl) m.cull = pc.CULLFACE_NONE; m.update(); return m;
  }
  var BRASS = function () { return flat('#c79a45', { metal: 1, gloss: 0.72 }); }, DARK = function () { return flat('#16171b', { metal: 0.55, gloss: 0.6 }); };
  var STONE = function () { return flat('#b8afa0', { gloss: 0.18, fill: 0.28 }); }, GRANITE = function () { return flat('#4b4c52', { gloss: 0.35, fill: 0.2 }); };

  window.__vsrBuild = function (world, F, H) {
    var cnt = 0;
    var batches = {}, UNIT = {}, Q = new pc.Quat(), V3 = new pc.Vec3(), S3 = new pc.Vec3(), MM = new pc.Mat4(), NM = new pc.Mat4();
    function unit(type) {
      if (UNIT[type]) return UNIT[type]; var dv = app.graphicsDevice, m = type === 'box' ? pc.createBox(dv, { halfExtents: new pc.Vec3(.5, .5, .5) }) : type === 'cylinder' ? pc.createCylinder(dv, { radius: .5, height: 1, heightSegments: 1, capSegments: 18 }) : type === 'sphere' ? pc.createSphere(dv, { radius: .5, latitudeBands: 10, longitudeBands: 14 }) : pc.createPlane(dv, { halfExtents: new pc.Vec2(.5, .5), widthSegments: 1, lengthSegments: 1 });
      var u = { P: [], N: [], T: [], I: [] }; m.getPositions(u.P); m.getNormals(u.N); m.getUvs(0, u.T); m.getIndices(u.I); return UNIT[type] = u;
    }
    function gmat(x, y, z, ry) { var g = new pc.Mat4(); Q.setFromEulerAngles(0, ry || 0, 0); g.setTRS(new pc.Vec3(x, y, z), Q.clone(), pc.Vec3.ONE); return { __gm: g }; }
    // one call per piece: static pieces are merged into one mesh per material (huge cut in draw calls); pieces with a real parent entity stay separate (animated pod, hologram)
    function B(type, mt, x, y, z, sx, sy, sz, rot, sh, par) {
      if (par && !par.__gm) { var e = new pc.Entity(); e.addComponent('render', { type: type, material: mt.m || mt, castShadows: !!sh, receiveShadows: false }); e.setLocalPosition(x, y, z); e.setLocalScale(sx, sy, sz); if (rot) e.setLocalEulerAngles(rot[0], rot[1], rot[2]); par.addChild(e); cnt++; return e; }
      var uv = mt.m ? mt.uv : [1, 1], mat = mt.m || mt, key = mat.id + '|' + (sh ? 1 : 0) + '|' + (par && par.__cont ? par.__cont.getGuid() : 'F'), bt = batches[key] || (batches[key] = { mat: mat, sh: !!sh, cont: par && par.__cont, parts: [{ P: [], N: [], T: [], I: [], n: 0 }] });
      var u = unit(type); Q.setFromEulerAngles(rot ? rot[0] : 0, rot ? rot[1] : 0, rot ? rot[2] : 0); MM.setTRS(V3.set(x, y, z), Q, S3.set(sx, sy, sz)); if (par) MM.mul2(par.__gm, MM.clone());
      NM.copy(MM).invert().transpose(); var pt = bt.parts[bt.parts.length - 1]; if (pt.n + u.P.length / 3 > 60000) { pt = { P: [], N: [], T: [], I: [], n: 0 }; bt.parts.push(pt); }
      var v = new pc.Vec3(), nv = new pc.Vec3(), i;
      for (i = 0; i < u.P.length; i += 3) { MM.transformPoint(v.set(u.P[i], u.P[i + 1], u.P[i + 2]), v); pt.P.push(v.x, v.y, v.z); NM.transformVector(nv.set(u.N[i], u.N[i + 1], u.N[i + 2]), nv); nv.normalize(); pt.N.push(nv.x, nv.y, nv.z); }
      for (i = 0; i < u.T.length; i += 2) pt.T.push(u.T[i] * uv[0], u.T[i + 1] * uv[1]);
      for (i = 0; i < u.I.length; i++) pt.I.push(u.I[i] + pt.n); pt.n += u.P.length / 3; cnt++; return null;
    }
    function flush() {
      var dv = app.graphicsDevice, nb = 0, tris = 0;
      Object.keys(batches).forEach(function (k) { var bt = batches[k]; bt.parts.forEach(function (pt) {
        var mesh = new pc.Mesh(dv); mesh.setPositions(pt.P); mesh.setNormals(pt.N); mesh.setUvs(0, pt.T); mesh.setIndices(pt.I);
        if (bt.mat.__tan) { try { var tg = pc.calculateTangents(pt.P, pt.N, pt.T, pt.I); mesh.setVertexStream(pc.SEMANTIC_TANGENT, tg, 4); } catch (er) { } }
        mesh.update(pc.PRIMITIVE_TRIANGLES); var e = new pc.Entity('vsrBatch'); e.addComponent('render', { meshInstances: [new pc.MeshInstance(mesh, bt.mat)], castShadows: bt.sh, receiveShadows: false }); (bt.cont || F).addChild(e); nb++; tris += pt.I.length / 3; }); });
      window.__vsrStats.batches = nb; window.__vsrStats.batchTris = Math.round(tris);
    }
    function box(mt, x0, x1, y0, y1, z0, z1, sh) { return B('box', mt, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, null, sh); }
    function lite(x, y, z, col, i, r) { var e = new pc.Entity(); e.addComponent('light', { type: 'omni', color: C(col), intensity: i, range: r, castShadows: false }); e.setLocalPosition(x, y, z); F.addChild(e); return e; }
    // ---- brick wall made of pieces around openings (so every window and door is a real recess with visible reveals)
    var ZF = 6.0, WD = 0.55;
    function brickBox(x0, x1, y0, y1, zf, tint, sh) { if (x1 - x0 < 0.02 || y1 - y0 < 0.02) return; B('box', pbr('brick', x1 - x0, y1 - y0, 1.8, tint, { gloss: 0.3 }), (x0 + x1) / 2, (y0 + y1) / 2, zf - WD / 2, x1 - x0, y1 - y0, WD, null, sh); }
    function band(x0, x1, y0, y1, holes, zf, tint) {
      var cur = x0; holes.sort(function (a, b) { return a[0] - b[0]; });
      holes.forEach(function (h) { brickBox(cur, h[0], y0, y1, zf, tint); brickBox(h[0], h[1], h[3], y1, zf, tint); brickBox(h[0], h[1], y0, h[2], zf, tint); cur = h[1]; });
      brickBox(cur, x1, y0, y1, zf, tint);
    }
    var T = '#d9c7bd', T2 = '#cdb9ae';
    var XL = -8.2, XR = 8.2;
    var gh = [[-7.2, -3.5, 0.95, 3.95], [-2.9, -1.7, 0.95, 3.95], [-1.4, 1.4, 0, 3.95], [3.0, 4.4, 0.95, 3.95]];            // ground band openings (door = middle one)
    band(XL, XR, 0.0, 4.7, gh, ZF, T);
    var uh = [[-7.2, -5.4, 5.5, 8.4], [-4.5, -2.7, 5.5, 8.4], [-1.7, 0.1, 5.5, 8.4], [1.5, 2.8, 5.5, 8.4], [4.6, 5.7, 5.5, 8.4], [6.5, 7.5, 5.5, 8.4]];
    band(XL, XR, 4.7, 9.4, uh, ZF, T2);
    band(XL, XR, 9.4, 11.0, [], ZF, T);
    // side returns and back, plain brick (never seen up close)
    B('box', pbr('brick', 12, 11, 1.8, '#a89488'), 0, 5.5, -1, 16.4, 11, 10, null, true);
    // ---- granite plinth, string course, cornice with dentils, parapet cap
    var gr = GRANITE(); box(gr, XL - .1, -1.5, 0, 0.8, ZF - 0.05, ZF + 0.14); box(gr, 1.5, XR + .1, 0, 0.8, ZF - 0.05, ZF + 0.14);
    var st = STONE(); box(st, XL - .1, XR + .1, 4.55, 4.85, ZF - 0.1, ZF + 0.14, true); box(st, XL - .1, XR + .1, 9.3, 9.5, ZF - 0.1, ZF + 0.1);
    box(st, XL - .2, XR + .2, 10.85, 11.15, ZF - 0.2, ZF + 0.32, true); box(st, XL - .3, XR + .3, 11.15, 11.4, ZF - 0.2, ZF + 0.55, true); box(st, XL - .1, XR + .1, 11.4, 11.6, ZF - 0.2, ZF + 0.2);
    for (var d = XL; d <= XR; d += 0.4) box(st, d, d + 0.2, 10.62, 10.86, ZF, ZF + 0.28);
    // ---- windows: stone sill + lintel with keystone, dark steel frame with mullions and a transom bar, glass, warm interior glow
    var glowCols = ['#ffb766', '#ffc77a', '#8a5c34', '#ffb766', '#6fdcff', '#ffb766'];
    function windowAt(h, i, ground, Z) {
      Z = Z == null ? Z : Z;
      var w = h[1] - h[0], cx = (h[0] + h[1]) / 2, y0 = h[2], y1 = h[3], hh = y1 - y0, gc = glowCols[i % glowCols.length], sy = (y0 + y1) / 2;
      B('box', flat('#000000', { em: gc, ei: ground ? 1.6 : 1.7 }), cx, sy, Z - WD + 0.04, w, hh, 0.04);                       // lit room behind
      for (var k = 0; k < 3; k++) B('box', flat('#2a1d15', { fill: 0.1 }), cx + (k - 1) * w * 0.28, y0 + hh * 0.35, Z - WD + 0.1, w * 0.04, hh * 0.7, 0.02);   // curtain folds / shelf silhouettes
      var fz = Z - 0.3, ft = 0.07, dk = DARK();
      box(dk, h[0], h[1], y0, y0 + ft, fz - 0.05, fz + 0.05); box(dk, h[0], h[1], y1 - ft, y1, fz - 0.05, fz + 0.05); box(dk, h[0], h[0] + ft, y0, y1, fz - 0.05, fz + 0.05); box(dk, h[1] - ft, h[1], y0, y1, fz - 0.05, fz + 0.05);
      box(dk, cx - 0.03, cx + 0.03, y0, y1, fz - 0.04, fz + 0.04); box(dk, h[0], h[1], y0 + hh * 0.7, y0 + hh * 0.7 + 0.05, fz - 0.04, fz + 0.04);
      B('box', flat('#9fb4c4', { op: 0.16, gloss: 0.97 }), cx, sy, fz + 0.01, w, hh, 0.02);
      box(st, h[0] - 0.15, h[1] + 0.15, y0 - 0.14, y0 + 0.02, Z - 0.5, Z + 0.3);                                         // sill
      box(st, h[0] - 0.2, h[1] + 0.2, y1, y1 + 0.28, Z - 0.5, Z + 0.18); box(st, cx - 0.12, cx + 0.12, y1 + 0.28, y1 + 0.42, Z - 0.2, Z + 0.2);   // lintel + keystone
    }
    gh.forEach(function (h, i) { if (h[2] > 0) windowAt(h, i, true); }); uh.forEach(function (h, i) { windowAt(h, i + 1, false); });
    // ---- entrance: stone surround, deep recess, transom, walnut frame (doors themselves are placed by villeWolves2 at z 5.5), kick plates, plaque, canopy
    box(st, -1.75, -1.4, 0, 4.3, ZF - 0.45, ZF + 0.22, true); box(st, 1.4, 1.75, 0, 4.3, ZF - 0.45, ZF + 0.22, true); box(st, -1.9, 1.9, 4.05, 4.45, ZF - 0.45, ZF + 0.3, true); box(st, -0.18, 0.18, 4.45, 4.7, ZF - 0.2, ZF + 0.3);
    B('box', flat('#0c0d10', { gloss: 0.6, metal: 0.3 }), 0, 1.65, 5.2, 2.8, 3.3, 0.15);
    B('box', flat('#000000', { em: '#ffcf8a', ei: 1.6 }), 0, 3.65, 5.45, 2.7, 0.55, 0.04);                                              // lit transom
    for (var q = -1; q <= 1; q++) box(DARK(), q * 0.9 - 0.025, q * 0.9 + 0.025, 3.4, 3.95, 5.42, 5.5);
    var walnut = pbr('slat', 1.2, 1.2, 1.2, '#d9cfc0', { gloss: 0.45, dir: BASE + 'tex/wolves/', fill: 0.15 });
    B('box', walnut, -1.4, 1.6, 5.6, 0.12, 3.3, 0.7); B('box', walnut, 1.4, 1.6, 5.6, 0.12, 3.3, 0.7); B('box', walnut, 0, 3.3, 5.6, 2.9, 0.14, 0.7);
    box(BRASS(), -1.3, 1.3, 0.02, 0.42, 5.47, 5.52); box(BRASS(), -1.45, 1.45, 0.0, 0.06, 5.2, 6.35);                                  // kick plate, threshold
    B('box', cmat(256, 64, function (g) { g.fillStyle = '#c79a45'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#2a2216'; g.font = '700 22px Georgia,serif'; g.textAlign = 'center'; g.fillText('WOLVES DEN', 128, 30); g.font = '600 14px Georgia,serif'; g.fillText('RECORDING', 128, 52); }, { lit: true, fill: 0.5 }), 2.35, 1.55, ZF + 0.16, 0.9, 0.24, 0.03);
    // steel canopy on tie rods
    box(DARK(), -2.3, 2.3, 4.7, 4.84, ZF, ZF + 1.5, true); box(BRASS(), -2.3, 2.3, 4.84, 4.9, ZF + 1.45, ZF + 1.5);
    [-2.1, 2.1].forEach(function (x) { B('cylinder', flat('#1d1e22', { metal: 0.6 }), x, 5.45, ZF + 1.0, 0.035, 1.5, 0.035, [0, 0, x < 0 ? -28 : 28]); });
    [-1.7, 1.7].forEach(function (x) { B('sphere', flat('#000000', { em: '#ffd699', ei: 3.2 }), x, 4.5, ZF + 1.1, 0.26, 0.2, 0.26); B('cylinder', BRASS(), x, 4.64, ZF + 1.1, 0.06, 0.2, 0.06); });
    // ---- main sign band + blade sign + ghost sign on the bricked arch
    var sign = cmat(1024, 256, function (g) {
      g.fillStyle = '#0d0d10'; g.fillRect(0, 0, 1024, 256); g.strokeStyle = '#c79a45'; g.lineWidth = 8; g.strokeRect(14, 14, 996, 228); g.lineWidth = 2; g.strokeRect(30, 30, 964, 196);
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f0d9a2'; g.font = '700 92px Georgia, "Times New Roman", serif'; g.fillText('WOLVES DEN', 512, 108); g.fillStyle = '#c79a45'; g.font = '600 46px Georgia, serif'; g.fillText('S T U D I O', 512, 188);
    }, { ei: 1.2 });
    box(DARK(), -4.2, 4.2, 9.55, 11.0, ZF + 0.02, ZF + 0.12, true); B('box', sign, 0, 10.28, ZF + 0.16, 8.0, 1.4, 0.06); box(BRASS(), -4.15, 4.15, 9.52, 9.58, ZF + 0.1, ZF + 0.2); box(BRASS(), -4.15, 4.15, 10.98, 11.04, ZF + 0.1, ZF + 0.2);
    [-3.2, 3.2].forEach(function (x) { B('cylinder', BRASS(), x, 9.35, ZF + 0.55, 0.05, 0.9, 0.05, [90, 0, 0]); B('sphere', flat('#000000', { em: '#ffdc9a', ei: 3 }), x, 9.3, ZF + 0.95, 0.22, 0.16, 0.22); });
    var blade = cmat(128, 512, function (g) { g.fillStyle = '#1a1b20'; g.fillRect(0, 0, 128, 512); g.strokeStyle = '#c79a45'; g.lineWidth = 5; g.strokeRect(8, 8, 112, 496); g.fillStyle = '#f0d9a2'; g.font = '700 46px Georgia,serif'; g.textAlign = 'center'; 'WOLVES'.split('').forEach(function (c, i) { g.fillText(c, 64, 70 + i * 52); }); g.fillStyle = '#c79a45'; 'DEN'.split('').forEach(function (c, i) { g.fillText(c, 64, 70 + 6 * 52 + 24 + i * 52); }); }, { ei: 1.0 });
    box(BRASS(), -8.55, -7.2, 8.6, 8.66, ZF + 0.2, ZF + 0.26); B('box', blade, -8.8, 6.5, ZF + 0.9, 0.12, 3.0, 0.7, [0, 0, 0]); var bl2 = B('box', blade, -8.8, 6.5, ZF + 0.9, 0.7, 3.0, 0.12);
    B('box', cmat(512, 256, function (g) { g.clearRect(0, 0, 512, 256); g.fillStyle = 'rgba(235,225,205,0.78)'; g.textAlign = 'center'; g.font = '800 64px Georgia,serif'; g.fillText('HAYWOOD', 256, 92); g.font = '700 40px Georgia,serif'; g.fillText('& SONS', 256, 140); g.font = '600 26px Georgia,serif'; g.fillText('PIANOS  ·  ORGANS  ·  SHEET MUSIC', 256, 196); g.strokeStyle = 'rgba(235,225,205,0.5)'; g.lineWidth = 3; g.strokeRect(20, 20, 472, 216); }, { lit: true, alpha: true, fill: 0.05 }), 6.05, 2.4, ZF + 0.02, 2.55, 1.9, 0.01);
    // arched ghost-sign recess: darker patched brick
    box(pbr('brick', 2.5, 2.3, 1.8, '#8a7468', { gloss: 0.2 }), 4.85, 7.4, 1.1, 3.55, ZF - 0.02, ZF + 0.0);
    // ---- downpipe, gutter, conduit, vents, wall lamp (brick wall detail)
    box(flat('#202226', { metal: 0.5, gloss: 0.5 }), 7.7, 7.85, 0.2, 10.9, ZF + 0.05, ZF + 0.2); box(flat('#202226', { metal: 0.5 }), 7.6, 7.95, 0.2, 0.4, ZF + 0.02, ZF + 0.24);
    for (var j = 0; j < 4; j++) box(DARK(), -8.1, -7.9, 1 + j * 2.6, 1.3 + j * 2.6, ZF + 0.02, ZF + 0.14);
    box(flat('#26282d', { metal: 0.6 }), 2.0, 2.15, 0.2, 4.6, ZF + 0.02, ZF + 0.1); B('box', flat('#303338', { metal: 0.5 }), 2.1, 3.0, ZF + 0.12, 0.34, 0.4, 0.14);
    // ---- planters
    [-2.7, 2.7].forEach(function (x) { B('box', pbr('conc', 1, 1, 3, '#9a948a', { gloss: 0.2 }), x, 0.42, ZF + 1.2, 0.9, 0.84, 0.7, null, false); B('sphere', flat('#2f5a34', { gloss: 0.1 }), x, 1.25, ZF + 1.2, 0.95, 1.05, 0.7); });
    // ---- right neighbour: low loading-dock warehouse (set back, shorter, painted darker brick), raised dock, roll-up door, cases
    var WZ = 5.2, WL = 9.0, WR = 24.0, WT = '#bba89d';
    band(WL, WR, 0, 4.5, [[11.6, 16.9, 1.15, 4.5], [17.9, 19.3, 0, 2.5]], WZ, WT);
    band(WL, WR, 4.5, 5.9, [[10.2, 12.2, 4.7, 5.6], [13.2, 15.2, 4.7, 5.6], [16.2, 18.2, 4.7, 5.6], [19.2, 21.2, 4.7, 5.6]], WZ, WT);
    box(st, WL, WR, 5.9, 6.1, WZ - 0.2, WZ + 0.2, true); box(flat('#2a2c32'), WL, WR, 6.1, 6.7, WZ - 0.2, WZ - 0.0, true);
    B('box', pbr('brick', 15, 6.7, 1.8, '#a89488'), 16.5, 3.3, -1.4, 15.2, 6.7, 12, null, true);
    // roll-up steel door set back in its opening, over a dark recess
    B('box', flat('#0b0c0f'), 14.25, 2.8, WZ - 0.5, 5.3, 3.35, 0.05);
    for (var r = 0; r < 14; r++) B('box', pbr('metal', 5, 0.3, 1.5, '#8a9096', { gloss: 0.5, metal: 0.5, dir: BASE + 'tex/wolves/' }), 14.25, 1.28 + r * 0.235, WZ - 0.3, 5.1, 0.21, 0.08);
    box(flat('#e1b02a', { fill: 0.3 }), 11.4, 11.6, 0.0, 4.6, WZ - 0.05, WZ + 0.12); box(flat('#e1b02a', { fill: 0.3 }), 16.9, 17.1, 0.0, 4.6, WZ - 0.05, WZ + 0.12);
    B('box', cmat(256, 64, function (g) { g.fillStyle = '#e1b02a'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#17181c'; g.font = '800 34px Arial'; g.textAlign = 'center'; g.fillText('BAY 2 \u00b7 KEEP CLEAR', 128, 44); }, { lit: true, fill: 0.5 }), 14.25, 4.85, WZ + 0.05, 3.2, 0.45, 0.02);
    // dock platform (poured concrete, bumpers, steps)
    B('box', pbr('conc', 12, 2.4, 3, '#a8a398', { gloss: 0.25 }), 15.0, 0.55, 6.4, 12, 1.1, 2.4, null, true); box(flat('#17181b', { gloss: 0.2 }), 11.0, 11.6, 0.3, 1.0, 7.6, 7.8); box(flat('#17181b', { gloss: 0.2 }), 16.8, 17.4, 0.3, 1.0, 7.6, 7.8);
    box(flat('#e1b02a', { fill: 0.3 }), 9.0, 21.0, 1.1, 1.14, 7.52, 7.6);
    for (var s3 = 0; s3 < 3; s3++) B('box', pbr('conc', 1.4, 0.4, 3, '#a8a398'), 21.6 + s3 * 0.45, 0.19 * (3 - s3), 7.0, 0.45, 0.38 * (3 - s3), 1.4, null, false);
    B('box', pbr('metal', 1.3, 2.5, 1.5, '#4a525a', { gloss: 0.45, metal: 0.6, dir: BASE + 'tex/wolves/' }), 18.6, 1.25, WZ - 0.25, 1.3, 2.5, 0.1); box(BRASS(), 18.2, 18.35, 1.0, 1.3, WZ - 0.18, WZ - 0.1);
    B('box', flat('#000000', { em: '#ffb040', ei: 3.2 }), 18.6, 3.2, WZ + 0.38, 0.5, 0.24, 0.3); box(DARK(), 18.35, 18.85, 3.05, 3.35, WZ + 0.1, WZ + 0.2);
    [[10.2, 12.2], [13.2, 15.2], [16.2, 18.2], [19.2, 21.2]].forEach(function (x, i) { windowAt([x[0], x[1], 4.7, 5.6], i + 2, false, WZ); });
    // ---- road cases (stacked, with corner trim, latches, stencil), on the dock and by the door
    var caseTex = function (label) { return cmat(256, 128, function (g) { g.fillStyle = '#1b1c20'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#d8d2c4'; g.font = '800 30px Arial'; g.textAlign = 'center'; g.fillText(label, 128, 58); g.fillStyle = '#c79a45'; g.fillRect(24, 74, 208, 5); g.font = '600 16px Arial'; g.fillStyle = '#d8d2c4'; g.fillText('FRAGILE · THIS SIDE UP', 128, 104); }, { lit: true, fill: 0.5 }); };
    function roadCase(x, y, z, w, h, d, label, ry) {
      var g = gmat(x, y, z, ry);
      var body = flat('#202228', { gloss: 0.45, fill: 0.3 });
      B('box', body, 0, h / 2, 0, w, h, d, null, false, g); var tr = flat('#9aa1a8', { metal: 1, gloss: 0.6 });
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (c) { B('box', tr, c[0] * (w / 2 - 0.02), h / 2, c[1] * (d / 2 - 0.02), 0.06, h + 0.02, 0.06, null, false, g); });
      B('box', tr, 0, h - 0.02, d / 2, w, 0.05, 0.03, null, false, g); B('box', tr, 0, 0.03, d / 2, w, 0.05, 0.03, null, false, g);
      B('box', tr, -w * 0.22, h * 0.7, d / 2 + 0.012, 0.12, 0.07, 0.03, null, false, g); B('box', tr, w * 0.22, h * 0.7, d / 2 + 0.012, 0.12, 0.07, 0.03, null, false, g);
      B('box', caseTex(label), 0, h * 0.4, d / 2 + 0.012, w * 0.6, h * 0.34, 0.01, null, false, g); B('box', DARK(), 0, h + 0.035, d * 0.3, 0.3, 0.05, 0.1, null, false, g);
    }
    roadCase(11.8, 1.1, 6.5, 1.3, 0.85, 0.8, 'FOH RACK 03'); roadCase(11.8, 1.95, 6.5, 1.1, 0.6, 0.8, 'SPLIT SNAKE'); roadCase(13.4, 1.1, 6.6, 0.9, 0.7, 0.7, 'WD-MIC 11', 6);
    roadCase(17.5, 1.1, 6.4, 1.5, 0.9, 0.9, 'BACKLINE A', -3); roadCase(17.5, 2.0, 6.4, 1.2, 0.5, 0.8, 'CABLES');
    roadCase(9.7, 0.0, 9.4, 1.0, 0.7, 0.7, 'WD-GTR 02', 12); roadCase(10.9, 0.0, 9.6, 0.8, 0.55, 0.6, 'PEDALS', -8);
    window.__vsrSol.push([71.0, 73.8, 4.5, 6.4]);                                  // cases left on the sidewalk
    // ---- hover cargo pod docked at the loading bay (3050 element): a hovering cargo drone on a mag-arm, glow under it
    var pod = new pc.Entity('vsrPod'); pod.setLocalPosition(21.6, 2.35, 9.4); F.addChild(pod); cnt++;
    var podP = { __gm: new pc.Mat4(), __cont: pod }; var hull = flat('#c9ced4', { metal: 0.7, gloss: 0.7, fill: 0.15 }), trim = flat('#25282e', { metal: 0.6, gloss: 0.6 });
    B('sphere', hull, 0, 0, 0, 2.5, 0.95, 1.2, null, true, podP); B('sphere', hull, 0.5, 0.18, 0, 1.2, 0.5, 0.95, null, false, podP); B('box', trim, 0, -0.05, 0, 2.45, 0.05, 0.12, null, false, podP); B('box', flat('#000000', { em: '#5cf2e0', ei: 3 }), -1.2, 0.0, 0.0, 0.05, 0.12, 0.7, null, false, podP);
    B('box', flat('#000000', { em: '#5cf2e0', ei: 2.4 }), 0.0, 0.14, 0.6, 1.2, 0.05, 0.04, null, false, podP); B('box', flat('#000000', { em: '#ff8a3d', ei: 2.4 }), 1.25, 0.0, 0.0, 0.05, 0.12, 0.5, null, false, podP);
    [-0.7, 0.7].forEach(function (x) { B('cylinder', trim, x, -0.38, 0, 0.55, 0.12, 0.55, null, false, podP); B('cylinder', flat('#000000', { em: '#5cf2e0', ei: 3.2 }), x, -0.46, 0, 0.45, 0.02, 0.45, null, false, podP); });
    B('cylinder', flat('#5cf2e0', { op: 0.12, add: true }), 0, -1.2, 0, 1.6, 2.1, 1.6, null, false, podP);
    box(trim, 20.0, 20.2, 0.0, 3.0, 5.4, 5.6); box(trim, 20.0, 22.0, 3.0, 3.12, 5.4, 5.7); B('cylinder', trim, 21.6, 2.9, 6.6, 0.12, 0.6, 0.12, [60, 0, 0], false);      // mag arm from the wall
    anim.push(function (t) { pod.setLocalPosition(21.6, 2.35 + Math.sin(t * 1.3) * 0.07, 9.4); pod.setLocalEulerAngles(0, Math.sin(t * 0.4) * 4, Math.sin(t * 1.1) * 1.2); });
    // ---- localized hologram above the entrance (3050): emitter puck + translucent sign that bobs and flickers a touch
    B('cylinder', DARK(), 0, 4.97, ZF + 0.8, 0.5, 0.1, 0.5); B('cylinder', flat('#000000', { em: '#5cf2e0', ei: 3 }), 0, 5.04, ZF + 0.8, 0.36, 0.02, 0.36); B('cylinder', flat('#5cf2e0', { op: 0.1, add: true }), 0, 5.55, ZF + 0.8, 0.9, 1.1, 0.9);
    var holoM = cmat(1024, 256, function (g) {
      g.clearRect(0, 0, 1024, 256); g.fillStyle = 'rgba(92,242,224,0.95)'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 104px "Arial Narrow",Arial,sans-serif'; g.fillText('NOW RECORDING', 512, 92);
      g.font = '600 48px Arial'; g.fillStyle = 'rgba(160,250,240,0.9)'; g.fillText('ROOM A  /  LIVE', 512, 188); g.strokeStyle = 'rgba(92,242,224,0.9)'; g.lineWidth = 5; g.strokeRect(10, 10, 1004, 236);
      for (var y = 0; y < 256; y += 6) { g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, y, 1024, 2); }
    }, { alpha: true, add: true, ei: 1.5 });
    var holo = B('box', holoM, 0, 5.9, ZF + 0.8, 3.2, 0.8, 0.01, null, false, F);
    anim.push(function (t) { var y = 5.9 + Math.sin(t * 1.6) * 0.06, f = 0.92 + 0.08 * Math.sin(t * 23) * (Math.sin(t * 0.7) > 0.9 ? 1.6 : 0.3); holo.setLocalPosition(0, y, ZF + 0.8); holoM.emissiveIntensity = 1.5 * f; holoM.update(); });
    // ---- street: concrete sidewalk with seams, kerb, gutter, drain, manhole, patched asphalt, hydrant, lamps and light spill
    var SW = 34, sidew = B('plane', pbr('conc', SW, 6.6, 3, '#c9c5bb', { gloss: 0.3, bump: 1.3 }), 9, 0.045, 9.3, SW, 1, 6.6); 
    box(pbr('conc', SW, 0.4, 3, '#bdb8ad', { gloss: 0.25 }), -8, 26, 0.0, 0.17, 12.6, 13.0, true); box(flat('#2a2b2e', { gloss: 0.5 }), -8, 26, 0.0, 0.03, 13.0, 13.5);
    box(flat('#e1b02a', { fill: 0.3 }), 8, 14, 0.17, 0.175, 12.6, 13.0);                                                    // painted no-parking kerb
    box(DARK(), -3.4, -2.2, 0.0, 0.035, 13.05, 13.45); for (var gi = 0; gi < 6; gi++) box(flat('#0a0a0c'), -3.35 + gi * 0.2, -3.25 + gi * 0.2, 0.036, 0.04, 13.05, 13.45);
    B('cylinder', flat('#2b2c30', { metal: 0.7, gloss: 0.5 }), 3.5, 0.02, 16.4, 0.9, 0.03, 0.9); B('cylinder', DARK(), 3.5, 0.035, 16.4, 0.7, 0.01, 0.7);
    var pm = cmatPatch(), pm2 = pm; B('plane', pm, -2, 0.026, 17.0, 10, 1, 5); B('plane', pm, 18, 0.027, 19.0, 9, 1, 4.5, [0, 180, 0]);
    // hydrant
    B('cylinder', flat('#b6291f', { gloss: 0.5 }), 6.6, 0.35, 10.9, 0.28, 0.7, 0.28, null, true); B('sphere', flat('#b6291f', { gloss: 0.5 }), 6.6, 0.75, 10.9, 0.32, 0.22, 0.32); B('cylinder', flat('#b6291f'), 6.6, 0.5, 10.9, 0.5, 0.14, 0.14, [0, 0, 90]); B('box', BRASS(), 6.6, 0.1, 10.9, 0.34, 0.08, 0.34);
    window.__vsrSol.push([68.1, 69.1, 6.4, 7.4]);
    // warm light spill from windows and door, loading-bay lamp, hologram glow
    lite(-2.5, 2.8, 8.4, '#ffb766', 1.7, 12); lite(17.0, 3.0, 8.6, '#ffb040', 1.5, 10); lite(1.5, 6.0, ZF + 1.8, '#5cf2e0', 1.0, 7);
    box(flat('#000000', { em: '#ffb766', ei: 0.6, op: 0.28 }), -6, 6, 0.06, 0.07, 7.0, 9.2); box(flat('#000000', { em: '#ffb040', ei: 0.6, op: 0.26 }), 12, 22, 0.06, 0.07, 8.0, 10.2);
    // props from other add-ons parked on the spot where the new sidewalk is: hide them (world dressing only, checked for a few seconds)
    var fixN = 0;
    var fixer = function () {
      if (++fixN > 600) { app.off('update', fixer); return; }
      if (fixN % 20) return;
      world.find(function (n) { return n.name === 'car_hatchback'; }).forEach(function (e) { var q = e.getPosition(); if (q.z < 9.2 && q.z > 3 && Math.abs(q.x - 62) < 8) e.parent.enabled = false; });
    };
    app.on('update', fixer);
    flush(); window.__vsrStats.entities = cnt;
    app.on('update', function () { var t = performance.now() / 1000; anim.forEach(function (f) { f(t); }); });
    function cmatPatch() {
      var m = new pc.StandardMaterial(); m.diffuse = C('#ffffff'); m.useMetalness = true; m.metalness = 0; m.gloss = 0.25; m.emissive = new pc.Color(.12, .12, .12);
      on(tex('patch_c.png', true), function (t) { m.diffuseMap = t; m.opacityMap = t; m.opacityMapChannel = 'a'; m.emissiveMap = t; m.update(); });
      on(tex('patch_n.jpg'), function (t) { m.normalMap = t; m.bumpiness = 1.2; m.update(); });
      m.blendType = pc.BLEND_NORMAL; m.depthWrite = false; m.update(); return m;
    }
  };
})();
