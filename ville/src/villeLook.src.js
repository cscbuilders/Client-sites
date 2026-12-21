(function () {
  var app = pc.app || pc.AppBase.getApplication();
  function C(h) { return new pc.Color().fromString(h); }
  function sky(stops, sunY, sunC, cloudC, stars) {
    var c = document.createElement('canvas'); c.width = 1024; c.height = 512; var g = c.getContext('2d');
    var gr = g.createLinearGradient(0, 0, 0, 512); stops.forEach(function (s) { gr.addColorStop(s[0], s[1]); }); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
    var i, x, y;
    if (stars) for (i = 0; i < 500; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.3 + Math.random() * 0.7) + ')'; g.fillRect(Math.random() * 1024, Math.random() * 230, 1.5, 1.5); }
    if (sunC) [512].forEach(function (sx) {
      var rg = g.createRadialGradient(sx, sunY, 0, sx, sunY, 170); rg.addColorStop(0, sunC); rg.addColorStop(0.08, sunC); rg.addColorStop(0.1, 'rgba(255,190,120,.55)'); rg.addColorStop(1, 'rgba(255,150,90,0)'); g.fillStyle = rg; g.fillRect(sx - 170, sunY - 170, 340, 340);
    });
    for (i = 0; i < 46; i++) {
      x = Math.random() * 1024; y = 120 + Math.random() * 120; var w = 60 + Math.random() * 150, h = 5 + Math.random() * 12;
      var cg = g.createRadialGradient(x, y, 0, x, y, w); cg.addColorStop(0, cloudC); cg.addColorStop(1, 'rgba(255,255,255,0)');
      g.save(); g.translate(x, y); g.scale(1, h / w); g.translate(-x, -y); g.fillStyle = cg; g.beginPath(); g.arc(x, y, w, 0, 7); g.fill(); g.restore();
      if (x < 160) { g.save(); g.translate(x + 1024, y); g.scale(1, h / w); g.translate(-x - 1024, -y); g.fillStyle = cg; g.beginPath(); g.arc(x + 1024, y, w, 0, 7); g.fill(); g.restore(); }
    }
    var t = new pc.Texture(app.graphicsDevice, { mipmaps: true }); t.setSource(c); t.addressU = pc.ADDRESS_REPEAT; t.addressV = pc.ADDRESS_CLAMP_TO_EDGE; return t;
  }
  var LOOK = [
    { sky: [[0, '#1b2a6b'], [0.25, '#5b3f9a'], [0.38, '#d9578f'], [0.47, '#ff9a5a'], [0.52, '#ffd08a'], [1, '#ffd08a']], sunY: 236, sunC: '#fff6d8', cloud: 'rgba(255,170,190,.75)', light: '#ffc49a', li: 2.9, rot: [20, 180, 0], amb: '#9a86b8', fog: '#f3a08a', ex: 1.05, sat: 1.14, con: 1.06, bloom: 0.045 },
    { sky: [[0, '#0f5fd6'], [0.3, '#2f96f0'], [0.46, '#9fdcff'], [0.52, '#e6f7ff'], [1, '#e6f7ff']], sunY: 60, sunC: '#ffffff', cloud: 'rgba(255,255,255,.9)', light: '#fff4dc', li: 3.1, rot: [58, 150, 0], amb: '#a9c4e6', fog: '#bfe3fb', ex: 1.0, sat: 1.12, con: 1.05, bloom: 0.025 },
    { sky: [[0, '#04030f'], [0.3, '#170f3a'], [0.44, '#5a1f73'], [0.5, '#c2377e'], [0.53, '#ff7a5a'], [1, '#ff7a5a']], sunY: 0, sunC: null, cloud: 'rgba(190,90,200,.45)', light: '#8a7cff', li: 0.5, rot: [40, 180, 0], amb: '#4a3f7a', fog: '#3a1f55', ex: 1.3, sat: 1.3, con: 1.1, bloom: 0.09, stars: 1 }];
  var skyE, sun, cam, cf, cur = -1, world;
  function palm(x, z, s, lean) {
    var tm = palm.t || (palm.t = new pc.StandardMaterial()); tm.diffuse = C('#7a6048'); tm.update();
    var fm = palm.f || (palm.f = new pc.StandardMaterial()); fm.diffuse = C('#2f8f4a'); fm.cull = pc.CULLFACE_NONE; fm.update();
    var root = new pc.Entity(); world.addChild(root); root.setLocalPosition(x, 0, z); root.setLocalEulerAngles(0, lean * 57, 0);
    var px = 0, py = 0, a = 0;
    for (var i = 0; i < 6; i++) {
      var seg = new pc.Entity(); seg.addComponent('render', { type: 'cylinder', material: tm, castShadows: true }); a += 2.2;
      var hh = 1.7 * s; seg.setLocalScale(0.42 * s - i * 0.03 * s, hh, 0.42 * s - i * 0.03 * s); seg.setLocalEulerAngles(0, 0, -a);
      px += Math.sin(a * 0.01745) * hh * 0.5; py += Math.cos(a * 0.01745) * hh * 0.5; seg.setLocalPosition(px, py, 0); px += Math.sin(a * 0.01745) * hh * 0.5; py += Math.cos(a * 0.01745) * hh * 0.5; root.addChild(seg);
    }
    for (var f = 0; f < 9; f++) {
      var piv = new pc.Entity(); root.addChild(piv); piv.setLocalPosition(px, py, 0); piv.setLocalEulerAngles(0, f * 40, -28 - (f % 3) * 9);
      var fr = new pc.Entity(); fr.addComponent('render', { type: 'cone', material: fm, castShadows: true }); fr.setLocalScale(1.1 * s, 4.6 * s, 0.12 * s); fr.setLocalEulerAngles(0, 0, -90); fr.setLocalPosition(2.3 * s, 0, 0); piv.addChild(fr);
    }
  }
  function setup() {
    world = app.root.findByName('VilleWorld'); cam = app.root.findByName('VilleCam'); if (!world || !cam) return false;
    world.children.forEach(function (c) { if (c.light) sun = c; if (c.render && c.getLocalScale().x > 2000) skyE = c; });
    for (var i = 0; i < 12; i++) { var z = -90 + i * 12 + 3; palm(-7.2, z, 1 + (i % 3) * 0.12, i * 1.7); palm(7.2, z + 6, 1.05 + (i % 2) * 0.15, i * 2.3 + 1); }
    for (var j = 0; j < 14; j++) { var x = -118 + j * 18; if (Math.abs(x) > 12) palm(x, 17.2, 1.1, j * 1.3); }
    for (var k = 0; k < 10; k++) palm(250 - 62 - 8 + Math.sin(k) * 6, -60 + k * 11, 1.2, k);
    try {
      cf = new pc.CameraFrame(app, cam.camera); cf.rendering.toneMapping = pc.TONEMAP_ACES; cf.rendering.samples = 4;
      cf.grading.enabled = true; cf.vignette.enabled = true; cf.vignette.intensity = 0.45; cf.vignette.inner = 0.55; cf.vignette.outer = 1.1; cf.bloom.enabled = true; cf.update();
    } catch (e) { try { if (cf) cf.destroy(); } catch (e2) { } cf = null; cam.camera.toneMapping = pc.TONEMAP_ACES; }
    return true;
  }
  var ready = false, texs = [];
  app.on('update', function () {
    if (!ready) { ready = setup(); if (!ready) return; }
    var li = sun.light.intensity, i = Math.abs(li - 2.3) < 0.01 ? 0 : Math.abs(li - 2.6) < 0.01 ? 1 : Math.abs(li - 0.35) < 0.01 ? 2 : cur;
    if (i < 0) i = 0; var m = skyE.render.material, L = LOOK[i];
    if (i === cur && m.emissiveMap === texs[i] && Math.abs(li - L.li) < 0.01) return;
    cur = i; if (!texs[i]) texs[i] = sky(L.sky, L.sunY, L.sunC, L.cloud, L.stars);
    m.emissiveMap = texs[i]; m.update();
    sun.light.color = C(L.light); sun.light.intensity = L.li; sun.setLocalEulerAngles(L.rot[0], L.rot[1], L.rot[2]);
    app.scene.ambientLight = C(L.amb); app.scene.exposure = L.ex;
    var fg = app.scene.fog; if (fg && typeof fg === 'object') fg.color = C(L.fog); else app.scene.fogColor = C(L.fog);
    if (cf) { try { cf.grading.saturation = L.sat; cf.grading.contrast = L.con; cf.bloom.intensity = L.bloom; cf.update(); } catch (e) { } }
  });
})();
