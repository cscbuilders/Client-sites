(function () {
  // WOLVES DEN STUDIO v2 (private preview, NOT in manifest.json). Control-room benchmark slice built from original, bevelled GLB models
  // (ville/tools/wolves_glb.py -> ville/live/models/wolves/*.glb, listed in models/wolves/manifest.json) + CC0 ambientCG materials.
  // Street front on Main Street (south side, x 62). Main studio room (entrance + control room) far off the map at (2000, 2200);
  // live room / amp room / booth wing (first-pass geometry) at (2000, 2000), reached by the west door.
  if (window.__vwd2) return; window.__vwd2 = 1;
  var app = pc.app || pc.AppBase.getApplication(), v, world, G = null, WG = null, built = false, facade = false, FRONT = null;
  var RAW = 'https://raw.githubusercontent.com/cscbuilders/client-sites/ville/ville/live/';
  var BASE = window.__VL || RAW;
  var TEX = BASE + 'tex/wolves/', MM = BASE + 'models/wolves/';
  var FILL = 0.28;
  var RX = 2000, RZ = 2000, RW = 46, RD = 32, WH = 5.2;                 // wing (first pass)
  var RX2 = 2000, RZ2 = 2200, CW = 10, CD = 10, CH = 3.2;               // main studio room
  var DOOR = { x: 62, z: 4.4 }, LOT = { x: 62, z: -4 };
  var ROOM_OLD = { x: RX, z: RZ, w: RW, d: RD, n: 'Wolves Den Wing' };
  var ROOM_CR = { x: RX2, z: RZ2, w: CW, d: CD, n: 'Wolves Den Studio' };
  // The console opens the real Studio only when the owner approves it and the new app build is on phones. Until then: preview card.
  var CONSOLE_ROUTE = null; // later: '/backstage/demo-studio'
  var CRS = { SOL: [], WALLS: [], lights: [] }, WING = { SOL: [], WALLS: [], lights: [] }, CUR = WING;
  function C(h) { return new pc.Color().fromString(h); }

  // ---------- materials ----------
  var assets = {}, mats = {};
  function texAsset(name) {
    var k = name; if (assets[k]) return assets[k];
    var a = new pc.Asset('wd_' + name, 'texture', { url: TEX + name + '.jpg' }, { srgb: /_c$/.test(name), anisotropy: 4, mipmaps: true }); app.assets.add(a); app.assets.load(a); assets[k] = a; return a;
  }
  function onTex(a, fn) { if (a.resource) fn(a.resource); else a.ready(function (x) { fn(x.resource); }); }
  // pbr('slat', 2, 1.2, '#ffffff', {metal:0,gloss:0.5})
  function pbr(key, tx, ty, tint, o) {
    o = o || {}; var FL = o.fill != null ? o.fill : ((o.metal || 0) > 0.5 ? 0 : FILL); var id = key + '|' + tx + '|' + ty + '|' + tint + '|' + (o.metal || 0) + (o.gloss || '') + (o.fill == null ? '' : o.fill) + (o.bump || ''); if (mats[id]) return mats[id];
    var m = new pc.StandardMaterial(); m.diffuse = C(tint || '#ffffff'); m.useMetalness = true; m.metalness = o.metal || 0; m.gloss = o.gloss == null ? 0.5 : o.gloss;
    if (o.em) { m.emissive = C(o.em); m.emissiveIntensity = o.ei || 1; }
    else if (FL) { var tc = C(tint || '#ffffff'); m.emissive = new pc.Color(tc.r * FL, tc.g * FL, tc.b * FL); }
    if (key) {
      var c = texAsset(key + '_c'), n = texAsset(key + '_n'), r = texAsset(key + '_r');
      onTex(c, function (t) { m.diffuseMap = t; m.diffuseMapTiling.set(tx, ty); if (!o.em && FL) { m.emissiveMap = t; m.emissiveMapTiling.set(tx, ty); } m.update(); });
      onTex(n, function (t) { m.normalMap = t; m.normalMapTiling.set(tx, ty); m.bumpiness = o.bump == null ? 0.8 : o.bump; m.update(); });
      onTex(r, function (t) { m.glossMap = t; m.glossMapChannel = 'r'; m.glossInvert = true; m.glossMapTiling.set(tx, ty); m.gloss = 1; m.update(); });
    }
    m.update(); mats[id] = m; return m;
  }
  var plain = {};
  function flat(c, o) {
    o = o || {}; var k = c + '|' + (o.em || '') + (o.metal || 0) + (o.gloss || '') + (o.op || '') + (o.fill == null ? '' : o.fill) + (o.cull ? 1 : 0); if (plain[k]) return plain[k];
    var m = new pc.StandardMaterial(); m.diffuse = C(c); m.useMetalness = true; m.metalness = o.metal || 0; m.gloss = o.gloss == null ? 0.4 : o.gloss;
    if (o.em) { m.emissive = C(o.em); m.emissiveIntensity = o.ei || 2; }
    else if (!o.op && (o.metal || 0) < 0.5) { var fc = C(c), ff = o.fill != null ? o.fill : FILL; m.emissive = new pc.Color(fc.r * ff, fc.g * ff, fc.b * ff); }
    if (o.op) { m.opacity = o.op; m.blendType = pc.BLEND_NORMAL; m.depthWrite = false; }
    if (o.cull) m.cull = pc.CULLFACE_NONE;
    m.update(); plain[k] = m; return m;
  }
  var BRASS = function () { return flat('#c79a45', { metal: 1, gloss: 0.72 }); };
  var BLACK = function () { return flat('#101114', { metal: 0.4, gloss: 0.55 }); };
  function canvasMat(w, h, fn, ei) {
    var c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'));
    var t = new pc.Texture(app.graphicsDevice, { mipmaps: true }); t.setSource(c); var m = new pc.StandardMaterial(); m.diffuse = C('#000000'); m.emissive = C('#ffffff'); m.emissiveMap = t; m.emissiveIntensity = ei || 1.6; m.update(); return m;
  }

  // ---------- entity helpers ----------
  function B(type, mt, x, y, z, sx, sy, sz, rot, par, shadow) {
    if (par === true) { shadow = true; par = null; }
    var e = new pc.Entity(); e.addComponent('render', { type: type, material: mt, castShadows: !!shadow, receiveShadows: false });
    e.setLocalPosition(x, y, z); e.setLocalScale(sx, sy, sz); if (rot) e.setLocalEulerAngles(rot[0], rot[1], rot[2]); (par || G).addChild(e); return e;
  }
  // solid footprint in room-local coordinates (centre x,z and size), padded for the avatar
  function sol(x, z, w, d) { CUR.SOL.push([x - w / 2 - 0.35, x + w / 2 + 0.35, z - d / 2 - 0.35, z + d / 2 + 0.35]); }
  // wall along x (horizontal at z) or along z; visible slab plus solid; partition walls can be cut away from the camera side
  function wallX(z, x0, x1, mt, cut) { var w = x1 - x0, e = B('box', mt, (x0 + x1) / 2, WH / 2, z, w, WH, 0.3); sol((x0 + x1) / 2, z, w, 0.3); if (cut) CUR.WALLS.push({ e: e, ax: 'z', at: z, a: x0, b: x1 }); return e; }
  function wallZ(x, z0, z1, mt, cut) { var d = z1 - z0, e = B('box', mt, x, WH / 2, (z0 + z1) / 2, 0.3, WH, d); sol(x, (z0 + z1) / 2, 0.3, d); if (cut) CUR.WALLS.push({ e: e, ax: 'x', at: x, a: z0, b: z1 }); return e; }
  function light(x, y, z, col, inten, range) {
    var e = new pc.Entity(); e.addComponent('light', { type: 'omni', color: C(col), intensity: inten, range: range, castShadows: false });
    e.setLocalPosition(x, y, z); G.addChild(e); CUR.lights.push(e); return e;
  }
  function spot(x, z, col) { B('cylinder', flat('#000000', { em: col || '#ffb55a', ei: 3 }), x, WH - 0.08, z, 0.5, 0.05, 0.5); B('cylinder', BLACK(), x, WH - 0.2, z, 0.62, 0.22, 0.62); }

  // ---------- STREET FRONT ----------
  function buildFacade() {
    if (facade) return; facade = true;
    var F = FRONT = new pc.Entity('WolvesDenFront'); world.addChild(F); F.setLocalPosition(LOT.x, 0, LOT.z);
    if (window.__vsrBuild) { window.__vsrBuild(world, F, { pbr: pbr, flat: flat, canvasMat: canvasMat, BRASS: BRASS }); return; }
    var brick = pbr('brick', 5, 1.9, '#b9a398', { gloss: 0.25 }), brickSide = pbr('brick', 3, 1.9, '#a89488', { gloss: 0.25 });
    function f(type, mt, x, y, z, sx, sy, sz, rot, sh) { var e = B(type, mt, x, y, z, sx, sy, sz, rot, F, sh); return e; }
    // main block, 16 wide, 12 deep, 11 tall, front toward +z
    f('box', brickSide, 0, 5.5, 0, 16, 11, 12, null, true);
    // front wall facing the street: brick piers either side of a recessed entrance
    f('box', brick, -5.6, 3.4, 6.04, 4.8, 6.8, 0.12);
    f('box', brick, 5.6, 3.4, 6.04, 4.8, 6.8, 0.12);
    f('box', brick, 0, 7.2, 6.04, 6.4, 7.2, 0.12);           // above the door
    // recessed entrance: dark acoustic door in a deep walnut frame
    var walnut = pbr('slat', 1.2, 1.2, '#d9cfc0', { gloss: 0.45 });
    f('box', flat('#0c0d10', { gloss: 0.6, metal: 0.3 }), 0, 1.5, 5.2, 2.4, 3, 0.15);
    f('box', walnut, -1.4, 1.6, 5.6, 0.4, 3.2, 0.9); f('box', walnut, 1.4, 1.6, 5.6, 0.4, 3.2, 0.9); f('box', walnut, 0, 3.25, 5.6, 3.2, 0.4, 0.9);
    f('box', BRASS(), 0.7, 1.4, 5.15, 0.08, 0.9, 0.08);      // pull handle
    f('box', BRASS(), 0, 3.5, 6.1, 3.4, 0.07, 0.3);
    // warm spill from three tall glass windows
    [-5.6, 5.6].forEach(function (x) {
      f('box', flat('#000000', { em: '#ffb766', ei: 1.5 }), x, 2.6, 6.12, 3.2, 3.4, 0.05);
      f('box', flat('#7a5a38', { op: 0.25, gloss: 0.95 }), x, 2.6, 6.16, 3.3, 3.5, 0.04);
      f('box', BRASS(), x, 0.8, 6.12, 3.4, 0.14, 0.14); f('box', BRASS(), x, 4.4, 6.12, 3.4, 0.14, 0.14);
      f('box', BRASS(), x - 1.65, 2.6, 6.12, 0.1, 3.6, 0.14); f('box', BRASS(), x + 1.65, 2.6, 6.12, 0.1, 3.6, 0.14); f('box', BRASS(), x, 2.6, 6.12, 0.06, 3.6, 0.1);
    });
    // glowing floor of light on the sidewalk
    f('box', flat('#000000', { em: '#ffb766', ei: 0.7, op: 0.35 }), 0, 0.2, 7.4, 14, 0.02, 2.4);
    // signage: original wordmark on a dark plate with brass frame
    var sign = canvasMat(1024, 256, function (g) {
      g.fillStyle = '#0d0d10'; g.fillRect(0, 0, 1024, 256);
      g.strokeStyle = '#c79a45'; g.lineWidth = 8; g.strokeRect(14, 14, 996, 228); g.lineWidth = 2; g.strokeRect(30, 30, 964, 196);
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f0d9a2'; g.font = '700 92px Georgia, "Times New Roman", serif'; g.fillText('WOLVES DEN', 512, 108);
      g.fillStyle = '#c79a45'; g.font = '600 46px Georgia, serif'; g.fillText('S T U D I O', 512, 188);
    }, 1.2);
    f('box', sign, 0, 8.4, 6.18, 8, 2, 0.1);
    f('box', BRASS(), 0, 8.4, 6.12, 8.3, 2.3, 0.06);
    // lamps over the sign and door
    [-3.4, 3.4].forEach(function (x) { f('cylinder', BRASS(), x, 9.7, 6.5, 0.1, 0.5, 0.1, [90, 0, 0]); f('sphere', flat('#000000', { em: '#ffcf7a', ei: 3 }), x, 9.55, 6.8, 0.4, 0.3, 0.4); });
    // stone cornice and parapet
    f('box', flat('#cfc6b8', { gloss: 0.2 }), 0, 11.1, 0.3, 16.8, 0.5, 12.8, null, true);
    f('box', flat('#2a2c32'), 0, 11.6, 0, 15, 0.6, 11);
    // string lights across the street front
    for (var i = 0; i < 9; i++) f('sphere', flat('#000000', { em: '#ffd699', ei: 3 }), -7 + i * 1.75, 5.2 - Math.sin(i / 8 * Math.PI) * -0.3, 8.6, 0.14, 0.14, 0.14);
    // planters and a bench by the door (real scale)
    [-2.6, 2.6].forEach(function (x) { f('box', pbr('slat', 1, 1, '#8d7258'), x, 0.45, 6.9, 0.9, 0.9, 0.7); f('sphere', flat('#2f5a34', { gloss: 0.1 }), x, 1.3, 6.9, 0.9, 1.0, 0.7); });
    // rail over the street: a quiet transit viaduct behind the roof, to place the building in Nashville 3050
    f('box', flat('#2b2e35', { metal: 0.6, gloss: 0.6 }), 0, 16.5, -12, 60, 0.7, 1.6); for (var p = -24; p <= 24; p += 12) f('cylinder', flat('#2b2e35', { metal: 0.6, gloss: 0.6 }), p, 8.2, -12, 0.9, 16.4, 0.9);
    // building footprint is solid on the street
  }

  // ---------- INTERIOR ----------
  function lobbyBuild() {
    var slat = pbr('slat', 5, 1.1, '#d6cdbf', { gloss: 0.45 }), fab = pbr('fabric', 5, 1.1, '#74747c', { gloss: 0.1, bump: 1.2 });
    // lobby z 3..15, x -23..-0.5
    // reception desk, leather couch, framed blanks, records shelf
    B('box', pbr('slat', 2, 1, '#9a8570', { gloss: 0.5 }), -15, 0.55, 7, 6, 1.1, 1.3); sol(-15, 7, 6, 1.3);
    B('box', flat('#101114', { gloss: 0.8, metal: 0.2 }), -15, 1.13, 7, 6.1, 0.06, 1.4);
    B('box', canvasMat(256, 64, function (g) { g.fillStyle = '#0d0d10'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#e9d29a'; g.font = '600 30px Georgia,serif'; g.textAlign = 'center'; g.fillText('SESSIONS', 128, 42); }, 1.3), -15, 0.6, 7.68, 2.4, 0.5, 0.04);
    var lea = pbr('leather', 1.5, 1, '#5a3a26', { gloss: 0.5 });
    B('box', lea, -6.5, 0.4, 12, 4.4, 0.8, 1.5); B('box', lea, -6.5, 1.0, 12.6, 4.4, 1.0, 0.4); B('box', lea, -8.5, 0.7, 12, 0.4, 0.6, 1.5); B('box', lea, -4.5, 0.7, 12, 0.4, 0.6, 1.5); sol(-6.5, 12, 4.8, 1.9);
    B('box', pbr('rug', 2, 2, '#7a3a2a', { gloss: 0.1 }), -6.5, 0.04, 9.6, 6, 0.05, 4);
    B('cylinder', BRASS(), -6.5, 0.28, 9.8, 1.2, 0.05, 1.2); B('cylinder', BLACK(), -6.5, 0.14, 9.8, 0.2, 0.28, 0.2);
    for (var i = 0; i < 4; i++) B('box', flat('#e8e2d4', { gloss: 0.3 }), -20 + i * 1.8, 2.5, 3.3, 1.2, 1.6, 0.06), B('box', BRASS(), -20 + i * 1.8, 2.5, 3.28, 1.32, 1.72, 0.04);
    // exit mat and sign
    B('box', flat('#101114', { gloss: 0.3 }), -11, 0.03, 13.6, 3.4, 0.04, 1.6);
    B('box', canvasMat(256, 64, function (g) { g.fillStyle = '#0d0d10'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#9be3a4'; g.font = '700 34px Arial'; g.textAlign = 'center'; g.fillText('EXIT', 128, 44); }, 1.6), -11, 3.6, 14.7, 1.8, 0.45, 0.04);
    spot(-17, 8); spot(-9, 8); spot(-13, 12);
  }

  function controlBuild() {
    // control room x -23..-5, z -15..3 ; console faces east (+x) looking through glass into the live room
    var slat = pbr('slat', 6, 1.2, '#d6cdbf', { gloss: 0.45 }), fab = pbr('fabric', 4, 1.1, '#72727c', { gloss: 0.1, bump: 1.2 });
    var walnutDesk = pbr('slat', 2, 1, '#b09880', { gloss: 0.55 });
    // glass wall to the live room (thick, brass frame, door-less)
    B('box', flat('#9fc4c9', { op: 0.18, gloss: 0.98 }), -5, 2.0, -6, 0.25, 3.6, 12);
    for (var gz = -12; gz <= 0; gz += 3) B('box', BRASS(), -5, 2.0, gz, 0.12, 3.8, 0.1);
    B('box', BRASS(), -5, 3.85, -6, 0.14, 0.1, 12.2); B('box', BRASS(), -5, 0.18, -6, 0.14, 0.1, 12.2);
    // solid wall under/above glass for collisions: invisible solid
    sol(-5, -6, 0.3, 12);
    // slatted walnut and charcoal panels on west and north walls
    for (var i = 0; i < 11; i++) B('box', i % 2 ? slat : fab, -22.8 + 0.02, 2.6, -14 + i * 1.65, 0.08, 5.0, 1.62);
    for (var k = 0; k < 11; k++) B('box', k % 2 ? slat : fab, -22 + k * 1.7, 2.6, -14.8, 1.68, 5.0, 0.08);
    // THE CONSOLE: 24 channels, bridge, meters. Desk body
    var cx = -12.5, cz = -6;
    B('box', walnutDesk, cx, 0.5, cz, 3.0, 1.0, 14, null, true); sol(cx, cz, 3.0, 14);
    B('box', BLACK(), cx - 0.1, 1.02, cz, 2.5, 0.08, 13.6);
    for (var ch = 0; ch < 24; ch++) {
      var z = cz - 6.6 + ch * 0.575, hue = ['#c0392b', '#d98e2b', '#e8d34a', '#4aa86a', '#3a7bd5', '#8a5bd5'][Math.floor(ch / 4) % 6];
      B('box', flat('#1b1c21', { metal: 0.5, gloss: 0.5 }), cx - 0.05, 1.075, z, 2.4, 0.07, 0.5, [0, 0, -6]);
      B('box', flat('#e8e2d4', { gloss: 0.3 }), cx + 0.15, 1.13, z, 0.9, 0.02, 0.07);                    // fader slot
      B('box', flat('#dcd6c8', { gloss: 0.4 }), cx + 0.15 - ((ch * 7) % 5) * 0.12, 1.16, z, 0.16, 0.06, 0.2); // fader cap
      B('cylinder', flat(hue, { gloss: 0.5 }), cx - 0.6, 1.14, z, 0.14, 0.07, 0.14);                      // knobs
      B('cylinder', flat('#cfc7b4', { metal: 0.8, gloss: 0.6 }), cx - 0.95, 1.14, z, 0.12, 0.06, 0.12);
      B('cylinder', flat(hue, { gloss: 0.5 }), cx - 0.95 + 0.4, 1.14, z + 0.0, 0.1, 0.06, 0.1);
    }
    // meter bridge with amber lit meters
    B('box', walnutDesk, cx - 1.35, 1.35, cz, 0.5, 0.7, 13.8, [0, 0, 18]);
    for (var mm = 0; mm < 12; mm++) B('box', flat('#000000', { em: '#ffb347', ei: 2.2 }), cx - 1.2, 1.62, cz - 6.3 + mm * 1.15, 0.05, 0.22, 0.7, [0, 0, 18]);
    // near-field monitors on the bridge and big soffit monitors flanking the glass
    [-3.6, 3.6].forEach(function (o) { B('box', BLACK(), cx - 1.45, 1.75, cz + o, 0.5, 0.7, 0.5); B('cylinder', flat('#2a2b30', { gloss: 0.7 }), cx - 1.2, 1.85, cz + o, 0.3, 0.05, 0.3, [0, 0, 90]); B('cylinder', flat('#2a2b30', { gloss: 0.7 }), cx - 1.2, 1.6, cz + o, 0.2, 0.05, 0.2, [0, 0, 90]); });
    [-12, -0.5].forEach(function (zz) { var mx = -21.2; B('box', BLACK(), mx, 2.2, zz, 0.8, 1.6, 1.1); B('cylinder', flat('#303137', { gloss: 0.7 }), mx + 0.42, 2.0, zz, 0.7, 0.06, 0.7, [0, 0, 90]); B('cylinder', BRASS(), mx + 0.42, 2.65, zz, 0.18, 0.06, 0.18, [0, 0, 90]); sol(mx, zz, 0.8, 1.1); });
    // outboard rack on the north wall: dark faces, knobs, amber VU
    for (var r = 0; r < 8; r++) {
      var ry = 0.5 + r * 0.52, rx = -18.5;
      B('box', pbr('metal', 1, 1, '#2b2c32', { metal: 0.8, gloss: 0.5 }), rx, ry, -14.2, 1.9, 0.46, 0.7);
      for (var q = 0; q < 5; q++) B('cylinder', flat('#cfc7b4', { metal: 0.8, gloss: 0.6 }), rx - 0.7 + q * 0.34, ry, -13.82, 0.12, 0.05, 0.12, [90, 0, 0]);
      if (r % 2 === 0) B('box', flat('#000000', { em: '#ffb347', ei: 2 }), rx + 0.6, ry, -13.84, 0.5, 0.22, 0.02);
    }
    B('box', BLACK(), -18.5, 2.35, -14.2, 2.0, 4.8, 0.72); sol(-18.5, -14.2, 2.0, 0.8); // case behind faces
    // rack shells (left stack)
    B('box', BLACK(), -21.2, 1.9, -6, 0.8, 3.8, 2.2); sol(-21.2, -6, 0.8, 2.2);
    for (var u = 0; u < 7; u++) B('box', flat('#000000', { em: u % 2 ? '#ffb347' : '#6ad0ff', ei: 1.4 }), -20.76, 0.5 + u * 0.5, -6, 0.04, 0.2, 1.8);
    // leather chair at the console
    var lea = pbr('leather', 1, 1, '#3b2418', { gloss: 0.55 });
    B('cylinder', lea, -9.6, 0.7, cz + 0.2, 0.9, 0.18, 0.9); B('box', lea, -9.2, 1.3, cz + 0.2, 0.18, 1.0, 0.85, [0, 0, -8]); B('cylinder', BLACK(), -9.6, 0.35, cz + 0.2, 0.1, 0.7, 0.1); B('cylinder', BLACK(), -9.6, 0.05, cz + 0.2, 0.9, 0.06, 0.9); sol(-9.6, cz + 0.2, 1.0, 1.0);
    // desk lamp, mug, notebook, rug
    B('cylinder', BRASS(), -11.2, 1.3, -11.8, 0.06, 0.5, 0.06); B('sphere', flat('#000000', { em: '#ffcf7a', ei: 3 }), -11.2, 1.65, -11.8, 0.28, 0.2, 0.28);
    B('cylinder', flat('#b79a5a', { metal: 0.8, gloss: 0.7 }), -12.9, 1.12, -2.2, 0.12, 0.1, 0.12);
    B('box', pbr('rug', 3, 3, '#5a3320', { gloss: 0.1 }), -10.5, 0.04, cz, 5, 0.05, 11);
    B('cylinder', flat('#8a5a3a', { gloss: 0.3 }), -21.5, 0.35, 1.3, 0.7, 0.7, 0.7); B('sphere', flat('#2f5a34', { gloss: 0.1 }), -21.5, 1.2, 1.3, 1.1, 1.4, 1.1); sol(-21.5, 1.3, 0.8, 0.8);
    spot(-12.5, -6); spot(-12.5, -11); spot(-12.5, -1); spot(-18, -6);
    light(-12.5, 3.8, -6, '#ffd9ae', 1.3, 13);
  }

  function liveBuild() {
    // live room x -4.5..23, z -16..3
    var slat = pbr('slat', 8, 1.2, '#d6cdbf', { gloss: 0.45 }), fab = pbr('fabric', 5, 1.1, '#72727c', { gloss: 0.1, bump: 1.2 });
    for (var i = 0; i < 16; i++) B('box', i % 2 ? slat : fab, -4 + i * 1.7, 2.6, -15.5, 1.68, 5.0, 0.08);
    for (var k = 0; k < 10; k++) B('box', k % 2 ? slat : fab, 22.6, 2.6, -14.6 + k * 1.75, 0.08, 5.0, 1.72);
    // grand piano
    var piano = flat('#0b0b0d', { gloss: 0.95, metal: 0.1 }), px = 15.5, pz = -9.6;
    B('box', piano, px, 1.0, pz, 2.9, 0.3, 3.6, null, true); B('box', piano, px + 0.6, 1.0, pz - 0.5, 1.5, 0.3, 3.4);
    B('cylinder', piano, px - 0.1, 1.0, pz - 0.9, 3.2, 0.3, 2.9); B('box', piano, px, 1.12, pz + 1.9, 2.6, 0.14, 0.9);
    B('box', piano, px, 2.1, pz - 0.7, 2.7, 0.07, 3.3, [0, 0, 0 + 40], null, true);                 // raised lid
    for (var ln = 0; ln < 3; ln++) { var lx = [px - 0.9, px + 1.1, px - 0.1][ln], lzz = [pz + 1.6, pz + 1.6, pz - 1.8][ln]; B('cylinder', piano, lx, 0.5, lzz, 0.14, 1.0, 0.14); }
    B('box', flat('#f3efe6', { gloss: 0.5 }), px, 1.22, pz + 2.1, 2.2, 0.05, 0.5);
    for (var kk = 0; kk < 17; kk++) B('box', flat('#0b0b0d', { gloss: 0.5 }), px - 1 + kk * 0.125, 1.26, pz + 2.2, 0.07, 0.05, 0.3);
    B('box', pbr('leather', 1, 1, '#2a1a12', { gloss: 0.5 }), px, 0.62, pz + 3.1, 1.5, 0.12, 0.7); B('cylinder', BLACK(), px - 0.55, 0.3, pz + 3.1, 0.08, 0.6, 0.08); B('cylinder', BLACK(), px + 0.55, 0.3, pz + 3.1, 0.08, 0.6, 0.08);
    sol(px, pz + 0.4, 3.2, 5.2);
    // drum kit on a rug
    var dx = 4, dz = -7.5, shell = flat('#2a2c33', { gloss: 0.9, metal: 0.2 }), chrome = flat('#cfd3d8', { metal: 1, gloss: 0.85 }), cym = flat('#c8a24a', { metal: 1, gloss: 0.8 });
    B('box', pbr('rug', 3, 3, '#7a3a2a', { gloss: 0.1 }), dx + 1, 0.04, dz, 8, 0.05, 7);
    B('cylinder', shell, dx, 0.55, dz - 0.2, 1.1, 1.0, 1.1, [90, 0, 0]); B('cylinder', chrome, dx, 0.55, dz + 0.32, 1.12, 0.04, 1.12, [90, 0, 0]);
    [[-0.7, 1.35, 0.35], [0.7, 1.35, 0.35]].forEach(function (t) { B('cylinder', shell, dx + t[0], t[1], dz + 0.0, 0.62, 0.4, 0.62); B('cylinder', chrome, dx + t[0], t[1] + 0.21, dz, 0.64, 0.02, 0.64); B('cylinder', chrome, dx + t[0] * 0.8, 1.0, dz - 0.3, 0.04, 0.6, 0.04); });
    B('cylinder', shell, dx + 1.7, 0.7, dz + 0.7, 0.8, 0.5, 0.8); B('cylinder', chrome, dx + 1.7, 0.96, dz + 0.7, 0.82, 0.02, 0.82);
    B('cylinder', shell, dx - 1.3, 0.85, dz + 1.0, 0.7, 0.2, 0.7, [0, 0, 4]); B('cylinder', chrome, dx - 1.3, 0.4, dz + 1.0, 0.04, 0.8, 0.04);
    B('cylinder', cym, dx - 1.9, 1.6, dz + 0.2, 0.7, 0.025, 0.7, [0, 0, 8]); B('cylinder', chrome, dx - 1.9, 0.8, dz + 0.2, 0.04, 1.6, 0.04);
    B('cylinder', cym, dx + 1.1, 2.1, dz - 0.9, 0.9, 0.025, 0.9, [0, 0, -8]); B('cylinder', chrome, dx + 1.1, 1.05, dz - 0.9, 0.04, 2.1, 0.04);
    B('cylinder', cym, dx - 0.9, 1.1, dz + 1.7, 0.5, 0.025, 0.5); B('cylinder', chrome, dx - 0.9, 0.55, dz + 1.7, 0.04, 1.1, 0.04);
    B('cylinder', pbr('leather', 1, 1, '#2a1a12', { gloss: 0.5 }), dx, 0.5, dz + 1.7, 0.6, 0.12, 0.6); B('cylinder', BLACK(), dx, 0.25, dz + 1.7, 0.08, 0.5, 0.08);
    sol(dx, dz, 5.2, 4.4);
    // mic stands with boom, gobos (acoustic panels) in brass frames
    function micstand(x, z, h) { B('cylinder', BLACK(), x, 0.04, z, 0.5, 0.05, 0.5); B('cylinder', BLACK(), x, h / 2, z, 0.04, h, 0.04); B('cylinder', BLACK(), x + 0.35, h + 0.05, z, 0.62, 0.03, 0.03, [0, 0, 80]); B('cylinder', flat('#cfd3d8', { metal: 1, gloss: 0.8 }), x + 0.66, h - 0.03, z, 0.13, 0.28, 0.13); }
    micstand(dx - 3, dz + 1, 1.7); micstand(dx + 3.2, dz + 1.2, 1.4); micstand(9, -4, 1.6); micstand(10.2, -5.2, 1.6); micstand(px - 2.8, pz + 0.2, 1.5);
    [[7.5, -11.5, 20], [10.5, -11.8, -15], [2.5, -13, 0], [-1.5, -2.5, 90], [8, 0.5, 8]].forEach(function (g) {
      var e = new pc.Entity(); e.setLocalPosition(g[0], 0, g[1]); e.setLocalEulerAngles(0, g[2], 0); G.addChild(e);
      B('box', flat('#2b2c30', { gloss: 0.1 }), 0, 1.5, 0, 2.1, 2.7, 0.14, null, e); B('box', BRASS(), 0, 1.5, 0.08, 2.2, 2.8, 0.03, null, e); B('box', fab, 0, 1.5, 0.1, 1.95, 2.55, 0.03, null, e);
      B('box', BLACK(), -0.8, 0.12, 0, 0.1, 0.24, 0.8, null, e); B('box', BLACK(), 0.8, 0.12, 0, 0.1, 0.24, 0.8, null, e); sol(g[0], g[1], Math.abs(Math.cos(g[2] * Math.PI / 180)) * 2.1 + 0.4, Math.abs(Math.sin(g[2] * Math.PI / 180)) * 2.1 + 0.5);
    });
    // guitars on a stand rack (acoustic and two electrics)
    B('box', BLACK(), 20.8, 0.3, -2.6, 2.6, 0.12, 0.9); B('box', BLACK(), 20.8, 0.6, -2.95, 2.6, 0.06, 0.1);
    [[0, '#b7773a', 0.62], [0.9, '#e8e1d0', 0.5], [1.8, '#8a2d22', 0.5]].forEach(function (gtr, i) {
      var gx = 19.7 + gtr[0], gb = flat(gtr[1], { gloss: 0.85, metal: 0.05 });
      B('box', gb, gx, 1.0, -2.75, gtr[2] * (i ? 0.7 : 1), 0.8, 0.14, [0, 0, 0]); B('cylinder', gb, gx, 1.5, -2.75, 0.3, 0.14, 0.3, [90, 0, 0]);
      B('box', flat('#3a2418', { gloss: 0.5 }), gx, 1.95, -2.78, 0.09, 1.15, 0.05); B('box', BLACK(), gx, 2.6, -2.78, 0.14, 0.22, 0.05);
    });
    sol(20.8, -2.6, 2.8, 1.2);
    // flight case and speaker on stand, plant
    B('box', flat('#1b1c20', { metal: 0.5, gloss: 0.4 }), 22, 0.45, -8, 1.2, 0.9, 2.2); sol(22, -8, 1.2, 2.2); B('box', BRASS(), 22, 0.92, -8, 1.24, 0.04, 2.24);
    B('cylinder', flat('#8a5a3a', { gloss: 0.3 }), 21.8, 0.4, 1.4, 0.9, 0.8, 0.9); B('sphere', flat('#2f5a34', { gloss: 0.1 }), 21.8, 1.4, 1.4, 1.2, 1.6, 1.2); sol(21.8, 1.4, 1, 1);
    // ceiling spots
    [[2, -3], [9, -3], [16, -3], [3, -10], [11, -9], [18, -10]].forEach(function (s) { spot(s[0], s[1]); });
    light(9, 4.0, -8, '#ffd9ae', 1.4, 16); light(18, 4.0, -4, '#ffd0a0', 1.1, 13);
  }

  function ampBuild() {
    // amp room x 0..10.5, z 3..15 (entered from live room door at x 5)
    var fab = pbr('fabric', 4, 1.1, '#6f6f77', { gloss: 0.1, bump: 1.2 }), slat = pbr('slat', 3, 1.2, '#d6cdbf', { gloss: 0.45 });
    B('box', flat('#17181c', { gloss: 0.2 }), 5.2, 0.03, 9.4, 8, 0.05, 5.5); // rubber mat
    [[1.6, 'cab', '#2a2a2e', 1], [4.2, 'cab', '#8a6a3c', 0.9], [6.8, 'cab', '#3d2f26', 1.1], [9, 'cab', '#a9895a', 0.8]].forEach(function (a, i) {
      var ax = a[0], h = a[3], ch = 1.15 * h, cw = 1.5;
      B('box', flat('#15161a', { gloss: 0.3 }), ax, ch / 2, 12.9, cw, ch, 0.75, null, true);
      B('box', i === 1 || i === 3 ? pbr('fabric', 1.5, 1.5, a[2], { gloss: 0.05, bump: 1.4 }) : flat(a[2], { gloss: 0.15 }), ax, ch / 2, 12.52, cw - 0.2, ch - 0.2, 0.04);
      if (i % 2 === 0) { B('cylinder', flat('#1c1d22', { gloss: 0.5 }), ax - 0.3, ch * 0.6, 12.48, 0.5, 0.03, 0.5, [90, 0, 0]); B('cylinder', flat('#1c1d22', { gloss: 0.5 }), ax + 0.3, ch * 0.3, 12.48, 0.5, 0.03, 0.5, [90, 0, 0]); }
      B('box', flat('#101114', { gloss: 0.5, metal: 0.4 }), ax, ch + 0.2, 12.9, 1.3, 0.38, 0.5);
      B('box', BRASS(), ax, ch + 0.2, 12.64, 1.2, 0.18, 0.02); for (var kn = 0; kn < 5; kn++) B('cylinder', flat('#e5dfd0', { gloss: 0.6 }), ax - 0.45 + kn * 0.22, ch + 0.2, 12.62, 0.09, 0.04, 0.09, [90, 0, 0]);
      B('sphere', flat('#000000', { em: '#ff7040', ei: 3 }), ax + 0.55, ch + 0.32, 12.62, 0.05, 0.05, 0.05);
      sol(ax, 12.9, cw, 0.8);
      // mic on a stand pointed at the cab
      B('cylinder', BLACK(), ax - 0.4, 0.03, 11.0, 0.5, 0.04, 0.5); B('cylinder', BLACK(), ax - 0.4, 0.55, 11.0, 0.04, 1.1, 0.04); B('cylinder', flat('#cfd3d8', { metal: 1, gloss: 0.8 }), ax - 0.3, 0.8, 11.5, 0.12, 0.42, 0.12, [90, 0, 0]); B('cylinder', BLACK(), ax - 0.35, 0.95, 11.2, 0.03, 0.8, 0.03, [60, 0, 0]);
    });
    // cable coils on the west wall, power strip, overhead lamps
    [1.4, 2.2].forEach(function (y) { B('torus', flat('#16171a', { gloss: 0.4 }), 0.6, y, 8, 0.8, 0.5, 0.8, [0, 0, 90]); B('torus', flat('#16171a', { gloss: 0.4 }), 0.6, y, 9, 0.8, 0.5, 0.8, [0, 0, 90]); });
    B('cylinder', BRASS(), 5.2, 3.8, 6.8, 0.06, 0.9, 0.06); B('sphere', flat('#000000', { em: '#ffcf7a', ei: 3 }), 5.2, 3.3, 6.8, 0.4, 0.3, 0.4);
    spot(3, 8); spot(8, 8); light(5.2, 3.4, 8.5, '#ffd9ae', 1.1, 11);
    // door frame details at the top of the room entrance (x 5)
    B('box', BRASS(), 5.2, 3.5, 3.0, 2.2, 0.08, 0.34);
  }

  function boothBuild() {
    // vocal booth x 11..23, z 3..15
    var fab = pbr('fabric', 3, 1.2, '#5a5256', { gloss: 0.05, bump: 1.4 });
    B('box', pbr('rug', 2, 2, '#5a4448', { gloss: 0.05 }), 17, 0.04, 9, 6, 0.05, 6);
    // glass to the live room (north wall of the booth, thick)
    B('box', flat('#9fc4c9', { op: 0.18, gloss: 0.98 }), 18.5, 2.0, 3.1, 3.4, 2.2, 0.2); B('box', BRASS(), 18.5, 3.15, 3.0, 3.6, 0.08, 0.26); B('box', BRASS(), 18.5, 0.88, 3.0, 3.6, 0.08, 0.26);
    // velvet curtains
    [11.6, 22.5].forEach(function (x) { for (var i = 0; i < 6; i++) B('box', flat(i % 2 ? '#5a1a1f' : '#6d2228', { gloss: 0.25 }), x, 2.5, 4.2 + i * 1.5, 0.35, 4.6, 0.85); });
    B('box', BRASS(), 17, 4.85, 3.6, 12, 0.06, 0.06);
    // mic: pencil condenser on a boom, pop filter ring, shock mount
    B('cylinder', BLACK(), 16.2, 0.04, 9.2, 0.55, 0.05, 0.55); B('cylinder', BLACK(), 16.2, 0.85, 9.2, 0.04, 1.7, 0.04);
    B('cylinder', flat('#bfc5cb', { metal: 1, gloss: 0.85 }), 16.2, 1.78, 9.8, 0.11, 0.5, 0.11, [90, 0, 0]); B('cylinder', BLACK(), 16.2, 1.78, 9.55, 0.28, 0.02, 0.28, [90, 0, 0]);
    B('torus', BLACK(), 16.2, 1.78, 10.1, 0.62, 0.05, 0.62, [90, 0, 0]); B('cylinder', flat('#101114', { op: 0.5, gloss: 0.5 }), 16.2, 1.78, 10.1, 0.58, 0.01, 0.58, [90, 0, 0]);
    B('cylinder', BLACK(), 16.2, 1.5, 9.5, 0.02, 0.7, 0.02, [30, 0, 0]);
    // music stand
    B('cylinder', BLACK(), 19.6, 0.7, 9.6, 0.04, 1.4, 0.04); B('box', flat('#17181c', { gloss: 0.4, metal: 0.5 }), 19.6, 1.55, 9.7, 1.1, 0.7, 0.03, [-20, 0, 0]);
    // stool, headphones on the stool
    B('cylinder', pbr('leather', 1, 1, '#2a1a12', { gloss: 0.5 }), 17.6, 0.75, 10.2, 0.6, 0.1, 0.6); B('cylinder', BLACK(), 17.6, 0.38, 10.2, 0.06, 0.76, 0.06); B('torus', BLACK(), 17.6, 0.05, 10.2, 0.5, 0.04, 0.5);
    B('torus', BLACK(), 17.6, 0.95, 10.2, 0.34, 0.05, 0.34, [0, 0, 0]); B('cylinder', flat('#17181c', { gloss: 0.5 }), 17.45, 0.82, 10.2, 0.16, 0.08, 0.16, [0, 0, 90]); B('cylinder', flat('#17181c', { gloss: 0.5 }), 17.75, 0.82, 10.2, 0.16, 0.08, 0.16, [0, 0, 90]);
    sol(16.2, 9.2, 0.7, 0.7); sol(19.6, 9.6, 0.7, 0.7); sol(17.6, 10.2, 0.8, 0.8);
    spot(16, 8); spot(20, 11); light(17.5, 3.4, 9, '#ffd9ae', 1.0, 9);
  }

  function interiorBuild() {
    if (built) return; built = true;
    CUR = WING; G = WG = new pc.Entity('WolvesDenWing'); world.addChild(G); G.setLocalPosition(RX, 0, RZ);
    var floor = pbr('floor', 11, 7.5, '#b9ab96', { gloss: 0.65 }), ceilM = flat('#2a2c33', { gloss: 0.2 });
    B('box', floor, 0, 0.0, 0, RW + 2, 0.2, RD + 2);
    // wide dark slab above: shuts out sun and sky, and casts the shadow that makes the room moody
    ceilM.cull = pc.CULLFACE_FRONT; var ce = B('box', ceilM, 0, WH + 0.2, 0, RW + 60, 0.3, RD + 60, null, null, true); ce.render.castShadows = true;
    var slat = pbr('slat', 10, 1.3, '#cfc6b8', { gloss: 0.45 }), fab = pbr('fabric', 6, 1.2, '#72727c', { gloss: 0.1, bump: 1.2 });
    // outer walls (south side open for the camera, like every Ville room)
    wallZ(-RW / 2, -RD / 2, RD / 2, slat, false); wallZ(RW / 2, -RD / 2, RD / 2, slat, false); wallX(-RD / 2, -RW / 2, RW / 2, fab, false);
    // partitions in room-local coordinates: lobby/work-rooms wall at z=3 with four doorways
    // lobby x -23..-0.5, control x -23..-5, live x -5..23
    var D = 1.9; // half door width
    var pm = pbr('slat', 8, 1.3, '#c2b8a8', { gloss: 0.45 });
    // z=3 wall: gaps at x=-14 (lobby->control), -2.7 (lobby->live), 5.2 (live->amp), 17 (live->booth)
    var gaps = [-14, -2.7, 5.2, 17], xs = [-RW / 2], seg = [];
    var edge = -RW / 2; gaps.forEach(function (g) { seg.push([edge, g - D]); edge = g + D; }); seg.push([edge, RW / 2]);
    seg.forEach(function (s) { if (s[1] - s[0] > 0.2) { wallX(3, s[0], s[1], pm, true); } });
    gaps.forEach(function (g) { B('box', BRASS(), g, 3.6, 3, D * 2 + 0.2, 0.1, 0.4); B('box', flat('#0b0b0e'), g, 4.4, 3, D * 2, 1.6, 0.3); });
    wallZ(-0.5, 3, 15, pm, true);          // lobby | amp room
    wallZ(11, 3, 15, pm, true);            // amp room | booth
    wallZ(-5, 3, 0, pm, false);            // control room | live room (south end, behind glass)
    wallZ(-5, -16, -12.1, pm, false); wallZ(-5, -0.8, 3, pm, false);
    lobbyBuild(); controlBuild(); liveBuild(); ampBuild(); boothBuild();
    // station tags: ID + room, so each playable thing says what it is
    function tag(txt, sub, x, y, z, ry) {
      B('box', canvasMat(256, 96, function (g) { g.fillStyle = '#12100c'; g.fillRect(0, 0, 256, 96); g.strokeStyle = '#c79a45'; g.lineWidth = 3; g.strokeRect(4, 4, 248, 88); g.fillStyle = '#c79a45'; g.font = '700 24px Georgia'; g.textAlign = 'center'; g.fillText(txt, 128, 42); g.fillStyle = '#c9c1b0'; g.font = '16px Arial'; g.fillText(sub, 128, 72); }, 1.1), x, y, z, 0.8, 0.3, 0.03, [0, ry || 0, 0]);
    }
    tag('DRUM KIT', 'WD-LIVE-DRUMS \u00b7 Live room', 4, 1.0, -4.65, 0); tag('GRAND PIANO', 'WD-LIVE-PIANO \u00b7 Live room', 15.5, 1.0, -5.5, 0);
    tag('GUITAR RACK', 'WD-LIVE-GUITARS \u00b7 Live room', 20.8, 1.2, -1.9, 0); tag('VOCAL MIC', 'WD-BOOTH-MIC \u00b7 Vocal booth', 16.2, 1.1, 8.55, 0);
  }


  // =====================================================================================
  // MODEL LIBRARY (GLB geometry from the manifest, materials from here)
  // =====================================================================================
  var MODELS = {}, lib = {};
  function modelRes(name, cb) {
    var m = MODELS[name]; if (m && m.res) return cb(m.res); if (m) { m.q.push(cb); return; }
    m = MODELS[name] = { q: [cb] };
    var a = new pc.Asset('wm_' + name, 'container', { url: MM + name + '.glb' });
    a.ready(function (x) { m.res = x.resource; m.q.forEach(function (f) { f(m.res); }); m.q = []; });
    a.on('error', function (e) { console.error('wolves model failed', name, e); });
    app.assets.add(a); app.assets.load(a);
  }
  function LIB(n) {
    if (lib[n]) return lib[n]; var m = null, S = function (c, o) { return flat(c, o); };
    switch (n) {
      case 'walnut': m = pbr('slat', 1, 1, '#8c8279', { gloss: 0.66, bump: 0.9, fill: 0.1 }); break;
      case 'walnut_dark': case 'wood_frame': m = pbr('slat', 1, 1, '#9a8c7e', { gloss: 0.55, bump: 0.9, fill: 0.32 }); break;
      case 'leather': m = pbr('leather', 1, 1, '#d2b09a', { gloss: 0.5, bump: 0.8, fill: 0.1 }); break;
      case 'leather_dark': m = S('#2a1a12', { gloss: 0.4 }); break;
      case 'fabric_charcoal': m = pbr('fabric', 1, 1, '#4e4e54', { gloss: 0.05, bump: 1.3, fill: 0.1 }); break;
      case 'steel_dark': m = S('#2a2c32', { metal: 0.3, gloss: 0.5, fill: 0.45 }); break;
      case 'strip_edge': m = S('#0e0f12', { metal: 0.5, gloss: 0.5 }); break;
      case 'strip_dark': m = S('#1f2126', { metal: 0.25, gloss: 0.4, fill: 0.1 }); break;
      case 'strip_gray': m = S('#33363c', { metal: 0.25, gloss: 0.4, fill: 0.1 }); break;
      case 'slot_black': m = S('#040405', { gloss: 0.25, fill: 0 }); break;
      case 'mark_cream': m = S('#e8dfc8', { gloss: 0.2, fill: 0.5 }); break;
      case 'fader_cream': m = S('#ebe2cb', { gloss: 0.55, fill: 0.2 }); break;
      case 'knob_red': m = S('#c0281f', { gloss: 0.6, fill: 0.25 }); break;
      case 'knob_amber': m = S('#e19a30', { gloss: 0.6, fill: 0.25 }); break;
      case 'knob_cream': m = S('#eadfc4', { gloss: 0.6, fill: 0.25 }); break;
      case 'knob_blue': m = S('#2f72bd', { gloss: 0.6, fill: 0.25 }); break;
      case 'knob_green': m = S('#3f8f56', { gloss: 0.6, fill: 0.25 }); break;
      case 'knob_pre': m = S('#7fa3cf', { gloss: 0.6, fill: 0.25 }); break;
      case 'knob_dyn': m = S('#2fb0a0', { gloss: 0.6, fill: 0.25 }); break;
      case 'knob_send': m = S('#d9b84a', { gloss: 0.6, fill: 0.25 }); break;
      case 'rail_silver': m = S('#cfd3d9', { metal: 1, gloss: 0.85 }); break;
      case 'fader_a': case 'fader_b': case 'fader_c': case 'fader_d': m = S(({fader_a:'#d7dade',fader_b:'#c9cdd3',fader_c:'#dcded9',fader_d:'#bfc4cb'})[n], { metal: 1, gloss: 0.8 }); break;
      case 'led_off': m = S('#17181b', { gloss: 0.4, fill: 0 }); break;
      case 'led_amber': m = S('#000000', { em: '#ffb833', ei: 2.5 }); break;
      case 'pointer': m = S('#f3efe2', { gloss: 0.3, fill: 0.4 }); break;
      case 'meter_face': m = new pc.StandardMaterial(); m.useMetalness = true; m.metalness = 0; m.gloss = 0.5; m.diffuse = C('#7a7a7a'); m.emissive = C('#c8a060'); (function (mm) { onTex(texAsset('meter_c'), function (t) { mm.diffuseMap = t; mm.emissiveMap = t; mm.update(); }); })(m); m.update(); break;
      case 'button_amber': m = S('#000000', { em: '#ffb347', ei: 1.3 }); break;
      case 'button_dark': m = S('#25262b', { gloss: 0.5 }); break;
      case 'led_green': m = S('#000000', { em: '#59ff7a', ei: 2.5 }); break;
      case 'led_red': m = S('#000000', { em: '#ff4a3a', ei: 2.5 }); break;
      case 'brass': m = S('#c9a04a', { metal: 1, gloss: 0.76 }); break;
      case 'chrome': m = S('#d9dde2', { metal: 1, gloss: 0.9 }); break;
      case 'meter_glow': m = S('#000000', { em: '#ffc562', ei: 1.7 }); break;
      case 'needle_black': m = S('#0a0a0a', { gloss: 0.3, fill: 0 }); break;
      case 'wall_dark': m = S('#0e0e11', { gloss: 0.1, fill: 0.1 }); break;
      case 'rack_gold': m = S('#936f36', { metal: 0.85, gloss: 0.55 }); break;
      case 'rack_char': m = S('#26272c', { metal: 0.5, gloss: 0.5 }); break;
      case 'speaker_tolex': m = S('#161619', { gloss: 0.22, fill: 0.12 }); break;
      case 'speaker_dust': m = S('#2b2c31', { gloss: 0.35 }); break;
      case 'speaker_surround': m = S('#1b1b1e', { gloss: 0.15 }); break;
      case 'speaker_cone': m = S('#191a1e', { gloss: 0.4, fill: 0.15 }); break;
      case 'faceplate': m = new pc.StandardMaterial(); m.diffuse = C('#ffffff'); m.useMetalness = true; m.metalness = 0.35; m.gloss = 0.42; m.diffuse = C('#8a8a8a'); m.emissive = C('#8e8e8e'); m.conserveEnergy = true; (function (mm) { onTex(texAsset('faceplate_c'), function (t) { mm.diffuseMap = t; mm.emissiveMap = t; mm.update(); }); })(m); m.update(); break;
      case 'piano_black': m = S('#0c0c0e', { metal: 0.3, gloss: 0.9, fill: 0.12 }); break;
      case 'key_white': m = S('#e8e4d8', { gloss: 0.5, fill: 0.3 }); break;
      case 'drum_shell': m = S('#4c1b17', { gloss: 0.75, fill: 0.15 }); break;
      case 'drum_head': m = S('#e4e0d4', { gloss: 0.3, fill: 0.3 }); break;
      case 'guitar_body': m = S('#a8651f', { gloss: 0.8, fill: 0.2 }); break;
      case 'door_slab': m = pbr('slat', 1, 1, '#9a8672', { gloss: 0.5, bump: 0.8, fill: 0.1 }); break;
      case 'door_panel': m = pbr('slat', 1, 1, '#7d6a58', { gloss: 0.5, bump: 0.8, fill: 0.1 }); break;
      case 'lamp_glow': m = S('#000000', { em: '#ffdca0', ei: 3 }); break;
      case 'pot_clay': m = S('#7d4b36', { gloss: 0.2 }); break;
      case 'soil': m = S('#2a1d15', { gloss: 0.05 }); break;
      case 'leaf': m = S('#356a3a', { gloss: 0.4, cull: 1, fill: 0.22 }); break;
    }
    if (m) lib[n] = m; return m;
  }
  function dress(e) {
    e.findComponents('render').forEach(function (r) { r.castShadows = false; r.receiveShadows = false; r.meshInstances.forEach(function (mi) { var L = mi.material && LIB(mi.material.name); if (L) mi.material = L; }); });
  }
  function put(name, par, x, y, z, ry, sc) {
    var h = new pc.Entity('wm_' + name); par.addChild(h); h.setLocalPosition(x, y, z); h.setLocalEulerAngles(0, ry || 0, 0); if (sc) h.setLocalScale(sc, sc, sc);
    modelRes(name, function (res) { var e = res.instantiateRenderEntity({}); h.addChild(e); dress(e); });
    return h;
  }
  // soft contact shadow under furniture (baked-style blob decal, drawn flat on the floor)
  var blobTex = null, blobMats = {};
  function blob(x, z, w, d, a, ry) {
    a = a == null ? 0.8 : a;
    if (!blobTex) {
      var c = document.createElement('canvas'); c.width = c.height = 128; var g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 6, 64, 64, 62);
      gr.addColorStop(0, '#fff'); gr.addColorStop(0.55, '#777'); gr.addColorStop(1, '#000'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
      blobTex = new pc.Texture(app.graphicsDevice, { mipmaps: false }); blobTex.setSource(c);
    }
    var k = String(a), m = blobMats[k];
    if (!m) { m = blobMats[k] = new pc.StandardMaterial(); m.diffuse = C('#000000'); m.metalness = 0; m.gloss = 0; m.opacityMap = blobTex; m.opacityMapChannel = 'r'; m.blendType = pc.BLEND_NORMAL; m.depthWrite = false; m.opacity = a; m.update(); }
    var e = B('plane', m, x, 0.012, z, w, 1, d, ry ? [0, ry, 0] : null); e.render.meshInstances[0].material = m; return e;
  }
  function artMat(w, h, fn) { return canvasMat(w, h, fn, 0.55); }

  // procedural warm-room reflection environment, so metal, glass and polished wood have something real to reflect
  var envAtlas = null, envTried = false;
  function makeEnv() {
    if (envTried) return envAtlas; envTried = true;
    try {
      var cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; var g = cv.getContext('2d');
      var gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#34302c'); gr.addColorStop(0.42, '#7a726a'); gr.addColorStop(0.5, '#908678'); gr.addColorStop(0.58, '#423d38'); gr.addColorStop(1, '#262321');
      g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
      var spots = [[40, 60, 22], [120, 70, 16], [200, 58, 20], [290, 66, 18], [370, 60, 22], [450, 72, 16], [80, 120, 34], [330, 118, 40]];
      spots.forEach(function (s) { var r = g.createRadialGradient(s[0], s[1], 1, s[0], s[1], s[2]); r.addColorStop(0, 'rgba(255,240,215,1)'); r.addColorStop(0.4, 'rgba(255,215,170,0.5)'); r.addColorStop(1, 'rgba(255,170,90,0)'); g.fillStyle = r; g.fillRect(s[0] - s[2], s[1] - s[2], s[2] * 2, s[2] * 2); });
      var t = new pc.Texture(app.graphicsDevice, { width: 512, height: 256, format: pc.PIXELFORMAT_RGBA8, mipmaps: false, projection: pc.TEXTUREPROJECTION_EQUIRECT, addressU: pc.ADDRESS_REPEAT, addressV: pc.ADDRESS_CLAMP_TO_EDGE });
      t.setSource(cv);
      envAtlas = pc.EnvLighting.generateAtlas(t);
    } catch (er) { console.warn('wolves env atlas unavailable', er && er.message); envAtlas = null; }
    return envAtlas;
  }

  // =====================================================================================
  // MAIN STUDIO ROOM: entrance + control room benchmark slice
  // =====================================================================================
  var GD = null, GL = null, DW = null, DE = null, DS = null, DC = null, LOOKAPI = null, SREF = null, STUDIOS = null, studioId = 'wolves-den-studio', GC = null, crBuilt = false, ceilE = null, GE = null, GS = null, GW = null;
  function crBuild() {
    if (crBuilt) return; crBuilt = true; CUR = CRS;
    var HW = CW / 2, HD = CD / 2;
    G = GC = new pc.Entity('WolvesDenStudio'); world.addChild(GC); GC.setLocalPosition(RX2, 0, RZ2);
    function grp(n) { var g = new pc.Entity(n); GC.addChild(g); return g; }
    GE = grp('wdE'); GS = grp('wdS'); GW = grp('wdW');
    // default-room dressing lives in groups so a studio look can swap it out and restore it
    GD = grp('wdDress'); GL = grp('wdLive'); DW = new pc.Entity('wdDW'); GW.addChild(DW); DE = new pc.Entity('wdDE'); GE.addChild(DE); DS = new pc.Entity('wdDS'); GS.addChild(DS);
    // floors: neutral hardwood in both rooms
    var floorM = pbr('floor', 3.2, 3.2, '#8a8780', { gloss: 0.45, bump: 0.7, fill: 0.1 });
    B('box', floorM, 0, -0.1, 0, CW + 0.6, 0.2, CD + 0.6);
    B('box', floorM, 0, -0.1, -9.0, 10.6, 0.2, 8.4);
    var ceilM = flat('#26272c', { gloss: 0.15, fill: 0.3 });
    ceilE = grp('wdC'); B('box', ceilM, 0, CH + 0.15, 0, CW + 0.6, 0.3, CD + 0.6, null, ceilE);
    B('box', ceilM, 0, CH + 0.15, -9.0, 10.6, 0.3, 8.4);
    var charM = pbr('fabric', 9, 4.5, '#5a5b61', { gloss: 0.05, bump: 1.2, fill: 0.2 }), wallM = flat('#46433f', { gloss: 0.08, fill: 0.3 });
    var slatM = pbr('slat', 2.5, 1.0, '#cfc7bd', { gloss: 0.5, bump: 0.9, fill: 0.2 });
    SREF = { wall: wallM, floor: floorM, wallC: wallM.diffuse.clone(), wallE: wallM.emissive.clone(), floorC: floorM.diffuse.clone(), floorE: floorM.emissive.clone() };
    // ----- north wall (window wall): charcoal flanks, walnut sill band, glass opening 5.6 x 1.5
    var nz = -HD, NW = 0.3;
    B('box', charM, -3.95, CH / 2, nz, 2.3, CH, NW); B('box', charM, 3.95, CH / 2, nz, 2.3, CH, NW);
    B('box', slatM, 0, 0.475, nz, 5.6, 0.95, NW); B('box', charM, 0, 2.725, nz, 5.6, 0.55, NW);
    // west / east / south walls (grouped so they can be cut away when the camera is outside them)
    B('box', wallM, -HW, CH / 2, 0, 0.3, CH, CD + 0.3, null, GW); B('box', wallM, HW, CH / 2, 0, 0.3, CH, CD + 0.3, null, GE); B('box', wallM, 0, CH / 2, HD, CW + 0.3, CH, 0.3, null, GS);
    var wx = HW - 0.15, wz = HD - 0.15;
    // slats and charcoal panels (inner faces at x = +-4.85, z = 4.85)
    put('slatpanel', DW, -wx, 0.0, -1.2, 90); put('slatpanel', DW, -wx, 0.0, 1.2, 90); put('acpanel', DW, -wx, 0.0, 4.35, 90);
    put('slatpanel', DE, wx, 0.0, -0.7, -90); put('acpanel', DE, wx, 0.0, 1.1, -90); put('acpanel', DE, wx, 0.0, 4.2, -90);
    put('slatpanel', DS, 0, 0.0, wz, 180); put('slatpanel', DS, -2.4, 0.0, wz, 180); put('slatpanel', DS, 2.4, 0.0, wz, 180);
    put('diffuser', DS, 0, 1.55, wz, 180);
    // window: thin tinted glass, brass + walnut frame
    B('box', flat('#a9c8cc', { op: 0.07, gloss: 0.98 }), 0, 1.7, nz + 0.12, 5.6, 1.5, 0.02);
    put('windowframe', GC, 0, 0.95, nz + 0.16, 0);
    // ----- ceiling: walnut beams, suspended acoustic cloud over the console, recessed cans
    DC = new pc.Entity('wdDC'); ceilE.addChild(DC);
    var beamM = pbr('slat', 3, 0.3, '#cfc5b8', { gloss: 0.4, bump: 0.8, fill: 0.2 });
    [-3.6, -1.2, 1.2, 3.6].forEach(function (z) { B('box', beamM, 0, CH - 0.09, z, CW - 0.2, 0.18, 0.18, null, DC); });
    B('box', charM, 0, CH - 0.5, -2.65, 3.9, 0.07, 1.7, null, DC); [-1.7, 1.7].forEach(function (x) { [-3.2, -2.1].forEach(function (z) { B('cylinder', BRASS(), x, CH - 0.28, z, 0.015, 0.42, 0.015, null, DC); }); });
    var canM = flat('#000000', { em: '#fff3e2', ei: 2.0 }), canR = BLACK();
    [[-1.7, -0.6], [1.7, -0.6], [-3.0, 1.4], [0, 1.4], [3.0, 1.4], [-2.0, 3.4], [2.0, 3.4]].forEach(function (p) {
      B('cylinder', canR, p[0], CH - 0.015, p[1], 0.26, 0.03, 0.26); B('cylinder', canM, p[0], CH - 0.035, p[1], 0.19, 0.01, 0.19);
    });
    // ----- the console (3.9 m, 24 channels), operator chair, near-field monitors on stands, soffit monitors, racks
    put('console', GC, 0, 0, -2.65, 0); sol(0, -2.7, 3.9, 1.2);
    put('chair', GC, 0.0, 0, -1.2, 180); sol(0, -1.2, 0.5, 0.5);
    [-1, 1].forEach(function (s) {
      put('nearstand', GC, s * 2.4, 0, -3.0); put('nearfield', GC, s * 2.4, 1.045, -3.0, s * 14, 0.9);
      put('speaker', GC, s * 3.95, 1.15, -4.5, 0, 1.0);
      put('rack', GD, s * 4.72, 0, -3.2, -s * 90); sol(s * 4.72, -3.2, 0.5, 0.7);
    });
    // ----- lounge: couch, coffee table + lamp, rug, art, plants
    var rug = pbr('rug', 2, 2, '#8e7c70', { gloss: 0.1, bump: 1, fill: 0.2 });
    B('box', rug, -3.2, 0.012, 0.9, 2.7, 0.024, 3.1, null, GD);
    put('couch', GD, -4.37, 0, 0.9, 90); sol(-4.37, 0.9, 1.0, 2.4);
    put('coffeetable', GD, -3.0, 0, 0.9, 90); sol(-3.0, 0.9, 0.7, 1.3); put('lamp', GD, -3.0, 0.45, 0.5, 0, 0.9);
    put('plant', GD, 4.3, 0, 4.3, 20, 1.2); sol(4.3, 4.3, 0.8, 0.8); put('plant', GD, -4.35, 0, -0.25, 80, 1.0);
    [-0.8, 0.9, 2.6].forEach(function (zz, i) {
      var art = artMat(256, 320, function (g) { g.fillStyle = '#17120e'; g.fillRect(0, 0, 256, 320); g.strokeStyle = '#c79a45'; g.lineWidth = 3; g.beginPath(); for (var x = 0; x <= 256; x += 4) { var y = 160 + Math.sin(x / (14 + i * 6)) * (28 + (x % 70) * 0.4) * (1 - Math.abs(x - 128) / 170); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); });
      B('box', BRASS(), -4.78, 1.75, zz, 0.04, 0.8, 0.62, null, DW); B('box', art, -4.755, 1.75, zz, 0.03, 0.7, 0.52, null, DW);
    });
    // ----- wall screen: the studio's main menu (tap to open Record; stays Coming soon)
    (function () {
      var scr = canvasMat(512, 288, function (g) {
        g.fillStyle = '#0a0f1a'; g.fillRect(0, 0, 512, 288);
        var gr = g.createLinearGradient(0, 0, 0, 288); gr.addColorStop(0, '#16233a'); gr.addColorStop(1, '#0a0f1a'); g.fillStyle = gr; g.fillRect(0, 0, 512, 288);
        g.fillStyle = '#c79a45'; g.font = '700 26px Georgia'; g.textAlign = 'left'; g.fillText('WOLVES DEN', 24, 44);
        g.fillStyle = '#8fa3bf'; g.font = '16px Arial'; g.fillText('MASTER  \u00b7  MAIN MENU', 24, 70);
        for (var i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#141d2e' : '#18243a'; g.fillRect(24, 90 + i * 24, 300, 20); g.fillStyle = '#d7dde8'; g.font = '13px Arial'; g.fillText(['Drums', 'Bass', 'Guitar', 'Keys', 'Vocal', 'Mix'][i], 34, 105 + i * 24); g.fillStyle = '#4fd37a'; g.fillRect(150, 96 + i * 24, 40 + ((i * 53) % 110), 8); }
        g.fillStyle = '#d63a30'; g.beginPath(); g.arc(420, 130, 42, 0, 6.3); g.fill(); g.fillStyle = '#fff'; g.font = '700 20px Arial'; g.textAlign = 'center'; g.fillText('REC', 420, 137);
        g.fillStyle = '#8fa3bf'; g.font = '14px Arial'; g.fillText('Record \u00b7 Mix \u00b7 Split', 420, 200); g.fillStyle = '#6b7b95'; g.fillText('Use the studio screen', 420, 222);
        g.fillStyle = '#4fd37a'; for (var k = 0; k < 20; k++) g.fillRect(24 + k * 14, 252, 10, 10 + ((k * 7) % 18));
      }, 1.0);
      B('box', flat('#08090b', { gloss: 0.6 }), 0, 2.3, -3.7, 1.5, 0.88, 0.06, null, GC);
      B('box', scr, 0, 2.3, -3.665, 1.4, 0.78, 0.01, null, GC);
      B('box', flat('#1a1b1f', { gloss: 0.5 }), 0, 2.97, -3.72, 0.05, 0.5, 0.05, null, GC); B('box', flat('#1a1b1f', { gloss: 0.5 }), 0, 2.72, -3.7, 0.4, 0.04, 0.08, null, GC);
    })();
    // ----- studio plaque (walk up to read about this studio and its features)
    B('box', BRASS(), 1.5, 1.5, HD - 0.26, 0.62, 0.42, 0.03, null, GS);
    B('box', canvasMat(256, 176, function (g) { g.fillStyle = '#16110a'; g.fillRect(0, 0, 256, 176); g.strokeStyle = '#c79a45'; g.lineWidth = 3; g.strokeRect(8, 8, 240, 160); g.fillStyle = '#c79a45'; g.font = '700 26px Georgia'; g.textAlign = 'center'; g.fillText('THE STUDIO', 128, 62); g.font = '16px Arial'; g.fillStyle = '#e8dfc8'; g.fillText('Walk up to read', 128, 96); g.fillText('about this room', 128, 120); }, 0.9), 1.5, 1.5, HD - 0.28, 0.56, 0.36, 0.01, null, GS);
    // ----- doors: street entrance (east), wing (west); exit sign and mats
    put('door', GE, HW - 0.1, 0, 2.6, -90, 0.9); put('door', GW, -HW + 0.1, 0, 3.4, 90, 0.9);
    B('box', canvasMat(256, 64, function (g) { g.fillStyle = '#0d0d10'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#9be3a4'; g.font = '700 34px Arial'; g.textAlign = 'center'; g.fillText('EXIT', 128, 44); }, 1.0), HW - 0.17, 2.32, 2.6, 0.03, 0.14, 0.5, null, GE);
    B('box', canvasMat(256, 64, function (g) { g.fillStyle = '#0d0d10'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#c79a45'; g.font = '700 20px Georgia'; g.textAlign = 'center'; g.fillText('LIVE ROOM · AMP · BOOTH', 128, 40); }, 1.0), -HW + 0.17, 2.32, 3.4, 0.03, 0.16, 0.9, null, GW);
    B('box', flat('#0c0d10', { gloss: 0.2 }), 4.3, 0.014, 2.6, 1.2, 0.028, 1.4); B('box', flat('#0c0d10', { gloss: 0.2 }), -4.3, 0.014, 3.4, 1.2, 0.028, 1.4);
    // ----- live room, seen through the window: piano, drums, gobos, guitar, rug, mic
    var lrug = pbr('rug', 2, 2, '#7b6d63', { gloss: 0.1, bump: 1, fill: 0.2 });
    B('box', lrug, 0, 0.012, -8.7, 4.4, 0.024, 3.4, null, GL);
    B('box', slatM, -4.55, CH / 2, -9.0, 0.2, CH, 8.4, null, GL); B('box', slatM, 4.55, CH / 2, -9.0, 0.2, CH, 8.4, null, GL); B('box', charM, 0, CH / 2, -13.2, 9.4, CH, 0.2, null, GL);
    put('piano', GL, -2.5, 0, -9.3, 25); put('drums', GL, 2.3, 0, -10.2, -160);
    put('gobo', GL, -0.9, 0, -7.1, 14); put('gobo', GL, 3.3, 0, -8.0, -24); put('gobo', GL, -3.7, 0, -6.6, 8);
    put('guitar', GL, 0.2, 0, -10.8, -10); put('micstand', GL, 0.8, 0, -8.0, 160);
    [-2.8, 0, 2.8].forEach(function (x) { put('acpanel', GL, x, 0.2, -13.05, 0); });
    CRS.SOL.push([-HW, HW, -HD - 8.5, -HD + 0.2]);   // the live room is behind glass (no walking in)
    // ----- soft contact shadows (baked-style decals)
    blob(0, -2.7, 4.6, 1.8, 0.8); blob(0, -1.2, 0.9, 0.9, 0.8); blob(-4.37, 0.9, 1.4, 2.7, 0.8); blob(-3.0, 0.9, 1.0, 1.7, 0.7);
    // grounding: stands, monitors, plants, gobos, guitar, mats, plus a soft occlusion band where each wall meets the floor
    [[-2.4, -3.0, 0.7, 0.7, 0.7], [2.4, -3.0, 0.7, 0.7, 0.7], [4.3, 4.3, 1.1, 1.1, 0.7], [-4.35, -0.25, 0.9, 0.9, 0.6], [4.3, 2.6, 1.4, 1.6, 0.35], [-4.3, 3.4, 1.4, 1.6, 0.35]].forEach(function (o) { blob(o[0], o[1], o[2], o[3], o[4]); });
    [[-0.9, -7.1, 1.3, 0.8, 0.6], [3.3, -8.0, 1.3, 0.8, 0.6], [-3.7, -6.6, 1.3, 0.8, 0.6], [0.2, -10.8, 1.1, 1.1, 0.6], [0.8, -8.0, 0.7, 0.7, 0.5]].forEach(function (o) { blob(o[0], o[1], o[2], o[3], o[4]); });
    blob(-HW + 0.3, 0, 1.3, CD - 0.4, 0.38); blob(HW - 0.3, 0, 1.3, CD - 0.4, 0.38); blob(0, HD - 0.3, CW - 0.4, 1.3, 0.38); blob(0, -HD + 0.3, CW - 0.4, 1.3, 0.38);
    blob(-HW + 0.3, -9.0, 1.3, 8.2, 0.38); blob(HW - 0.3, -9.0, 1.3, 8.2, 0.38); blob(0, -13.1, 10.2, 1.3, 0.38);
    blob(-4.72, -3.2, 0.9, 1.6, 0.8); blob(4.72, -3.2, 0.9, 1.6, 0.8); blob(-2.5, -9.3, 2.0, 2.6, 0.7); blob(2.3, -10.0, 2.4, 2.0, 0.7);
    // ----- lighting: five dynamic lights only; the rest is emissive fill + environment reflections
    function slight(x, y, z, col, inten, rng, inner, outer) {
      var e = new pc.Entity(); e.addComponent('light', { type: 'spot', color: C(col), intensity: inten, range: rng, innerConeAngle: inner, outerConeAngle: outer, castShadows: false });
      e.setLocalPosition(x, y, z); GC.addChild(e); CRS.lights.push(e);
    }
    slight(0, CH - 0.2, -1.0, '#fff4e6', 1.7, 6.5, 40, 80); slight(-3.1, CH - 0.2, 0.9, '#fff8f0', 1.8, 5, 30, 66); slight(1.5, CH - 0.2, 2.6, '#fff8f0', 1.2, 6, 34, 72);
    light(0, 2.7, -8.6, '#ffedd6', 1.4, 9); light(0, 2.2, -4.0, '#fff1de', 0.7, 5);
    LOOKAPI = { app: app, pc: pc, BASE: BASE, CRS: CRS, GC: GC, GW: GW, GE: GE, GS: GS, ceilE: ceilE, GL: GL, pbr: pbr, flat: flat, canvasMat: canvasMat, BRASS: BRASS, dressing: [DW, DE, DS, DC, GD], liveLightBase: CRS.lights.filter(function (l) { return l.light && l.light.type === 'omni' && Math.abs(l.getLocalPosition().z + 8.6) < 0.01; })[0] };
    CUR = WING;
  }

  var fillL = null, hudHid = [];
  function hudClean(on) {
    if (on && !hudHid.length) {
      Array.prototype.forEach.call(document.querySelectorAll('body div'), function (d) {
        if (d.children.length > 4 || !d.textContent) return; var t = d.textContent;
        if (/^build \d+/.test(t) || /^avatar:/.test(t) || /IN-GAME ONLY/.test(t) && /Cash/.test(t)) { hudHid.push([d, d.style.visibility]); d.style.visibility = 'hidden'; }
      });
    } else if (!on && hudHid.length) { hudHid.forEach(function (h) { h[0].style.visibility = h[1]; }); hudHid = []; }
  }
  function crEnter(x, z) { var P = v.P; crBuild(); P.room = ROOM_CR; P.x = RX2 + x; P.z = RZ2 + z; P.goal = null; v.Z.yaw = 0.7; v.Z.pitch = 0.25; v.Z.zoom = 0.5; }


  // ---------- UI ----------
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:8;user-select:none;-webkit-user-select:none;touch-action:none'; document.body.appendChild(ui);
  var btn = document.createElement('div'); btn.id = 'wd-btn'; btn.style.cssText = 'position:absolute;pointer-events:auto;right:10px;bottom:162px;background:#ffd23f;color:#111;border-radius:12px;padding:11px 15px;font-weight:800;font-size:16px;display:none;min-height:44px;box-sizing:border-box;max-width:230px;text-align:center'; ui.appendChild(btn);
  var btn2 = document.createElement('div'); btn2.id = 'wd-btn2'; btn2.style.cssText = btn.style.cssText.replace('bottom:162px', 'bottom:216px'); ui.appendChild(btn2);
  var act2 = null; btn2.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); if (act2) { try { act2(); } catch (er) { console.error('wd act2', er); } } });
  var card = document.createElement('div'); card.id = 'wd-card'; card.style.cssText = 'position:absolute;pointer-events:auto;z-index:30;left:50%;top:50%;transform:translate(-50%,-50%);width:min(92vw,380px);max-height:calc(100dvh - 24px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px));overflow:auto;overscroll-behavior:contain;box-sizing:border-box;background:#0f1320;color:#fff;border:1px solid #c79a45;border-radius:16px;padding:16px;display:none'; ui.appendChild(card);
  card.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
  card.addEventListener('click', function (e) { var t = e.target; while (t && t !== card && !(t.dataset && (t.dataset.x || t.dataset.pick))) t = t.parentNode; if (!t || !t.dataset) return; if (t.dataset.pick) { applyStudio(t.dataset.pick); studioCard(); } else if (t.dataset.x) card.style.display = 'none'; });
  // ---- modal mode: while a studio card is open the game HUD (Menu, map, chips, joystick, buttons) is hidden and inert ----
  (function () {
    ui.setAttribute('data-wd-ui', '1');
    var st = document.createElement('style');
    st.textContent = 'body.wd-modal > :not(canvas):not(script):not(style):not([data-wd-ui]):not(#wdBrain){visibility:hidden!important;pointer-events:none!important}' +
      'body.wd-modal [data-wd-ui] #wd-btn,body.wd-modal [data-wd-ui] #wd-btn2{display:none!important}' +
      '#wd-card [data-gi],#wd-card [data-amp],#wd-card [data-fret],#wd-card [data-sn],#wd-card [data-wave],#wd-card [data-cut],#wd-card [data-oct],#wd-card [data-st-hat],#wd-card [data-st-hrtf],#wd-card [data-st-midi],#wd-card [data-strum],#wd-card [data-bt="arm"],#wd-card [data-bt="chain"],#wd-card [data-bt="mon"],#wd-card [data-bt="on"],#wd-card [data-bt="rec"],#wd-card [data-bt="dev"]{min-height:44px;box-sizing:border-box;display:flex;align-items:center;justify-content:center}' +
      '#wd-card [data-str]{height:44px!important}#wd-card [data-x],#wd-card [data-pick]{min-height:44px;box-sizing:border-box}' +
      '#wd-card:focus{outline:none}#wd-card :focus-visible{outline:3px solid #ffd23f;outline-offset:2px}';
    document.head.appendChild(st);
    card.setAttribute('role', 'dialog'); card.setAttribute('aria-modal', 'true'); card.setAttribute('aria-label', 'Studio'); card.tabIndex = -1;
    var kids = [], lastFocus = null, open = false;
    function setOpen(on) {
      if (on === open) return; open = on;
      if (on) {
        lastFocus = document.activeElement; document.body.classList.add('wd-modal'); kids = [];
        [].forEach.call(document.body.children, function (e) { if (e !== ui && e.id !== 'wdBrain' && e.tagName === 'DIV' && !e.inert) { e.inert = true; kids.push(e); } });
        var h = card.querySelector('[data-x]'); try { card.focus({ preventScroll: true }); } catch (er) {} void h;
      } else {
        document.body.classList.remove('wd-modal'); kids.forEach(function (e) { e.inert = false; }); kids = [];
        try { lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true }); } catch (er) {}
      }
    }
    new MutationObserver(function () { setOpen(card.style.display !== 'none' && card.style.display !== ''); }).observe(card, { attributes: true, attributeFilter: ['style'] });
    document.addEventListener('keydown', function (e) { if (open && e.key === 'Escape') { var x = card.querySelector('[data-x]'); if (x) x.click(); else card.style.display = 'none'; e.preventDefault(); } });
    card.addEventListener('keydown', function (e) {   // keep Tab inside the card; Enter/Space press the focused control
      if (e.key === 'Tab') { var f = [].filter.call(card.querySelectorAll('[tabindex="0"],a[href],select,button,input'), function (n) { return n.offsetParent; }); if (!f.length) return; var i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
      else if ((e.key === 'Enter' || e.key === ' ') && e.target !== card && e.target.tagName !== 'SELECT' && e.target.click) { e.preventDefault(); var tg = e.target, ds = tg.dataset || {}; if (ds.pad !== undefined || ds.key !== undefined || ds.str !== undefined) { var r = tg.getBoundingClientRect(); tg.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 })); } else tg.click(); }
    });
    window.__wdHud = { isModal: function () { return open; } };
    // make every control in a card reachable by keyboard whenever the card changes
    new MutationObserver(function () { [].forEach.call(card.querySelectorAll('[data-x],[data-pick],[data-gi],[data-amp],[data-fret],[data-sn],[data-wave],[data-cut],[data-oct],[data-strum],[data-st-hat],[data-st-hrtf],[data-st-midi],[data-bt],[data-mode]:not([data-off]),[data-play],[data-pad],[data-key],[data-str]'), function (n) { if (!n.hasAttribute('tabindex') && !n.hasAttribute('data-off')) { n.tabIndex = 0; if (!n.getAttribute('role')) n.setAttribute('role', 'button'); } }); }).observe(card, { childList: true, subtree: true });
  })();
  var act = null;
  btn.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); if (act) { try { act(); } catch (er) { console.error('wd act', er); } } });
  var bridgeState = 0;
  function ensureBridge(cb) {
    if (window.__wdBrain) return cb();
    if (bridgeState === 1) return; bridgeState = 1;
    var sc = document.createElement('script'); sc.src = BASE + 'studios/brainBridge.js';
    sc.onload = function () { bridgeState = 2; cb(); }; sc.onerror = function () { bridgeState = 0; cb(); };
    document.body.appendChild(sc);
  }
  var stState = 0;
  function ensureStations(cb, fail) {
    if (window.__wdStations) { window.__wdStations.init({ card: card }); return ensureLink(cb); }
    if (stState === 1) return; stState = 1;
    var sc = document.createElement('script'); sc.src = BASE + 'studios/stations.js';
    sc.onload = function () { stState = 2; ensureBridge(function () { ensureLink(function () { window.__wdStations.init({ card: card }); cb(); }); }); };
    sc.onerror = function () { stState = 0; if (fail) fail(); };
    document.body.appendChild(sc);
  }
  function ensureLink(cb) {                                // the live link to BRAIN: only fetched when the page has switched it on
    if (window.__wdLink || !window.__WD_BRAIN_LINK) return cb();
    var sc = document.createElement('script'); sc.src = BASE + 'studios/brainLink.js'; sc.onload = cb; sc.onerror = cb; document.head.appendChild(sc);
  }
  function openStation(id, fallback) { ensureStations(function () { window.__wdStations.open(id); }, fallback); }
  function consoleCard() { openStation('WD-CTRL-CONSOLE', function () { ensureBridge(drawConsoleCard); }); }
  function tvCard() { openStation('WD-CTRL-TV', function () { ensureBridge(drawConsoleCard); }); }
  function drawConsoleCard() {
    var B = window.__wdBrain, rows = '', any = false;
    var blurb = { record: 'Lay down a take over your beat.', mix: 'Balance and polish what you recorded.', split: 'Record and mix side by side.' };
    ['record', 'mix', 'split'].forEach(function (m) {
      var h = B ? B.handoff(m) : { ok: false, state: 'unavailable' }, nm = B ? B.MODES[m] : m, st = 'display:block;margin-top:8px;padding:12px 14px;border-radius:10px;text-decoration:none;';
      if (h.ok) { any = true; rows += '<a href="' + h.url + '" target="_blank" rel="noopener" data-mode="' + m + '" style="' + st + 'background:#ffd23f;color:#111;font-weight:900">' + nm + '<span style="display:block;font-weight:600;font-size:12px;opacity:.75">' + blurb[m] + (h.sameSong ? ' Same song.' : '') + '</span></a>'; }
      else rows += '<div data-mode="' + m + '" data-off="1" style="' + st + 'background:#27324a;color:#c9d0d6;font-weight:900">' + nm + '<span style="display:block;font-weight:600;font-size:12px;opacity:.8">Not connected yet</span></div>';
    });
    card.innerHTML = '<div style="font-size:10px;font-weight:800;letter-spacing:1px;color:#c79a45">WOLVES DEN STUDIO &middot; CONTROL ROOM</div><div style="font-size:22px;font-weight:900;margin:6px 0">Studio screen</div>' +
      '<div style="font-size:14px;line-height:1.45;opacity:.9">' + (any ? 'Open your session in the Center Stage HQ app. Your sound, gear and mix stay exactly as they are.' : 'The studio workspace in the Center Stage HQ app is not connected to the game yet. Nothing is recorded or changed from here.') + '</div>' + rows +
      '<div data-x="1" style="margin-top:12px;text-align:center;padding:12px;border-radius:10px;font-weight:800;background:#c79a45;color:#1b1406">Back to the room</div>';
    card.style.display = 'block';
  }

  // ---------- Pick Your Studio (look-only prototype: 50 virtual looks, Wolves Den is the only street entrance) ----------
  function hexC(h, k) { var c = C(h); return new pc.Color(c.r * k, c.g * k, c.b * k); }
  var REAL_LOOKS = { 'wolves-den-studio': 1, 'moon-studio': 1, 'grizzly-creek': 1 }, looksState = 0, studioInfo = '';
  function ensureLooks(cb) {
    if (window.__wdLooks) { window.__wdLooks.init(LOOKAPI); return cb(); }
    if (looksState === 1) return; looksState = 1;
    var sc = document.createElement('script'); sc.src = BASE + 'studios/looks.js'; sc.onload = function () { looksState = 2; window.__wdLooks.init(LOOKAPI); cb(); }; sc.onerror = function () { looksState = 0; studioInfo = 'Could not load this room. Coming soon.'; studioCard(); };
    document.body.appendChild(sc);
  }
  function tint(st, def) {
    var WT = { 'moon-studio': '#3c3350', 'grizzly-creek': '#4a3826' }[st.id]; SREF.wall.diffuse = def ? SREF.wallC : WT ? C(WT) : hexC(st.wall, 1); SREF.wall.emissive = def ? SREF.wallE : WT ? hexC(WT, 0.25) : hexC(st.wall, 0.3); SREF.wall.update();
    var real = REAL_LOOKS[st.id]; var FT = { 'moon-studio': '#8c7a9c', 'grizzly-creek': '#a8906a' }[st.id]; SREF.floor.diffuse = def ? SREF.floorC : FT ? C(FT) : hexC(st.floor, 2.2); SREF.floor.emissive = def ? SREF.floorE : FT ? hexC(FT, 0.3) : hexC(st.floor, 0.3); SREF.floor.update();
  }
  function applyStudio(id) {
    if (!SREF || !STUDIOS) return; var st = null; STUDIOS.forEach(function (x) { if (x.id === id) st = x; }); if (!st) return;
    var def = id === 'wolves-den-studio';
    function done() {
      studioId = id; tint(st, def);
      CRS.lights.forEach(function (l) { if (l.light && l.light.type === 'spot') l.light.color = def || REAL_LOOKS[id] ? C('#fff8f0') : hexC(st.accent, 1); });
      var r = window.__wdLooks && window.__wdLooks.apply(REAL_LOOKS[id] ? id : 'wolves-den-studio', st);
      if (!REAL_LOOKS[id] && window.__wdLooks) window.__wdLooks.apply('wolves-den-studio', st);
      studioInfo = ''; window.__wdStudioStat = r; studioCard();
    }
    if (def && !window.__wdLooks) { studioId = id; tint(st, true); studioInfo = ''; return studioCard(); }
    ensureLooks(done);
  }
  function studioCard() {
    function draw() {
      var cur = null; STUDIOS.forEach(function (x) { if (x.id === studioId) cur = x; });
      var h = '<div style="height:30px"></div><div style="font-size:10px;font-weight:800;letter-spacing:1px;color:#c79a45">WOLVES DEN STUDIO &middot; CONTROL ROOM</div><div style="font-size:22px;font-weight:900;margin:6px 0">Pick Your Studio</div>' +
        '<div style="font-size:13px;line-height:1.4;opacity:.85">3 looks are full 3D rooms (Wolves Den, Moon Studio, Grizzly Creek). The other 47 only recolor the room and are coming soon. Switch without leaving. Sound, gear and your mix never change.</div>' +
        '<div style="margin:10px 0;padding:10px;border-radius:10px;background:#1a2033;font-size:14px"><b>' + cur.name + '</b><div style="opacity:.8;font-size:12px;margin-top:2px">' + cur.city + ' &middot; ' + cur.blurb + (REAL_LOOKS[cur.id] ? '' : ' (look only, coming soon)') + '</div>' + (studioInfo ? '<div style="color:#ffd23f;font-size:12px">' + studioInfo + '</div>' : '') + '</div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;max-height:34vh;overflow:auto">';
      STUDIOS.forEach(function (x) { var on = x.id === studioId, real = REAL_LOOKS[x.id]; h += '<div data-pick="' + x.id + '" style="padding:8px 6px;border-radius:8px;font-size:12px;font-weight:700;text-align:left;border:2px solid ' + (on ? '#ffd23f' : 'transparent') + ';background:' + x.wall + ';color:#fff;text-shadow:0 1px 2px #000"><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:' + x.accent + ';margin-right:5px"></span>' + x.name + (real ? ' <span style="font-size:10px;color:#ffd23f">3D room</span>' : ' <span style="font-size:10px;opacity:.7">look only</span>') + '</div>'; });
      h += '</div><div data-x="1" style="margin-top:10px;text-align:center;padding:12px;border-radius:10px;font-weight:800;background:#c79a45;color:#1b1406">Back to the room</div>';
      card.innerHTML = h; card.style.display = 'block';
    }
    if (STUDIOS) return draw();
    fetch(BASE + 'studios/studios.json').then(function (r) { return r.json(); }).then(function (j) { STUDIOS = j; draw(); }).catch(function () {
      card.innerHTML = '<div style="font-size:18px;font-weight:900">Pick Your Studio</div><div style="margin:8px 0;font-size:14px">Coming soon.</div><div data-x="1" style="padding:12px;text-align:center;border-radius:10px;background:#c79a45;color:#1b1406;font-weight:800">Back to the room</div>'; card.style.display = 'block';
    });
    card._redraw = draw;
  }

  function infoCard() {
    var st = null; if (STUDIOS) STUDIOS.forEach(function (x) { if (x.id === studioId) st = x; });
    function row(k, v) { return '<div style="display:flex;justify-content:space-between;gap:10px;padding:6px 0;border-top:1px solid #243049;font-size:13px"><span style="opacity:.7">' + k + '</span><span style="text-align:right;font-weight:700">' + v + '</span></div>'; }
    var h;
    if (!st) { h = '<div style="font-size:10px;font-weight:800;letter-spacing:1px;color:#c79a45">THE STUDIO</div><div style="font-size:22px;font-weight:900;margin:6px 0">Wolves Den Studio</div><div style="font-size:13px;opacity:.9;line-height:1.4">Nashville. Warm walnut, bronze and deep rack walls around a big tracking room.</div>' + row('Console', 'Model 3030 board') + row('Live room', 'Behind the glass') + row('Looks', '3 full 3D rooms, 47 look-only (see Pick your studio)'); }
    else {
      var real = REAL_LOOKS[st.id], ceil = { flat: 'Flat with beams', curve: 'Curved timber', truss: 'Exposed trusses' }[st.ceiling] || st.ceiling, vw = st.view === 'live' ? 'Live room through the glass' : st.view.charAt(0).toUpperCase() + st.view.slice(1) + ' view';
      h = '<div style="font-size:10px;font-weight:800;letter-spacing:1px;color:#c79a45">THE STUDIO &middot; ' + st.city.toUpperCase() + '</div><div style="font-size:22px;font-weight:900;margin:6px 0">' + st.name + '</div><div style="font-size:13px;opacity:.9;line-height:1.4;margin-bottom:6px">' + st.blurb + '</div>' +
        row('Console', 'Model 3030 board') + row('Walls', st.pattern.charAt(0).toUpperCase() + st.pattern.slice(1)) + row('Ceiling', ceil) + row('Window', vw) + row('Signature piece', st.signature.name) + row('Room', real ? 'Full 3D room' : 'Look only, coming soon');
    }
    h += '<div style="font-size:11px;opacity:.65;margin:8px 0">Your sound, gear and mix stay the same in every look.</div><div data-x="1" style="text-align:center;padding:12px;border-radius:10px;font-weight:800;background:#c79a45;color:#1b1406">Back to the room</div>';
    card.innerHTML = h; card.style.display = 'block';
  }
  function exitStreet() { var P = v.P; if (studioId !== 'wolves-den-studio' && STUDIOS) applyStudio('wolves-den-studio'); P.x = P.back ? P.back.x : DOOR.x; P.z = P.back ? P.back.z : DOOR.z; P.room = null; P.goal = null; card.style.display = 'none'; }
  function enterWing() { var P = v.P; if (!built) interiorBuild(); P.room = ROOM_OLD; P.x = RX - 20; P.z = RZ + 11; P.goal = null; v.Z.yaw = 0; v.Z.zoom = 0.8; }

  // ---------- per-frame ----------
  var LOTB = [53.6, 70.4, -10.4, 2.35];
  var saved = null, lx = 0, lz = 0, doorsOn = false;
  function inSol(set, x, z) { for (var i = 0; i < set.SOL.length; i++) { var q = set.SOL[i]; if (x > q[0] && x < q[1] && z > q[2] && z < q[3]) return true; } return false; }
  function indoorOn() {
    if (saved) return;
    saved = { amb: app.scene.ambientLight.clone(), env: app.scene.envAtlas, ei: app.scene.skyboxIntensity, tm: v.cam.camera ? v.cam.camera.toneMapping : null, sun: null, si: 0 };
    var ds = app.root.find(function (e) { return e.light && e.light.type === 'directional' && e.enabled; }); if (ds.length) { saved.sun = ds[0]; saved.si = ds[0].light.intensity; }
  }
  function indoorTick() {
    app.scene.ambientLight = C('#6f6c68'); if (saved.sun) saved.sun.light.intensity = 0.0;
    var env = makeEnv(); if (env) { app.scene.envAtlas = env; app.scene.skyboxIntensity = 1.8; }
    if (v.cam.camera) v.cam.camera.toneMapping = pc.TONEMAP_ACES;
  }
  function indoorOff() {
    if (!saved) return; app.scene.ambientLight = saved.amb; app.scene.envAtlas = saved.env; if (saved.ei != null) app.scene.skyboxIntensity = saved.ei;
    if (v.cam.camera && saved.tm != null) v.cam.camera.toneMapping = saved.tm; if (saved.sun) saved.sun.light.intensity = saved.si; saved = null;
  }
  app.on('update', function () {
    if (!v) { v = window.__v; world = app.root.findByName('VilleWorld'); if (!v || !world) { v = null; return; } }
    var P = v.P, r = P.room, lab = '', fn = null, lab2 = '', fn2 = null;
    var inCR = !!r && r.n === ROOM_CR.n, inWG = !!r && r.n === ROOM_OLD.n;
    if (!inCR && !inWG) {
      if (fillL) fillL.enabled = false; hudClean(false);
      if (saved) { indoorOff(); if (GC) GC.enabled = false; if (WG) WG.enabled = false; CRS.lights.concat(WING.lights).forEach(function (l) { l.enabled = false; }); }
      card.style.display = 'none';
      var dd = Math.hypot(P.x - DOOR.x, P.z - DOOR.z);
      if (!facade && dd < 90) buildFacade();
      if (facade && !doorsOn && dd < 26) { doorsOn = true; put('door', FRONT, -0.66, 0, 5.5, 0); put('door', FRONT, 0.66, 0, 5.5, 0); }
      if (!r) { var bx = [LOTB].concat(window.__vsrSol || []); for (var bi = 0; bi < bx.length; bi++) if (P.x > bx[bi][0] && P.x < bx[bi][1] && P.z > bx[bi][2] && P.z < bx[bi][3]) { P.x = lx; P.z = lz; P.goal = null; break; } lx = P.x; lz = P.z; }
      if (!r && dd < 4.2) { lab = 'Enter Wolves Den'; fn = function () { P.back = { x: DOOR.x, z: DOOR.z }; crEnter(4.0, 2.6); }; }
    } else {
      indoorOn(); indoorTick(); hudClean(true);
      if (!fillL) { fillL = new pc.Entity('wdFill'); fillL.addComponent('light', { type: 'omni', color: C('#ffe9d2'), intensity: 0.4, range: 4.2, castShadows: false }); world.addChild(fillL); }
      fillL.enabled = true; fillL.setPosition(P.x, 2.6, P.z + 1.6);
      var set = inCR ? CRS : WING, other = inCR ? WING : CRS;
      if (inCR) { crBuild(); GC.enabled = true; if (WG) WG.enabled = false; } else { if (GC) GC.enabled = false; WG.enabled = true; }
      other.lights.forEach(function (l) { l.enabled = false; }); set.lights.forEach(function (l) { l.enabled = true; });
      var rx = inCR ? RX2 : RX, rz = inCR ? RZ2 : RZ;
      var x = P.x - rx, z = P.z - rz, ox = lx - rx, oz = lz - rz;
      if (lx && Math.abs(lx - rx) < 60 && Math.abs(lz - rz) < 60 && inSol(set, x, z)) { if (!inSol(set, x, oz)) z = oz; else if (!inSol(set, ox, z)) x = ox; else { x = ox; z = oz; } P.x = rx + x; P.z = rz + z; P.goal = null; }
      lx = P.x; lz = P.z; x = P.x - rx; z = P.z - rz;
      if (window.__wdStations) window.__wdStations.tick(P, v.Z.yaw, rx, rz, inWG);
      var cpos = v.cam && v.cam.getPosition ? v.cam.getPosition() : null;
      if (inCR) {
        if (cpos) { var cxl = cpos.x - RX2, czl = cpos.z - RZ2; if (ceilE) ceilE.enabled = cpos.y < CH - 0.1; GE.enabled = cxl < CW / 2 - 0.25; GW.enabled = cxl > -CW / 2 + 0.25; GS.enabled = czl < CD / 2 - 0.25; }
        if (card.style.display === 'none') {
          if (Math.hypot(x - 4.4, z - 2.6) < 1.7) { lab = 'Exit to street'; fn = exitStreet; }
          else if (Math.hypot(x + 4.4, z - 3.4) < 1.7) { lab = 'Live room, amp room, booth'; fn = enterWing; }
          else if ((Math.abs(x) < 2.6 && z < -0.5 && z > -2.1) || false) { lab = 'Use the console'; fn = consoleCard; lab2 = 'Open the TV screen'; fn2 = tvCard; }
          else if (Math.hypot(x - 3.6, z + 3.4) < 1.6) { lab = 'Pick your studio'; fn = studioCard; }
          else if (Math.hypot(x - 1.5, z - 4.0) < 1.6) { lab = 'Read the studio plaque'; fn = infoCard; }
        }
      } else {
        if (cpos) WALLS_cut(cpos, x, z);
        if (card.style.display === 'none') {
          if (Math.hypot(x + 11, z - 13.6) < 2.4) { lab = 'Back to main studio'; fn = function () { crEnter(-4.0, 3.4); }; }
          else if (Math.hypot(x + 9.6, z + 6) < 2.4) { lab = 'Use the console'; fn = consoleCard; }
          else if (Math.hypot(x - 4, z + 4.7) < 2.1) { lab = 'Play the drums'; fn = function () { openStation('WD-LIVE-DRUMS'); }; }
          else if (Math.hypot(x - 15.5, z + 5.9) < 2.0) { lab = 'Play the piano'; fn = function () { openStation('WD-LIVE-PIANO'); }; }
          else if (Math.hypot(x - 20.8, z + 1.2) < 2.0) { lab = 'Play the guitar or bass'; fn = function () { openStation('WD-LIVE-GUITARS'); }; }
          else if (Math.hypot(x - 16.2, z - 8.0) < 1.9) { lab = 'Use the vocal booth'; fn = function () { openStation('WD-BOOTH-MIC'); }; }
        }
      }
    }
    if (lab !== btn.lab || fn !== act) { act = fn; if (btn.textContent !== lab) btn.textContent = lab; btn.style.display = lab ? 'block' : 'none'; }
    if (fn2 !== act2 || lab2 !== btn2.textContent) { act2 = fn2; if (btn2.textContent !== lab2) btn2.textContent = lab2; btn2.style.display = lab2 ? 'block' : 'none'; }
  });
  function WALLS_cut(cpos, x, z) {
    var cx = cpos.x - RX, cz = cpos.z - RZ;
    WING.WALLS.forEach(function (w) { var pa = w.ax === 'z' ? z : x, ca = w.ax === 'z' ? cz : cx, pb = w.ax === 'z' ? x : z; var between = (pa < w.at && ca > w.at - 0.7) || (pa > w.at && ca < w.at + 0.7); w.e.enabled = !(between && pb > w.a - 1 && pb < w.b + 1); });
  }
})();
/* Menu button + panel: keyboard and screen-reader use (the shared Menu add-on is pointer-only; it is NOT edited, this only adds attributes and key handling).
   Enter/Space opens, Tab stays inside the panel, Escape closes, focus goes back to the Menu button. Skipped while a station card is open (the Menu is hidden then). */
(function () {
  'use strict';
  if (window.__wdMenuKeys) return; window.__wdMenuKeys = 1;
  var btn = null, ov = null, panel = null, wasOpen = false;
  function find() {
    ov = [].filter.call(document.querySelectorAll('body > div > div'), function (d) { return d.style.background.indexOf('rgba(4, 6, 12') === 0; })[0] || null;
    btn = ov ? [].filter.call(ov.parentNode.children, function (d) { return d !== ov && /Menu/.test(d.textContent) && d.style.pointerEvents === 'auto'; })[0] || null : null;
    panel = ov ? [].filter.call(ov.children, function (d) { return d.style.maxHeight; })[0] || null : null;
  }
  function tap(el) { el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); }
  function isOpen() { return !!ov && ov.style.display === 'block'; }
  function items() { return panel ? [].slice.call(panel.querySelectorAll('[data-i],[data-x]')) : []; }
  function decorate() {
    find(); if (!btn) return;
    btn.tabIndex = 0; btn.setAttribute('role', 'button'); btn.setAttribute('aria-label', 'Menu'); btn.setAttribute('aria-haspopup', 'dialog'); btn.setAttribute('aria-expanded', isOpen() ? 'true' : 'false');
    if (panel) { panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-label', 'Menu'); items().forEach(function (n) { n.tabIndex = 0; n.setAttribute('role', 'button'); }); }
    var open = isOpen();
    if (open && !wasOpen) { var it = items()[0]; if (it) it.focus({ preventScroll: true }); }
    if (!open && wasOpen && document.activeElement && panel && panel.contains(document.activeElement)) { try { btn.focus({ preventScroll: true }); } catch (e) {} }
    if (!open && wasOpen && (!document.activeElement || document.activeElement === document.body)) { try { btn.focus({ preventScroll: true }); } catch (e) {} }
    wasOpen = open;
  }
  document.addEventListener('keydown', function (e) {
    if (!btn || document.body.classList.contains('wd-modal')) return;
    var open = isOpen(), a = document.activeElement;
    if ((e.key === 'Enter' || e.key === ' ') && (a === btn || (open && panel && panel.contains(a)))) { e.preventDefault(); e.stopPropagation(); tap(a); setTimeout(decorate, 120); return; }
    if (!open) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); tap(btn); setTimeout(decorate, 120); return; }
    if (e.key === 'Tab') { var its = items(); if (!its.length) return; var i = its.indexOf(a), n = e.shiftKey ? (i <= 0 ? its.length - 1 : i - 1) : (i < 0 || i === its.length - 1 ? 0 : i + 1); e.preventDefault(); its[n].focus({ preventScroll: true }); }
  }, true);
  setInterval(decorate, 400);
})();
