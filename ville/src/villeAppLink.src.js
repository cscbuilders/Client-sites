(function () {
  // Open in the app: on a phone, every "Open in the CSHQ app" link (room stations, arcade games) opens the Center Stage HQ
  // phone app on that page with a cshq://open/<page> link, instead of a website tab. If the app does not open, a small bar
  // offers the website. NOT in the manifest yet: turn it on only when the app build that understands these links is out.
  if (window.__val) return; window.__val = 1;
  if (!/iPhone|iPod|iPad|Android/i.test(navigator.userAgent) && !(/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)) return;
  var bar = null, tmr = 0;
  function hide() { if (bar) bar.style.display = 'none'; }
  function show(web) {
    if (!bar) {
      bar = document.createElement('div'); bar.id = 'valBar';
      bar.style.cssText = 'position:fixed;left:50%;top:128px;transform:translateX(-50%);width:min(90vw,340px);box-sizing:border-box;z-index:30;background:#0f1320;color:#fff;border:1px solid #ffd23f;border-radius:14px;padding:12px;font-family:-apple-system,Arial,sans-serif;font-size:14px;text-align:center';
      bar.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
      document.body.appendChild(bar);
    }
    bar.innerHTML = '<div style="font-weight:800;margin-bottom:8px">The app did not open?</div><a id="valWeb" data-val="1" href="' + web + '" target="_blank" rel="noopener" style="display:block;padding:11px;border-radius:10px;font-weight:900;background:#ffd23f;color:#111;text-decoration:none">Open the website</a><div id="valX" style="margin-top:8px;padding:8px;border-radius:10px;font-weight:800;background:#27324a">Close</div>';
    bar.style.display = 'block';
    document.getElementById('valX').addEventListener('click', hide); document.getElementById('valWeb').addEventListener('click', function () { setTimeout(hide, 50); });
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) { clearTimeout(tmr); hide(); } });
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null; if (!a || a.dataset.val) return;
    var u; try { u = new URL(a.href); } catch (x) { return; }
    if (u.protocol !== 'https:' || !/^(www\.)?centerstagehq\.app$/.test(u.hostname)) return;
    e.preventDefault(); e.stopPropagation();
    var link = 'cshq://open' + u.pathname + u.search + u.hash; window.__valLast = link;
    clearTimeout(tmr); tmr = setTimeout(function () { if (!document.hidden) show(a.href); }, 1600);
    try { window.location.href = link; } catch (x) { show(a.href); }
  }, true);
})();
