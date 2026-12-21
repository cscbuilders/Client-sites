(function () {
  if (window.__vfa) return; window.__vfa = 1;
  var app = pc.app || pc.AppBase.getApplication(), v, world, G, ready = false, tm = 0, ac = null, puck, pin = [], conf = [];
  var S = { d: '', paid: 0, bell: 0, ring3: 0, pop: 0, rooms: {}, nb: 0 };
  try { var j = JSON.parse(localStorage.getItem('ville10') || 'null'); if (j) for (var k in j) S[k] = j[k]; } catch (e) { }
  function save() { try { localStorage.setItem('ville10', JSON.stringify(S)); } catch (e) { } }
  function ls(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function day() { var d = new Date(), s = d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); if (S.d !== s) { S.d = s; S.paid = 0; save(); } }
  function pay(n) { day(); var p = Math.max(0, Math.min(n, 40 - S.paid)); if (p && window.__vc) { window.__vc.add(p); S.paid += p; save(); } return p; }
  function C(h) { return new pc.Color().fromString(h); }
  function m(c, e) { var o = new pc.StandardMaterial(); o.diffuse = C(c); o.emissive = C(e || c); o.emissiveIntensity = e ? 2.4 : 0.25; o.useMetalness = true; o.gloss = 0.5; o.update(); return o; }
  function b(t, mt, x, y, z, sx, sy, sz, r) { var e = new pc.Entity(); e.addComponent('render', { type: t, material: mt, castShadows: false }); e.setLocalPosition(x, y, z); e.setLocalScale(sx, sy, sz); if (r) e.setLocalEulerAngles(r[0], r[1], r[2]); G.addChild(e); return e; }
  function tone(f, d, type, g) { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); var o = ac.createOscillator(), a = ac.createGain(), t = ac.currentTime; o.type = type || 'triangle'; o.frequency.value = f; a.gain.setValueAtTime(g || 0.25, t); a.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(a); a.connect(ac.destination); o.start(); o.stop(t + d); } catch (e) { } }
  var PAL = ['#ff4fa3', '#39c6ff', '#ffd23f', '#7dff8a', '#ff8a3d', '#b98cff'];
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:9;user-select:none;-webkit-user-select:none;touch-action:none'; document.body.appendChild(ui);
  function el(css, html, fn) { var d = document.createElement('div'); d.style.cssText = css; d.innerHTML = html || ''; if (fn) d.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); fn(e); }); ui.appendChild(d); return d; }
  var chip = el('position:absolute;pointer-events:auto;left:10px;top:298px;background:rgba(12,15,24,.78);color:#fff;border:1px solid rgba(255,255,255,.25);border-radius:12px;padding:7px 11px;font-weight:700;font-size:13px', '', function () { if (sheet.style.display === 'none') { paintSheet(); sheet.style.display = 'block'; } else sheet.style.display = 'none'; });
  var sheet = el('position:absolute;pointer-events:auto;left:50%;top:50%;transform:translate(-50%,-50%);width:min(88vw,350px);max-height:76vh;overflow:auto;background:#0f1320;color:#fff;border:1px solid #ff8a3d;border-radius:16px;padding:16px;display:none', '', function (e) { if (e.target.dataset.x) sheet.style.display = 'none'; });
  var btn = el('position:absolute;pointer-events:auto;right:10px;bottom:364px;background:#ff8a3d;color:#111;border-radius:12px;padding:9px 13px;font-weight:800;font-size:16px;display:none', '', function () { if (btn.act) btn.act(); });
  var pan = el('position:absolute;pointer-events:auto;left:50%;bottom:20px;transform:translateX(-50%);width:min(94vw,380px);background:rgba(15,19,32,.96);color:#fff;border:1px solid #ff8a3d;border-radius:16px;padding:14px;display:none', '', function (e) { var a = e.target.dataset.a; if (a === 'x') close(); else if (a === 'go') go(); });
  var toast = el('position:absolute;left:50%;top:336px;transform:translateX(-50%);background:rgba(12,15,24,.85);color:#fff;border:1px solid #ff8a3d;border-radius:12px;padding:8px 13px;font-weight:700;font-size:14px;display:none;white-space:nowrap'), tt = 0;
  function say(s) { toast.innerHTML = s; toast.style.display = 'block'; tt = 3; }
  function badges() {
    var q = ls('ville8') || {}, g = ls('ville5') || {}, f = ls('ville6') || {}, s9 = ls('ville9') || {}, s7 = 0; try { s7 = +(localStorage.getItem('ville7') || 0); } catch (e) { }
    return [['First Set', 'Play a set on the street stage', s7 > 0], ['First Catch', 'Catch a fish at Ville Lake', q.fish && Object.keys(q.fish).length > 0], ['Sky High', 'Ride the Ferris wheel all the way around', q.rides > 0], ['Ride Owner', 'Unlock a ride in the Garage', g.own && Object.keys(g.own).length > 0], ['Gold Digger', 'Find a hidden gold record', f.rec && Object.keys(f.rec).length > 0], ['Booth Singer', 'Sing a take in the Studio Row booth', s9.best > 0], ['Bell Ringer', 'Ring the bell on the high striker', S.bell], ['Ringer', 'Land all 3 rings at the ring toss', S.ring3], ['Pinata Popper', 'Pop 3 coin pinatas', S.pop >= 3], ['Venue Hopper', 'Walk into 5 different venues', Object.keys(S.rooms).length >= 5]];
  }
  function paintChip(tell) { var n = 0; badges().forEach(function (x) { if (x[2]) n++; }); chip.innerHTML = '&#127941; Badges ' + n + '/10'; if (tell && n > S.nb) say('&#127941; New badge earned'); if (n !== S.nb) { S.nb = n; save(); } }
  function paintSheet() { var h = '<div style="font-size:10px;font-weight:800;letter-spacing:1px;color:#ff8a3d">THE VILLE</div><div style="font-size:20px;font-weight:900;margin:4px 0 8px">Badges</div>'; badges().forEach(function (x) { h += '<div style="display:flex;gap:8px;align-items:center;padding:7px 0;border-top:1px solid rgba(255,255,255,.12);font-size:13px;opacity:' + (x[2] ? 1 : 0.55) + '"><span style="font-size:18px">' + (x[2] ? '&#127941;' : '&#11036;') + '</span><span><b>' + x[0] + '</b><br>' + x[1] + '</span></div>'; }); sheet.innerHTML = h + '<div data-x="1" style="margin-top:12px;padding:10px;border-radius:10px;font-weight:800;text-align:center;background:#ff8a3d;color:#111">Close</div>'; }
  var gm = null, B = 'padding:10px;border-radius:10px;font-weight:800;text-align:center;';
  function close() { pan.style.display = 'none'; gm = null; }
  function paint(msg) {
    var z = '', hd = gm.k === 's' ? 'High striker' : 'Ring toss', tip = gm.k === 's' ? 'Tap SWING when the dot is dead center.' : 'Ring ' + Math.min(3, gm.n + 1) + ' of 3. Tap TOSS when the dot is over a peg.';
    (gm.k === 's' ? [0.5] : [0.2, 0.5, 0.8]).forEach(function (c) { z += '<div style="position:absolute;top:0;bottom:0;left:' + (c * 100 - 5) + '%;width:10%;background:#7dff8a"></div>'; });
    pan.innerHTML = '<div style="font-size:10px;font-weight:800;letter-spacing:1px;color:#ff8a3d">FAIRGROUNDS</div><div style="font-size:19px;font-weight:900;margin:3px 0 6px">' + hd + '</div><div style="font-size:13px;opacity:.85;margin-bottom:8px">' + tip + (msg ? ' <b>' + msg + '</b>' : '') + '</div><div style="position:relative;height:26px;border-radius:13px;background:#232838;overflow:hidden">' + z + '<div id="vfm" style="position:absolute;top:3px;width:20px;height:20px;margin-left:-10px;border-radius:50%;background:#fff;left:0"></div></div><div style="display:flex;gap:8px;margin-top:10px"><div data-a="go" style="' + B + 'flex:2;background:#ff8a3d;color:#111;font-size:18px">' + (gm.k === 's' ? 'SWING' : 'TOSS') + '</div><div data-a="x" style="' + B + 'flex:1;background:#232838">Leave</div></div><div style="font-size:11px;opacity:.6;margin-top:6px">Fair games pay up to 40 coins a day. Coins are in-game only.</div>';
  }
  function start(k) { gm = { k: k, x: 0, dir: 1, sp: k === 's' ? 2.3 : 1.5, n: 0, hit: 0 }; paint(''); pan.style.display = 'block'; }
  function go() {
    if (!gm) return;
    if (gm.k === 's') { var pw = Math.max(0, 1 - Math.abs(gm.x - 0.5) * 2.2); puck.t = 0; puck.to = 0.6 + pw * 7; tone(120, 0.2, 'square', 0.2); if (pw > 0.88) { S.bell = 1; save(); var p = pay(10); setTimeout(function () { tone(1320, 0.9, 'sine', 0.3); }, 450); paint('DING! You rang the bell.' + (p ? ' +' + p + ' coins' : '')); paintChip(1); } else paint(pw > 0.6 ? 'So close.' : 'Swing again.'); return; }
    var ok = [0.2, 0.5, 0.8].some(function (c) { return Math.abs(gm.x - c) < 0.06; }); if (ok) { gm.hit++; tone(660, 0.25); } else tone(140, 0.15, 'square', 0.12); gm.n++;
    if (gm.n >= 3) { var h = gm.hit, q = pay(h * 4); if (h === 3) { S.ring3 = 1; save(); paintChip(1); } gm.n = 0; gm.hit = 0; paint(h + ' of 3 landed.' + (q ? ' +' + q + ' coins.' : '') + ' Go again.'); } else paint(ok ? 'On the peg!' : 'Missed.');
  }
  function setup() {
    v = window.__v; world = app.root.findByName('VilleWorld'); if (!v || !world) return false; G = new pc.Entity(); world.addChild(G);
    b('box', m('#c0392b'), -118, 0.3, -30, 1.6, 0.6, 1.6); b('box', m('#f1f3f5'), -118, 4.3, -30, 0.5, 8, 0.2); for (var i = 0; i < 7; i++) b('box', m('#000000', PAL[i % 6]), -118, 1.2 + i, -29.88, 0.5, 0.1, 0.03); b('sphere', m('#d9b44a', '#ffd23f'), -118, 8.6, -30, 0.9, 0.9, 0.9); puck = b('box', m('#000000', '#ff4fa3'), -118, 0.7, -29.82, 0.42, 0.25, 0.1); puck.t = 9; puck.to = 0.7; b('torus', m('#000000', '#ff8a3d'), -118, 0.14, -27, 1.6, 0.25, 1.6);
    b('box', m('#2c2c34'), -120, 0.5, -44, 5, 1, 1.6); [-1.5, 0, 1.5].forEach(function (x, i) { b('cylinder', m('#f1f3f5'), -120 + x, 1.5, -44, 0.16, 1, 0.16); b('torus', m('#000000', PAL[i]), -120 + x, 1.06, -44, 0.7, 0.4, 0.7); }); b('box', m('#c0392b'), -120, 3.4, -44.6, 5.4, 0.5, 0.2); [-2.6, 2.6].forEach(function (x) { b('cylinder', m('#f1f3f5'), -120 + x, 1.7, -44.6, 0.14, 3.4, 0.14); }); b('torus', m('#000000', '#ff8a3d'), -120, 0.14, -41, 1.6, 0.25, 1.6);
    [[-116, -52], [-112, -56], [-104, -46]].forEach(function (q, i) { b('cylinder', m('#8a6a48'), q[0], 2.6, q[1], 0.12, 5.2, 0.12); var e = b('sphere', m(PAL[i], PAL[i]), q[0] + 0.9, 3.6, q[1], 1.1, 1.1, 1.1); b('box', m('#8a6a48'), q[0] + 0.45, 5.1, q[1], 1, 0.1, 0.1); pin.push({ e: e, x: q[0] + 0.9, z: q[1], t: 0 }); });
    for (i = 0; i < 18; i++) conf.push({ e: b('box', m('#000000', PAL[i % 6]), 0, -20, 0, 0.2, 0.03, 0.3), t: 9, vx: 0, vz: 0 });
    paintChip(); return true;
  }
  app.on('update', function (dt) {
    if (!ready) { ready = setup(); if (!ready) return; }
    var P = v.P, out = !P.room; tm += dt; if (tt > 0 && (tt -= dt) <= 0) toast.style.display = 'none';
    if ((tm % 5) < dt) paintChip(1);
    if (P.room) { var key = P.room.n || ('r' + P.room.x); if (!S.rooms[key]) { S.rooms[key] = 1; save(); } }
    if (puck.t < 3) { puck.t += dt; var py = puck.t < 0.5 ? 0.7 + (puck.to - 0.7) * Math.sin(puck.t * Math.PI) : puck.t < 1 ? 0.7 + (puck.to - 0.7) * Math.sin(puck.t * Math.PI) : 0.7; puck.setLocalPosition(-118, Math.max(0.7, py), -29.82); }
    pin.forEach(function (p, i) { if (p.t > 0) { p.t -= dt; if (p.t <= 0) p.e.enabled = true; return; } p.e.setLocalPosition(p.x, 3.6 + Math.sin(tm * 2 + i) * 0.15, p.z); if (out && Math.hypot(P.x - p.x, P.z - p.z) < 1.7) { p.t = 120; p.e.enabled = false; S.pop++; save(); var c = pay(8); say('&#127881; Pinata popped!' + (c ? ' +' + c + ' coins' : '')); tone(520, 0.2); tone(780, 0.3); conf.forEach(function (f) { f.t = 0; f.e.setLocalPosition(p.x, 3.4, p.z); f.vx = (Math.random() - 0.5) * 6; f.vz = (Math.random() - 0.5) * 6; }); paintChip(1); } });
    conf.forEach(function (f) { if (f.t > 2.5) return; f.t += dt; var q = f.e.getLocalPosition(); f.e.setLocalPosition(q.x + f.vx * dt, Math.max(0.1, q.y - 2.4 * dt), q.z + f.vz * dt); f.e.setLocalEulerAngles(tm * 300, tm * 200, 0); if (f.t > 2.5) f.e.setLocalPosition(0, -20, 0); });
    if (gm) { gm.x += gm.dir * gm.sp * dt; if (gm.x > 1) { gm.x = 1; gm.dir = -1; } if (gm.x < 0) { gm.x = 0; gm.dir = 1; } var mk = document.getElementById('vfm'); if (mk) mk.style.left = (gm.x * 100) + '%'; }
    var lab = '', act = null, ns = out && Math.hypot(P.x + 118, P.z + 27) < 2.4, nr = out && Math.hypot(P.x + 120, P.z + 41) < 2.4;
    if (gm) { if (!(gm.k === 's' ? ns : nr)) close(); } else if (ns) { lab = 'Swing the hammer'; act = function () { start('s'); }; } else if (nr) { lab = 'Play ring toss'; act = function () { start('r'); }; }
    if (lab !== btn.lab) { btn.lab = lab; btn.textContent = lab; btn.style.display = lab ? 'block' : 'none'; } btn.act = act;
  });
})();
