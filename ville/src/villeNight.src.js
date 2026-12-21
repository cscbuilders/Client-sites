(function () {
  // Night look fix: open ground (grass, fields, the dog) went pure black at night. Adds moonlight outdoors.
  if (window.__vni) return; window.__vni = 1;
  var app = pc.app || pc.AppBase.getApplication(), v, sun = null, moon = new pc.Color().fromString('#aebcff');
  app.on('update', function () {
    if (!sun) { v = window.__v; var w = app.root.findByName('VilleWorld'); if (!v || !w) return; w.children.forEach(function (c) { if (c.light) sun = c; }); if (!sun) return; }
    if (v.P.room) return;
    var L = sun.light, li = L.intensity, s = app.scene;
    if (li < 1) { if (li !== 0.95) { L.intensity = 0.95; L.color = moon; } if (s.skyboxIntensity !== 1.2) s.skyboxIntensity = 1.2; }
    else if (s.skyboxIntensity === 0.3 || s.skyboxIntensity === 1.2) s.skyboxIntensity = li > 2.45 && li < 2.75 || li > 3 ? 1 : 0.9;
  });
})();
