(function () {
  // SUNNY BROADWAY. A natural daytime look for the Broadway block. OFF unless the page address carries ?sunny=on
  // ?sunny=fps shows only a frame-rate readout on the live look, for comparing on a device.
  // (nothing is downloaded and nothing is changed while it is off):
  //  - a real sky: Poly Haven "Kloofendal 48d Partly Cloudy (Pure Sky)" (CC0) lights the scene and is the sky picture
  //  - scanned surfaces from ambientCG (CC0) on the block's existing brick, stone, road and sidewalk materials
  //  - static shadows drawn once and reused while the player stays nearby, instead of every frame
  //  - street trees (original, made in code)
  // Day look (B) only. Sunset and night are left exactly as they are. Everything is handed back when it is switched off,
  // so before and after can be compared from the same camera in one session:  __vsun.set(false) / __vsun.set(true).
  //  - two timber porches with tin roofs, three parked cars (the game's own car models), a soft shadow under the player
  //  - GPU-compressed copies of its textures (sunny/tex*/k/*.ktx2) are used where the game's compressed-texture switch is on
  // Asset and licence records: sunny/assets.json.
  if (window.__vsun) return;
  var st = window.__vsun = { on: /[?&]sunny=on/.test(location.search), ready: false, active: false, err: '', info: {}, q: '' };
  var app = pc.app || pc.AppBase.getApplication(), dev = app.graphicsDevice, LIVE = (window.__VL || 'https://raw.githubusercontent.com/cscbuilders/client-sites/ville/ville/live/') + 'sunny/', DEG = 180 / Math.PI;
  var world, cam, sun, dome, V, vbb, vl, phase = 0, skyTex = null, envDay = null, base = null, swaps = [], trees = null, TREES = [[6.1, -18.6], [6.1, -31.5], [6.1, -44.5], [-6.1, -18.6], [-6.1, -31.5], [-6.1, -44.5]], PORCH = [[1, -38], [-1, -25]], POSTS = [], porch = null, blob = null, hidAwn = [], parkedCars = null, PARK = [[4.62, -27.5, 0, 0], [-4.62, -40.5, 180, 1], [4.62, -54, 0, 2]];
  var m0 = /[?&]sunq=(low|med|high)/.exec(location.search); st.q = m0 ? m0[1] : ((navigator.maxTouchPoints || 0) > 0 || 'ontouchstart' in window || /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || window.innerWidth < 700 ? 'med' : 'high');
  var SUN_EL = 48, SUN_U = .372, HDR_SUN_U = .5947, DAY = { sunC: '#fff1d6', skyI: .8, ex: .88, fog: '#bcd3ea', fogEnd: 640, sat: 1.08, con: 1.0, bloom: .02, vig: .14, shadow: .88, sunI: 4.4 }; st.DAY = DAY;
  var SETS = { brick_a: ['brick', 1.26, 2.52, [.8, .5, .43]], brick_b: ['brick', 1.26, 2.52, [1, 1, 1]], ashlar: ['stone', 1.4, 1.4, [1, 1, 1]], stone: ['stone', 1.2, 1.2, [.9, .9, .9]], road: ['road', 2.2, 2.2, [.62, .62, .64]], walk: ['walk', 1.6, 1.6, [.95, .95, .95]] };
  function C(h) { return new pc.Color().fromString(h); }
  function frame() { try { var rp = cam.camera.renderPasses && cam.camera.renderPasses[0]; return rp && rp.cameraFrame; } catch (e) { return null; } }
  function fogObj() { var f = app.scene.fog; return f && typeof f === 'object' ? f : null; }
  function loadTex(url, srgb, cb) {                    // GPU-compressed copy first where the game's own compressed-texture switch is on; the plain file is the fallback
    var vt = window.__vtex, k = vt && vt.on && !vt.broken && !/[?&]sunktx=off/.test(location.search) ? url.replace(/([^\/]+)\.webp$/, 'k/$1.ktx2') : null, fin = false, timer = null;
    function go(u, isK) {
      var a = new pc.Asset('sunny_' + u, 'texture', { url: LIVE + u }, { srgb: !!srgb, mipmaps: true, anisotropy: st.q === 'high' ? 8 : 4, addressu: 'repeat', addressv: 'repeat' }, { crossOrigin: 'anonymous' }); app.assets.add(a);
      function back(why) { if (fin) return; if (isK) { isK = false; clearTimeout(timer); st.info.ktxFailed = (st.info.ktxFailed || 0) + 1; st.info.ktxWhy = String(why).slice(0, 80); go(url, false); } else { fin = true; st.err = 'texture ' + url + ': ' + why; cb(null); } }
      a.ready(function () { if (fin || (u !== url && !isK)) return; fin = true; clearTimeout(timer); if (isK) st.info.ktx = (st.info.ktx || 0) + 1; var t = a.resource; t.addressU = t.addressV = pc.ADDRESS_REPEAT; t.anisotropy = st.q === 'high' ? 8 : 4; cb(t); });
      a.on('error', function (e) { back(e); }); if (isK) timer = setTimeout(function () { back('timed out'); }, 25000); app.assets.load(a);
    }
    go(k || url, !!k);
  }
  // ---------------------------------------------------------------- loading
  function loadAll() {
    var want = 0, got = 0, dir = st.q === 'high' ? 'tex/' : 'tex512/', T = {}; function done() { if (++got >= want) { st.T = T; phase = 2; } }
    ['brick', 'stone', 'road', 'walk', 'wood', 'tin'].forEach(function (k) { (st.q === 'low' ? ['a', 'orm'] : ['a', 'n', 'orm']).forEach(function (s) { want++; loadTex(dir + k + '_' + s + '.webp', s === 'a', function (t) { T[k + '_' + s] = t; done(); }); }); });
    want++; var im = new Image(); im.crossOrigin = 'anonymous'; im.onload = function () {                     // the sky picture, rolled so its sun sits where the game's sun is
      var c = document.createElement('canvas'), g, dx; c.width = st.q === 'high' ? 2048 : 1024; c.height = c.width / 2; g = c.getContext('2d'); dx = Math.round((SUN_U - HDR_SUN_U) * c.width); g.drawImage(im, dx, 0, c.width, c.height); g.drawImage(im, dx + c.width, 0, c.width, c.height); g.drawImage(im, dx - c.width, 0, c.width, c.height);
      skyTex = new pc.Texture(dev, { mipmaps: true }); skyTex.setSource(c); skyTex.addressU = pc.ADDRESS_REPEAT; skyTex.addressV = pc.ADDRESS_CLAMP_TO_EDGE; done();
    }; im.onerror = function () { st.err = 'sky picture did not load'; done(); }; im.src = LIVE + 'sky_day.jpg';
    want++; var h = new pc.Asset('sunny_light', 'texture', { url: LIVE + 'sky_day_light.hdr' }, { mipmaps: false }, { crossOrigin: 'anonymous' }); app.assets.add(h); h.ready(function () { try { var t = h.resource; t.projection = pc.TEXTUREPROJECTION_EQUIRECT; var src = pc.EnvLighting.generateLightingSource(t); envDay = pc.EnvLighting.generateAtlas(src, { size: st.q === 'high' ? 512 : 256 }); src.destroy(); } catch (e) { st.err = 'sky light: ' + e.message; } done(); }); h.on('error', function (e) { st.err = 'sky light file: ' + e; done(); }); app.assets.load(h);
  }
  // ---------------------------------------------------------------- street trees (original)
  function buildTrees() {
    var P = [], N = [], U = [], Cc = [], I = [], tP = [], tN = [], tU = [], tI = [];
    function hash(a, b) { var n = (a * 374761393 + b * 668265263) | 0; n = (n ^ (n >>> 13)) * 1274126177 | 0; return ((n ^ (n >>> 16)) >>> 0) / 4294967296; }
    function card(cx, cy, cz, s, yaw, pitch, sh, n) { var b = P.length / 3, K = [[-s / 2, -s / 2, 0, 0], [s / 2, -s / 2, 1, 0], [s / 2, s / 2, 1, 1], [-s / 2, s / 2, 0, 1]]; K.forEach(function (q) { var y = q[1] * Math.cos(pitch), z = q[1] * Math.sin(pitch), x = q[0] * Math.cos(yaw) + z * Math.sin(yaw); z = -q[0] * Math.sin(yaw) + z * Math.cos(yaw); P.push(cx + x, cy + y, cz + z); N.push(n[0], n[1], n[2]); U.push(q[2], q[3]); var v = Math.round(Math.pow(sh, 2.2) * 255); Cc.push(v, v, v, 255); }); I.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    function trunk(x, z, r0, r1, h) { var b = tP.length / 3, i, n = 7; for (i = 0; i <= n; i++) { var a = i / n * 6.283, c = Math.cos(a), s = Math.sin(a); tP.push(x + c * r0, 0, z + s * r0, x + c * r1, h, z + s * r1); tN.push(c, 0, s, c, 0, s); tU.push(i / n * 2, 0, i / n * 2, h / 1.2); } for (i = 0; i < n; i++) { var q = b + i * 2; tI.push(q, q + 1, q + 3, q, q + 3, q + 2); } }
    TREES.forEach(function (t, ti) {
      trunk(t[0], t[1], .17, .1, 4.9); var sx = t[0] > 0 ? -.5 : .5, blobs = [[sx, 6.3, 0, 1.8, 1.5], [sx + .9, 5.8, .4, 1.3, 1.1], [sx - .9, 5.9, -.4, 1.3, 1.1], [sx + .2, 5.7, -1, 1.2, 1], [sx - .2, 7.2, .3, 1.2, 1]], k, bi;
      for (bi = 0; bi < blobs.length; bi++) for (k = 0; k < 7; k++) { var b = blobs[bi], s0 = ti * 97 + bi * 17 + k * 3, a = hash(s0, 1) * 6.283, u = Math.min(1, hash(s0, 2) * 1.6 - .6), rr = Math.sqrt(Math.max(0, 1 - u * u)), px = b[0] + Math.cos(a) * rr * b[3] * .7, py = b[1] + u * b[4] * .7, pz = b[2] + Math.sin(a) * rr * b[3] * .7, nx = px, ny = py - 6 + 1.1, nz = pz, nl = Math.hypot(nx, ny, nz) || 1; card(t[0] + px, py, t[1] + pz, 1.7 + hash(s0, 3) * .8, hash(s0, 4) * 6.283, (hash(s0, 5) - .5) * 1.2, .5 + .5 * Math.max(0, Math.min(1, (py - 4.7) / 3.3)), [nx / nl, ny / nl, nz / nl]); }
    });
    var lc = document.createElement('canvas'); lc.width = lc.height = 256; var g = lc.getContext('2d'), k2; for (k2 = 0; k2 < 130; k2++) { var a2 = hash(k2, 61) * 6.283, r2 = Math.sqrt(hash(k2, 67)) * 112, L = 150 + hash(k2, 71) * 105 | 0; g.save(); g.translate(128 + Math.cos(a2) * r2, 128 + Math.sin(a2) * r2); g.rotate(hash(k2, 73) * 6.283); g.fillStyle = 'rgb(' + (L * .9 | 0) + ',' + L + ',' + (L * .78 | 0) + ')'; g.beginPath(); g.ellipse(0, 0, 16 + hash(k2, 79) * 9, 7 + hash(k2, 83) * 4, 0, 0, 6.283); g.fill(); g.restore(); }
    var lt = new pc.Texture(dev, { mipmaps: true }); lt.setSource(lc); lt.addressU = lt.addressV = pc.ADDRESS_CLAMP_TO_EDGE;
    var lm = new pc.StandardMaterial(); lm.diffuse = C('#5d8f3c'); lm.diffuseMap = lt; lm.diffuseVertexColor = true; lm.opacityMap = lt; lm.opacityMapChannel = 'a'; lm.alphaTest = .45; lm.cull = pc.CULLFACE_NONE; lm.useMetalness = true; lm.metalness = 0; lm.gloss = .15; lm.update();
    var tm = new pc.StandardMaterial(); tm.diffuse = C('#5a4636'); tm.useMetalness = true; tm.metalness = 0; tm.gloss = .12; tm.update();
    function mesh(p, n, u, i, c) { var m = new pc.Mesh(dev); m.setPositions(p); m.setNormals(n); m.setUvs(0, u); if (c) m.setColors32(new Uint8Array(c)); m.setIndices(i); m.update(pc.PRIMITIVE_TRIANGLES); return m; }
    trees = new pc.Entity('SunnyTrees'); var le = new pc.Entity('leaves'), te = new pc.Entity('trunks'); le.addComponent('render', { meshInstances: [new pc.MeshInstance(mesh(P, N, U, I, Cc), lm)], castShadows: true }); te.addComponent('render', { meshInstances: [new pc.MeshInstance(mesh(tP, tN, tU, tI), tm)], castShadows: true });
    var pg = new pc.StandardMaterial(); pg.diffuse = C('#3a3d42'); pg.useMetalness = true; pg.metalness = .6; pg.gloss = .5; pg.update(); TREES.forEach(function (t) { var e = new pc.Entity('grate'); e.addComponent('render', { type: 'box', material: pg, castShadows: false }); e.setLocalScale(1.3, .04, 1.3); e.setLocalPosition(t[0], .02, t[1]); trees.addChild(e); });
    trees.addChild(le); trees.addChild(te); trees.setLocalPosition(0, st.gy || 0, 0); world.addChild(trees); trees.enabled = false; st.info.trees = TREES.length; st.info.treeTris = I.length / 3 + tI.length / 3;
  }
  // ---------------------------------------------------------------- two timber porches with tin roofs, and a soft shadow under the player
  function buildPorches() {
    var W = { P: [], N: [], U: [], I: [] }, R = { P: [], N: [], U: [], I: [] };
    function hexa(A, p, ts) {                          // p: 8 corners, bottom ring 0-3 then top ring 4-7 (same order); flat-shaded faces
      [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [4, 5, 6, 7], [3, 2, 1, 0]].forEach(function (f) {
        var a = p[f[0]], b = p[f[1]], c = p[f[2]], d = p[f[3]], e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], l = Math.hypot(n[0], n[1], n[2]) || 1, l1 = Math.hypot(e1[0], e1[1], e1[2]), l2 = Math.hypot(e2[0], e2[1], e2[2]), q = A.P.length / 3;
        [a, b, c, d].forEach(function (v) { A.P.push(v[0], v[1], v[2]); A.N.push(n[0] / l, n[1] / l, n[2] / l); }); if (l1 >= l2) A.U.push(0, 0, l1 / ts, 0, l1 / ts, l2 / ts, 0, l2 / ts); else A.U.push(0, 0, 0, l1 / ts, l2 / ts, l1 / ts, l2 / ts, 0); A.I.push(q, q + 1, q + 2, q, q + 2, q + 3); });
    }
    function box(A, x0, y0, z0, x1, y1, z1, ts) { var a = Math.min(x0, x1), b = Math.max(x0, x1); hexa(A, [[a, y0, z0], [b, y0, z0], [b, y0, z1], [a, y0, z1], [a, y1, z0], [b, y1, z0], [b, y1, z1], [a, y1, z1]], ts); }
    PORCH.forEach(function (pc0) {
      var sd = pc0[0], bz = pc0[1], X = function (u) { return sd * (7.93 - u); }, z0 = bz - 5.55, z1 = bz + 5.55, k;
      [-5.35, -1.85, 1.85, 5.35].forEach(function (dz) { box(W, X(1.6), 0, bz + dz - .08, X(1.76), 2.78, bz + dz + .08, 1.1); box(W, X(1.52), 0, bz + dz - .13, X(1.84), .16, bz + dz + .13, 1.1); POSTS.push([X(1.68), bz + dz]); });
      box(W, X(1.55), 2.78, z0, X(1.81), 2.96, z1, 1.1);                                   // beam on the posts
      box(W, X(0), 3.36, z0, X(.07), 3.54, z1, 1.1);                                        // ledger on the wall
      for (k = 0; k < 9; k++) { var rz = z0 + .2 + k * (z1 - z0 - .4) / 8, a = Math.min(X(.07), X(1.95)), b = Math.max(X(.07), X(1.95)), yA = sd > 0 ? 2.97 : 3.47, yB = sd > 0 ? 3.47 : 2.97; hexa(W, [[a, yA - .12, rz - .04], [b, yB - .12, rz - .04], [b, yB - .12, rz + .04], [a, yA - .12, rz + .04], [a, yA, rz - .04], [b, yB, rz - .04], [b, yB, rz + .04], [a, yA, rz + .04]], 1.1); }   // rafters
      var xa = Math.min(X(.03), X(2.05)), xb = Math.max(X(.03), X(2.05)), ya = sd > 0 ? 2.95 : 3.5, yb = sd > 0 ? 3.5 : 2.95;                // tin roof: low at the street, high at the wall
      hexa(R, [[xa, ya, z0 - .12], [xb, yb, z0 - .12], [xb, yb, z1 + .12], [xa, ya, z1 + .12], [xa, ya + .045, z0 - .12], [xb, yb + .045, z0 - .12], [xb, yb + .045, z1 + .12], [xa, ya + .045, z1 + .12]], 1.5);
    });
    function mk(A) { var m = new pc.Mesh(dev); m.setPositions(A.P); m.setNormals(A.N); m.setUvs(0, A.U); m.setIndices(A.I); m.update(pc.PRIMITIVE_TRIANGLES); return m; }
    function mat(key, tint, metal) { var T = st.T, m = new pc.StandardMaterial(); m.useMetalness = true; m.diffuse = new pc.Color(tint[0], tint[1], tint[2]); if (T[key + '_a']) { m.diffuseMap = T[key + '_a']; m.normalMap = T[key + '_n'] || null; m.aoMap = T[key + '_orm']; m.aoMapChannel = 'r'; m.glossMap = T[key + '_orm']; m.glossMapChannel = 'g'; m.glossInvert = true; m.gloss = 1; if (metal) { m.metalnessMap = T[key + '_orm']; m.metalnessMapChannel = 'b'; m.metalness = 1; } else m.metalness = 0; } m.cull = pc.CULLFACE_NONE; m.update(); return m; }
    porch = new pc.Entity('SunnyPorches'); var we = new pc.Entity('timber'), re = new pc.Entity('tin');
    we.addComponent('render', { meshInstances: [new pc.MeshInstance(mk(W), mat('wood', [.78, .62, .48], false))], castShadows: true }); re.addComponent('render', { meshInstances: [new pc.MeshInstance(mk(R), mat('tin', [.92, .93, .95], true))], castShadows: true });
    porch.addChild(we); porch.addChild(re); porch.setLocalPosition(0, st.gy || 0, 0); world.addChild(porch); porch.enabled = false; st.info.porches = PORCH.length; st.info.porchTris = (W.I.length + R.I.length) / 3;
    var bc = document.createElement('canvas'); bc.width = bc.height = 64; var g = bc.getContext('2d'), gr = g.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(0,0,0,.62)'); gr.addColorStop(.55, 'rgba(0,0,0,.34)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    var bt = new pc.Texture(dev, { mipmaps: true }); bt.setSource(bc); var bm = new pc.StandardMaterial(); bm.diffuse = C('#000000'); bm.useLighting = false; bm.emissive = C('#0a0c12'); bm.opacityMap = bt; bm.opacityMapChannel = 'a'; bm.blendType = pc.BLEND_NORMAL; bm.depthWrite = false; bm.update();
    blob = new pc.Entity('SunnyBlob'); blob.addComponent('render', { type: 'plane', material: bm, castShadows: false, receiveShadows: false }); blob.setLocalScale(1.15, 1, 1.15); world.addChild(blob); blob.enabled = false;
  }
  function buildParked() {                              // three parked cars at the kerb, sharing the meshes of the game's own car models (KayKit, CC0, already in the game)
    var m0 = app.root.findByName('VCars_mover0'); if (!m0 || !m0.render) return false; parkedCars = new pc.Entity('SunnyParked');
    PARK.forEach(function (p, i) { var src = app.root.findByName('VCars_mover' + p[3]) || m0, mi = src.render.meshInstances[0], e = new pc.Entity('parked' + i); e.addComponent('render', { meshInstances: [new pc.MeshInstance(mi.mesh, mi.material)], castShadows: true }); e.setLocalPosition(p[0], (st.gy || 0) + .02, p[1]); e.setLocalEulerAngles(0, p[2], 0); parkedCars.addChild(e); });
    world.addChild(parkedCars); parkedCars.enabled = st.active; st.info.parked = PARK.length; return true;
  }
  function awnings(hide) {                             // the fabric awnings of the two porch buildings step aside while the porches are up
    if (!hide) { hidAwn.forEach(function (mi) { mi.visible = true; }); hidAwn = []; return; }
    var am = vbb.mats.awning; if (!am) return; world.find(function (n) { if (n.render) n.render.meshInstances.forEach(function (mi) { if (mi.material !== am || !mi.visible) return; var c = mi.aabb.center, h = mi.aabb.halfExtents; if (h.z > 7) return; PORCH.forEach(function (p) { if (c.x * p[0] > 5 && c.x * p[0] < 9.5 && Math.abs(c.z - p[1]) < 6.3 && hidAwn.indexOf(mi) < 0) { mi.visible = false; hidAwn.push(mi); } }); }); return false; }); st.info.awnHidden = hidAwn.length;
  }
  // ---------------------------------------------------------------- on and off
  function swapMats(on) {
    if (on) { Object.keys(SETS).forEach(function (k) { var m = vbb.mats[k], S = SETS[k], T = st.T; if (!m || !T[S[0] + '_a']) return; swaps.push({ m: m, d: m.diffuseMap, n: m.normalMap, ao: m.aoMap, gl: m.glossMap, me: m.metalnessMap, aoc: m.aoMapChannel, glc: m.glossMapChannel, mec: m.metalnessMapChannel, gi: m.glossInvert, g: m.gloss, col: m.diffuse.clone(), til: m.diffuseMapTiling ? m.diffuseMapTiling.clone() : null, bump: m.bumpiness });
        var t = new pc.Vec2(S[1], S[2]); m.diffuseMap = T[S[0] + '_a']; m.normalMap = T[S[0] + '_n'] || null; m.aoMap = T[S[0] + '_orm']; m.aoMapChannel = 'r'; m.glossMap = T[S[0] + '_orm']; m.glossMapChannel = 'g'; m.glossInvert = true; m.gloss = 1; m.metalnessMap = null; m.metalness = 0; m.bumpiness = 1; m.diffuse = new pc.Color(S[3][0], S[3][1], S[3][2]);
        ['diffuseMapTiling', 'normalMapTiling', 'aoMapTiling', 'glossMapTiling'].forEach(function (p) { m[p] = t; }); m.update(); }); }
    else { swaps.forEach(function (s) { var m = s.m; m.diffuseMap = s.d; m.normalMap = s.n; m.aoMap = s.ao; m.aoMapChannel = s.aoc; m.glossMap = s.gl; m.glossMapChannel = s.glc; m.glossInvert = s.gi; m.gloss = s.g; m.metalnessMap = s.me; m.metalnessMapChannel = s.mec; m.bumpiness = s.bump; m.diffuse = s.col; if (s.til) ['diffuseMapTiling', 'normalMapTiling', 'aoMapTiling', 'glossMapTiling', 'metalnessMapTiling'].forEach(function (p) { m[p] = s.til; }); m.update(); }); swaps = []; }
  }
  function activate() {
    var s = app.scene, f = frame(), fo = fogObj(), dm = dome.render.meshInstances[0].material, e = SUN_EL / DEG;
    base = { env: s.envAtlas, skyI: s.skyboxIntensity, sunC: sun.light.color.clone(), rot: sun.getLocalRotation().clone(), ex: s.exposure, fog: (fo ? fo.color : s.fogColor).clone(), fogEnd: fo ? fo.end : s.fogEnd, sat: f && f.grading.saturation, con: f && f.grading.contrast, bloom: f && f.bloom.intensity, vig: f && f.vignette.intensity, tex: dm.emissiveMap, si: sun.light.shadowIntensity, int: sun.light.intensity, upd: sun.light.shadowUpdateMode };
    if (envDay) { s.envAtlas = envDay; s.skyboxIntensity = DAY.skyI; } if (skyTex) { dm.emissiveMap = skyTex; dm.update(); }
    sunDir = new pc.Vec3(-.72 * Math.cos(e), Math.sin(e), .69 * Math.cos(e)).normalize(); sunQ = new pc.Quat().setFromDirections(pc.Vec3.UP, sunDir); sunCol = C(DAY.sunC); fogCol = C(DAY.fog); hold();
    swapMats(true); if (trees) trees.enabled = true; if (porch) { porch.enabled = true; awnings(true); } if (blob) blob.enabled = true; if (parkedCars) parkedCars.enabled = true; st.active = true; bakeAt = null;
  }
  var sunDir, sunQ, sunCol, fogCol, carT = 0;
  function hold() {                                   // the game's own look script sets these every frame, so the day look is put back every frame too (only what differs)
    var s = app.scene, f = frame(), fo = fogObj(), l = sun.light; if (sun.up.dot(sunDir) < .99995) sun.setRotation(sunQ); if (Math.abs(l.color.r - sunCol.r) + Math.abs(l.color.b - sunCol.b) > .004) l.color = sunCol; if (l.shadowIntensity !== DAY.shadow) l.shadowIntensity = DAY.shadow; if (l.intensity !== DAY.sunI) l.intensity = DAY.sunI; if (s.exposure !== DAY.ex) s.exposure = DAY.ex;
    if (envDay && s.envAtlas !== envDay) s.envAtlas = envDay; if (envDay && s.skyboxIntensity !== DAY.skyI) s.skyboxIntensity = DAY.skyI;
    var fc = fo ? fo.color : s.fogColor; if (Math.abs(fc.r - fogCol.r) + Math.abs(fc.b - fogCol.b) > .004) { if (fo) fo.color = fogCol; else s.fogColor = fogCol; } if ((fo ? fo.end : s.fogEnd) !== DAY.fogEnd) { if (fo) fo.end = DAY.fogEnd; else s.fogEnd = DAY.fogEnd; }
    if (f && (f.grading.saturation !== DAY.sat || f.grading.contrast !== DAY.con || f.bloom.intensity !== DAY.bloom || f.vignette.intensity !== DAY.vig)) { f.grading.saturation = DAY.sat; f.grading.contrast = DAY.con; f.bloom.intensity = DAY.bloom; f.vignette.intensity = DAY.vig; f.update(); }
  }
  function release() {
    if (!st.active || !base) { st.active = false; return; } var s = app.scene, f = frame(), fo = fogObj(), dm = dome.render.meshInstances[0].material;
    if (s.envAtlas === envDay) { s.envAtlas = base.env; s.skyboxIntensity = base.skyI; } if (dm.emissiveMap === skyTex) { dm.emissiveMap = base.tex; dm.update(); }
    sun.light.color = base.sunC; sun.setLocalRotation(base.rot); sun.light.shadowIntensity = base.si; if (Math.abs(sun.light.intensity - DAY.sunI) < .01) sun.light.intensity = base.int; sun.light.shadowUpdateMode = base.upd; s.exposure = base.ex; if (fo) { fo.color = base.fog; fo.end = base.fogEnd; } else { s.fogColor = base.fog; s.fogEnd = base.fogEnd; }
    if (f && base.sat != null) { f.grading.saturation = base.sat; f.grading.contrast = base.con; f.bloom.intensity = base.bloom; f.vignette.intensity = base.vig; f.update(); }
    swapMats(false); if (trees) trees.enabled = false; if (porch) { porch.enabled = false; awnings(false); } if (blob) blob.enabled = false; if (parkedCars) parkedCars.enabled = false; st.active = false; base = null;
  }
  // static shadows: draw the shadow picture once, then again only after the player has moved on or a few seconds have passed
  var bakeAt = null, bakeT = 0; st.bake = !/[?&]sunbake=off/.test(location.search); st.info.bakes = 0;
  function shadowTick(dt) {
    if (st.bake === null) return; if (!st.bake) { if (sun.light.shadowUpdateMode !== pc.SHADOWUPDATE_REALTIME) sun.light.shadowUpdateMode = pc.SHADOWUPDATE_REALTIME; return; }
    var c = cam.getPosition(); bakeT += dt; if (!bakeAt || Math.hypot(c.x - bakeAt.x, c.z - bakeAt.z) > 9 || bakeT > 2.5) { bakeAt = { x: c.x, z: c.z }; bakeT = 0; sun.light.shadowUpdateMode = pc.SHADOWUPDATE_THISFRAME; st.info.bakes++; }
  }
  st.set = function (on) { st.on = !!on; };
  // frame-rate readout for device tests: shown with ?sunny=on (sunny look) and ?sunny=fps (the live look, for comparison)
  if (/[?&]sunny=(on|fps)/.test(location.search)) (function () {
    var el = document.createElement('div'), t0 = performance.now(), n = 0, acc = 0, lows = [], last = 0;
    el.style.cssText = 'position:fixed;left:50%;top:34px;transform:translateX(-50%);z-index:60;background:rgba(0,0,0,.6);color:#fff;font:700 12px -apple-system,Arial,sans-serif;padding:4px 10px;border-radius:9px;pointer-events:none;white-space:nowrap'; el.textContent = 'measuring\u2026'; document.body.appendChild(el);
    app.on('frameend', function () {
      var t = performance.now(), d = t - t0; t0 = t; if (d <= 0 || d > 5000) return; n++; acc += d;
      if (acc >= 1000) { var f = n * 1000 / acc; n = 0; acc = 0; lows.push(f); if (lows.length > 10) lows.shift(); last = f; st.fps = Math.round(f); st.fpsLow = Math.round(Math.min.apply(null, lows));
        var vt = window.__vtex; el.textContent = (st.active ? 'SUNNY TEST' : 'LIVE LOOK') + ' \u00b7 ' + st.fps + ' fps (low ' + st.fpsLow + ')' + (st.active ? ' \u00b7 ' + ({ low: 'Low', med: 'Medium', high: 'High' })[st.q] + (st.info.ktx ? ' \u00b7 compressed' : '') : '') + (st.err ? ' \u00b7 ' + st.err.slice(0, 40) : ''); }
    });
  })();
  app.on('update', function (dt) {
    if (st.err && !st.ready) return;
    try {
      if (phase === 0) { if (!st.on) return; world = app.root.findByName('VilleWorld'); cam = app.root.findByName('VilleCam'); V = window.__v; vbb = window.__vbb; vl = window.__vlight; if (!world || !cam || !V || !vbb || !vbb.all || !vbb.mats || !vl) return; world.children.forEach(function (n) { if (n.light && n.light.type === 'directional') sun = n; if (n.render && n.getLocalScale().x > 2000) dome = n; }); if (!sun || !dome) return; phase = 1; loadAll(); return; }
      if (phase === 1) return;
      if (phase === 2) { buildTrees(); buildPorches(); st.ready = true; phase = 3; }
      var li = sun.light.intensity, day = Math.abs(li - 3.1) < .01 || (st.active && Math.abs(li - DAY.sunI) < .01), want = st.on && day && !V.P.room;
      if (want && !st.active) { if (vl.on) { vl.set(false); return; } if (vl.applied) return; activate(); }       // the town's own day look steps aside first
      else if (!want && st.active) { release(); vl.set(true); }
      else if (!want && !vl.on && !st.active) vl.set(true);
      if (st.active) { hold(); shadowTick(dt); var P = V.P, i; for (i = 0; i < TREES.length; i++) { var dx = P.x - TREES[i][0], dz = P.z - TREES[i][1], d = Math.hypot(dx, dz); if (d <= .001) { dx = TREES[i][0] > 0 ? -.01 : .01; dz = 0; d = .01; } if (d < .42) { P.x = TREES[i][0] + dx / d * .42; P.z = TREES[i][1] + dz / d * .42; } } for (i = 0; i < POSTS.length; i++) { dx = P.x - POSTS[i][0]; dz = P.z - POSTS[i][1]; d = Math.hypot(dx, dz); if (d <= .001) { dx = POSTS[i][0] > 0 ? -.01 : .01; dz = 0; d = .01; } if (d < .34) { P.x = POSTS[i][0] + dx / d * .34; P.z = POSTS[i][1] + dz / d * .34; } } if (blob) { blob.setLocalPosition(P.x, (st.gy || 0) + .035, P.z); } if (!parkedCars && (carT += dt) > 1) { carT = 0; buildParked(); } if (parkedCars) for (i = 0; i < PARK.length; i++) { dx = P.x - PARK[i][0]; dz = P.z - PARK[i][1]; if (Math.abs(dx) < 1.25 && Math.abs(dz) < 2.6) { if (1.25 - Math.abs(dx) < 2.6 - Math.abs(dz)) P.x = PARK[i][0] + (dx < 0 ? -1.25 : 1.25); else P.z = PARK[i][1] + (dz < 0 ? -2.6 : 2.6); } } }
    } catch (e) { st.err = 'sunny: ' + e.message + (e.stack ? ' @ ' + String(e.stack).split('\n')[1] : ''); try { release(); if (vl && !vl.on) vl.set(true); } catch (e2) { } }
  });
})();
