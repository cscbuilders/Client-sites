(function () {
  if (window.__vmn) return; window.__vmn = 1;
  var app = pc.app || pc.AppBase.getApplication(), chips = [], tm = 0, open = false;
  var css = document.createElement('style'); css.textContent = '.vmh{visibility:hidden!important;pointer-events:none!important}'; document.head.appendChild(css);
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:12;user-select:none;-webkit-user-select:none;touch-action:none'; document.body.appendChild(ui);
  function el(css, fn, par) { var d = document.createElement('div'); d.style.cssText = css; d.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); fn(e); }); (par || ui).appendChild(d); return d; }
  var btn = el('position:absolute;pointer-events:auto;left:8px;top:160px;background:rgba(12,15,24,.82);color:#fff;border:1px solid #ffd23f;border-radius:12px;padding:8px 12px;font-weight:800;font-size:14px', function () { open = !open; paint(); });
  var back = el('position:absolute;inset:0;pointer-events:auto;background:rgba(4,6,12,.45);display:none', function () { open = false; paint(); });
  var sheet = el('position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(84vw,330px);max-height:74vh;overflow:auto;background:#0f1320;color:#fff;border:1px solid #ffd23f;border-radius:16px;padding:14px', function (e) { var t = e.target; while (t && t !== sheet && !t.dataset.i && !t.dataset.x) t = t.parentNode; if (!t || t === sheet) return; if (t.dataset.x) { open = false; paint(); return; } var c = chips[+t.dataset.i]; if (!c) return; var was = c.innerHTML; c.dispatchEvent(new Event('pointerdown', { bubbles: true, cancelable: true })); setTimeout(function () { if (c.innerHTML === was) open = false; paint(); }, 80); }, back);
  function scan() {
    var d = document.querySelectorAll('div'), found = [];
    for (var i = 0; i < d.length; i++) { var e = d[i], s = e.style; if (e === btn || s.position !== 'absolute' || s.left !== '10px' || !s.top) continue; var t = parseInt(s.top, 10); if (t >= 150 && t < 700) found.push(e); }
    found.sort(function (a, b) { return parseInt(a.style.top, 10) - parseInt(b.style.top, 10); });
    found.forEach(function (e) { if (!e.classList.contains('vmh')) e.classList.add('vmh'); }); chips = found;
  }
  function coins() { for (var i = 0; i < chips.length; i++) { var t = chips[i].textContent || ''; if (t.indexOf('Garage') >= 0) return chips[i].innerHTML.split('Garage')[0].replace(/[^0-9a-z&#;]+$/i, ''); } return ''; }
  function paint() {
    var c = coins(); btn.innerHTML = '&#9776; Menu' + (c ? ' <span style="color:#ffd23f;font-weight:700">&middot; ' + c + '</span>' : '');
    back.style.display = open ? 'block' : 'none'; if (!open) return;
    var h = '<div style="font-size:10px;font-weight:800;letter-spacing:1px;color:#ffd23f">THE VILLE</div><div style="font-size:20px;font-weight:900;margin:3px 0 8px">Menu</div>';
    chips.forEach(function (e, i) { if (e.style.display === 'none') return; h += '<div data-i="' + i + '" style="padding:12px;border-radius:12px;background:#1c2233;margin-top:7px;font-weight:700;font-size:15px">' + e.innerHTML + '</div>'; });
    sheet.innerHTML = h + '<div data-x="1" style="margin-top:10px;padding:11px;border-radius:12px;font-weight:800;text-align:center;background:#ffd23f;color:#111">Close</div>';
  }
  app.on('update', function (dt) { tm += dt; if (tm > 1) { tm = 0; scan(); if (!open) paint(); } });
  scan(); paint();
})();
