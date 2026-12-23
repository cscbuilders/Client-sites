/* Wolves Den <-> BRAIN Studio, live link (draft, private).
   The console, the TV and each instrument spot open the real BRAIN studio on top of the room, on the song that is stored there.
   OFF unless the page sets  window.__WD_BRAIN_LINK = { url: '/brain/index.html' }  (same site, or www.centerstagehq.app).
   "Connected" is only ever said after BRAIN itself has answered with its song ID. Nothing here stores, copies or changes a song. */
(function (root) {
  'use strict';
  var HOSTS = ['https://www.centerstagehq.app', 'https://centerstagehq.app'], WAIT = 45000;
  function target(cfg, base) {                              // where BRAIN lives, or null
    if (!cfg || typeof cfg.url !== 'string') return null; var u; try { u = new URL(cfg.url, base); } catch (e) { return null; }
    if (u.username || u.password || !/^https?:$/.test(u.protocol)) return null; var here = new URL(base).origin;
    return u.origin === here || HOSTS.indexOf(u.origin) >= 0 ? { href: u.href.split('#')[0], origin: u.origin } : null;
  }
  var api = { target: target }; if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;
  var state = 'off', info = null, box = null, frame = null, T = null, n = 0, wait = {}, done = null, note = '';
  function cfg() { return target(root.__WD_BRAIN_LINK, location.href); }
  function ask(m, ms) { return new Promise(function (ok, no) { var id = 'wd' + (++n), t = setTimeout(function () { delete wait[id]; no(new Error('BRAIN did not answer.')); }, ms || 8000); wait[id] = function (d) { clearTimeout(t); ok(d); }; m.id = id; frame.contentWindow.postMessage(m, T.origin); }); }
  addEventListener('message', function (e) {
    if (!frame || e.source !== frame.contentWindow || e.origin !== T.origin || !e.data || typeof e.data !== 'object') return; var d = e.data;
    if (d.type === 'brain:return') { info = d; hide(); return; }
    if (d.id && wait[d.id]) { var f = wait[d.id]; delete wait[d.id]; f(d); }
  });
  function hide() { if (box) { box.style.display = 'none'; frame.blur(); } if (root.pc && pc.app) pc.app.autoRender = true; var f = done; done = null; if (f) f(info); try { root.focus(); } catch (e) {} }
  function build() {
    T = cfg(); box = document.createElement('div'); box.id = 'wdBrain'; box.style.cssText = 'position:fixed;inset:0;z-index:100000;background:#0b0908'; frame = document.createElement('iframe'); frame.title = 'BRAIN Studio'; frame.allow = 'microphone; midi; autoplay; fullscreen'; frame.style.cssText = 'width:100%;height:100%;border:0;background:#0b0908'; frame.src = T.href;
    var bar = document.createElement('div'); bar.id = 'wdBrainNote'; bar.style.cssText = 'position:absolute;left:0;right:0;top:0;padding:14px;text-align:center;font:700 15px system-ui;color:#fff;background:#1b1406;display:flex;gap:12px;justify-content:center;align-items:center'; box.append(frame, bar); document.body.append(box);
  }
  function say(t, quit) { var b = document.getElementById('wdBrainNote'); if (!b) return; b.style.display = t ? 'flex' : 'none'; b.textContent = t || ''; if (quit) { var x = document.createElement('button'); x.textContent = 'Back to the room'; x.style.cssText = 'padding:9px 14px;border-radius:8px;border:0;font-weight:800;background:#c79a45;color:#1b1406'; x.onclick = hide; b.append(x); } }
  function hello() {                                        // keep asking until the studio has loaded its song, or give up honestly
    var t0 = Date.now(); return (function again() { return ask({ type: 'brain:info' }, 1500).catch(function () { if (Date.now() - t0 > WAIT) throw new Error('BRAIN did not open.'); return again(); }); })();
  }
  function open(station, mode, back) {
    if (!cfg()) return Promise.resolve({ ok: false, error: 'off' }); if (!box) build(); box.style.display = 'block'; done = back || null; if (root.pc && pc.app) pc.app.autoRender = false;
    if (state !== 'connected') { state = 'opening'; say('Opening the studio', true); }
    return hello().then(function (i) {
      if (!i.ok) throw new Error(i.detail || 'BRAIN did not open.'); var want = root.__CSHQ_SONG && root.__CSHQ_SONG.id, q = { type: 'brain:open', v: 1, room: 'wolves-den-studio', station: station, project: want || i.project, returnTo: 'message', returnLabel: 'the room' }; if (mode) q.mode = mode; return ask(q);
    }).then(function (r) {
      if (!r.ok) { note = r.detail || r.error; if (r.error !== 'project-not-found') state = 'connected'; else state = 'failed'; say(note, true); return r; }
      state = 'connected'; info = r; note = ''; root.__CSHQ_SONG = { id: r.song }; say(''); frame.focus(); return r;
    }).catch(function (e) { state = 'failed'; note = e.message; say(e.message, true); return { ok: false, error: 'no-answer', detail: e.message }; });
  }
  // a take made in the room, into the song that is already open in BRAIN
  function put(name, buf) { if (state !== 'connected') return Promise.resolve({ ok: false, error: 'not-connected', detail: 'Open the studio once first.' }); var l = buf.getChannelData(0).slice(), r = buf.numberOfChannels > 1 ? buf.getChannelData(1).slice() : l.slice(); return ask({ type: 'brain:put', project: root.__CSHQ_SONG.id, name: name, l: l, r: r, rate: buf.sampleRate, at: 0 }, 20000).then(function (d) { if (d.ok) info = d; return d; }).catch(function (e) { return { ok: false, error: 'no-answer', detail: e.message }; }); }
  root.__wdLink = { target: target, on: function () { return !!cfg(); }, state: function () { return cfg() ? (state === 'off' ? 'ready' : state) : 'off'; }, info: function () { return info; }, note: function () { return note; }, open: open, put: put, hide: hide };
})(typeof window !== 'undefined' ? window : globalThis);
