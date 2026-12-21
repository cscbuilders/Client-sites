(function () {
  if (window.__vsc) return; window.__vsc = 1;
  var ROOM = 'Broadway Boot Scoot', app = pc.app || pc.AppBase.getApplication(), v, world, G, built = false, tiles = [], tm = 0, ac = null, gm = null;
  var S = { d: '', paid: 0, best: 0 };
  try { var j = JSON.parse(localStorage.getItem('ville14') || 'null'); if (j) for (var k in j) S[k] = j[k]; } catch (e) { }
  function save() { try { localStorage.setItem('ville14', JSON.stringify(S)); } catch (e) { } }
  function day() { var d = new Date(), s = d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); if (S.d !== s) { S.d = s; S.paid = 0; save(); } }
  function coins(n) { if (window.__vc) window.__vc.add(n); }
  function C(h) { return new pc.Color().fromString(h); }
  function m(c, e) { var o = new pc.StandardMaterial(); o.diffuse = C(c); o.emissive = C(e || c); o.emissiveIntensity = e ? 3 : 0.25; o.useMetalness = true; o.gloss = 0.6; o.update(); return o; }
  function b(t, mt, x, y, z, sx, sy, sz) { var e = new pc.Entity(); e.addComponent('render', { type: t, material: mt, castShadows: false }); e.setLocalPosition(x, y, z); e.setLocalScale(sx, sy, sz); G.addChild(e); return e; }
  function tone(f, d, type, g) { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.resume) ac.resume(); var o = ac.createOscillator(), a = ac.createGain(), t = ac.currentTime; o.type = type || 'triangle'; o.frequency.value = f; a.gain.setValueAtTime(g || 0.2, t); a.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(a); a.connect(ac.destination); o.start(t); o.stop(t + d); } catch (e) { } }
  var COL = ['#ff4fa3', '#39c6ff', '#7dff8a', '#ffd23f'], ARR = ['&#8592;', '&#8595;', '&#8593;', '&#8594;'];
  // An original two-step: the lane each step lands in, and our own little tune (bass on every beat, melody on each good step).
  var STEPS = [0, 3, 1, 2, 0, 0, 3, 3, 1, 2, 1, 2, 0, 3, 2, 1, 3, 0, 2, 2, 1, 1, 0, 3, 1, 3, 0, 2], BASS = [98, 98, 123, 147, 131, 131, 110, 147], MEL = [392, 440, 494, 587, 494, 440, 392, 330, 392, 494, 587, 659, 587, 494, 440, 392];
  var BEAT = 0.56, FALL = 1.7, WIN = 0.24, H = 150, FX = 0, FZ = 2.8;
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:9;user-select:none;-webkit-user-select:none;touch-action:none'; document.body.appendChild(ui);
  function el(css, html, fn) { var d = document.createElement('div'); d.style.cssText = css; d.innerHTML = html || ''; if (fn) d.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); fn(e); }); ui.appendChild(d); return d; }
  var btn = el('position:absolute;pointer-events:auto;right:10px;bottom:148px;background:#7dff8a;color:#111;border-radius:12px;padding:9px 13px;font-weight:800;font-size:16px;display:none', 'Join the line dance', function () { start(); });
  btn.id = 'vscBtn';
  var pan = el('position:absolute;pointer-events:auto;left:50%;bottom:20px;transform:translateX(-50%);width:min(94vw,380px);background:rgba(15,19,32,.96);color:#fff;border:1px solid #7dff8a;border-radius:16px;padding:14px;display:none', '', function (e) { var a = e.target.dataset.a; if (a === 'x') close(); else if (a === 'go') start(); else if (a === 'p') tap(+e.target.dataset.i, e.target); });
  pan.id = 'vscPan';
  var B = 'padding:10px;border-radius:10px;font-weight:800;text-align:center;', HD = '<div style="font-size:10px;font-weight:800;letter-spacing:1px;color:#7dff8a">BROADWAY BOOT SCOOT &middot; LINE DANCE</div>';
  function close() { pan.style.display = 'none'; gm = null; }
  function start() {
    day(); gm = { t: -1.2, n: [], hit: 0, bi: -1, msg: null, trk: null };
    var h = HD + '<div id="vscMsg" style="font-size:13px;opacity:.85;margin:4px 0 8px;height:17px">Tap the pad when its arrow reaches the line.</div><div id="vscTrk" style="position:relative;height:' + (H + 26) + 'px;border-radius:12px;background:#151927;overflow:hidden">';
    for (var i = 0; i < 4; i++) h += '<div style="position:absolute;top:0;bottom:0;left:' + (i * 25) + '%;width:25%;border-left:1px solid rgba(255,255,255,.06)"></div>';
    h += '<div style="position:absolute;left:0;right:0;top:' + (H - 3) + 'px;height:32px;background:rgba(255,255,255,.1);border-top:2px solid #fff"></div></div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:8px">';
    for (i = 0; i < 4; i++) h += '<div data-a="p" data-i="' + i + '" style="' + B + 'height:34px;line-height:34px;font-size:28px;color:#111;background:' + COL[i] + '">' + ARR[i] + '</div>';
    pan.innerHTML = h + '</div><div data-a="x" style="' + B + 'background:#232838;margin-top:8px;font-size:13px">Leave the floor</div>'; pan.style.display = 'block';
    gm.trk = document.getElementById('vscTrk'); gm.msg = document.getElementById('vscMsg');
    STEPS.forEach(function (l, k) { var d = document.createElement('div'); d.style.cssText = 'position:absolute;width:25%;left:' + (l * 25) + '%;top:-40px;height:26px;line-height:26px;text-align:center;font-size:26px;font-weight:900;color:' + COL[l]; d.innerHTML = ARR[l]; d.dataset.l = l; gm.trk.appendChild(d); gm.n.push({ t: k * BEAT, l: l, e: d, s: 0 }); });
  }
  function flash(l, good) { tiles.forEach(function (q, i) { if (good ? (i % 4) === l : false) q.t = 0.45; }); }
  function tap(l, t) {
    if (!gm || !gm.n) return; t.style.transform = 'scale(.92)'; setTimeout(function () { t.style.transform = ''; }, 80);
    var best = null; gm.n.forEach(function (q) { if (!q.s && q.l === l && Math.abs(q.t - gm.t) <= WIN && (!best || Math.abs(q.t - gm.t) < Math.abs(best.t - gm.t))) best = q; });
    if (best) { best.s = 1; best.e.style.opacity = 0.25; gm.hit++; tone(MEL[gm.hit % MEL.length], 0.3, 'triangle', 0.22); flash(l, 1); gm.msg.innerHTML = '<b style="color:' + COL[l] + '">Nice step!</b> ' + gm.hit + ' so far'; }
    else { tone(110, 0.12, 'square', 0.08); gm.msg.textContent = 'A little off the beat.'; }
  }
  function end() {
    var h = gm.hit, n = STEPS.length, pct = Math.round(h / n * 100), c = Math.round(h / n * 15), first = !S.paid && c > 0; day(); first = !S.paid && c > 0;
    if (pct > S.best) S.best = pct; if (first) { S.paid = 1; coins(c); } save(); gm = { done: 1 };
    pan.innerHTML = HD + '<div style="font-size:19px;font-weight:900;margin:3px 0 8px">' + (pct >= 90 ? 'Boot scoot star!' : pct >= 60 ? 'Smooth stepping' : 'Keep practicing') + '</div><div style="font-size:14px;line-height:1.5">' + h + ' of ' + n + ' steps on the beat.' + (first ? ' +' + c + ' coins.' : ' Coins for the dance floor come once a day.') + '<br><span style="opacity:.7;font-size:12px">Best dance: ' + S.best + '% &middot; coins are in-game only</span></div><div style="display:flex;gap:8px;margin-top:10px"><div data-a="go" style="' + B + 'flex:1;background:#7dff8a;color:#111">Dance again</div><div data-a="x" style="' + B + 'flex:1;background:#232838">Done</div></div>';
    tone(523, 0.2); setTimeout(function () { tone(784, 0.4); }, 160);
  }
  function build(r) {
    if (built) return; built = true; G = new pc.Entity(); world.addChild(G); G.setLocalPosition(r.x, 0, r.z);
    // Sixteen light tiles laid just over the room's own dance floor (x -3..3, z -1..5). They only show while lit.
    for (var jz = 0; jz < 4; jz++) for (var i = 0; i < 4; i++) { var e = b('box', m('#000000', COL[i]), -3 + i * 2, 0.15, -1 + jz * 2, 1.8, 0.03, 1.8); e.enabled = false; tiles.push({ e: e, t: 0 }); }
    b('box', m('#000000', '#7dff8a'), 0, 3.6, -8.6, 4.2, 0.12, 0.06); b('torus', m('#000000', '#7dff8a'), FX, 0.17, FZ, 1.5, 0.2, 1.5);
  }
  app.on('update', function (dt) {
    if (!v) { v = window.__v; world = app.root.findByName('VilleWorld'); if (!v || !world) { v = null; return; } }
    var P = v.P, r = P.room, near = false; tm += dt;
    if (r && r.n === ROOM) {
      build(r); near = Math.hypot(P.x - r.x - FX, P.z - r.z - FZ) < 2.4;
      tiles.forEach(function (q) { var on = q.t > 0; if (on) q.t -= dt; if (q.e.enabled !== on) q.e.enabled = on; });
    }
    if (gm) {
      if (!near) close();
      else if (gm.n) {
        gm.t += Math.min(dt, 0.1); var bi = Math.floor(gm.t / BEAT);
        if (bi !== gm.bi && gm.t >= 0) { gm.bi = bi; tone(BASS[bi % 8], 0.25, 'sine', 0.22); if (bi % 2) tone(2400, 0.03, 'square', 0.03); var q = tiles[(bi * 7) % 16]; if (q) q.t = 0.25; }
        gm.n.forEach(function (o) { var y = (1 - (o.t - gm.t) / FALL) * H; if (!o.s && gm.t - o.t > WIN) { o.s = 2; o.e.style.opacity = 0.15; } o.e.style.top = (y > H + 40 ? -40 : Math.max(-40, y)) + 'px'; });
        if (gm.t > (STEPS.length - 1) * BEAT + 0.9) end();
      }
    }
    var on = near && !gm; if (on !== btn.on) { btn.on = on; btn.style.display = on ? 'block' : 'none'; }
  });
})();
