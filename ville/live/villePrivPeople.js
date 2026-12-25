// PRIVATE SCRATCH ONLY. Never commit or publish from here.
// Rigged street people for the lane-mouth slice. Bodies, faces, hair and boots are Quaternius CC0 packs as already built
// for the Line Dance Hall (center-stage-hq PR #730, public/games/line-dance/people, see people/CREDITS.txt); the outfits
// are that PR's painted textures. Generic adults, nobody real. No canned clips: idle and walk are posed on the skeleton
// each frame (two-bone reach for legs and arms), so a planted foot stays planted while a walker moves.
(function () {
  if (window.__vpeople) return;
  var app = pc.app || pc.AppBase.getApplication(), st = window.__vpeople = { ready: false, err: '', on: true, far: 70, face: 14, anim: 42, shown: 0, posed: 0, player: !/[?&]player=dog/.test(location.search), maxDt: .25, step: 1 / 30, res: /[?&]people=1024/.test(location.search) ? '' : '-512' };   // outfits load at 512 px for the street (the 1024 px originals sit beside them)
  var BASE = (window.__VL || 'https://raw.githubusercontent.com/cscbuilders/client-sites/ville/ville/live/') + 'models/private/people/', RAD = Math.PI / 180, DEG = 180 / Math.PI;
  var CAST = [
    { b: 'male', o: 1, hair: 'Hair_SimpleParted', hc: 0x4a2e1a, hat: 0xc9a46a, x: 18.9, z: 50.0, y: .047, yaw: 137.5, mode: 'idle' },        // by the hitching rail
    { b: 'male', o: 2, hair: 'Hair_Buzzed+Hair_Beard', hc: 0x2a1d14, hat: 0x1c1a19, x: 23.1, z: 49.75, y: .047, yaw: -149, mode: 'idle' },  // outside the Brick Corner door
    { b: 'female', o: 1, hair: 'Hair_Long', hc: 0x6b3218, hat: null, x: 17.3, z: 50.95, y: .11, yaw: 90, mode: 'walk', path: [10.4, 40], dir: 1 },    // walks the north sidewalk
    { b: 'female', o: 2, hair: 'Hair_Buns', hc: 0x1e1510, hat: null, x: 11.0, z: 57.1, y: .11, yaw: 13.8, mode: 'idle' },                 // looking in the shop window
    { b: 'male', o: 3, hair: 'Hair_SimpleParted', hc: 0xb08850, hat: null, x: 24.0, z: 57.05, y: .11, yaw: -90, mode: 'walk', path: [16.8, 40], dir: -1 },  // walks the south sidewalk
    { b: 'male', o: 2, hair: 'Hair_Buzzed', hc: 0x1a120c, hat: null, x: 13.0, z: 66.95, y: .024, yaw: 270, mode: 'push' },                 // crew at the dock with a road case
    { b: 'female', o: 3, hair: 'Hair_Long', hc: 0xc9a066, hat: 0xf0e6d2, x: 9.4, z: 67.75, y: .021, yaw: 54, mode: 'hip' }                 // by the tour coach
  ];
  var PLAYER = { b: 'male', o: 2, hair: 'Hair_SimpleParted', hc: 0x3a2416, hat: 0x3b2614, x: 0, z: 0, y: .02, yaw: 0, mode: 'player' };
  // ground height of the slice's raised surfaces (the game itself is flat): Broadway sidewalk, lane sidewalks, brick apron
  function groundY(x, z) {
    if (x > 5 && x < 8) return .2; if (x >= 9 && x <= 75 && ((z > 50.35 && z < 51.55) || (z > 56.45 && z < 57.65))) return .11;
    if (x > 15.5 && x < 24.5 && z > 48.03 && z < 50.35) return .047; return .02;
  }
  st.groundY = groundY;
  var BONES = ['pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'Head', 'upperarm_l', 'lowerarm_l', 'hand_l', 'upperarm_r', 'lowerarm_r', 'hand_r', 'thigh_l', 'calf_l', 'foot_l', 'ball_l', 'thigh_r', 'calf_r', 'foot_r', 'ball_r'];
  var kit = { tex: {}, mats: {} }, people = [], world, cam, homes = [], started = false, frame = 0, clock = 0;
  var hex = function (h) { return new pc.Color(((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255); };
  var V = function () { return new pc.Vec3(); }, v1 = V(), v2 = V(), v3 = V(), v4 = V(), v5 = V(), v6 = V(), fwd = V(), left = V(), UP = new pc.Vec3(0, 1, 0), M = new pc.Mat4(), q1 = new pc.Quat(), q2 = new pc.Quat();
  function fail(what) { return function (e) { st.err = what + ': ' + e; }; }
  function container(name, file, cb) { var a = new pc.Asset('vp-' + name, 'container', { url: BASE + file + '.glb' }); a.on('error', fail(name)); a.on('load', function () { kit[name] = a; cb(); }); app.assets.add(a); app.assets.load(a); }
  function texture(name, srgb, cb) {
    var X = window.__vtex, u0 = BASE + name + '.jpg', u1 = X && X.tex ? X.tex(u0) : u0;      /* compressed copy first where the device can use it; the .jpg is the fallback */
    (function go(url, again) {
      var a = new pc.Asset('vp-' + name + (again ? '-jpg' : ''), 'texture', { url: url }, { srgb: srgb, mipmaps: true });
      a.on('error', function (e) { if (!again && url !== u0) { X.note(url, e); go(u0, true); } else fail(name)(e); });
      a.on('load', function () { var t = a.resource; try { if (t.srgb !== srgb) t.srgb = srgb; } catch (e) { } t.anisotropy = 4; kit.tex[name] = t; cb(); }); app.assets.add(a); app.assets.load(a);
    })(u1, false);
  }
  function mat(key, make) { return kit.mats[key] || (kit.mats[key] = make()); }
  function bodyMat(c) {
    return mat('body-' + c.b + c.o, function () { var m = new pc.StandardMaterial(); m.name = 'vp-body-' + c.b + c.o; m.diffuseMap = kit.tex[c.b + '-' + c.o + st.res]; m.normalMap = kit.tex[c.b + '-normal']; m.bumpiness = 1; m.useMetalness = true; m.metalness = 0; m.gloss = .3; m.cull = pc.CULLFACE_NONE; m.update(); return m; });
  }
  function hairMat(src, col) { return mat('hair-' + src.name + col, function () { var m = src.clone(); m.diffuse = hex(col); m.gloss = .45; m.update(); return m; }); }
  function hatMat(col) { return mat('hat-' + col, function () { var m = new pc.StandardMaterial(); m.name = 'vp-hat'; m.diffuse = hex(col); m.diffuseVertexColor = true; m.useMetalness = true; m.metalness = 0; m.gloss = .2; m.cull = pc.CULLFACE_NONE; m.twoSidedLighting = true; m.update(); return m; }); }
  function fromUnit(out, a, b) {
    var d = a.dot(b); if (d < -.9999) { v6.cross(Math.abs(a.x) > .9 ? UP : pc.Vec3.RIGHT, a).normalize(); return out.set(v6.x, v6.y, v6.z, 0); }
    v6.cross(a, b); return out.set(v6.x, v6.y, v6.z, 1 + d).normalize();
  }
  // turn a bone so that its child lands on a point in the world
  function aim(p, bn, cn, target) {
    var bone = p.B[bn], rest = p.rest[bn];
    M.copy(bone.parent.getWorldTransform()).invert(); M.transformPoint(target, v1); v1.sub(bone.getLocalPosition()).normalize();
    rest.transformVector(p.B[cn].getLocalPosition(), v2); v2.normalize();
    fromUnit(q1, v2, v1); q1.mul2(q1, rest); bone.setLocalRotation(q1);
  }
  // turn a bone about an axis given in world space (radians)
  function turn(p, bn, axis, ang) {
    var bone = p.B[bn]; q2.copy(bone.parent.getRotation()).invert(); q2.transformVector(axis, v1); v1.normalize();
    q1.setFromAxisAngle(v1, ang * DEG); q1.mul2(q1, bone.getLocalRotation()); bone.setLocalRotation(q1);
  }
  // two-bone reach: a -> b -> c, with the middle joint bending toward `bend`. Returns where the end really lands (in v5).
  function reach(p, a, b, c, target, bend, l1, l2) {
    var top = p.B[a].getPosition(); v3.sub2(target, top); var d = Math.min(l1 + l2 - .004, Math.max(.12, v3.length())); v3.normalize();
    v5.copy(top).add(v4.copy(v3).mulScalar(d));
    var aa = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - aa * aa));
    v4.copy(v3).mulScalar(-bend.dot(v3)).add(bend); if (v4.lengthSq() < 1e-6) v4.copy(bend); v4.normalize();
    var mid = new pc.Vec3().copy(top).add(v3.mulScalar(aa)).add(v4.mulScalar(h)), end = v5.clone();
    aim(p, a, b, mid); aim(p, b, c, end); return end;
  }
  function make(c, i) {
    var e = kit[c.b].resource.instantiateRenderEntity({ castShadows: false, receiveShadows: true }), root = new pc.Entity('VPerson' + i), sc = c.b === 'male' ? .98 : .95;
    root.addChild(e); world.addChild(root); e.setLocalScale(sc, sc, sc);
    var hairs = c.hair.split('+'), p = { c: c, i: i, root: root, small: [], B: {}, rest: {}, x: c.x, z: c.z, y: c.y, yaw: c.yaw, dir: c.dir || 0, ph: i * .37 % 1, w: 0, wait: 0, look: 0, bob: 0, rect: [0, 0, 0, 0], tris: 0, parts: 0 };
    e.find(function (n) { return !!n.render; }).forEach(function (n) {
      var nm = n.name; if (nm.indexOf('Hair_') === 0 && hairs.indexOf(nm) < 0) { n.enabled = false; return; }
      n.render.meshInstances.forEach(function (mi) {
        if (nm === 'Body') mi.material = bodyMat(c); else if (nm.indexOf('Hair_') === 0 || nm === 'Brows') mi.material = hairMat(mi.material, c.hc);
        p.tris += mi.mesh.primitive[0].count / 3; p.parts++;
      });
      if (nm === 'Body') { n.render.castShadows = true; p.body = n; }
      if (nm === 'Brows' || nm === 'Eyes') p.small.push(n);
    });
    BONES.forEach(function (b) { var n = e.findByName(b); if (!n) throw new Error('no bone ' + b); p.B[b] = n; p.rest[b] = n.getLocalRotation().clone(); });
    // relax the hands: the bodies come with flat, spread fingers
    var FZ = new pc.Vec3(0, 0, 1);
    e.find(function (n) { return /^(index|middle|ring|pinky|thumb)_0[123]_(l|r)$/.test(n.name); }).forEach(function (n) {
      var m = /^(\w+)_0(\d)_(l|r)$/.exec(n.name), ang = (m[1] === 'thumb' ? .25 : .32 + (+m[2]) * .12) * (m[3] === 'l' ? -1 : 1);
      q2.copy(n.parent.getRotation()).invert(); q2.transformVector(FZ, v1); q1.setFromAxisAngle(v1.normalize(), ang * DEG); q1.mul2(q1, n.getLocalRotation()); n.setLocalRotation(q1);
    });
    var w = function (n) { return p.B[n].getPosition().clone(); }, th = w('thigh_l'), ca = w('calf_l'), fo = w('foot_l'), ba = w('ball_l'), ua = w('upperarm_l'), la = w('lowerarm_l'), ha = w('hand_l');
    p.L = { thigh: th.distance(ca), shin: ca.distance(fo), ankle: fo.y, footY: ba.y - fo.y, footLen: Math.hypot(ba.x - fo.x, ba.z - fo.z), hipX: Math.abs(fo.x), upper: ua.distance(la), fore: la.distance(ha) };
    if (c.hat !== null) {
      var h = kit.hat.resource.instantiateRenderEntity({ castShadows: true, receiveShadows: true }), head = p.B.Head, hp = head.getPosition().clone();
      h.find(function (n) { return !!n.render; }).forEach(function (n) { n.render.meshInstances.forEach(function (mi) { mi.material = hatMat(c.hat); p.tris += mi.mesh.primitive[0].count / 3; p.parts++; }); });
      head.addChild(h); h.setPosition(hp.x, hp.y + (c.b === 'male' ? .155 : .15) + (/Long|Buns/.test(c.hair) ? .012 : 0), hp.z - .005); h.setEulerAngles(4.6, 0, 0);
    }
    p.tris = Math.round(p.tris); return p;
  }
  function blocked(p, x, z) {
    var L = homes, k, c;
    for (k = 0; k < L.length; k++) { c = L[k]; if (x > c[0] - .3 && x < c[1] + .3 && z > c[2] - .3 && z < c[3] + .3) return true; }
    L = window.__h3d.solid(); for (k = 0; k < L.length; k++) { c = L[k]; if (x > c[0] - .3 && x < c[1] + .3 && z > c[2] - .3 && z < c[3] + .3) return true; }
    for (k = 0; k < people.length; k++) { c = people[k]; if (c !== p && Math.hypot(c.x - x, c.z - z) < .7) return true; }
    return false;
  }
  function walk(p, dt) {
    var P = window.__v.P, c = p.c, want = p.dir > 0 ? 90 : -90, dy = ((want - p.yaw + 540) % 360) - 180, go = true;
    if (Math.abs(dy) > 4) { p.yaw += Math.sign(dy) * Math.min(Math.abs(dy), 260 * dt); go = false; } else p.yaw = want;
    p.pass = Math.max(0, (p.pass || 0) - dt);
    if (!P.room && !p.pass) { var dx = P.x - p.x, dz = P.z - p.z, dd = Math.hypot(dx, dz); if ((dd < 1.25 && dx * p.dir > -.2) || dd < .75) { go = false; p.wait += dt; if (p.wait > 4) { p.dir = -p.dir; p.wait = 0; p.pass = 3; } } else p.wait = Math.max(0, p.wait - dt); }
    if (go && ((p.dir > 0 && p.x > c.path[1]) || (p.dir < 0 && p.x < c.path[0]) || blocked(p, p.x + p.dir * .7, p.z))) { p.dir = -p.dir; go = false; }
    p.w += ((go ? 1 : 0) - p.w) * Math.min(1, dt * 6);
    var S = .62, T = 1.05; if (p.w > .02) { p.ph = (p.ph + dt / T * p.w) % 1; p.x += p.dir * (2 * S / T) * p.w * dt; }
    p.rect[0] = p.x - .26; p.rect[1] = p.x + .26; p.rect[2] = p.z - .26; p.rect[3] = p.z + .26;
  }
  // walkers move by elapsed time in steps of at most 1/30 s, so a slow frame covers the same ground as several fast ones
  // and the path-end and blocked checks still run every 4 cm
  function advance(p, dt) { var n = Math.max(1, Math.ceil(dt / st.step - 1e-6)), h = dt / n, k; for (k = 0; k < n; k++) walk(p, h); }
  // dry run for testing: walk one walker for `secs` at a fixed frame rate without drawing; returns where it ends up
  st.sim = function (fps, secs, i, x0, dir) {
    var p = people[i], keep = { x: p.x, dir: p.dir, w: p.w, ph: p.ph, yaw: p.yaw, wait: p.wait }, P = window.__v.P, px = P.x, pz = P.z, dt = Math.min(st.maxDt, 1 / fps), n = Math.round(secs * fps), k, maxStep = 0, minX = 1e9, maxX = -1e9, turns = 0, last, d0;
    P.x = -500; P.z = -500; p.x = x0; p.dir = dir; p.w = 1; p.ph = 0; p.yaw = dir > 0 ? 90 : -90; p.wait = 0; d0 = p.dir;
    for (k = 0; k < n; k++) { last = p.x; advance(p, dt); maxStep = Math.max(maxStep, Math.abs(p.x - last)); minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x); if (p.dir !== d0) { turns++; d0 = p.dir; } }
    var out = { fps: fps, x: +p.x.toFixed(3), phase: +p.ph.toFixed(3), maxStep: +maxStep.toFixed(3), minX: +minX.toFixed(3), maxX: +maxX.toFixed(3), turns: turns };
    p.x = keep.x; p.dir = keep.dir; p.w = keep.w; p.ph = keep.ph; p.yaw = keep.yaw; p.wait = keep.wait; P.x = px; P.z = pz; return out;
  };
  function pose(p, t, dt) {
    var B = p.B, L = p.L, c = p.c, P = window.__v.P, k, f, s, yaw = p.yaw * RAD, mode = (c.mode === 'player' || c.mode === 'npc') ? 'walk' : c.mode, w = p.w, me = c.mode === 'player';
    for (k in p.rest) B[k].setLocalRotation(p.rest[k]);
    fwd.set(Math.sin(yaw), 0, Math.cos(yaw)); left.set(Math.cos(yaw), 0, -Math.sin(yaw));
    var ph = p.ph, S = (p.S || .62) * w, bob = mode === 'walk' ? (-.03 + .016 * Math.cos(ph * 4 * Math.PI)) * w - .012 * (1 - w) : -.012, breathe = Math.sin(t * 1.5 + p.i * 1.7);
    p.root.setLocalPosition(p.x, p.y + bob, p.z); p.root.setLocalEulerAngles(0, p.yaw, 0);
    // look toward the player when they come close, otherwise glance around slowly
    var lt = Math.sin(t * .31 + p.i * 2.1) * .3 * (1 - w);
    if (!P.room && !me) { var dx = P.x - p.x, dz = P.z - p.z, dd = Math.hypot(dx, dz); if (dd < 6 && dd > .3) { var a = Math.atan2(dx, dz) - yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(a) < 1.9) lt = Math.max(-.95, Math.min(.95, a)); } }
    p.look += (lt - p.look) * Math.min(1, dt * 3);
    var lean = mode === 'push' ? .2 : mode === 'walk' ? (me ? .04 + .05 * Math.min(1, (p.S || .62) - .62) * 3 : .04) * w : 0, hipTilt = mode === 'hip' ? .07 : Math.sin(t * .45 + p.i) * .018 * (1 - w);
    turn(p, 'pelvis', fwd, hipTilt + (mode === 'walk' ? Math.sin(ph * 2 * Math.PI) * .035 * w : 0));
    turn(p, 'spine_01', left, lean + breathe * .006); turn(p, 'spine_02', fwd, -hipTilt * 1.2);
    if (mode === 'walk') turn(p, 'spine_03', UP, -Math.cos(ph * 2 * Math.PI) * .09 * w);
    turn(p, 'neck_01', UP, p.look * .45); turn(p, 'Head', UP, p.look * .55); if (mode === 'push') turn(p, 'Head', left, -.12);
    // legs
    for (k = 0; k < 2; k++) {
      f = k ? 'r' : 'l'; s = k ? -1 : 1; var off = 0, lift = 0, toe = 0, side = L.hipX;
      if (mode === 'walk') { var fp = (ph + (k ? .5 : 0)) % 1, u; if (fp < .5) { u = fp / .5; off = S / 2 - S * u; } else { u = (fp - .5) / .5; off = -S / 2 + S * (.5 - .5 * Math.cos(Math.PI * u)); lift = Math.sin(Math.PI * u) * .085 * w; toe = Math.sin(Math.PI * Math.min(1, u * 1.6)) * .05 * w; } }
      else if (mode === 'push') { off = k ? -.3 : .12; toe = k ? .04 : 0; }
      else if (mode === 'hip') { off = k ? .1 : -.03; side = L.hipX + (k ? .05 : 0); }
      var ankle = new pc.Vec3(p.x + fwd.x * off + left.x * s * side, p.y + L.ankle + lift + toe, p.z + fwd.z * off + left.z * s * side);
      var end = reach(p, 'thigh_' + f, 'calf_' + f, 'foot_' + f, ankle, fwd, L.thigh, L.shin);
      aim(p, 'foot_' + f, 'ball_' + f, v1.copy(end).add(v2.copy(fwd).mulScalar(L.footLen)).add(v2.copy(UP).mulScalar(L.footY - toe * 1.6)).clone());
    }
    // arms
    for (k = 0; k < 2; k++) {
      f = k ? 'r' : 'l'; s = k ? -1 : 1; var sh = B['upperarm_' + f].getPosition().clone(), hand;
      if (mode === 'push') {
        hand = reach(p, 'upperarm_' + f, 'lowerarm_' + f, 'hand_' + f, new pc.Vec3(p.x + fwd.x * .5 + left.x * s * .21, p.y + 1.0, p.z + fwd.z * .5 + left.z * s * .21), new pc.Vec3(left.x * s * .5, -1, left.z * s * .5), L.upper, L.fore);
      } else if (mode === 'busk') {          // the game's busker keeps its own guitar: left hand on the neck, right hand strumming over the body
        var st2 = Math.sin(t * 9 + p.i) * .035, tx = k ? .03 : .41, ty = k ? .98 + st2 : 1.3, tz = k ? .27 : .3;
        hand = reach(p, 'upperarm_' + f, 'lowerarm_' + f, 'hand_' + f, new pc.Vec3(p.x + left.x * tx + fwd.x * tz, p.y + ty, p.z + left.z * tx + fwd.z * tz), new pc.Vec3(left.x * s * .6 - fwd.x * .2, -.55, left.z * s * .6 - fwd.z * .2), L.upper, L.fore);
      } else if (mode === 'hip' && k === 0) {
        var hp = B.pelvis.getPosition();
        hand = reach(p, 'upperarm_l', 'lowerarm_l', 'hand_l', new pc.Vec3(hp.x + left.x * .2 + fwd.x * .03, hp.y + .07, hp.z + left.z * .2 + fwd.z * .03), new pc.Vec3(left.x - fwd.x * .5, -.1, left.z - fwd.z * .5), L.upper, L.fore);
      } else {
        var sw = mode === 'walk' ? (k ? 1 : -1) * Math.cos(ph * 2 * Math.PI) * (me ? .3 + .25 * Math.min(1, ((p.S || .62) - .62) * 3) : .3) * w : breathe * .012;
        var ed = new pc.Vec3(fwd.x * (.03 + sw * .55) + left.x * s * .075, -.28, fwd.z * (.03 + sw * .55) + left.z * s * .075).normalize(), elbow = sh.add(ed.mulScalar(L.upper));
        var hd = new pc.Vec3(fwd.x * (.11 + sw * .3 + Math.abs(sw) * .12) + left.x * s * .02, -.2, fwd.z * (.11 + sw * .3 + Math.abs(sw) * .12) + left.z * s * .02).normalize(); hand = elbow.clone().add(hd.mulScalar(L.fore));
        aim(p, 'upperarm_' + f, 'lowerarm_' + f, elbow); aim(p, 'lowerarm_' + f, 'hand_' + f, hand);
        v3.sub2(hand, elbow).normalize(); turn(p, 'lowerarm_' + f, v3.clone(), s * Math.PI / 2);    // palms toward the body
      }
    }
    st.posed++;
  }
  // the player's own figure: follows the game's player position every frame; never a collider, never moves the player
  var me = null, av = null, avTry = 0;
  function findAvatar() { var P = window.__v.P, k = world.children, i, q; for (i = 0; i < k.length; i++) { q = k[i].getLocalPosition(); if (Math.abs(q.x - P.x) < .02 && Math.abs(q.z - P.z) < .02 && k[i].children.length && k[i].name.indexOf('VPerson') < 0 && k[i].name.indexOf('Dolly') < 0) return k[i]; } return null; }
  function hideDog(hide) { if (!av) return; av.find(function (n) { return !!n.render; }).forEach(function (n) { n.render.meshInstances.forEach(function (mi) { if (mi.visible === hide) mi.visible = !hide; }); }); }
  function playerTick(dt) {
    var P = window.__v.P; if (!me) return;
    if (!av || !av.parent) { if (avTry % 30 === 0) av = findAvatar(); }
    if (avTry % 15 === 1 || !me.viewEl) { me.viewEl = null; var ds = document.querySelectorAll('body div'), q; for (q = 0; q < ds.length; q++) if (ds[q].childElementCount === 0 && /^View:/.test((ds[q].innerText || '').trim())) { me.viewEl = ds[q]; break; } } avTry++;
    var real = !!(window.VILLE_AV && window.VILLE_AV.nash);      /* the member's real CSHQ avatar is in the game: it stays the player, and this stand-in figure never shows */
    st.realAvatar = real; var third = !me.viewEl || !/1st/.test(me.viewEl.innerText), show = st.player && st.on && third && !!av && !real;      // first person, or the switch off: no figure
    hideDog(show); if (me.root.enabled !== show) me.root.enabled = show; st.playerOn = show; if (!av) return;
    var dx = P.x - me.x, dz = P.z - me.z, dist = Math.hypot(dx, dz), sp = dist / Math.max(dt, 1e-3); me.x = P.x; me.z = P.z; me.y = P.room ? .02 : groundY(P.x, P.z);
    if (dist > 8) { dist = 0; sp = 0; }                                             // a door or a teleport, not a step
    me.sp = (me.sp || 0) + (sp - (me.sp || 0)) * Math.min(1, dt * 10);
    if (dist > 1e-4 && me.sp > .25) { var want = Math.atan2(dx, dz) * DEG, dy = ((want - me.yaw + 540) % 360) - 180; me.yaw += Math.sign(dy) * Math.min(Math.abs(dy), 720 * dt); }
    me.w += ((me.sp > .25 ? 1 : 0) - me.w) * Math.min(1, dt * 9); me.S = Math.max(.62, Math.min(1.05, .5 + .12 * me.sp)); if (me.w > .02) me.ph = (me.ph + dist / (2 * me.S)) % 1;
    if (show) pose(me, clock, dt);
  }
  st.playerShow = function (on) { st.player = on; };
  // the game's own street characters (coloured capsules: walkers and buskers) get the same rigged bodies when they are close.
  // Nothing about them is moved or removed: the body copies the capsule's position every frame, and the capsule's parts are only
  // hidden while the body shows. Beyond the near distance, or with the switch off, the capsule is what you see, as before.
  var npcs = [], NPC_LOOKS = [
    { b: 'female', o: 2, hair: 'Hair_Long', hc: 0x2a1a12, hat: 0xe9dcc0 }, { b: 'male', o: 1, hair: 'Hair_Buzzed+Hair_Beard', hc: 0x3a2a1c, hat: null }, { b: 'female', o: 3, hair: 'Hair_Buns', hc: 0x7a4a22, hat: null },
    { b: 'male', o: 3, hair: 'Hair_SimpleParted', hc: 0x1c1410, hat: 0x2a2420 }, { b: 'female', o: 1, hair: 'Hair_Long', hc: 0xd8b070, hat: null }, { b: 'male', o: 2, hair: 'Hair_Buzzed', hc: 0x6a4a2a, hat: 0xc9a46a },
    { b: 'male', o: 1, hair: 'Hair_SimpleParted', hc: 0x8a8478, hat: null }, { b: 'female', o: 2, hair: 'Hair_Buns', hc: 0x3a2416, hat: 0x3b2614 }, { b: 'male', o: 3, hair: 'Hair_Buzzed+Hair_Beard', hc: 0x1a120c, hat: null }];
  function findNpcs() {
    var seen = {};
    app.root.find(function (n) { var q; return !!n.render && n.render.type === 'capsule' && (q = n.getLocalScale()) && Math.abs(q.x - .55) < .01 && Math.abs(q.y - 1.5) < .01; }).forEach(function (cap) {
      var par = cap.parent; if (!par || seen[par.getGuid()]) return; seen[par.getGuid()] = 1;
      var busk = par.children.length >= 6, L = NPC_LOOKS[npcs.length % NPC_LOOKS.length], q = par.getPosition();
      var p = make({ b: L.b, o: L.o, hair: L.hair, hc: L.hc, hat: L.hat, x: q.x, z: q.z, y: .1, yaw: 0, mode: busk ? 'busk' : 'npc' }, 20 + npcs.length);
      p.root.name = 'VPersonNpc' + npcs.length; p.root.enabled = false; p.ext = par; p.vis = false; p.sp = 0; p.S = .45;
      p.hide = par.children.filter(function (k) { return !!k.render && (!busk || k.render.type !== 'box'); }); npcs.push(p);
    });
    st.npcs = npcs.length;
  }
  function npcTick(dt, on, c, lowq) {
    var lim = st.npc === false ? -1 : st.npcFar || (lowq ? 16 : 48), cap = st.npcCap || (lowq ? 3 : 9), full = lowq ? 12 : 20, i, p, shown = 0, order;          // high quality: bodies out to 48 m so the swap from a capsule happens small and far away, and past 20 m a body is posed only every fourth frame. Low quality keeps the short range (16 m, nearest 3): extra bodies measurably cost frame time there
    for (i = 0; i < npcs.length; i++) { p = npcs[i]; var q0 = p.ext.getPosition(); p.d = Math.hypot(c.x - q0.x, c.z - q0.z) - (p.vis ? 4 : 0); }
    order = npcs.slice().sort(function (a, b) { return a.d - b.d; }); for (i = 0; i < order.length; i++) order[i].rank = i;
    for (i = 0; i < npcs.length; i++) {
      p = npcs[i]; var e = p.ext.getPosition(), d = Math.hypot(c.x - e.x, c.z - e.z), vis = on && p.ext.enabled && p.rank < cap && p.d < lim, f;
      if (vis !== p.vis) { p.vis = vis; p.root.enabled = vis; p.hide.forEach(function (n) { n.enabled = !vis; }); if (vis) { p.x = e.x; p.z = e.z; p.sp = 0; p.w = 0; f = p.ext.forward; p.yaw = Math.atan2(-f.x, -f.z) * DEG; } }
      if (!vis) continue; shown++;
      var dx = e.x - p.x, dz = e.z - p.z, dist = Math.hypot(dx, dz), sp = dist / Math.max(dt, 1e-3); p.x = e.x; p.z = e.z; p.y = (e.x > 0 && e.z > 34 && e.z < 98) ? groundY(e.x, e.z) : e.y + .1;
      if (dist > 4 || dt < 1e-5) { dist = 0; sp = dt < 1e-5 ? p.sp : 0; }
      p.sp += (sp - p.sp) * Math.min(1, dt * 6);
      if (p.c.mode === 'busk') { f = p.ext.forward; p.yaw = Math.atan2(-f.x, -f.z) * DEG; p.w = 0; }
      else {
        if (dist > 1e-4 && p.sp > .06) { var want = Math.atan2(dx, dz) * DEG, dy = ((want - p.yaw + 540) % 360) - 180; p.yaw += Math.sign(dy) * Math.min(Math.abs(dy), 360 * dt); }
        p.w += ((p.sp > .06 ? 1 : 0) - p.w) * Math.min(1, dt * 6); p.S = Math.max(.3, Math.min(.62, .26 + .5 * p.sp)); if (p.w > .02) p.ph = (p.ph + dist / (2 * p.S)) % 1;
      }
      var sh = !lowq && d < full; if (p.body && p.body.render.castShadows !== sh) p.body.render.castShadows = sh;
      var near = d < (lowq ? 8 : st.face); if (p.near !== near) { p.near = near; p.small.forEach(function (n) { n.enabled = near; }); }
      if (d < full || !p.posed || (frame + i) % 4 === 0) { pose(p, clock, dt); p.posed = true; } else { p.root.setLocalPosition(p.x, p.y, p.z); p.root.setLocalEulerAngles(0, p.yaw, 0); }
    }
    st.npcShown = shown;
  }
  if (/[?&]npc=off/.test(location.search)) st.npc = false;
  function tick(dt) {
    var H = window.__h3d, P = window.__v.P, c = cam.getPosition(), i, p, d, on = st.on && H.on && !P.room, shown = 0; frame++; clock += dt; st.posed = 0;
    if (H.figsOn !== !st.on) H.figs(!st.on);
    for (i = 0; i < people.length; i++) {
      p = people[i]; if (p.c.mode === 'walk' && on) advance(p, dt);
      d = Math.hypot(c.x - p.x, c.z - p.z); var lowq = H.q === 'low', far = lowq ? 45 : st.far, vis = on && d < (p.vis ? far + 5 : far); p.vis = vis;
      if (p.root.enabled !== vis) p.root.enabled = vis; if (!vis) continue; shown++; if (p.body && p.body.render.castShadows === lowq) p.body.render.castShadows = !lowq;
      var near = d < (lowq ? 8 : st.face); if (p.near !== near) { p.near = near; p.small.forEach(function (n) { n.enabled = near; }); }
      if (p.c.mode === 'walk' || !p.posed || (d < st.anim && (frame + i) % 2 === 0)) { pose(p, clock, p.c.mode === 'walk' ? dt : dt * 2); p.posed = true; }
    }
    st.shown = shown; playerTick(dt); npcTick(dt, on, c, H.q === 'low');
  }
  st.stats = function () { var o = { people: people.length, shown: st.shown, tris: 0, parts: 0, walkers: [] }; people.forEach(function (p) { if (p.vis) { o.tris += p.tris; o.parts += p.parts - (p.near ? 0 : p.small.length); } if (p.c.mode === 'walk') o.walkers.push([+p.x.toFixed(2), +p.z.toFixed(2), p.dir, +p.w.toFixed(2)]); }); return o; };
  st.list = people;
  app.on('update', function (dt) {
    if (st.err) return;
    if (!started) {
      var H = window.__h3d; world = app.root.findByName('VilleWorld'); cam = app.root.findByName('VilleCam'); if (!H || !H.all || !world || !cam) return; started = true;
      var left_ = 11, done = function () {
        if (--left_) return;
        try {
          // hair, eyes and boots keep their colour maps but drop their small normal maps: not worth the memory at street distance
          ['male', 'female'].forEach(function (k) { (kit[k].resource.materials || []).forEach(function (ma) {
            var m = ma.resource, t = m && m.normalMap; if (!m || !/^MI_/.test(m.name)) return; if (t) { m.normalMap = null; t.destroy(); }
            var d = m.diffuseMap; if (d && d.width > 256 && window.__h3d.shrink) { var sm = window.__h3d.shrink(d, 256, true); if (sm) { m.diffuseMap = sm; d.destroy(); } } m.update();
          }); });
          CAST.forEach(function (c, i) { people.push(make(c, i)); }); H.pcols = people.filter(function (p) { return p.c.mode !== 'walk'; }).map(function (p) { p.rect = [p.x - .26, p.x + .26, p.z - .26, p.z + .26]; return p.rect; });      /* walkers are not walls: they stop for you instead, so they can never cancel a tap-to-walk or box you in */
          try { me = make(PLAYER, 99); me.root.name = 'VPersonPlayer'; me.root.enabled = false; me.x = window.__v.P.x; me.z = window.__v.P.z; me.w = 0; me.sp = 0; me.S = .62; } catch (e2) { st.playerErr = e2.message; me = null; }
          try { findNpcs(); } catch (e3) { st.npcErr = e3.message; }
          H.figs(false); st.ready = true;
        } catch (e) { st.err = 'setup: ' + e.message; H.figs(true); }
      };
      var lod = /[?&]people=full/.test(location.search) ? '' : '-street';      // street copies: same rig, half the triangles (gltf-transform simplify of the PR's files)
      container('male', 'male' + lod, done); container('female', 'female' + lod, done); container('hat', 'hat', done);
      ['male-1', 'male-2', 'male-3', 'female-1', 'female-2', 'female-3'].forEach(function (n) { texture(n + st.res, true, done); }); texture('male-normal', false, done); texture('female-normal', false, done);
      fetch((window.__VL || 'https://raw.githubusercontent.com/cscbuilders/client-sites/ville/ville/live/') + 'models/broadway/homes.json').then(function (r) { return r.json(); }).then(function (j) { homes = j.colliders || []; }).catch(function () { });
      return;
    }
    if (st.ready) { try { tick(Math.min(st.maxDt, dt || .016)); } catch (e) { st.err = 'tick: ' + e.message; } }      // real elapsed time, capped so one long hitch can't teleport anyone
  });
})();
