// Dolly the Diva: a small apricot Shih-poo who trots along with the player, sits and wags when you stop, and offers short
// optional tips near doors that really exist. Original geometry from tools/dolly_block.py (no outside art, no photos).
// She has no collider and never moves, blocks or traps the player. Nothing here reads or invents profile state.
(function () {
  if (window.__dolly) return;
  var app = pc.app || pc.AppBase.getApplication(), st = window.__dolly = { ready: false, err: '', on: !/[?&]dolly=off/.test(location.search), mute: false, sc: .78, mode: 'idle', maxDt: .25, step: 1 / 30, far: 13, hide: 55, back: 1.0, side: .75 };
  var BASE = (window.__VL || 'https://raw.githubusercontent.com/cscbuilders/client-sites/ville/ville/live/') + 'models/private/dolly/', DEG = 180 / Math.PI, RAD = Math.PI / 180, R = null, root, sets = [], world, cam, started = false, clock = 0;
  var D = { x: 0, z: 0, yaw: 0, sp: 0, ph: 0, idle: 0, sit: 0, look: 0, moving: false, hy: 0, lx: 0, lz: 0, room: null, wagT: 0 };
  function fail(w) { return function (e) { st.err = w + ': ' + e; }; }
  // What Dolly is wearing (set at Dolly's Pet Salon): a sweater colour, or null for her own peach sweater; a bow colour, or null for none.
  var knit = [], bows = [], bowMat = new pc.StandardMaterial(); bowMat.diffuse = new pc.Color(1, .31, .64); bowMat.useMetalness = true; bowMat.metalness = 0; bowMat.gloss = .35; bowMat.update();
  st.worn = { coat: null, bow: null };
  try { var wr = JSON.parse(localStorage.getItem('dollyWear') || 'null'); if (wr) st.worn = { coat: /^#[0-9a-f]{6}$/i.test(wr.coat) ? wr.coat : null, bow: /^#[0-9a-f]{6}$/i.test(wr.bow) ? wr.bow : null }; } catch (e) { }
  function dress() {
    var w = st.worn; knit.forEach(function (m) { m.diffuseVertexColor = !w.coat; m.diffuse = w.coat ? new pc.Color().fromString(w.coat) : new pc.Color(1, 1, 1); m.update(); });
    if (w.bow) { bowMat.diffuse = new pc.Color().fromString(w.bow); bowMat.update(); } bows.forEach(function (b) { if (b) b.enabled = !!w.bow; });
  }
  st.wear = function (o) { o = o || {}; ['coat', 'bow'].forEach(function (k) { if (k in o) st.worn[k] = /^#[0-9a-f]{6}$/i.test(o[k]) ? o[k] : null; }); dress(); try { localStorage.setItem('dollyWear', JSON.stringify(st.worn)); } catch (e) { } return st.worn; };
  st.free = function () { if (!st.pin) return; st.pin = null; try { var q = spot(); D.x = q[0]; D.z = q[1]; D.idle = 0; } catch (e) { } };
  st.joy = function (secs) { D.joy = Math.max(D.joy || 0, secs || 3); };          // a few seconds of very happy tail
  function load(name, cb) { var a = new pc.Asset('dolly-' + name, 'container', { url: BASE + name + '.glb' }); a.on('error', fail(name)); a.on('load', function () { cb(a); }); app.assets.add(a); app.assets.load(a); }
  function build(a, i) {
    var e = a.resource.instantiateRenderEntity({ castShadows: i === 0, receiveShadows: true }), B = {}; e.name = 'DollyCoat' + i; root.addChild(e); e.enabled = false;
    R.joints.forEach(function (j) { var n = e.findByName(j[0]); if (!n) throw new Error('no joint ' + j[0]); B[j[0]] = n; });
    e.find(function (n) { return !!n.render; }).forEach(function (n) { n.render.meshInstances.forEach(function (mi) {
      var m = mi.material; m.diffuseVertexColor = true; m.useMetalness = true; m.metalness = 0;
      if (m.name === 'knit' && knit.indexOf(m) < 0) knit.push(m);
      if (m.name === 'dark') m.gloss = .85; else { m.gloss = .12; try { m.useSheen = true; m.sheen = m.name === 'knit' ? new pc.Color(.25, .12, .1) : new pc.Color(.3, .16, .07); m.sheenGloss = .3; } catch (er) { } if (m.diffuseMap) m.diffuseMap.anisotropy = 4; }
      m.update();
    }); });
    var bw = new pc.Entity('DollyBow'); bw.setLocalPosition(.05, .135, .045); bw.setLocalEulerAngles(0, 0, -20); bw.enabled = false; B.head.addChild(bw);
    [[-.04, 0, .075, .058, .03], [.04, 0, .075, .058, .03], [0, 0, .034, .04, .038]].forEach(function (q) { var k = new pc.Entity(); k.addComponent('render', { type: 'sphere', material: bowMat, castShadows: i === 0 }); k.setLocalPosition(q[0], q[1], 0); k.setLocalScale(q[2], q[3], q[4]); bw.addChild(k); });
    bows[i] = bw;
    sets[i] = { e: e, B: B };
  }
  function solid(x, z) {
    var L = window.__h3d && window.__h3d.solid ? window.__h3d.solid() : [], k, c; for (k = 0; k < L.length; k++) { c = L[k]; if (x > c[0] - .15 && x < c[1] + .15 && z > c[2] - .15 && z < c[3] + .15) return true; }
    var pp = window.__vpeople && window.__vpeople.list || []; for (k = 0; k < pp.length; k++) if (Math.hypot(pp[k].x - x, pp[k].z - z) < .38) return true; return false;
  }
  function spot() { var P = window.__v.P, h = D.hy * RAD; return [P.x - Math.sin(h) * st.back + Math.cos(h) * st.side, P.z - Math.cos(h) * st.back - Math.sin(h) * st.side]; }     // a step behind and to one side of the player
  function move(dt) {
    if (st.pin) { var q = st.pin; D.x = q.x; D.z = q.z; D.yaw = q.yaw; D.sp = q.sp || 0; D.lx = window.__v.P.x; D.lz = window.__v.P.z; if (q.sp) { D.S = Math.max(.05, Math.min(.15, q.sp * .09)); D.ph = (D.ph + q.sp * dt / st.sc / (2 * D.S)) % 1; D.idle = 0; } else D.idle = q.sit ? 99 : 0; return; }      // hold her on a spot: a test photo, or the styling stool at the Pet Salon (y lifts her onto it)
    var P = window.__v.P, pdx = P.x - D.lx, pdz = P.z - D.lz, pd = Math.hypot(pdx, pdz); D.lx = P.x; D.lz = P.z;
    if (pd > 1e-4 && pd < 8 && pd / dt > .3) D.hy = Math.atan2(pdx, pdz) * DEG;                 // which way the player is heading
    var t = spot(), dx = t[0] - D.x, dz = t[1] - D.z, d = Math.hypot(dx, dz);
    if (d > 28 || P.room !== D.room || pd >= 8) { D.x = t[0]; D.z = t[1]; D.room = P.room; D.sp = 0; D.moving = false; return; }    // doors and long jumps: she is simply there
    if (!D.moving && d > .55) D.moving = true; else if (D.moving && d < .16) D.moving = false;
    var want = D.moving ? Math.max(.6, Math.min(4.4, d * 2.6)) : 0; D.sp += (want - D.sp) * Math.min(1, dt * 7);
    if (D.sp > .03 && d > 1e-3) {
      var s = Math.min(d, D.sp * dt), nx = D.x + dx / d * s, nz = D.z + dz / d * s;
      if (!P.room && solid(nx, nz)) { if (!solid(nx, D.z)) nz = D.z; else if (!solid(D.x, nz)) nx = D.x; else { nx = D.x; nz = D.z; D.stuck = (D.stuck || 0) + dt; if (D.stuck > 1.2 && d > 3) { nx = t[0]; nz = t[1]; D.stuck = 0; } } } else D.stuck = 0;
      var mv = Math.hypot(nx - D.x, nz - D.z); if (mv > 1e-5) { var wy = Math.atan2(nx - D.x, nz - D.z) * DEG, dy = ((wy - D.yaw + 540) % 360) - 180; D.yaw += Math.sign(dy) * Math.min(Math.abs(dy), 620 * dt); }
      D.x = nx; D.z = nz; var S = Math.max(.05, Math.min(.15, D.sp * .09)); D.ph = (D.ph + mv / st.sc / (2 * S)) % 1; D.S = S; D.idle = 0;
    } else { D.idle += dt; var fy = Math.atan2(P.x - D.x, P.z - D.z) * DEG, d2 = ((fy - D.yaw + 540) % 360) - 180; if (D.idle > 1.2 && Math.abs(d2) > 25) D.yaw += Math.sign(d2) * Math.min(Math.abs(d2), 140 * dt); }
  }
  function pose(set, dt) {
    var B = set.B, P = window.__v.P, w = Math.min(1, D.sp / .5), ph = D.ph, S = (D.S || .08) * w, sit = D.sit, t = clock, l1 = R.l1, l2 = R.l2;
    var pitch = -sit * 30 * RAD, by = .245 - sit * .075 + (.006 * Math.cos(ph * 4 * Math.PI) - .004) * w, bz = -sit * .02;
    B.body.setLocalPosition(0, by, bz); B.body.setLocalEulerAngles(pitch * DEG + Math.sin(ph * 4 * Math.PI) * 1.5 * w, 0, Math.sin(ph * 2 * Math.PI) * 2.5 * w);
    var legs = [['fl', 1, 0], ['fr', 1, .5], ['bl', -1, .5], ['br', -1, 0]], k;
    for (k = 0; k < 4; k++) {
      var nm = legs[k][0], front = legs[k][1] > 0, fp = (ph + legs[k][2]) % 1, off = 0, lift = 0, u, oz = front ? .115 : -.115, oy = -.03;
      if (w > .02) { if (fp < .5) { u = fp / .5; off = S / 2 - S * u; } else { u = (fp - .5) / .5; off = -S / 2 + S * (.5 - .5 * Math.cos(Math.PI * u)); lift = Math.sin(Math.PI * u) * .034 * w; } }
      var hy = by + Math.cos(pitch) * oy - Math.sin(pitch) * oz, hz = bz + Math.sin(pitch) * oy + Math.cos(pitch) * oz;          // hip or shoulder, in her own frame
      var tz = (front ? .115 + sit * .01 : -.115 + sit * .13) + off, ty = R.paw + lift, vy = ty - hy, vz = tz - hz, d = Math.max(.04, Math.min(l1 + l2 - .002, Math.hypot(vy, vz)));
      var A = Math.atan2(vz, -vy), k1 = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))), bend = Math.PI - Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2)))), sgn = front ? -1 : 1;
      B['leg_' + nm].setLocalEulerAngles(-(A + sgn * k1) * DEG - pitch * DEG, 0, 0); B['shin_' + nm].setLocalEulerAngles(sgn * bend * DEG, 0, 0);
    }
    // head: level with the ground, turned toward the player when she is standing still, a little tilt now and then
    var ly = 0; if (w < .3) { var a = (Math.atan2(P.x - D.x, P.z - D.z) * DEG - D.yaw + 540) % 360 - 180; ly = Math.max(-65, Math.min(65, a)); } D.look += (ly - D.look) * Math.min(1, dt * 4);
    var tilt = Math.max(0, Math.sin(t * .5 + 1) - .8) * 60 * (1 - w); B.head.setLocalEulerAngles(-pitch * DEG * .85 - sit * 8 + Math.sin(ph * 4 * Math.PI + 1) * 3 * w - 4 * (1 - w), D.look, tilt);
    var flop = Math.sin(ph * 4 * Math.PI + 2) * 9 * w; B.ear_l.setLocalEulerAngles(D.sp * 6 + flop, 0, -6 - Math.abs(flop) * .6 - D.sp * 3); B.ear_r.setLocalEulerAngles(D.sp * 6 + flop, 0, 6 + Math.abs(flop) * .6 + D.sp * 3);
    // tail: a happy wag when she is near you and still, a looser sway on the move
    var close = Math.hypot(P.x - D.x, P.z - D.z) < 3.2, hz2 = w > .3 ? 2.2 : close ? 5.2 : 1.1, amp = w > .3 ? 14 : close ? 30 : 9; if (D.joy > 0) { D.joy -= dt; hz2 = 7.5; amp = 38; } D.wagT += dt * hz2 * 2 * Math.PI; var wg = Math.sin(D.wagT) * amp;
    B.tail1.setLocalEulerAngles(8 - D.sp * 5 + sit * 22, 0, wg); B.tail2.setLocalEulerAngles(-6, 0, Math.sin(D.wagT - .9) * amp * .9);
  }
  // ---- guide bubbles: short, optional, only about doors that exist in this build; never over the controls, never indoors
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:8;user-select:none;-webkit-user-select:none'; document.body.appendChild(ui);
  var bub = document.createElement('div'); bub.setAttribute('role', 'status'); bub.setAttribute('aria-live', 'polite'); bub.style.cssText = 'position:absolute;pointer-events:auto;max-width:230px;padding:8px 26px 8px 11px;border-radius:14px;background:#fff7ef;color:#3a2314;font-size:14px;font-weight:700;line-height:1.25;box-shadow:0 2px 8px rgba(0,0,0,.3);display:none;border:2px solid #e9a27f';
  var chip = document.createElement('button'); chip.type = 'button'; chip.id = 'dollyPaw'; chip.style.cssText = 'position:absolute;pointer-events:auto;right:12px;top:246px;width:40px;height:40px;line-height:40px;text-align:center;border-radius:20px;background:rgba(20,20,26,.78);color:#ffd9c9;font-size:19px;font-weight:800;border:0;padding:0;margin:0;cursor:pointer'; ui.appendChild(bub); ui.appendChild(chip);
  // The line bank is data (live/data/dolly_lines.json): ids, groups, context and needs tags. A line is only eligible when every
  // tag it needs is a fact this build can actually verify. Account groups (profile, lot, milestones) need verified state,
  // which this private build does not have, so they never show here.
  var BANK = null, decks = {}, recent = [], showT = 0, cool = 5, ambientAt = 8, said = {}, bubOn = false, first = true;
  try { recent = JSON.parse(localStorage.getItem('dollyRecent') || '[]'); } catch (e) { recent = []; }
  try { var pf = JSON.parse(localStorage.getItem('dollyPrefs') || 'null'); if (pf && !/[?&]dolly=/.test(location.search)) { st.on = pf.on !== false; st.mute = !!pf.mute; } } catch (e) { }
  function save() { try { localStorage.setItem('dollyPrefs', JSON.stringify({ on: st.on, mute: st.mute })); } catch (e) { } }
  fetch((window.__VL || 'https://raw.githubusercontent.com/cscbuilders/client-sites/ville/ville/live/') + 'data/dolly_lines.json').then(function (r) { return r.json(); }).then(function (j) { BANK = j; }).catch(function () { st.bankErr = 'no line bank'; });
  function facts() {                                   // what is really true in the running build
    var f = { 'door:brick corner': true }, dr = window.__v.door || {}, k; for (k in dr) f['door:' + k.toLowerCase()] = true;
    Object.keys(f).forEach(function (n) { ['arcade', 'studio', 'golf', 'merch', 'line dance', 'wolves den'].forEach(function (w) { if (n.indexOf(w) >= 0) f['door:' + w] = true; }); }); return f;
  }
  function eligible(l, f) { var g = BANK.groups[l.g], need = (g ? g.needs : []).concat(l.needs || []), i; for (i = 0; i < need.length; i++) if (!f[need[i]]) return false; return true; }
  function draw(group) {
    if (!BANK) return null; var f = facts(), pool = BANK.lines.filter(function (l) { return l.g === group && eligible(l, f); }); if (!pool.length) return null;
    var d = decks[group]; if (!d || !d.length) { d = pool.map(function (l) { return l.id; }).sort(function () { return Math.random() - .5; }); var fresh = d.filter(function (id) { return recent.indexOf(id) < 0; }); d = fresh.length ? fresh.concat(d.filter(function (id) { return recent.indexOf(id) >= 0; })) : d; decks[group] = d; }
    var ok = {}, l = null; pool.forEach(function (q) { ok[q.id] = q; }); while (d.length && !l) l = ok[d.shift()] || null;          // skip ids that are no longer eligible
    if (!l) { decks[group] = null; return draw(group); } recent.push(l.id); recent = recent.slice(-(BANK.recent_kept || 10)); try { localStorage.setItem('dollyRecent', JSON.stringify(recent)); } catch (e) { } return l;
  }
  function sysLine(id) { return BANK && BANK.lines.filter(function (l) { return l.id === id; })[0]; }
  function nearDoor(range) {
    var P = window.__v.P, best = null, bd = range, d, k, dr = window.__v.door || {};
    for (k in dr) { if (!dr[k] || typeof dr[k].x !== 'number') continue; d = Math.hypot(dr[k].x - P.x, dr[k].z - P.z); if (d < bd) { bd = d; best = k; } }
    [['Brick Corner', 22, 49.25], ['CSHQ Merch', 12.6, 57.05]].forEach(function (e) { d = Math.hypot(e[1] - P.x, e[2] - P.z); if (d < bd) { bd = d; best = e[0]; } }); return best;
  }
  function doorLine(name) {
    if (!BANK || !name) return null; var n = name.toLowerCase(), g = null, k;
    if (n.indexOf('merch') >= 0) return draw('MERCH') || sysLine('sys-merch-closed');           // not open: say so, never a pretend open door
    if (n.indexOf('brick corner') >= 0) return sysLine('sys-brick-corner');
    for (k in BANK.groups) if (BANK.groups[k].near && n.indexOf(BANK.groups[k].near) >= 0) g = k; return g ? draw(g) : null;
  }
  function say(l) { if (busy()) return false; var text = l.t || l; st.said = text; st.saidId = l.id || ''; bub.innerHTML = '<span style="color:#c4572e">Dolly:</span> ' + text + '<button type="button" data-a="close" aria-label="Dismiss tip" style="position:absolute;right:4px;top:2px;font-size:15px;color:#a06a50;background:none;border:0;padding:3px 5px;cursor:pointer">&times;</button><div style="margin-top:5px"><button type="button" data-a="mute" style="font:700 11px inherit;color:#a06a50;text-decoration:underline;background:none;border:0;padding:2px 0;cursor:pointer">Mute tips</button> &nbsp; <button type="button" data-a="hide" style="font:700 11px inherit;color:#a06a50;text-decoration:underline;background:none;border:0;padding:2px 0;cursor:pointer">Hide Dolly</button></div>'; bub.style.display = 'block'; bubOn = true; showT = (BANK && BANK.cooldown.show) || 6.5; saidAt = [window.__v.P.x, window.__v.P.z]; }
  var saidAt = [0, 0];
  function hush() { bub.style.display = 'none'; bubOn = false; }
  function chipText() { chip.innerHTML = '<span aria-hidden="true">&#128062;</span>'; chip.title = !st.on ? 'Dolly: hidden' : st.mute ? 'Dolly: muted' : 'Dolly: tips on'; chip.setAttribute('aria-label', !st.on ? 'Dolly is hidden. Bring Dolly back' : st.mute ? 'Dolly tips are muted. Turn tips on' : 'Hear a tip from Dolly'); save(); chip.style.opacity = !st.on ? .45 : st.mute ? .7 : 1; chip.style.outline = st.mute && st.on ? '2px dashed #e9a27f' : 'none'; st.chip = chip.title; }
  function nextAmbient() { var c = (BANK && BANK.cooldown.ambient) || [60, 120]; ambientAt = clock + c[0] + Math.random() * (c[1] - c[0]); }
  function speak() { if (busy()) return; var l = doorLine(nearDoor(9)) || draw(Math.random() < .5 ? 'RANDOM' : 'HELLO') || sysLine('sys-intro'); if (l) { say(l); cool = (BANK && BANK.cooldown.context) || 20; } }
  bub.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
  bub.addEventListener('click', function (e) { e.stopPropagation(); var a = e.target && e.target.closest && e.target.closest('[data-a]'); a = a && a.getAttribute('data-a'); if (a === 'mute') { st.mute = true; chipText(); } else if (a === 'hide') { st.on = false; chipText(); } hush(); cool = 20; });
  // the paw button: tap for a tip; if tips are muted or Dolly is hidden, the tap turns them back on. Mute and Hide are links in each bubble.
  chip.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
  chip.addEventListener('click', function (e) { e.stopPropagation(); if (busy()) return; if (!st.on) { st.on = true; st.mute = false; chipText(); } else if (st.mute) { st.mute = false; chipText(); speak(); } else speak(); chip.blur(); });
  // tap Dolly herself to hear one (the tap is not swallowed, so the game's own controls still get it)
  window.addEventListener('pointerdown', function (e) {
    if (!st.ready || !st.on || st.mute || busy() || !cam) return; var s = new pc.Vec3(); try { cam.camera.worldToScreen(new pc.Vec3(D.x, .2, D.z), s); } catch (er) { return; }
    if (s.z > 0 && Math.hypot(e.clientX - s.x, e.clientY - s.y) < 46) speak();
  }, true);
  st.say = say; st.hush = hush; st.speak = speak; chipText();
  function busy() { var a = document.activeElement, P = window.__v.P; return !!P.room || P.dance > 0 || (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)); }     // in a room or game, dancing, or typing: stay quiet
  function guide(dt) {
    chip.style.display = busy() ? 'none' : 'block';
    if (!st.on || st.mute || busy() || !BANK) { if (bubOn) hush(); return; }
    cool -= dt; if (bubOn) { showT -= dt; if (showT <= 0 || Math.hypot(window.__v.P.x - saidAt[0], window.__v.P.z - saidAt[1]) > 7) { hush(); cool = Math.min(cool, showT <= 0 ? BANK.cooldown.context : 3); if (showT <= 0) cool = BANK.cooldown.context; } }
    if (!bubOn && cool <= 0) {
      var name = nearDoor(9), l = null;
      if (name && !(said[name] > clock - BANK.cooldown.door_repeat)) { l = doorLine(name); if (l) said[name] = clock; }
      if (!l && clock > ambientAt) { l = draw(first ? 'HELLO' : Math.random() < .5 ? 'RANDOM' : 'HELLO'); first = false; nextAmbient(); }
      if (l) say(l); else cool = 2;
    }
    if (bubOn) {       // sit above Dolly on screen when she is in view, inside a band that clears the top bar, the right-hand buttons and the joystick
      var W = window.innerWidth, H = window.innerHeight, bw = bub.offsetWidth || 220, bh = bub.offsetHeight || 40, x = (W - bw) / 2, y = 250, s = new pc.Vec3();
      try { cam.camera.worldToScreen(new pc.Vec3(D.x, .75, D.z), s); if (s.z > 0 && s.x > 0 && s.x < W && s.y > 0 && s.y < H) { x = s.x - bw / 2; y = s.y - bh - 14; } } catch (e) { }
      bub.style.left = Math.max(8, Math.min(W - bw - 64, x)) + 'px'; bub.style.top = Math.max(250, Math.min(H - 425 - bh, y)) + 'px';          // stays above the Enter button and the joystick
    }
  }
  // the game's own block dog follows the player too: it stays hidden from the first frame, also while Dolly loads, or is hidden by the player
  var blockDog = null, bdTry = 0;
  function findBlockDog() { var k = world.children, i, c, m; for (i = 0; i < k.length; i++) { c = k[i]; if (c.children.length !== 11 || !c.children[0].render) continue; m = c.children[0].render.meshInstances[0].material; if (m && m.diffuse && Math.abs(m.diffuse.r - .71) < .05 && Math.abs(m.diffuse.g - .5) < .06 && Math.abs(m.diffuse.b - .25) < .06) return c; } return null; }
  function blockDogTick() { if (!blockDog) { if (bdTry++ % 40 === 0) blockDog = findBlockDog(); if (!blockDog) return; } var show = false; if (blockDog.shown === show) return; blockDog.shown = show; blockDog.find(function (n) { return !!n.render; }).forEach(function (n) { n.render.meshInstances.forEach(function (mi) { mi.visible = show; }); }); st.blockDog = show ? 'shown' : 'hidden'; }
  function tick(dt) {
    var P = window.__v.P, c = cam.getPosition(); clock += dt;
    var n = Math.max(1, Math.ceil(dt / st.step - 1e-6)), h = dt / n, k; for (k = 0; k < n; k++) move(h);
    D.sit += ((D.idle > 4 ? 1 : 0) - D.sit) * Math.min(1, dt * 3.5); st.mode = D.sp > .25 ? 'trot' : D.sit > .5 ? 'sit' : 'stand';
    var gy = st.pin && st.pin.y !== undefined ? st.pin.y : P.room ? .02 : (window.__vpeople && window.__vpeople.groundY ? window.__vpeople.groundY(D.x, D.z) : .02), d = Math.hypot(c.x - D.x, c.z - D.z), vis = st.on && d < st.hide, low = window.__h3d && window.__h3d.q === 'low', i = !st.pin && d > (low ? 6 : st.far) ? 1 : 0;
    var ps = st.pin && st.pin.s || 1; if (root._ps !== ps) { root.setLocalScale(ps, ps, ps); root._ps = ps; }
    root.enabled = vis; if (vis) { root.setLocalPosition(D.x, gy, D.z); root.setLocalEulerAngles(0, D.yaw, 0); sets.forEach(function (s, j) { if (s.e.enabled !== (j === i)) s.e.enabled = j === i; }); pose(sets[i], dt); }
    st.lod = i; st.pos = [+D.x.toFixed(2), +D.z.toFixed(2)]; guide(dt);
  }
  // dry run for testing: trot in a straight line at a fixed frame rate without drawing
  st.sim = function (fps, secs) { var P = window.__v.P, k = { x: P.x, z: P.z }, keep = JSON.parse(JSON.stringify(D)), dt = Math.min(st.maxDt, 1 / fps), n = Math.round(secs * fps), i, mx = 0, lastx; P.room = P.room; D.x = P.x - 6; D.z = P.z; D.lx = P.x; D.lz = P.z; D.sp = 0; D.ph = 0; D.moving = false; D.hy = 90; for (i = 0; i < n; i++) { lastx = D.x; var m = Math.max(1, Math.ceil(dt / st.step - 1e-6)), j; for (j = 0; j < m; j++) move(dt / m); mx = Math.max(mx, Math.abs(D.x - lastx)); } var o = { fps: fps, x: +(D.x - P.x).toFixed(3), z: +(D.z - P.z).toFixed(3), phase: +D.ph.toFixed(3), maxStep: +mx.toFixed(3) }; for (var q in keep) D[q] = keep[q]; return o; };
  app.on('update', function (dt) {
    if (!world) world = app.root.findByName('VilleWorld'); if (world) blockDogTick();
    if (st.err) return;
    if (!started) {
      world = app.root.findByName('VilleWorld'); cam = app.root.findByName('VilleCam'); if (!world || !cam || !window.__v) return; started = true;      // she does not wait for the buildings, so she is there from the start
      fetch(BASE + 'dolly.json').then(function (r) { return r.json(); }).then(function (j) {
        R = j; root = new pc.Entity('DollyRoot'); root.setLocalScale(st.sc, st.sc, st.sc); world.addChild(root);
        load('dolly', function (a) { try { build(a, 0); load('dolly_far', function (b) { try { build(b, 1); dress(); var s = spot(); D.x = s[0]; D.z = s[1]; D.lx = window.__v.P.x; D.lz = window.__v.P.z; D.room = window.__v.P.room; st.ready = true; } catch (e) { st.err = 'far: ' + e.message; } }); } catch (e) { st.err = 'setup: ' + e.message; } });
      }).catch(fail('json')); return;
    }
    if (st.ready) { try { tick(Math.min(st.maxDt, dt || .016)); } catch (e) { st.err = 'tick: ' + e.message; } }
  });
})();
