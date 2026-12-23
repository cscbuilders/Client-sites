/* Wolves Den -> BRAIN workspace routing adapter (draft, private).
   Boundary: the game only builds a link and hands over {mode, song id}. It never touches audio, samples,
   presets or the workspace's own state. The workspace (built separately) reads the query and opens itself.
   Contract v1 (shared interface, agreed with the BRAIN builder before anything is turned on):
     https://www.centerstagehq.app<path>?ws=record|mix|split&from=ville&v=1[&song=<project uuid>]
   The workspace is OFF until the app sets  window.__WD_BRAIN = { enabled:true, path:'/backstage/demo-studio', modes:{record:1,mix:1,split:1} }
   and may expose the member's current project as  window.__CSHQ_SONG = { id:'<uuid>' }.  Nothing here ships a link otherwise. */
(function (root) {
  'use strict';
  var ORIGIN = 'https://www.centerstagehq.app';
  var MODES = { record: 'Full Record', mix: 'Full Mix', split: 'Split' };
  var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  var PATH_OK = /^\/backstage\/[a-z0-9\-\/]*$/;
  function cfg() { var c = root.__WD_BRAIN; return c && typeof c === 'object' ? c : null; }
  function status(mode) {
    var c = cfg();
    if (!MODES[mode]) return { ok: false, state: 'bad-mode', message: 'Unknown studio mode.' };
    if (!c || c.enabled !== true) return { ok: false, state: 'unavailable', message: 'Not connected yet. The studio workspace is still being built.' };
    if (typeof c.path !== 'string' || !PATH_OK.test(c.path)) return { ok: false, state: 'bad-config', message: 'The studio workspace address is not valid.' };
    if (!c.modes || !c.modes[mode]) return { ok: false, state: 'mode-off', message: MODES[mode] + ' is not ready yet.' };
    return { ok: true, state: 'ready', message: '' };
  }
  function handoff(mode) {
    var s = status(mode); if (!s.ok) return s;
    var c = cfg(), q = 'ws=' + mode + '&from=ville&v=1', song = root.__CSHQ_SONG;
    var withSong = !!(song && typeof song.id === 'string' && UUID.test(song.id));
    if (withSong) q += '&song=' + song.id;
    return { ok: true, state: 'ready', url: ORIGIN + c.path + '?' + q, sameSong: withSong, label: MODES[mode] };
  }
  var api = { MODES: MODES, ORIGIN: ORIGIN, status: status, handoff: handoff, all: function () { return Object.keys(MODES).map(function (m) { var h = handoff(m); h.mode = m; h.label = MODES[m]; return h; }); } };
  root.__wdBrain = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
