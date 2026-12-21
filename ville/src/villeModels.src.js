(function () {
  if (window.__vmd) return; window.__vmd = 1;
  var app = pc.app || pc.AppBase.getApplication(), base = (window.__VL || 'https://raw.githubusercontent.com/cscbuilders/client-sites/ville/ville/live/') + 'models/', v, world, G, root = null, mats = {}, clouds = [], ready = false, need = 3, bad = false, bg = null;
  function tex(k, url) { var im = new Image(); im.crossOrigin = 'anonymous'; im.onload = function () { var t = new pc.Texture(app.graphicsDevice, { mipmaps: true }); t.setSource(im); var m = new pc.StandardMaterial(); m.diffuseMap = t; m.emissiveMap = t; m.emissive = new pc.Color(1, 1, 1); m.emissiveIntensity = 0.32; m.useMetalness = true; m.metalness = 0; m.gloss = 0.25; m.update(); mats[k] = m; need--; }; im.onerror = function () { bad = true; }; im.src = url; }
  tex('c', base + 'city.png'); tex('h', base + 'nature.png');
  app.assets.loadFromUrlAndFilename(base + 'pack1.glb', 'pack1.glb', 'container', function (err, asset) { if (err || !asset) { bad = true; return; } root = asset.resource.instantiateRenderEntity(); need--; });
  function put(n, x, y, z, s, ry, sy) {
    var p = root.findByName(n); if (!p) return null; var e = p.clone(); e.setLocalPosition(x, y, z); e.setLocalScale(s, sy || s, s); e.setLocalEulerAngles(0, ry || 0, 0);
    e.findComponents('render').forEach(function (r) { r.castShadows = false; r.meshInstances.forEach(function (mi) { mi.material = mats[n.charAt(0)]; }); if (bg && n.indexOf('cloud') < 0) r.batchGroupId = bg.id; }); G.addChild(e); return e;
  }
  function rnd(i) { var x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); }
  function build() {
    G = new pc.Entity(); world.addChild(G); var i, k = 0; try { bg = app.batcher.addGroup('villeModels', false, 160); } catch (e) { bg = null; }
    var kids = world.children.slice(), leaf = [];
    kids.forEach(function (c) { if (!c.render || c.render.type !== 'sphere') return; var m = c.render.meshInstances[0] && c.render.meshInstances[0].material, d = m && m.diffuse; if (d && Math.abs(d.r - 0.247) < 0.02 && Math.abs(d.g - 0.49) < 0.02 && Math.abs(d.b - 0.227) < 0.02) leaf.push(c); });
    leaf.forEach(function (c, j) { var p = c.getLocalPosition(), s = c.getLocalScale().x; c.enabled = false; kids.forEach(function (t) { if (t.render && t.render.type === 'cylinder') { var q = t.getLocalPosition(); if (Math.abs(q.x - p.x) < 0.05 && Math.abs(q.z - p.z) < 0.05 && q.y < p.y) t.enabled = false; } }); if (Math.abs(p.x) < 8 && Math.abs(p.z) < 100) return; put(j % 3 ? 'h_tree_single_A' : 'h_tree_single_B', p.x, 0.1 * s, p.z, 1.45 * s * (0.9 + rnd(j) * 0.25), rnd(j + 9) * 360); });
    [-104, -84, -58, -44, 24, 62, 100, 126, 165].forEach(function (x, j) { put(['c_car_sedan', 'c_car_hatchback', 'c_car_stationwagon', 'c_car_taxi'][j % 4], x, 0.36, 6.3, 5, 90); });
    [-96, -62, -40, 36, 78, 112, 140, 172].forEach(function (x, j) { put(['c_car_stationwagon', 'c_car_sedan', 'c_car_hatchback'][j % 3], x, 0.36, 13.7, 5, -90); });
    [[-6.3, 26, 90], [6.3, 26, -90], [-6.3, 52, 90], [6.3, 52, -90], [-6.3, 78, 90], [6.3, 78, -90]].forEach(function (q) { put('c_bench', q[0], 0, q[1], 5, q[2]); });
    [[-6.9, -18.5], [-6.9, -44.5], [6.9, -57.5], [6.9, -70.5], [-6.2, 34], [6.2, 88]].forEach(function (q) { put('c_firehydrant', q[0], 0, q[1], 4.2); });
    [[-6.9, -70.5], [6.9, -44.5], [6.2, 24], [-6.2, 64]].forEach(function (q) { put('c_trash_A', q[0], 0, q[1], 5.5); });
    [[-78, 52], [-68, 52], [-78, 60], [-68, 60.5], [121, 20], [131, 28], [-106, -36], [-114, -36], [166, -4], [174, -4]].forEach(function (q, j) { put('c_bush', q[0], 0, q[1], 4.2 + rnd(j) * 1.4, rnd(j + 3) * 360); });
    put('c_watertower', 150, 0, 30, 24); put('c_trafficlight_A', 5.6, 0, 4.6, 6, 180); put('c_trafficlight_A', -5.6, 0, 15.4, 6, 0);
    [150, 165, 195, 210, 225].forEach(function (a, j) { var r = a * 0.01745; put(j % 2 ? 'h_rock_single_C' : 'h_rock_single_A', 250 + 64.5 * Math.cos(r), 0, -10 + 64.5 * Math.sin(r), 8 + rnd(j) * 4, rnd(j) * 360); });
    [155, 172, 188, 205].forEach(function (a) { var r = a * 0.01745; put('h_waterplant_A', 250 + 60.3 * Math.cos(r), 0.1, -10 + 60.3 * Math.sin(r), 7); });
    [160, 170, 186, 200, 214].forEach(function (a, j) { var r = a * 0.01745; put('h_waterlily_A', 250 + (53 + rnd(j) * 4) * Math.cos(r), 0.16, -10 + (53 + rnd(j) * 4) * Math.sin(r), 6); });
    for (i = 0; i < 18; i++) { var a = i / 18 * 6.283 + rnd(i) * 0.2, rr = 560 + rnd(i + 5) * 60, s = 55 + rnd(i + 11) * 30; put(i % 2 ? 'h_mountain_A_grass_trees' : 'h_mountain_B_grass', Math.cos(a) * rr, -2, Math.sin(a) * rr, s, rnd(i) * 360, s * 0.62); }
    for (i = 0; i < 8; i++) { var b2 = i / 8 * 6.283 + 0.4, r2 = 478 + rnd(i) * 20; put('h_hill_single_A', Math.cos(b2) * r2, -1, Math.sin(b2) * r2, 80 + rnd(i) * 30, rnd(i + 2) * 360); }
    for (i = 0; i < 11; i++) { var e = put(i % 2 ? 'h_cloud_big' : 'h_cloud_small', -420 + rnd(i) * 840, 95 + rnd(i + 4) * 60, -420 + rnd(i + 8) * 840, 9 + rnd(i + 6) * 8, rnd(i) * 360); if (e) clouds.push({ e: e, s: 1.2 + rnd(i) * 1.6 }); }
  }
  app.on('update', function (dt) {
    if (bad) return;
    if (!ready) { if (need > 0) return; v = window.__v; world = app.root.findByName('VilleWorld'); if (!v || !world) return; ready = true; try { build(); } catch (e) { bad = true; } return; }
    clouds.forEach(function (c) { var p = c.e.getLocalPosition(), x = p.x + c.s * dt; if (x > 440) x = -440; c.e.setLocalPosition(x, p.y, p.z); });
  });
})();
