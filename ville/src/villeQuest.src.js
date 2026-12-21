(function () {
  var app = pc.app || pc.AppBase.getApplication(), v, world, cam, ready = false, tm = 0, G, meE = null;
  var S = { d: '', q: [], done: {}, n: {}, bonus: 0, fish: {}, rides: 0 };
  try { var j = JSON.parse(localStorage.getItem('ville8') || 'null'); if (j) for (var k in j) S[k] = j[k]; } catch (e) { }
  function save() { try { localStorage.setItem('ville8', JSON.stringify(S)); } catch (e) { } }
  function C(h) { return new pc.Color().fromString(h); }
  function m(c, e) { var o = new pc.StandardMaterial(); o.diffuse = C(c); o.emissive = C(e || c); o.emissiveIntensity = e ? 2.4 : 0.25; o.useMetalness = true; o.gloss = 0.5; o.update(); return o; }
  function b(t, mt, x, y, z, sx, sy, sz, p) { var e = new pc.Entity(); e.addComponent('render', { type: t, material: mt, castShadows: false }); e.setLocalPosition(x, y, z); e.setLocalScale(sx, sy, sz); (p || G).addChild(e); return e; }
  var POOL = { set: ['Play a set on the Broadway street stage', 1], fish: ['Catch a fish off the Ville Lake dock', 1], wheel: ['Ride the Ferris wheel at the Fairgrounds', 1], coins: ['Pick up 5 street coins', 5], travel: ['Fast-travel across town (tube or map)', 1], shop: ['Walk into 3 different venues', 3], dance: ['Dance in the middle of Broadway', 1] };
  var FISH = [['Neon Bass', 8, 26], ['Glow Trout', 10, 22], ['River Gar', 12, 16], ['Moon Catfish', 16, 12], ['Lost Set List', 6, 10], ['Old Boot', 1, 9], ['Golden Guitar Pick', 30, 5]];
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:8;user-select:none;-webkit-user-select:none;touch-action:none'; document.body.appendChild(ui);
  function el(css, html, fn) { var d = document.createElement('div'); d.style.cssText = css; d.innerHTML = html || ''; if (fn) d.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); fn(e); }); ui.appendChild(d); return d; }
  var chip = el('position:absolute;pointer-events:auto;left:10px;top:264px;background:rgba(12,15,24,.78);color:#fff;border:1px solid rgba(255,255,255,.25);border-radius:12px;padding:7px 11px;font-weight:700;font-size:13px', '', function () { paintSheet(); sheet.style.display = sheet.style.display === 'none' ? 'block' : 'none'; });
  var sheet = el('position:absolute;pointer-events:auto;left:50%;top:50%;transform:translate(-50%,-50%);width:min(88vw,350px);background:#0f1320;color:#fff;border:1px solid #ffd23f;border-radius:16px;padding:16px;display:none', '', function (e) { if (e.target.dataset.x) sheet.style.display = 'none'; });
  var btn = el('position:absolute;pointer-events:auto;right:10px;bottom:364px;background:#39c6ff;color:#04121c;border-radius:12px;padding:9px 13px;font-weight:800;font-size:16px;display:none', '', function () { if (btn.act) btn.act(); });
  var toast = el('position:absolute;left:50%;top:300px;transform:translateX(-50%);background:rgba(12,15,24,.85);color:#fff;border:1px solid #ffd23f;border-radius:12px;padding:8px 13px;font-weight:700;font-size:14px;display:none;white-space:nowrap;max-width:92vw;overflow:hidden;text-overflow:ellipsis'), tt = 0;
  function say(s) { toast.innerHTML = s; toast.style.display = 'block'; tt = 3.2; }
  function coins(n) { if (window.__vc) window.__vc.add(n); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function roll() {
    var d = today(); if (S.d === d && S.q.length === 3) return; var ks = Object.keys(POOL), s = 0, i; for (i = 0; i < d.length; i++) s = (s * 31 + d.charCodeAt(i)) % 9973;
    for (i = ks.length - 1; i > 0; i--) { s = (s * 211 + 17) % 9973; var r = s % (i + 1), t = ks[i]; ks[i] = ks[r]; ks[r] = t; }
    S.d = d; S.q = ks.slice(0, 3); S.done = {}; S.n = {}; S.bonus = 0; save();
  }
  function paintChip() { var n = 0; S.q.forEach(function (q) { if (S.done[q]) n++; }); chip.innerHTML = '&#128203; Quests ' + n + '/3'; }
  function paintSheet() {
    var h = '<div style="font-size:10px;font-weight:800;letter-spacing:1px;color:#ffd23f">TODAY IN THE VILLE</div><div style="font-size:20px;font-weight:900;margin:4px 0 8px">Daily quests</div>';
    S.q.forEach(function (q) { var p = POOL[q], n = Math.min(p[1], S.n[q] || 0); h += '<div style="display:flex;gap:8px;align-items:center;padding:8px 0;border-top:1px solid rgba(255,255,255,.12);font-size:14px"><span style="font-size:18px">' + (S.done[q] ? '&#9989;' : '&#11036;') + '</span><span style="flex:1">' + p[0] + (p[1] > 1 ? ' (' + n + '/' + p[1] + ')' : '') + '</span><span style="color:#ffd23f;font-weight:800">+20</span></div>'; });
    var fc = 0, ft = 0; FISH.forEach(function (f) { ft++; if (S.fish[f[0]]) fc++; });
    h += '<div style="font-size:12px;opacity:.75;margin-top:8px">Finish all three for a +50 bonus. New quests every day.<br>Fish journal: ' + fc + ' of ' + ft + ' kinds caught. Coins are in-game only.</div><div data-x="1" style="margin-top:12px;padding:10px;border-radius:10px;font-weight:800;text-align:center;background:#ffd23f;color:#111">Close</div>'; sheet.innerHTML = h;
  }
  function hit(q, n) {
    if (S.q.indexOf(q) < 0 || S.done[q]) return; S.n[q] = (S.n[q] || 0) + (n || 1);
    if (S.n[q] >= POOL[q][1]) { S.done[q] = 1; coins(20); say('&#9989; Quest done: +20 coins'); var all = S.q.every(function (x) { return S.done[x]; }); if (all && !S.bonus) { S.bonus = 1; coins(50); say('&#127881; All 3 quests done: +70 coins'); } }
    save(); paintChip();
  }
  var fs = null, bob, gon, ride = null, lastC = -1, lx = 0, lz = 0, lroom = null, setT = 0, seen = {};
  function cast() { fs = { st: 1, t: 2 + Math.random() * 4 }; bob.enabled = true; bob.setLocalPosition(Math.min(207, v.P.x + 7), 0.2, -10 + (Math.random() - 0.5) * 5); say('Line is out. Wait for the bite...'); }
  function reel() {
    if (!fs) return; if (fs.st === 1) { fs = null; bob.enabled = false; say('Too soon. The fish got away.'); return; }
    var tot = 0, r, i; FISH.forEach(function (f) { tot += f[2]; }); r = Math.random() * tot; for (i = 0; i < FISH.length; i++) { r -= FISH[i][2]; if (r <= 0) break; } var f = FISH[Math.min(i, FISH.length - 1)];
    var first = !S.fish[f[0]]; S.fish[f[0]] = (S.fish[f[0]] || 0) + 1; fs = null; bob.enabled = false; save(); hit('fish'); coins(f[1]); say('&#127907; You caught a ' + f[0] + '! +' + f[1] + ' coins' + (first ? ' &middot; new kind' : ''));
  }
  function findMe() { if (meE) return; world.children.forEach(function (c) { var p = c.getLocalPosition(); if (!c.render && !c.light && !c.camera && c.children.length === 2 && Math.abs(p.x - v.P.x) < 0.2 && Math.abs(p.z - v.P.z) < 0.2) meE = c; }); }
  function board() { findMe(); ride = { t: 0, zoom: v.Z.zoom }; gon.enabled = true; v.P.goal = null; say('Up we go. Enjoy the view.'); }
  function off() { if (!ride) return; var full = ride.t > 30; v.Z.zoom = ride.zoom; ride = null; gon.enabled = false; if (meE) meE.enabled = true; v.P.x = -110; v.P.z = -33; if (full) { S.rides++; hit('wheel'); save(); } }
  function setup() {
    v = window.__v; world = app.root.findByName('VilleWorld'); cam = app.root.findByName('VilleCam'); if (!v || !world || !cam) return false;
    G = new pc.Entity(); world.addChild(G);
    b('cylinder', m('#8a6a48'), 201, 1.2, -8.3, 0.18, 2.4, 0.18); b('box', m('#000000', '#39c6ff'), 201, 2.6, -8.3, 0.1, 0.5, 1.6); b('cylinder', m('#000000', '#ffd23f'), 197, 0.68, -10, 2.2, 0.03, 2.2);
    bob = new pc.Entity(); G.addChild(bob); b('sphere', m('#ff3040', '#ff3040'), 0, 0, 0, 0.5, 0.5, 0.5, bob); b('sphere', m('#ffffff'), 0, 0.22, 0, 0.36, 0.36, 0.36, bob); bob.enabled = false;
    b('cylinder', m('#000000', '#ff4fa3'), -110, 0.08, -34.5, 3.4, 0.03, 3.4); b('box', m('#14161c'), -113.5, 1.4, -34.5, 0.2, 2.8, 0.2); b('box', m('#000000', '#ffd23f'), -113.5, 3, -34.5, 0.3, 0.7, 2.2);
    gon = new pc.Entity(); G.addChild(gon); b('box', m('#ff4fa3', '#ff4fa3'), 0, -0.9, 0, 2.6, 0.3, 2.2, gon); b('box', m('#39c6ff'), 0, -0.3, 1.1, 2.6, 0.9, 0.12, gon); b('box', m('#39c6ff'), 1.3, -0.3, 0, 0.12, 0.9, 2.2, gon); b('box', m('#39c6ff'), -1.3, -0.3, 0, 0.12, 0.9, 2.2, gon); gon.enabled = false;
    roll(); paintChip(); lx = v.P.x; lz = v.P.z; return true;
  }
  app.on('update', function (dt) {
    if (!ready) { ready = setup(); if (!ready) return; }
    var P = v.P, out = !P.room; tm += dt;
    if (tt > 0 && (tt -= dt) <= 0) toast.style.display = 'none';
    if ((tm % 30) < dt) { roll(); paintChip(); }
    var c = window.__vc ? window.__vc.get() : -1; if (lastC >= 0 && c - lastC === 5) hit('coins'); lastC = c;
    if (out && !lroom && !ride && Math.hypot(P.x - lx, P.z - lz) > 60) hit('travel');
    if (P.room && P.room !== lroom) { var key = P.room.n || ('r' + P.room.x); if (!seen[key]) { seen[key] = 1; hit('shop'); } }
    if (out && P.dance > 0 && Math.abs(P.x) < 4.6 && P.z > -99 && P.z < 99) hit('dance');
    if (P.x === 10 && P.z === 44.6) { setT += dt; if (setT > 6) { setT = -999; hit('set'); } } else if (setT > 0 || (setT < 0 && out && Math.abs(P.z - 44.6) > 0.01)) setT = 0;
    lx = P.x; lz = P.z; lroom = P.room;
    if (ride) {
      ride.t += dt; var a = -Math.PI / 2 + ride.t / 36 * Math.PI * 2, gx = -110 + 14.5 * Math.cos(a), gy = 17 + 14.5 * Math.sin(a);
      gon.setLocalPosition(gx, gy, -36.6); P.x = -110; P.z = -33; P.goal = null; if (meE) meE.enabled = false;
      cam.setPosition(gx - 1.2, gy + 0.9, -36.6); cam.lookAt(gx + 60, gy - 14 - 6 * Math.sin(a), -36.6 + 18 * Math.sin(ride.t * 0.25));
      if (ride.t > 36) { off(); say('What a view. Ride again any time.'); }
    }
    if (fs) { fs.t -= dt; var by = 0.2 + Math.sin(tm * 3) * 0.06; if (fs.st === 1 && fs.t <= 0) { fs.st = 2; fs.t = 1.2; say('&#10071; Bite! Reel it in!'); } else if (fs.st === 2) { by = -0.15 + Math.sin(tm * 30) * 0.1; if (fs.t <= 0) { fs = null; bob.enabled = false; say('It got away. Cast again.'); } } if (fs) { var bp = bob.getLocalPosition(); bob.setLocalPosition(bp.x, by, bp.z); if (Math.hypot(P.x - 197, P.z + 10) > 6) { fs = null; bob.enabled = false; } } }
    var lab = '', act = null, col = '#39c6ff';
    if (ride) { lab = 'Hop off'; act = off; }
    else if (out && fs) { lab = fs.st === 2 ? 'REEL!' : 'Reel in'; act = reel; if (fs.st === 2) col = '#ff4fa3'; }
    else if (out && Math.hypot(P.x - 197, P.z + 10) < 3.2) { lab = 'Cast a line'; act = cast; }
    else if (out && Math.hypot(P.x + 110, P.z + 34.5) < 4.2) { lab = 'Ride the Ferris wheel'; act = board; col = '#ffd23f'; }
    if (sheet.style.display !== 'none') { lab = ''; act = null; }
    if (lab !== btn.lab) { btn.lab = lab; btn.act = act; btn.textContent = lab; btn.style.display = lab ? 'block' : 'none'; btn.style.background = col; }
    btn.act = act;
  });
})();
