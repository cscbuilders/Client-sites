// The Ville: Studio World Tour. A globe on Main Street opens a list of 50 recording studios, each a real 3D room to walk through.
// Private until the owner approves it: nothing is added to the game unless the link ends in ?studios=1
(function () {
  if (window.__vwt) return; window.__vwt = 1;
  if (!/[?&]studios=1(&|$)/.test(location.search)) return;
  var app = pc.app || pc.AppBase.getApplication(), v, world, cam, meE, ready = false, tm = 0;
  var BASE = (window.__VL || 'https://raw.githubusercontent.com/cscbuilders/client-sites/ville/ville/live/') + 'studios/';
  var KX = 42.5, KZ = 12.4, RX = 1600, RZ = -2400, list = null, rm = null, cur = null, inside = false, busy = false, keep = null, rc = null, ROOM = null, lx = 0, lz = 0, lit = 0, globe, seen = {}, suns = [];
  try { (localStorage.getItem('ville36') || '').split(',').forEach(function (k) { if (k) seen[k] = 1; }); } catch (e) { }
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:12;user-select:none;-webkit-user-select:none'; document.body.appendChild(ui);
  function el(css, html, fn) { var d = document.createElement('div'); d.style.cssText = css; d.innerHTML = html || ''; if (fn) d.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); fn(e); }); ui.appendChild(d); return d; }
  var BT = 'position:absolute;pointer-events:auto;right:10px;border-radius:12px;padding:12px 14px;font-weight:800;font-size:16px;display:none;';
  var btn = el(BT + 'bottom:364px;background:#e8b45a;color:#1c130a', 'Studio World Tour', function () { open(); });
  var out = el(BT + 'bottom:364px;background:#e8b45a;color:#1c130a', 'Leave the studio', function () { leave(); });
  var nxt = el(BT + 'bottom:418px;background:#17110d;color:#fff;border:1px solid #e8b45a', 'Next studio', function () { if (cur !== null) visit((cur + 1) % list.length); });
  var tag = el('position:absolute;left:50%;top:212px;transform:translateX(-50%);background:rgba(20,14,10,.88);color:#fff;border-radius:10px;padding:8px 14px;font-weight:700;font-size:15px;display:none;text-align:center;max-width:70vw');
  var pan = el('position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(92vw,520px);height:min(74vh,640px);background:#17110d;color:#fff;border:1px solid #e8b45a;border-radius:16px;display:none;flex-direction:column;pointer-events:auto;overflow:hidden');
  ['pointerdown', 'pointermove', 'touchstart', 'touchmove', 'wheel', 'mousedown'].forEach(function (n) { pan.addEventListener(n, function (e) { e.stopPropagation(); }, { passive: true }); });
  function say(s, ms) { tag.textContent = s; tag.style.display = s ? 'block' : 'none'; if (ms) setTimeout(function () { if (tag.textContent === s) tag.style.display = 'none'; }, ms); }
  function get() {
    if (list) return Promise.resolve();
    return fetch(BASE + 'studios.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (l) {
      return fetch(BASE + 'room.js').then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (c) { new Function(c)(); list = l; });
    });
  }
  function open() {
    if (busy) return; busy = true; say('Opening the tour');
    get().then(function () {
      busy = false; say('');
      pan.innerHTML = '<div style="display:flex;align-items:center;gap:10px;padding:14px 16px"><b style="font-size:20px;flex:1">Studio World Tour</b><span style="font-size:14px">' + Object.keys(seen).length + ' of 50 visited</span><button data-x style="min-width:72px;min-height:44px;border:0;border-radius:10px;background:#e8b45a;color:#1c130a;font-weight:800;font-size:15px">Close</button></div><div data-l style="overflow:auto;-webkit-overflow-scrolling:touch;padding:0 12px 14px;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;align-content:start;grid-auto-rows:min-content"></div>';
      var box = pan.querySelector('[data-l]');
      list.forEach(function (s, i) { var b = document.createElement('button'); b.style.cssText = 'text-align:left;min-height:64px;border:0;border-left:8px solid ' + s.accent + ';border-radius:10px;background:#2b2019;color:#fff;padding:9px 11px;font:700 15px -apple-system,Arial,sans-serif'; b.textContent = s.name; var t = document.createElement('div'); t.style.cssText = 'font-weight:400;font-size:13px;margin-top:3px'; t.textContent = s.city + (seen[s.id] ? ', visited' : ''); b.appendChild(t); b.addEventListener('click', function () { shut(); visit(i); }); box.appendChild(b); });
      pan.querySelector('[data-x]').addEventListener('click', shut); pan.style.display = 'flex';
    }, function () { busy = false; say('The tour did not load. Check the connection and try again.', 3500); });
  }
  function shut() { pan.style.display = 'none'; }
  function av(h) { var q = document.querySelectorAll('body>img'); for (var i = 0; i < q.length; i++) if (q[i].style.position === 'fixed') q[i].style.visibility = h ? 'hidden' : ''; }
  function visit(i) {
    if (busy) return; busy = true; say('Opening ' + list[i].name);
    setTimeout(function () {
      try {
        if (rm) { rm.destroy(); rm = null; }
        var s = list[i], P = v.P, Z = v.Z, c = cam.camera, sc = app.scene;
        rm = window.VilleRoom.build(app, s, { views: BASE + 'views/' }); rm.root.setLocalPosition(RX, 0, RZ); app.root.addChild(rm.root); app.batcher.generate([rm.batch]); cur = i;
        var mine = rm; mine.wear(BASE + 'bake/').then(function (e) { if (e && rm === mine && inside) { lit = e; } }).catch(function () { });
        if (!inside) {
          keep = { x: P.x, z: P.z, yaw: Math.PI, pitch: Z.pitch, me: meE ? meE.enabled : true, amb: sc.ambientLight.clone(), sky: sc.skyboxIntensity, exp: sc.exposure };
          suns = app.root.findComponents('light').filter(function (l) { return l.type === 'directional' && l.enabled; });
          P.back = { x: P.x, z: P.z }; ROOM = { x: RX, z: RZ, w: 14, d: 14, n: 'Studio World Tour' };
          if (!rc) { rc = new pc.Entity('VilleTourCam'); rc.addComponent('camera', { clearColor: new pc.Color(0, 0, 0), nearClip: 0.05, farClip: 60, fov: 72, layers: [sc.layers.getLayerByName('World').id] }); rc.camera.gammaCorrection = pc.GAMMA_SRGB; rc.camera.toneMapping = pc.TONEMAP_ACES; app.root.addChild(rc); }
          rc.enabled = true; rc.camera.toneMapping = pc.TONEMAP_ACES; c.enabled = false; av(true); inside = true;
        }
        suns.forEach(function (l) { l.enabled = false; }); lit = 0; sc.skyboxIntensity = 0; sc.exposure = 1; sc.ambientLight = s.light ? new pc.Color(0.36, 0.35, 0.34) : new pc.Color(0.4, 0.37, 0.35);
        P.room = ROOM; P.x = RX; P.z = RZ + 3.4; P.goal = null; lx = P.x; lz = P.z; Z.yaw = 0; Z.pitch = 0.3;
        seen[s.id] = 1; try { localStorage.setItem('ville36', Object.keys(seen).join(',')); } catch (e) { }
        say(s.name + ', ' + s.city, 6000);
      } catch (e) { window.__err && window.__err.push('tour: ' + e.message); if (inside) leave(); say('That studio did not open on this device.', 3500); }
      busy = false;
    }, 60);
  }
  function tidy() {
    inside = false; cam.camera.enabled = true; if (rc) rc.enabled = false; av(false); suns.forEach(function (l) { l.enabled = true; }); suns = [];
    if (keep) { var sc = app.scene; sc.ambientLight = keep.amb; sc.skyboxIntensity = keep.sky; sc.exposure = keep.exp; v.Z.pitch = keep.pitch; v.Z.yaw = keep.yaw; if (meE) meE.enabled = keep.me; } if (rm) { rm.destroy(); rm = null; } cur = null; keep = null; say('');
  }
  function leave() { var P = v.P; if (P.room === ROOM) { P.x = keep ? keep.x : KX; P.z = keep ? keep.z : KZ; P.room = null; P.goal = null; } tidy(); }
  function setup() {
    function m(c, g, e) { var q = new pc.StandardMaterial(); q.diffuse = new pc.Color().fromString(c); q.gloss = g || 0.4; q.useMetalness = true; q.metalness = g > 0.6 ? 0.8 : 0; if (e) { q.emissive = new pc.Color().fromString(c); q.emissiveIntensity = 2.5; } q.update(); return q; }
    function b(par, t, mt, x, y, z, sx, sy, sz) { var e = new pc.Entity(); e.addComponent('render', { type: t, material: mt, castShadows: true }); e.setLocalPosition(x, y, z); e.setLocalScale(sx, sy, sz); par.addChild(e); return e; }
    var G = new pc.Entity('VilleTour'), brass = m('#c08a3c', 0.75), wood = m('#5a3820', 0.35); world.addChild(G); G.setLocalPosition(KX, 0, KZ + 3.1);
    b(G, 'cylinder', wood, 0, 0.35, 0, 1.5, 0.7, 1.5); b(G, 'cylinder', brass, 0, 0.75, 0, 1.2, 0.1, 1.2); b(G, 'cylinder', brass, 0, 1.0, 0, 0.12, 0.5, 0.12);
    var cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; var g = cv.getContext('2d'); g.fillStyle = '#1f5f86'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#7f9a5a';
    [[95, 75, 48, 34], [130, 150, 24, 44], [265, 72, 34, 24], [275, 135, 32, 42], [355, 75, 70, 36], [425, 165, 27, 18], [165, 34, 22, 13]].forEach(function (q) { g.beginPath(); for (var a = 0; a < 6.28; a += 0.3) { var k = 0.8 + 0.25 * Math.sin(a * 3 + q[0]) + 0.1 * Math.sin(a * 7); g.lineTo(q[0] + Math.cos(a) * q[2] * k, q[1] + Math.sin(a) * q[3] * k); } g.fill(); }); g.fillStyle = '#eef3f5'; g.fillRect(0, 0, 512, 12); g.fillRect(0, 238, 512, 18);
    function tx(c) { var t = new pc.Texture(app.graphicsDevice, { width: c.width, height: c.height, format: pc.PIXELFORMAT_SRGBA8, mipmaps: true, anisotropy: 4 }); t.setSource(c); return t; }
    var gm = new pc.StandardMaterial(); gm.diffuseMap = tx(cv); gm.gloss = 0.6; gm.update(); globe = b(G, 'sphere', gm, 0, 2.15, 0, 1.9, 1.9, 1.9); globe.setLocalEulerAngles(0, 0, 20);
    var sc = document.createElement('canvas'); sc.width = 512; sc.height = 128; g = sc.getContext('2d'); g.fillStyle = '#2a190e'; g.fillRect(0, 0, 512, 128); g.strokeStyle = '#c08a3c'; g.lineWidth = 6; g.strokeRect(6, 6, 500, 116); g.fillStyle = '#f6e6c8'; g.textAlign = 'center'; g.font = '800 44px Georgia,serif'; g.fillText('Studio World Tour', 256, 62); g.font = '600 27px Georgia,serif'; g.fillText('50 studios to walk through', 256, 101);
    var sm = new pc.StandardMaterial(); sm.diffuse = new pc.Color(0, 0, 0); sm.emissive = new pc.Color(1, 1, 1); sm.emissiveMap = tx(sc); sm.update();
    [-1.75, 1.75].forEach(function (x) { b(G, 'cylinder', brass, x, 1.95, 0.5, 0.09, 3.9, 0.09); }); b(G, 'box', wood, 0, 3.85, 0.5, 3.8, 1.05, 0.1);
    var e = new pc.Entity(); e.addComponent('render', { type: 'plane', material: sm, castShadows: false }); e.setLocalPosition(0, 3.85, 0.44); e.setLocalEulerAngles(-90, 0, 180); e.setLocalScale(3.6, 1, 0.9); G.addChild(e);
    b(world, 'torus', m('#e8b45a', 0.4, 1), KX, 0.06, KZ, 2.6, 0.2, 2.6);
  }
  app.on('update', function (dt) {
    if (!ready) {
      v = window.__v; world = app.root.findByName('VilleWorld'); cam = app.root.findByName('VilleCam'); if (!v || !world || !cam || !cam.camera) return;
      world.children.forEach(function (c) { var p = c.getLocalPosition(); if (!c.render && !c.light && !c.camera && c.children.length === 2 && Math.abs(p.x - v.P.x) < 0.2 && Math.abs(p.z - v.P.z) < 0.2) meE = c; });
      try { setup(); } catch (e) { window.__err && window.__err.push('tour: ' + e.message); } ready = true;
    }
    var P = v.P, Z = v.Z, near = !inside && !P.room && Math.hypot(P.x - KX, P.z - KZ) < 2.4; tm += dt; if (globe) globe.rotateLocal(0, dt * 14, 0);
    if (inside && P.room !== ROOM) tidy();
    if (inside && rm) {
      if (rm.solid(P.x - RX, P.z - RZ)) { if (!rm.solid(P.x - RX, lz - RZ)) P.z = lz; else if (!rm.solid(lx - RX, P.z - RZ)) P.x = lx; else { P.x = lx; P.z = lz; } P.goal = null; }
      if (lit && app.scene.exposure !== lit * 1.7) { app.scene.exposure = lit * 1.7; app.scene.ambientLight = new pc.Color(0, 0, 0); rc.camera.toneMapping = pc.TONEMAP_HEJL; } lx = P.x; lz = P.z; if (meE) meE.enabled = false; rm.update(dt);
      rc.camera.fov = innerWidth < innerHeight ? 80 : 66; var p = Math.max(-0.8, Math.min(1, (Z.pitch - 0.27) * 1.5)), cx = Math.sin(Z.yaw) * Math.cos(p), cz = Math.cos(Z.yaw) * Math.cos(p);
      cam.setLocalPosition(P.x, 1.6, P.z); cam.lookAt(P.x - cx, 1.6 - Math.sin(p), P.z - cz); rc.setPosition(cam.getPosition()); rc.setRotation(cam.getRotation());
    }
    if (!near && !inside && pan.style.display === 'flex') shut();
    var a = near ? 'block' : 'none', o = inside ? 'block' : 'none'; if (btn.style.display !== a) btn.style.display = a; if (out.style.display !== o) { out.style.display = o; nxt.style.display = o; }
  });
  window.__vtour = { open: open, visit: function (i) { return get().then(function () { visit(i); }); }, leave: leave };
})();
