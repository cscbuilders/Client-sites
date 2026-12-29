/* Look pack (private draft): soft contact shadows (ambient occlusion), richer grade, firmer sun shadows.
   Visual only: no gameplay, no purchases, no storage. Not in manifest.json. */
(function () {
  if (window.__vlp) return; window.__vlp = 1;
  var app = pc.Application.getApplication(); if (!app || !pc.CameraFrame) return;
  var cf = null, sun = null, cam = null, tries = 0, on = true;
  var upd = pc.CameraFrame.prototype.update;
  pc.CameraFrame.prototype.update = function () { cf = this; apply(this); return upd.apply(this, arguments); };
  function apply(f) {
    try {
      if (!on) { f.ssao.type = pc.SSAO_NONE; return; }
      f.ssao.type = pc.SSAO_LIGHTING; f.ssao.blurEnabled = true; f.ssao.radius = 2.2; f.ssao.samples = 8; f.ssao.intensity = 0.7; f.ssao.power = 1.3; f.ssao.minAngle = 8; f.ssao.scale = 0.5;
      f.grading.enabled = true; f.grading.saturation = Math.max(f.grading.saturation, 1.12); f.grading.contrast = Math.max(f.grading.contrast, 1.1);
      f.bloom.lastMipLevel = 1;
    } catch (e) { }
  }
  app.on('update', function () {
    if (cf) { if (sun) { try { var s = sun.light; if (s.shadowIntensity !== 0.92) s.shadowIntensity = 0.92; if (s.shadowResolution < 2048) s.shadowResolution = 2048; } catch (e) { } } return; }
    var w = app.root.findByName('VilleWorld'); if (!w) return;
    if (!sun) w.children.forEach(function (c) { if (c.light) sun = c; });
    if (sun && tries++ === 30) { sun.light.intensity += 0.03; }          // nudges the base look so it re-applies its grade through the hook
  });
  var gd = 0;
  app.on('update', function () {                                        // calm the neon lawn: a natural, slightly warm green
    if (gd) return; var w = app.root.findByName('VilleWorld'); if (!w) return;
    w.findComponents('render').forEach(function (r) { var mi = r.meshInstances[0]; if (!mi || gd) return; var b = mi.aabb.halfExtents;
      if (r.type === 'plane' && b.x > 1000 && mi.material.diffuseMap) { mi.material.diffuse = new pc.Color(0.74, 0.8, 0.6); mi.material.update(); gd = 1; } });
  });
  window.__vlpToggle = function (v) { on = v !== false; if (cf) { apply(cf); cf.update(); } };
})();
