(function () {
  // Ville Times: a made-up daily front page whose headlines come from the player's own saved game stats. Adds nothing to the 3D town.
  if (window.__vtm) return; window.__vtm = 1;
  function J(k) { try { return JSON.parse(localStorage.getItem(k) || 'null') || {}; } catch (e) { return {}; } }
  function N(k) { try { return +(localStorage.getItem(k) || 0) || 0; } catch (e) { return 0; } }
  function cnt(o) { var n = 0; for (var k in (o || {})) if (o[k]) n++; return n; }
  function sum(o) { var n = 0; for (var k in (o || {})) n += +o[k] || 0; return n; }
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:9;user-select:none;-webkit-user-select:none;touch-action:none'; document.body.appendChild(ui);
  function el(css, html, fn) { var d = document.createElement('div'); d.style.cssText = css; d.innerHTML = html || ''; d.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); fn(e); }); ui.appendChild(d); return d; }
  var card = el('position:absolute;pointer-events:auto;left:50%;top:204px;transform:translateX(-50%);width:min(90vw,360px);max-height:calc(100vh - 224px);overflow:auto;background:#f3ecd9;color:#1b1712;border:2px solid #1b1712;border-radius:6px;padding:14px 14px 12px;display:none;font-family:Georgia,"Times New Roman",serif;box-shadow:0 10px 40px rgba(0,0,0,.5)', '', function (e) { if (e.target.dataset.x) card.style.display = 'none'; });
  var chip = el('position:absolute;pointer-events:auto;left:10px;top:502px;background:rgba(12,15,24,.78);color:#fff;border:1px solid rgba(255,255,255,.25);border-radius:12px;padding:7px 11px;font-weight:700;font-size:13px', '&#128240; Ville Times', function () { if (card.style.display === 'none') { draw(); card.style.display = 'block'; } else card.style.display = 'none'; });
  window.__vtmS = function () { return { open: card.style.display !== 'none', heads: card.querySelectorAll('[data-h]').length, lead: (card.querySelector('[data-h="0"]') || {}).textContent || '' }; };
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var SKY = ['Clear skies over Broadway', 'Neon glow expected after dark', 'Light breeze off Ville Lake', 'Perfect porch weather', 'Stars out over the Countryside', 'Warm night at the Fairgrounds', 'Good day for a hover bike ride'];
  function stories() {
    var best = N('ville7'), q = J('ville8'), fish = sum(q.fish), kinds = cnt(q.fish), nb = +J('ville10').nb || 0, picks = cnt(J('ville12').pk), coins = window.__vc ? window.__vc.get() : 0, L = [];
    L.push(best ? ['LOCAL STAR HITS ' + best + '% OF THE BEAT ON BROADWAY', 'The street stage crowd asked for one more song. Witnesses say the star obliged.'] : ['STREET STAGE STILL WAITING FOR ITS NEXT STAR', 'Sources close to the microphone confirm it is switched on and ready.']);
    L.push(fish ? ['DOCK REPORT: ' + fish + ' CAUGHT AND COUNTING', kinds + ' of 7 kinds are now in the fish journal. The rest are said to be nervous.'] : ['FISH OF VILLE LAKE REPORT FEELING SAFE', 'Nobody has cast a line from the dock yet. The fish are enjoying it while it lasts.']);
    L.push(nb ? ['BADGE COUNT CLIMBS TO ' + nb + ' OF 10', nb >= 10 ? 'The sash is full. The town tailor is out of ideas.' : 'Experts agree there is still room on the sash.'] : ['BADGE SASH SPOTTED COMPLETELY EMPTY', 'The Fairgrounds is a good place to start, the sash told our reporter.']);
    L.push(picks ? [picks + ' OF 12 LOST GUITAR PICKS RECOVERED', picks >= 12 ? 'Every pick is home. Guitar players all over town can relax.' : 'The search goes on along the roads of The Ville.'] : ['TWELVE GUITAR PICKS STILL MISSING', 'They were last seen lying on roads around town. Keep your eyes down.']);
    L.push(['TOWN BANK COUNTS ' + coins + ' IN-GAME COINS', 'The bank reminds readers that coins only spend inside The Ville.']);
    return L;
  }
  function draw() {
    var d = new Date(), doy = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5), L = stories(), lead = doy % 4, i, n = 0;
    var lan = +J('ville34').n || 0, sk = +J('ville22').best || 0, stk = (J('ville33').own || []).length, shoe = +J('ville35').best || 0, br = [];
    if (lan) br.push(lan + (lan === 1 ? ' lantern is' : ' lanterns are') + ' glowing on the lake'); if (sk) br.push('the stone skipping record stands at ' + sk); if (stk) br.push(stk + ' of 12 stickers are in the book'); if (shoe) br.push('best horseshoe round: ' + shoe + ' points');
    var h = '<div style="text-align:center;border-bottom:3px double #1b1712;padding-bottom:6px"><div style="font-size:30px;font-weight:900;letter-spacing:1px;line-height:1">THE VILLE TIMES</div><div style="font-size:11px;margin-top:5px;font-family:-apple-system,Arial,sans-serif">' + DAY[d.getDay()] + ', ' + MON[d.getMonth()] + ' ' + d.getDate() + ' &middot; ' + SKY[doy % SKY.length] + '</div></div>';
    h += '<div data-h="0" style="font-size:23px;font-weight:900;line-height:1.08;margin:10px 0 5px">' + L[lead][0] + '</div><div style="font-size:14px;line-height:1.35;margin-bottom:8px">' + L[lead][1] + '</div>';
    for (i = 0; i < L.length; i++) if (i !== lead) { n++; h += '<div style="border-top:1px solid #1b1712;padding:7px 0"><div data-h="' + n + '" style="font-size:15px;font-weight:900;line-height:1.15">' + L[i][0] + '</div><div style="font-size:12.5px;line-height:1.3;margin-top:2px">' + L[i][1] + '</div></div>'; }
    if (br.length) h += '<div style="border-top:1px solid #1b1712;padding-top:7px;font-size:12.5px;line-height:1.35"><b>IN BRIEF:</b> ' + br.join('; ') + '.</div>';
    h += '<div style="font-size:10.5px;margin-top:9px;opacity:.75;font-family:-apple-system,Arial,sans-serif">A made-up paper about your own game. Nothing here is real news.</div><div data-x="1" style="margin-top:10px;padding:9px;border-radius:8px;background:#1b1712;color:#f3ecd9;text-align:center;font-weight:800;font-family:-apple-system,Arial,sans-serif">Close</div>';
    card.innerHTML = h;
  }
})();
