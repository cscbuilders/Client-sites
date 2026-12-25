/* PRIVATE SCRATCH. Lighting pass for the three looks (A sunset, B day, C night). Loads last and only re-tunes what the
   game's own look script already sets: sky picture, sky light, sun colour, fog, exposure and grading, plus a few warm
   street-lamp lights at night. Nothing in the live game's code is edited. Off: play.html?light=off or __vlight.set(false). */
(function () {
  if (window.__vlight) return;
  var app = pc.app || pc.AppBase.getApplication();
  var st = window.__vlight = { on: !/[?&]light=off/.test(location.search), err: '', look: '', applied: '', info: {} };
  var world, cam, sun, dome, ready = false, orig = {}, atl = {}, sky = {}, lamps = [], pool = [], rig = null, aimed = null, frameN = 0, ring = [], hold = 0, dusk0, tookDusk = false;
  function C(h) { return new pc.Color().fromString(h); }
  function frame() { try { var rp = cam.camera.renderPasses && cam.camera.renderPasses[0]; return rp && rp.cameraFrame; } catch (e) { return null; } }
  function fogObj() { var f = app.scene.fog; return f && typeof f === 'object' ? f : null; }

  // sky: gradient stops from straight up (0) to the horizon (.5) and below; env: the same idea for the light the sky gives off,
  // with a warm ground colour below the horizon so undersides and shadow sides pick up bounce instead of flat blue
  var LOOK = {
    B: { sky: [[0, '#1b4898'], [.2, '#2a66ba'], [.36, '#5f97d6'], [.45, '#98bfe6'], [.487, '#cbdbe6'], [.502, '#eee7d6'], [.54, '#e4dcc8'], [1, '#d8d0bc']],
      env: [[0, '#2f5cae'], [.3, '#6f9bd6'], [.46, '#cfd9e2'], [.5, '#efe4cc'], [.52, '#8a7f66'], [1, '#6e6a55']], skyI: .9, el: 42,
      sunC: '#ffedc8', disc: '#fffef6', glow: 'rgba(255,246,220,', discR: 7, glowR: 110, clouds: { n: 12, top: 'rgba(255,255,255,', under: 'rgba(150,170,200,', a: .46, y0: 160, y1: 238 },
      fog: '#dfe5e6', fogEnd: 520, ex: (/[?&]dayex=([\d.]+)/.exec(location.search) || [0, .94])[1] * 1, sat: 1.07, con: 1.08, bloom: .03, vig: .28 },
    A: { sky: [[0, '#25306a'], [.2, '#4a4f96'], [.34, '#9a6f9e'], [.42, '#e08a78'], [.475, '#ffb86a'], [.5, '#ffd89a'], [.52, '#e9b990'], [1, '#c79c84']],
      env: [[0, '#38457e'], [.3, '#7d7fae'], [.44, '#d9a892'], [.5, '#ffcf96'], [.52, '#6f645a'], [1, '#5c544e']], skyI: 1.15, el: 15,
      sunC: '#ffbf85', disc: '#fff3cf', glow: 'rgba(255,190,110,', discR: 8, glowR: 190, clouds: { n: 13, top: 'rgba(255,196,150,', under: 'rgba(120,80,130,', a: .62, y0: 160, y1: 240 },
      fog: '#e8c3a6', fogEnd: 480, ex: 1.04, sat: 1.07, con: 1.09, bloom: .05, vig: .3 },
    C: { sky: [[0, '#02030a'], [.25, '#060b1f'], [.4, '#0e1638'], [.47, '#221f4a'], [.497, '#553462'], [.51, '#3a2848'], [1, '#17131f']],
      env: [[0, '#151a33'], [.3, '#262b4e'], [.46, '#3f3c60'], [.5, '#584a68'], [.52, '#2a2932'], [1, '#222128']], skyI: 1.2, el: 40,
      sunC: '#8f9cc6', disc: '#f1f4ff', glow: 'rgba(170,190,255,', discR: 9, glowR: 90, stars: 620, clouds: { n: 7, top: 'rgba(70,64,110,', under: 'rgba(20,18,40,', a: .5, y0: 170, y1: 238 },
      fog: '#1b1f3a', fogEnd: 440, ex: 1.08, sat: 1.04, con: 1.12, bloom: .11, vig: .38, lamps: 1 }
  };
  function rng(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  // where a world direction lands on the dome's sky picture (the dome is the engine's own sphere, so its unwrap is known)
  function dirToXY(d) {
    var q = dome.getRotation().clone().invert(), v = q.transformVector(d, new pc.Vec3()).normalize();
    var phi = Math.atan2(v.z, v.x), i, a, b, u = 0;
    for (i = 0; i < ring.length; i++) { a = ring[i]; b = ring[(i + 1) % ring.length]; var pb = b[0] + (i === ring.length - 1 ? 2 * Math.PI : 0), ph = phi < a[0] && i === ring.length - 1 ? phi + 2 * Math.PI : phi; if (ph >= a[0] && ph <= pb && pb - a[0] > 1e-6) { var ub = b[1]; if (Math.abs(ub - a[1]) > .5) ub += a[1] > ub ? 1 : -1; u = a[1] + (ub - a[1]) * (ph - a[0]) / (pb - a[0]); break; } }
    return [((u % 1) + 1) % 1 * 1024, Math.acos(Math.max(-1, Math.min(1, v.y))) / Math.PI * 512];      // row 0 of the picture is straight up
  }
  function blob(g, x, y, rx, ry, stops) {
    [-1024, 0, 1024].forEach(function (o) {
      if (x + o + rx < 0 || x + o - rx > 1024) return; g.save(); g.translate(x + o, y); g.scale(1, ry / rx);
      var r = g.createRadialGradient(0, 0, 0, 0, 0, rx); stops.forEach(function (s) { r.addColorStop(s[0], s[1]); }); g.fillStyle = r; g.beginPath(); g.arc(0, 0, rx, 0, 7); g.fill(); g.restore();
    });
  }
  function paintSky(k) {
    var L = LOOK[k], c = document.createElement('canvas'), g, gr, i, R = rng(k.charCodeAt(0) * 977 + 11); c.width = 1024; c.height = 512; g = c.getContext('2d');
    gr = g.createLinearGradient(0, 0, 0, 512); L.sky.forEach(function (s) { gr.addColorStop(s[0], s[1]); }); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
    var p = dirToXY(sun.up), sx = p[0], sy = p[1], el = Math.asin(Math.max(-1, Math.min(1, sun.up.y))), wide = 1 / Math.max(.35, Math.cos(el)); st.info[k] = { sunXY: [Math.round(sx), Math.round(sy)], elev: Math.round(el * 57.3) };
    if (L.stars) for (i = 0; i < L.stars; i++) { var yy = 246 * Math.pow(R(), 1.25), a = (.25 + .75 * R()) * (1 - yy / 300), sz = R() < .06 ? 2.1 : 1.2; g.fillStyle = 'rgba(' + (225 + 30 * R() | 0) + ',' + (228 + 20 * R() | 0) + ',255,' + a.toFixed(2) + ')'; g.fillRect(1024 * R(), yy, sz, sz); }
    // a soft band of light along the horizon on the sun's side, then the glow and the disc itself
    blob(g, sx, 256, 330, 46, [[0, L.glow + (k === 'C' ? '.10)' : '.42)')], [1, L.glow + '0)']]);
    blob(g, sx, sy, L.glowR * wide, L.glowR, [[0, L.glow + (k === 'C' ? '.5)' : '.85)')], [.12, L.glow + (k === 'C' ? '.22)' : '.5)')], [.4, L.glow + '.14)'], [1, L.glow + '0)']]);
    blob(g, sx, sy, L.discR * wide, L.discR, [[0, L.disc], [.8, L.disc], [1, L.glow + '0)']]);
    // cloud banks: each a handful of soft puffs, a darker underside first, then the lit top a few pixels higher
    var cl = L.clouds; for (i = 0; i < cl.n; i++) {
      var cx = 1024 * R(), cy = cl.y0 + (cl.y1 - cl.y0) * Math.pow(R(), .8), w = 50 + 110 * R(), near = 1 - (cy - cl.y0) / (cl.y1 - cl.y0 + 1), n = 4 + (R() * 5 | 0), j;
      for (j = 0; j < n; j++) {
        var px = cx + (R() - .5) * w * 1.6, py = cy + (R() - .5) * 7 * (1 + near), rx = w * (.35 + .45 * R()), ry = (5 + 9 * R()) * (.6 + .9 * near), al = cl.a * (.55 + .45 * R());
        blob(g, px, py + ry * .35, rx, ry, [[0, cl.under + (al * .55).toFixed(2) + ')'], [1, cl.under + '0)']]);
        blob(g, px, py - ry * .2, rx * .9, ry * .8, [[0, cl.top + al.toFixed(2) + ')'], [.5, cl.top + (al * .5).toFixed(2) + ')'], [1, cl.top + '0)']]);
      }
    }
    return c;
  }
  function envAtlas(k) {
    var c = document.createElement('canvas'), g, gr; c.width = 256; c.height = 128; g = c.getContext('2d'); gr = g.createLinearGradient(0, 0, 0, 128);
    LOOK[k].env.forEach(function (s) { gr.addColorStop(s[0], s[1]); }); g.fillStyle = gr; g.fillRect(0, 0, 256, 128);
    var t = new pc.Texture(app.graphicsDevice, { mipmaps: false }); t.setSource(c); t.projection = pc.TEXTUREPROJECTION_EQUIRECT;
    var src = pc.EnvLighting.generateLightingSource(t), a = pc.EnvLighting.generateAtlas(src, { size: /[?&]env=512/.test(location.search) ? 512 : 256 }); src.destroy(); t.destroy(); return a;      // quarter the memory of the engine's default; these skies are smooth gradients
  }
  var AZ = [-.72, .69];
  function aim(k) { var e = LOOK[k].el * Math.PI / 180, d = new pc.Vec3(AZ[0] * Math.cos(e), Math.sin(e), AZ[1] * Math.cos(e)).normalize(); if (sun.up.dot(d) < .99995) sun.setRotation(new pc.Quat().setFromDirections(pc.Vec3.UP, d)); aimed = d; }
  function which() { var i = sun.light.intensity; return Math.abs(i - 2.9) < .01 ? 'A' : Math.abs(i - 3.1) < .01 ? 'B' : (Math.abs(i - .5) < .01 || Math.abs(i - .95) < .01) ? 'C' : ''; }
  function capture(k) {
    var s = app.scene, f = frame(), fo = fogObj(), m = dome.render.meshInstances[0].material, tex = m.emissiveMap;
    orig[k] = { rot: sun.getLocalRotation().clone(), env: s.envAtlas, skyI: s.skyboxIntensity, sunC: sun.light.color.clone(), ex: s.exposure, fog: (fo ? fo.color : s.fogColor).clone(), fogEnd: fo ? fo.end : s.fogEnd,
      sat: f && f.grading.saturation, con: f && f.grading.contrast, bloom: f && f.bloom.intensity, vig: f && f.vignette.intensity, tex: tex, src: tex && tex.getSource() };
  }
  function setFog(col, end) { var fo = fogObj(); if (fo) { fo.color = col; if (end) fo.end = end; } else { app.scene.fogColor = col; if (end) app.scene.fogEnd = end; } }
  function grade(sat, con, bloom, vig) { var f = frame(); if (!f || sat == null) return; if (f.grading.saturation === sat && f.grading.contrast === con && f.bloom.intensity === bloom && f.vignette.intensity === vig) return; f.grading.saturation = sat; f.grading.contrast = con; f.bloom.intensity = bloom; f.vignette.intensity = vig; f.update(); }
  function apply(k) {
    var L = LOOK[k], s = app.scene, o = orig[k];
    if (!atl[k]) atl[k] = envAtlas(k);
    aim(k);
    if (!sky[k]) sky[k] = paintSky(k);
    if (o.tex && o.tex.getSource() !== sky[k]) o.tex.setSource(sky[k]);
    if (s.envAtlas !== atl[k]) s.envAtlas = atl[k];
    if (s.skyboxIntensity !== L.skyI) s.skyboxIntensity = L.skyI;
    sun.light.color = C(L.sunC); if (s.exposure !== L.ex) s.exposure = L.ex; setFog(C(L.fog), L.fogEnd); grade(L.sat, L.con, L.bloom, L.vig);
    st.applied = k;
  }
  function same(a, b) { return Math.abs(a.r - b.r) + Math.abs(a.g - b.g) + Math.abs(a.b - b.b) < .004; }
  // hand back only what is still exactly as this script left it, so a room or another script that has since set its own value keeps it
  function release() {
    var k = st.applied, o = orig[k], L = LOOK[k], s = app.scene, f = frame(), fo = fogObj(); if (!k || !o) { st.applied = ''; return; }
    if (o.tex && o.src && o.tex.getSource() === sky[k]) o.tex.setSource(o.src);
    if (s.envAtlas === atl[k]) { s.envAtlas = o.env; if (s.skyboxIntensity === L.skyI) s.skyboxIntensity = o.skyI; }
    if (aimed && sun.up.dot(aimed) > .99995) sun.setLocalRotation(o.rot);
    if (same(sun.light.color, C(L.sunC))) sun.light.color = o.sunC.clone();
    if (s.exposure === L.ex) s.exposure = o.ex;
    if (same(fo ? fo.color : s.fogColor, C(L.fog))) setFog(o.fog.clone(), 0);
    if ((fo ? fo.end : s.fogEnd) === L.fogEnd) { if (fo) fo.end = o.fogEnd; else s.fogEnd = o.fogEnd; }
    if (f && f.grading.saturation === L.sat && f.grading.contrast === L.con && f.bloom.intensity === L.bloom) { f.grading.saturation = o.sat; f.grading.contrast = o.con; f.bloom.intensity = o.bloom; }
    if (f && f.vignette.intensity === L.vig) f.vignette.intensity = o.vig; if (f) f.update();
    lampsOn(false); st.applied = ''; aimed = null;
    if (window.__vbb && tookDusk) { window.__vbb.naturalDusk = dusk0; tookDusk = false; }
  }
  // night only: a small pool of warm lights that sit on the nearest street lamps and a few doorways. No shadows from them.
  var SPOTS = [[22, 3.3, 47.9, 10, 0, 1.3], [12.6, 3.3, 58.4, 10, 0, 1.2], [15.4, 3.6, 66.9, 9, 0, .8], [14.4, 3.0, 67.9, 8, 0, .8], [17.6, 2.6, 79.6, 8, 0, 1.0], [25.6, 2.8, 79.6, 9, 0, 1.0]], lampAt = [1e9, 1e9];
  function findLamps() {
    world.children.forEach(function (n) { if (!n.render || n.render.type !== 'sphere') return; var m = n.render.meshInstances[0] && n.render.meshInstances[0].material, p = n.getLocalPosition(); if (m && m.emissive && Math.abs(m.emissive.r - 1) < .02 && Math.abs(m.emissive.g - .886) < .02 && Math.abs(m.emissive.b - .659) < .02 && p.y > 4 && p.y < 6) lamps.push([p.x, p.y - .25, p.z, 15, 0, 2.0]); });
    SPOTS.forEach(function (q) { lamps.push(q); }); st.info.lamps = lamps.length;
  }
  function wantLamps() { var H = window.__h3d; return st.lamps != null ? st.lamps : H && H.q === 'low' ? 2 : 6; }      // fewer and shorter-reaching on low quality
  function lampsOn(on) { pool.forEach(function (e) { if (e.enabled !== on) e.enabled = on; }); st.lampsOn = on ? pool.length : 0; }
  function lampTick() {
    var H = window.__h3d, low = H && H.q === 'low', want = wantLamps(), P = window.__v.P, i;
    if (!rig) { rig = new pc.Entity('VLightRig'); app.root.addChild(rig); }      // not under VilleWorld: other scripts treat a light child of the world as the sun
    while (pool.length < want) { var e = new pc.Entity('VLightLamp'); e.addComponent('light', { type: 'omni', color: C('#ffcf96'), intensity: 2.2, range: 15, castShadows: false, falloffMode: pc.LIGHTFALLOFF_INVERSESQUARED }); e.enabled = false; rig.addChild(e); pool.push(e); }
    while (pool.length > want) pool.pop().destroy();
    lamps.forEach(function (q) { q[4] = (q[0] - P.x) * (q[0] - P.x) + (q[2] - P.z) * (q[2] - P.z); });
    var near = lamps.slice().sort(function (a, b) { return a[4] - b[4]; }).slice(0, want);
    for (i = 0; i < pool.length; i++) { var q = near[i], e2 = pool[i]; if (!q || q[4] > 70 * 70) { e2.enabled = false; continue; } e2.setLocalPosition(q[0], q[1], q[2]); var rg = q[3] * (low ? .75 : 1); if (e2.light.range !== rg) e2.light.range = rg; if (e2.light.intensity !== q[5]) e2.light.intensity = q[5]; e2.enabled = true; }
    lampAt = [P.x, P.z];
    st.lampsOn = pool.filter(function (e3) { return e3.enabled; }).length;
  }
  function tick() {
    var P = window.__v.P, k = which(), vbb = window.__vbb; st.look = k; frameN++;
    if (!st.on || P.room || !k) { if (st.applied) release(); return; }
    if (st.applied && st.applied !== k) { release(); hold = 2; }                       // the look changed: hand everything back first
    if (!st.applied) {
      if (vbb && !tookDusk) { dusk0 = vbb.naturalDusk; vbb.naturalDusk = false; tookDusk = true; hold = Math.max(hold, 2); }   // the draft's own dusk tweak steps aside while this is on
      if (hold > 0 || (vbb && vbb.dusk)) { hold--; return; }
      if (!dome.render.meshInstances[0].material.emissiveMap) return;
      capture(k);
    }
    apply(k);
    if (LOOK[k].lamps) { if ((!st.lampsOn && wantLamps() > 0) || pool.length !== wantLamps() || Math.abs(P.x - lampAt[0]) + Math.abs(P.z - lampAt[1]) > 2) lampTick(); } else if (st.lampsOn) lampsOn(false);
  }
  st.set = function (on) { st.on = !!on; };
  var lm = /[?&]lamps=(\d+)/.exec(location.search); if (lm) st.lamps = Math.min(12, +lm[1]);
  app.on('update', function () {
    if (st.err) return;
    try {
      if (!ready) {
        world = app.root.findByName('VilleWorld'); cam = app.root.findByName('VilleCam'); if (!window.__v || !world || !cam) return;
        world.children.forEach(function (n) { if (n.light && n.light.type === 'directional') sun = n; if (n.render && n.getLocalScale().x > 2000) dome = n; });
        if (!sun || !dome || !frame()) return;
        var pos = [], uv = [], i, best = 9; dome.render.meshInstances[0].mesh.getPositions(pos); dome.render.meshInstances[0].mesh.getUvs(0, uv);
        for (i = 0; i < pos.length / 3; i++) best = Math.min(best, Math.abs(pos[i * 3 + 1]));
        for (i = 0; i < pos.length / 3; i++) if (Math.abs(Math.abs(pos[i * 3 + 1]) - best) < 1e-5 && pos[i * 3 + 1] >= 0) ring.push([Math.atan2(pos[i * 3 + 2], pos[i * 3]), uv[i * 2]]);
        ring.sort(function (a, b) { return a[0] - b[0]; }); st.info.ring = ring.length; if (ring.length < 8) throw new Error('sky unwrap not found');
        findLamps(); ready = true;
      }
      tick();
    } catch (e) { st.err = 'light: ' + e.message; try { release(); } catch (e2) { } }
  });
})();
