/* PRIVATE SCRATCH. Parked and moving vehicles. No new art: every car here is built from the game's own car models
   (pack1.glb: sedan, hatchback, station wagon; KayKit City Builder Bits, CC0, already loaded for the game's other streets),
   repainted through vertex colours so no texture is added.
   - the draft's six lane vehicles and its cargo van are hidden and seven of those cars stand in the same spots, baked into ONE mesh
   - the game's box cars driving on Broadway keep their own movement; only the six boxes are hidden and one car mesh rides along
   Collisions are not touched. Off: play.html?cars=off or __vcars.set(false). */
(function () {
  if (window.__vcars) return;
  var app = pc.app || pc.AppBase.getApplication(), dev = app.graphicsDevice, Q = location.search;
  var st = window.__vcars = { on: !/[?&]cars=off/.test(Q), err: '', info: {}, active: false };
  var world, rig, ready = false, kinds = {}, mat = null, parked = null, movers = [], draft = [], lastKey = '', boot = 0, scan = 0, white = null, texel = [1, 1, 1];
  var SLOTS = [            // the draft's own seven spots and paint colours. yaw 0 = nose toward +z
    { k: 'stationwagon', x: 26.1, z: 46.6, yaw: 0, col: [.2, .42, .44] },       // teal, bungalow driveway (was a pickup)
    { k: 'sedan', x: 44.0, z: 52.75, yaw: 90, col: [.62, .13, .1] },            // red, north curb
    { k: 'hatchback', x: 71.1, z: 61.9, yaw: 180, col: [.86, .87, .9] },        // pearl, south driveway
    { k: 'stationwagon', x: 41.1, z: 61.6, yaw: 180, col: [.78, .62, .3] },     // mustard, south side (was a pickup)
    { k: 'hatchback', x: 62.0, z: 55.25, yaw: -90, col: [.16, .2, .3] },        // midnight, south curb
    { k: 'sedan', x: 56.1, z: 46.3, yaw: 0, col: [.9, .88, .8] },               // cream, farmhouse driveway
    { k: 'stationwagon', x: 30.6, z: 52.78, yaw: -90, col: [.88, .88, .86] }    // white, north curb (was the cargo van)
  ];
  function lin(v) { return Math.pow(Math.max(0, v), 2.2); }
  // one car model read into plain arrays, in metres, wheels on y = 0, nose toward +z, with its paint vertices marked
  function template(name) {
    var n = app.root.find(function (e) { return e.name === 'car_' + name && !!e.render; })[0]; if (!n) return null;
    var parts = [n].concat(n.children.filter(function (c) { return !!c.render; })), pos = n.getPosition(), F = new pc.Mat4().setTRS(new pc.Vec3(pos.x, 0, pos.z), new pc.Quat().setFromEulerAngles(0, n.getEulerAngles().y, 0), pc.Vec3.ONE).invert();
    var T = { p: [], n: [], u: [], i: [], paint: [] }, v = new pc.Vec3(), minY = 1e9, zi, k, nPaint = 0, nTri = 0;
    parts.forEach(function (e, pi) {
      var mi = e.render.meshInstances[0], m = mi.mesh, P = [], N = [], U = [], I = [], base = T.p.length / 3, M = new pc.Mat4().mul2(F, e.getWorldTransform()), cnt = {}, best = '', bn = 0;
      m.getPositions(P); m.getNormals(N); m.getUvs(0, U); m.getIndices(I); if (!mat) mat = mi.material;
      if (pi === 0) { T.bodyUv = U.slice(); if (sheet) { for (k = 0; k < U.length; k += 2) { var q = samp(U[k], U[k + 1]); if (Math.max(q[0], q[1], q[2]) - Math.min(q[0], q[1], q[2]) < 45) continue; var key = (q[0] >> 4) + '_' + (q[1] >> 4) + '_' + (q[2] >> 4); (cnt[key] || (cnt[key] = { n: 0, r: 0, g: 0, b: 0 })).n++; cnt[key].r += q[0]; cnt[key].g += q[1]; cnt[key].b += q[2]; if (cnt[key].n > bn) { bn = cnt[key].n; best = key; } } if (best) T.paintRgb = [cnt[best].r / bn, cnt[best].g / bn, cnt[best].b / bn]; } }
      // one set of points per triangle, so a painted face never shares a point with glass, trim or a tyre
      var paintV = [], sm = []; if (pi === 0 && T.paintRgb) for (k = 0; k < U.length; k += 2) { var s2 = samp(U[k], U[k + 1]); paintV.push(hueOk(s2, T.paintRgb)); /* same hue as the paint, any shade of it */ sm.push((s2[0] + s2[1] + s2[2]) / (T.paintRgb[0] + T.paintRgb[1] + T.paintRgb[2])); }
      var rz0 = 1e9, rz1 = -1e9, ry0 = 1e9, ry1 = -1e9; for (k = 0; k < P.length; k += 3) { rz0 = Math.min(rz0, P[k + 2]); rz1 = Math.max(rz1, P[k + 2]); ry0 = Math.min(ry0, P[k + 1]); ry1 = Math.max(ry1, P[k + 1]); }
      for (k = 0; k < I.length; k += 3) {
        var tri = [I[k], I[k + 1], I[k + 2]], votes = paintV.length ? (paintV[tri[0]] ? 1 : 0) + (paintV[tri[1]] ? 1 : 0) + (paintV[tri[2]] ? 1 : 0) : 0, isPaint = votes >= 2 || (votes === 1 && hueOk(samp((U[tri[0] * 2] + U[tri[1] * 2] + U[tri[2] * 2]) / 3, (U[tri[0] * 2 + 1] + U[tri[1] * 2 + 1] + U[tri[2] * 2 + 1]) / 3), T.paintRgb)), triSm = isPaint ? Math.max(.6, Math.min(1.25, (paintV[tri[0]] ? sm[tri[0]] : paintV[tri[1]] ? sm[tri[1]] : sm[tri[2]]))) : 0; if (isPaint && pi === 0) {            /* tail lights: red, low, on the very back, and not the body's own shade of red. They keep their own colour. */
          var cq = samp((U[tri[0] * 2] + U[tri[1] * 2] + U[tri[2] * 2]) / 3, (U[tri[0] * 2 + 1] + U[tri[1] * 2 + 1] + U[tri[2] * 2 + 1]) / 3), zc = (P[tri[0] * 3 + 2] + P[tri[1] * 3 + 2] + P[tri[2] * 3 + 2]) / 3, yc = (P[tri[0] * 3 + 1] + P[tri[1] * 3 + 1] + P[tri[2] * 3 + 1]) / 3, d0 = cq[0] - T.paintRgb[0], d1 = cq[1] - T.paintRgb[1], d2 = cq[2] - T.paintRgb[2];
          if (cq[0] > cq[1] * 1.6 && cq[0] > cq[2] * 1.6 && zc < rz0 + .06 * (rz1 - rz0) && yc < ry0 + .45 * (ry1 - ry0) && d0 * d0 + d1 * d1 + d2 * d2 >= 20 * 20) { isPaint = false; T.tail = (T.tail || 0) + 1; }
        }
        if (isPaint) nPaint++; nTri++;
        tri.forEach(function (vi) {
          M.transformPoint(v.set(P[vi * 3], P[vi * 3 + 1], P[vi * 3 + 2]), v); T.p.push(v.x, v.y, v.z); minY = Math.min(minY, v.y);
          M.transformVector(v.set(N[vi * 3], N[vi * 3 + 1], N[vi * 3 + 2]), v); v.normalize(); T.n.push(v.x, v.y, v.z);
          T.u.push(U[vi * 2], U[vi * 2 + 1]); T.paint.push(isPaint ? (paintV[vi] ? Math.max(.6, Math.min(1.25, sm[vi])) : triSm) : 0); T.i.push(T.p.length / 3 - 1);
        });
      }
    });
    var maxY = -1e9, sz = 0, szHi = 0, nHi = 0, cnt2 = T.p.length / 3; for (k = 0; k < cnt2; k++) { T.p[k * 3 + 1] -= minY; maxY = Math.max(maxY, T.p[k * 3 + 1]); sz += T.p[k * 3 + 2]; }
    for (k = 0; k < cnt2; k++) if (T.p[k * 3 + 1] > maxY * .62) { szHi += T.p[k * 3 + 2]; nHi++; }
    if (nHi && szHi / nHi > sz / cnt2) for (k = 0; k < cnt2; k++) { T.p[k * 3] = -T.p[k * 3]; T.p[k * 3 + 2] = -T.p[k * 3 + 2]; T.n[k * 3] = -T.n[k * 3]; T.n[k * 3 + 2] = -T.n[k * 3 + 2]; }   // the cabin sits behind the middle, so the nose is the other way
    // join points that are identical again (same place, direction, sheet spot and paint), so the split above costs as little memory as possible
    var map = {}, W = { p: [], n: [], u: [], paint: [], i: [] }, before = cnt2; for (k = 0; k < T.i.length; k++) { var a = T.i[k], key2 = [T.p[a * 3].toFixed(4), T.p[a * 3 + 1].toFixed(4), T.p[a * 3 + 2].toFixed(4), T.n[a * 3].toFixed(2), T.n[a * 3 + 1].toFixed(2), T.n[a * 3 + 2].toFixed(2), T.u[a * 2].toFixed(4), T.u[a * 2 + 1].toFixed(4), T.paint[a].toFixed(2)].join(','), id = map[key2];
      if (id === undefined) { id = map[key2] = W.p.length / 3; W.p.push(T.p[a * 3], T.p[a * 3 + 1], T.p[a * 3 + 2]); W.n.push(T.n[a * 3], T.n[a * 3 + 1], T.n[a * 3 + 2]); W.u.push(T.u[a * 2], T.u[a * 2 + 1]); W.paint.push(T.paint[a]); } W.i.push(id); }
    T.p = W.p; T.n = W.n; T.u = W.u; T.paint = W.paint; T.i = W.i; T.points = [before, W.p.length / 3];
    T.tris = T.i.length / 3; T.h = maxY; T.paintShare = nPaint / Math.max(1, nTri); return T;
  }
  // a white spot in the game's own colour sheet: paint vertices are pointed at it, then coloured, so any paint colour costs no memory
  var sheet = null, SW = 0, SH = 0, flipV = false;
  function hueOk(q, pr) { var ss = q[0] + q[1] + q[2] + 1, ps = pr[0] + pr[1] + pr[2] + 1, dr = q[0] / ss - pr[0] / ps, dg = q[1] / ss - pr[1] / ps, db = q[2] / ss - pr[2] / ps; var lim = pr[0] > pr[1] * 2 && pr[0] > pr[2] * 2 ? .17 : .075; return Math.max(q[0], q[1], q[2]) - Math.min(q[0], q[1], q[2]) > 28 && dr * dr + dg * dg + db * db < lim * lim; }      /* red paint comes in several shades on the hatchback (body, pillars, roof rails), so red gets a wider net */
  function samp(u, v) { var x = Math.min(SW - 1, Math.max(0, Math.floor((u - Math.floor(u)) * SW))), vv = v - Math.floor(v), y = Math.min(SH - 1, Math.max(0, Math.floor((flipV ? 1 - vv : vv) * SH))), o = (y * SW + x) * 4; return [sheet[o], sheet[o + 1], sheet[o + 2]]; }
  function readSheet() {
    try {
      var n = app.root.find(function (e) { return e.name === 'car_sedan' && !!e.render; })[0], mi = n.render.meshInstances[0]; mat = mi.material;
      var src = mat.diffuseMap.getSource(), c = document.createElement('canvas'), x; SW = c.width = Math.min(512, src.width); SH = c.height = Math.min(512, src.height); x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(src, 0, 0, SW, SH); sheet = x.getImageData(0, 0, SW, SH).data;
      // which way up the sheet is read: the sedan is blue, so the reading that finds more blue on its body is the right one
      var U = [], score = [0, 0], k, f; mi.mesh.getUvs(0, U); for (f = 0; f < 2; f++) { flipV = !!f; for (k = 0; k < U.length; k += 2) { var q = samp(U[k], U[k + 1]); if (q[2] > q[0] + 25) score[f]++; } } flipV = score[1] > score[0];
      var bx = 0, by = 0, bv = -1, px, py, qx, qy; for (py = 3; py < SH - 3; py += 2) for (px = 3; px < SW - 3; px += 2) { var mn = 255; for (qy = -3; qy <= 3; qy += 3) for (qx = -3; qx <= 3; qx += 3) { var o = ((py + qy) * SW + px + qx) * 4; mn = Math.min(mn, sheet[o], sheet[o + 1], sheet[o + 2]); } if (mn > bv) { bv = mn; bx = px; by = py; } }
      var o2 = (by * SW + bx) * 4; white = [(bx + .5) / SW, flipV ? 1 - (by + .5) / SH : (by + .5) / SH]; texel = [sheet[o2] / 255, sheet[o2 + 1] / 255, sheet[o2 + 2] / 255];
      st.info.sheet = { size: [src.width, src.height], flip: flipV, blueVotes: score, whiteUv: white.map(function (q2) { return +q2.toFixed(3); }), whiteRgb: [sheet[o2], sheet[o2 + 1], sheet[o2 + 2]] };
    } catch (e) { sheet = null; white = null; st.info.sheet = 'none: ' + e.message; }
  }
  function add(B, T, col, x, y, z, yawDeg) {
    var a = yawDeg * Math.PI / 180, cs = Math.cos(a), sn = Math.sin(a), base = B.p.length / 3, k, n = T.p.length / 3, c = [0, 1, 2].map(function (q) { return Math.max(0, Math.min(255, Math.round(lin(col[q]) / lin(texel[q]) * 255))); });
    for (k = 0; k < n; k++) {
      var px = T.p[k * 3], py = T.p[k * 3 + 1], pz = T.p[k * 3 + 2], nx = T.n[k * 3], nz = T.n[k * 3 + 2], pt = white ? T.paint[k] : 0;
      B.p.push(x + px * cs + pz * sn, y + py, z - px * sn + pz * cs); B.n.push(nx * cs + nz * sn, T.n[k * 3 + 1], -nx * sn + nz * cs);
      if (pt) { B.u.push(white[0], white[1]); B.c.push(Math.min(255, c[0] * pt), Math.min(255, c[1] * pt), Math.min(255, c[2] * pt), 255); } else { B.u.push(T.u[k * 2], T.u[k * 2 + 1]); B.c.push(255, 255, 255, 255); }
    }
    for (k = 0; k < T.i.length; k++) B.i.push(base + T.i[k]);
  }
  function entity(B, name) {
    var m = new pc.Mesh(dev); m.setPositions(B.p); m.setNormals(B.n); m.setUvs(0, B.u); m.setColors32(new Uint8Array(B.c)); m.setIndices(B.i); m.update(pc.PRIMITIVE_TRIANGLES);
    var e = new pc.Entity(name); e.addComponent('render', { meshInstances: [new pc.MeshInstance(m, st.mat)], castShadows: true, receiveShadows: true }); e.tris = B.i.length / 3; return e;
  }
  function build() {
    readSheet(); ['sedan', 'hatchback', 'stationwagon'].forEach(function (k) { kinds[k] = template(k); }); if (!kinds.sedan || !kinds.hatchback || !kinds.stationwagon) throw new Error('car models not found');
    st.mat = mat.clone(); st.mat.diffuseVertexColor = true; st.mat.emissiveVertexColor = true; st.mat.update();      // the game's material also glows a little from the same sheet, so the glow has to take the paint too
    var gy = (window.__vpeople && window.__vpeople.groundY) || function () { return .02; }, B = { p: [], n: [], u: [], c: [], i: [] };
    SLOTS.forEach(function (s) { add(B, kinds[s.k], s.col, s.x, gy(s.x, s.z) + .015, s.z, s.yaw); });
    parked = entity(B, 'VCars_parked'); parked.enabled = false; rig.addChild(parked);
    // the draft's own vehicles: the lane's 'vehicles' part (near copy only) and the van by the north curb
    app.root.find(function (n) { return (n.name === 'vehicles' || n.name === 'van') && !!n.render; }).forEach(function (n) { draft.push(n); n._vcWas = n._enabled; });
    // the game's box cars: six boxes under one moving node, the first 2.1 x 0.7 x 4.8
    var order = ['sedan', 'hatchback', 'stationwagon'];
    world.children.forEach(function (n) {
      if (n.render || n.children.length !== 6) return; var k0 = n.children[0], s0 = k0.getLocalScale(); if (!k0.render || k0.render.type !== 'box' || Math.abs(s0.z - 4.8) > .01 || Math.abs(s0.x - 2.1) > .01) return;
      var c = k0.render.meshInstances[0].material.diffuse, low = 1e9; n.children.forEach(function (q) { low = Math.min(low, q.getLocalPosition().y - q.getLocalScale().y / 2); });
      var B2 = { p: [], n: [], u: [], c: [], i: [] }; add(B2, kinds[order[movers.length % 3]], [c.r, c.g, c.b], 0, 0, 0, 0);
      var e = entity(B2, 'VCars_mover' + movers.length); e.setLocalPosition(0, low, 0); e.enabled = false; n.addChild(e); var p = n.getPosition();
      movers.push({ n: n, e: e, boxes: n.children.filter(function (q) { return q !== e; }), from: [p.x, p.z], facing: 0 });
    });
    st.info.parkedTris = parked.tris; st.info.movers = movers.length; st.info.draftParts = draft.map(function (n) { return n.name; }); st.info.paint = Object.keys(kinds).map(function (k) { return k + ' ' + kinds[k].tris + ' tris, paint ' + Math.round(kinds[k].paintShare * 100) + '% of faces, tail-light faces kept ' + (kinds[k].tail || 0) + ', points ' + kinds[k].points.join(' -> ') + ', was rgb ' + (kinds[k].paintRgb || []).map(Math.round); });
  }
  function show(on) {
    draft.forEach(function (n) { var want = on ? false : n._vcWas; if (n._enabled !== want) n.enabled = want; });      /* own switch, not the inherited one: a part under a hidden parent must get its own switch back */
    movers.forEach(function (m) { m.e.enabled = on; m.boxes.forEach(function (q) { if (q.enabled === on) q.enabled = !on; }); });
    if (!on) parked.enabled = false; st.active = on;
  }
  function tick() {
    var H = window.__h3d, low = H && H.q === 'low', key = st.on + '|' + low;
    if (key !== lastKey) { lastKey = key; show(st.on); parked.render.castShadows = !low; movers.forEach(function (m) { m.e.render.castShadows = !low; }); }
    if (!st.on) return;
    // parked cars are drawn out to about 180 m. The lane's far copy (85 m and out) no longer carries the old shapes with it.
    if (++scan % 120 === 0) { var add = 0; app.root.find(function (n) { return (n.name === 'vehicles' || n.name === 'van') && !!n.render && n._vcWas === undefined; }).forEach(function (n) { n._vcWas = n._enabled; draft.push(n); n.enabled = false; add++; }); if (add) st.info.draftParts = draft.map(function (n) { return n.name; }); }
    var c = window.__v.P, nearOn = Math.hypot(c.x - 48, c.z - 54) < (parked.enabled ? 185 : 175); if (parked.enabled !== nearOn) parked.enabled = nearOn;
    movers.forEach(function (m) {            // nose follows the way the car is actually travelling
      var p = m.n.getPosition(), dx = p.x - m.from[0], dz = p.z - m.from[1]; if (dx * dx + dz * dz < .25) return; m.from = [p.x, p.z];
      var f = m.n.forward, along = -(dx * f.x + dz * f.z), want = along >= 0 ? 0 : 180; if (want !== m.facing) { m.facing = want; m.e.setLocalEulerAngles(0, want, 0); }
    });
  }
  st.set = function (on) { st.on = !!on; };
  app.on('update', function () {
    if (st.err) return;
    try {
      if (!ready) {
        world = app.root.findByName('VilleWorld'); if (!window.__v || !world || !window.__vbb || !window.__h3d || !window.__h3d.all) return;
        if (++boot < 30 || (boot < 500 && (!app.root.find(function (n) { return n.name === 'vehicles' && !!n.render; }).length || !app.root.find(function (n) { return n.name === 'car_sedan' && !!n.render; }).length))) return;
        rig = new pc.Entity('VCarsRig'); app.root.addChild(rig); build(); ready = true;
      }
      tick();
    } catch (e) { st.err = 'cars: ' + e.message; try { show(false); } catch (e2) { } }
  });
})();
