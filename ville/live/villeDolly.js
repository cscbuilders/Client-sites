(function () {
  // Rounds out Dolly the dog: swaps her boxes for smooth ellipsoids/capsules. Keeps the base leg entities so the walk animation still works.
  var app = pc.app || pc.AppBase.getApplication(), done = false, tries = 0, acc = 0;
  function C(h) { return new pc.Color().fromString(h); }
  function mat(h) { var o = new pc.StandardMaterial(); o.diffuse = C(h); o.useMetalness = true; o.metalness = 0; o.gloss = 0.35; o.update(); return o; }
  function isDog(e) {
    if (!e.children || e.children.length !== 11) return false;
    var s = e.children[0].getLocalScale(); return Math.abs(s.x - 0.4) < 0.01 && Math.abs(s.z - 0.95) < 0.01;
  }
  function shape(e, type, x, y, z, sx, sy, sz, rot) {
    if (e.render) { e.render.type = type; e.render.castShadows = true; }
    e.setLocalPosition(x, y, z); e.setLocalScale(sx, sy, sz); e.setLocalEulerAngles(rot ? rot[0] : 0, rot ? rot[1] : 0, rot ? rot[2] : 0);
  }
  function add(g, type, m, x, y, z, sx, sy, sz, rot) {
    var e = new pc.Entity(); e.addComponent('render', { type: type, material: m, castShadows: true });
    g.addChild(e); shape(e, type, x, y, z, sx, sy, sz, rot); return e;
  }
  function fix(g) {
    var c = g.children, br = mat('#b5803f'), lt = mat('#d9a864'), dk = mat('#3a2616'), eye = mat('#120b06');
    c[0].render.material = br; c[1].render.material = br;
    shape(c[0], 'sphere', 0, 0.58, 0, 0.46, 0.44, 1.08);            // body
    shape(c[1], 'sphere', 0, 0.9, 0.58, 0.4, 0.38, 0.42);           // head
    shape(c[2], 'sphere', 0, 0.82, 0.86, 0.2, 0.17, 0.26);          // snout
    shape(c[3], 'capsule', -0.19, 1.04, 0.5, 0.1, 0.13, 0.07, [0, 0, 22]);   // ears
    shape(c[4], 'capsule', 0.19, 1.04, 0.5, 0.1, 0.13, 0.07, [0, 0, -22]);
    shape(c[5], 'capsule', 0, 0.92, -0.62, 0.07, 0.2, 0.07, [-40, 0, 0]);    // tail
    shape(c[6], 'cylinder', 0, 0.74, 0.4, 0.4, 0.1, 0.4, [90, 0, 0]);        // collar (keeps its red glow)
    for (var i = 7; i < 11; i++) { c[i].render.material = br; c[i].render.type = 'capsule'; c[i].render.castShadows = true; var p = c[i].getLocalPosition(); c[i].setLocalPosition(p.x, 0.21, p.z); c[i].setLocalScale(0.12, 0.2, 0.12); }
    add(g, 'sphere', lt, 0, 0.62, 0.5, 0.36, 0.3, 0.4);             // lighter chest
    add(g, 'sphere', eye, 0, 0.84, 1.1, 0.09, 0.07, 0.08);          // nose
    add(g, 'sphere', eye, -0.11, 0.96, 0.8, 0.06, 0.07, 0.05);      // eyes
    add(g, 'sphere', eye, 0.11, 0.96, 0.8, 0.06, 0.07, 0.05);
  }
  app.on('update', function (dt) {
    if (done) return; acc += dt; if (acc < 1) return; acc = 0;
    var w = app.root.findByName('VilleWorld'); if (!w || !window.__v) return;
    if (++tries > 20) { done = true; return; }
    for (var i = 0; i < w.children.length; i++) if (isDog(w.children[i])) { try { fix(w.children[i]); } catch (e) { console.warn('dolly', e); } done = true; return; }
  });
})();
