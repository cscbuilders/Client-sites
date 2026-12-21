(function () {
  // Street art wall on the Fairgrounds grass at (-88,-42), ring at (-88,-38.6). 12 x 8 tiles. State in ville24.
  if (window.__vmu) return; window.__vmu = 1;
  var app = pc.app || pc.AppBase.getApplication(), v, world, G, ready = false, tm = 0, open = false, cur = 0, ck = 0, dirty = 0;
  var W = 12, H = 8, N = W * H, T = [], cv, cx, tex, cans = [];
  var PAL = ['#ff4fa3', '#ff3b3b', '#ff8a3d', '#ffd23f', '#7dff8a', '#39c6ff', '#b98cff', '#ffffff', '#15161c'], BLANK = '#cfc8ba';
  try { var s = localStorage.getItem('ville24') || ''; for (var i = 0; i < N; i++) { var n = parseInt(s.charAt(i), 10); T.push(n >= 0 && n < 9 ? n : -1); } } catch (e) { T = []; for (i = 0; i < N; i++) T.push(-1); }
  function save() { try { var o = ''; for (var i = 0; i < N; i++) o += T[i] < 0 ? '.' : T[i]; localStorage.setItem('ville24', o); } catch (e) { } }
  function C(h) { return new pc.Color().fromString(h); }
  function m(c, e) { var o = new pc.StandardMaterial(); o.diffuse = C(c); o.emissive = C(e || c); o.emissiveIntensity = e ? 2.4 : 0.25; o.useMetalness = true; o.gloss = 0.5; o.update(); return o; }
  function b(t, mt, x, y, z, sx, sy, sz) { var e = new pc.Entity(); e.addComponent('render', { type: t, material: mt, castShadows: false }); e.setLocalPosition(x, y, z); e.setLocalScale(sx, sy, sz); G.addChild(e); return e; }
  function tile(i) { cx.fillStyle = '#8f897d'; cx.fillRect((i % W) * 16, Math.floor(i / W) * 16, 16, 16); cx.fillStyle = T[i] < 0 ? BLANK : PAL[T[i]]; cx.fillRect((i % W) * 16 + 1, Math.floor(i / W) * 16 + 1, 14, 14); }
  function count() { var c = 0; for (var i = 0; i < N; i++) if (T[i] >= 0) c++; return c; }
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:9;user-select:none;-webkit-user-select:none;touch-action:none'; document.body.appendChild(ui);
  function el(css, fn) { var d = document.createElement('div'); d.style.cssText = css; d.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); fn(e); }); ui.appendChild(d); return d; }
  var btn = el('position:absolute;pointer-events:auto;right:10px;bottom:364px;background:#ff4fa3;color:#111;border-radius:12px;padding:9px 13px;font-weight:800;font-size:16px;display:none', function () { show(); });
  btn.innerHTML = '&#127912; Paint the wall';
  var pan = el('position:absolute;pointer-events:auto;left:50%;bottom:20px;transform:translateX(-50%);width:min(94vw,380px);box-sizing:border-box;background:rgba(15,19,32,.96);color:#fff;border:1px solid #ff4fa3;border-radius:16px;padding:12px;display:none;touch-action:none', function (e) {
    var d = e.target.dataset, a = d.a;
    if (a === 'x') hide(); else if (a === 'p') { cur = +d.i; ck = 0; draw(); } else if (a === 't') paint(+d.i);
    else if (a === 'c') { if (ck) { for (var i = 0; i < N; i++) { T[i] = -1; tile(i); cell(i); } ck = 0; dirty = 1; save(); foot(); } else ck = 1; clr(); }
  });
  pan.addEventListener('pointermove', function (e) {
    e.stopPropagation(); if (!open || !(e.buttons || e.pointerType === 'touch')) return;
    var t = document.elementFromPoint(e.clientX, e.clientY); if (t && t.dataset && t.dataset.a === 't') paint(+t.dataset.i);
  });
  var B = 'padding:9px;border-radius:10px;font-weight:800;text-align:center;';
  function cell(i) { var g = document.getElementById('vmug'); if (g) g.children[i].style.background = T[i] < 0 ? BLANK : PAL[T[i]]; }
  function foot() { var f = document.getElementById('vmuf'); if (f) f.innerHTML = 'Tiles painted: <b>' + count() + '</b> of ' + N + '. Your painting is saved on this device.'; }
  function clr() { var c = document.getElementById('vmuc'); if (c) c.innerHTML = ck ? 'Tap again to wipe' : 'Clean wall'; }
  function paint(i) {
    var n = cur === 9 ? -1 : cur; if (!(i >= 0 && i < N) || T[i] === n) return;
    T[i] = n; tile(i); cell(i); dirty = 1; if (ck) { ck = 0; clr(); } save(); foot();
  }
  function draw() {
    var h = '<div style="font-size:10px;font-weight:800;letter-spacing:1px;color:#ff4fa3">FAIRGROUNDS</div><div style="font-size:19px;font-weight:900;margin:2px 0 6px">Street art wall</div><div style="font-size:13px;opacity:.9;margin-bottom:8px">Pick a color, then tap or drag across the tiles. The big wall changes as you paint.</div><div style="display:flex;gap:4px;margin-bottom:8px">', i;
    for (i = 0; i < 10; i++) h += '<div data-a="p" data-i="' + i + '" style="flex:1;height:30px;border-radius:8px;box-sizing:border-box;text-align:center;line-height:26px;font-size:15px;color:#111;background:' + (i < 9 ? PAL[i] : BLANK) + ';border:3px solid ' + (i === cur ? '#fff' : 'rgba(255,255,255,.12)') + (i === cur ? ';transform:scale(1.12)' : '') + '">' + (i === 9 ? '&#10005;' : '') + '</div>';
    h += '</div><div id="vmug" style="display:grid;grid-template-columns:repeat(12,1fr);gap:2px;background:#8f897d;padding:2px;border-radius:6px">';
    for (i = 0; i < N; i++) h += '<div data-a="t" data-i="' + i + '" style="aspect-ratio:1;background:' + (T[i] < 0 ? BLANK : PAL[T[i]]) + '"></div>';
    pan.innerHTML = h + '</div><div id="vmuf" style="font-size:11px;opacity:.7;margin-top:8px"></div><div style="display:flex;gap:8px;margin-top:8px"><div id="vmuc" data-a="c" style="' + B + 'flex:1;background:#232838"></div><div data-a="x" style="' + B + 'flex:1;background:#ff4fa3;color:#111">Done</div></div>';
    foot(); clr();
  }
  function show() { open = true; ck = 0; draw(); pan.style.display = 'block'; btn.style.display = 'none'; }
  function hide() { open = false; pan.style.display = 'none'; }
  function setup() {
    v = window.__v; world = app.root.findByName('VilleWorld'); if (!v || !world) return false; G = new pc.Entity(); world.addChild(G);
    cv = document.createElement('canvas'); cv.width = W * 16; cv.height = H * 16; cx = cv.getContext('2d'); for (var i = 0; i < N; i++) tile(i);
    tex = new pc.Texture(app.graphicsDevice, { width: cv.width, height: cv.height, format: pc.PIXELFORMAT_SRGBA8 || pc.PIXELFORMAT_RGBA8, mipmaps: false, minFilter: pc.FILTER_NEAREST, magFilter: pc.FILTER_NEAREST, addressU: pc.ADDRESS_CLAMP_TO_EDGE, addressV: pc.ADDRESS_CLAMP_TO_EDGE });
    tex.setSource(cv);
    var mm = new pc.StandardMaterial(); mm.diffuse = C('#000000'); mm.emissive = C('#ffffff'); mm.emissiveMap = tex; mm.emissiveIntensity = 0.45; mm.useLighting = false; mm.update();
    var br = m('#7a3b2e'), wh = m('#f1f3f5'), p;
    // wall: brick slab with the mural on its front (+z) face
    b('box', br, -88, 3.1, -42.25, 9.6, 6.2, 0.5); b('box', m('#3a3d46'), -88, 6.35, -42.2, 10.2, 0.3, 0.9);
    p = b('plane', mm, -88, 3.3, -41.98, 9, 1, 6); p.setLocalEulerAngles(90, 0, 0);
    [-5, 5].forEach(function (x) { b('cylinder', wh, -88 + x, 3.3, -42.1, 0.22, 6.6, 0.22); b('sphere', m('#000000', '#ffd9a0'), -88 + x, 6.8, -42.1, 0.5, 0.5, 0.5); });
    // paint cans and a ladder-ish crate
    [[-4.2, 0], [-3.5, 3], [3.4, 5], [4.1, 4], [3.8, 0]].forEach(function (q, j) { cans.push(b('cylinder', m(PAL[q[1]], PAL[q[1]]), -88 + q[0], 0.35, -41.2 + (j % 2) * 0.5, 0.5, 0.7, 0.5)); });
    b('box', m('#8a6a48'), -92.6, 0.5, -41.3, 1, 1, 1);
    b('torus', m('#000000', '#ff4fa3'), -88, 0.14, -38.6, 1.6, 0.25, 1.6);
    window.__vmuT = T;
    return true;
  }
  app.on('update', function (dt) {
    if (!ready) { ready = setup(); if (!ready) return; }
    var P = v.P, near = !P.room && Math.hypot(P.x + 88, P.z + 38.6) < 2.6; tm += dt;
    if (dirty) { dirty = 0; tex.upload(); }
    if (open && !near) hide();
    var on = near && !open; if (on !== btn.on) { btn.on = on; btn.style.display = on ? 'block' : 'none'; }
  });
})();
