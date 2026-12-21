(function () {
  // Songwriter Lounge: Rhyme Time. A word and four choices, tap the one that rhymes. Ten rounds, coins by score once a day.
  if (window.__vrh) return; window.__vrh = 1;
  var app = pc.app || pc.AppBase.getApplication(), v, world, G, o = null, tm = 0, ac = null, gm = null;
  var ROOM = 'Songwriter Lounge', BX = -7.2, BZ = -7.4, RX = -7.2, RZ = -5, PU = '#b98cff', GR = '#7dff8a', RD = '#ff6b6b', N = 10;
  var S = { d: '', paid: 0, best: 0, n: 0 };
  try { var j = JSON.parse(localStorage.getItem('ville26') || 'null'); if (j) for (var k in j) S[k] = j[k]; } catch (e) { }
  function save() { try { localStorage.setItem('ville26', JSON.stringify(S)); } catch (e) { } }
  function day() { var d = new Date(), s = d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); if (S.d !== s) { S.d = s; S.paid = 0; save(); } }
  function coins(n) { if (window.__vc) window.__vc.add(n); }
  function C(h) { return new pc.Color().fromString(h); }
  function m(c, e) { var q = new pc.StandardMaterial(); q.diffuse = C(c); q.emissive = C(e || c); q.emissiveIntensity = e ? 2.4 : 0.25; q.useMetalness = true; q.gloss = 0.6; q.update(); return q; }
  function b(t, mt, x, y, z, sx, sy, sz) { var e = new pc.Entity(); e.addComponent('render', { type: t, material: mt, castShadows: false }); e.setLocalPosition(x, y, z); e.setLocalScale(sx, sy, sz); G.addChild(e); return e; }
  function tone(f, d, g, at, ty) { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.resume) ac.resume(); var q = ac.createOscillator(), a = ac.createGain(), t = ac.currentTime + (at || 0); q.type = ty || 'triangle'; q.frequency.value = f; a.gain.setValueAtTime(g || 0.18, t); a.gain.exponentialRampToValueAtTime(0.001, t + d); q.connect(a); a.connect(ac.destination); q.start(t); q.stop(t + d); } catch (e) { } }
  // Rhyme families. Words in one family rhyme with each other and with nothing in any other family.
  var FAM = ['night light bright flight kite', 'road load toad code glowed', 'song long strong along belong', 'heart start part chart apart', 'rain train lane chain plain', 'star guitar car far jar', 'blue true shoe crew clue', 'town down crown clown brown', 'stage page cage age wage', 'band hand sand land stand', 'beat street seat heat sweet', 'moon tune soon spoon June', 'gold old cold told hold', 'fire wire choir higher tire', 'dream stream team beam gleam', 'bell tell well spell shell'].map(function (s) { return s.split(' '); });
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function mix(a) { for (var i = a.length - 1; i > 0; i--) { var r = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[r]; a[r] = t; } return a; }
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:9;user-select:none;-webkit-user-select:none;touch-action:none'; document.body.appendChild(ui);
  function el(css, html, fn) { var d = document.createElement('div'); d.style.cssText = css; d.innerHTML = html || ''; if (fn) d.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); fn(e); }); ui.appendChild(d); return d; }
  var btn = el('position:absolute;pointer-events:auto;right:10px;bottom:148px;background:' + PU + ';color:#111;border-radius:12px;padding:9px 13px;font-weight:800;font-size:16px;display:none', '&#127925; Play Rhyme Time', function () { start(); });
  btn.id = 'vrhBtn';
  var pan = el('position:absolute;pointer-events:auto;left:50%;bottom:20px;transform:translateX(-50%);width:min(94vw,380px);box-sizing:border-box;background:rgba(20,14,36,.96);color:#fff;border:1px solid ' + PU + ';border-radius:16px;padding:14px;display:none', '', function (e) {
    var t = e.target.closest ? e.target.closest('[data-a]') : e.target, a = t && t.dataset && t.dataset.a;
    if (a === 'x') close(); else if (a === 'go') start(); else if (a === 'c') choose(+t.dataset.i);
  });
  pan.id = 'vrhPan';
  var B = 'padding:10px;border-radius:10px;font-weight:800;text-align:center;';
  function close() { pan.style.display = 'none'; gm = null; }
  function head(t) { return '<div style="font-size:10px;font-weight:800;letter-spacing:1px;color:' + PU + '">SONGWRITER LOUNGE &middot; RHYME TIME</div><div style="font-size:19px;font-weight:900;margin:3px 0 8px">' + t + '</div>'; }
  function start() {
    var r = v.P.room; if (!r || r.n !== ROOM) return; day();
    var ord = mix(FAM.map(function (f, i) { return i; })); gm = { q: [], i: 0, sc: 0, ph: 'ask' };
    for (var i = 0; i < N; i++) {
      var f = mix(FAM[ord[i]].slice()), w = f[0], ok = f[1], ch = [ok], oth = mix(ord.filter(function (x) { return x !== ord[i]; })).slice(0, 3);
      oth.forEach(function (x) { ch.push(pick(FAM[x])); }); mix(ch); gm.q.push({ w: w, ch: ch, ok: ch.indexOf(ok) });
    }
    pan.style.display = 'block'; ask(); tone(523, 0.12);
  }
  function ask() {
    var Q = gm.q[gm.i], h = head('Round ' + (gm.i + 1) + ' of ' + N) + '<div style="font-size:13px;opacity:.85">Tap the word that rhymes with</div><div id="vrhW" style="font-size:34px;font-weight:900;color:#ffd23f;margin:2px 0 10px;text-align:center">' + Q.w + '</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">';
    Q.ch.forEach(function (c, i) { h += '<div data-a="c" data-i="' + i + '" style="' + B + 'background:#2c2148;font-size:20px;padding:16px 6px;border:2px solid transparent">' + c + '</div>'; });
    pan.innerHTML = h + '</div><div style="display:flex;gap:8px;margin-top:10px;align-items:center"><div id="vrhS" style="flex:1;font-size:13px;opacity:.85">Score: ' + gm.sc + '</div><div data-a="x" style="' + B + 'background:#2c2148;font-size:13px">Leave the game</div></div>';
    gm.ph = 'ask';
  }
  function choose(i) {
    if (!gm || gm.ph !== 'ask') return; var Q = gm.q[gm.i], good = i === Q.ok, cs = pan.querySelectorAll('[data-a="c"]');
    if (cs[Q.ok]) { cs[Q.ok].style.background = GR; cs[Q.ok].style.color = '#111'; }
    if (!good && cs[i]) { cs[i].style.background = RD; cs[i].style.color = '#111'; }
    if (good) { gm.sc++; tone(660, 0.15); tone(880, 0.2, 0.15, 0.1); } else tone(150, 0.25, 0.14, 0, 'sawtooth');
    var s = document.getElementById('vrhS'); if (s) s.innerHTML = good ? '<b style="color:' + GR + '">Yes! ' + Q.w + ' and ' + Q.ch[Q.ok] + ' rhyme.</b>' : '<b style="color:' + RD + '">Not quite. It was ' + Q.ch[Q.ok] + '.</b>';
    gm.ph = 'wait'; gm.t = good ? 0.8 : 1.4;
  }
  function end() {
    day(); var sc = gm.sc, pay = sc >= N ? 15 : sc, first = !S.paid && pay > 0; if (first) { S.paid = 1; coins(pay); } if (sc > S.best) S.best = sc; S.n++; save(); gm.ph = 'res';
    if (sc >= 7) { tone(523, 0.2); tone(659, 0.2, 0.16, 0.15); tone(784, 0.4, 0.16, 0.3); }
    pan.innerHTML = head(sc >= N ? 'Perfect rhymes!' : sc >= 7 ? 'Nice writing!' : sc >= 4 ? 'Good start' : 'Keep at it') + '<div id="vrhR" style="font-size:14px;line-height:1.5">You got ' + sc + ' of ' + N + '. ' + (first ? '+' + pay + ' coins' + (sc >= N ? ' (5 extra for a perfect game).' : '.') : S.paid ? 'Coins for Rhyme Time come once a day.' : 'Get at least one right to earn coins.') + ' Best score: ' + S.best + '.<br><span style="opacity:.7;font-size:12px">Coins are in-game only.</span></div><div style="display:flex;gap:8px;margin-top:10px"><div data-a="go" style="' + B + 'flex:1;background:' + PU + ';color:#111">Play again</div><div data-a="x" style="' + B + 'flex:1;background:#2c2148">Done</div></div>';
  }
  function sign() {
    var c = document.createElement('canvas'); c.width = 256; c.height = 128; var g = c.getContext('2d'); g.fillStyle = '#14201a'; g.fillRect(0, 0, 256, 128); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#fff'; g.font = '900 40px Arial'; g.fillText('RHYME TIME', 128, 40); g.fillStyle = '#ffd23f'; g.font = '700 22px Arial'; g.fillText('moon  +  tune', 128, 84); g.fillStyle = PU; g.font = '700 16px Arial'; g.fillText('find the word that rhymes', 128, 110);
    var t = new pc.Texture(app.graphicsDevice, { mipmaps: true }); t.setSource(c); var q = new pc.StandardMaterial(); q.diffuse = C('#000000'); q.emissive = C('#ffffff'); q.emissiveMap = t; q.emissiveIntensity = 1.6; q.update(); return q;
  }
  function build(r) {
    if (o) return; G = new pc.Entity(); world.addChild(G); G.setLocalPosition(r.x, 0, r.z); o = {};
    var wd = m('#6b4426');
    b('box', wd, BX - 1.5, 1.3, BZ, 0.12, 2.6, 0.12); b('box', wd, BX + 1.5, 1.3, BZ, 0.12, 2.6, 0.12); b('box', wd, BX, 1.75, BZ, 3.2, 1.7, 0.1);
    var s = b('box', sign(), BX, 1.75, BZ + 0.07, 3, 1.5, 0.02); s.render.castShadows = false;
    b('box', m('#f1f3f5'), BX, 0.86, BZ + 0.12, 3, 0.06, 0.2); b('box', m('#000000', '#ffd23f'), BX - 0.8, 0.92, BZ + 0.14, 0.3, 0.06, 0.08); b('box', m('#000000', '#ff4fa3'), BX + 0.6, 0.92, BZ + 0.14, 0.3, 0.06, 0.08);
    o.n = b('sphere', m('#000000', PU), BX, 3.1, BZ, 0.3, 0.3, 0.3);
    b('torus', m('#000000', GR), RX, 0.14, RZ, 1.6, 0.25, 1.6);
  }
  app.on('update', function (dt) {
    if (!v) { v = window.__v; world = app.root.findByName('VilleWorld'); if (!v || !world) { v = null; return; } }
    var P = v.P, r = P.room, near = false; tm += dt;
    if (r && r.n === ROOM) { build(r); near = Math.hypot(P.x - r.x - RX, P.z - r.z - RZ) < 1.7; o.n.setLocalPosition(BX, 3.1 + Math.sin(tm * 2.5) * 0.12, BZ); }
    if (gm) {
      if (!near) close();
      else if (gm.ph === 'wait' && (gm.t -= dt) <= 0) { gm.i++; if (gm.i >= N) end(); else ask(); }
    }
    var on = near && !gm; if (on !== btn.on) { btn.on = on; btn.style.display = on ? 'block' : 'none'; }
  });
})();
