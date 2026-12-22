(function () {
  // OLD WEST + FUTURE MOUNTS (private preview, NOT in manifest.json). A black-and-white Paint horse (free, starter lot) and a robotic horse
  // (unlocks by in-game coins only). Original meshes from ville/tools/horses_glb.py -> ville/live/models/horses/*.glb. No outside assets.
  // Key ville28. No prices, no real brands, no weapons.
  if (window.__vhs) return; window.__vhs = 1;
  var app = pc.app || pc.AppBase.getApplication(), v, world, cam, meE, ready = false;
  var RAW = 'https://raw.githubusercontent.com/cscbuilders/client-sites/ville/ville/live/';
  var BASE = window.__VL || RAW, MM = BASE + 'models/horses/', TX = BASE + 'tex/horses/';
  var UNLOCK = 150;                                   // coins (existing in-game progression) that wake the robot horse
  var S = { pa: { x: -17, z: 21, yaw: 90 }, rb: { x: 17, z: 21, yaw: -90 }, rob: 0 };
  try { var sv = JSON.parse(localStorage.getItem('ville28') || 'null'); if (sv && sv.pa && sv.rb) S = sv; } catch (e) { }
  function save() { try { localStorage.setItem('ville28', JSON.stringify(S)); } catch (e) { } }
  function C(h) { return new pc.Color().fromString(h); }
  function coins() { try { return window.__vc && window.__vc.get ? window.__vc.get() : 0; } catch (e) { return 0; } }

  // ---------- materials ----------
  var texA = null, LED = [];
  function coatTex(cb) { if (!texA) { texA = new pc.Asset('hs_paint', 'texture', { url: TX + 'paint_c.jpg' }, { srgb: true, anisotropy: 4 }); app.assets.add(texA); app.assets.load(texA); } if (texA.resource) cb(texA.resource); else texA.ready(function (a) { cb(a.resource); }); }
  function M(c, o) {
    o = o || {}; var m = new pc.StandardMaterial(); m.diffuse = C(c); m.useMetalness = true; m.metalness = o.metal || 0; m.gloss = o.gloss == null ? 0.4 : o.gloss;
    if (o.em) { m.emissive = C(o.em); m.emissiveIntensity = o.ei || 2.4; LED.push(m); m.baseEi = m.emissiveIntensity; }
    else { var f = o.fill == null ? 0.22 : o.fill, k = C(c); m.emissive = new pc.Color(k.r * f, k.g * f, k.b * f); m.diffuseVertexColor = true; m.emissiveVertexColor = true; }
    m.update(); return m;
  }
  var LIB = null;
  function lib() {
    if (LIB) return LIB;
    var coat = M('#ffffff', { gloss: 0.42, fill: 0 }); coat.emissive = new pc.Color(0.3, 0.3, 0.3); coat.diffuseVertexColor = true; coat.emissiveVertexColor = true;
    coatTex(function (t) { coat.diffuseMap = t; coat.emissiveMap = t; coat.update(); });
    LIB = {
      coat: coat, mane: M('#0e0d10', { gloss: 0.3, fill: 0.3 }), hoof: M('#2a2019', { gloss: 0.5 }), eye: M('#120c0a', { gloss: 0.98, fill: 0.05 }), eye_hi: M('#ffffff', { fill: 1 }), nostril: M('#3b2a2c', { gloss: 0.2 }),
      bridle: M('#5b3a22', { gloss: 0.45 }), blanket: M('#2a7e8e', { gloss: 0.1 }), blanket_trim: M('#e8dcc4', { gloss: 0.2 }), leather: M('#4e2e1a', { gloss: 0.55, fill: 0.1 }), steel: M('#cfd3d9', { metal: 1, gloss: 0.8, fill: 0 }),
      robo_dark: M('#262a33', { metal: 0.45, gloss: 0.55, fill: 0.4 }), robo_metal: M('#8d97a3', { metal: 0.6, gloss: 0.7, fill: 0.44 }), robo_trim: M('#c79a45', { metal: 0.9, gloss: 0.7, fill: 0.2 }),
      led_cyan: M('#000000', { em: '#39c6ff', ei: 2.6 }), led_amber: M('#000000', { em: '#ffb347', ei: 2.2 })
    };
    return LIB;
  }
  function dress(root) {
    var L = lib();
    root.findComponents('render').forEach(function (r) { r.meshInstances.forEach(function (mi) { var n = mi.material && mi.material.name; if (n && L[n]) mi.material = L[n]; mi.castShadow = true; }); });
  }
  function loadModel(name, cb) {
    var a = new pc.Asset('hs_' + name, 'container', { url: MM + name + '.glb' }); app.assets.add(a);
    a.ready(function () { cb(a.resource.instantiateRenderEntity({})); }); app.assets.load(a);
  }

  // ---------- rig ----------
  function Rig(kind, st) {
    this.kind = kind; this.st = st; this.root = new pc.Entity('hs_' + kind); this.root.setLocalPosition(st.x, 0, st.z); this.root.setLocalEulerAngles(0, st.yaw, 0);
    this.ph = Math.random() * 6; this.sp = 0; this.pose = {}; this.ready = false; this.mt = 0; this.mount = 0; var me = this;
    loadModel(kind, function (e) { me.root.addChild(e); dress(e); me.find(e); me.ready = true; });
  }
  Rig.prototype.find = function (e) {
    var P = this.pose; ['body', 'neck', 'head', 'tail', 'legFR_u', 'legFR_l', 'legFL_u', 'legFL_l', 'legHR_u', 'legHR_l', 'legHL_u', 'legHL_l'].forEach(function (n) { var x = e.findByName(n); if (x) P[n] = x; });
  };
  var GAITS = { paint: [['Walk', 0, 20], ['Trot', 0.65, 26], ['Gallop', 1.35, 34]], robot: [['Cruise', 0.5, 20], ['Sprint', 1.3, 28], ['Boost', 2.2, 32]] };
  Rig.prototype.animate = function (dt, speed, gait) {
    if (!this.ready) return; var P = this.pose, amp = gait ? gait[2] : 22, mv = Math.min(1, speed);
    this.sp += (mv - this.sp) * Math.min(1, dt * 8); this.ph += dt * (3.2 + this.sp * (gait ? 4.5 + gait[1] * 2.5 : 5)) * (this.sp > 0.05 ? 1 : 0.0);
    var s = this.sp, ph = this.ph, kind = this.kind, bob = 0;
    var off = (gait && gait[1] > 0.9) ? { FR: 0, FL: 0.45, HR: 3.3, HL: 3.75 } : { FR: 0, HL: 0.6, FL: 3.14, HR: 3.14 + 0.6 };
    ['FR', 'FL', 'HR', 'HL'].forEach(function (k) {
      var u = P['leg' + k + '_u'], l = P['leg' + k + '_l']; if (!u || !l) return; var a = Math.sin(ph + off[k]), front = k[0] === 'F';
      u.setLocalEulerAngles(-a * amp * s * (front ? 1 : 0.85), 0, 0);
      var flex = Math.max(0, Math.cos(ph + off[k] + 0.3)); l.setLocalEulerAngles(flex * (front ? 55 : 45) * s, 0, 0);
    });
    bob = Math.abs(Math.sin(ph * 2)) * 0.035 * s; this.bob = bob;
    var breath = Math.sin(this.mt * 1.6) * 0.008;
    if (P.body) P.body.setLocalPosition(0, bob + breath, 0);
    if (P.neck) P.neck.setLocalEulerAngles(Math.sin(ph * 2 + 1) * 2.5 * s + (this.mount > 0 ? this.mount * 8 : 0), Math.sin(this.mt * 0.7) * 3 * (1 - s), 0);
    if (P.head) P.head.setLocalEulerAngles(Math.sin(ph * 2) * 3 * s - this.mount * 6, 0, 0);
    if (P.tail) P.tail.setLocalEulerAngles(Math.sin(ph + 1) * 6 * s + Math.sin(this.mt * 1.9) * 4, Math.sin(this.mt * 1.2) * 8 * (1 - s) + Math.sin(ph) * 6 * s, 0);
  };

  // ---------- UI ----------
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:7;user-select:none;-webkit-user-select:none';
  document.body.appendChild(ui);
  function btn(css, fn) { var d = document.createElement('div'); d.style.cssText = 'position:absolute;pointer-events:auto;border-radius:12px;padding:9px 13px;font-weight:800;font-size:15px;display:none;' + css; d.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); fn(); }); ui.appendChild(d); return d; }
  var mBtn = btn('right:10px;bottom:256px;background:#e8dcc4;color:#2a1a0e;', function () { onMount(); });
  var gBtn = btn('right:10px;bottom:310px;background:rgba(12,15,24,.78);color:#fff;border:1px solid rgba(255,255,255,.3);', function () { gi = (gi + 1) % 3; });
  var hint = document.createElement('div'); hint.style.cssText = 'position:absolute;left:50%;transform:translateX(-50%);bottom:196px;background:rgba(12,15,24,.78);color:#fff;border-radius:10px;padding:7px 12px;font-size:13px;font-weight:700;display:none;text-align:center'; ui.appendChild(hint);

  // ---------- state ----------
  var pa, rb, cur = null, phase = 'idle', pt = 0, gi = 0, lx = 0, lz = 0, tm = 0, yaw = 0, ridden = null, sit = 1.62, base = null, mv0 = null, liftR = 0, liftC = 0;
  function road(x, z) { return (Math.abs(x) < 4.6 && z > -99 && z < 99) || (z > 5.4 && z < 14.6 && x > -124 && x < 204); }
  function offOthers() { var d = document.querySelectorAll('div'); for (var i = 0; i < d.length; i++) { if (d[i].children.length === 0 && d[i].style.display !== 'none' && /^Hop off /.test(d[i].textContent || '')) d[i].dispatchEvent(new Event('pointerdown', { bubbles: true, cancelable: true })); } }
  function onMount() {
    if (!v) return;
    if (phase === 'riding') { phase = 'dismount'; pt = 0; v.P.goal = null; mv0 = { x: v.P.x, z: v.P.z }; return; }
    if (phase !== 'idle') return;
    var r = nearest(3.2); if (!r || (r === rb && !S.rob)) return; offOthers(); ridden = r; cur = r; phase = 'mount'; pt = 0; v.P.goal = null; mv0 = { x: v.P.x, z: v.P.z }; yaw = r.st.yaw;
  }
  function nearest(d) { var P = v.P, best = null, bd = d; [pa, rb].forEach(function (r) { var q = Math.hypot(P.x - r.st.x, P.z - r.st.z); if (q < bd) { bd = q; best = r; } }); return best; }
  function ease(t) { return t * t * (3 - 2 * t); }

  function setup() {
    v = window.__v; world = app.root.findByName('VilleWorld'); cam = app.root.findByName('VilleCam'); if (!v || !world || !cam) return false;
    world.children.forEach(function (c) { var p = c.getLocalPosition(); if (!c.render && !c.light && !c.camera && c.children.length === 2 && Math.abs(p.x - v.P.x) < 0.2 && Math.abs(p.z - v.P.z) < 0.2) meE = c; });
    if (!meE) return false;
    pa = new Rig('paint', S.pa); rb = new Rig('robot', S.rb); world.addChild(pa.root); world.addChild(rb.root);
    // robot pad: dark plate + cyan ring, and a small wooden sign for the Paint at the hitching rail
    var L = lib();
    var pad = new pc.Entity(); pad.addComponent('render', { type: 'cylinder', material: M('#14161b', { metal: 0.4, gloss: 0.5 }) }); pad.setLocalScale(3.2, 0.06, 3.2); pad.setLocalPosition(S.rb.x, 0.025, S.rb.z); world.addChild(pad);
    var ring = new pc.Entity(); ring.addComponent('render', { type: 'cylinder', material: L.led_cyan }); ring.setLocalScale(3.5, 0.02, 3.5); ring.setLocalPosition(S.rb.x, 0.012, S.rb.z); world.addChild(ring); rb.ring = ring;
    var rail = M('#6b4a2c', { gloss: 0.3 });
    [-1.45, 1.45].forEach(function (o) { var e = new pc.Entity(); e.addComponent('render', { type: 'box', material: rail, castShadows: true }); e.setLocalScale(0.12, 1.25, 0.12); e.setLocalPosition(S.pa.x - 1.8, 0.62, S.pa.z + o); world.addChild(e); });
    var bar = new pc.Entity(); bar.addComponent('render', { type: 'box', material: rail, castShadows: true }); bar.setLocalScale(0.1, 0.1, 2.9); bar.setLocalPosition(S.pa.x - 1.8, 1.05, S.pa.z); world.addChild(bar);
    lx = v.P.x; lz = v.P.z; return true;
  }

  app.on('update', function (dt) {
    if (!ready) { ready = setup(); if (!ready) return; }
    var P = v.P; tm += dt; pa.mt = rb.mt = tm;
    var dx = P.x - lx, dz = P.z - lz, d = Math.hypot(dx, dz), mv = d > 0.004 && d < 2;
    if ((phase === 'riding' || phase === 'mount') && P.room) { phase = 'idle'; ridden.st.x = P.back.x + 1.6; ridden.st.z = P.back.z + 1.2; ridden.root.setLocalPosition(ridden.st.x, 0, ridden.st.z); save(); ridden = null; cur = null; }
    var gait = ridden ? GAITS[ridden.kind][gi] : null;
    // unlock the robot by in-game coins only (never spends them)
    if (!S.rob && coins() >= UNLOCK) { S.rob = 1; save(); }
    S_led(rb, S.rob);
    if (phase === 'mount' || phase === 'dismount') {
      pt += dt / 0.7; var k = ease(Math.min(1, pt)); ridden.mount = Math.sin(Math.min(1, pt) * 3.14);
      var rs = ridden.st, ya = rs.yaw * 0.01745, sx = Math.cos(ya), sz = -Math.sin(ya);
      if (phase === 'mount') { P.x = mv0.x + (rs.x - mv0.x) * k; P.z = mv0.z + (rs.z - mv0.z) * k; }
      else { P.x = mv0.x + (rs.x + sx * 1.25 - mv0.x) * k; P.z = mv0.z + (rs.z + sz * 1.25 - mv0.z) * k; }
      var mp = meE.getLocalPosition(), arc = phase === 'mount' ? k : 1 - k, hop = Math.sin(Math.min(1, pt) * 3.14) * 0.35;
      liftR = sit * arc + hop; liftC = 1.4 * (phase === 'mount' ? k : 1 - k);
      if (pt >= 1) { if (phase === 'mount') { phase = 'riding'; yaw = rs.yaw; } else { phase = 'idle'; ridden = null; cur = null; save(); } }
      if (ridden) ridden.animate(dt, 0, gait);
    } else if (phase === 'riding') {
      var boost = gait[1];
      if (mv && road(P.x, P.z) && road(P.x + dx * (1 + boost), P.z + dz * (1 + boost))) { P.x += dx * boost; P.z += dz * boost; }
      var dx2 = P.x - lx, dz2 = P.z - lz, sp = Math.hypot(dx2, dz2) / Math.max(dt, 1e-3), moving = mv;
      if (moving) { var ty = Math.atan2(dx, dz) * 57.2958, df = ((ty - yaw + 540) % 360) - 180; yaw += df * Math.min(1, dt * 7); }
      ridden.root.setLocalPosition(P.x, 0, P.z); ridden.root.setLocalEulerAngles(0, yaw, 0);
      ridden.st.x = P.x; ridden.st.z = P.z; ridden.st.yaw = yaw;
      ridden.animate(dt, moving ? Math.min(1, 0.35 + gait[1] * 0.35) : 0, gait);
      liftR = sit + (ridden.bob || 0); liftC = 1.4;
    } else {
      liftR = 0; liftC = 0;
      pa.animate(dt, 0, null); rb.animate(dt, 0, null);
      // solid horses: push the player out of two circles along each horse
      [pa, rb].forEach(function (r) {
        var a = r.st.yaw * 0.01745, ux = Math.sin(a), uz = Math.cos(a);
        [-1.05, -0.75, 0, 0.75, 1.05].forEach(function (o) { var cx = r.st.x + ux * o, cz = r.st.z + uz * o, ddx = P.x - cx, ddz = P.z - cz, dd = Math.hypot(ddx, ddz), R = Math.abs(o) > 1 ? 0.45 : 0.62; if (dd < R && !P.room) { if (dd < 1e-3) { ddx = uz; ddz = -ux; dd = 1; } P.x = cx + ddx / dd * R; P.z = cz + ddz / dd * R; } });
      });
    }
    lx = P.x; lz = P.z;
    // labels
    var lab = '', glab = '', hn = '';
    if (!P.room) {
      if (phase === 'riding') { lab = 'Hop off'; glab = ridden.kind === 'paint' ? 'Pace: ' + gait[0] : 'Drive: ' + gait[0]; }
      else if (phase === 'idle') { var n = nearest(3.2); if (n === pa) lab = 'Mount the Paint horse'; else if (n === rb) { if (S.rob) lab = 'Mount the robot horse'; else hn = 'Robot horse wakes up at ' + UNLOCK + ' coins. You have ' + coins() + '.'; } }
    }
    if (lab !== mBtn.lab) { mBtn.lab = lab; mBtn.style.display = lab ? 'block' : 'none'; mBtn.textContent = lab; }
    if (glab !== gBtn.lab) { gBtn.lab = glab; gBtn.style.display = glab ? 'block' : 'none'; gBtn.textContent = glab; }
    if (hn !== hint.lab) { hint.lab = hn; hint.style.display = hn ? 'block' : 'none'; hint.textContent = hn; }
    if (rb.ring) rb.ring.setLocalScale(3.5 + Math.sin(tm * 2) * 0.04, 0.02, 3.5 + Math.sin(tm * 2) * 0.04);
  });
  // lifts are applied right before drawing so they sit on top of whatever the base game set this frame
  app.on('prerender', function () {
    if (!ready || (!liftR && !liftC)) return;
    if (liftR) { var mp = meE.getLocalPosition(); meE.setLocalPosition(mp.x, liftR, mp.z); }
    if (liftC) { var cp = cam.getLocalPosition(); cam.setLocalPosition(cp.x, cp.y + liftC, cp.z); }
  });
  function S_led(r, on) { if (r.ledOn === on) return; r.ledOn = on; LED.forEach(function (m) { m.emissiveIntensity = on ? m.baseEi : 0.15; m.update(); }); }
  window.__vhsTest = function () { return { phase: phase, pa: pa && pa.st, rb: rb && rb.st, rob: S.rob }; };
})();
