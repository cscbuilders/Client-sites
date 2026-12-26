/* The Ville: Cinematic looks (opt-in draft). Not in manifest.json.
   Turn on with ?cinema=1, 2 or 3 in the page address, or window.__vcin.set(n). 0 is off. The choice is kept in
   localStorage 'villeCinema' only when set() is called with keep = true.
     1 Golden Haze   warm, thick low haze that swallows the far end of the street
     2 Deep Shadow   clear air, rich colour, heavy shadow in corners and under things
     3 Blockbuster   cool teal air against warm brick, skin and signs
   Phones get the haze and colour only (no contact shadows). Low quality mode gets the same.
   It leaves alone everything villePrivLight.js compares each frame (saturation, contrast, bloom and vignette strength,
   fog colour and end, exposure, sun colour and angle), so the two never fight. Everything is handed back indoors. */
(function () {
  if (window.__vcin) return;
  var app = pc.app || pc.AppBase.getApplication(), KEY = 'villeCinema', n = 0;
  try { var m = /[?&]cinema=([0-3])\b/.exec(location.search); n = m ? +m[1] : +(localStorage.getItem(KEY) || 0); } catch (e) { }
  if (!(n >= 0 && n <= 3)) n = 0;
  var st = window.__vcin = { n: n, on: 0, err: '', phone: false };
  try { st.phone = Math.min(screen.width, screen.height) < 700 && ('ontouchstart' in window || navigator.maxTouchPoints > 0); } catch (e) { }
  var LOOK = {
    1: { haze: .0075, night: .6, tint: [1.07, 1, .88], sh: .25, hi: .1, mid: .08, vib: .1, ssao: [.5, 5, 1.2], dist: 180 },
    2: { haze: .0012, night: 1, tint: [1.02, 1, .97], sh: -.55, hi: .22, mid: -.12, vib: .45, ssao: [.95, 7, 2.2], dist: 210 },
    3: { haze: .0042, night: .7, tint: [.84, 1.0, 1.16], sh: -.4, hi: .35, mid: -.05, vib: .15, ssao: [.7, 6, 1.6], dist: 210, split: 1 }
  };
  var world, cam, sun, frame, base = null, key = '';
  function find() {
    world = app.root.findByName('VilleWorld'); cam = app.root.findByName('VilleCam'); if (!world || !cam || !cam.camera || !window.__v) return false;
    world.children.forEach(function (c) { if (c.light && c.light.type === 'directional') sun = c.light; });
    var rp = cam.camera.renderPasses && cam.camera.renderPasses[0]; frame = rp && rp.cameraFrame; return !!(sun && frame);
  }
  function fog(type, density) {
    var f = app.scene.fog;
    if (f && typeof f === 'object') { if (f.type !== type) f.type = type; if (f.density !== density) f.density = density; }
    else { if (app.scene.fog !== type) app.scene.fog = type; if (app.scene.fogDensity !== density) app.scene.fogDensity = density; }
  }
  function save() {
    var g = frame.grading, c = frame.colorEnhance, s = frame.ssao;
    base = { tint: g.tint.clone(), mix: g.mixerRed && [g.mixerRed.clone(), g.mixerGreen.clone(), g.mixerBlue.clone()], ce: c && [c.enabled, c.shadows, c.highlights, c.midtones, c.vibrance],
      ssao: s && [s.type, s.intensity, s.radius, s.power, s.samples, s.blurEnabled], cas: sun.numCascades, dist: sun.shadowDistance };
  }
  function restore() {
    if (!base) return; var g = frame.grading, c = frame.colorEnhance, s = frame.ssao, b = base;
    g.tint = b.tint.clone(); if (b.mix) { g.mixerRed = b.mix[0].clone(); g.mixerGreen = b.mix[1].clone(); g.mixerBlue = b.mix[2].clone(); }
    if (c) { c.enabled = b.ce[0]; c.shadows = b.ce[1]; c.highlights = b.ce[2]; c.midtones = b.ce[3]; c.vibrance = b.ce[4]; }
    if (s) { s.type = b.ssao[0]; s.intensity = b.ssao[1]; s.radius = b.ssao[2]; s.power = b.ssao[3]; s.samples = b.ssao[4]; s.blurEnabled = b.ssao[5]; }
    sun.numCascades = b.cas; if (!low()) sun.shadowDistance = b.dist;      // low quality mode sets its own shorter distance
    fog(pc.FOG_LINEAR, 0); frame.update(); base = null; st.on = 0;
  }
  function low() { return !!(window.__h3d && window.__h3d.q === 'low'); }
  function apply(k, full) {
    var L = LOOK[k], g = frame.grading, c = frame.colorEnhance, s = frame.ssao;
    if (base) restore(); save();
    g.tint = new pc.Color(L.tint[0], L.tint[1], L.tint[2]);
    if (L.split && g.mixerRed) { g.mixerRed = new pc.Vec3(1.42, -.2, -.16); g.mixerGreen = new pc.Vec3(.02, .98, 0); g.mixerBlue = new pc.Vec3(-.16, .26, .9); }
    if (c) { c.enabled = true; c.shadows = L.sh; c.highlights = L.hi; c.midtones = L.mid; c.vibrance = L.vib; }
    if (full) {
      if (s) { s.type = pc.SSAOTYPE_COMBINE; s.intensity = L.ssao[0]; s.radius = L.ssao[1]; s.power = L.ssao[2]; s.samples = 12; s.blurEnabled = true; }
      sun.shadowDistance = L.dist; if (sun.numCascades < 3) sun.numCascades = 3;
    }
    frame.update(); st.on = k;
  }
  st.set = function (k, keep) { st.n = LOOK[k] ? +k : 0; if (keep) try { localStorage.setItem(KEY, String(st.n)); } catch (e) { } return st.n; };
  app.on('update', function () {
    if (st.err) return;
    try {
      if (!frame) { if (!st.n || !find()) return; }
      var k = window.__v.P.room ? 0 : st.n, full = !st.phone && !low(), want = k + (full ? 'f' : 'p');
      if (!k) { if (base) restore(); key = ''; return; }
      if (want !== key) { apply(k, full); key = want; }
      // the base look sets the fog type back when the time of day changes, so this is checked every frame
      var night = sun.intensity < 1; fog(pc.FOG_EXP2, LOOK[k].haze * (night ? LOOK[k].night : 1));
    } catch (e) { st.err = 'cinema: ' + e.message; try { restore(); } catch (e2) { } }
  });
})();
