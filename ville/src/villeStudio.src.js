(function () {
  if (window.__vst) return; window.__vst = 1;
  var app = pc.app || pc.AppBase.getApplication(), v, world, G, built = {}, tm = 0, ac = null, nb = null, S = { d: '', hook: 0, take: 0, best: 0 };
  try { var j = JSON.parse(localStorage.getItem('ville9') || 'null'); if (j) for (var k in j) S[k] = j[k]; } catch (e) { }
  function save() { try { localStorage.setItem('ville9', JSON.stringify(S)); } catch (e) { } }
  function day() { var d = new Date(), s = d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); if (S.d !== s) { S.d = s; S.hook = 0; S.take = 0; save(); } }
  function coins(n) { if (window.__vc) window.__vc.add(n); }
  function C(h) { return new pc.Color().fromString(h); }
  function m(c, e, op) { var o = new pc.StandardMaterial(); o.diffuse = C(c); o.emissive = C(e || c); o.emissiveIntensity = e ? 2.4 : 0.25; o.useMetalness = true; o.gloss = 0.6; if (op) { o.opacity = op; o.blendType = pc.BLEND_NORMAL; o.depthWrite = false; } o.update(); return o; }
  function b(t, mt, x, y, z, sx, sy, sz) { var e = new pc.Entity(); e.addComponent('render', { type: t, material: mt, castShadows: false }); e.setLocalPosition(x, y, z); e.setLocalScale(sx, sy, sz); G.addChild(e); return e; }
  function audio() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.resume) ac.resume(); if (!nb) { nb = ac.createBuffer(1, 22050, 44100); var d = nb.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } } catch (e) { ac = null; } }
  function tone(f, d, type, g, f2) { if (!ac) return; try { var o = ac.createOscillator(), a = ac.createGain(), t = ac.currentTime; o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); a.gain.setValueAtTime(g || 0.3, t); a.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(a); a.connect(ac.destination); o.start(); o.stop(t + d); } catch (e) { } }
  function noise(d, g, hp) { if (!ac || !nb) return; try { var s = ac.createBufferSource(), a = ac.createGain(), f = ac.createBiquadFilter(), t = ac.currentTime; s.buffer = nb; f.type = 'highpass'; f.frequency.value = hp || 800; a.gain.setValueAtTime(g || 0.3, t); a.gain.exponentialRampToValueAtTime(0.001, t + d); s.connect(f); f.connect(a); a.connect(ac.destination); s.start(); s.stop(t + d); } catch (e) { } }
  var PADS = [['KICK', '#ff4fa3', function () { tone(150, 0.3, 'sine', 0.6, 40); }], ['SNARE', '#39c6ff', function () { noise(0.18, 0.4, 1200); tone(190, 0.1, 'triangle', 0.2); }], ['HAT', '#ffd23f', function () { noise(0.05, 0.25, 7000); }], ['CLAP', '#7dff8a', function () { noise(0.12, 0.35, 1800); setTimeout(function () { noise(0.1, 0.25, 1800); }, 25); }], ['TOM', '#ff8a3d', function () { tone(130, 0.3, 'sine', 0.45, 80); }], ['BELL', '#b98cff', function () { tone(540, 0.2, 'square', 0.1); tone(800, 0.2, 'square', 0.08); }], ['CRASH', '#8fe9ff', function () { noise(0.9, 0.25, 5000); }], ['BASS', '#ffffff', function () { tone(65, 0.5, 'sawtooth', 0.22); }]];
  var LINES = [["Neon's humming on a Tuesday night", "Dust on the dash and a half tank of gas", "Mama said the road don't love you back"], ["Six strings and a pocket full of maybe", "Two lane town in the rearview shaking", "Boots by the door that still know the way"], ["If the Ville lights call, I'm going", "Turn it up till the whole bar's singing", "I'll write it down before the feeling's gone"], ["This is where the song begins", "Play it one more time for the back row", "And I ain't coming home till it's a hit"]];
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:9;user-select:none;-webkit-user-select:none;touch-action:none'; document.body.appendChild(ui);
  function el(css, html, fn, par) { var d = document.createElement('div'); d.style.cssText = css; d.innerHTML = html || ''; if (fn) d.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); fn(e); }); (par || ui).appendChild(d); return d; }
  var btn = el('position:absolute;pointer-events:auto;right:10px;bottom:148px;background:#ff8a3d;color:#111;border-radius:12px;padding:9px 13px;font-weight:800;font-size:16px;display:none', '', function () { if (btn.act) btn.act(); });
  var pan = el('position:absolute;pointer-events:auto;left:50%;bottom:20px;transform:translateX(-50%);width:min(94vw,380px);background:rgba(11,20,48,.96);color:#fff;border:1px solid #39c6ff;border-radius:16px;padding:14px;display:none', '', function (e) { var a = e.target.dataset.a; if (a && ACT[a]) ACT[a](e.target); });
  var ACT = {}, open = '', beat = null, bi = 0, tk = null, hk = null;
  function close() { pan.style.display = 'none'; open = ''; if (beat) { clearInterval(beat); beat = null; } tk = null; hk = null; }
  ACT.x = close;
  var B = 'padding:10px;border-radius:10px;font-weight:800;text-align:center;';
  function head(t, s) { return '<div style="font-size:10px;font-weight:800;letter-spacing:1px;color:#39c6ff">' + s + '</div><div style="font-size:19px;font-weight:900;margin:3px 0 10px">' + t + '</div>'; }
  function pads() {
    audio(); open = 'pads'; var h = head('Drum pads', 'STUDIO ROW &middot; BEATS') + '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">';
    PADS.forEach(function (p, i) { h += '<div data-a="p" data-i="' + i + '" style="height:64px;border-radius:12px;background:' + p[1] + ';color:#111;font-weight:900;font-size:12px;display:flex;align-items:center;justify-content:center">' + p[0] + '</div>'; });
    pan.innerHTML = h + '</div><div style="display:flex;gap:8px;margin-top:10px"><div data-a="b" style="' + B + 'flex:1;background:#16244a">Beat: off</div><div data-a="x" style="' + B + 'flex:1;background:#39c6ff;color:#04121c">Done</div></div>'; pan.style.display = 'block';
  }
  ACT.p = function (t) { PADS[+t.dataset.i][2](); t.style.transform = 'scale(.93)'; setTimeout(function () { t.style.transform = ''; }, 70); };
  ACT.b = function (t) { if (beat) { clearInterval(beat); beat = null; t.textContent = 'Beat: off'; return; } bi = 0; beat = setInterval(function () { var s = bi++ % 8; if (s % 4 === 0) PADS[0][2](); if (s % 4 === 2) PADS[1][2](); PADS[2][2](); }, 250); t.textContent = 'Beat: on'; };
  function take() { audio(); open = 'take'; tk = { n: 0, hit: 0, x: 0, dir: 1, z: 0.3 + Math.random() * 0.4, sp: 0.9 }; paintTake(''); pan.style.display = 'block'; }
  function paintTake(msg) {
    pan.innerHTML = head('Vocal booth', 'STUDIO ROW &middot; VOCAL') + '<div style="font-size:13px;opacity:.85;margin-bottom:8px">Note ' + Math.min(5, tk.n + 1) + ' of 5. Tap SING while the dot is in the green.' + (msg ? ' <b>' + msg + '</b>' : '') + '</div><div style="position:relative;height:26px;border-radius:13px;background:#16244a;overflow:hidden"><div style="position:absolute;top:0;bottom:0;left:' + (tk.z * 100 - 9) + '%;width:18%;background:#7dff8a"></div><div id="vtm" style="position:absolute;top:3px;width:20px;height:20px;margin-left:-10px;border-radius:50%;background:#fff;left:0"></div></div><div style="display:flex;gap:8px;margin-top:10px"><div data-a="s" style="' + B + 'flex:2;background:#ff4fa3;font-size:18px">SING</div><div data-a="x" style="' + B + 'flex:1;background:#16244a">Leave</div></div>';
  }
  ACT.s = function () {
    if (!tk) return; var ok = Math.abs(tk.x - tk.z) < 0.1, f = [262, 294, 330, 392, 440][tk.n]; tone(ok ? f : f * 0.93, 0.6, 'triangle', 0.25); if (ok) tk.hit++; tk.n++;
    if (tk.n >= 5) { var h = tk.hit, c = h * 3, first = !S.take && h > 0; if (h > S.best) S.best = h; if (first) S.take = 1; save(); if (first) coins(c); tk = null; pan.innerHTML = head(h >= 5 ? 'Perfect take!' : h >= 3 ? 'Keeper take' : 'Scratch take', 'STUDIO ROW &middot; VOCAL') + '<div style="font-size:14px;line-height:1.5">' + h + ' of 5 notes on pitch.' + (first ? ' +' + c + ' coins.' : ' Coins for the booth come once a day.') + '<br><span style="opacity:.7;font-size:12px">Best take: ' + S.best + ' of 5 &middot; coins are in-game only</span></div><div style="display:flex;gap:8px;margin-top:10px"><div data-a="t" style="' + B + 'flex:1;background:#ff4fa3">Another take</div><div data-a="x" style="' + B + 'flex:1;background:#39c6ff;color:#04121c">Done</div></div>'; return; }
    tk.z = 0.2 + Math.random() * 0.6; tk.sp += 0.18; paintTake(ok ? 'On pitch!' : 'A little flat.');
  };
  ACT.t = take;
  function hook() { audio(); open = 'hook'; hk = []; paintHook(); pan.style.display = 'block'; }
  function paintHook() {
    var i = hk.length, h = head('Writers round', 'SONGWRITER LOUNGE');
    if (i < 4) { h += '<div style="font-size:13px;opacity:.85;margin-bottom:8px">Build a chorus. Pick line ' + (i + 1) + ' of 4.</div>'; hk.forEach(function (l) { h += '<div style="font-size:13px;color:#ffd23f;margin-bottom:4px">' + l + '</div>'; }); LINES[i].forEach(function (l, k) { h += '<div data-a="l" data-i="' + k + '" style="' + B + 'background:#16244a;margin-top:6px;font-weight:700;font-size:14px">' + l + '</div>'; }); h += '<div data-a="x" style="' + B + 'background:#0b1430;margin-top:8px;font-size:13px">Leave the round</div>'; }
    else { var first = !S.hook; S.hook = 1; save(); if (first) coins(10); h += '<div style="font-size:15px;line-height:1.6;color:#ffd23f;font-weight:700">' + hk.join('<br>') + '</div><div style="font-size:12px;opacity:.75;margin-top:8px">The room claps.' + (first ? ' +10 coins.' : ' Coins for the round come once a day.') + ' Coins are in-game only.</div><div style="display:flex;gap:8px;margin-top:10px"><div data-a="h" style="' + B + 'flex:1;background:#b98cff;color:#111">Write another</div><div data-a="x" style="' + B + 'flex:1;background:#39c6ff;color:#04121c">Done</div></div>'; for (var q = 0; q < 6; q++) setTimeout(function () { noise(0.08, 0.2, 1500); }, q * 90 + Math.random() * 40); }
    pan.innerHTML = h;
  }
  ACT.l = function (t) { hk.push(LINES[hk.length][+t.dataset.i]); tone([262, 330, 392, 523][hk.length - 1], 0.4, 'triangle', 0.2); paintHook(); };
  ACT.h = hook;
  function build(r) {
    if (built[r.n]) return; built[r.n] = 1; G = new pc.Entity(); world.addChild(G); G.setLocalPosition(r.x, 0, r.z);
    if (r.n === 'Studio Row') {
      var gl = m('#8fe9ff', '#39c6ff', 0.18), fr = m('#000000', '#39c6ff');
      b('box', gl, -3.8, 1.6, 7.1, 3, 3.2, 0.06); b('box', gl, -5.3, 1.6, 5.6, 0.06, 3.2, 3); b('box', gl, -2.3, 1.6, 5.6, 0.06, 3.2, 3); b('box', m('#101a36'), -3.8, 3.25, 5.6, 3.1, 0.1, 3.1); b('box', fr, -3.8, 3.32, 4.1, 3.1, 0.06, 0.08);
      b('cylinder', m('#14161c'), -3.8, 0.9, 6.3, 0.05, 1.8, 0.05); b('sphere', m('#c9d0d6'), -3.8, 1.85, 6.3, 0.24, 0.3, 0.24); b('torus', m('#000000', '#ff4fa3'), -3.8, 0.14, 5.4, 1.6, 0.25, 1.6); b('box', m('#000000', '#ff4fa3'), -3.8, 3.6, 4.1, 2.2, 0.4, 0.06);
      b('box', m('#101a36'), 2.6, 0.5, 2.4, 2.6, 1, 1.4); for (var i = 0; i < 8; i++) b('box', m('#000000', PADS[i][1]), 1.7 + (i % 4) * 0.6, 1.03, 2.1 + (i >> 2) * 0.6, 0.5, 0.05, 0.5); b('torus', m('#000000', '#ff8a3d'), 2.6, 0.14, 4, 1.6, 0.25, 1.6);
    } else { b('torus', m('#000000', '#b98cff'), 3.2, 0.14, 4.4, 1.6, 0.25, 1.6); b('box', m('#000000', '#b98cff'), 6, 3.4, 6.1, 3.4, 0.5, 0.06); for (var q = 0; q < 3; q++) { b('cylinder', m('#33294a'), 4.6 + q * 1.4, 0.95, 5.4, 0.5, 0.7, 0.5); } }
  }
  app.on('update', function (dt) {
    if (!v) { v = window.__v; world = app.root.findByName('VilleWorld'); if (!v || !world) { v = null; return; } day(); }
    var P = v.P, r = P.room, lab = '', act = null; tm += dt;
    if (r && (r.n === 'Studio Row' || r.n === 'Songwriter Lounge')) {
      build(r); var x = P.x - r.x, z = P.z - r.z;
      if (r.n === 'Studio Row') { if (Math.hypot(x + 3.8, z - 5.4) < 1.7) { lab = 'Sing a take'; act = take; } else if (Math.hypot(x - 2.6, z - 4) < 1.7) { lab = 'Play the drum pads'; act = pads; } }
      else if (Math.hypot(x - 3.2, z - 4.4) < 1.7) { lab = 'Join the writers round'; act = hook; }
    } else if (open) close();
    if (open) { lab = ''; if (!act) close(); }
    if (tk) { tk.x += tk.dir * tk.sp * dt; if (tk.x > 1) { tk.x = 1; tk.dir = -1; } if (tk.x < 0) { tk.x = 0; tk.dir = 1; } var mk = document.getElementById('vtm'); if (mk) mk.style.left = (tk.x * 100) + '%'; }
    if (lab !== btn.lab) { btn.lab = lab; btn.textContent = lab; btn.style.display = lab ? 'block' : 'none'; } btn.act = act;
  });
})();
