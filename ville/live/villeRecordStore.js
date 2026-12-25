(function () {
  // Record Store: the Vinyl Barn is the front door to the Record Digger, the free beat maker in the Center Stage HQ app.
  // A digging booth on the back wall, right of the shop counter (the mirror of Sort the Stack on the left) with a yellow ring in front of it. Step on the ring, tap the button, and the panel's
  // "Open in the CSHQ app" link asks the app to open its real Record Digger page (the host page sends that request; the
  // app only opens pages on its own list). Nothing is sold or stored here.
  if (window.__vrs) return; var st = window.__vrs = { ready: false, near: false, open: false, err: '' };
  var app = pc.app || pc.AppBase.getApplication(), v, world, G = null, tm = 0, discs = [];
  var ROOM = 'Vinyl Barn', BX = 7, BZ = -7.75, RX = 7, RZ = -4.9, PAGE = '/record-digger', YE = '#ffd23f', PK = '#ff4fa3', BL = '#39c6ff';
  var PAL = ['#ff4fa3', '#39c6ff', '#ffd23f', '#7dff8a', '#ff8a3d', '#b98cff', '#c8322c', '#2f6fd8'];
  function C(h) { return new pc.Color().fromString(h); }
  function m(c, e, g) { var q = new pc.StandardMaterial(); q.diffuse = C(c); q.emissive = C(e || c); q.emissiveIntensity = e ? 2.4 : 0.3; q.useMetalness = true; q.gloss = g || 0.5; q.update(); return q; }
  function b(t, mt, x, y, z, sx, sy, sz, p, r) { var e = new pc.Entity(); e.addComponent('render', { type: t, material: mt, castShadows: false }); e.setLocalPosition(x, y, z); e.setLocalScale(sx, sy, sz); if (r) e.setLocalEulerAngles(r[0], r[1], r[2]); (p || G).addChild(e); return e; }
  function sign() {
    var c = document.createElement('canvas'); c.width = 512; c.height = 160; var g = c.getContext('2d'); g.fillStyle = '#1e182c'; g.fillRect(0, 0, 512, 160); g.strokeStyle = YE; g.lineWidth = 8; g.strokeRect(6, 6, 500, 148); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = PK; g.shadowBlur = 18; g.fillStyle = '#fff'; g.font = '900 58px Arial'; g.fillText('RECORD STORE', 256, 58); g.shadowColor = YE; g.fillStyle = YE; g.font = '900 36px Arial'; g.fillText('RECORD DIGGER', 256, 116);
    var t = new pc.Texture(app.graphicsDevice, { mipmaps: true }); t.setSource(c); var q = new pc.StandardMaterial(); q.diffuse = C('#000000'); q.emissive = C('#ffffff'); q.emissiveMap = t; q.emissiveIntensity = 1.7; q.update(); return q;
  }
  function build(r) {
    if (G) return; G = new pc.Entity('RecordStore'); world.addChild(G); G.setLocalPosition(r.x, 0, r.z);
    var wd = m('#6b4426'), dk = m('#1a1c24', null, 0.7), bk = m('#111111', null, 0.9);
    // the booth: a wood counter with a dark top, two turntables and a mixer between them
    b('box', wd, BX, 0.5, BZ, 3.6, 1, 1.1); b('box', dk, BX, 1.03, BZ, 3.7, 0.06, 1.2);
    [-1.1, 1.1].forEach(function (o, i) {
      b('box', dk, BX + o, 1.1, BZ, 1.0, 0.1, 0.95);
      var d = b('cylinder', bk, BX + o, 1.17, BZ, 0.82, 0.03, 0.82); b('cylinder', m('#000000', i ? PK : YE), 0, 0.6, 0, 0.3, 0.2, 0.3, d); b('box', m('#000000', '#ffffff'), 0.3, 0.7, 0, 0.1, 0.2, 0.04, d); discs.push(d);
      b('box', m('#c9d0d6', null, 0.9), BX + o + 0.42, 1.24, BZ - 0.2, 0.04, 0.04, 0.5, null, [0, 24, 0]);
    });
    b('box', dk, BX, 1.12, BZ, 0.7, 0.14, 0.85); [-0.2, 0, 0.2].forEach(function (o, i) { b('box', m('#000000', [BL, YE, PK][i]), BX + o, 1.21, BZ + 0.1, 0.07, 0.04, 0.3); });
    // crates of records to dig through, either side of the booth
    [[-2.5, 1.1, 6], [2.3, 0.8, 4]].forEach(function (c, k) {
      b('box', wd, BX + c[0], 0.35, BZ + 0.1, c[1], 0.7, 0.9);
      for (var i = 0; i < c[2]; i++) b('box', m(PAL[(i + k * 3) % 8]), BX + c[0] - (c[2] - 1) * 0.08 + i * 0.16, 0.82, BZ + 0.1, 0.05, 0.42, 0.78, null, [0, 0, (i % 3 - 1) * 5]);
    });
    b('box', dk, BX, 1.6, BZ - 0.62, 3.7, 3.2, 0.06); b('box', sign(), BX, 3.45, BZ - 0.5, 3.5, 1.1, 0.08);
    b('torus', m('#000000', YE), RX, 0.14, RZ, 1.7, 0.25, 1.7);
    st.ring = [RX, RZ]; st.ready = true;
  }
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:9;user-select:none;-webkit-user-select:none'; document.body.appendChild(ui);
  var btn = document.createElement('div'); btn.id = 'vrsBtn';
  btn.style.cssText = 'position:absolute;pointer-events:auto;right:10px;bottom:148px;background:' + YE + ';color:#111;border-radius:12px;padding:9px 13px;font-weight:800;font-size:16px;display:none;touch-action:none';
  btn.innerHTML = '&#127926; Record Digger'; ui.appendChild(btn);
  var pan = document.createElement('div'); pan.id = 'vrsPan';
  pan.style.cssText = 'position:absolute;pointer-events:auto;z-index:30;left:50%;top:50%;transform:translate(-50%,-50%);width:min(88vw,360px);max-height:calc(100% - 96px);overflow:auto;box-sizing:border-box;background:#0f1320;color:#fff;border:1px solid ' + YE + ';border-radius:16px;padding:16px;display:none';
  ui.appendChild(pan);
  function close() { if (!st.open) return; st.open = false; pan.style.display = 'none'; }
  function open() {
    var inApp = window.parent !== window;
    pan.innerHTML = '<div id="vrsX" style="position:absolute;right:8px;top:6px;padding:8px 10px;font-size:18px;font-weight:900;opacity:.8">&times;</div>' +
      '<div style="font-size:10px;font-weight:800;letter-spacing:1px;color:' + YE + '">VINYL BARN &middot; CENTER STAGE HQ</div>' +
      '<div style="font-size:22px;font-weight:900;margin:6px 0">Record Digger</div>' +
      '<div style="font-size:14px;line-height:1.45;opacity:.9">Free beat maker: old records, orchestras, country and world sounds chopped into new beats.</div>' +
      '<a id="vrsGo" href="cshq://open' + PAGE + '" data-cshq="' + PAGE + '" style="display:block;margin-top:14px;text-align:center;padding:14px;border-radius:10px;font-weight:900;background:' + YE + ';color:#111;text-decoration:none;position:relative;z-index:2">Open in the CSHQ app</a>' +
      '<div style="font-size:11px;opacity:.65;margin-top:8px">' + (inApp ? 'Opens the real page inside the app. Use Back to The Ville to return here.' : 'Opens the installed Center Stage HQ app (latest version). If nothing happens, open the app and visit The Ville there.') + '</div>';
    pan.style.display = 'block'; st.open = true;
    document.getElementById('vrsX').addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); close(); });
  }
  btn.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); open(); });
  pan.addEventListener('pointerdown', function (e) { e.stopPropagation(); });        // a tap on the panel is not a tap-to-walk; the link's own click still goes through
  app.on('update', function (dt) {
    try {
      if (!v) { v = window.__v; world = app.root.findByName('VilleWorld'); if (!v || !world) { v = null; return; } }
      var P = v.P, r = P.room, near = false; tm += dt;
      if (r && r.n === ROOM) { build(r); near = Math.hypot(P.x - r.x - RX, P.z - r.z - RZ) < 1.8; discs.forEach(function (d, i) { d.setLocalEulerAngles(0, tm * (i ? -160 : 200), 0); }); }
      if (st.open && !near) close();
      st.near = near; var on = near && !st.open; if (on !== btn.on) { btn.on = on; btn.style.display = on ? 'block' : 'none'; }
    } catch (e) { st.err = e.message; }
  });
})();
