// The Ville: real-look test room. A doorway on Broadway near the start leads into one
// realistic scanned-style room (a Gaussian splat) so the look and the phone speed can be judged.
// The room is a public sample scene (MIT licensed demo, github.com/bmild/spark-physics), not Ville art.
(function () {
  if (window.__vsp) return; window.__vsp = 1;
  // Private preview only: nothing is added to the game unless the link ends in ?look=1
  if (!/[?&]look=1(&|$)/.test(location.search)) return;
  var app = pc.app || pc.AppBase.getApplication(), v, world, cam, meE, ready = false;
  var BASE = (window.__VL || 'https://raw.githubusercontent.com/cscbuilders/client-sites/ville/ville/live/') + 'models/';
  var PX = 7, PZ = 30, RX = 1600, RZ = 2400, EYE = 1.6;
  // walkable floor of the room: 0.25 m cells, rows start at z0 + 20 cells, each row is [from,to, from,to...] in cells from x0
  var GX = -8, GZ = -9.5, GC = 0.25, GR = 20, GW = [[36,37],[35,38],[35,40],[34,41],[30,32,33,42],[30,41],[30,41],[29,42,44,45],[27,45],[26,44],[27,43],[28,43],[27,42],[27,40],[26,39],[25,38],[24,38],[23,37],[22,36],[21,36],[19,35],[18,34],[17,33],[16,32],[14,32],[13,32],[12,32],[11,31],[12,30],[13,29],[14,28],[14,16,19,28],[20,28],[21,28],[21,23,24,27],[25,28],[26,28],[27,28],[27,28],[27,28],[27,28]];
  var ROOM = { x: RX - 1, z: RZ + 0.5, w: 16, d: 16, n: 'Real look test' };
  var LV = { lo: ['Light', '10 MB'], hi: ['Standard', '24 MB'], full: ['High', '44 MB'] }, NX = { lo: 'hi', hi: 'full', full: 'lo' };
  var st = 0, lvl = 'hi', want = false, inside = false, keep = null, ent = null, asset = null, lx = 0, lz = 0, fT = 0, fN = 0, tm = 0, ring, glow, rc = null;
  function walk(x, z) {
    var r = Math.floor((z - RZ - GZ) / GC) - GR, c = Math.floor((x - RX - GX) / GC), w = GW[r]; if (!w) return false;
    for (var i = 0; i < w.length; i += 2) if (c >= w[i] && c < w[i + 1]) return true; return false;
  }
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:9;user-select:none;-webkit-user-select:none;touch-action:none'; document.body.appendChild(ui);
  function el(css, html, fn) { var d = document.createElement('div'); d.style.cssText = css; d.innerHTML = html || ''; if (fn) d.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); fn(e); }); ui.appendChild(d); return d; }
  var BT = 'position:absolute;pointer-events:auto;right:10px;border-radius:12px;padding:9px 13px;font-weight:800;font-size:16px;display:none;';
  var btn = el(BT + 'bottom:364px;background:#39c6ff;color:#111', '', function () { if (inside) leave(); else go(); });
  var det = el(BT + 'bottom:418px;background:#0f1320;color:#fff;border:1px solid #39c6ff;font-size:14px', '', function () { if (st !== 2) return; swap(NX[lvl]); });
  var fps = el('position:absolute;left:50%;top:212px;transform:translateX(-50%);background:rgba(12,15,24,.8);color:#fff;border:1px solid #39c6ff;border-radius:10px;padding:5px 11px;font-weight:700;font-size:13px;display:none;white-space:nowrap');
  var card = el('position:absolute;left:50%;top:42%;transform:translate(-50%,-50%);width:min(80vw,300px);background:#0f1320;color:#fff;border:1px solid #39c6ff;border-radius:16px;padding:16px;display:none;text-align:center;font-weight:700;font-size:15px;line-height:1.4');
  function av(h) { var q = document.querySelectorAll('body>img'); for (var i = 0; i < q.length; i++) if (q[i].style.position === 'fixed') q[i].style.visibility = h ? 'hidden' : ''; }
  function note(s) { card.innerHTML = s; card.style.display = s ? 'block' : 'none'; }
  function drop() { if (ent) { ent.destroy(); ent = null; } if (asset) { try { app.assets.remove(asset); asset.unload(); } catch (e) { } asset = null; } }
  function load(l) {
    st = 1; note('Loading the real-look room&hellip;<div style="font-weight:500;font-size:12px;opacity:.75;margin-top:6px">' + LV[l][0] + ' detail, about ' + LV[l][1] + '. Wi-Fi is best.</div>');
    var a = new pc.Asset('vsp_' + l, 'gsplat', { url: BASE + 'room-' + l + '.compressed.ply' });
    a.on('load', function () {
      if (a !== asset) return;
      try {
        ent = new pc.Entity('VilleSplat'); ent.addComponent('gsplat', { asset: a }); ent.setLocalPosition(RX, 3.24, RZ); app.root.addChild(ent); ent.enabled = inside;
        st = 2; lvl = l; note(''); if (want && !inside) { want = false; enter(); }
      } catch (e) { fail(); }
    });
    a.on('error', fail); asset = a; app.assets.add(a); app.assets.load(a);
  }
  function fail() { drop(); st = 0; want = false; note('The room did not load. Check the connection and try again.'); setTimeout(function () { if (st === 0) note(''); }, 3500); if (inside) leave(); }
  function swap(l) { drop(); load(l); }
  function go() { if (st === 2) enter(); else { want = true; if (st === 0) load(lvl); } }
  function enter() {
    var P = v.P, Z = v.Z, c = cam.camera;
    keep = { x: P.x, z: P.z, far: c.farClip, near: c.nearClip, fov: c.fov,  pitch: Z.pitch, zoom: Z.zoom, me: meE ? meE.enabled : true };
    P.back = { x: P.x, z: P.z }; P.room = ROOM; P.x = RX + 0.125; P.z = RZ + 0.125; P.goal = null; lx = P.x; lz = P.z; Z.pitch = 0.27;
    c.farClip = 70; c.nearClip = 0.05; c.fov = 72; av(true);
    if (!rc) { rc = new pc.Entity('VilleSplatCam'); rc.addComponent('camera', { clearColor: new pc.Color(0, 0, 0), nearClip: 0.05, farClip: 70, fov: 72, layers: [app.scene.layers.getLayerByName('World').id] }); rc.camera.gammaCorrection = pc.GAMMA_SRGB; rc.camera.toneMapping = pc.TONEMAP_LINEAR; app.root.addChild(rc); }
    rc.enabled = true; c.enabled = false; if (ent) ent.enabled = true; inside = true; fT = 0; fN = 0; fps.innerHTML = 'Measuring smoothness&hellip;';
  }
  function tidy() {
    var c = cam.camera; inside = false; c.enabled = true; if (rc) rc.enabled = false; if (keep) { c.farClip = keep.far; c.nearClip = keep.near; c.fov = keep.fov; v.Z.pitch = keep.pitch; if (meE) meE.enabled = keep.me; }
    if (ent) ent.enabled = false; keep = null; av(false);
  }
  function leave() { var P = v.P; if (P.room === ROOM) { P.x = keep ? keep.x : PX; P.z = keep ? keep.z : PZ; P.room = null; P.goal = null; } tidy(); }
  function setup() {
    function m(c, e) { var q = new pc.StandardMaterial(); q.diffuse = new pc.Color().fromString(c); if (e) { q.emissive = new pc.Color().fromString(e); q.emissiveIntensity = 2.5; } q.update(); return q; }
    function b(t, mt, x, y, z, sx, sy, sz) { var e = new pc.Entity(); e.addComponent('render', { type: t, material: mt, castShadows: false }); e.setLocalPosition(x, y, z); e.setLocalScale(sx, sy, sz); G.addChild(e); return e; }
    var G = new pc.Entity('VilleSplatDoor'); world.addChild(G); G.setLocalPosition(PX + 1.6, 0, PZ);
    var fr = m('#1b2233'), ne = m('#39c6ff', '#39c6ff');
    b('box', fr, 0, 1.7, -1.25, 0.35, 3.4, 0.35); b('box', fr, 0, 1.7, 1.25, 0.35, 3.4, 0.35); b('box', fr, 0, 3.55, 0, 0.35, 0.35, 2.85);
    glow = b('box', ne, 0.05, 1.7, 0, 0.06, 3.3, 2.15);
    var cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; var g = cv.getContext('2d'); g.fillStyle = '#0f1320'; g.fillRect(0, 0, 512, 128); g.strokeStyle = '#39c6ff'; g.lineWidth = 6; g.strokeRect(5, 5, 502, 118);
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '900 50px Arial'; g.fillText('REAL LOOK', 256, 62); g.fillStyle = '#39c6ff'; g.font = '800 30px Arial'; g.fillText('TEST ROOM', 256, 104);
    var tx = new pc.Texture(app.graphicsDevice, { width: 512, height: 128, format: pc.PIXELFORMAT_RGBA8, mipmaps: true }); tx.setSource(cv);
    var sm = new pc.StandardMaterial(); sm.diffuse = new pc.Color(0, 0, 0); sm.emissiveMap = tx; sm.emissive = new pc.Color(1, 1, 1); sm.update();
    var s = new pc.Entity(); s.addComponent('render', { type: 'plane', material: sm, castShadows: false }); s.setLocalPosition(-0.2, 4.35, 0); s.setLocalEulerAngles(0, 0, 90); s.rotateLocal(0, -90, 0); s.setLocalScale(3.4, 1, 0.85); G.addChild(s);
    ring = new pc.Entity(); ring.addComponent('render', { type: 'torus', material: ne, castShadows: false }); ring.setLocalPosition(PX, 0.08, PZ); ring.setLocalScale(3.2, 0.25, 3.2); world.addChild(ring);
  }
  app.on('update', function (dt) {
    if (!ready) {
      v = window.__v; world = app.root.findByName('VilleWorld'); cam = app.root.findByName('VilleCam'); if (!v || !world || !cam || !cam.camera) return;
      world.children.forEach(function (c) { var p = c.getLocalPosition(); if (!c.render && !c.light && !c.camera && c.children.length === 2 && Math.abs(p.x - v.P.x) < 0.2 && Math.abs(p.z - v.P.z) < 0.2) meE = c; });
      try { setup(); } catch (e) { window.__err && window.__err.push('splat door: ' + e.message); }
      ready = true;
    }
    var P = v.P, Z = v.Z, lab = '', show = false; tm += dt;
    if (glow) glow.setLocalScale(0.06, 3.3, 2.15 + Math.sin(tm * 3) * 0.05);
    if (inside && P.room !== ROOM) tidy();
    if (inside) {
      if (!walk(P.x, P.z)) { if (walk(P.x, lz)) P.z = lz; else if (walk(lx, P.z)) P.x = lx; else { P.x = lx; P.z = lz; } P.goal = null; }
      lx = P.x; lz = P.z; if (meE) meE.enabled = false;
      var p = Math.max(-0.8, Math.min(1.2, (Z.pitch - 0.27) * 1.5)), cx = Math.sin(Z.yaw) * Math.cos(p), cz = Math.cos(Z.yaw) * Math.cos(p);
      cam.setLocalPosition(P.x, EYE, P.z); cam.lookAt(P.x - cx, EYE - Math.sin(p), P.z - cz); rc.setPosition(cam.getPosition()); rc.setRotation(cam.getRotation());
      fT += dt; fN++; if (fT >= 1) { var f = Math.round(fN / fT); fps.innerHTML = 'Smoothness: <b>' + f + '</b> frames a second &middot; ' + (f >= 45 ? 'smooth' : f >= 28 ? 'okay' : 'choppy'); fT = 0; fN = 0; }
      lab = 'Leave the room'; show = true;
    } else if (!P.room && Math.hypot(P.x - PX, P.z - PZ) < 2.6) lab = st === 1 ? 'Loading&hellip;' : 'Step into the real-look room';
    if (lab !== btn.lab) { btn.lab = lab; btn.style.display = lab ? 'block' : 'none'; btn.innerHTML = lab; }
    var dl = show && st === 2 ? 'Detail: ' + LV[lvl][0] : ''; if (dl !== det.lab) { det.lab = dl; det.style.display = dl ? 'block' : 'none'; det.innerHTML = dl; }
    fps.style.display = show ? 'block' : 'none';
  });
})();
