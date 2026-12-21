(function () {
  if (window.__vl) return; window.__vl = 1;
  var u = window.__VL || 'https://raw.githubusercontent.com/cscbuilders/client-sites/ville/ville/live/', d = document.createElement('div');
  d.style.cssText = 'position:fixed;left:10px;top:62px;color:rgba(255,255,255,.55);font:10px -apple-system,Arial,sans-serif;z-index:6;pointer-events:none'; d.textContent = 'live: ...'; document.body.appendChild(d);
  function g(f) { return fetch(u + f + '?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.text(); }); }
  g('manifest.json').then(function (t) {
    var s = JSON.parse(t).scripts || [], n = 0, i = 0;
    function nx() { if (i >= s.length) { d.textContent = 'live: ' + n + '/' + s.length; return; } g(s[i++]).then(function (c) { try { new Function(c)(); n++; } catch (e) { } nx(); }, nx); }
    nx();
  }).catch(function () { d.textContent = 'live: off'; });
})();
