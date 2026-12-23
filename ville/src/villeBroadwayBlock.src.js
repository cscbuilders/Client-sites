// The Ville: Broadway block, DRAFT. NOT in the manifest. Real 3D building fronts and a street surface for the six
// venues between z -57.5 and -18.5, loaded from live/models/broadway/block.glb (original assets made by
// tools/broadway_block.py). Gameplay is untouched: doors, rooms, signs and walking areas stay where they are.
(function () {
  if (window.__vbb) return;
  var app = pc.app || pc.AppBase.getApplication(), st = window.__vbb = { ready: false, on: false, err: '' }, world, cam, E = null, wait = 4, done = false;
  var BASE = (window.__VL || 'https://raw.githubusercontent.com/cscbuilders/client-sites/ville-broadway-block/ville/live/') + 'models/broadway/';
  // body centre x, z, height, wall material in the GLB, tint, tile size of that texture in metres
  var B = [[-14, -25, 14, 'brick_a', [1, .96, .94], 2.52], [-14, -38, 11.5, 'brick_b', [.2, .21, .23], 2.52], [-14, -51, 9, 'brick_b', [.84, .7, .5], 2.52],
           [14, -25, 11.5, 'brick_a', [1.12, .86, .74], 2.52], [14, -38, 9, 'ashlar', [1, 1, 1], 2.4], [14, -51, 14, 'brick_a', [.82, .7, .64], 2.52]];
  var hide = [], signs = [], bodies = [], mats = {}, groups = {};
  function nr(a, b, t) { return Math.abs(a - b) < (t || .06); }
  function dirty() { Object.keys(groups).forEach(function (id) { try { app.batcher.markGroupDirty(+id); } catch (e) { } }); }
  function note(c) { if (c.render && c.render.batchGroupId >= 0) groups[c.render.batchGroupId] = 1; }
  function scan() {
    world.children.forEach(function (c) {
      if (!c.render || c.render.type !== 'box' || !c.enabled) return; var p = c.getLocalPosition(), s = c.getLocalScale();
      B.forEach(function (b) {
        if (!nr(p.z, b[1], .1) || p.x * b[0] < 0) return; var ax = Math.abs(p.x);
        if (nr(ax, 14) && nr(s.x, 12) && nr(s.y, b[2]) && nr(s.z, 12)) { bodies.push({ e: c, old: c.render.meshInstances[0].material, b: b }); note(c); return; }
        if (ax > 8.2 || ax < 7) return;
        if ((nr(p.y, 1.3) && nr(s.y, 2.6)) || (nr(p.y, 2) && nr(s.y, 3.2)) || (nr(p.y, 4) && nr(s.y, .5) && nr(s.x, 1.5))) { hide.push(c); note(c); }
        else if (nr(p.y, 5.3) && nr(s.y, 2)) { signs.push({ e: c, x: p.x, y: p.y, z: p.z, d: p.x > 0 ? -1 : 1 }); note(c); }
      });
    });
  }
  function ground() {            // top of the game's own road and sidewalk slabs under the block
    var top = 0; world.children.forEach(function (c) {
      if (!c.render || c.render.type !== 'box' || !c.enabled) return; var p = c.getLocalPosition(), s = c.getLocalScale();
      if (s.y > .8 || p.y > 1) return; if (Math.abs(p.x) - s.x / 2 > 6 || Math.abs(p.z + 38) - s.z / 2 > 0) return; top = Math.max(top, p.y + s.y / 2);
    }); return top;
  }
  function show(on) {
    if (!E) return; st.on = on; E.enabled = on; if (E2) E2.enabled = on; if (L) L.enabled = on && far; if (Efac) Efac.enabled = !far;
    hide.forEach(function (c) { c.enabled = !on; });
    signs.forEach(function (g) { g.e.setLocalPosition(g.x + (on ? g.d * .36 : 0), g.y, g.z); });
    bodies.forEach(function (o) { o.e.render.material = on ? o.neu : o.old; });
    dirty(); if (chip) chip.innerHTML = '&#127959; Draft art: ' + (on ? 'new' : 'old');
  }
  st.show = show;
  var chip = null;
  function mkChip() {
    var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:9;user-select:none;-webkit-user-select:none;touch-action:none'; document.body.appendChild(ui);
    chip = document.createElement('div'); chip.style.cssText = 'position:absolute;pointer-events:auto;left:10px;top:536px;background:rgba(12,15,24,.78);color:#fff;border:1px solid rgba(255,255,255,.25);border-radius:12px;padding:7px 11px;font-weight:700;font-size:13px';
    chip.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); show(!st.on); }); ui.appendChild(chip);
  }
  function tile(m, x, y) { var v = new pc.Vec2(x, y);['diffuseMapTiling', 'normalMapTiling', 'aoMapTiling', 'glossMapTiling', 'metalnessMapTiling'].forEach(function (k) { m[k] = v; }); }
  var Efac = null, L = null, far = false, NOSH = { glass: 1, glass_lit: 1, room: 1, room_up: 1, glow: 1, shadow: 1, grime: 1 };
  function prep(ent, st2) {      // material settings the GLB cannot carry
    var tris = 0, calls = 0;
    ent.find(function (n) { return !!n.render; }).forEach(function (n) {
      var isStreet = n.name === 'street'; if (isStreet) n.setLocalPosition(0, ground() + .012, 0);
      n.render.meshInstances.forEach(function (mi) {
        var m = mi.material, k = m.name; mats[k] = mats[k] || m; calls++; tris += mi.mesh.primitive[0].count / 3;
        m.diffuseVertexColor = true;
        if (k === 'glow') { m.emissiveVertexColor = true; m.emissive = new pc.Color(1, 1, 1); m.emissiveIntensity = 2.4; m.diffuseVertexColor = false; }
        if (k === 'glass_lit') m.emissiveIntensity = .7;
        if (k === 'room') { m.emissiveIntensity = .85; m.diffuseVertexColor = false; }
        if (k === 'room_up') { m.emissiveIntensity = .5; m.diffuseVertexColor = false; }
        if (k === 'glass') { m.emissiveIntensity = .42; m.diffuseVertexColor = false; m.gloss = .92; }
        if (k === 'shadow' || k === 'grime') { m.blendType = pc.BLEND_NORMAL; m.depthWrite = false; m.opacity = k === 'grime' ? .3 : .55; m.useLighting = false; m.diffuseVertexColor = false; m.diffuse = new pc.Color(0, 0, 0); m.emissive = new pc.Color(0, 0, 0); }
        if (isStreet || NOSH[k]) mi.castShadow = false;
        m.update();
      });
    });
    st2.tris = Math.round(tris); st2.calls = calls;
  }
  function glb(name, cb) {
    var a = new pc.Asset('vbb-' + name, 'container', { url: BASE + name });
    a.on('error', function (e) { st.err = name + ': ' + String(e); });
    a.on('load', function () { try { cb(a.resource.instantiateRenderEntity({ castShadows: true, receiveShadows: true })); } catch (e) { st.err = 'setup: ' + e.message; window.__err && window.__err.push('broadway block: ' + e.message); } });
    app.assets.add(a); app.assets.load(a);
  }
  function load() {
    glb('block.glb', function (ent) {
      E = ent; E.name = 'VilleBroadwayBlock'; world.addChild(E); Efac = E.findByName('facades'); prep(E, st);
      scan();
      bodies.forEach(function (o) { var b = o.b, src = mats[b[3]]; if (!src) { o.neu = o.old; return; } var m = src.clone(); m.diffuseVertexColor = false; m.diffuse = new pc.Color(b[4][0], b[4][1], b[4][2]); tile(m, 12 / b[5], b[2] / 2.4); m.update(); o.neu = m; });
      st.hidden = hide.length; st.signs = signs.length; st.bodies = bodies.length;
      mkChip(); show(true); st.ready = true;
      homes();
      glb('block_lod1.glb', function (lod) { L = lod; L.name = 'VilleBroadwayBlockFar'; L.enabled = false; world.addChild(L); st.lod = {}; prep(L, st.lod); });
    });
  }
  // ---- residential lane: eight real houses on the old 9 x 8 footprints, lane, cars, trees (homes.glb)
  var E2 = null, cols = [];
  function homes() {
    glb('homes.glb', function (ent) {
      E2 = ent; E2.name = 'VilleHomeBlock'; world.addChild(E2); st.homes = {}; prep(E2, st.homes); var n0 = hide.length;
      world.children.forEach(function (c) {
        if (!c.render || c.render.type !== 'box' || !c.enabled) return; var p = c.getLocalPosition(), s = c.getLocalScale();
        if (p.x < 14 || p.x > 71 || (Math.abs(p.z - 44) > 4.2 && Math.abs(p.z - 64) > 4.2)) return;
        if ((nr(s.x, 9) && nr(s.y, 4) && nr(s.z, 8)) || (nr(s.x, 10) && nr(s.y, 1.2) && nr(s.z, 9)) || (nr(s.z, .1) && (nr(s.x, 1.2) || nr(s.x, 1.6)))) { hide.push(c); note(c); }
      });
      st.homes.hidden = hide.length - n0; E2.enabled = st.on; for (var i = n0; i < hide.length; i++) hide[i].enabled = !st.on; dirty();
      fetch(BASE + 'homes.json').then(function (r) { return r.json(); }).then(function (j) { cols = j.colliders || []; st.homes.colliders = cols.length; }).catch(function () { });
    });
  }
  function collide() {           // keep the player out of the parked cars and tree trunks (soft push to the nearest side)
    if (!st.on || !cols.length) return; var P = window.__v.P; if (P.room) return;
    for (var i = 0; i < cols.length; i++) {
      var c = cols[i], a = P.x - (c[0] - .35), b = (c[1] + .35) - P.x, d = P.z - (c[2] - .35), e = (c[3] + .35) - P.z; if (a <= 0 || b <= 0 || d <= 0 || e <= 0) continue;
      var m = Math.min(a, b, d, e); if (m === a) P.x = c[0] - .35; else if (m === b) P.x = c[1] + .35; else if (m === d) P.z = c[2] - .35; else P.z = c[3] + .35;
      if (P.goal) P.goal = null; st.bumps = (st.bumps || 0) + 1;
    }
  }
  // far version: flat fronts (518 triangles) once the camera is more than about 70 units from the block
  function lodTick() {
    if (!L || !Efac || !st.on) return; var c = cam.getPosition(), dx = Math.max(Math.abs(c.x) - 8, 0), dz = Math.max(-57.5 - c.z, c.z + 18.5, 0), d = Math.sqrt(dx * dx + dz * dz);
    var f = far ? d > 64 : d > 70; if (f !== far) { far = f; st.far = f; Efac.enabled = !f; L.enabled = f; }
  }
  st.lodNow = function (f) { if (L && Efac) { far = f; st.far = f; Efac.enabled = !f; L.enabled = f; } };
  app.on('update', function (dt) {
    if (done) { lodTick(); collide(); return; } world = app.root.findByName('VilleWorld'); cam = app.root.findByName('VilleCam'); if (!window.__v || !world || !cam) return; wait -= dt; if (wait > 0) return; done = true; load();
  });
})();
