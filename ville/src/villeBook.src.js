(function () {
  if (window.__vbk) return; window.__vbk = 1;
  var app = pc.app || pc.AppBase.getApplication(), v, world, G, ready = false, tm = 0, ac = null, it = [], seen = -1;
  var S = { ps: {}, pn: {}, a1: 0, a2: 0 };
  try { var j = JSON.parse(localStorage.getItem('ville16') || 'null'); if (j) for (var k in j) S[k] = j[k]; } catch (e) { }
  function save() { try { localStorage.setItem('ville16', JSON.stringify(S)); } catch (e) { } }
  function ls(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function coins(n) { if (window.__vc) window.__vc.add(n); }
  function cnt(o) { return o ? Object.keys(o).length : 0; }
  function C(h) { return new pc.Color().fromString(h); }
  function m(c, e) { var o = new pc.StandardMaterial(); o.diffuse = C(c); o.emissive = C(e || c); o.emissiveIntensity = e ? 2.4 : 0.25; o.useMetalness = true; o.gloss = 0.5; o.update(); return o; }
  function b(t, mt, x, y, z, sx, sy, sz, r, p) { var e = new pc.Entity(); e.addComponent('render', { type: t, material: mt, castShadows: false }); e.setLocalPosition(x, y, z); e.setLocalScale(sx, sy, sz); if (r) e.setLocalEulerAngles(r[0], r[1], r[2]); (p || G).addChild(e); return e; }
  function tone(f, d, g, at) { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); var o = ac.createOscillator(), a = ac.createGain(), t = ac.currentTime + (at || 0); o.type = 'triangle'; o.frequency.value = f; a.gain.setValueAtTime(g || 0.2, t); a.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(a); a.connect(ac.destination); o.start(t); o.stop(t + d); } catch (e) { } }
  var PAL = ['#ff4fa3', '#39c6ff', '#ffd23f', '#7dff8a', '#ff8a3d', '#b98cff', '#ffffff', '#5cf2e0'];
  // name, x, z (all on Broadway or Main Street)
  var PS = [['Opening Night', -3, -75], ['Sound Check', 3, -35], ['Encore', -2, 62], ['Side Stage', 3, 75], ['Load In', -95, 13], ['Green Room', -50, 7], ['Crew Only', 65, 7], ['All Access', 125, 13]];
  var PN = [['Star', 3, -65], ['Lightning Bolt', -3, -25], ['Music Note', 2, 35], ['Cowboy Boot', -90, 7], ['Moon', -15, 13], ['Rocket', 20, 7], ['Sunflower', 110, 12], ['Little Fish', 170, 7]];
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:9;user-select:none;-webkit-user-select:none;touch-action:none'; document.body.appendChild(ui);
  function el(css, html, fn) { var d = document.createElement('div'); d.style.cssText = css; d.innerHTML = html || ''; if (fn) d.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); fn(e); }); ui.appendChild(d); return d; }
  var chip = el('position:absolute;pointer-events:auto;left:10px;top:434px;background:rgba(12,15,24,.78);color:#fff;border:1px solid rgba(255,255,255,.25);border-radius:12px;padding:7px 11px;font-weight:700;font-size:13px', '', function () { if (book.style.display === 'none') { paintBook(); book.style.display = 'block'; } else book.style.display = 'none'; });
  chip.id = 'vbkChip';
  var book = el('position:absolute;pointer-events:auto;left:50%;top:50%;transform:translate(-50%,-50%);width:min(88vw,350px);max-height:78vh;overflow:auto;background:#0f1320;color:#fff;border:1px solid #5cf2e0;border-radius:16px;padding:16px;display:none', '', function (e) { if (e.target.dataset.x) book.style.display = 'none'; });
  book.id = 'vbkBook';
  var toast = el('position:absolute;left:50%;top:478px;transform:translateX(-50%);background:rgba(12,15,24,.85);color:#fff;border:1px solid #5cf2e0;border-radius:12px;padding:8px 13px;font-weight:700;font-size:13px;display:none;width:max-content;max-width:86vw;text-align:center'), tt = 0;
  toast.id = 'vbkToast';
  function say(s) { toast.innerHTML = s; toast.style.display = 'block'; tt = 3.5; }
  function sets() {
    var rec = (ls('ville6') || {}).rec, pk = (ls('ville12') || {}).pk;
    return [['Gold records', '&#128191;', 6, rec || {}, null, 'Tucked away around town.'], ['Guitar picks', '&#127928;', 12, pk || {}, null, 'Spinning on Broadway and Main Street.'], ['Backstage passes', '&#127903;', 8, S.ps, PS, 'Glowing cards floating over the roads.'], ['Pins', '&#128205;', 8, S.pn, PN, 'Small shiny buttons low on the roads.']];
  }
  function total() { var n = 0; sets().forEach(function (s) { n += Math.min(s[2], cnt(s[3])); }); return n; }
  function paintChip() { var n = total(); if (n === seen) return; seen = n; chip.innerHTML = '&#128214; Book ' + n + '/34'; chip.style.borderColor = n >= 34 ? '#7dff8a' : 'rgba(255,255,255,.25)'; }
  function paintBook() {
    var h = '<div style="font-size:10px;font-weight:800;letter-spacing:1px;color:#5cf2e0">THE VILLE</div><div style="font-size:20px;font-weight:900;margin:4px 0 2px">Collection book</div><div style="font-size:12px;opacity:.7;margin-bottom:6px">' + total() + ' of 34 found. Walk over one to pick it up.</div>';
    sets().forEach(function (s) {
      var n = Math.min(s[2], cnt(s[3])), d = '', i;
      h += '<div style="padding:8px 0;border-top:1px solid rgba(255,255,255,.12)"><div style="display:flex;justify-content:space-between;font-size:14px"><b>' + s[1] + ' ' + s[0] + '</b><b style="color:' + (n >= s[2] ? '#7dff8a' : '#fff') + '">' + n + ' of ' + s[2] + '</b></div>';
      if (s[4]) { for (i = 0; i < s[2]; i++) d += '<span style="display:inline-block;margin:4px 4px 0 0;padding:3px 7px;border-radius:9px;font-size:11px;font-weight:700;' + (s[3][i] ? 'background:' + PAL[i] + ';color:#111">' + s[4][i][0] : 'background:#232838;color:#8b90a0">? ? ?') + '</span>'; }
      else for (i = 0; i < s[2]; i++) d += '<span style="display:inline-block;width:12px;height:12px;margin:5px 4px 0 0;border-radius:50%;background:' + (i < n ? '#ffd23f' : '#232838') + '"></span>';
      h += '<div>' + d + '</div><div style="font-size:11px;opacity:.6;margin-top:4px">' + s[5] + '</div></div>';
    });
    book.innerHTML = h + '<div style="font-size:11px;opacity:.6;margin-top:4px">Each pass or pin gives 3 coins. A full set gives 60. Coins are in-game only.</div><div data-x="1" style="margin-top:10px;padding:10px;border-radius:10px;font-weight:800;text-align:center;background:#5cf2e0;color:#111">Close</div>';
  }
  function setup() {
    v = window.__v; world = app.root.findByName('VilleWorld'); if (!v || !world) return false; G = new pc.Entity(); world.addChild(G);
    PS.forEach(function (q, i) {
      var e = new pc.Entity(); e.setLocalPosition(q[1], 1.5, q[2]); G.addChild(e);
      b('box', m('#000000', PAL[i]), 0, 0, 0, 0.62, 0.9, 0.05, null, e); b('box', m('#111111'), 0, 0.12, 0, 0.44, 0.22, 0.07, null, e); b('box', m('#000000', '#ffffff'), 0, -0.2, 0, 0.4, 0.07, 0.07, null, e); b('torus', m('#f1f3f5'), 0, 0.62, 0, 0.36, 0.3, 0.36, [90, 0, 0], e);
      e.enabled = !S.ps[i]; it.push({ e: e, k: 'ps', i: i, x: q[1], z: q[2], y: 1.5 });
    });
    PN.forEach(function (q, i) {
      var e = new pc.Entity(); e.setLocalPosition(q[1], 0.55, q[2]); G.addChild(e);
      b('cylinder', m('#000000', PAL[(i + 3) % 8]), 0, 0, 0, 0.5, 0.07, 0.5, [90, 0, 0], e); b('sphere', m('#000000', '#ffffff'), 0, 0, 0, 0.2, 0.2, 0.2, null, e);
      e.enabled = !S.pn[i]; it.push({ e: e, k: 'pn', i: i, x: q[1], z: q[2], y: 0.55 });
    });
    paintChip(); return true;
  }
  app.on('update', function (dt) {
    if (!ready) { ready = setup(); if (!ready) return; }
    var P = v.P, out = !P.room; tm += dt; if (tt > 0 && (tt -= dt) <= 0) toast.style.display = 'none';
    if ((tm % 3) < dt) paintChip();
    if (out) it.forEach(function (o) {
      if (!o.e.enabled) return;
      if (Math.abs(P.x - o.x) > 40 || Math.abs(P.z - o.z) > 40) return;
      o.e.setLocalPosition(o.x, o.y + Math.sin(tm * 2 + o.i) * 0.12, o.z); o.e.setLocalEulerAngles(0, tm * 90 + o.i * 40, 0);
      if (Math.hypot(P.x - o.x, P.z - o.z) < 1.6) {
        var ps = o.k === 'ps', set = ps ? S.ps : S.pn, nm = (ps ? PS : PN)[o.i][0], n;
        o.e.enabled = false; set[o.i] = 1; n = cnt(set); coins(3); tone(659, 0.15); tone(988, 0.25, 0.2, 0.1);
        if (n >= 8 && !S[ps ? 'a1' : 'a2']) { S[ps ? 'a1' : 'a2'] = 1; coins(60); tone(1319, 0.5, 0.2, 0.25); say((ps ? '&#127903; All 8 backstage passes' : '&#128205; All 8 pins') + ' found! +60 coins (in-game only)'); }
        else say((ps ? '&#127903; ' + nm + ' pass' : '&#128205; ' + nm + ' pin') + ' &middot; ' + n + ' of 8 &middot; +3 coins (in-game only)');
        save(); seen = -1; paintChip(); if (book.style.display !== 'none') paintBook();
      }
    });
  });
})();
