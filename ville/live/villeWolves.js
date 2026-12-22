(function () {
  // WOLVES DEN STUDIO: a walk-in recording studio, built from textured 3D geometry. PRIVATE PREVIEW: not in manifest.json.
  // Street front on Main Street (south side, x 62), interior far off the map at (2000, 2000).
  // Spaces: lobby, control room, live room, amp room, vocal booth. Cutaway partitions, solid furniture, walkable doors.
  if (window.__vwd) return; window.__vwd = 1;
  var app = pc.app || pc.AppBase.getApplication(), v, world, G = null, built = false, facade = false;
  var TEX = (window.__VL || 'https://raw.githubusercontent.com/cscbuilders/client-sites/ville/ville/live/') + 'tex/wolves/';
  var FILL = 0.5;
  var RX = 2000, RZ = 2000, RW = 46, RD = 32, WH = 5.2;
  var DOOR = { x: 62, z: 4.4 }, LOT = { x: 62, z: -4 };
  var ROOM = { x: RX, z: RZ, w: RW, d: RD, n: 'Wolves Den Studio' };
  // The console opens the real Studio only when the owner approves it and the new app build is on phones. Until then: preview card.
  var CONSOLE_ROUTE = null; // later: '/backstage/demo-studio'
  var SOL = [], WALLS = [], lights = [], glassList = [];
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
    o = o || {}; var id = key + '|' + tx + '|' + ty + '|' + tint + '|' + (o.metal || 0) + (o.gloss || ''); if (mats[id]) return mats[id];
    var m = new pc.StandardMaterial(); m.diffuse = C(tint || '#ffffff'); m.useMetalness = true; m.metalness = o.metal || 0; m.gloss = o.gloss == null ? 0.5 : o.gloss;
    if (o.em) { m.emissive = C(o.em); m.emissiveIntensity = o.ei || 1; }
    else { var tc = C(tint || '#ffffff'); m.emissive = new pc.Color(tc.r * FILL, tc.g * FILL, tc.b * FILL); }
    if (key) {
      var c = texAsset(key + '_c'), n = texAsset(key + '_n'), r = texAsset(key + '_r');
      onTex(c, function (t) { m.diffuseMap = t; m.diffuseMapTiling.set(tx, ty); if (!o.em) { m.emissiveMap = t; m.emissiveMapTiling.set(tx, ty); } m.update(); });
      onTex(n, function (t) { m.normalMap = t; m.normalMapTiling.set(tx, ty); m.bumpiness = o.bump == null ? 0.8 : o.bump; m.update(); });
      onTex(r, function (t) { m.glossMap = t; m.glossMapChannel = 'r'; m.glossInvert = true; m.glossMapTiling.set(tx, ty); m.gloss = 1; m.update(); });
    }
    m.update(); mats[id] = m; return m;
  }
  var plain = {};
  function flat(c, o) {
    o = o || {}; var k = c + '|' + (o.em || '') + (o.metal || 0) + (o.gloss || '') + (o.op || ''); if (plain[k]) return plain[k];
    var m = new pc.StandardMaterial(); m.diffuse = C(c); m.useMetalness = true; m.metalness = o.metal || 0; m.gloss = o.gloss == null ? 0.4 : o.gloss;
    if (o.em) { m.emissive = C(o.em); m.emissiveIntensity = o.ei || 2; }
    else if (!o.op) { var fc = C(c); m.emissive = new pc.Color(fc.r * FILL, fc.g * FILL, fc.b * FILL); }
    if (o.op) { m.opacity = o.op; m.blendType = pc.BLEND_NORMAL; m.depthWrite = false; }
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
  function sol(x, z, w, d) { SOL.push([x - w / 2 - 0.35, x + w / 2 + 0.35, z - d / 2 - 0.35, z + d / 2 + 0.35]); }
  // wall along x (horizontal at z) or along z; visible slab plus solid; partition walls can be cut away from the camera side
  function wallX(z, x0, x1, mt, cut) { var w = x1 - x0, e = B('box', mt, (x0 + x1) / 2, WH / 2, z, w, WH, 0.3); sol((x0 + x1) / 2, z, w, 0.3); if (cut) WALLS.push({ e: e, ax: 'z', at: z, a: x0, b: x1 }); return e; }
  function wallZ(x, z0, z1, mt, cut) { var d = z1 - z0, e = B('box', mt, x, WH / 2, (z0 + z1) / 2, 0.3, WH, d); sol(x, (z0 + z1) / 2, 0.3, d); if (cut) WALLS.push({ e: e, ax: 'x', at: x, a: z0, b: z1 }); return e; }
  function light(x, y, z, col, inten, range) {
    var e = new pc.Entity(); e.addComponent('light', { type: 'omni', color: C(col), intensity: inten, range: range, castShadows: false });
    e.setLocalPosition(x, y, z); G.addChild(e); lights.push(e); return e;
  }
  function spot(x, z, col) { B('cylinder', flat('#000000', { em: col || '#ffb55a', ei: 3 }), x, WH - 0.08, z, 0.5, 0.05, 0.5); B('cylinder', BLACK(), x, WH - 0.2, z, 0.62, 0.22, 0.62); }

  // ---------- STREET FRONT ----------
  function buildFacade() {
    if (facade) return; facade = true;
    var F = new pc.Entity('WolvesDenFront'); world.addChild(F); F.setLocalPosition(LOT.x, 0, LOT.z);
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
    G = new pc.Entity('WolvesDenInterior'); world.addChild(G); G.setLocalPosition(RX, 0, RZ);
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
  }

  // ---------- UI ----------
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:8;user-select:none;-webkit-user-select:none;touch-action:none'; document.body.appendChild(ui);
  var btn = document.createElement('div'); btn.style.cssText = 'position:absolute;pointer-events:auto;right:10px;bottom:94px;background:#ffd23f;color:#111;border-radius:12px;padding:11px 15px;font-weight:800;font-size:16px;display:none;min-height:44px;box-sizing:border-box'; ui.appendChild(btn);
  var card = document.createElement('div'); card.style.cssText = 'position:absolute;pointer-events:auto;z-index:30;left:50%;top:50%;transform:translate(-50%,-50%);width:min(88vw,360px);max-height:calc(100% - 96px);overflow:auto;background:#0f1320;color:#fff;border:1px solid #c79a45;border-radius:16px;padding:16px;display:none'; ui.appendChild(card);
  card.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
  card.addEventListener('click', function (e) { if (e.target.dataset && e.target.dataset.x) card.style.display = 'none'; });
  var act = null;
  btn.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); if (act) { try { act(); } catch (er) { console.error('wd act', er); } } });
  function consoleCard() {
    var live = !!CONSOLE_ROUTE;
    card.innerHTML = '<div style="font-size:10px;font-weight:800;letter-spacing:1px;color:#c79a45">WOLVES DEN STUDIO &middot; CONTROL ROOM</div><div style="font-size:22px;font-weight:900;margin:6px 0">The console</div>' +
      '<div style="font-size:14px;line-height:1.45;opacity:.9">' + (live ? 'Your Studio session opens in the Center Stage HQ app.' : 'Studio sessions in the Center Stage HQ app are coming soon. This console is a preview: the real mixing happens in the app, not here.') + '</div>' +
      (live ? '<a href="cshq://open' + CONSOLE_ROUTE + '" data-cshq="' + CONSOLE_ROUTE + '" style="display:block;margin-top:14px;text-align:center;padding:14px;border-radius:10px;font-weight:900;background:#ffd23f;color:#111;text-decoration:none">Open the Studio in the CSHQ app</a>' : '<div style="margin-top:14px;text-align:center;padding:12px;border-radius:10px;font-weight:900;background:#27324a;color:#c9d0d6">Coming soon</div>') +
      '<div data-x="1" style="margin-top:10px;text-align:center;padding:12px;border-radius:10px;font-weight:800;background:#c79a45;color:#1b1406">Back to the room</div>';
    card.style.display = 'block';
  }
  function enter() { if (!v) return; var P = v.P; P.back = { x: DOOR.x, z: DOOR.z }; P.room = ROOM; P.x = RX - 11; P.z = RZ + RD / 2 - 2.6; P.goal = null; v.Z.yaw = 0; }
  function exit() { var P = v.P; P.x = P.back ? P.back.x : DOOR.x; P.z = P.back ? P.back.z : DOOR.z; P.room = null; P.goal = null; card.style.display = 'none'; }

  // ---------- per-frame ----------
  var LOTB = [53.6, 70.4, -10.4, 2.35];
  var savedAmb = null, sunE = null, sunI = 0, lx = 0, lz = 0, wasIn = false, camp = new pc.Vec3();
  function inSol(x, z) { for (var i = 0; i < SOL.length; i++) { var q = SOL[i]; if (x > q[0] && x < q[1] && z > q[2] && z < q[3]) return true; } return false; }
  app.on('update', function () {
    if (!v) { v = window.__v; world = app.root.findByName('VilleWorld'); if (!v || !world) { v = null; return; } }
    var P = v.P, r = P.room, lab = '', fn = null;
    if (!r || r.n !== ROOM.n) {
      if (wasIn) { wasIn = false; if (savedAmb) { app.scene.ambientLight = savedAmb; savedAmb = null; } if (sunE) { sunE.light.intensity = sunI; sunE = null; } lights.forEach(function (l) { l.enabled = false; }); if (G) G.enabled = false; }
      card.style.display = 'none';
      var dd = Math.hypot(P.x - DOOR.x, P.z - DOOR.z);
      if (!facade && dd < 90) buildFacade();
      if (!r) { if (P.x > LOTB[0] && P.x < LOTB[1] && P.z > LOTB[2] && P.z < LOTB[3]) { P.x = lx; P.z = lz; P.goal = null; } lx = P.x; lz = P.z; }
      if (!built && dd < 22) { texAsset('slat_c'); }
      if (!r && dd < 4.2) { lab = 'Enter Wolves Den'; fn = function () { interiorBuild(); G.enabled = true; lights.forEach(function (l) { l.enabled = true; }); wasIn = true; lx = RX - 11; lz = RZ + RD / 2 - 2.6; enter(); }; }
    } else {
      if (!built) interiorBuild();
      if (!savedAmb) { savedAmb = app.scene.ambientLight.clone(); }
      app.scene.ambientLight = C('#9a8f84');
      if (!sunE) { var ds = app.root.find(function (e) { return e.light && e.light.type === 'directional' && e.enabled; }); if (ds.length) { sunE = ds[0]; sunI = sunE.light.intensity; } }
      if (sunE) sunE.light.intensity = 0.8;
      if (!wasIn) { wasIn = true; G.enabled = true; lights.forEach(function (l) { l.enabled = true; }); lx = P.x; lz = P.z; }
      // collisions (slide along walls), room-local
      var x = P.x - RX, z = P.z - RZ, ox = lx - RX, oz = lz - RZ;
      if (inSol(x, z)) { if (!inSol(x, oz)) z = oz; else if (!inSol(ox, z)) x = ox; else { x = ox; z = oz; } P.x = RX + x; P.z = RZ + z; P.goal = null; }
      lx = P.x; lz = P.z; x = P.x - RX; z = P.z - RZ;
      // cutaway partitions between the camera and the player
      var cpos = v.cam && v.cam.getPosition ? v.cam.getPosition() : null;
      if (cpos) { var cx = cpos.x - RX, cz = cpos.z - RZ; WALLS.forEach(function (w) { var pa = w.ax === 'z' ? z : x, ca = w.ax === 'z' ? cz : cx, pb = w.ax === 'z' ? x : z, cb = w.ax === 'z' ? cx : cz; var between = (pa < w.at && ca > w.at - 0.7) || (pa > w.at && ca < w.at + 0.7); w.e.enabled = !(between && pb > w.a - 1 && pb < w.b + 1); }); }
      // context buttons
      if (card.style.display === 'none') {
        if (Math.hypot(x + 11, z - 13.6) < 2.4) { lab = 'Exit to street'; fn = exit; }
        else if (Math.hypot(x + 9.6, z + 6) < 2.4) { lab = 'Use the console'; fn = consoleCard; }
      }
    }
    if (lab !== btn.lab || fn !== act) { btn.lab = lab; act = fn; btn.textContent = lab; btn.style.display = lab ? 'block' : 'none'; }
  });
})();
