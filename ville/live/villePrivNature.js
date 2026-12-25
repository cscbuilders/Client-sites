/* PRIVATE SCRATCH. Hills, trees and grass edges, all original geometry made here in code (no models, no textures, no downloads
   except a small list of tuft spots). It only swaps pictures: the game's 26 cone hills and 72 ball/cone trees and the draft's 11
   lane trees are hidden (not removed), and their collisions are left exactly as they are.
   Off: play.html?nature=off or __vnature.set(false). Parts: __vnature.part('ridges'|'trees'|'tufts', false). */
(function () {
  if (window.__vnature) return;
  var app = pc.app || pc.AppBase.getApplication(), dev = app.graphicsDevice, Q = location.search;
  var st = window.__vnature = { on: !/[?&]nature=off/.test(Q), err: '', info: {}, parts: { ridges: true, trees: true, tufts: true }, active: false };
  var world, cam, root, ready = false, hidden = [], trees = [], groups = [], ridges = [], tufts = null, tuftG = [], lawn = [.3, .55, .2], fillAt = [1e9, 1e9], tuftAt = [1e9, 1e9], lastKey = '', xcols = [];
  function rng(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function h3(x, y, z) { var n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return n - Math.floor(n); }
  function noise(x, y, z) {          // smooth value noise, 0..1
    var xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
    function L(a, b, t) { return a + (b - a) * t; }
    return L(L(L(h3(xi, yi, zi), h3(xi + 1, yi, zi), u), L(h3(xi, yi + 1, zi), h3(xi + 1, yi + 1, zi), u), v), L(L(h3(xi, yi, zi + 1), h3(xi + 1, yi, zi + 1), u), L(h3(xi, yi + 1, zi + 1), h3(xi + 1, yi + 1, zi + 1), u), v), w);
  }
  function lin(c) { return Math.max(0, Math.min(255, Math.round(Math.pow(Math.max(0, c), 2.2) * 255))); }      // this engine reads vertex colours as linear light
  function B() { return { p: [], n: [], c: [], i: [] }; }
  var NORM = null;          // set while tree meshes are built: the leaf texture's average, in linear light
  function ch(v, k) { return NORM ? Math.max(0, Math.min(255, Math.round(Math.pow(Math.max(0, v), 2.2) / NORM[k] * 255))) : lin(v); }
  function V(b, x, y, z, nx, ny, nz, r, g, bl) { b.p.push(x, y, z); var l = Math.hypot(nx, ny, nz) || 1; b.n.push(nx / l, ny / l, nz / l); b.c.push(ch(r, 0), ch(g, 1), ch(bl, 2), 255); return b.p.length / 3 - 1; }
  function mesh(b, uv) { var m = new pc.Mesh(dev), u = [], i; m.setPositions(b.p); m.setNormals(b.n); if (uv) { for (i = 0; i < b.p.length; i += 3) u.push((b.p[i] + .5 * b.p[i + 2]) / uv, (b.p[i + 1] + .35 * b.p[i + 2]) / uv); m.setUvs(0, u); } m.setColors32(new Uint8Array(b.c)); m.setIndices(b.i); m.update(pc.PRIMITIVE_TRIANGLES); m.tris = b.i.length / 3; return m; }
  function material(o) { var m = new pc.StandardMaterial(); m.diffuse = new pc.Color(1, 1, 1); m.diffuseVertexColor = true; m.useMetalness = true; m.metalness = 0; m.gloss = .12; m.specular = new pc.Color(.04, .04, .04); if (o && o.two) m.cull = pc.CULLFACE_NONE; if (o && o.nofog) m.useFog = false; m.update(); return m; }
  // ---- unit ball, two levels of detail
  var ICO = (function () {
    var t = (1 + Math.sqrt(5)) / 2, v = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(function (q) { var l = Math.hypot(q[0], q[1], q[2]); return [q[0] / l, q[1] / l, q[2] / l]; });
    var f = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
    function sub(o) { var vv = o.v.slice(), ff = [], mid = {}; function m(a, b) { var k = a < b ? a + '_' + b : b + '_' + a; if (mid[k] == null) { var p = [vv[a][0] + vv[b][0], vv[a][1] + vv[b][1], vv[a][2] + vv[b][2]], l = Math.hypot(p[0], p[1], p[2]); vv.push([p[0] / l, p[1] / l, p[2] / l]); mid[k] = vv.length - 1; } return mid[k]; }
      o.f.forEach(function (q) { var a = m(q[0], q[1]), b = m(q[1], q[2]), c = m(q[2], q[0]); ff.push([q[0], a, c], [q[1], b, a], [q[2], c, b], [a, b, c]); }); return { v: vv, f: ff }; }
    var l0 = { v: v, f: f }; return [l0, sub(l0)];
  })();
  // one leafy clump: a lumpy ball, lighter and yellower on top, darker underneath and where it sits inside its neighbours
  function blob(b, lod, c, r, col, seed, crown, others) {
    var ico = ICO[lod ? 0 : 1], base = b.p.length / 3;
    ico.v.forEach(function (u) {
      var k = 1 + (lod ? .14 : .2) * (noise(u[0] * 1.7 + seed, u[1] * 1.7 + seed * .7, u[2] * 1.7 - seed) - .5) * 2, sq = u[1] < -.2 ? 1 - .35 * (-.2 - u[1]) : 1;
      var x = c[0] + u[0] * r[0] * k, y = c[1] + u[1] * r[1] * k * sq, z = c[2] + u[2] * r[2] * k, up = Math.max(0, Math.min(1, (y - crown[1]) / (crown[3] * 1.5) + .5)) * .72 + (u[1] * .5 + .5) * .28, sh = .64 + .38 * up + .1 * (noise(x * .9, y * .9, z * .9) - .5), ao = 1;
      others.forEach(function (o) { if (o === c) return; var d = Math.hypot((x - o[0]) / o[3], (y - o[1]) / o[4], (z - o[2]) / o[3]); ao = Math.min(ao, Math.max(0, Math.min(1, (d - .7) / .45))); });
      sh *= .62 + .38 * ao; var nx = u[0] * .34 + (x - crown[0]) * .66 / crown[3], ny = u[1] * .34 + (y - crown[1]) * .66 / crown[3] + .16, nz = u[2] * .34 + (z - crown[2]) * .66 / crown[3];
      V(b, x, y, z, nx, ny, nz, col[0] * sh * (1 + .05 * up), col[1] * sh * (1 + .03 * up), col[2] * sh * (1 - .08 * up));
    });
    ico.f.forEach(function (q) { b.i.push(base + q[0], base + q[1], base + q[2]); });
  }
  function trunk(b, lod, h, r0, r1, lean, col) {
    var sides = lod ? 4 : 6, rings = lod ? 2 : 4, j, s, base = b.p.length / 3;
    for (j = 0; j < rings; j++) { var t = j / (rings - 1), r = (r0 + (r1 - r0) * t) * (j === 0 ? 1.45 : 1), ox = lean[0] * t * t, oz = lean[1] * t * t, sh = .55 + .45 * t;
      for (s = 0; s < sides; s++) { var a = s / sides * 6.2832; V(b, ox + Math.cos(a) * r, h * t, oz + Math.sin(a) * r, Math.cos(a), .15, Math.sin(a), col[0] * sh, col[1] * sh, col[2] * sh); } }
    for (j = 0; j < rings - 1; j++) for (s = 0; s < sides; s++) { var a0 = base + j * sides + s, a1 = base + j * sides + (s + 1) % sides, b0 = a0 + sides, b1 = a1 + sides; b.i.push(a0, b0, a1, a1, b0, b1); }
  }
  // broadleaf: a trunk and a crown made of overlapping clumps. spec: h height, tr trunk share of the height, w crown radius, n clumps, col leaf colour
  function broadleaf(spec, lod) {
    var b = B(), R = rng(spec.seed), h = spec.h, th = h * spec.tr, w = spec.w, ch = h - th, cy = th + ch * .52, crown = [0, cy, 0, Math.max(w, ch * .5)], cl = [], k, n = lod ? 5 : spec.n;
    trunk(b, lod, th + ch * .35, spec.tw, spec.tw * .45, [(R() - .5) * .5, (R() - .5) * .5], [.3, .23, .18]);
    cl.push([0, th + ch * .6, 0, w * .6, ch * .42]);
    for (k = 1; k < n; k++) { var a = k * 2.39996 + R() * .5, up = ((k * 7) % 5) / 4, d = w * (.52 + .2 * R()) * (1 - .42 * up), rr = w * (.3 + .13 * R()) * (lod ? 1.45 : 1); cl.push([Math.cos(a) * d, th + ch * (.2 + .5 * up + .06 * R()), Math.sin(a) * d, rr, rr * (.76 + .18 * R())]); }
    cl.forEach(function (c, i) { var t = 1 + .14 * ((i % 3) - 1); blob(b, lod, c, [c[3], c[4], c[3]], [spec.col[0] * t, spec.col[1] * t, spec.col[2] * t], spec.seed * 3.1 + i * 7.7, crown, cl); });
    return mesh(b, 2.4);
  }
  // pine or cedar: stacked ragged skirts that droop at the rim, closed underneath so they hold up from below
  function conifer(spec, lod) {
    var b = B(), R = rng(spec.seed), h = spec.h, y0 = h * spec.tr, tiers = lod ? 3 : spec.n, sides = lod ? 5 : 8, t, s;
    trunk(b, lod, h * .96, spec.tw, spec.tw * .25, [(R() - .5) * .3, (R() - .5) * .3], [.29, .21, .16]);
    for (t = 0; t < tiers; t++) {
      var f = t / tiers, yb = y0 + (h - y0) * f, th = (h - y0) / tiers * (lod ? 1.5 : 1.75), r = spec.w * (1 - f * .84) * (.9 + .2 * R()), rot = R() * 6.28, base = b.p.length / 3, sh = .78 + .3 * f;
      var apex = V(b, 0, Math.min(h, yb + th), 0, 0, 1, 0, spec.col[0] * sh * .8, spec.col[1] * sh * .8, spec.col[2] * sh * .8), under = V(b, 0, yb + r * .12, 0, 0, -1, 0, spec.col[0] * .3, spec.col[1] * .3, spec.col[2] * .3);
      for (s = 0; s < sides; s++) { var a = rot + s / sides * 6.2832, rr = r * (.8 + .4 * R()), dr = -r * (.14 + .14 * R()), li = sh * (1.02 + .2 * R()); V(b, Math.cos(a) * rr, yb + dr, Math.sin(a) * rr, Math.cos(a) * .8, .62, Math.sin(a) * .8, spec.col[0] * li * 1.12, spec.col[1] * li * 1.1, spec.col[2] * li); }
      for (s = 0; s < sides; s++) { var p0 = base + 2 + s, p1 = base + 2 + (s + 1) % sides; b.i.push(apex, p1, p0, under, p0, p1); }
    }
    return mesh(b, 1.7);
  }
  var KINDS = [
    { k: 'oak', f: broadleaf, h: 9, tr: .3, w: 3.9, n: 12, tw: .34, col: [.21, .37, .13], seed: 11 },
    { k: 'poplar', f: broadleaf, h: 12, tr: .34, w: 2.9, n: 11, tw: .3, col: [.26, .43, .15], seed: 23 },
    { k: 'maple', f: broadleaf, h: 6.5, tr: .32, w: 2.7, n: 9, tw: .22, col: [.31, .46, .16], seed: 37 },
    { k: 'pine', f: conifer, h: 13, tr: .42, w: 2.5, n: 6, tw: .26, col: [.13, .27, .15], seed: 51 },
    { k: 'cedar', f: conifer, h: 8, tr: .1, w: 1.9, n: 7, tw: .2, col: [.15, .3, .17], seed: 67 }
  ];
  function buildKinds() {
    var mat = material(), MAX = 420;
    try {
      var lm = null; app.root.find(function (n) { return n.name === 'tree' && !!n.render; }).forEach(function (n) { n.render.meshInstances.forEach(function (mi) { var m = mi.material; if (!lm && m && m.diffuseMap && /leaf/i.test(m.name || '')) lm = m; }); });
      if (lm && !/[?&]leaf=off/.test(Q) && window.__vtex && window.__vtex.is(lm.diffuseMap)) { NORM = [.53, .579, .459]; mat.diffuseMap = lm.diffuseMap; mat.update(); st.info.leafTex = [lm.diffuseMap.width, NORM, 'compressed'];      /* a compressed picture cannot be read back, so its average colour (measured from the same picture) is written in */
      } else if (lm && !/[?&]leaf=off/.test(Q)) { var c = document.createElement('canvas'), x, d, i, a = [0, 0, 0]; c.width = c.height = 32; x = c.getContext('2d'); x.drawImage(lm.diffuseMap.getSource(), 0, 0, 32, 32); d = x.getImageData(0, 0, 32, 32).data;
        for (i = 0; i < d.length; i += 4) { a[0] += Math.pow(d[i] / 255, 2.2); a[1] += Math.pow(d[i + 1] / 255, 2.2); a[2] += Math.pow(d[i + 2] / 255, 2.2); }
        NORM = a.map(function (v) { return Math.max(.02, v / 1024 * 1.0); }); mat.diffuseMap = lm.diffuseMap; mat.update(); st.info.leafTex = [lm.diffuseMap.width, NORM.map(function (v) { return +v.toFixed(3); })]; }
    } catch (e) { NORM = null; st.info.leafTex = 'none: ' + e.message; }
    KINDS.forEach(function (K, ki) {
      [0, 1].forEach(function (lod) {
        var m = K.f(K, lod), mi = new pc.MeshInstance(m, mat), e = new pc.Entity('VNat_' + K.k + lod), data = new Float32Array(MAX * 16);
        var vb = new pc.VertexBuffer(dev, pc.VertexFormat.getDefaultInstancingFormat(dev), MAX, { usage: pc.BUFFER_DYNAMIC, data: data });
        e.addComponent('render', { meshInstances: [mi], castShadows: lod === 0, receiveShadows: lod === 0 }); mi.setInstancing(vb); mi.cull = false; mi.instancingCount = 0; e.enabled = false; root.addChild(e);
        groups.push({ kind: ki, lod: lod, e: e, mi: mi, vb: vb, data: data, max: MAX, tris: m.tris, n: 0 });
      });
    });
    NORM = null;
    st.info.treeTris = KINDS.map(function (K, ki) { return K.k + ' ' + groups[ki * 2].tris + '/' + groups[ki * 2 + 1].tris; }).join(', ');
  }
  // ---- where the trees go
  function col3(n) { var m = n.render && n.render.meshInstances[0] && n.render.meshInstances[0].material; return m && m.diffuse; }
  function is(c, r, g, b) { return c && Math.abs(c.r - r) < .012 && Math.abs(c.g - g) < .012 && Math.abs(c.b - b) < .012; }
  function gatherTrees() {
    var R = rng(4242), found = { leaf: 0, pine: 0, trunk: 0, lane: 0, cones: 0 };
    world.children.forEach(function (n) {
      if (!n.render || !n.enabled) return; var c = col3(n), p = n.getLocalPosition(), s = n.getLocalScale(), ty = n.render.type;
      if (ty === 'sphere' && is(c, .247, .49, .227)) { found.leaf++; hidden.push(n); var top = p.y + s.y / 2, big = s.x > 4.4; trees.push({ x: p.x, z: p.z, kind: big ? (R() < .6 ? 0 : 1) : (R() < .5 ? 2 : 0), h: top * (big ? 1.12 : 1.2), w: s.x / 2 * 1.2, yaw: R() * 360 }); }
      else if (ty === 'cone' && is(c, .184, .369, .208)) { found.pine++; hidden.push(n); trees.push({ x: p.x, z: p.z, kind: R() < .6 ? 3 : 4, h: (p.y + s.y / 2) * 1.25, w: 0, yaw: R() * 360 }); }
      else if (ty === 'cylinder' && is(c, .353, .251, .188)) { found.trunk++; hidden.push(n); }
      else if (ty === 'cone' && s.x > 200 && (is(c, .247, .424, .251) || is(c, .29, .478, .267))) { found.cones++; hidden.push(n); n._vnRidge = true; }
    });
    laneNodes();
    (st.lane || []).forEach(function (t) { found.lane++; var small = t[3] < .8; trees.push({ x: t[0], z: t[1], kind: small ? 2 : (found.lane % 3 === 0 ? 1 : 0), h: 6.5 * t[4] * (small ? 1.05 : 1.3), w: 2.6 * t[3] * 1.25, yaw: t[2] }); });
    // new trees near the slice (each gets a trunk collider through the private build's own collider list)
    [[84, 44, 0, 10.5], [90, 52, 1, 13], [86, 61, 3, 14], [92, 68, 0, 9.5], [84, 74, 4, 8], [97, 58, 3, 15], [99, 45, 1, 12.5], [40, 82, 2, 6.5], [52, 86, 0, 10], [63, 80, 3, 13.5], [70, 90, 4, 8.5], [46, 97, 1, 12], [58, 99, 0, 9], [80, 96, 3, 14.5], [33, 99, 4, 7.5], [88, 86, 0, 11],
      [18, 30, 1, 12], [33, 28, 0, 10.5], [48, 30, 3, 14], [62, 27, 0, 9.5], [76, 31, 4, 8.5], [90, 33, 1, 12.5]].forEach(function (q) { trees.push({ x: q[0], z: q[1], kind: q[2], h: q[3], w: 0, yaw: R() * 360, added: true }); xcols.push([q[0] - .32, q[0] + .32, q[1] - .32, q[1] + .32]); });
    // far woods: clumps between the town and the ridges. Too far to walk into in play; they have no colliders.
    var clumps = 0, tries = 0;
    while (clumps < 40 && tries++ < 400) {
      var a = R() * 6.2832, d = 235 + 190 * R(), cx = 20 + Math.cos(a) * d, cz = 10 + Math.sin(a) * d; if (Math.hypot(cx - 250, cz + 10) < 85) continue; clumps++;
      var conif = R() < .4, n = 5 + (R() * 6 | 0), i;
      for (i = 0; i < n; i++) { var k = conif ? (R() < .7 ? 3 : 4) : (R() < .45 ? 0 : R() < .75 ? 1 : 2); trees.push({ x: cx + (R() - .5) * 30, z: cz + (R() - .5) * 30, kind: k, h: KINDS[k].h * (.8 + .55 * R()), w: 0, yaw: R() * 360, far: true }); }
    }
    hidden.forEach(function (n) { if (n._vnWas === undefined) n._vnWas = n._enabled; });
    trees.forEach(function (t) { var K = KINDS[t.kind], sy = t.h / K.h, sw = t.w ? Math.max(.7, Math.min(1.6, t.w / K.w)) : sy * (.9 + .2 * R()); t.sy = sy; t.sw = (sw + sy) / 2; });
    st.info.found = found; st.info.trees = trees.length; st.trees = trees;      /* read-only for other private scripts (the airstrip checks its ground is clear) */
  }
  function laneNodes() { var add = 0; app.root.find(function (n) { return n.name === 'tree' && !!n.render && !n._vnLane; }).forEach(function (n) { n._vnLane = true; n._vnWas = n._enabled; hidden.push(n); add++; }); return add; }
  var M4 = new pc.Mat4(), Q4 = new pc.Quat(), P3 = new pc.Vec3(), S3 = new pc.Vec3();
  function fillTrees(cx, cz) {
    var H = window.__h3d, low = H && H.q === 'low', nearD = low ? 42 : 78, farD = low ? 430 : 560, cnt = []; groups.forEach(function (g) { g.n = 0; });
    trees.forEach(function (t) {
      var d = Math.hypot(t.x - cx, t.z - cz); if (d > farD) return; var g = groups[t.kind * 2 + (d < nearD ? 0 : 1)]; if (g.n >= g.max) return;
      P3.set(t.x, -.03, t.z); Q4.setFromEulerAngles(0, t.yaw, 0); S3.set(t.sw, t.sy, t.sw); M4.setTRS(P3, Q4, S3); g.data.set(M4.data, g.n * 16); g.n++;
    });
    var tris = 0, shown = 0; groups.forEach(function (g) { g.vb.setData(g.data.buffer); g.mi.instancingCount = g.n; g.e.enabled = g.n > 0; if (g.lod === 0 && g.e.render.castShadows === low) g.e.render.castShadows = !low; tris += g.n * g.tris; shown += g.n; });
    fillAt = [cx, cz]; st.info.treesShown = shown; st.info.treeTrisDrawn = tris; st.info.treeCalls = groups.filter(function (g) { return g.n > 0; }).length;
  }
  // ---- ridges: three long rolling lines one behind the other, each a bit taller, bluer and hazier than the one in front
  var RIDGE = [{ R: 455, D: 120, h0: 34, h1: 76, col: [.2, .35, .16], haze: .36, seed: 3 }, { R: 610, D: 150, h0: 78, h1: 132, col: [.17, .3, .19], haze: .58, seed: 9 }, { R: 790, D: 170, h0: 118, h1: 188, col: [.15, .26, .22], haze: .76, seed: 17 }];
  function buildRidges() {
    RIDGE.forEach(function (L, li) {
      var b = B(), N = 288, Mr = 7, R = rng(L.seed * 991), ph = [R() * 6.28, R() * 6.28, R() * 6.28, R() * 6.28, R() * 6.28], i, j;
      function H(a) { var f = .5 + .5 * (.46 * Math.sin(3 * a + ph[0]) + .27 * Math.sin(5 * a + ph[1]) + .15 * Math.sin(9 * a + ph[2]) + .08 * Math.sin(17 * a + ph[3]) + .04 * Math.sin(31 * a + ph[4])); f = f * f * (3 - 2 * f); return L.h0 + (L.h1 - L.h0) * f; }
      function P(a, t) { var r = L.R - t * L.D + 9 * Math.sin(7 * a + ph[1]), y = t >= 1 ? -1.5 : H(a) * Math.pow(Math.cos(t * 1.5708), 1.25) * (1 + .05 * Math.sin(41 * a + t * 9)); return [Math.cos(a) * r, y, Math.sin(a) * r]; }
      for (i = 0; i <= N; i++) for (j = 0; j <= Mr; j++) {
        var a = i / N * 6.2832, t = j / Mr, p = P(a, t), pa = P(a + .004, t), pt = P(a, Math.min(1, t + .02)), ux = pa[0] - p[0], uy = pa[1] - p[1], uz = pa[2] - p[2], vx = pt[0] - p[0], vy = pt[1] - p[1], vz = pt[2] - p[2];
        var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; if (ny < 0) { nx = -nx; ny = -ny; nz = -nz; }
        var patch = .82 + .36 * noise(p[0] * .012 + li * 7, p[1] * .03, p[2] * .012), woods = .86 + .2 * noise(p[0] * .05, li * 3.3, p[2] * .05), dark = 1 - .16 * (1 - t), foot = li === 0 ? Math.max(0, (t - .72) / .28) : 0, sh = patch * woods * dark;
        V(b, p[0], p[1], p[2], nx, ny + .0001, nz, L.col[0] * sh * (1 - foot) + lawn[0] * foot, L.col[1] * sh * (1 - foot) + lawn[1] * foot, L.col[2] * sh * (1 - foot) + lawn[2] * foot);
      }
      for (i = 0; i < N; i++) for (j = 0; j < Mr; j++) { var q0 = i * (Mr + 1) + j, q1 = q0 + 1, q2 = q0 + Mr + 1, q3 = q2 + 1; b.i.push(q0, q1, q2, q2, q1, q3); }
      // lit colour is scaled down by the haze share; the haze itself is added as plain colour and follows the scene's fog colour
      var m = mesh(b), mat = material({ two: true, nofog: true }), k = 1 - L.haze; mat.diffuse = new pc.Color(k, k, k); mat.emissive = new pc.Color(0, 0, 0); mat.update();
      var e = new pc.Entity('VNat_ridge' + li); e.addComponent('render', { meshInstances: [new pc.MeshInstance(m, mat)], castShadows: false, receiveShadows: false }); e.render.meshInstances[0].cull = false; e.enabled = false; root.addChild(e);
      ridges.push({ e: e, mat: mat, haze: L.haze, tris: m.tris, fog: '' });
    });
    st.info.ridgeTris = ridges.reduce(function (a, r) { return a + r.tris; }, 0);
  }
  function hazeTick() { var f = app.scene.fog, c = f && typeof f === 'object' ? f.color : app.scene.fogColor, key = c.r.toFixed(3) + c.g.toFixed(3) + c.b.toFixed(3); ridges.forEach(function (r) { if (r.fog === key) return; r.fog = key; r.mat.emissive = new pc.Color(c.r * r.haze, c.g * r.haze, c.b * r.haze); r.mat.update(); }); }
  // ---- grass tufts: short at the pavement edge, a little taller on the lawn, tall clumps in the open
  function tuftMesh(kind) {
    var b = B(), R = rng(900 + kind), n = [7, 6, 8][kind], hh = [.12, .14, .3][kind], sp = [.09, .1, .16][kind], k;
    for (k = 0; k < n; k++) {
      var a = R() * 6.2832, d = sp * Math.sqrt(R()), bx = Math.cos(a) * d, bz = Math.sin(a) * d, la = R() * 6.2832, h = hh * (.7 + .6 * R()), w = kind === 0 ? .022 + .016 * R() : .011 + .008 * R() + (kind === 2 ? .006 : 0), lx = Math.cos(la) * h * (.35 + .3 * R()), lz = Math.sin(la) * h * (.35 + .3 * R()), px = -Math.sin(la) * w, pz = Math.cos(la) * w, t0 = (kind === 0 ? .42 : .62) + .1 * R(), t1 = (kind === 0 ? 1.02 : 1.18) + .22 * R();
      var v0 = V(b, bx - px, 0, bz - pz, 0, 1, 0, lawn[0] * t0, lawn[1] * t0, lawn[2] * t0), v1 = V(b, bx + px, 0, bz + pz, 0, 1, 0, lawn[0] * t0, lawn[1] * t0, lawn[2] * t0);
      if (kind === 2) { var m0 = V(b, bx + lx * .4 - px * .7, h * .6, bz + lz * .4 - pz * .7, 0, 1, 0, lawn[0], lawn[1], lawn[2] * .9), m1 = V(b, bx + lx * .4 + px * .7, h * .6, bz + lz * .4 + pz * .7, 0, 1, 0, lawn[0], lawn[1], lawn[2] * .9), tp = V(b, bx + lx, h, bz + lz, 0, 1, 0, lawn[0] * t1 * 1.1, lawn[1] * t1, lawn[2] * t1 * .7); b.i.push(v0, v1, m0, m0, v1, m1, m0, m1, tp); }
      else { var tip = V(b, bx + lx, h, bz + lz, 0, 1, 0, lawn[0] * t1, lawn[1] * t1, lawn[2] * t1 * .85); b.i.push(v0, v1, tip); }
    }
    return mesh(b);
  }
  function buildTufts(list) {
    var mat = material({ two: true }), cell = 8, grid = {}, i, gyf = (window.__vpeople && window.__vpeople.groundY) || function () { return .02; }; tufts = { cell: cell, grid: grid, n: list.length / 3 };
    for (i = 0; i < list.length; i += 3) { var x = list[i] / 50, z = list[i + 1] / 50, kind = Math.floor(list[i + 2] / 100), sc = (list[i + 2] % 100) / 50, key = Math.floor(x / cell) + '_' + Math.floor(z / cell); var gy = gyf(x, z), lift = 0, a8; if (kind === 0) for (a8 = 0; a8 < 8; a8++) lift = Math.max(lift, gyf(x + Math.cos(a8 * .7854) * .3, z + Math.sin(a8 * .7854) * .3) - gy); if (kind === 3) (grid[key] || (grid[key] = [])).push([x, z, 0, sc * 1.25, h3(x, z, 1) * 360, gy, .38 + .2 * h3(z, x, 2)]); else (grid[key] || (grid[key] = [])).push([x, z, kind, sc, h3(x, z, 1) * 360, gy, kind === 0 ? Math.max(.75, Math.min(2.6, (lift + .05 + .05 * h3(z, x, 2)) / .12)) : 1]); }
    [5600, 2200, 400].forEach(function (max, kind) {
      var m = tuftMesh(kind), mi = new pc.MeshInstance(m, mat), e = new pc.Entity('VNat_tuft' + kind), data = new Float32Array(max * 16), vb = new pc.VertexBuffer(dev, pc.VertexFormat.getDefaultInstancingFormat(dev), max, { usage: pc.BUFFER_DYNAMIC, data: data });
      e.addComponent('render', { meshInstances: [mi], castShadows: false, receiveShadows: true }); mi.setInstancing(vb); mi.cull = false; mi.instancingCount = 0; e.enabled = false; root.addChild(e); tuftG.push({ e: e, mi: mi, vb: vb, data: data, max: max, tris: m.tris, n: 0 });
    });
  }
  function fillTufts(cx, cz) {
    if (!tufts) return; var H = window.__h3d, low = H && H.q === 'low', rad = low ? 15 : 30, c = tufts.cell, gx, gz; tuftG.forEach(function (g) { g.n = 0; });
    for (gx = Math.floor((cx - rad) / c); gx <= Math.floor((cx + rad) / c); gx++) for (gz = Math.floor((cz - rad) / c); gz <= Math.floor((cz + rad) / c); gz++) {
      var L = tufts.grid[gx + '_' + gz]; if (!L) continue;
      L.forEach(function (t) { var d = Math.hypot(t[0] - cx, t[1] - cz); if (d > rad) return; var g = tuftG[t[2]]; if (g.n >= g.max) return; var s = t[3] * Math.min(1, (rad - d) / (rad * .25)); if (s < .08) return;
        P3.set(t[0], t[5] - .004, t[1]); Q4.setFromEulerAngles(0, t[4], 0); S3.set(s, s * t[6], s); M4.setTRS(P3, Q4, S3); g.data.set(M4.data, g.n * 16); g.n++; });
    }
    var tris = 0, shown = 0; tuftG.forEach(function (g) { g.vb.setData(g.data.buffer); g.mi.instancingCount = g.n; g.e.enabled = g.n > 0; tris += g.n * g.tris; shown += g.n; }); tuftAt = [cx, cz]; st.info.tuftsShown = shown; st.info.tuftTris = tris;
  }
  function lawnColour() {          // the ground's own average colour, so tufts and the ridge foot match the grass they sit on
    try { var g = null; world.children.forEach(function (n) { if (n.render && n.render.type === 'plane' && n.getLocalScale().x > 2000) g = n; }); var m = g.render.meshInstances[0].material, src = m.diffuseMap.getSource(), c = document.createElement('canvas'); c.width = c.height = 8; var x = c.getContext('2d'); x.drawImage(src, 0, 0, 8, 8); var d = x.getImageData(0, 0, 8, 8).data, r = 0, gg = 0, bb = 0, i; for (i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; bb += d[i + 2]; } lawn = [r / 64 / 255 * m.diffuse.r, gg / 64 / 255 * m.diffuse.g, bb / 64 / 255 * m.diffuse.b]; st.info.lawn = lawn.map(function (v) { return +v.toFixed(3); }); } catch (e) { st.info.lawn = 'default'; }
  }
  // ---- on / off. Old pictures are only hidden; colliders are never touched except the trunk colliders for the trees added here.
  function show(on) {
    var P = st.parts; hidden.forEach(function (n) { var mine = n._vnRidge ? P.ridges : P.trees, want = on && mine ? false : n._vnWas; if (n._enabled !== want) n.enabled = want; });
    ridges.forEach(function (r) { r.e.enabled = on && P.ridges; });
    if (!(on && P.trees)) groups.forEach(function (g) { g.e.enabled = false; }); if (!(on && P.tufts)) tuftG.forEach(function (g) { g.e.enabled = false; });
    if (window.__h3d) window.__h3d.xcols = on && P.trees ? xcols : [];
    st.active = on; fillAt = [1e9, 1e9]; tuftAt = [1e9, 1e9];
  }
  function tick() {
    var Pl = window.__v.P, H = window.__h3d, want = st.on && !Pl.room, key; scanN = scanN || 0; key = want + '|' + st.parts.ridges + st.parts.trees + st.parts.tufts + (H && H.q);
    if (++scanN % 150 === 0 && laneNodes()) lastKey = '';                              // the draft's far copy of its lane trees can arrive late
    if (key !== lastKey) { lastKey = key; show(want); }
    if (!want) return; var c = cam.getPosition();
    if (st.parts.ridges) hazeTick();
    if (st.parts.trees && Math.abs(c.x - fillAt[0]) + Math.abs(c.z - fillAt[1]) > 7) fillTrees(c.x, c.z);
    if (st.parts.tufts && Math.abs(Pl.x - tuftAt[0]) + Math.abs(Pl.z - tuftAt[1]) > 3.5) fillTufts(Pl.x, Pl.z);
  }
  st.set = function (on) { st.on = !!on; };
  st.part = function (k, on) { if (k in st.parts) st.parts[k] = !!on; };
  (/[?&]nature=([a-z,]+)/.exec(Q) || ['', ''])[1].split(',').forEach(function (k) { if (/^no/.test(k) && (k.slice(2) in st.parts)) st.parts[k.slice(2)] = false; });
  var boot = 0, lane = null, tuftList = null, asked = false, scanN = 0;
  app.on('update', function () {
    if (st.err) return;
    try {
      if (!ready) {
        world = app.root.findByName('VilleWorld'); cam = app.root.findByName('VilleCam'); if (!window.__v || !world || !cam || !window.__vbb) return;
        if (!asked) { asked = true; var base = window.__VL || 'https://raw.githubusercontent.com/cscbuilders/client-sites/ville/ville/live/';
          fetch(base + 'models/broadway/homes.json').then(function (r) { return r.json(); }).then(function (j) { lane = j.trees || []; }).catch(function () { lane = []; });
          fetch(base + 'data/nature_tufts.json').then(function (r) { return r.json(); }).then(function (j) { tuftList = j.t || []; }).catch(function () { tuftList = []; }); }
        if (lane === null || tuftList === null || ++boot < 20 || (boot < 400 && !app.root.find(function (n) { return n.name === 'tree' && !!n.render; }).length)) return;                 // give the game's own scripts time to finish placing their trees
        st.lane = lane; root = new pc.Entity('VNatureRig'); app.root.addChild(root); lawnColour(); buildKinds(); gatherTrees(); buildRidges(); buildTufts(tuftList); ready = true;
      }
      tick();
    } catch (e) { st.err = 'nature: ' + e.message; try { show(false); } catch (e2) { } }
  });
})();
