(function () {
  // Weekly scavenger hunt: five riddles pointing at the stage, dock, Ferris wheel, campfire and home lot.
  // Hunt chip at left top:468px (shown in the Menu), card in the middle, toast at top:372px. State in ville25.
  if (window.__vhu) return; window.__vhu = 1;
  var app = pc.app || pc.AppBase.getApplication(), v, ready = false, tm = 0, tt = 0, ac = null, hint = false, PAY = 40;
  // x, z, reach, name, riddle, hint
  var SP = [
    [10, 45, 6.5, 'The street stage', 'Boards underfoot and a crowd out in front,<br>tap with the beat if a hit&rsquo;s what you want.', 'It is on Broadway, north of Main Street.'],
    [194, -10, 7, 'The dock', 'I walk out on water but never get wet.<br>Folks drop a line here to see what they get.', 'Head for Ville Lake.'],
    [-110, -36, 8, 'The Ferris wheel', 'Round and around with the town far below,<br>the tallest pink circle the fair has to show.', 'Look around the Fairgrounds.'],
    [126, 24, 5.5, 'The campfire', 'Out by the barn where the night sky is wide,<br>I crackle and glow with a song by my side.', 'Try the Countryside.'],
    [-73, 56, 6.5, 'Your home lot', 'A shelf full of trophies, a porch light left on,<br>the one spot in town you can call your own.', 'It is west of Broadway, past Ville Pines.']
  ];
  var S = { w: -1, n: 0, p: 0, c: 0, s: -1 }; // s = last clue number the player has read
  try { var j = JSON.parse(localStorage.getItem('ville25') || 'null'); if (j) for (var q in j) S[q] = j[q]; } catch (e) { }
  function save() { try { localStorage.setItem('ville25', JSON.stringify(S)); } catch (e) { } }
  function day() { var d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5); }
  function week() { return Math.floor((day() + 3) / 7); }
  // this week's order of the five spots, the same all week
  function order(w) { var o = [0, 1, 2, 3, 4], s = w * 9301 + 49297; for (var i = 4; i > 0; i--) { s = (s * 233 + 7) % 65521; var r = s % (i + 1), x = o[i]; o[i] = o[r]; o[r] = x; } return o; }
  var O;
  function sync() { var w = week(); if (S.w !== w) { S.w = w; S.n = 0; S.p = 0; S.s = -1; hint = false; save(); } O = order(S.w); }
  function tone(f, d, w) { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); var o = ac.createOscillator(), a = ac.createGain(), t = ac.currentTime + (w || 0); o.type = 'triangle'; o.frequency.value = f; a.gain.setValueAtTime(0.2, t); a.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(a); a.connect(ac.destination); o.start(t); o.stop(t + d); } catch (e) { } }
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:9;user-select:none;-webkit-user-select:none;touch-action:none'; document.body.appendChild(ui);
  function el(css, fn) { var d = document.createElement('div'); d.style.cssText = css; d.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); fn(e); }); ui.appendChild(d); return d; }
  var chip = el('position:absolute;pointer-events:auto;left:10px;top:468px;background:rgba(12,15,24,.78);color:#fff;border:1px solid rgba(255,255,255,.25);border-radius:12px;padding:7px 11px;font-weight:700;font-size:13px', function () { if (card.style.display === 'none') { hint = false; draw(); card.style.display = 'block'; if (S.s !== S.n) { S.s = S.n; save(); } } else card.style.display = 'none'; });
  var card = el('position:absolute;pointer-events:auto;left:50%;top:50%;transform:translate(-50%,-50%);width:min(88vw,340px);box-sizing:border-box;background:rgba(15,19,32,.97);color:#fff;border:1px solid #7dff8a;border-radius:16px;padding:14px;display:none', function (e) {
    var a = e.target.dataset.a; if (a === 'x') card.style.display = 'none'; else if (a === 'h') { hint = true; draw(); }
  });
  var toast = document.createElement('div'); toast.style.cssText = 'position:absolute;left:44%;top:372px;transform:translateX(-50%);width:56vw;max-width:300px;box-sizing:border-box;background:rgba(15,19,32,.94);color:#fff;border:1px solid #7dff8a;border-radius:12px;padding:9px 13px;font-weight:700;font-size:14px;text-align:center;display:none'; ui.appendChild(toast);
  function say(h) { toast.innerHTML = h; toast.style.display = 'block'; tt = 5; }
  function label() { chip.innerHTML = '&#128269; Hunt ' + (S.n >= 5 ? '&#10003;' : S.n + '/5'); }
  var B = 'padding:10px;border-radius:10px;font-weight:800;text-align:center;';
  function draw() {
    sync(); var h = '<div style="font-size:10px;font-weight:800;letter-spacing:1px;color:#7dff8a">WEEKLY SCAVENGER HUNT</div>', i, d = '';
    for (i = 0; i < 5; i++) d += '<div style="flex:1;height:8px;border-radius:4px;background:' + (i < S.n ? '#7dff8a' : '#2a3044') + '"></div>';
    if (S.n >= 5) {
      var left = 7 - ((day() + 3) % 7);
      h += '<div style="font-size:19px;font-weight:900;margin:3px 0 8px">Hunt finished!</div><div style="display:flex;gap:5px;margin-bottom:10px">' + d + '</div><div style="font-size:14px;line-height:1.45">You found all five spots this week and won ' + PAY + ' coins (in-game only). A new hunt starts in ' + left + (left === 1 ? ' day.' : ' days.') + '</div><div style="font-size:12px;opacity:.65;margin-top:8px">Hunts finished: ' + S.c + '</div>';
    } else {
      var s = SP[O[S.n]];
      h += '<div style="font-size:19px;font-weight:900;margin:3px 0 8px">Clue ' + (S.n + 1) + ' of 5</div><div style="display:flex;gap:5px;margin-bottom:10px">' + d + '</div><div style="font-size:16px;line-height:1.5;font-style:italic;background:#1c2233;border-radius:12px;padding:12px">' + s[4] + '</div><div style="font-size:13px;margin-top:9px;min-height:18px;color:#ffd23f">' + (hint ? 'Hint: ' + s[5] : '') + '</div><div style="font-size:12px;opacity:.7;margin-top:6px">Work out where the riddle points and walk there. Find all five for ' + PAY + ' coins, once a week. Coins are in-game only.</div>';
    }
    h += '<div style="display:flex;gap:8px;margin-top:12px">' + (S.n < 5 && !hint ? '<div data-a="h" style="' + B + 'flex:1;background:#232838">Give me a hint</div>' : '') + '<div data-a="x" style="' + B + 'flex:1;background:#7dff8a;color:#111">Close</div></div>';
    card.innerHTML = h;
  }
  function found() {
    var s = SP[O[S.n]]; S.n++; hint = false;
    if (S.n >= 5) {
      var p = 0; if (!S.p) { S.p = 1; S.c++; p = PAY; if (window.__vc) window.__vc.add(p); }
      say('&#127942; ' + s[3] + '! Hunt finished.' + (p ? ' +' + p + ' coins (in-game only)' : '')); tone(523, 0.2); tone(659, 0.2, 0.15); tone(784, 0.2, 0.3); tone(1047, 0.5, 0.45);
    } else { say('&#128269; ' + s[3] + '! Clue ' + S.n + ' of 5 solved. Open Menu, then Hunt, for the next clue.'); tone(784, 0.15); tone(1047, 0.3, 0.12); }
    if (card.style.display !== 'none') { draw(); S.s = S.n; } save(); label();
  }
  sync(); label();
  app.on('update', function (dt) {
    if (!ready) { v = window.__v; ready = !!(v && app.root.findByName('VilleWorld')); if (!ready) return; }
    if (tt > 0 && (tt -= dt) <= 0) toast.style.display = 'none';
    if ((tm += dt) < 0.3) return; tm = 0;
    var P = v.P, w = S.w; sync(); if (w !== S.w) label();
    if (S.n < 5 && S.s === S.n && !P.room) { var s = SP[O[S.n]]; if (Math.hypot(P.x - s[0], P.z - s[1]) < s[2]) found(); }
  });
})();
