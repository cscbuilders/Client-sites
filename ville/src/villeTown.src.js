(function () {
  if (window.__vtn) return; window.__vtn = 1;
  var app = pc.app || pc.AppBase.getApplication(), v, world, G, ready = false, tm = 0, ac = null, fl = [], bus = [], playing = null, pose = 0;
  var S = { d: '', star: 0, hay: 0 };
  try { var j = JSON.parse(localStorage.getItem('ville11') || 'null'); if (j) for (var k in j) S[k] = j[k]; } catch (e) { }
  function save() { try { localStorage.setItem('ville11', JSON.stringify(S)); } catch (e) { } }
  function day() { var d = new Date(), s = d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); if (S.d !== s) { S.d = s; S.star = 0; S.hay = 0; save(); } return d.getDate(); }
  function coins(n) { if (window.__vc) window.__vc.add(n); }
  function C(h) { return new pc.Color().fromString(h); }
  function m(c, e) { var o = new pc.StandardMaterial(); o.diffuse = C(c); o.emissive = C(e || c); o.emissiveIntensity = e ? 2.4 : 0.25; o.useMetalness = true; o.gloss = 0.4; o.update(); return o; }
  function b(t, mt, x, y, z, sx, sy, sz, r, p) { var e = new pc.Entity(); e.addComponent('render', { type: t, material: mt, castShadows: false }); e.setLocalPosition(x, y, z); e.setLocalScale(sx, sy, sz); if (r) e.setLocalEulerAngles(r[0], r[1], r[2]); (p || G).addChild(e); return e; }
  function tone(f, d, type, g, at) { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.resume) ac.resume(); var o = ac.createOscillator(), a = ac.createGain(), t = ac.currentTime + (at || 0); o.type = type || 'triangle'; o.frequency.value = f; a.gain.setValueAtTime(g || 0.2, t); a.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(a); a.connect(ac.destination); o.start(t); o.stop(t + d); } catch (e) { } }
  var PROMPTS = ['A song about the first truck you ever drove', 'Write the chorus as a text you never sent', 'A two-step about a town with one stoplight', 'Tell it from the porch light\'s point of view', 'A song that starts with the word "Still"', 'Three things your granddad said, one per verse', 'A love song where nobody says love', 'The last night before the tour bus leaves', 'A song about a dog who waits by the door', 'Write the hook as a neon sign', 'A lullaby for a kid who wants to be loud', 'The same street, ten years apart', 'A song about fixing something with your hands', 'Summer ending, told by the lake', 'A thank-you song to the opening act', 'Start with a sound: screen door, gravel, or rain'];
  var TUNES = [[262, 330, 392, 330, 440, 392, 330, 294, 262, 330, 392, 523, 440, 392, 330, 262], [196, 247, 294, 247, 330, 294, 247, 220, 196, 220, 247, 294, 330, 294, 247, 196], [330, 392, 440, 392, 494, 440, 392, 330, 294, 330, 392, 440, 392, 330, 294, 330]];
  var SNACKS = [['Hot chicken taco', 'Moon pie sundae', 'Sweet tea slush'], ['Rocket dog', 'Neon nachos', 'Peach fizz']];
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:9;user-select:none;-webkit-user-select:none;touch-action:none'; document.body.appendChild(ui);
  function el(css, html, fn) { var d = document.createElement('div'); d.style.cssText = css; d.innerHTML = html || ''; if (fn) d.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); fn(e); }); ui.appendChild(d); return d; }
  var btn = el('position:absolute;pointer-events:auto;right:10px;bottom:364px;background:#7dff8a;color:#111;border-radius:12px;padding:9px 13px;font-weight:800;font-size:16px;display:none', '', function () { if (btn.act) btn.act(); });
  var card = el('position:absolute;pointer-events:auto;left:50%;top:50%;transform:translate(-50%,-50%);width:min(86vw,340px);background:#0f1320;color:#fff;border:1px solid #7dff8a;border-radius:16px;padding:16px;display:none;text-align:center', '', function (e) { var a = e.target.dataset.a; if (a === 'x') card.style.display = 'none'; else if (a === 'n') fire(); else if (a === 's') { card.style.display = 'none'; say('Enjoy your ' + e.target.textContent + '. In-game snack, nothing is charged.'); } });
  var sky = el('position:absolute;inset:0;pointer-events:auto;background:linear-gradient(#05071a,#101a3a);display:none;overflow:hidden', '', function (e) { if (e.target.dataset.a === 'x') sky.style.display = 'none'; });
  var post = el('position:absolute;inset:0;display:none;border:14px solid #fff;box-shadow:inset 0 0 0 3px #ff4fa3', '<div style="position:absolute;left:0;right:0;bottom:0;background:#fff;color:#111;text-align:center;font-weight:900;font-size:17px;letter-spacing:1px;padding:8px 0 4px">GREETINGS FROM THE VILLE &middot; 3050</div><div style="position:absolute;left:0;right:0;top:8px;text-align:center;color:#fff;font-weight:800;font-size:13px;text-shadow:0 0 6px #000">Screenshot it now</div>');
  var toast = el('position:absolute;left:50%;bottom:420px;transform:translateX(-50%);background:rgba(12,15,24,.85);color:#fff;border:1px solid #7dff8a;border-radius:12px;padding:8px 13px;font-weight:700;font-size:13px;display:none;max-width:90vw;text-align:center'), tt = 0;
  function say(s) { toast.innerHTML = s; toast.style.display = 'block'; tt = 3.5; }
  var B = 'margin-top:10px;padding:10px;border-radius:10px;font-weight:800;';
  function fire() { card.innerHTML = '<div style="font-size:10px;font-weight:800;letter-spacing:1px;color:#ff8a3d">CAMPFIRE &middot; SONG PROMPT</div><div style="font-size:19px;font-weight:900;margin:10px 0;line-height:1.35">' + PROMPTS[Math.floor(Math.random() * PROMPTS.length)] + '</div><div style="font-size:12px;opacity:.7">Take it to the Songwriter Lounge when you are ready.</div><div data-a="n" style="' + B + 'background:#ff8a3d;color:#111">Another prompt</div><div data-a="x" style="' + B + 'background:#232838">Back to the fire</div>'; card.style.display = 'block'; }
  function stars() {
    day(); var h = '', first = !S.star; for (var i = 0; i < 90; i++) { var s = 1 + (i * 7) % 3; h += '<div style="position:absolute;left:' + ((i * 37) % 100) + '%;top:' + ((i * 53) % 86) + '%;width:' + s + 'px;height:' + s + 'px;border-radius:50%;background:#fff;opacity:' + (0.4 + ((i * 13) % 6) / 10) + '"></div>'; }
    sky.innerHTML = h + '<div id="vts" style="position:absolute;left:-20%;top:18%;width:90px;height:2px;background:linear-gradient(90deg,transparent,#fff);transform:rotate(18deg);transition:left 1.2s linear,top 1.2s linear"></div><div style="position:absolute;left:0;right:0;bottom:90px;text-align:center;color:#fff;font-weight:800;font-size:16px">' + (first ? 'A shooting star. Make a wish. +5 coins' : 'Quiet night over the Ville.') + '</div><div data-a="x" style="position:absolute;left:50%;bottom:30px;transform:translateX(-50%);background:#39c6ff;color:#04121c;border-radius:12px;padding:10px 18px;font-weight:800">Back to the hill</div>'; sky.style.display = 'block';
    setTimeout(function () { var e = document.getElementById('vts'); if (e) { e.style.left = '110%'; e.style.top = '48%'; } }, 900); if (first) { S.star = 1; save(); coins(5); }
  }
  function hay(i) { var d = day(); if (S.hay) { say('You already found today\'s stash. Come back tomorrow.'); return; } if (i === d % 5) { S.hay = 1; save(); coins(15); say('&#127806; Found the stash in the hay! +15 coins (in-game only)'); tone(660, 0.2); tone(880, 0.4, 'triangle', 0.2, 0.15); } else say('Just hay. Try another bale.'); }
  function listen(i) { if (playing) return; playing = { i: i, t: 4.2 }; TUNES[i].forEach(function (f, k) { tone(f, 0.3, 'triangle', 0.18, k * 0.25); if (k % 4 === 0) tone(f / 2, 0.5, 'sine', 0.14, k * 0.25); }); say('&#127928; The busker plays you a tune.'); }
  function snack(i) { var h = '<div style="font-size:10px;font-weight:800;letter-spacing:1px;color:#ffd23f">FOOD TRUCK &middot; ON THE HOUSE</div><div style="font-size:19px;font-weight:900;margin:6px 0">Pick a snack</div>'; SNACKS[i].forEach(function (s) { h += '<div data-a="s" style="' + B + 'background:#232838">' + s + '</div>'; }); card.innerHTML = h + '<div style="font-size:11px;opacity:.6;margin-top:8px">In-game snacks. Nothing is sold or charged.</div><div data-a="x" style="' + B + 'background:#ffd23f;color:#111">Close</div>'; card.style.display = 'block'; }
  var HAY = [[104, 29], [107, 27], [110, 29], [113, 27], [116, 29]], BUS = [[6.5, -31.5], [-6.5, 20], [6.5, 70]], TRK = [[104, 22], [166, -18]];
  function setup() {
    v = window.__v; world = app.root.findByName('VilleWorld'); if (!v || !world) return false; G = new pc.Entity(); world.addChild(G);
    for (var i = 0; i < 6; i++) { var a = i / 6 * 6.283; b('cylinder', m('#5a3a22'), 126 + Math.cos(a) * 0.5, 0.2, 24 + Math.sin(a) * 0.5, 0.22, 1.3, 0.22, [0, 0, 62], null).setLocalEulerAngles(62 * Math.cos(a), 0, 62 * Math.sin(a)); b('cylinder', m('#6a4a30'), 126 + Math.cos(a) * 2.6, 0.3, 24 + Math.sin(a) * 2.6, 0.7, 0.6, 0.7); }
    for (i = 0; i < 4; i++) fl.push(b('cone', m('#000000', i % 2 ? '#ffd23f' : '#ff8a3d'), 126 + (i % 2) * 0.25 - 0.12, 0.7, 24 + (i >> 1) * 0.25 - 0.12, 0.6, 1.3, 0.6));
    b('cylinder', m('#000000', '#39c6ff'), 140, 0.08, 30, 3.2, 0.03, 3.2); b('cylinder', m('#14161c'), 141.4, 0.8, 30, 0.08, 1.6, 0.08); b('cylinder', m('#c9d0d6'), 141.4, 1.7, 30, 0.3, 1.2, 0.3, [50, 0, 0]);
    HAY.forEach(function (h) { b('box', m('#d9b44a'), h[0], 0.55, h[1], 1.8, 1.1, 1.2); b('box', m('#8a6a28'), h[0], 0.55, h[1], 1.84, 0.08, 1.24); });
    BUS.forEach(function (q, i) { var e = new pc.Entity(); G.addChild(e); e.setLocalPosition(q[0], 0, q[1]); b('capsule', m(['#ff4fa3', '#39c6ff', '#ffd23f'][i]), 0, 0.85, 0, 0.55, 1.5, 0.55, null, e); b('sphere', m('#e9c9a8'), 0, 1.85, 0, 0.45, 0.45, 0.45, null, e); b('cylinder', m('#3a2a1a'), 0, 2.12, 0, 0.7, 0.06, 0.7, null, e); b('box', m('#c9a06a'), 0.1, 1, 0.32, 0.5, 0.65, 0.12, [0, 0, 25], e); b('box', m('#5a3a22'), 0.42, 1.32, 0.32, 0.1, 0.8, 0.06, [0, 0, -50], e); b('box', m('#14161c'), 0, 0.12, 0.9, 0.7, 0.24, 0.4, null, e); bus.push(e); });
    TRK.forEach(function (q, i) { var c = i ? '#ff8a3d' : '#39c6ff'; b('box', m(c), q[0], 1.5, q[1], 5, 2.4, 2.2); b('box', m('#f1f3f5'), q[0] + 3, 1.2, q[1], 1.2, 1.8, 2.1); b('box', m('#000000', '#ffd23f'), q[0], 2.95, q[1], 5, 0.4, 2.3); b('box', m('#14161c'), q[0], 1.7, q[1] + 1.12, 3, 0.9, 0.04); b('box', m('#f1f3f5'), q[0], 2.5, q[1] + 1.7, 3.4, 0.08, 1.2, [14, 0, 0]); [-1.8, 1.8].forEach(function (x) { b('cylinder', m('#14161c'), q[0] + x, 0.35, q[1] + 1.05, 0.7, 0.3, 0.7, [90, 0, 0]); }); });
    b('box', m('#f1f3f5'), 170, 2.1, -7.2, 4, 0.14, 0.14); b('box', m('#f1f3f5'), 168.05, 1.1, -7.2, 0.14, 2.2, 0.14); b('box', m('#f1f3f5'), 171.95, 1.1, -7.2, 0.14, 2.2, 0.14); b('cylinder', m('#000000', '#ff4fa3'), 170, 0.08, -6, 2.4, 0.03, 2.4);
    [[160, -4], [130, 28], [150, 17]].forEach(function (q) { b('box', m('#6a4a30'), q[0], 0.5, q[1], 2.2, 0.12, 0.6); b('box', m('#6a4a30'), q[0], 0.9, q[1] - 0.26, 2.2, 0.6, 0.08); b('box', m('#14161c'), q[0] - 0.9, 0.25, q[1], 0.1, 0.5, 0.5); b('box', m('#14161c'), q[0] + 0.9, 0.25, q[1], 0.1, 0.5, 0.5); });
    return true;
  }
  function near(a, P, r) { for (var i = 0; i < a.length; i++) if (Math.hypot(P.x - a[i][0], P.z - a[i][1]) < r) return i; return -1; }
  app.on('update', function (dt) {
    if (!ready) { ready = setup(); if (!ready) return; }
    var P = v.P, out = !P.room, i; tm += dt; if (tt > 0 && (tt -= dt) <= 0) toast.style.display = 'none';
    fl.forEach(function (f, k) { var s = 0.5 + 0.25 * Math.abs(Math.sin(tm * 9 + k * 1.7)); f.setLocalScale(s, 1 + s, s); });
    if (playing) { playing.t -= dt; bus[playing.i].setLocalPosition(BUS[playing.i][0], Math.abs(Math.sin(tm * 8)) * 0.12, BUS[playing.i][1]); if (playing.t <= 0) playing = null; }
    if (pose > 0) { pose -= dt; P.dance = Math.max(P.dance, 0.2); P.goal = null; if (pose <= 0) post.style.display = 'none'; }
    var lab = '', act = null, col = '#7dff8a';
    if (out && card.style.display === 'none' && sky.style.display === 'none' && pose <= 0) {
      if (Math.hypot(P.x - 126, P.z - 24) < 4.2) { lab = 'Sit by the fire'; act = fire; col = '#ff8a3d'; }
      else if (Math.hypot(P.x - 140, P.z - 30) < 2.6) { lab = 'Look at the stars'; act = stars; col = '#39c6ff'; }
      else if ((i = near(HAY, P, 2.2)) >= 0) { lab = 'Check the hay bale'; act = (function (n) { return function () { hay(n); }; })(i); col = '#ffd23f'; }
      else if ((i = near(BUS, P, 3.2)) >= 0) { lab = 'Listen to the busker'; act = (function (n) { return function () { listen(n); }; })(i); col = '#ff4fa3'; }
      else if ((i = near(TRK, P, 4.6)) >= 0) { lab = 'Order a snack'; act = (function (n) { return function () { snack(n); }; })(i); col = '#ffd23f'; }
      else if (Math.hypot(P.x - 170, P.z + 6) < 2) { lab = 'Strike a pose'; act = function () { pose = 5; post.style.display = 'block'; }; col = '#ff4fa3'; }
    }
    if (lab !== btn.lab) { btn.lab = lab; btn.textContent = lab; btn.style.display = lab ? 'block' : 'none'; btn.style.background = col; } btn.act = act;
  });
})();
