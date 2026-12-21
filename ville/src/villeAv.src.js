(function () {
  var app = pc.app || pc.AppBase.getApplication(), v, cam, meE, ok = false, a = new pc.Vec3(), b = new pc.Vec3(), s1 = new pc.Vec3(), s2 = new pc.Vec3();
  var im = document.createElement('img'); im.style.cssText = 'position:fixed;left:0;top:0;z-index:4;pointer-events:none;display:none;transform-origin:50% 100%;will-change:transform';
  var st = document.createElement('div'); st.style.cssText = 'position:fixed;left:120px;top:62px;z-index:8;color:rgba(255,255,255,.6);font-size:10px;font-family:Arial;pointer-events:none';
  document.body.appendChild(im); document.body.appendChild(st);
  im.onload = function () { ok = true; st.textContent = 'photo: ok'; }; im.onerror = function () { st.textContent = 'photo: error'; };
  var src = window.VILLE_AV && window.VILLE_AV.nash; if (src) im.src = src; else st.textContent = 'photo: no data';
  app.on('update', function () {
    if (!meE) {
      v = window.__v; var w = app.root.findByName('VilleWorld'); cam = app.root.findByName('VilleCam'); if (!v || !w || !cam) return;
      w.children.forEach(function (c) { var p = c.getLocalPosition(); if (!c.render && !c.light && !c.camera && c.children.length === 2 && Math.abs(p.x - v.P.x) < 0.2 && Math.abs(p.z - v.P.z) < 0.2) meE = c; });
      if (!meE) return; meE.children[0].enabled = false;
    }
    if (meE.children[0].enabled) meE.children[0].enabled = false;
    var p = meE.getPosition(), show = ok && meE.enabled;
    if (show) {
      a.set(p.x, p.y, p.z); b.set(p.x, p.y + 1.9, p.z); cam.camera.worldToScreen(a, s1); cam.camera.worldToScreen(b, s2);
      var h = s1.y - s2.y; show = s1.z > 0 && h > 6 && h < 2000;
      if (show) { var wd = h * im.naturalWidth / im.naturalHeight, d = v.P.dance > 0 ? Math.sin(Date.now() / 110) * 14 : 0; im.style.width = wd + 'px'; im.style.height = h + 'px'; im.style.transform = 'translate(' + (s1.x - wd / 2) + 'px,' + s2.y + 'px) rotate(' + d + 'deg)'; }
    }
    im.style.display = show ? 'block' : 'none';
  });
})();
