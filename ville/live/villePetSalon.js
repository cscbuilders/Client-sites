(function () {
  // Dolly's Pet Salon: a little pink-and-white grooming stall on the grass east of the tour bus, near the cottage. Step on the
  // pink ring to pick Dolly's sweater colour, give her a bow, and brush her. What she wears is kept on this device only and
  // follows her around town. Everything here is free: no shop, no prices, nothing sent anywhere. Original code-made geometry.
  if (window.__vps) return; var st = window.__vps = { ready: false, near: false, open: false, err: '' };
  var app = pc.app || pc.AppBase.getApplication(), v, world, G = null, tm = 0, bub = [];
  var X = 34, Z = 73, RX = 30.6, RZ = 73, SX = 31.65, SZ = 72.0, PK = '#ff7eb6', HOT = '#ff4fa3', WH = '#fff6f9', YE = '#ffd23f';
  var COATS = [['Her own', null, '#f3b79f'], ['Bubblegum', '#ff7eb6'], ['Lavender', '#b48cff'], ['Sky', '#5bb8ff'], ['Mint', '#6fdc9f'], ['Sunshine', '#ffd23f'], ['Cherry', '#e0364f'], ['Midnight', '#2b2f55']];
  var BOWS = [['No bow', null, ''], ['Pink', '#ff4fa3'], ['Red', '#e0364f'], ['Gold', '#ffd23f'], ['Teal', '#2fc7c0'], ['White', '#ffffff'], ['Purple', '#9b6bff']];
  var LINES = ['Ooh, that is the spot!', 'Brush me like a superstar.', 'I feel fabulous.', 'A little to the left. Perfect.', 'Now I am ready for my close-up.'];
  var S = { d: '', paid: 0, n: 0 };
  try { var j = JSON.parse(localStorage.getItem('villeSalon') || 'null'); if (j) for (var k in j) S[k] = j[k]; } catch (e) { }
  function save() { try { localStorage.setItem('villeSalon', JSON.stringify(S)); } catch (e) { } }
  function day() { var d = new Date(), s = d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); if (S.d !== s) { S.d = s; S.paid = 0; save(); } }
  function C(h) { return new pc.Color().fromString(h); }
  function m(c, e, g) { var q = new pc.StandardMaterial(); q.diffuse = C(c); if (e) { q.emissive = C(e); q.emissiveIntensity = 1.6; } q.useMetalness = true; q.metalness = 0; q.gloss = g || 0.3; q.update(); return q; }
  function b(t, mt, x, y, z, sx, sy, sz, r, sh) { var e = new pc.Entity(); e.addComponent('render', { type: t, material: mt, castShadows: sh !== false, receiveShadows: true }); e.setLocalPosition(x, y, z); e.setLocalScale(sx, sy, sz); if (r) e.setLocalEulerAngles(r[0], r[1], r[2]); G.addChild(e); return e; }
  function sign() {
    var c = document.createElement('canvas'); c.width = 512; c.height = 112; var g = c.getContext('2d'); g.fillStyle = '#fff6f9'; g.fillRect(0, 0, 512, 112); g.strokeStyle = HOT; g.lineWidth = 8; g.strokeRect(5, 5, 502, 102);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#d81b72'; g.font = '900 52px Arial'; g.fillText("DOLLY'S PET SALON", 256, 60);
    var t = new pc.Texture(app.graphicsDevice, { mipmaps: true }); t.setSource(c); t.anisotropy = 4; var q = new pc.StandardMaterial(); q.diffuseMap = t; q.emissiveMap = t; q.emissive = C('#ffffff'); q.emissiveIntensity = 0.12; q.useMetalness = true; q.metalness = 0; q.gloss = 0.2; q.update(); return q;
  }
  function build() {
    if (G) return; G = new pc.Entity('PetSalon'); world.addChild(G);
    var wood = m('#d9b58a'), pink = m(PK), white = m(WH), hot = m(HOT), i;
    b('box', wood, X, 0.09, Z, 4.2, 0.18, 4.6, null, false);                                             // deck
    b('box', white, X + 2.0, 1.4, Z, 0.14, 2.5, 4.6); b('box', pink, X + 1.92, 0.5, Z, 0.04, 0.7, 4.6, null, false);          // back wall with a pink skirting band
    [-2.23, 2.23].forEach(function (o) { b('box', white, X + 1.1, 1.4, Z + o, 1.9, 2.5, 0.14); b('box', pink, X - 1.95, 1.4, Z + o, 0.14, 2.6, 0.14); });
    for (i = 0; i < 6; i++) b('box', i % 2 ? white : pink, X - 0.05, 2.86, Z - 2.3 + 0.383 + i * 0.767, 4.7, 0.07, 0.767, [0, 0, -7]);    // striped awning
    b('box', sign(), X - 2.28, 2.38, Z, 0.06, 0.62, 2.84, null, false);
    // grooming table with a cushion, and a brush on it
    b('box', white, X + 1.0, 0.98, Z - 1.1, 1.3, 0.07, 0.9); [[-0.55, -0.35], [0.55, -0.35], [-0.55, 0.35], [0.55, 0.35]].forEach(function (o) { b('cylinder', hot, X + 1.0 + o[0], 0.56, Z - 1.1 + o[1], 0.06, 0.78, 0.06); });
    b('box', pink, X + 1.0, 1.06, Z - 1.1, 0.9, 0.1, 0.6); b('box', m('#8a5a3a'), X + 0.45, 1.06, Z - 0.85, 0.3, 0.05, 0.1); b('box', m('#f1e3c8'), X + 0.45, 1.1, Z - 0.85, 0.2, 0.05, 0.09);
    // a little tub with bubbles
    b('cylinder', white, X + 1.05, 0.48, Z + 1.2, 1.25, 0.6, 1.25); b('cylinder', m('#9ad8ff', null, 0.8), X + 1.05, 0.76, Z + 1.2, 1.1, 0.06, 1.1, null, false);
    [[0, 0, .3], [.3, .15, .22], [-.28, .2, .24], [.1, -.3, .2], [-.2, -.2, .16], [.32, -.18, .15]].forEach(function (o) { bub.push([b('sphere', m('#ffffff', '#ffffff', 0.9), X + 1.05 + o[0], 0.9, Z + 1.2 + o[1], o[2], o[2], o[2], null, false), 0.9, o[2]]); });
    // sweaters on a rail along the back wall, bows on a shelf
    b('cylinder', hot, X + 1.8, 2.05, Z, 0.04, 3.6, 0.04, [90, 0, 0], false);
    COATS.slice(1).forEach(function (c, n) { var z = Z - 1.5 + n * 0.5; b('box', m(c[1]), X + 1.78, 1.72, z, 0.1, 0.5, 0.36, null, false); b('box', m(c[1]), X + 1.78, 1.86, z, 0.1, 0.14, 0.52, null, false); });
    b('box', white, X + 1.78, 1.2, Z, 0.3, 0.05, 3.4, null, false);
    BOWS.slice(1).forEach(function (c, n) { var z = Z - 1.25 + n * 0.5, mt = m(c[1]); b('sphere', mt, X + 1.74, 1.28, z - 0.07, 0.1, 0.1, 0.13, null, false); b('sphere', mt, X + 1.74, 1.28, z + 0.07, 0.1, 0.1, 0.13, null, false); });
    b('torus', m('#000000', HOT), RX, 0.14, RZ, 1.7, 0.25, 1.7, null, false);
    // the styling stool by the ring: Dolly hops up here while you dress her, so you can see her
    b('cylinder', white, SX, 0.48, SZ, 0.12, 0.96, 0.12); b('cylinder', hot, SX, 0.04, SZ, 0.6, 0.08, 0.6); b('cylinder', pink, SX, 0.98, SZ, 0.62, 0.1, 0.62);
    st.ready = true;
  }
  // The stall is solid. Other parts rebuild the street's list of solid things as they load, so keep our box on it.
  var COL = [X - 2.05, X + 2.15, Z - 2.35, Z + 2.35], colT = 0; COL._vps = 1;
  function solid(dt) { colT -= dt; if (colT > 0) return; colT = 1; var H = window.__h3d; if (!H) return; if (!H.xcols) H.xcols = []; if (H.xcols.indexOf(COL) < 0) H.xcols.push(COL); }
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:9;user-select:none;-webkit-user-select:none'; document.body.appendChild(ui);
  var btn = document.createElement('div'); btn.id = 'vpsBtn'; btn.style.cssText = 'position:absolute;pointer-events:auto;right:10px;bottom:148px;background:' + PK + ';color:#111;border-radius:12px;padding:9px 13px;font-weight:800;font-size:16px;display:none;touch-action:none'; btn.innerHTML = '&#128062; Dolly\'s Pet Salon'; ui.appendChild(btn);
  var pan = document.createElement('div'); pan.id = 'vpsPan'; pan.style.cssText = 'position:absolute;pointer-events:auto;z-index:30;left:50%;bottom:10px;transform:translateX(-50%);width:min(96vw,380px);box-sizing:border-box;background:rgba(40,22,34,.96);color:#fff;border:1px solid ' + PK + ';border-radius:16px;padding:10px 12px 10px;display:none;touch-action:none'; ui.appendChild(pan);
  function dolly() { return window.__dolly && window.__dolly.wear ? window.__dolly : null; }
  function sw(list, kind, cur) {
    return list.map(function (c, i) { var on = (c[1] || null) === (cur || null); return '<div data-a="' + kind + '" data-i="' + i + '" title="' + c[0] + '" aria-label="' + c[0] + '" style="width:29px;height:29px;flex:none;border-radius:50%;box-sizing:border-box;background:' + (c[1] || c[2] || 'transparent') + ';border:3px solid ' + (on ? '#fff' : 'rgba(255,255,255,.22)') + ';display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:900;color:#fff">' + (c[1] || c[2] ? '' : '&times;') + '</div>'; }).join('');
  }
  function draw(msg) {
    var D = dolly(), w = D ? D.worn : { coat: null, bow: null };
    pan.innerHTML = '<div data-a="x" style="position:absolute;right:6px;top:4px;padding:8px 10px;font-size:18px;font-weight:900;opacity:.8">&times;</div>' +
      '<div style="font-size:15px;font-weight:900;margin:0 0 7px">Dolly\'s Pet Salon</div>' +
      (!D ? '<div style="font-size:13px;opacity:.85">Dolly is not here yet. Give her a moment and come back.</div>' : !D.on ? '<div style="font-size:13px;opacity:.85">Dolly is hidden right now. Tap the paw button to bring her back, then dress her up.</div>' :
        '<div style="display:flex;gap:6px;align-items:center"><div style="font-size:11px;font-weight:800;opacity:.8;width:48px">Sweater</div>' + sw(COATS, 'coat', w.coat) + '</div>' +
        '<div style="display:flex;gap:6px;align-items:center;margin-top:7px"><div style="font-size:11px;font-weight:800;opacity:.8;width:48px">Bow</div>' + sw(BOWS, 'bow', w.bow) + '</div>' +
        '<div data-a="brush" style="margin-top:9px;text-align:center;padding:9px;border-radius:10px;font-weight:900;background:' + PK + ';color:#111">&#129529; Brush Dolly</div>' +
        '<div id="vpsMsg" style="font-size:12px;min-height:16px;margin-top:7px;text-align:center;color:' + YE + '">' + (msg || '') + '</div>');
  }
  var keep = null;
  function close() { if (!st.open) return; st.open = false; pan.style.display = 'none'; var D = dolly(); if (D && D.free) D.free(); if (keep) { v.Z.zoom = keep.zoom; v.Z.pitch = keep.pitch; keep = null; } }
  function open() {
    draw(''); pan.style.display = 'block'; st.open = true; var D = dolly();
    if (D && D.on) { D.pin = { x: SX, z: SZ, y: 1.03, yaw: -90, sit: true, s: 1.7 }; keep = { zoom: v.Z.zoom, pitch: v.Z.pitch }; v.Z.yaw = -Math.PI / 2; v.Z.zoom = 0.45; v.Z.pitch = 0.1; }      // she hops on the stool, the camera comes in close
  }
  function hearts() { for (var i = 0; i < 6; i++) (function (i) { var h = document.createElement('div'); h.innerHTML = '&#10084;'; h.style.cssText = 'position:absolute;left:' + (38 + Math.random() * 24) + '%;top:46%;font-size:' + (18 + Math.random() * 14) + 'px;color:' + HOT + ';opacity:1;transition:transform 1.4s ease-out,opacity 1.4s ease-out;pointer-events:none'; ui.appendChild(h); setTimeout(function () { h.style.transform = 'translateY(-' + (90 + Math.random() * 70) + 'px)'; h.style.opacity = '0'; }, 30 + i * 90); setTimeout(function () { h.remove(); }, 1700 + i * 90); })(i); }
  btn.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); open(); });
  pan.addEventListener('pointerdown', function (e) {
    e.stopPropagation(); e.preventDefault(); var t = e.target.closest ? e.target.closest('[data-a]') : null, a = t && t.getAttribute('data-a'), D = dolly(); if (!a) return;
    if (a === 'x') return close(); if (!D) return;
    if (a === 'coat') { D.wear({ coat: COATS[+t.getAttribute('data-i')][1] }); D.joy(1.5); draw(COATS[+t.getAttribute('data-i')][0] + ' sweater on.'); }
    else if (a === 'bow') { D.wear({ bow: BOWS[+t.getAttribute('data-i')][1] }); D.joy(1.5); draw(BOWS[+t.getAttribute('data-i')][1] ? BOWS[+t.getAttribute('data-i')][0] + ' bow on.' : 'Bow off.'); }
    else if (a === 'brush') {
      day(); D.joy(4); hearts(); S.n++; var line = LINES[S.n % LINES.length], paid = '';
      if (!S.paid) { S.paid = 1; if (window.__vc) { window.__vc.add(5); paid = ' +5 coins for today\'s brush.'; } } save();
      draw('Dolly: ' + line + paid);
    }
  });
  app.on('update', function (dt) {
    try {
      if (!v) { v = window.__v; world = app.root.findByName('VilleWorld'); if (!v || !world) { v = null; return; } }
      build(); solid(dt); var P = v.P, near = !P.room && Math.hypot(P.x - RX, P.z - RZ) < 1.9; tm += dt;
      bub.forEach(function (q, i) { q[0].setLocalPosition(q[0].getLocalPosition().x, q[1] + Math.sin(tm * 1.6 + i * 1.3) * 0.05 + 0.05, q[0].getLocalPosition().z); });
      if (st.open && !near) close();
      st.near = near; var on = near && !st.open; if (on !== btn.on) { btn.on = on; btn.style.display = on ? 'block' : 'none'; }
    } catch (e) { st.err = e.message; }
  });
})();
