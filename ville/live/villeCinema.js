/* The Ville: Cinematic look (opt-in draft). Not in manifest.json yet.
   Turn on with ?cinema=1 in the page address, or localStorage ville35 = "1".
   Adds: soft contact shadows (SSAO) on tablets and computers, thicker low haze,
   longer sun-shadow range. Every step is wrapped so a failure leaves the old look. */
(function () {
  if (window.__vcin) return;
  window.__vcin = 1;
  var on = false;
  try {
    on = /[?&]cinema=1\b/.test(location.search) || localStorage.getItem('ville35') === '1';
  } catch (e) {}
  if (!on) return;

  var app = pc.app || pc.AppBase.getApplication();
  var phone = false;
  try {
    var small = Math.min(screen.width, screen.height) < 700;
    phone = small && ('ontouchstart' in window || navigator.maxTouchPoints > 0);
  } catch (e) {}

  var sun = null, frame = null, tries = 0, wait = 0, fogDone = false, ssaoDone = false;

  function findSun() {
    var w = app.root.findByName('VilleWorld');
    if (!w) return null;
    var f = null;
    w.children.forEach(function (c) { if (c.light && c.light.type === 'directional') f = c; });
    return f || null;
  }

  function findFrame() {
    var cam = app.root.findByName('VilleCam');
    if (!cam || !cam.camera || !pc.CameraFrame) return null;
    var passes = cam.camera.renderPasses;
    if (!passes || !passes.length) return null;
    var hit = null;
    passes.forEach(function (rp) {
      if (hit || !rp) return;
      Object.keys(rp).forEach(function (k) {
        try { if (!hit && rp[k] instanceof pc.CameraFrame) hit = rp[k]; } catch (e) {}
      });
    });
    return hit;
  }

  function applyShadows() {
    try {
      var l = sun.light;
      l.shadowDistance = phone ? 150 : 210;
      if (!phone && l.numCascades < 3) l.numCascades = 3;
    } catch (e) {}
  }

  function applyHaze() {
    try {
      var f = app.scene.fog;
      if (f && typeof f === 'object') {
        f.type = pc.FOG_EXP2;
        f.density = phone ? 0.0016 : 0.0021;
      } else {
        app.scene.fog = pc.FOG_EXP2;
        app.scene.fogDensity = phone ? 0.0016 : 0.0021;
      }
    } catch (e) {}
  }

  function applySsao() {
    if (phone || ssaoDone) return;
    try {
      frame.ssao.type = pc.SSAOTYPE_COMBINE;
      frame.ssao.blurEnabled = true;
      frame.ssao.radius = 5;
      frame.ssao.samples = 12;
      frame.ssao.intensity = 0.55;
      frame.ssao.power = 1.2;
      frame.update();
      ssaoDone = true;
    } catch (e) {
      try { frame.ssao.type = pc.SSAOTYPE_NONE; frame.update(); } catch (e2) {}
      ssaoDone = true;
    }
  }

  app.on('update', function (dt) {
    if (!sun) {
      wait += dt;
      if (wait < 1) return;
      wait = 0;
      sun = findSun();
      if (!sun) return;
      applyShadows();
    }
    if (!frame && tries < 20) {
      wait += dt;
      if (wait > 1) {
        wait = 0;
        tries++;
        frame = findFrame();
        if (frame) applySsao();
      }
    }
    // the base look resets fog type when the time of day changes; keep ours
    try {
      var f = app.scene.fog;
      if (f && typeof f === 'object' ? f.type !== pc.FOG_EXP2 : app.scene.fog !== pc.FOG_EXP2) applyHaze();
      else if (!fogDone) applyHaze();
      fogDone = true;
    } catch (e) {}
  });
})();
