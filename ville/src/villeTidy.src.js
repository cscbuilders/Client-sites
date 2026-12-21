// The Ville: clear the streets. The owner asked for far fewer trees on the streets so the storefronts are easy to read.
// Hides every palm along Broadway and Main Street except one landmark palm at their corner. Lake palms stay.
(function () {
  if (window.__vtd) return; window.__vtd = 1;
  var app = pc.app || pc.AppBase.getApplication(), n = 0, t = 0;
  function sweep() {
    var w = app.root.findByName('VilleWorld'); if (!w) return false;
    w.children.forEach(function (c) {
      var k = c.children[0]; if (c.render || !k || !k.render || k.render.type !== 'cylinder') return;
      var m = k.render.meshInstances[0] && k.render.meshInstances[0].material, d = m && m.diffuse; if (!d || Math.abs(d.r - 0.478) > 0.02 || Math.abs(d.g - 0.376) > 0.02) return;
      var p = c.getLocalPosition(), bw = Math.abs(Math.abs(p.x) - 7.2) < 0.1 && Math.abs(p.z) < 100, ms = Math.abs(p.z - 17.2) < 0.1;
      if ((bw || ms) && !(Math.abs(p.x - 7.2) < 0.1 && Math.abs(p.z - 15) < 0.1)) c.enabled = false;
    });
    return true;
  }
  app.on('update', function (dt) { if (n > 3) return; t -= dt; if (t > 0) return; t = 2; if (window.__v && sweep()) n++; });
})();
