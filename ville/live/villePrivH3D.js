// PRIVATE SCRATCH ONLY. Never commit or publish. Loads the licensed Hyper3D brick corner building (three LODs) into the
// draft scene for an in-game test, on the lot of the first lane house (footprint x 15.5..24.5, z 40..48).
(function () {
  if (window.__h3d) return;
  var app = pc.app || pc.AppBase.getApplication(), st = window.__h3d = { ready: false, err: '', lod: -1, on: true, tex: [], cfg: { yaw: 0, sc: 4.6, x: 20, z: 43.65, near: 30, far: 75, gain: 1.8, share: 1, trim: 1 } }, world, cam, ents = [], forced = -1, done = false;
  var q = (location.search.match(/[?&]h3d=([^&]+)/) || [])[1]; if (q) q.split(',').forEach(function (kv) { var p = kv.split(':'); st.cfg[p[0]] = +p[1]; });
  var BASE = (window.__VL || 'https://raw.githubusercontent.com/cscbuilders/client-sites/ville/ville/live/') + 'models/private/', C = st.cfg;
  function vram() { try { return app.graphicsDevice._vram.tex; } catch (e) { return 0; } }
  function load(i, cb) {
    // one texture set (the 14,000 model's 1024 px maps) for every detail level: the other two load as geometry only
    var a = new pc.Asset('h3d' + i, 'container', { url: BASE + 'ville_brick_corner_LOD' + i + (C.share && i !== 1 ? '_geo' : '') + '.glb' });
    a.on('error', function (e) { st.err = 'LOD' + i + ': ' + e; });
    a.on('load', function () {
      try {
        var e = a.resource.instantiateRenderEntity({ castShadows: true, receiveShadows: true }); e.name = 'H3DBrickCorner' + i;
        e.setLocalScale(C.sc, C.sc, C.sc); e.setLocalEulerAngles(0, C.yaw, 0); e.setLocalPosition(C.x, 0, C.z); e.enabled = false; world.addChild(e); ents[i] = e;
        var tris = 0; e.find(function (n) { return !!n.render; }).forEach(function (n) { n.render.meshInstances.forEach(function (mi) { tris += mi.mesh.primitive[0].count / 3; if (C.share && i !== 1 && st.shared) mi.material = st.shared; var m = mi.material; if (i === 1) { st.shared = m; m.diffuse = new pc.Color(C.gain, C.gain, C.gain); if (C.trim) { var em = m.emissiveMap, sm = em && st.shrink(em, 256, true), gm = m.glossMap || m.metalnessMap, sg; if (sm) { m.emissiveMap = sm; em.destroy(); } sg = gm && st.shrink(gm, 512, false); if (sg) { if (m.glossMap === gm) m.glossMap = sg; if (m.metalnessMap === gm) m.metalnessMap = sg; gm.destroy(); } } m.update(); }[m.diffuseMap, m.normalMap, m.glossMap, m.emissiveMap].forEach(function (t) { if (t) t.anisotropy = 4; }); st.mat = { gloss: m.gloss, metal: m.metalness, useMetal: m.useMetalness, emis: m.emissiveIntensity, dm: m.diffuseMap && [m.diffuseMap.width, m.diffuseMap.height] }; }); });
        st['tris' + i] = Math.round(tris); cb && cb();
      } catch (er) { st.err = 'setup ' + er.message; }
    });
    app.assets.add(a); app.assets.load(a);
  }
  function pick(i) { if (i === st.lod) return; ents.forEach(function (e, k) { if (e) e.enabled = st.on && k === i; }); st.lod = i; }
  // make a smaller copy of a texture (used for maps that don't need their full size: glow, metal/roughness, hair)
  st.shrink = function (t, size, srgb) {
    try {
      if (window.__vtex && window.__vtex.is(t)) return null;      /* compressed maps arrive at their final size */
      var src = t.getSource && t.getSource(); if (!src || t.width <= size) return null; var cv = document.createElement('canvas'); cv.width = cv.height = size; cv.getContext('2d').drawImage(src, 0, 0, size, size);
      var n = new pc.Texture(app.graphicsDevice, { width: size, height: size, format: pc.PIXELFORMAT_SRGBA8 === undefined || !srgb ? pc.PIXELFORMAT_RGBA8 : pc.PIXELFORMAT_SRGBA8, mipmaps: true, addressU: t.addressU, addressV: t.addressV, anisotropy: 4, flipY: t.flipY, name: (t.name || 'tex') + '-' + size });
      n.setSource(cv); return n;
    } catch (e) { st.shrinkErr = e.message; return null; }
  };
  st.gain = function (g) { if (st.shared) { st.shared.diffuse = new pc.Color(g, g, g); st.shared.update(); } };
  st.force = function (i) { forced = i; if (i >= 0) pick(i); };
  st.show = function (on) { st.on = on; var k = st.lod; st.lod = -2; pick(k); };
  // ---- corner dressing, townsfolk and the walk-in interior (all original geometry made by tools/corner_block.py)
  var J = null, room = null, inner = null, outer = null, cols = [], icol = [], inside = false;
  function glb(name, cb) {
    var a = new pc.Asset('h3dx-' + name, 'container', { url: BASE + name }); a.on('error', function (e) { st.err = name + ': ' + e; });
    a.on('load', function () { try { cb(a.resource.instantiateRenderEntity({ castShadows: true, receiveShadows: true })); } catch (er) { st.err = 'setup ' + name + ': ' + er.message; } }); app.assets.add(a); app.assets.load(a);
  }
  function lean(e) {
    var cut = 0; e.find(function (n) { return !!n.render; }).forEach(function (n) { n.render.meshInstances.forEach(function (mi) {
      var nm = (mi.material && mi.material.name) || '', h = mi.aabb.halfExtents; if (mi.castShadow && (h.y < .2 || Math.max(h.x, h.y, h.z) < .45 || /glass|sign|paper|glow|neon|road|walk|shadow|plate/.test(nm))) { mi.castShadow = false; cut++; }
    }); });
    st.leaned = (st.leaned || 0) + cut;
  }
  function corner() {
    fetch(BASE + 'corner.json').then(function (r) { return r.json(); }).then(function (j) {
      J = j; cols = j.out; st.pcols = (j.pout || []).slice(); icol = j.ins; room = j.room;
      glb('corner.glb', function (e) {
        outer = e; e.name = 'H3DCornerDress'; world.addChild(e); st.dress = {}; window.__vbb.prep(e, st.dress); lean(e);
        glb('interior.glb', function (r) {
          inner = r; r.name = 'H3DCornerInterior'; r.enabled = false; world.addChild(r); st.inner = {}; window.__vbb.prep(r, st.inner);
          var m = window.__vbb.mats.neon; if (m) { m.diffuseVertexColor = false; m.emissiveIntensity = 2.2; m.update(); }
          st.tex.push(vram()); dock();
        });
      });
    }).catch(function (e) { st.err = 'corner: ' + e; });
  }
  // ---- merch storefront annex, loading dock, tour bus, van, pedestrians (dock.glb) with doors that swing open
  var D = null, J2 = null, leaves = [], viaStage = false;
  function dock() {
    fetch(BASE + 'dock.json').then(function (r) { return r.json(); }).then(function (j) {
      J2 = j; st.pcols = (st.pcols || []).concat(j.pout || []); vcol = j.ccol || [];
      glb('dock.glb', function (e) {
        D = e; e.name = 'H3DDockAnnex'; world.addChild(e); st.dock = {}; window.__vbb.prep(e, st.dock); lean(e);
        j.leaves.forEach(function (d) { var n = e.findByName(d.n); if (n) { n.setLocalPosition(d.hinge[0], 0, d.hinge[1]); n.setLocalEulerAngles(0, d.closed, 0); leaves.push({ n: n, closed: d.closed, open: d.open, a: d.closed, spot: d.spot }); } });
        ['sign_merch', 'sign_dock', 'paper'].forEach(function (k) { var m = window.__vbb.mats[k]; if (m) { m.diffuseVertexColor = k === 'paper'; m.update(); } });
        st.tex.push(vram()); bus(function () { st.tex.push(vram()); st.all = true; });
      });
    }).catch(function (e) { st.err = 'dock: ' + e; });
  }
  // ---- Hyper3D props from CJ's account, each as three baked detail levels switched by distance.
  // bus (asset e5cda2d6) replaces the code-made coach in the yard; cottage (dcb1693b) and camper trailer (098af754) stand on the open grass south of it.
  var vcol = [], busForce = -1, PROPS = [
    { k: 'bus', f: 'ville_bus_shop', x: 14.4, y: 0, z: 70.9, yaw: 90, sc: 4.2, near: 26, far: 60, gain: 1.25, glow: 2.2, col: [-4.05, 4.05, -2.25, 1.95] },
    { k: 'trailer', f: 'ville_trailer', x: 13.6, y: -.16, z: 79.6, yaw: -90, sc: 3.3, near: 24, far: 58, gain: 1.15, glow: 0, col: [-2.6, 2.6, -3.0, 3.0] },       // deck and awning face Broadway
    { k: 'cottage', f: 'ville_cottage', x: 25.6, y: -.43, z: 84.2, yaw: 180, sc: 4.5, near: 30, far: 70, gain: 1.15, glow: 0, col: [-3.9, 3.9, -4.1, 4.1] }
  ], BUS = PROPS[0];
  st.bus = BUS; st.props = PROPS; var pq = (location.search.match(/[?&]props=([^&]+)/) || [])[1];
  if (pq) pq.split(',').forEach(function (kv) { var a = kv.split(':'), p = PROPS.filter(function (q) { return q.k === a[0]; })[0]; if (p) p[a[1]] = +a[2]; });      // e.g. ?props=cottage:yaw:90
  function recol() { vcol = []; PROPS.forEach(function (p) { if (p.on && p.show !== false) vcol.push([p.x + p.col[0], p.x + p.col[1], p.z + p.col[2], p.z + p.col[3]]); }); if (!(BUS.on && BUS.show !== false) && J2) vcol = vcol.concat(J2.ccol || []); }
  function bus(cb) {
    var pi = 0;
    (function nextProp() {
      if (pi >= PROPS.length) { recol(); return cb(); }
      var p = PROPS[pi++], k = 1; p.e = []; p.lod = -1; p.tris = [];
      (function next() {
        if (k >= 3) { p.on = true; if (p === BUS) { var c = D.findByName('coach'); if (c) c.enabled = false; st.busOn = true; } return nextProp(); }
        one(p, k++, next, nextProp);
      })();
    })();
  }
  function one(p, i, next, fail) {
        var a = new pc.Asset('h3d' + p.k + i, 'container', { url: BASE + p.f + '_LOD' + i + '.glb' }); a.on('error', function (e) { p.err = p.f + i + ': ' + e; if (p === BUS) st.busErr = p.err; fail && fail(); });
        a.on('load', function () {
          try {
            var e = a.resource.instantiateRenderEntity({ castShadows: i < 2, receiveShadows: true }); e.name = 'H3DProp_' + p.k + i; e.setLocalScale(p.sc, p.sc, p.sc); e.setLocalEulerAngles(0, p.yaw, 0); e.setLocalPosition(p.x, p.y, p.z); e.enabled = false; world.addChild(e); p.e[i] = e;
            e.find(function (n) { return !!n.render; }).forEach(function (n) { n.render.meshInstances.forEach(function (mi) {
              var m = mi.material; m.diffuse = new pc.Color(p.gain, p.gain, p.gain); if (p.glow) m.emissiveIntensity = p.glow; else { var et = m.emissiveMap; m.emissiveMap = null; m.emissive = new pc.Color(0, 0, 0); if (et) et.destroy(); } [m.diffuseMap, m.glossMap, m.metalnessMap].forEach(function (t) { if (t) t.anisotropy = 4; }); m.update(); p.tris[i] = Math.round(mi.mesh.primitive[0].count / 3);     // each detail level carries its own small baked maps
            }); });
            next && next();
          } catch (er) { p.err = 'setup ' + er.message; fail && fail(); }
        });
        app.assets.add(a); app.assets.load(a);
  }
  // test switches: busShow(false) brings back the code-made coach; propShow('cottage', false) hides a prop
  st.propShow = function (key, on) { var p = PROPS.filter(function (q) { return q.k === key; })[0]; if (!p || !p.e || !p.e[1]) return; p.show = on; if (p === BUS) { var c = D.findByName('coach'); if (c) c.enabled = !on; st.busOn = on; } if (!on) p.e.forEach(function (e) { if (e) e.enabled = false; }); p.lod = -1; recol(); };
  st.busShow = function (on) { st.propShow('bus', on); };
  // quality: 'high' or 'low'. Low swaps the props to their lighter copies much sooner, stops them and the street people casting
  // shadows, pulls people in closer, and shortens the sun's shadow reach. Set by ?q=low or ?q=high; otherwise it drops to low by
  // itself after 5 slow seconds (under 20 fps). The game's own shadow values come back on high.
  st.q = (location.search.match(/[?&]q=(low|high)/) || [])[1] || 'high'; setTimeout(function () { if (st.q === 'low') shade(); }, 3000); st.qAuto = !/[?&]q=/.test(location.search); var slow = 0, avg = .016, qWait = 0, qGo = false;
  var sun = null, sun0 = null;
  function shade() { if (!sun) { var L = app.root.find(function (n) { return !!n.light && n.light.type === 'directional'; })[0]; if (!L) return; sun = L.light; sun0 = [sun.shadowDistance, sun.shadowResolution]; } var low = st.q === 'low'; sun.shadowDistance = low ? Math.min(sun0[0], 55) : sun0[0]; sun.shadowResolution = low ? Math.min(sun0[1], 1024) : sun0[1]; }
  function relod() { PROPS.forEach(function (p) { p.lod = -1; }); }
  // Low quality only: the bump (normal) and roughness/metal maps that this private build and the draft block bring are halved.
  // Colour maps are left alone, and so is every texture the live game makes itself (those have no name). One way: going back
  // to high in the same session keeps the smaller maps.
  var trimmed = {}, trimClock = 0, trimStep = 0;
  st.trim = { done: 0, savedMB: 0, list: [] };
  function lowTex() {
    var mats = [], seen = {}, slots = ['normalMap', 'aoMap', 'glossMap', 'metalnessMap', 'specularMap', 'specularityFactorMap'];
    function take(m) { if (m && m.id !== undefined && !seen[m.id]) { seen[m.id] = 1; mats.push(m); } }
    app.root.find(function (n) { return !!n.render; }).forEach(function (n) { n.render.meshInstances.forEach(function (mi) { take(mi.material); }); });
    app.assets.filter(function (a) { return a.type === 'container' && !!a.resource; }).forEach(function (a) { (a.resource.materials || []).forEach(function (ma) { take(ma.resource); }); });
    mats.forEach(function (m) {
      var colour = [m.diffuseMap, m.emissiveMap, m.opacityMap];
      slots.forEach(function (s) {
        var t = m[s]; if (!t || !t.name || trimmed[t.id] || (window.__vtex && window.__vtex.is(t)) || t.width !== t.height || t.width < 512 || colour.indexOf(t) >= 0 || /^(envAtlas|ShadowMap|SceneColor)/.test(t.name)) return;
        try {            // resized in place: the same texture object keeps every reference to it valid, now and for parts that load later
          var src = t.getSource(), half = t.width / 2, before = t.gpuSize, cv = document.createElement('canvas'); if (!src) return; cv.width = cv.height = half; cv.getContext('2d').drawImage(src, 0, 0, half, half); t.setSource(cv);
          trimmed[t.id] = 1; st.trim.done++; st.trim.bytes = (st.trim.bytes || 0) + before - half * half * 4 * 4 / 3; st.trim.savedMB = +(st.trim.bytes / 1048576).toFixed(1); st.trim.list.push(t.name + ' ' + half * 2 + '->' + half);
        } catch (e) { st.trim.err = e.message; trimmed[t.id] = 1; }
      });
    });
  }
  function trimTick(dt) { if (st.q !== 'low' || trimStep > 2 || /[?&]trim=off/.test(location.search)) return; trimClock += dt; if (trimClock >= [0, 8, 22][trimStep]) { trimStep++; lowTex(); } }
  st.quality = function (q) { st.q = q; st.qAuto = false; relod(); shade(); };
  st.busForce = function (i) { busForce = i; relod(); };
  function qTick(dt) { avg += (dt - avg) * .05; if (!st.qAuto || st.q === 'low') return; if (!qGo) { if (window.__vcars) qWait += dt; if (qWait < 10) { slow = 0; return; } qGo = true; }       // loading is always slow: start judging the frame rate 10 s after the last part is in
    slow = avg > .05 ? slow + dt : 0; if (slow > 5) { st.q = 'low'; st.qWhy = 'auto: ' + Math.round(1 / avg) + ' fps'; relod(); shade(); } }
  function busTick(c, vis) {
    var low = st.q === 'low';
    PROPS.forEach(function (p) {
      if (!p.on || p.show === false) return; var near = low ? 24 : p.near + 14, far = low ? 52 : p.far + 20, hx = (p.col[1] - p.col[0]) / 2, hz = (p.col[3] - p.col[2]) / 2;
      var dx = Math.max(Math.abs(c.x - p.x) - hx, 0), dz = Math.max(Math.abs(c.z - p.z) - hz, 0), d = Math.sqrt(dx * dx + dz * dz), k = p.lod;
      if (k < 0) k = d < near ? 0 : d < far ? 1 : 2; else if (k === 0 && d > near + 3) k = 1; else if (k === 1 && d < near - 3) k = 0; else if (k === 1 && d > far + 5) k = 2; else if (k === 2 && d < far - 5) k = 1;
      if (busForce >= 0 && p === BUS) k = busForce;
      if (k === 0 && !p.e[0]) { if (!p.want0) { p.want0 = true; one(p, 0, function () { p.lod = -1; }, null); } k = 1; }       // the full-detail copy arrives on first approach
      p.lod = p.e[0] || k !== 1 ? k : -1; p.e.forEach(function (e, i) { var on = vis && i === k; if (e && e.enabled !== on) e.enabled = on; if (e && on) e.find(function (n) { return !!n.render; }).forEach(function (n) { var cs = low ? i === 0 : i < 2; if (n.render.castShadows !== cs) n.render.castShadows = cs; }); });
    });
    st.busLod = BUS.lod; st.propLods = PROPS.map(function (p) { return p.lod; });
  }
  function doors(dt) {
    var P = window.__v.P;
    leaves.forEach(function (l) { var near = !P.room && Math.hypot(P.x - l.spot[0], P.z - l.spot[1]) < 3.4, t = near ? l.open : l.closed; l.a += (t - l.a) * Math.min(1, dt * 5); l.n.setLocalEulerAngles(0, l.a, 0); });
  }
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:9;user-select:none;-webkit-user-select:none;touch-action:none'; document.body.appendChild(ui);
  var btn = document.createElement('div'); btn.style.cssText = 'position:absolute;pointer-events:auto;right:10px;bottom:364px;border-radius:12px;padding:9px 13px;font-weight:800;font-size:16px;display:none;background:#ffb24a;color:#111';
  btn.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); if (inside) leave(); else if (btn.kind === 'merch') window.__v.enter('merch', { x: J2.merch[0], z: J2.merch[1] }); else if (btn.kind === 'stage') window.__v.enter('merch', { x: J2.stage[0], z: J2.stage[1] }); else enter(); }); ui.appendChild(btn);
  function enter(stage) { var P = window.__v.P, Z = window.__v.Z, sp = stage && J2 ? J2.stage : J.door; if (!st.all || P.room) return; P.back = { x: sp[0], z: sp[1] }; P.room = room; P.x = J.spawn[0]; P.z = J.spawn[1]; P.goal = null; Z.yaw = 0; inner.enabled = true; inside = true; st.inside = true; }
  function leave() { var P = window.__v.P; if (P.room === room) { P.x = P.back ? P.back.x : J.door[0]; P.z = P.back ? P.back.z : J.door[1]; P.room = null; P.goal = null; } inner.enabled = false; inside = false; st.inside = false; }
  st.enter = enter; st.leave = leave;
  // stand-in figures (node 'people' in corner.glb and dock.glb): villePrivPeople.js hides them once the rigged people are in
  st.figs = function (on) { st.figsOn = on; [outer, D].forEach(function (e) { var n = e && e.findByName('people'); if (n) n.enabled = on; }); };
  st.solid = function () { return cols.concat(J2 ? J2.colliders : [], vcol, st.xcols || []); };
  st.doorAngles = function () { return leaves.map(function (l) { return Math.round(l.a); }); };
  function push(P, L) {
    for (var i = 0; i < L.length; i++) {
      var c = L[i], a = P.x - (c[0] - .3), b = (c[1] + .3) - P.x, d = P.z - (c[2] - .3), e = (c[3] + .3) - P.z; if (a <= 0 || b <= 0 || d <= 0 || e <= 0) continue;
      var m = Math.min(a, b, d, e); if (m === a) P.x = c[0] - .3; else if (m === b) P.x = c[1] + .3; else if (m === d) P.z = c[2] - .3; else P.z = c[3] + .3; if (P.goal) P.goal = null; st.bumps = (st.bumps || 0) + 1;
    }
  }
  function doorTick() {
    if (!st.all) return; var P = window.__v.P, lab = '';
    if (inside && P.room !== room) { inner.enabled = false; inside = false; st.inside = false; }      // something else moved the player out
    if (inside) { push(P, icol); if (Math.hypot(P.x - J.exit[0], P.z - J.exit[1]) < 2.4) lab = 'Exit to street'; }
    else if (!P.room && st.on) {
      push(P, cols); if (J2) push(P, J2.colliders); push(P, vcol); if (st.pcols) push(P, st.pcols); if (st.xcols && st.xcols.length) push(P, st.xcols); btn.kind = '';
      if (Math.hypot(P.x - J.door[0], P.z - J.door[1]) < 2.2) lab = 'Enter Brick Corner';
      else if (J2 && Math.hypot(P.x - J2.merch[0], P.z - J2.merch[1]) < 2.2) { lab = 'Enter CSHQ Merch'; btn.kind = 'merch'; }
      else if (J2 && Math.hypot(P.x - J2.stage[0], P.z - J2.stage[1]) < 2.0) { lab = 'Enter CSHQ Merch (dock door)'; btn.kind = 'stage'; }
    }
    var c0 = cam.getPosition(), vis = st.on && Math.hypot(c0.x - 16, c0.z - 54) < (st.farAll || 130);       // the whole slice is skipped when far away
    if (outer) outer.enabled = vis; if (D) D.enabled = vis; busTick(c0, vis);
    if (lab !== btn.lab) { btn.lab = lab; btn.style.display = lab ? 'block' : 'none'; btn.innerHTML = lab; }
  }
  var BACK = [15.8, 24.2, 39.25, 40.0];          // the building is 0.7 m deeper than the old 9 x 8 footprint: keep the player out of that strip
  app.on('update', function () {
    if (!done) {
      world = app.root.findByName('VilleWorld'); cam = app.root.findByName('VilleCam'); if (!window.__vbb || !window.__vbb.all || !world || !cam) return; done = true;
      st.tex.push(vram()); load(1, function () { st.tex.push(vram()); load(2, function () { st.tex.push(vram()); load(0, function () { st.tex.push(vram()); st.ready = true; corner(); }); }); }); return;
    }
    if (!st.ready) return;
    doorTick(); doors(arguments[0] || .016); qTick(arguments[0] || .016); trimTick(arguments[0] || .016);
    var P = window.__v.P;
    if (st.on && !P.room && P.x > BACK[0] - .35 && P.x < BACK[1] + .35 && P.z > BACK[2] - .35 && P.z < BACK[3] + .1) { P.z = BACK[2] - .35; if (P.goal) P.goal = null; st.bumps = (st.bumps || 0) + 1; }
    if (forced >= 0) return;
    var c = cam.getPosition(), dx = Math.max(Math.abs(c.x - 20) - 4.5, 0), dz = Math.max(Math.abs(c.z - 44) - 4.4, 0), d = Math.sqrt(dx * dx + dz * dz), k = st.lod;
    if (k < 0) k = d < C.near ? 0 : d < C.far ? 1 : 2;
    else if (k === 0 && d > C.near + 4) k = 1; else if (k === 1 && d < C.near - 4) k = 0; else if (k === 1 && d > C.far + 5) k = 2; else if (k === 2 && d < C.far - 5) k = 1;
    pick(k); st.dist = +d.toFixed(1);
  });
})();
