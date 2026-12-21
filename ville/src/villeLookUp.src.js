(function () {
  if (window.__vlu) return; window.__vlu = 1;
  var app = pc.app || pc.AppBase.getApplication(), cv = app.graphicsDevice.canvas, v = null, cam = null, ptr = {}, n = 0, ep = null, T = new pc.Vec3();
  cv.addEventListener('pointerdown', function (e) { ptr[e.pointerId] = e.clientY; n = Object.keys(ptr).length; });
  window.addEventListener('pointermove', function (e) { if (ptr[e.pointerId] === undefined) return; if (n === 1 && ep !== null) ep += (e.clientY - ptr[e.pointerId]) * 0.005; ptr[e.pointerId] = e.clientY; });
  function up(e) { delete ptr[e.pointerId]; n = Object.keys(ptr).length; }
  window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  function cl(x, a, b) { return Math.min(b, Math.max(a, x)); }
  function tilt(z) { return cl((z - 1.6) / 8, 0, 1) * 1.25; }
  function first() {
    if (!v) { v = window.__v; cam = app.root.findByName('VilleCam'); if (!v || !cam) { v = null; return; } ep = v.Z.pitch; }
    var Z = v.Z, P = v.P, tl = P.room ? 0 : tilt(Z.zoom), mn = -1 + cl((Z.zoom - 1.6) / 2.4, 0, 1) * 1.22, lo = P.room ? 0.18 : mn - tl, hi = 1.5 - tl;
    if (!n && Math.abs(Z.pitch - cl(ep, -0.25, 1.2)) > 0.002) ep = Z.pitch;
    ep = cl(ep, lo, hi); Z.pitch = cl(ep, -0.25, 1.2);
    if (P.room) return;
    var C = cam.getPosition(), dx = C.x - P.x, dy = C.y - 1.7, dz = C.z - P.z, ptb = Math.min(1.45, Z.pitch + tl), cb = Math.cos(ptb), d2 = cb > 0.15 ? Math.hypot(dx, dz) / cb : Math.hypot(dx, dy, dz);
    var pt = cl(ep + tl, mn, 1.5), po = Math.max(pt, -0.1), up2 = pt < -0.1 ? (-0.1 - pt) * d2 * 1.3 : 0;
    if (Math.abs(pt - ptb) < 0.003) return;
    cam.setPosition(P.x + Math.sin(Z.yaw) * Math.cos(po) * d2, Math.max(0.5, 1.7 + Math.sin(po) * d2), P.z + Math.cos(Z.yaw) * Math.cos(po) * d2); T.set(P.x, 1.7 + up2, P.z); cam.lookAt(T);
  }
  function last() {
    if (!v || ep === null) return; var P = v.P, Z = v.Z, C = cam.getPosition();
    if (Math.abs(C.x - P.x) > 0.05 || Math.abs(C.z - P.z) > 0.05 || Math.abs(C.y - 1.68) > 0.05) return;
    var p = cl((ep - 0.2) * 1.6, -1.4, 1.4); T.set(P.x - Math.sin(Z.yaw) * Math.cos(p), 1.68 - Math.sin(p), P.z - Math.cos(Z.yaw) * Math.cos(p)); cam.lookAt(T);
  }
  app.on('update', first);
  try { var a = app._callbacks && app._callbacks.get && app._callbacks.get('update'); if (a && a.length > 1) a.unshift(a.pop()); } catch (e) { }
  app.on('update', last);
})();
