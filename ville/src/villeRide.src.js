(function () {
  var app = pc.app || pc.AppBase.getApplication(), v, world, cam, meE, q, myM, ready = false, riding = false, lx = 0, lz = 0, tm = 0, legs = [], horse;
  var H = { name: '', x: -9, z: 22 };
  try { var sv = JSON.parse(localStorage.getItem('ville2') || 'null'); if (sv) H = sv; } catch (e) { }
  function save() { try { localStorage.setItem('ville2', JSON.stringify(H)); } catch (e) { } }
  function C(h) { return new pc.Color().fromString(h); }
  function M(c) { var m = new pc.StandardMaterial(); m.diffuse = C(c); m.emissive = C(c); m.emissiveIntensity = 0.08; m.update(); return m; }
  function B(type, m, x, y, z, sx, sy, sz, rx) { var e = new pc.Entity(); e.addComponent('render', { type: type, material: m, castShadows: true }); e.setLocalPosition(x, y, z); e.setLocalScale(sx, sy, sz); if (rx) e.setLocalEulerAngles(rx, 0, 0); horse.addChild(e); return e; }
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:7;user-select:none;-webkit-user-select:none';
  document.body.appendChild(ui);
  var BTN = 'position:absolute;pointer-events:auto;background:rgba(12,15,24,.72);color:#fff;border:1px solid rgba(255,255,255,.25);border-radius:12px;padding:9px 13px;font-weight:700;font-size:14px;';
  function el(css, html, fn) { var d = document.createElement('div'); d.style.cssText = css; d.innerHTML = html || ''; if (fn) d.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); fn(e); }); ui.appendChild(d); return d; }
  var stat = el('position:absolute;left:120px;top:50px;color:rgba(255,255,255,.6);font-size:10px', '');
  function nameIt() { var n = window.prompt('Name your horse', H.name || 'Thunder'); if (n) { H.name = n.slice(0, 18); save(); chip.innerHTML = '&#128052; ' + H.name; } }
  var chip = el(BTN + 'left:10px;top:162px;font-size:12px;padding:6px 9px;', '&#128052; ' + (H.name || 'Your horse'), nameIt);
  var actB = el(BTN + 'right:10px;bottom:94px;background:#7dff8a;color:#111;font-size:16px;display:none;', '', function () {
    if (riding) { riding = false; H.x = v.P.x + 1.6; H.z = v.P.z; save(); }
    else { if (!H.name) nameIt(); riding = true; v.P.goal = null; }
  });
  // map
  var sheet = el('position:absolute;inset:0;pointer-events:auto;background:rgba(6,8,14,.93);display:none;overflow:auto;padding:14px;box-sizing:border-box;color:#fff');
  function travel(x, z) { var P = v.P; P.x = x; P.z = z; P.room = null; P.goal = null; sheet.style.display = 'none'; }
  function openMap() {
    var P = v.P, pl = [['Gig Board', 6.2, -4, '#ffd23f'], ['Ville Pines', -40, 34, '#7dff8a'], ['Midtown', 42, 34, '#e8dcc4'], ['Fairgrounds', -100, -28, '#ff8a3d'], ['Countryside', 118, 20, '#c9b458'], ['Ville Lake', 176, -10, '#39c6ff']];
    Object.keys(v.door).forEach(function (n) { pl.push([n, v.door[n].x, v.door[n].z, '#ffffff']); });
    sheet.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center"><div style="font-size:20px;font-weight:900;letter-spacing:2px">VILLE MAP</div><div data-x="1" style="padding:8px 14px;border-radius:10px;background:#39c6ff;color:#04121c;font-weight:800">Close</div></div><canvas width="640" height="400" style="display:block;width:100%;height:auto;border-radius:12px;margin:10px 0;background:#35603a"></canvas><div style="font-size:12px;opacity:.8;margin-bottom:8px">Tap a place to go there.</div><div id="vpl" style="display:grid;grid-template-columns:1fr 1fr;gap:8px"></div>';
    var g = sheet.querySelector('canvas').getContext('2d'), s = 1.36; function X(x) { return 190 + x * s; } function Y(z) { return 215 + z * s; }
    g.fillStyle = '#2f7fb8'; g.beginPath(); g.arc(X(250), Y(-10), 62 * s, 0, 7); g.fill();
    g.fillStyle = '#4a4d56'; g.fillRect(X(-5), Y(-100), 10 * s, 200 * s); g.fillRect(X(-125), Y(5), 330 * s, 10 * s);
    pl.forEach(function (p) { g.fillStyle = p[3]; g.beginPath(); g.arc(X(p[1]), Y(p[2]), 5, 0, 7); g.fill(); });
    g.fillStyle = '#ff3040'; g.beginPath(); g.arc(X(P.room ? P.back.x : P.x), Y(P.room ? P.back.z : P.z), 9, 0, 7); g.fill(); g.font = '900 26px Arial'; g.fillText('N', 312, 28);
    var box = sheet.querySelector('#vpl');
    pl.forEach(function (p, i) { var d = document.createElement('div'); d.dataset.p = i; d.style.cssText = 'padding:10px;border-radius:10px;background:rgba(255,255,255,.08);font-weight:700;font-size:13px;border-left:4px solid ' + p[3]; d.textContent = p[0]; box.appendChild(d); });
    sheet.pl = pl; sheet.style.display = 'block';
  }
  sheet.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
  sheet.addEventListener('click', function (e) { var t = e.target; if (t.dataset.x) sheet.style.display = 'none'; else if (t.dataset.p) { var p = sheet.pl[+t.dataset.p]; travel(p[1], p[2]); } });
  el('position:absolute;pointer-events:auto;right:8px;top:8px;width:116px;height:116px;border-radius:50%', '', function () { if (v) openMap(); });
  function road(x, z) { return (Math.abs(x) < 4.6 && z > -99 && z < 99) || (z > 5.4 && z < 14.6 && x > -124 && x < 204); }
  function setup() {
    v = window.__v; world = app.root.findByName('VilleWorld'); cam = app.root.findByName('VilleCam'); if (!v || !world || !cam) return false;
    world.children.forEach(function (c) { var p = c.getLocalPosition(); if (!c.render && !c.light && !c.camera && c.children.length === 2 && Math.abs(p.x - v.P.x) < 0.2 && Math.abs(p.z - v.P.z) < 0.2) meE = c; });
    if (!meE) return false; q = meE.children[0];
    var src = window.VILLE_AV && window.VILLE_AV.nash;
    if (!src) stat.innerHTML = 'avatar: no data'; else {
      var im = new Image(); im.onerror = function () { stat.innerHTML = 'avatar: image error'; };
      im.onload = function () {
        var t = new pc.Texture(app.graphicsDevice, { mipmaps: false }); t.setSource(im); t.addressU = t.addressV = pc.ADDRESS_CLAMP_TO_EDGE; t.minFilter = pc.FILTER_LINEAR; t.magFilter = pc.FILTER_LINEAR;
        myM = new pc.StandardMaterial(); myM.diffuse = C('#000000'); myM.emissive = C('#ffffff'); myM.emissiveMap = t; myM.opacityMap = t; myM.opacityMapChannel = 'a'; myM.alphaTest = 0.4; myM.cull = pc.CULLFACE_NONE; myM.update();
        myM.asp = im.width / im.height; stat.innerHTML = 'avatar: ok';
      };
      im.src = src;
    }
    horse = new pc.Entity(); world.addChild(horse);
    var br = M('#6b4226'), dk = M('#22150c');
    B('capsule', br, 0, 1.5, 0, 1.0, 1.15, 1.0, 90);
    [[-0.3, 0.8], [0.3, 0.8], [-0.3, -0.8], [0.3, -0.8]].forEach(function (p) { legs.push(B('cylinder', br, p[0], 0.55, p[1], 0.2, 1.1, 0.2)); });
    B('box', br, 0, 2.2, 1.05, 0.38, 1.2, 0.46, 35); B('box', br, 0, 2.75, 1.55, 0.36, 0.44, 0.9, 15); B('box', dk, 0, 2.35, 0.84, 0.1, 1.1, 0.2, 35); B('box', dk, 0, 1.45, -1.25, 0.14, 1.0, 0.14, -25); B('box', M('#8a2a22'), 0, 2.02, 0, 0.9, 0.1, 0.7);
    horse.setLocalPosition(H.x, 0, H.z); lx = v.P.x; lz = v.P.z; return true;
  }
  app.on('update', function (dt) {
    if (!ready) { ready = setup(); if (!ready) return; }
    var P = v.P;
    if (myM && q.render.material !== myM) { q.render.material = myM; q.setLocalScale(1.9 * myM.asp, 1, 1.9); }
    if (riding && P.room) { riding = false; H.x = P.back.x; H.z = P.back.z + 1.5; save(); }
    var dx = P.x - lx, dz = P.z - lz, mv = Math.hypot(dx, dz) > 0.005 && Math.hypot(dx, dz) < 2;
    if (riding) {
      if (mv && road(P.x, P.z) && road(P.x + dx * 0.9, P.z + dz * 0.9)) { P.x += dx * 0.9; P.z += dz * 0.9; }
      if (mv) { tm += dt * 11; horse.setLocalEulerAngles(0, Math.atan2(dx, dz) * 57.2958, 0); }
      horse.setLocalPosition(P.x, mv ? Math.abs(Math.sin(tm)) * 0.12 : 0, P.z);
      legs.forEach(function (l, i) { l.setLocalEulerAngles(mv ? Math.sin(tm + (i % 3 ? 3.14 : 0)) * 18 : 0, 0, 0); });
      var mp = meE.getLocalPosition(); meE.setLocalPosition(P.x, mp.y + 1.75, P.z);
      var cp = cam.getLocalPosition(); cam.setLocalPosition(cp.x, cp.y + 1.6, cp.z);
    }
    lx = P.x; lz = P.z;
    var near = !P.room && (riding || Math.hypot(P.x - H.x, P.z - H.z) < 3.6), lab = near ? (riding ? 'Hop off ' : 'Ride ') + (H.name || 'horse') : '';
    if (lab !== actB.lab) { actB.lab = lab; actB.style.display = lab ? 'block' : 'none'; actB.textContent = lab; }
  });
})();
