(function () {
  var app = pc.app || pc.AppBase.getApplication(), v, world, ready = false, tm = 0, G, spin = [], ST, fade = 0, dest = null;
  function C(h) { return new pc.Color().fromString(h); }
  var MC = {};
  function m(c, e, g) { var k = c + '|' + (e || ''); if (MC[k]) return MC[k]; var o = new pc.StandardMaterial(); o.diffuse = C(c); o.emissive = C(e || c); o.emissiveIntensity = e ? 2.6 : 0.3; o.useMetalness = true; o.gloss = g || 0.4; o.update(); return MC[k] = o; }
  function b(t, c, x, y, z, sx, sy, sz, r) { var e = new pc.Entity(); e.addComponent('render', { type: t, material: m('#000000', c), castShadows: false }); e.setLocalPosition(x, y, z); e.setLocalScale(sx, sy, sz); if (r) e.setLocalEulerAngles(r[0], r[1], r[2]); G.addChild(e); return e; }
  var P1 = '#ff4fa3', CY = '#39c6ff', YL = '#ffd23f', GR = '#7dff8a', OR = '#ff8a3d', PU = '#b98cff', RD = '#ff3040', WH = '#ffffff';
  var note = function (c) { b('sphere', c, -0.6, -1, 0, 1.3, 1, 0.5); b('box', c, 0, 0.6, 0, 0.25, 3.2, 0.25); b('box', c, 0.7, 1.9, 0, 1.4, 0.6, 0.25, [0, 0, -20]); };
  var SH = {
    'Boots & Brims': function () { b('box', P1, 0, 0.6, 0, 1.2, 3, 0.6); b('box', P1, 0.7, -0.8, 0, 2.6, 0.9, 0.6); b('box', YL, 0, 1.9, 0, 1.5, 0.3, 0.7); },
    'The Honky-Tonk': function () { b('sphere', YL, 0, -1, 0, 2.2, 2.6, 0.5); b('box', YL, 0, 1.4, 0, 0.4, 3.4, 0.3); b('box', YL, 0, 3.2, 0, 0.8, 0.7, 0.3); b('cylinder', '#000000', 0, -1, 0.3, 0.8, 0.05, 0.8, [90, 0, 0]); },
    'Vinyl Barn': function () { b('cylinder', YL, 0, 0, 0, 4, 0.2, 4, [90, 0, 0]); b('cylinder', P1, 0, 0, 0.15, 1.4, 0.2, 1.4, [90, 0, 0]); },
    'Neon Taco': function () { b('torus', GR, 0, -0.5, 0, 3.6, 1.2, 3.6, [90, 0, 0]); b('box', YL, 0, -1.4, 0, 4, 1.6, 0.9).enabled = false; b('sphere', RD, -0.8, 0.9, 0, 0.6, 0.6, 0.6); b('sphere', YL, 0.2, 1.2, 0, 0.6, 0.6, 0.6); b('sphere', GR, 1, 0.8, 0, 0.6, 0.6, 0.6); },
    'Six String Supply': function () { b('box', OR, 0, 0.8, 0, 0.5, 5, 0.3); for (var i = 0; i < 5; i++) b('box', WH, 0, -1 + i * 0.9, 0.2, 0.7, 0.08, 0.1); b('box', OR, 0, 3.6, 0, 1, 0.9, 0.3); },
    'Songwriter Lounge': function () { note(PU); },
    'Broadway Boot Scoot': function () { b('sphere', GR, 0, 0, 0, 2.6, 2.6, 2.6); b('torus', WH, 0, 0, 0, 3.4, 0.5, 3.4, [20, 0, 0]); },
    'Hot Chicken 3050': function () { b('cone', OR, 0, 0, 0, 2.4, 4, 0.6); b('cone', YL, 0, -0.6, 0.2, 1.3, 2.4, 0.6); b('cone', RD, -1.2, -0.8, 0, 1, 2, 0.6); b('cone', RD, 1.2, -0.8, 0, 1, 2, 0.6); },
    'Hat Bar': function () { b('cylinder', PU, 0, -0.8, 0, 4.4, 0.25, 4.4); b('cylinder', PU, 0, 0.2, 0, 2.2, 1.9, 2.2); b('cylinder', YL, 0, -0.5, 0, 2.3, 0.3, 2.3); },
    'Steel Guitar Saloon': function () { b('torus', P1, 0, 0, 0, 3.6, 0.6, 3.6, [90, 0, 0]); for (var i = 0; i < 4; i++) b('box', P1, 0, 0, 0, 3.6, 0.18, 0.18, [0, 0, i * 45]); },
    'Moon Pie Diner': function () { b('sphere', '#fff3c4', 0, 0, 0, 3.4, 3.4, 3.4); b('sphere', '#000000', 0.9, 0.5, 0.9, 2.6, 2.6, 2.6).render.material = m('#0c1020'); },
    'Ville Hotel': function () { b('box', YL, -1, 0, 0, 0.6, 3.6, 0.5); b('box', YL, 1, 0, 0, 0.6, 3.6, 0.5); b('box', YL, 0, 0, 0, 2, 0.6, 0.5); },
    'Post Office': function () { b('box', CY, 0, 0, 0, 4, 2.6, 0.4); b('box', WH, -0.95, 0.5, 0.25, 2.3, 0.14, 0.1, [0, 0, -32]); b('box', WH, 0.95, 0.5, 0.25, 2.3, 0.14, 0.1, [0, 0, 32]); },
    'Arcade 3050': function () { b('box', PU, 0, -1.2, 0, 3.2, 0.9, 2.2); b('cylinder', WH, 0, 0.3, 0, 0.3, 2.4, 0.3, [0, 0, 12]); b('sphere', RD, -0.3, 1.7, 0, 1.2, 1.2, 1.2); b('cylinder', YL, 1, -0.65, 0.4, 0.7, 0.3, 0.7); },
    'Studio Row': function () { for (var i = 0; i < 9; i++) { var h = [1, 2.4, 3.6, 1.8, 4.2, 2.6, 3.4, 1.6, 0.8][i]; b('box', i % 3 ? CY : OR, -2.8 + i * 0.7, 0, 0, 0.4, h, 0.4); } },
    'Rocket Diner': function () { b('cylinder', WH, 0, 0, 0, 1.4, 3.4, 1.4); b('cone', RD, 0, 2.4, 0, 1.4, 1.5, 1.4); b('cone', OR, 0, -2.3, 0, 1, 1.4, 1).setLocalEulerAngles(180, 0, 0); b('box', RD, -0.9, -1.2, 0, 0.9, 1.3, 0.15, [0, 0, 20]); b('box', RD, 0.9, -1.2, 0, 0.9, 1.3, 0.15, [0, 0, -20]); },
    'CSHQ Merch': function () { b('box', P1, 0, 0, 0, 2.4, 3, 0.4); b('box', P1, -1.7, 0.9, 0, 1.3, 0.9, 0.4, [0, 0, 28]); b('box', P1, 1.7, 0.9, 0, 1.3, 0.9, 0.4, [0, 0, -28]); b('sphere', YL, 0, 0.2, 0.3, 1, 1, 0.2); },
    'Strike City Bowl': function () { b('sphere', WH, -0.9, -0.6, 0, 1.4, 2.4, 1.4); b('sphere', WH, -0.9, 1.3, 0, 0.9, 1.2, 0.9); b('box', RD, -0.9, 0.7, 0, 1, 0.25, 1); b('sphere', GR, 1.3, -0.9, 0, 2, 2, 2); },
    'Band Aid Clinic': function () { b('box', GR, 0, 0, 0, 1.2, 4, 0.5); b('box', GR, 0, 0, 0, 4, 1.2, 0.5); },
    'Tour Bus Depot': function () { b('box', YL, 0, 0, 0, 5, 2, 1.4); b('box', '#000000', 0, 0.3, 0.1, 4.4, 0.7, 1.5).render.material = m('#0c1020'); b('cylinder', WH, -1.5, -1.1, 0.5, 0.9, 0.3, 0.9, [90, 0, 0]); b('cylinder', WH, 1.5, -1.1, 0.5, 0.9, 0.3, 0.9, [90, 0, 0]); },
    'Volt Up Charging': function () { b('box', YL, 0.3, 1.1, 0, 0.7, 2.4, 0.4, [0, 0, -25]); b('box', YL, 0, 0, 0, 2, 0.5, 0.4); b('box', YL, -0.3, -1.1, 0, 0.7, 2.4, 0.4, [0, 0, -25]); },
    'Pop-Up Market': function () { b('cone', OR, 0, 0.9, 0, 4.4, 1.8, 4.4); b('cylinder', WH, 0, -0.9, 0, 0.2, 2, 0.2); b('sphere', YL, 0, 2, 0, 0.5, 0.5, 0.5); }
  };
  var TU = [['Downtown', 9, 34], ['Ville Pines', -40, 34], ['Midtown', 42, 34], ['Fairgrounds', -100, -28], ['Countryside', 118, 20], ['Ville Lake', 176, -10]];
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:8;user-select:none;-webkit-user-select:none'; document.body.appendChild(ui);
  var btn = document.createElement('div'); btn.style.cssText = 'position:absolute;pointer-events:auto;right:10px;bottom:256px;background:#39c6ff;color:#04121c;border-radius:12px;padding:9px 13px;font-weight:800;font-size:16px;display:none'; btn.textContent = 'Ride the tube'; ui.appendChild(btn);
  var sheet = document.createElement('div'); sheet.style.cssText = 'position:absolute;pointer-events:auto;left:50%;top:50%;transform:translate(-50%,-50%);width:min(88vw,340px);background:#0b1430;color:#fff;border:1px solid #39c6ff;border-radius:16px;padding:16px;display:none'; ui.appendChild(sheet);
  var veil = document.createElement('div'); veil.style.cssText = 'position:absolute;inset:0;background:radial-gradient(circle,#bfe9ff,#39c6ff 60%,#0b1430);opacity:0;display:none'; ui.appendChild(veil);
  btn.addEventListener('pointerdown', function (e) {
    e.stopPropagation(); e.preventDefault();
    var h = '<div style="font-size:10px;font-weight:800;letter-spacing:1px;color:#39c6ff">VILLE TUBE</div><div style="font-size:20px;font-weight:900;margin:4px 0 10px">Where to?</div>';
    TU.forEach(function (t, i) { if (t !== ST) h += '<div data-i="' + i + '" style="padding:11px;border-radius:10px;background:rgba(57,198,255,.16);font-weight:800;margin-bottom:7px">' + t[0] + '</div>'; });
    sheet.innerHTML = h + '<div data-x="1" style="text-align:center;padding:9px;border-radius:10px;font-weight:800;background:#39c6ff;color:#04121c">Stay here</div>'; sheet.style.display = 'block';
  });
  sheet.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
  sheet.addEventListener('click', function (e) { var t = e.target; if (t.dataset.x) sheet.style.display = 'none'; else if (t.dataset.i) { dest = TU[+t.dataset.i]; fade = 0.001; sheet.style.display = 'none'; veil.style.display = 'block'; } });
  function setup() {
    v = window.__v; world = app.root.findByName('VilleWorld'); if (!v || !world || !v.door) return false;
    Object.keys(SH).forEach(function (n) {
      var d = v.door[n]; if (!d) return; var ox = 0, oz = 0;
      if (d.z > 4 && d.z < 16 && Math.abs(d.x) > 8) oz = d.z < 10 ? -6 : 6; else ox = d.x < 0 ? -6 : 6;
      G = new pc.Entity(); world.addChild(G); G.setLocalPosition(d.x + ox, 15, d.z + oz); G.setLocalScale(1.25, 1.25, 1.25); try { SH[n](); } catch (e) { } spin.push(G);
      var p = new pc.Entity(); p.addComponent('render', { type: 'cylinder', material: m('#20242c'), castShadows: false }); p.setLocalPosition(d.x + ox, 9, d.z + oz); p.setLocalScale(0.3, 8, 0.3); world.addChild(p);
    });
    var gl = new pc.StandardMaterial(); gl.diffuse = C('#39c6ff'); gl.emissive = C('#39c6ff'); gl.emissiveIntensity = 0.7; gl.opacity = 0.32; gl.blendType = pc.BLEND_NORMAL; gl.depthWrite = false; gl.update();
    TU.forEach(function (t) {
      G = new pc.Entity(); world.addChild(G); G.setLocalPosition(t[1] + 3.5, 0, t[2]);
      var e = new pc.Entity(); e.addComponent('render', { type: 'cylinder', material: gl, castShadows: false }); e.setLocalPosition(0, 6, 0); e.setLocalScale(2.6, 12, 2.6); G.addChild(e);
      var a = new pc.Entity(); a.addComponent('render', { type: 'cylinder', material: gl, castShadows: false }); a.setLocalPosition(3, 12, 0); a.setLocalScale(2.6, 7, 2.6); a.setLocalEulerAngles(0, 0, 90); G.addChild(a);
      b('torus', CY, 0, 0.2, 0, 3.6, 0.5, 3.6); b('torus', CY, 0, 3, 0, 3.1, 0.3, 3.1); b('torus', WH, 0, 9, 0, 3.1, 0.3, 3.1); b('cylinder', '#000000', 0, 0.1, 0, 2.6, 0.1, 2.6).render.material = m('#e8eef4', null, 0.8);
      t[3] = G;
    });
    return true;
  }
  app.on('update', function (dt) {
    if (!ready) { ready = setup(); if (!ready) return; }
    var P = v.P; tm += dt;
    for (var i = 0; i < spin.length; i++) spin[i].setLocalEulerAngles(0, tm * 25 + i * 40, 0);
    if (fade > 0) {
      fade += dt * 1.6; veil.style.opacity = fade < 1 ? fade : Math.max(0, 2 - fade);
      if (fade >= 1 && dest) { P.x = dest[1]; P.z = dest[2]; P.room = null; P.goal = null; dest = null; }
      if (fade >= 2) { fade = 0; veil.style.display = 'none'; }
    }
    ST = null; if (!P.room && fade === 0) for (var k = 0; k < TU.length; k++) if (Math.hypot(P.x - TU[k][1] - 3.5, P.z - TU[k][2]) < 5) ST = TU[k];
    var on = ST && sheet.style.display === 'none'; if (on !== btn.on) { btn.on = on; btn.style.display = on ? 'block' : 'none'; }
    if (!ST && sheet.style.display !== 'none') sheet.style.display = 'none';
  });
})();
