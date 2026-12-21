// THE VILLE - Nashville 3050. One script builds the town. Attach to the Root entity.
var Ville = pc.createScript('ville');
Ville.prototype.initialize = function () {
  var app = this.app, dev = app.graphicsDevice, self = this;
  var AV = window.__AV || 'https://previews.centerstagehq.app/the-ville/avatars/';
  this.entity.children.slice().forEach(function (c) { c.enabled = false; });
  var W = new pc.Entity('VilleWorld'); this.entity.addChild(W);
  var seed = 7; function R() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function C(h) { return new pc.Color().fromString(h); }
  function tex(w, h, fn, clamp) {
    var c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h);
    var t = new pc.Texture(dev, { mipmaps: true }); t.setSource(c); t.anisotropy = 4;
    t.addressU = t.addressV = clamp ? pc.ADDRESS_CLAMP_TO_EDGE : pc.ADDRESS_REPEAT; return t;
  }
  var MC = {};
  function mat(key, o) {
    if (key && MC[key]) return MC[key];
    var m = new pc.StandardMaterial(); o = o || {};
    m.diffuse = C(o.c || '#ffffff'); if (o.map) m.diffuseMap = o.map;
    if (o.tile) { m.diffuseMapTiling = new pc.Vec2(o.tile[0], o.tile[1]); if (o.emMap) m.emissiveMapTiling = new pc.Vec2(o.tile[0], o.tile[1]); }
    if (o.em) { m.emissive = C(o.em); m.emissiveIntensity = o.ei || 1; }
    if (o.emMap) { m.emissiveMap = o.emMap; if (!o.em) m.emissive = C('#ffffff'); m.emissiveIntensity = o.ei || 1; }
    m.useMetalness = true; m.metalness = o.metal || 0; m.gloss = o.gloss === undefined ? 0.25 : o.gloss;
    if (o.op !== undefined) { m.opacity = o.op; m.blendType = pc.BLEND_NORMAL; m.depthWrite = false; }
    if (o.cut) { m.opacityMap = o.cut; m.opacityMapChannel = 'a'; m.alphaTest = 0.4; m.cull = pc.CULLFACE_NONE; }
    if (o.unlit) { m.useLighting = false; }
    if (o.nofog) m.useFog = false;
    if (o.front) m.cull = pc.CULLFACE_FRONT;
    m.update(); if (key) MC[key] = m; return m;
  }
  var BG = app.batcher.addGroup('ville', false, 160);
  function add(type, m, x, y, z, sx, sy, sz, o) {
    o = o || {}; var e = new pc.Entity();
    e.addComponent('render', { type: type, material: m, castShadows: !!o.sh, receiveShadows: o.rs !== false });
    e.setLocalPosition(x, y, z); e.setLocalScale(sx, sy, sz);
    if (o.r) e.setLocalEulerAngles(o.r[0], o.r[1], o.r[2]);
    if (!o.dyn) e.render.batchGroupId = BG.id;
    (o.p || W).addChild(e); return e;
  }
  var S = []; function solid(x, z, w, d, h) { S.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, h: h }); }

  // ---------- textures ----------
  function brick(base, mortar) {
    return tex(256, 256, function (g) {
      g.fillStyle = mortar; g.fillRect(0, 0, 256, 256);
      for (var y = 0; y < 32; y++) for (var x = -1; x < 9; x++) {
        var v = 0.82 + R() * 0.3; g.globalAlpha = v > 1 ? 1 : v; g.fillStyle = base;
        g.fillRect(x * 32 + (y % 2) * 16 + 1, y * 8 + 1, 30, 6);
      }
      g.globalAlpha = 1;
      for (var r = 0; r < 2; r++) for (var c = 0; c < 3; c++) {
        var wx = 22 + c * 80, wy = 26 + r * 124; g.fillStyle = '#d9d2c4'; g.fillRect(wx - 5, wy - 6, 62, 92);
        g.fillStyle = '#1c2836'; g.fillRect(wx, wy, 52, 80); g.fillStyle = '#d9d2c4'; g.fillRect(wx + 24, wy, 4, 80); g.fillRect(wx, wy + 38, 52, 4);
      }
    });
  }
  var winGlow = tex(256, 256, function (g) {
    g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256);
    for (var r = 0; r < 2; r++) for (var c = 0; c < 3; c++) if (R() < 0.6) {
      g.fillStyle = R() < 0.5 ? '#ffc76a' : '#ffe2a8'; g.fillRect(22 + c * 80, 26 + r * 124, 52, 80);
    }
  });
  var glassT = tex(256, 256, function (g) {
    var gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#9cc4e8'); gr.addColorStop(1, '#5f8fbd'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#3c5f85'; for (var i = 0; i < 8; i++) { g.fillRect(i * 32, 0, 3, 256); g.fillRect(0, i * 32, 256, 3); }
  });
  var glassGlow = tex(256, 256, function (g) {
    g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256);
    for (var y = 0; y < 8; y++) for (var x = 0; x < 8; x++) if (R() < 0.22) { g.fillStyle = R() < 0.6 ? '#ffd58a' : '#8fe9ff'; g.fillRect(x * 32 + 5, y * 32 + 5, 25, 25); }
  });
  var shopT = tex(256, 128, function (g) {
    var gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#ffd89a'); gr.addColorStop(1, '#c9772e'); g.fillStyle = gr; g.fillRect(0, 0, 256, 128);
    g.fillStyle = 'rgba(60,30,10,.55)'; for (var i = 0; i < 5; i++) { g.fillRect(14 + i * 50, 30, 30, 6); g.fillRect(14 + i * 50, 62, 30, 6); g.fillRect(20 + i * 50, 76, 16, 44); }
    g.fillStyle = '#20242c'; g.fillRect(0, 0, 256, 6); g.fillRect(0, 122, 256, 6); for (var j = 0; j < 4; j++) g.fillRect(j * 85, 0, 5, 128);
  });
  var roadT = tex(128, 256, function (g) {
    g.fillStyle = '#4a4d56'; g.fillRect(0, 0, 128, 256);
    for (var i = 0; i < 900; i++) { g.fillStyle = R() < 0.5 ? '#555963' : '#42454d'; g.fillRect(R() * 128, R() * 256, 2, 2); }
    g.fillStyle = '#f2c14e'; g.fillRect(61, 20, 6, 90); g.fillStyle = '#39c6ff'; g.fillRect(4, 0, 3, 256); g.fillRect(121, 0, 3, 256);
  });
  var walkT = tex(128, 128, function (g) {
    g.fillStyle = '#9a9aa0'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#7c7c84'; g.lineWidth = 2;
    for (var i = 0; i <= 128; i += 64) { g.strokeRect(i, 0, 64, 64); g.strokeRect(i, 64, 64, 64); }
  });
  var grassT = tex(128, 128, function (g) {
    g.fillStyle = '#47793a'; g.fillRect(0, 0, 128, 128);
    for (var i = 0; i < 1400; i++) { g.fillStyle = ['#528a40', '#3f6e33', '#5c9447'][i % 3]; g.fillRect(R() * 128, R() * 128, 2, 3); }
  });
  function sign(text, col, sub) {
    return tex(512, 128, function (g) {
      g.fillStyle = '#0c0f18'; g.fillRect(0, 0, 512, 128); g.strokeStyle = col; g.lineWidth = 6; g.strokeRect(6, 6, 500, 116);
      g.textAlign = 'center'; g.textBaseline = 'middle'; var s = 70; g.font = '900 ' + s + 'px Georgia, serif';
      while (g.measureText(text).width > 460 && s > 20) { s -= 4; g.font = '900 ' + s + 'px Georgia, serif'; }
      g.shadowColor = col; g.shadowBlur = 22; g.fillStyle = col; g.fillText(text, 256, sub ? 52 : 66); g.fillStyle = '#fff'; g.shadowBlur = 8; g.fillText(text, 256, sub ? 52 : 66);
      if (sub) { g.font = '700 22px Arial'; g.fillStyle = '#e8eef7'; g.shadowBlur = 0; g.fillText(sub, 256, 104); }
    }, true);
  }

  // ---------- ground, roads ----------
  add('plane', mat('grass', { map: grassT, tile: [400, 400], gloss: 0.05 }), 0, 0, 0, 2400, 1, 2400);
  var ROADS = [];
  function road(x, z, w, len, alongX) {
    ROADS.push({ x: x, z: z, w: alongX ? len : w, d: alongX ? w : len });
    add('plane', mat('road' + Math.round(len), { map: roadT, tile: [1, len / 12], gloss: 0.45 }), x, 0.03, z, w, 1, len, alongX ? { r: [0, 90, 0] } : null);
    var sw = mat('walk', { map: walkT, tile: [1, 1], gloss: 0.15 });
    [-1, 1].forEach(function (s) {
      var o = (w / 2 + 1.5) * s;
      add('box', mat('walk' + Math.round(len), { map: walkT, tile: [1.5, len / 2], gloss: 0.15 }), alongX ? x : x + o, 0.09, alongX ? z + o : z, alongX ? len : 3, 0.18, alongX ? 3 : len);
    });
  }
  road(0, -15, 10, 170, false);   // Broadway
  road(40, 10, 10, 330, true);    // Main Street
  road(0, 70, 10, 60, false);     // South Broadway

  // ---------- buildings ----------
  var BR = [['#9b4a34', '#5a3a30'], ['#b0623f', '#6b4636'], ['#7d3b33', '#4c2c28'], ['#c9b89a', '#8d8068'], ['#5d6470', '#3a3f48']];
  var brickT = BR.map(function (b) { return brick(b[0], b[1]); });
  var PL = [];
  function panel(face, fx, fz, y, w, h, m, off, t) {
    t = t || 0.14;
    if (face === 'e' || face === 'w') return add('box', m, fx + (face === 'e' ? off : -off), y, fz, t, h, w);
    return add('box', m, fx, y, fz + (face === 's' ? off : -off), w, h, t);
  }
  function bld(name, cx, cz, w, d, h, face, col, o) {
    o = o || {}; var ex = (face === 'e' || face === 'w'), sx = ex ? d : w, sz = ex ? w : d, bi = Math.floor(R() * BR.length);
    add('box', mat('b' + bi + '_' + Math.round(w / 6) + '_' + Math.round(h / 5), { map: brickT[bi], emMap: winGlow, ei: 1.6, tile: [Math.max(1, Math.round(w / 6)), Math.max(1, Math.round(h / 5))], gloss: 0.12 }), cx, h / 2, cz, sx, h, sz, { sh: 1 });
    add('box', mat('cornice', { c: '#d8d2c6', gloss: 0.2 }), cx, h + 0.25, cz, sx + 0.7, 0.5, sz + 0.7, { sh: 1 });
    add('box', mat('roof', { c: '#2a2c32' }), cx, h + 0.7, cz, sx - 1, 0.5, sz - 1);
    solid(cx, cz, sx, sz, h);
    var fx = cx + (face === 'e' ? d / 2 : face === 'w' ? -d / 2 : 0), fz = cz + (face === 's' ? d / 2 : face === 'n' ? -d / 2 : 0);
    panel(face, fx, fz, 2.0, w - 1.6, 3.2, mat('shop', { c: '#000000', emMap: shopT, ei: 1.5, gloss: 0.8 }), 0.06);
    panel(face, fx, fz, 4.0, w - 0.8, 0.5, mat('aw' + col, { c: col, em: col, ei: 0.35 }), 0.7, 1.5);
    panel(face, fx, fz, 5.3, Math.min(w - 1, 10), 2.0, mat(null, { c: '#000000', emMap: sign(name, col, o.sub), ei: 2.2 }), 0.12);
    var dm = mat('door', { c: '#15181f', gloss: 0.6, metal: 0.4 });
    panel(face, fx, fz, 1.3, 1.6, 2.6, dm, 0.12);
    var px = fx + (face === 'e' ? 2.2 : face === 'w' ? -2.2 : 0), pz = fz + (face === 's' ? 2.2 : face === 'n' ? -2.2 : 0);
    PL.push({ n: name, x: px, z: pz, c: col });
    if (o.tower) {
      var th = o.tower, tx = cx + (face === 'e' ? -3 : face === 'w' ? 3 : 0), tz = cz + (face === 's' ? -3 : face === 'n' ? 3 : 0);
      add('box', mat('gl' + Math.round(th / 8), { map: glassT, emMap: glassGlow, ei: 0.9, tile: [2, Math.round(th / 8)], gloss: 0.7 }), tx, h + th / 2, tz, sx - 5, th, sz - 3, { sh: 1 });
      add('box', mat('crown' + col, { c: col, em: col, ei: 2.5 }), tx, h + th + 0.3, tz, sx - 4.5, 0.6, sz - 2.5);
    }
    return { x: px, z: pz };
  }
  var NEON = ['#ff4fa3', '#39c6ff', '#ffd23f', '#7dff8a', '#ff8a3d', '#b98cff'];
  var westN = ['Boots & Brims', 'The Honky-Tonk', 'Vinyl Barn', 'Neon Taco', 'Six String Supply', 'Songwriter Lounge'];
  var eastN = ['Broadway Boot Scoot', 'Hot Chicken 3050', 'Hat Bar', 'Steel Guitar Saloon', 'Moon Pie Diner', 'Ville Hotel'];
  var door = {};
  for (var i = 0; i < 6; i++) {
    var z = -12 - i * 13;
    door[westN[i]] = bld(westN[i], -14, z, 12, 12, 9 + Math.floor(R() * 3) * 2.5, 'e', NEON[i % 6], { tower: i % 2 ? 0 : 30 + R() * 40 });
    door[eastN[i]] = bld(eastN[i], 14, z, 12, 12, 9 + Math.floor(R() * 3) * 2.5, 'w', NEON[(i + 3) % 6], { tower: i % 2 ? 34 + R() * 40 : 0 });
  }
  var msS = [['Post Office', -62, '#39c6ff'], ['Arcade 3050', -46, '#b98cff'], ['Studio Row', -30, '#ff8a3d'], ['Rocket Diner', 30, '#ff4fa3'], ['CSHQ Merch', 46, '#ffd23f'], ['Strike City Bowl', 62, '#7dff8a']];
  msS.forEach(function (m) { door[m[0]] = bld(m[0], m[1], 24, 14, 12, 8, 'n', m[2]); });
  [['Band Aid Clinic', -30, '#7dff8a'], ['Tour Bus Depot', -46, '#ffd23f'], ['Volt Up Charging', 30, '#39c6ff'], ['Pop-Up Market', 46, '#ff8a3d']].forEach(function (m) { door[m[0]] = bld(m[0], m[1], -4, 14, 12, 8, 's', m[2]); });
  // skyline towers + skybridges
  for (var t = 0; t < 9; t++) {
    var tx = -72 + t * 18 + (R() - 0.5) * 6, tz = -112 - R() * 40, th = 50 + R() * 80, tw = 12 + R() * 8, nc = NEON[t % 6];
    if (Math.abs(tx) < 9) tx = 12;
    add('box', mat('gt' + Math.round(th / 8), { map: glassT, emMap: glassGlow, ei: 0.9, tile: [2, Math.round(th / 8)], gloss: 0.7 }), tx, th / 2, tz, tw, th, tw, { sh: 1 });
    add('box', mat('crown' + nc, { c: nc, em: nc, ei: 2.5 }), tx, th + 0.4, tz, tw + 0.4, 0.8, tw + 0.4); solid(tx, tz, tw, tw, th);
  }
  add('box', mat('bridge', { c: '#9fd8ff', em: '#39c6ff', ei: 0.6, gloss: 0.9, metal: 0.5 }), 0, 26, -38, 22, 2.2, 3);
  add('box', MC.bridge, 0, 34, -64, 22, 2.2, 3);
  // houses + trailer park
  for (var hh = 0; hh < 8; hh++) {
    var hx = 20 + (hh % 4) * 15, hz = 44 + Math.floor(hh / 4) * 20, hc = ['#e8dcc4', '#c7d9e8', '#e8c7c0', '#d4e8c7'][hh % 4];
    add('box', mat('h' + hc, { c: hc }), hx, 2, hz, 9, 4, 8, { sh: 1 }); add('box', mat('hroof', { c: '#4a3b35' }), hx, 4.6, hz, 10, 1.2, 9, { sh: 1 });
    add('box', MC.door, hx, 1.1, hz - 4.05, 1.2, 2.2, 0.1); add('box', mat('hwin', { c: '#000000', em: '#ffd89a', ei: 1.2 }), hx + 2.6, 2.2, hz - 4.05, 1.6, 1.4, 0.1); solid(hx, hz, 9, 8, 5);
    var px = -60 + (hh % 4) * 13, pz = 44 + Math.floor(hh / 4) * 18;
    add('box', mat('trl' + (hh % 3), { c: ['#dfe6ea', '#bfd7d2', '#e9dcb8'][hh % 3], gloss: 0.6, metal: 0.3 }), px, 1.7, pz, 9, 2.6, 3.4, { sh: 1 });
    add('box', mat('trls', { c: '#39c6ff', em: '#39c6ff', ei: 1.2 }), px, 1.2, pz - 1.72, 9, 0.12, 0.05); add('box', MC.hwin, px - 2, 2.1, pz - 1.72, 1.4, 0.9, 0.05); solid(px, pz, 9, 3.4, 3);
  }
  PL.push({ n: 'Ville Pines', x: -40, z: 38, c: '#7dff8a' }, { n: 'Midtown', x: 42, z: 36, c: '#e8dcc4' });
  add('box', mat(null, { c: '#000000', emMap: sign('VILLE PINES', '#7dff8a', 'trailer park'), ei: 2 }), -40, 4.2, 36, 9, 2.2, 0.2);
  add('cylinder', mat('pole', { c: '#3a3f48', metal: 0.6, gloss: 0.6 }), -44, 1.6, 36, 0.2, 3.2, 0.2); add('cylinder', MC.pole, -36, 1.6, 36, 0.2, 3.2, 0.2);

  // ---------- street props ----------
  var lampM = mat('lamp', { c: '#000000', em: '#ffe2a8', ei: 3 }), leafM = mat('leaf', { c: '#3f7d3a', gloss: 0.1 }), trunkM = mat('trunk', { c: '#5a4030' });
  function tree(x, z, s) { add('cylinder', trunkM, x, 1.2 * s, z, 0.35 * s, 2.4 * s, 0.35 * s, { sh: 1 }); add('sphere', leafM, x, 3.6 * s, z, 3.2 * s, 3.4 * s, 3.2 * s, { sh: 1 }); }
  function pine(x, z, s) { add('cylinder', trunkM, x, 1 * s, z, 0.4 * s, 2 * s, 0.4 * s); add('cone', mat('pine', { c: '#2f5e35' }), x, 5 * s, z, 3.4 * s, 7 * s, 3.4 * s, { sh: 1 }); }
  for (var l = 0; l < 14; l++) {
    var lz = -94 + l * 12;
    [-6.4, 6.4].forEach(function (lx) {
      if (Math.abs(lz - 10) < 7) return;
      add('cylinder', MC.pole, lx, 2.4, lz, 0.14, 4.8, 0.14); add('sphere', lampM, lx, 4.9, lz, 0.55, 0.55, 0.55);
      if (l % 2) tree(lx * 1.08, lz + 6, 0.8);
    });
  }
  for (var m2 = 0; m2 < 22; m2++) { var mx = -120 + m2 * 15; if (Math.abs(mx) > 9) { add('cylinder', MC.pole, mx, 2.4, 3.6, 0.14, 4.8, 0.14); add('sphere', lampM, mx, 4.9, 3.6, 0.55, 0.55, 0.55); } }
  // gig board
  var gb = { x: 7.2, z: -4 };
  add('box', mat(null, { c: '#000000', emMap: sign('GIG BOARD', '#ffd23f', 'real paid opportunities'), ei: 2.2 }), gb.x, 2.6, gb.z, 0.2, 2.2, 5); add('cylinder', MC.pole, gb.x, 0.8, gb.z - 2.2, 0.2, 1.6, 0.2); add('cylinder', MC.pole, gb.x, 0.8, gb.z + 2.2, 0.2, 1.6, 0.2);
  PL.push({ n: 'Gig Board', x: gb.x - 1, z: gb.z, c: '#ffd23f' });
  // monorail
  add('box', mat('beam', { c: '#cfd6de', gloss: 0.7, metal: 0.5 }), 0, 11, -47, 320, 0.8, 1.4, { sh: 1 });
  for (var p2 = -150; p2 <= 150; p2 += 30) add('cylinder', MC.beam, p2 === 0 ? 8.4 : p2, 5.3, -47, 1, 10.6, 1, { sh: 1 });
  var train = new pc.Entity(); W.addChild(train); train.setLocalPosition(0, 12.6, -47);
  for (var c2 = 0; c2 < 3; c2++) {
    add('capsule', mat('car', { c: '#f4f6f8', gloss: 0.9, metal: 0.4 }), (c2 - 1) * 9.4, 0, 0, 2.6, 9, 2.6, { r: [0, 0, 90], p: train, dyn: 1, sh: 1 });
    add('box', mat('carw', { c: '#000000', em: '#8fe9ff', ei: 1.8 }), (c2 - 1) * 9.4, 0.25, 0, 6.2, 0.7, 2.66, { p: train, dyn: 1 });
  }
  // hover pickups
  var trucks = [];
  function truck(col, x, z, dir) {
    var e = new pc.Entity(); W.addChild(e); e.setLocalPosition(x, 0.75, z);
    var bm = mat('tk' + col, { c: col, gloss: 0.92, metal: 0.7 });
    add('box', bm, 0, 0.35, 0, 2.1, 0.7, 4.8, { p: e, dyn: 1, sh: 1 }); add('box', bm, 0, 1.0, 0.5, 1.9, 0.75, 1.9, { p: e, dyn: 1, sh: 1 });
    add('box', mat('tkg', { c: '#101820', gloss: 0.95, metal: 0.8 }), 0, 1.05, 0.5, 1.94, 0.5, 1.7, { p: e, dyn: 1 });
    add('box', mat('tku', { c: '#000000', em: '#39c6ff', ei: 3 }), 0, -0.05, 0, 1.7, 0.08, 4.2, { p: e, dyn: 1 });
    add('box', mat('tkh', { c: '#000000', em: '#fff3d0', ei: 4 }), 0, 0.45, 2.42, 1.7, 0.14, 0.06, { p: e, dyn: 1 });
    add('box', mat('tkt', { c: '#000000', em: '#ff3040', ei: 3 }), 0, 0.45, -2.42, 1.7, 0.14, 0.06, { p: e, dyn: 1 });
    trucks.push({ e: e, dir: dir, x: x, t: R() * 6 });
  }
  truck('#c8322c', -2.4, 30, -1); truck('#e9e2d0', 2.4, -60, 1); truck('#2f6fd8', -2.4, -50, -1);
  // air taxis
  var taxis = []; for (var a = 0; a < 6; a++) taxis.push({ e: add('sphere', mat('taxi', { c: '#000000', em: '#fff3d0', ei: 4 }), 0, 0, 0, 1.4, 0.7, 2.4, { dyn: 1 }), o: R() * 400, y: 40 + R() * 30, z: -40 - R() * 90, s: (R() < 0.5 ? 1 : -1) * (14 + R() * 10) });

  // ---------- fairgrounds, countryside, lake ----------
  var fw = new pc.Entity(); W.addChild(fw); fw.setLocalPosition(-110, 17, -40);
  add('torus', mat('fw', { c: '#000000', em: '#ff4fa3', ei: 2.2 }), 0, 0, 0, 30, 6, 30, { r: [90, 0, 0], p: fw, dyn: 1 });
  for (var s2 = 0; s2 < 8; s2++) {
    add('box', MC.beam, 0, 0, 0, 0.3, 29, 0.3, { r: [0, 0, s2 * 22.5], p: fw, dyn: 1 });
    add('box', mat('cab' + (s2 % 3), { c: NEON[s2 % 6], em: NEON[s2 % 6], ei: 0.6 }), Math.cos(s2 * 0.785) * 14.5, Math.sin(s2 * 0.785) * 14.5, 0, 2.2, 2.2, 2.2, { p: fw, dyn: 1 });
  }
  add('box', MC.beam, -110, 8.5, -38.6, 1, 17, 1, { r: [0, 0, 14] }); add('box', MC.beam, -110, 8.5, -41.4, 1, 17, 1, { r: [0, 0, -14] });
  add('box', mat('stage', { c: '#2a2c32' }), -95, 1, -62, 18, 2, 10, { sh: 1 }); add('box', mat(null, { c: '#000000', emMap: sign('FAIRGROUNDS STAGE', '#ff8a3d'), ei: 2.2 }), -95, 7, -66.8, 18, 4, 0.3); solid(-95, -62, 18, 10, 2);
  PL.push({ n: 'Fairgrounds', x: -100, z: -30, c: '#ff8a3d' });
  for (var f = 0; f < 6; f++) add('plane', mat('field' + (f % 3), { c: ['#c9b458', '#6da24a', '#8a6a3a'][f % 3], gloss: 0.05 }), 105 + (f % 3) * 26, 0.04, -40 - Math.floor(f / 3) * 34, 24, 1, 30);
  [[110, 40], [140, 52]].forEach(function (b) {
    add('box', mat('barn', { c: '#a8322a' }), b[0], 4, b[1], 12, 8, 16, { sh: 1 }); add('box', mat('hroof', {}), b[0], 8.8, b[1], 13, 1.6, 17, { sh: 1 });
    add('box', mat('barnw', { c: '#f2ede2' }), b[0], 2.6, b[1] - 8.05, 4, 5.2, 0.1); add('cylinder', mat('silo', { c: '#c9d0d6', metal: 0.7, gloss: 0.7 }), b[0] + 9, 6, b[1], 5, 12, 5, { sh: 1 }); solid(b[0], b[1], 12, 16, 8); solid(b[0] + 9, b[1], 5, 5, 12);
  });
  PL.push({ n: 'Countryside', x: 118, z: 20, c: '#c9b458' });
  var LK = { x: 250, z: -10, r: 62 };
  add('cylinder', mat('lake', { c: '#2f7fb8', gloss: 0.97, metal: 0.3, em: '#0e3a5c', ei: 0.4 }), LK.x, 0.06, LK.z, LK.r * 2, 0.1, LK.r * 2);
  add('box', mat('dock', { c: '#8a6a48' }), LK.x - LK.r - 2, 0.5, LK.z, 26, 0.3, 4, { sh: 1 });
  add('box', mat(null, { c: '#000000', emMap: sign('VILLE LAKE', '#39c6ff', 'marina + hydrofoils'), ei: 2 }), LK.x - LK.r - 16, 3.4, LK.z + 6, 8, 2, 0.2);
  PL.push({ n: 'Ville Lake', x: LK.x - LK.r - 14, z: LK.z, c: '#39c6ff' });
  var boats = []; for (var b2 = 0; b2 < 3; b2++) { var be = new pc.Entity(); W.addChild(be); add('box', mat('boat', { c: '#f4f6f8', gloss: 0.9 }), 0, 0.9, 0, 2, 0.8, 5.4, { p: be, dyn: 1 }); add('box', MC.tku, 0, 0.4, 0, 1.2, 0.1, 4.4, { p: be, dyn: 1 }); boats.push({ e: be, a: b2 * 2.1, r: 22 + b2 * 13 }); }
  add('box', mat('cabin', { c: '#7a5236' }), LK.x - 30, 2.2, LK.z - LK.r - 22, 9, 4.4, 8, { sh: 1 }); add('box', MC.hroof, LK.x - 30, 5, LK.z - LK.r - 22, 10, 1.3, 9); solid(LK.x - 30, LK.z - LK.r - 22, 9, 8, 5);
  for (var tr = 0; tr < 70; tr++) {
    var ax = -330 + R() * 700, az = -330 + R() * 700;
    var bad = (Math.abs(ax) < 90 && az > -150 && az < 95) || Math.hypot(ax - LK.x, az - LK.z) < LK.r + 6 || (ax > 85 && ax < 175 && az < 70 && az > -95) || Math.abs(az - 10) < 9 || (ax < -80 && ax > -135 && az < -20 && az > -72);
    if (!bad) { (tr % 2 ? pine : tree)(ax, az, 1 + R() * 0.8); solid(ax, az, 1, 1, 6); }
  }
  for (var hl = 0; hl < 26; hl++) { var an = hl / 26 * 6.283, hr = 470 + R() * 60; add('cone', mat('hill' + (hl % 2), { c: hl % 2 ? '#4a7a44' : '#3f6c40', gloss: 0.02 }), Math.cos(an) * hr, 38 + R() * 30, Math.sin(an) * hr, 230, 90 + R() * 70, 230); }

  // ---------- interiors ----------
  var ROOMS = {};
  function room(key, ix, wall, floor, title, col) {
    var iz = 900, w = 22, d = 18, h = 7, g = new pc.Entity(); W.addChild(g);
    add('box', mat('fl' + key, { c: floor, gloss: 0.5 }), ix, 0, iz, w + 60, 0.2, d + 60, { p: g, dyn: 1 }); add('box', mat('ceil', { c: '#1a1c22' }), ix, h + 0.1, iz, w + 60, 0.2, d + 60, { p: g, dyn: 1 });
    var wm = mat('wl' + key, { c: wall });
    add('box', wm, ix, h / 2, iz - d / 2, w, h, 0.3, { p: g, dyn: 1 }); add('box', wm, ix - w / 2, h / 2, iz, 0.3, h, d, { p: g, dyn: 1 }); add('box', wm, ix + w / 2, h / 2, iz, 0.3, h, d, { p: g, dyn: 1 });
    add('box', mat(null, { c: '#000000', emMap: sign(title, col), ei: 2.4 }), ix, 5.2, iz - d / 2 + 0.3, 10, 2.2, 0.1, { p: g, dyn: 1 });
    for (var i = 0; i < 4; i++) add('sphere', lampM, ix - 7.5 + i * 5, 6.2, iz - 2, 0.5, 0.5, 0.5, { p: g, dyn: 1 });
    add('box', mat('exit', { c: '#000000', em: '#7dff8a', ei: 2 }), ix, 0.12, iz + d / 2 - 1, 3, 0.04, 1.4, { p: g, dyn: 1 });
    ROOMS[key] = { x: ix, z: iz, w: w, d: d, g: g }; return g;
  }
  var wood = mat('wood', { c: '#6b4426', gloss: 0.4 }), g1 = room('honky', 600, '#5a2f24', '#4a3020', 'THE HONKY-TONK', '#ff4fa3');
  add('box', wood, 600, 0.5, 893.5, 10, 1, 4, { p: g1, dyn: 1 }); add('box', wood, 592, 0.6, 902, 1.4, 1.2, 9, { p: g1, dyn: 1 });
  for (var st = 0; st < 5; st++) add('cylinder', mat('stool', { c: '#b0342c' }), 593.6, 0.4, 898.6 + st * 1.7, 0.6, 0.8, 0.6, { p: g1, dyn: 1 });
  add('cylinder', MC.pole, 600, 1.9, 893, 0.08, 1.8, 0.08, { p: g1, dyn: 1 }); add('sphere', mat('mic', { c: '#d9dde2', metal: 0.9, gloss: 0.8 }), 600, 2.9, 893, 0.3, 0.3, 0.3, { p: g1, dyn: 1 });
  for (var tb = 0; tb < 4; tb++) add('cylinder', wood, 603 + (tb % 2) * 4, 0.5, 900 + Math.floor(tb / 2) * 4, 1.8, 1, 1.8, { p: g1, dyn: 1 });
  var g2 = room('merch', 660, '#e9e4d8', '#b8b2a6', 'CSHQ MERCH', '#ffd23f');
  add('box', mat('case', { c: '#22252c', metal: 0.6, gloss: 0.6 }), 660, 0.6, 894.5, 8, 1.2, 1.6, { p: g2, dyn: 1 }); add('box', MC.trls, 660, 1.22, 894.5, 8, 0.05, 1.6, { p: g2, dyn: 1 });
  [-9.6, 9.6].forEach(function (rx) { add('box', MC.pole, 660 + rx, 3, 900, 0.3, 0.12, 12, { p: g2, dyn: 1 }); add('box', mat('shelf', { c: '#f6f3ec' }), 660 + rx, 1.2, 900, 0.9, 0.12, 12, { p: g2, dyn: 1 }); });

  // ---------- sky, light, camera ----------
  var skyM = mat(null, { c: '#000000', unlit: 1, nofog: 1, front: 1 }); skyM.emissive = C('#ffffff');
  var sky = add('sphere', skyM, 0, 0, 0, 2200, 2200, 2200, { dyn: 1, rs: false });
  var sun = new pc.Entity(); sun.addComponent('light', { type: 'directional', castShadows: true, shadowDistance: 110, shadowResolution: 2048, numCascades: 2, shadowBias: 0.3, normalOffsetBias: 0.06 }); W.addChild(sun);
  var cam = new pc.Entity('VilleCam'); cam.addComponent('camera', { fov: 62, nearClip: 0.3, farClip: 2600, clearColor: C('#9ccaf2') });
  cam.camera.toneMapping = pc.TONEMAP_ACES; cam.camera.gammaCorrection = pc.GAMMA_SRGB; W.addChild(cam);
  var LOOKS = [
    { n: 'Golden Hour', sky: ['#2c6fd8', '#9ccaf2', '#ffd7a6'], sun: '#ffd2a0', si: 2.3, rot: [38, 215, 0], amb: '#b9c0d2', fog: '#f0cfa8', ex: 1.0 },
    { n: 'Clean City', sky: ['#1f66d6', '#7db8f2', '#dcefff'], sun: '#ffffff', si: 2.6, rot: [62, 160, 0], amb: '#c2cad8', fog: '#cfe4f7', ex: 1.0 },
    { n: 'Night Drive', sky: ['#05060f', '#141a3a', '#3a2a5c'], sun: '#8fa6ff', si: 0.35, rot: [50, 200, 0], amb: '#4a5278', fog: '#1a1c38', ex: 1.25 }];
  var look = 0;
  function setLook(i) {
    look = i; var L = LOOKS[i];
    skyM.emissiveMap = tex(8, 256, function (g) { var gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, L.sky[0]); gr.addColorStop(0.42, L.sky[1]); gr.addColorStop(0.52, L.sky[2]); gr.addColorStop(1, L.sky[2]); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); }, true); skyM.update();
    sun.light.color = C(L.sun); sun.light.intensity = L.si; sun.setLocalEulerAngles(L.rot[0], L.rot[1], L.rot[2]);
    app.scene.ambientLight = C(L.amb); app.scene.exposure = L.ex;
    var fg = app.scene.fog; if (fg && typeof fg === 'object') { fg.type = pc.FOG_LINEAR; fg.color = C(L.fog); } else { app.scene.fog = pc.FOG_LINEAR; app.scene.fogColor = C(L.fog); }
  }
  setLook(0);

  // ---------- avatars ----------
  var NASH = 'data:image/webp;base64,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';
  var AVN = ['nash', 'cj', 'vinny', 'sylas', 'hazy', 'jagger', 'harley', 'ratilla'], AVM = {};
  function avMat(n) {
    if (AVM[n]) return AVM[n];
    var t = tex(64, 128, function (g) { g.fillStyle = '#2a3140'; g.beginPath(); g.arc(32, 22, 14, 0, 7); g.fill(); g.fillRect(16, 38, 32, 54); g.fillRect(18, 92, 12, 34); g.fillRect(34, 92, 12, 34); }, true);
    var m = mat(null, { c: '#000000', emMap: t, ei: 1, cut: t }); m.asp = 0.5; AVM[n] = m;
    var im = new Image(); im.crossOrigin = 'anonymous';
    im.onload = function () { var tt = new pc.Texture(dev, { mipmaps: true }); tt.setSource(im); tt.addressU = tt.addressV = pc.ADDRESS_CLAMP_TO_EDGE; m.emissiveMap = tt; m.opacityMap = tt; m.asp = im.width / im.height; m.update(); (m.users || []).forEach(function (u) { u.q.setLocalScale(u.h * m.asp, 1, u.h); }); };
    im.onerror = function () { m.fail = 1; }; im.src = (n === 'nash' && NASH) || (window.VILLE_AV && window.VILLE_AV[n]) || (AV + n + '.png'); return m;
  }
  function person(n, h) {
    var e = new pc.Entity(), m = avMat(n); W.addChild(e);
    var q = add('plane', m, 0, h / 2, 0, h * m.asp, 1, h, { r: [90, 0, 0], p: e, dyn: 1, rs: false }); (m.users = m.users || []).push({ q: q, h: h });
    var sh = add('cylinder', mat('blob', { c: '#000000', op: 0.35 }), 0, 0.05, 0, 0.9, 0.01, 0.9, { p: e, dyn: 1, rs: false });
    return { e: e, q: q, n: n, h: h, set: function (nn) { var mm = avMat(nn); q.render.material = mm; q.setLocalScale(h * mm.asp, 1, h); (mm.users = mm.users || []).push({ q: q, h: h }); this.n = nn; } };
  }
  var me = person('nash', 1.9), P = { x: 2.5, z: 24, goal: null, dance: 0, walk: 0, room: null, back: null };
  var npcs = [];
  for (var n2 = 0; n2 < 12; n2++) { var np = person(AVN[1 + n2 % 7], 1.8); npcs.push({ p: np, x: (n2 % 2 ? 6.6 : -6.6) + (R() - 0.5), z: -85 + R() * 110, d: R() < 0.5 ? 1 : -1, s: 0.9 + R() * 0.8, w: R() * 6 }); }

  // ---------- UI ----------
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:5;user-select:none;-webkit-user-select:none;touch-action:none';
  document.body.appendChild(ui); this.ui = ui;
  function el(css, html, fn) { var d = document.createElement('div'); d.style.cssText = 'position:absolute;pointer-events:auto;' + css; d.innerHTML = html || ''; if (fn) d.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); ev.preventDefault(); fn(ev); }); ui.appendChild(d); return d; }
  var BTN = 'background:rgba(12,15,24,.72);color:#fff;border:1px solid rgba(255,255,255,.25);border-radius:12px;padding:9px 13px;font-weight:700;font-size:14px;';
  el('left:50%;top:10px;transform:translateX(-50%);color:#fff;font-weight:900;letter-spacing:3px;font-size:15px;text-shadow:0 0 10px #ff4fa3;pointer-events:none', 'THE VILLE');
  var lookB = [0, 1, 2].map(function (i) { return el(BTN + 'left:' + (10 + i * 46) + 'px;top:10px;', 'ABC'[i], function () { setLook(i); paint(); }); });
  function paint() { lookB.forEach(function (b, i) { b.style.background = i === look ? '#ffd23f' : 'rgba(12,15,24,.72)'; b.style.color = i === look ? '#111' : '#fff'; }); }
  paint();
  el(BTN + 'right:10px;top:150px;font-size:20px;', '+', function () { Z.zoom = Math.max(0.4, Z.zoom * 0.7); });
  el(BTN + 'right:10px;top:200px;font-size:20px;', '&minus;', function () { Z.zoom = Math.min(26, Z.zoom * 1.45); });
  el(BTN + 'left:10px;bottom:28px;', 'Dance', function () { P.dance = 4.5; P.goal = null; });
  el(BTN + 'left:10px;bottom:78px;', 'Avatar', function () { var i = AVN.indexOf(me.n); for (var k = 0; k < AVN.length; k++) { i = (i + 1) % AVN.length; if (!avMat(AVN[i]).fail) break; } me.set(AVN[i]); toast('You are ' + AVN[i].toUpperCase()); });
  var actB = el(BTN + 'right:10px;bottom:40px;background:#ffd23f;color:#111;font-size:16px;display:none;', '', function () { if (actB.z) actB.z.act(); });
  var tst = el('left:50%;top:44px;transform:translateX(-50%);' + BTN + 'display:none;pointer-events:none;white-space:nowrap');
  var tT = 0; function toast(s) { tst.innerHTML = s; tst.style.display = 'block'; tT = 2.4; }
  var card = el('left:50%;top:50%;transform:translate(-50%,-50%);width:min(86vw,360px);background:#0f1320;color:#fff;border:1px solid #39c6ff;border-radius:16px;padding:18px;display:none;');
  function show(title, tag, tagCol, body) { card.innerHTML = '<div style="font-size:11px;font-weight:800;letter-spacing:1px;color:' + tagCol + '">' + tag + '</div><div style="font-size:20px;font-weight:900;margin:6px 0">' + title + '</div><div style="font-size:14px;line-height:1.45;opacity:.9">' + body + '</div><div id="vclose" style="' + BTN + 'position:static;margin-top:14px;text-align:center;background:#39c6ff;color:#04121c">Close</div>'; card.style.display = 'block'; }
  card.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); if (ev.target.id === 'vclose') card.style.display = 'none'; });
  // joystick
  var joy = el('left:50%;bottom:26px;width:116px;height:116px;margin-left:-58px;border-radius:50%;background:rgba(12,15,24,.45);border:2px solid rgba(255,255,255,.35);');
  var knob = document.createElement('div'); knob.style.cssText = 'position:absolute;left:33px;top:33px;width:50px;height:50px;border-radius:50%;background:rgba(255,255,255,.85);pointer-events:none'; joy.appendChild(knob);
  var J = { x: 0, y: 0, id: null };
  function jmove(ev) { var r = joy.getBoundingClientRect(), dx = ev.clientX - r.left - 58, dy = ev.clientY - r.top - 58, l = Math.hypot(dx, dy), k = l > 44 ? 44 / l : 1; dx *= k; dy *= k; J.x = dx / 44; J.y = dy / 44; knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; }
  joy.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); ev.preventDefault(); J.id = ev.pointerId; joy.setPointerCapture(ev.pointerId); jmove(ev); P.goal = null; P.dance = 0; });
  joy.addEventListener('pointermove', function (ev) { if (ev.pointerId === J.id) jmove(ev); });
  function jend(ev) { if (ev.pointerId === J.id) { J.id = null; J.x = J.y = 0; knob.style.transform = ''; } }
  joy.addEventListener('pointerup', jend); joy.addEventListener('pointercancel', jend);
  // minimap
  var mini = document.createElement('canvas'); mini.width = mini.height = 220; mini.style.cssText = 'position:absolute;right:10px;top:10px;width:110px;height:110px;border-radius:50%;border:2px solid rgba(255,255,255,.5);background:#274a2c'; ui.appendChild(mini);
  function drawMini() {
    var g = mini.getContext('2d'), s = 220 / 300, cx = P.room ? 0 : P.x, cz = P.room ? 0 : P.z; g.fillStyle = '#35603a'; g.fillRect(0, 0, 220, 220);
    function X(x) { return 110 + (x - cx) * s; } function Y(z) { return 110 + (z - cz) * s; }
    g.fillStyle = '#2f7fb8'; g.beginPath(); g.arc(X(LK.x), Y(LK.z), LK.r * s, 0, 7); g.fill();
    g.fillStyle = '#3a3d45'; ROADS.forEach(function (r) { g.fillRect(X(r.x - r.w / 2), Y(r.z - r.d / 2), r.w * s, r.d * s); });
    g.fillStyle = '#8a7f76'; S.forEach(function (b) { if (b.h > 2.5) g.fillRect(X(b.x0), Y(b.z0), (b.x1 - b.x0) * s, (b.z1 - b.z0) * s); });
    PL.forEach(function (p) { g.fillStyle = p.c; g.beginPath(); g.arc(X(p.x), Y(p.z), 4, 0, 7); g.fill(); });
    g.fillStyle = '#fff'; g.beginPath(); g.arc(110, 110, 6, 0, 7); g.fill(); g.fillStyle = '#ff3040'; g.font = '900 22px Arial'; g.textAlign = 'center'; g.fillText('N', 110, 24);
  }

  // ---------- zones ----------
  var ZN = [];
  function enter(key, from) { var r = ROOMS[key]; P.back = { x: from.x, z: from.z }; P.room = r; P.x = r.x; P.z = r.z + r.d / 2 - 3; P.goal = null; Z.yaw = 0; }
  ZN.push({ x: door['The Honky-Tonk'].x, z: door['The Honky-Tonk'].z, r: 4, label: 'Enter Honky-Tonk', act: function () { enter('honky', door['The Honky-Tonk']); } });
  ZN.push({ x: door['CSHQ Merch'].x, z: door['CSHQ Merch'].z, r: 4, label: 'Enter CSHQ Merch', act: function () { enter('merch', door['CSHQ Merch']); } });
  ZN.push({ x: gb.x - 1, z: gb.z, r: 4.5, label: 'Read Gig Board', act: function () { show('Gig Board', '$ REAL PAID OPPORTUNITY &middot; PREVIEW', '#ffd23f', 'Sub requests, session work and gigs from Center Stage HQ will show here once the board is connected to the real app. Nothing posts or pays from this preview.'); } });
  ['honky', 'merch'].forEach(function (k) { var r = ROOMS[k]; ZN.push({ room: r, x: r.x, z: r.z + r.d / 2 - 1, r: 2.6, label: 'Exit to street', act: function () { P.x = P.back.x; P.z = P.back.z; P.room = null; P.goal = null; } }); });
  ZN.push({ room: ROOMS.merch, x: 660, z: 896.6, r: 3.2, label: 'Browse Merch', act: function () { show('CSHQ Merch', 'NOT AVAILABLE YET', '#ff8a3d', 'The official CSHQ Merch store is not published yet, so there are no real products to show. Nothing here is invented.'); } });
  ZN.push({ room: ROOMS.honky, x: 600, z: 896.5, r: 3, label: 'Sell merch (job)', act: function () { show('Merch table shift', '&#9654; IN-GAME JOB', '#39c6ff', 'In-game jobs earn Ville cash only. This one is not wired up yet.'); } });

  // ---------- input ----------
  var Z = { yaw: 0, pitch: 0.2, zoom: 1 }, ptr = {}, pinch = 0, cv = dev.canvas;
  cv.style.touchAction = 'none';
  function down(ev) { ptr[ev.pointerId] = { x: ev.clientX, y: ev.clientY, sx: ev.clientX, sy: ev.clientY, t: Date.now() }; pinch = 0; }
  function move(ev) {
    var p = ptr[ev.pointerId]; if (!p) return; var ids = Object.keys(ptr);
    if (ids.length === 2) { var a = ptr[ids[0]], b = ptr[ids[1]]; p.x = ev.clientX; p.y = ev.clientY; var dd = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) Z.zoom = Math.min(26, Math.max(0.4, Z.zoom * pinch / dd)); pinch = dd; return; }
    Z.yaw -= (ev.clientX - p.x) * 0.006; Z.pitch = Math.min(1.2, Math.max(-0.25, Z.pitch + (ev.clientY - p.y) * 0.005)); p.x = ev.clientX; p.y = ev.clientY;
  }
  function up(ev) {
    var p = ptr[ev.pointerId]; delete ptr[ev.pointerId]; pinch = 0; if (!p) return;
    if (Math.hypot(ev.clientX - p.sx, ev.clientY - p.sy) < 9 && Date.now() - p.t < 450 && card.style.display === 'none') {
      var a = new pc.Vec3(), b = new pc.Vec3(); cam.camera.screenToWorld(ev.clientX, ev.clientY, 0.3, a); cam.camera.screenToWorld(ev.clientX, ev.clientY, 500, b);
      if (b.y < a.y) { var k = a.y / (a.y - b.y); P.goal = { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k }; P.dance = 0; }
    }
  }
  cv.addEventListener('pointerdown', down); window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', function (ev) { Z.zoom = Math.min(26, Math.max(0.4, Z.zoom * (ev.deltaY > 0 ? 1.12 : 0.9))); });
  var keys = {}; window.addEventListener('keydown', function (e) { keys[e.key.toLowerCase()] = 1; }); window.addEventListener('keyup', function (e) { keys[e.key.toLowerCase()] = 0; });

  function blocked(x, z) {
    if (P.room) { var r = P.room; return x < r.x - r.w / 2 + 0.8 || x > r.x + r.w / 2 - 0.8 || z < r.z - r.d / 2 + 0.8 || z > r.z + r.d / 2 - 0.4; }
    if (Math.hypot(x - LK.x, z - LK.z) < LK.r - 1 && !(Math.abs(z - LK.z) < 2 && x < LK.x - LK.r + 12)) return true;
    if (Math.hypot(x, z) > 440) return true;
    for (var i = 0; i < S.length; i++) { var s = S[i]; if (x > s.x0 - 0.5 && x < s.x1 + 0.5 && z > s.z0 - 0.5 && z < s.z1 + 0.5) return true; }
    return false;
  }
  var clock = 0, miniT = 0, tp = new pc.Vec3();
  this.tick = function (dt) {
    dt = Math.min(dt, 0.05); clock += dt;
    // move
    var mx = J.x + (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0), my = J.y + (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0), vx = 0, vz = 0, sp = 6.5;
    if (Math.hypot(mx, my) > 0.12) { var sy = Math.sin(Z.yaw), cy = Math.cos(Z.yaw); vx = (mx * cy + my * sy) * sp; vz = (-mx * sy + my * cy) * sp; P.goal = null; }
    else if (P.goal) { var gx = P.goal.x - P.x, gz = P.goal.z - P.z, gl = Math.hypot(gx, gz); if (gl < 0.4) P.goal = null; else { vx = gx / gl * sp; vz = gz / gl * sp; } }
    var moving = Math.hypot(vx, vz) > 0.2;
    if (moving) { var nx = P.x + vx * dt, nz = P.z + vz * dt, hit = 0; if (!blocked(nx, P.z)) P.x = nx; else hit++; if (!blocked(P.x, nz)) P.z = nz; else hit++; if (hit === 2) P.goal = null; P.walk += dt * 10; P.dance = 0; }
    var bob = moving ? Math.abs(Math.sin(P.walk)) * 0.12 : 0, tilt = moving ? Math.sin(P.walk) * 4 : 0;
    if (P.dance > 0) { P.dance -= dt; bob = Math.abs(Math.sin(clock * 9)) * 0.35; tilt = Math.sin(clock * 9) * 16; }
    me.e.setLocalPosition(P.x, bob, P.z);
    // camera
    var indoor = !!P.room, zm = indoor ? Math.min(Z.zoom, 1.1) : Z.zoom, dist = (indoor ? 7 : 8.5) * zm, pt = Math.min(1.45, Math.max(indoor ? 0.18 : -0.25, Z.pitch) + Math.max(0, Math.min(1, (zm - 1.6) / 8)) * 1.25);
    var cx = Math.sin(Z.yaw) * Math.cos(pt), cyy = Math.sin(pt), cz = Math.cos(Z.yaw) * Math.cos(pt), ty = 1.7, d2 = dist;
    if (!indoor) for (var st = 1; st <= 10; st++) { var q = dist * st / 10, qx = P.x + cx * q, qy = ty + cyy * q, qz = P.z + cz * q, in2 = 0; for (var i = 0; i < S.length; i++) { var s = S[i]; if (qy < s.h + 1 && qx > s.x0 - 0.4 && qx < s.x1 + 0.4 && qz > s.z0 - 0.4 && qz < s.z1 + 0.4) { in2 = 1; break; } } if (in2) { d2 = Math.max(1.6, dist * (st - 1) / 10); break; } }
    cam.setLocalPosition(P.x + cx * d2, Math.max(0.5, ty + cyy * d2), P.z + cz * d2); cam.lookAt(P.x, ty, P.z);
    var fg = app.scene.fog; if (fg && typeof fg === 'object') { fg.start = 90 + dist * 2; fg.end = 620 + dist * 6; } else { app.scene.fogStart = 90 + dist * 2; app.scene.fogEnd = 620 + dist * 6; }
    var cp = cam.getPosition(); sky.setLocalPosition(cp.x, 0, cp.z);
    function face(e, x, z, tl) { e.setLocalEulerAngles(0, Math.atan2(cp.x - x, cp.z - z) * 57.2958, 0); }
    face(me.e, P.x, P.z); me.q.setLocalEulerAngles(90, 0, tilt);
    // npcs
    npcs.forEach(function (n) {
      n.w -= dt; if (n.w < 0) { n.z += n.d * n.s * dt; if (n.z < -88 || n.z > 30) n.d *= -1; if (R() < 0.002) n.w = 2 + R() * 4; }
      n.p.e.enabled = !n.p.q.render.material.fail; n.p.e.setLocalPosition(n.x, n.w < 0 ? Math.abs(Math.sin(clock * 6 + n.x)) * 0.08 : 0, n.z); face(n.p.e, n.x, n.z);
    });
    // movers
    var tx2 = Math.sin(clock * 0.09) * 130; train.setLocalPosition(tx2, 12.6, -47);
    trucks.forEach(function (t) { var p = t.e.getLocalPosition(), nz = p.z + t.dir * 9 * dt; if (nz < -98) nz = 98; if (nz > 98) nz = -98; t.e.setLocalPosition(t.x, 0.75 + Math.sin(clock * 2 + t.t) * 0.06, nz); t.e.setLocalEulerAngles(0, t.dir > 0 ? 0 : 180, 0); });
    taxis.forEach(function (t) { var x = ((t.o + clock * t.s) % 500 + 500) % 500 - 250; t.e.setLocalPosition(x, t.y, t.z); });
    boats.forEach(function (b) { b.a += dt * 0.18; b.e.setLocalPosition(LK.x + Math.cos(b.a) * b.r, 0, LK.z + Math.sin(b.a) * b.r); b.e.setLocalEulerAngles(0, -b.a * 57.2958, 0); });
    fw.setLocalEulerAngles(0, 0, clock * 8);
    // zones + ui
    var best = null; ZN.forEach(function (z) { if ((z.room || null) === (P.room || null) && Math.hypot(P.x - z.x, P.z - z.z) < z.r) best = z; });
    if (best !== actB.z) { actB.z = best; actB.style.display = best ? 'block' : 'none'; if (best) actB.innerHTML = best.label; }
    if (tT > 0) { tT -= dt; if (tT <= 0) tst.style.display = 'none'; }
    miniT -= dt; if (miniT < 0) { miniT = 0.25; drawMini(); }
  };
  window.__v = { P: P, Z: Z, setLook: setLook, enter: enter, door: door, cam: cam };
  var hs = 0, src = Ville.prototype.initialize.toString(); for (var hi = 0; hi < src.length; hi++) hs = (hs * 31 + src.charCodeAt(hi)) | 0;
  el('left:10px;top:50px;color:rgba(255,255,255,.55);font-size:10px;pointer-events:none', 'build ' + hs); window.__v.hs = hs;
  toast('Tap the street to walk. Drag to look.');
};
Ville.prototype.update = function (dt) { if (this.tick) this.tick(dt); };
