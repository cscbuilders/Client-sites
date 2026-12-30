/* Wolves Den stations: walk-up instrument / booth / control-room cards (draft, private).
   What is REAL here: original synthesized demo sounds (Web Audio, made in code, no samples), touch + Web MIDI input,
   a real microphone meter / arm / record only after the player taps "Turn on mic", local takes kept on this device.
   What is NOT here: any link to the BRAIN workspace audio engine. "Send to song track" and the console/TV handoff
   stay "Not connected yet" until brainBridge.js reports a ready route. Nothing is uploaded or saved.
   Audio design: every instrument has a DRY path (what a recording would take) and a separate SCENE path
   (distance, doorway muffling, pan, optional HRTF). Scene effects are never on the dry path. */
(function (root) {
  'use strict';
  var STATIONS = {
    'WD-CTRL-CONSOLE': { name: 'Console', room: 'Control room', mode: 'Full Mix', kind: 'route' },
    'WD-CTRL-TV': { name: 'TV screen', room: 'Control room', mode: 'Split', kind: 'route' },
    'WD-LIVE-DRUMS': { name: 'Drum kit', room: 'Live room', mode: 'Full Record', kind: 'drums', pos: [4, -7.5] },
    'WD-LIVE-PIANO': { name: 'Grand piano', room: 'Live room', mode: 'Full Record', kind: 'piano', pos: [15.5, -8] },
    'WD-LIVE-GUITARS': { name: 'Guitar rack', room: 'Live room', mode: 'Full Record', kind: 'guitar', pos: [20.8, -2.6] },
    'WD-BOOTH-MIC': { name: 'Vocal mic', room: 'Vocal booth', mode: 'Full Record', kind: 'booth', pos: [16.2, 9.2] }
  };
  // ---------- pure helpers (unit tested in node) ----------
  var GAPS = [-14, -2.7, 5.2, 17], HALF = 1.9, WALL_Z = 3;
  function occluded(s, l) {            // s, l = [x, z] in wing-local coordinates; the z=3 wall has four doorways
    if ((s[1] < WALL_Z) === (l[1] < WALL_Z)) return false;
    var t = (WALL_Z - s[1]) / (l[1] - s[1]), x = s[0] + (l[0] - s[0]) * t;
    for (var i = 0; i < GAPS.length; i++) if (Math.abs(x - GAPS[i]) <= HALF) return false;
    return true;
  }
  // 0 = clear line through a doorway, 1 = fully behind the wall; a 1.2 m soft edge beside each doorway edge
  function occlusion(s, l) {
    if ((s[1] < WALL_Z) === (l[1] < WALL_Z)) return 0;
    var t = (WALL_Z - s[1]) / (l[1] - s[1]), x = s[0] + (l[0] - s[0]) * t, best = 99;
    for (var i = 0; i < GAPS.length; i++) best = Math.min(best, Math.abs(x - GAPS[i]) - HALF);   // <0 inside the doorway
    return Math.max(0, Math.min(1, best / 1.2 + 0.0)) ;
  }
  function sceneGain(s, l) { var d = Math.hypot(s[0] - l[0], s[1] - l[1]), g = 1.5 / (1.5 + 0.9 * Math.max(0, d - 1.5)); return g * (1 - 0.7 * occlusion(s, l)); }
  function velocityFromHit(ox, oy, w, h) { var dx = (ox / w - 0.5) * 2, dy = (oy / h - 0.5) * 2, r = Math.min(1, Math.hypot(dx, dy)); return Math.max(0.15, Math.min(1, 1.05 - 0.9 * r)); }
  var GM = { 35: 'kick', 36: 'kick', 37: 'snare', 38: 'snare', 40: 'snare', 41: 'floor', 43: 'floor', 45: 'tom2', 47: 'tom2', 48: 'tom1', 50: 'tom1', 42: 'hatC', 44: 'hatP', 46: 'hatO', 49: 'crash', 57: 'crash', 51: 'ride', 53: 'ride', 59: 'ride' };
  function gmVoice(note) { return GM[note] || null; }
  var api = { STATIONS: STATIONS, occluded: occluded, occlusion: occlusion, sceneGain: sceneGain, velocityFromHit: velocityFromHit, gmVoice: gmVoice };
  root.__wdStationsPure = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;

  // ---------- browser part ----------
  var X = null, card = null, A = null, cur = null, hrtf = false, openHat = null, mic = null, meterT = 0, takes = [], midiNote = '', lastStep = null, midiAccess = null;
  var tapPeak = 0, scenePeak = 0;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function makeAudio(c) {
    var a = { c: c, st: {} };
    a.master = c.createGain(); a.master.gain.value = 0.9; a.sceneAn = c.createAnalyser(); a.sceneAn.fftSize = 1024; a.master.connect(a.sceneAn); a.sceneAn.connect(c.destination);
    a.tapAn = c.createAnalyser(); a.tapAn.fftSize = 1024;      // measures the DRY path only
    a.noise = c.createBuffer(1, c.sampleRate, c.sampleRate); var d = a.noise.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return a;
  }
  function audio() {
    if (A) { if (!A.offline && A.c.state === 'suspended') A.c.resume(); return A; }
    var AC = root.AudioContext || root.webkitAudioContext; if (!AC) return null;
    A = makeAudio(new AC()); return A;
  }
  function station(id) {
    var a = audio(); if (!a) return null; if (a.st[id]) return a.st[id];
    var c = a.c, s = { id: id, pos: STATIONS[id].pos };
    s.dry = c.createGain(); s.gain = c.createGain(); s.lp = c.createBiquadFilter(); s.lp.type = 'lowpass'; s.lp.frequency.value = 20000;
    s.pan = c.createPanner(); s.pan.panningModel = hrtf ? 'HRTF' : 'equalpower'; s.pan.distanceModel = 'inverse'; s.pan.refDistance = 1.5; s.pan.rolloffFactor = 0.9;
    s.dry.connect(a.tapAn);                                       // dry tap (recording would read here)
    if (a.tapMode) { s.dry.connect(c.destination); a.st[id] = s; return s; }   // test only: render the dry path alone
    s.dry.connect(s.gain); s.gain.connect(s.lp); s.lp.connect(s.pan); s.pan.connect(a.master);   // scene path
    a.st[id] = s; spatial(); return s;
  }
  function spatial() {
    if (!A || !lastStep) return; var c = A.c, l = c.listener, p = lastStep.l, yaw = lastStep.yaw;
    var fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    if (l.positionX) { l.positionX.value = p[0]; l.positionY.value = 1.6; l.positionZ.value = p[1]; l.forwardX.value = fx; l.forwardY.value = 0; l.forwardZ.value = fz; l.upX.value = 0; l.upY.value = 1; l.upZ.value = 0; }
    Object.keys(A.st).forEach(function (k) {
      var s = A.st[k], q = s.pos, oc = occlusion(q, p);
      s.pan.positionX.value = q[0]; s.pan.positionY.value = 1.0; s.pan.positionZ.value = q[1];
      s.gain.gain.value = 1 - 0.7 * oc; s.lp.frequency.value = 20000 * Math.pow(1400 / 20000, oc);
      s.pan.panningModel = hrtf ? 'HRTF' : 'equalpower';
    });
  }
  // ---------- original demo voices (synthesized, no samples) ----------
  function env(g, t, a, peak, dec) { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); }
  function noiseSrc(t, dur) { var n = A.c.createBufferSource(); n.buffer = A.noise; n.loop = true; n.start(t); n.stop(t + dur); return n; }
  function hit(st, voice, vel) {
    var a = audio(); if (!a) return; var c = a.c, t = c.currentTime + 0.005, out = st.dry, g = c.createGain(), v = Math.max(0.05, Math.min(1, vel)), amp = (0.15 + 0.85 * Math.pow(v, 1.4)) * 0.8;
    g.connect(out);
    function tone(f0, f1, dec, type) { var o = c.createOscillator(); o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dec * 0.5); o.connect(g); o.start(t); o.stop(t + dec + 0.1); }
    function nz(ft, f, q, dec) { var n = noiseSrc(t, dec + 0.1), b = c.createBiquadFilter(); b.type = ft; b.frequency.value = f; b.Q.value = q || 0.7; n.connect(b); b.connect(g); return n; }
    if (voice === 'kick') { env(g, t, 0.002, amp, 0.32); tone(135, 44, 0.32); nz('lowpass', 900, 0.7, 0.03); }
    else if (voice === 'snare') { env(g, t, 0.001, amp * 0.9, 0.22); tone(210, 150, 0.12, 'triangle'); nz('highpass', 1800, 0.7, 0.2); }
    else if (voice === 'tom1' || voice === 'tom2' || voice === 'floor') { var f = { tom1: 220, tom2: 165, floor: 105 }[voice]; env(g, t, 0.002, amp, 0.4); tone(f * 1.5, f, 0.4); }
    else if (voice === 'hatC' || voice === 'hatP') { if (openHat) { try { openHat.g.gain.cancelScheduledValues(t); openHat.g.gain.setTargetAtTime(0.0001, t, 0.01); } catch (e) {} openHat = null; } env(g, t, 0.001, amp * (voice === 'hatP' ? 0.5 : 0.7), voice === 'hatP' ? 0.035 : 0.06); nz('highpass', 7500, 1, 0.1); }
    else if (voice === 'hatO') { if (openHat) { try { openHat.g.gain.setTargetAtTime(0.0001, t, 0.01); } catch (e) {} } env(g, t, 0.001, amp * 0.65, 0.5); nz('highpass', 7000, 1, 0.55); openHat = { g: g }; }
    else if (voice === 'crash') { env(g, t, 0.002, amp * 0.75, 1.5); nz('highpass', 4200, 0.8, 1.6); }
    else if (voice === 'ride') { env(g, t, 0.002, amp * 0.6, 1.0); nz('bandpass', 6500, 1.5, 1.1); tone(820, 800, 0.8, 'square'); }
    spatial();
  }
  var NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  function key(st, midi, vel) {
    if (snd.synth) return synth(st, midi, vel);
    var a = audio(); if (!a) return; var c = a.c, t = c.currentTime + 0.005, g = c.createGain(), f = 440 * Math.pow(2, (midi - 69) / 12), v = Math.max(0.1, vel);
    g.connect(st.dry); env(g, t, 0.008, 0.3 * v, 1.2);
    [1, 2, 3].forEach(function (h, i) { var o = c.createOscillator(); o.type = i ? 'sine' : 'triangle'; o.frequency.value = f * h; var hg = c.createGain(); hg.gain.value = [1, 0.35, 0.12][i]; o.connect(hg); hg.connect(g); o.start(t); o.stop(t + 1.4); });
    spatial();
  }
  // ---------- card scaffolding ----------
  var CSS_B = 'display:block;margin-top:8px;padding:12px 14px;border-radius:10px;text-decoration:none;font-weight:900;text-align:left;';
  function songInfo() { var s = root.__CSHQ_SONG; return s && typeof s.id === 'string' && /^[0-9a-f-]{36}$/i.test(s.id) ? 'Linked: ' + s.id.slice(0, 8) : 'No project linked'; }
  function head(id, extra) {
    var S = STATIONS[id];
    return '<div style="font-size:10px;font-weight:800;letter-spacing:1px;color:#c79a45">WOLVES DEN STUDIO &middot; ' + esc(S.room.toUpperCase()) + '</div><div style="font-size:21px;font-weight:900;margin:5px 0 2px">' + esc(S.name) + '</div>' +
      '<div data-st-id style="font-size:11px;line-height:1.5;opacity:.8">Station ' + id + ' &middot; ' + esc(S.room) + ' &middot; ' + songInfo() + ' &middot; Mode: ' + esc(S.mode) + '</div>' + (extra || '');
  }
  function back() { return '<div data-x="1" style="margin-top:12px;text-align:center;padding:12px;border-radius:10px;font-weight:800;background:#c79a45;color:#1b1406">Back to the room</div>'; }
  // ---------- the live link to BRAIN (brainLink.js). Without it every card keeps saying "Not connected yet" ----------
  function link() { return root.__wdLink && root.__wdLink.on() ? root.__wdLink : null; }
  function linkLine() { var L = link(), i = L && L.info(); if (!L) return ''; return L.state() === 'connected' && i ? 'Connected. Your song has ' + i.tracks + ' track' + (i.tracks === 1 ? '' : 's') + '.' : L.state() === 'failed' ? 'Last try did not work: ' + L.note() : 'Opens the studio on the song saved in this browser.'; }
  function songRow(id, off, label) {
    var L = link(); if (!L) return off;
    return '<div data-link-st="' + id + '" role="button" tabindex="0" style="' + CSS_B + 'background:#ffd23f;color:#111">' + label + '<span style="display:block;font-weight:600;font-size:12px;opacity:.8">' + esc(linkLine()) + '</span></div>';
  }
  function goLink(id, mode) { var L = link(); if (!L) return; micStop(); L.open(id, mode, function () { if (card.style.display !== 'none') open(id); }); }
  function routeCard(id) {
    if (link()) {
      card.innerHTML = head(id, '<div style="font-size:14px;line-height:1.45;opacity:.9;margin-top:8px">' + esc(linkLine()) + ' Your sound, gear and mix stay as they are.</div>' + [['record', 'Full Record', 'Lay down a take over your song.'], ['mix', 'Full Mix', 'Balance what you recorded.'], ['split', 'Split', 'Record and mix side by side.']].map(function (m) { return '<div data-link-st="' + id + '" data-link-mode="' + m[0] + '" role="button" tabindex="0" style="' + CSS_B + 'background:#ffd23f;color:#111">' + m[1] + (STATIONS[id].mode === m[1] ? ' (suggested here)' : '') + '<span style="display:block;font-weight:600;font-size:12px;opacity:.75">' + m[2] + '</span></div>'; }).join('')) + back(); return;
    }
    var B = root.__wdBrain, rows = '', any = false, blurb = { record: 'Lay down a take over your beat.', mix: 'Balance and polish what you recorded.', split: 'Record and mix side by side.' };
    ['record', 'mix', 'split'].forEach(function (m) {
      var h = B ? B.handoff(m) : { ok: false }, nm = B ? B.MODES[m] : m, lead = (STATIONS[id].mode === nm) ? ' (suggested here)' : '';
      if (h.ok) { any = true; rows += '<a href="' + h.url + '" target="_blank" rel="noopener" data-mode="' + m + '" style="' + CSS_B + (lead ? 'font-size:19px;padding:18px 14px;' : 'opacity:.85;') + 'background:#ffd23f;color:#111">' + (lead ? 'Go to Studio: ' : '') + nm + lead.replace(' (suggested here)', '') + '<span style="display:block;font-weight:600;font-size:12px;opacity:.75">' + blurb[m] + (h.sameSong ? ' Same song.' : '') + '</span></a>'; }
      else rows += '<div data-mode="' + m + '" data-off="1" style="' + CSS_B + 'background:#27324a;color:#c9d0d6">' + nm + lead + '<span style="display:block;font-weight:600;font-size:12px;opacity:.8">Not connected yet</span></div>';
    });
    card.innerHTML = head(id, '<div style="font-size:14px;line-height:1.45;opacity:.9;margin-top:8px">' + (any ? 'Go to your live Studio. Your song, plugins and mix are just as you left them.' : 'The studio workspace is not connected to the game yet. Nothing is recorded or changed from here.') + '</div>' + rows) + back();
  }
  function soundRow() {
    return '<div style="display:flex;gap:6px;margin-top:10px;font-size:12px;font-weight:800"><div data-st-hrtf style="flex:1;padding:9px;border-radius:9px;text-align:center;background:' + (hrtf ? '#ffd23f;color:#111' : '#27324a;color:#c9d0d6') + '">' + (hrtf ? 'Headphones 3D: on' : 'Speakers (stereo)') + '</div></div>' +
      '<div style="font-size:11px;opacity:.65;margin-top:4px">Demo sounds made in code. Room effects (distance, doorways, 3D) only change what you hear in the game, never a recording.</div>';
  }
  function midiRow() { return '<div data-st-midi style="margin-top:8px;padding:9px;border-radius:9px;text-align:center;font-size:12px;font-weight:800;background:#27324a;color:#c9d0d6">Use a MIDI instrument</div><div data-st-midi-note style="font-size:11px;opacity:.7;margin-top:3px;min-height:14px">' + esc(midiNote) + '</div>'; }
  // ---------- drums ----------
  var PADS = [['crash', 'Crash'], ['hat', 'Hi-hat'], ['ride', 'Ride'], ['tom1', 'Tom 1'], ['snare', 'Snare'], ['tom2', 'Tom 2'], ['kick', 'Kick'], ['floor', 'Floor'], ['hatP', 'Hat pedal']];
  var hatOpen = false;
  function drumsCard(id) {
    var pads = PADS.map(function (p) { return '<div data-pad="' + p[0] + '" style="touch-action:none;height:64px;border-radius:12px;background:#1d2740;border:1px solid #3a4a6e;color:#e8ecf4;font-weight:800;font-size:13px;display:flex;align-items:center;justify-content:center;text-align:center">' + (p[0] === 'hat' ? (hatOpen ? 'Hi-hat<br>open' : 'Hi-hat<br>closed') : p[1]) + '</div>'; }).join('');
    card.innerHTML = head(id, '<div style="font-size:13px;opacity:.85;margin-top:6px">Tap the middle of a pad for a hard hit, the edge for a soft one.</div>') +
      '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin-top:8px">' + pads + '</div>' +
      '<div data-st-hat style="margin-top:7px;padding:9px;border-radius:9px;text-align:center;font-size:12px;font-weight:800;background:#27324a;color:#c9d0d6">Hi-hat: ' + (hatOpen ? 'open' : 'closed') + ' (tap to switch)</div>' + midiRow() + soundRow() +
      songRow(id, '<div style="' + CSS_B + 'background:#27324a;color:#c9d0d6" data-off="1">Send to song track<span style="display:block;font-weight:600;font-size:12px;opacity:.8">Not connected yet. Nothing is saved from here.</span></div>', 'Play the recorded kit in the studio') + back();
  }
  function padHit(el, ev) {
    var r = el.getBoundingClientRect(), vel = velocityFromHit(ev.clientX - r.left, ev.clientY - r.top, r.width, r.height), v = el.dataset.pad, st = station('WD-LIVE-DRUMS'); if (!st) return;
    if (v === 'hat') v = hatOpen ? 'hatO' : 'hatC';
    hit(st, v, vel); el.style.background = '#3b5a9c'; setTimeout(function () { el.style.background = '#1d2740'; }, 90); root.__wdLastHit = { voice: v, vel: +vel.toFixed(2), t: Date.now() };
  }
  // ---------- piano ----------
  function synthRow() {
    function chip(attr, val, label, on) { return '<div ' + attr + '="' + val + '" style="flex:1;padding:8px 3px;border-radius:9px;text-align:center;font-size:12px;font-weight:800;background:' + (on ? '#ffd23f;color:#111' : '#27324a;color:#c9d0d6') + '">' + label + '</div>'; }
    var h = '<div style="display:flex;gap:6px;margin-top:10px">' + chip('data-sn', 'piano', 'Piano', !snd.synth) + chip('data-sn', 'synth', 'Synth', snd.synth) + '</div>';
    if (snd.synth) h += '<div style="display:flex;gap:6px;margin-top:6px">' + [['sawtooth', 'Saw'], ['square', 'Square'], ['triangle', 'Soft']].map(function (w) { return chip('data-wave', w[0], w[1], snd.wave === w[0]); }).join('') + '</div>' +
      '<div style="display:flex;gap:6px;margin-top:6px">' + chip('data-cut', 'dn', 'Duller', false) + '<div style="flex:1.2;padding:8px 3px;text-align:center;font-size:12px;font-weight:800">Tone: ' + CUTN[snd.cut] + '</div>' + chip('data-cut', 'up', 'Brighter', false) + '</div>' +
      '<div style="display:flex;gap:6px;margin-top:6px">' + chip('data-oct', '-1', 'Octave down', false) + '<div style="flex:1;padding:8px 3px;text-align:center;font-size:12px;font-weight:800">Octave ' + (snd.oct >= 0 ? '+' : '') + snd.oct + '</div>' + chip('data-oct', '1', 'Octave up', false) + '</div>';
    return h;
  }
  function pianoCard(id) {
    var whites = [0, 2, 4, 5, 7, 9, 11, 12], keys = whites.map(function (n, i) { return '<div data-key="' + (60 + n) + '" style="touch-action:none;flex:1;height:96px;border-radius:0 0 7px 7px;background:#f3efe6;color:#222;font-size:10px;font-weight:800;display:flex;align-items:flex-end;justify-content:center;padding-bottom:5px;border:1px solid #999">' + NOTES[n % 12] + '</div>'; }).join('');
    var blacks = [1, 3, 6, 8, 10], bk = blacks.map(function (n) { var wi = whites.indexOf(n - 1); return '<div data-key="' + (60 + n) + '" style="touch-action:none;position:absolute;left:calc(' + ((wi + 1) * 12.5) + '% - 4.2%);top:0;width:8.4%;height:58px;background:#111;border-radius:0 0 5px 5px;z-index:2"></div>'; }).join('');
    card.innerHTML = head(id, '<div style="font-size:13px;opacity:.85;margin-top:6px">One octave of onscreen keys, or plug in a MIDI keyboard.</div>') + synthRow() + '<div style="position:relative;display:flex;gap:2px;margin-top:10px">' + keys + bk + '</div>' + midiRow() + soundRow() +
      songRow(id, '<div style="' + CSS_B + 'background:#27324a;color:#c9d0d6" data-off="1">Send to song track<span style="display:block;font-weight:600;font-size:12px;opacity:.8">Not connected yet.</span></div>', 'Play the grand piano in the studio') + back();
  }
  // ---------- synth (piano card, second sound) ----------
  var snd = { synth: false, wave: 'sawtooth', cut: 2, oct: 0 }, CUTS = [500, 1200, 3000, 8000], CUTN = ['dark', 'warm', 'bright', 'open'];
  function synth(st, midi, vel) {
    var a = audio(); if (!a) return; var c = a.c, t = c.currentTime + 0.005, f = 440 * Math.pow(2, (midi + 12 * snd.oct - 69) / 12), v = Math.max(0.1, vel);
    var g = c.createGain(), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = CUTS[snd.cut]; lp.Q.value = 3; lp.connect(g); g.connect(st.dry);
    env(g, t, 0.01, 0.16 * v, 0.9);
    [-6, 6].forEach(function (dt) { var o = c.createOscillator(); o.type = snd.wave; o.frequency.value = f; o.detune.value = dt; o.connect(lp); o.start(t); o.stop(t + 1.1); });
    spatial();
  }
  // ---------- guitar / bass (original plucked-string demo voice) ----------
  var GT = { guitar: { names: ['E', 'A', 'D', 'G', 'B', 'e'], midi: [40, 45, 50, 55, 59, 64] }, bass: { names: ['E', 'A', 'D', 'G'], midi: [28, 33, 38, 43] } };
  var gs = { instr: 'guitar', amp: 'clean', fret: 0 }, AMPS = { clean: 'Clean', crunch: 'Crunch', bassdi: 'Bass DI' };
  function curve(k) { var n = 256, c = new Float32Array(n); for (var i = 0; i < n; i++) { var x = i * 2 / (n - 1) - 1; c[i] = k ? Math.tanh(x * k) / Math.tanh(k) : x; } return c; }
  function pluck(st, midi, vel, amp) {
    var a = audio(); if (!a) return; var c = a.c, t = c.currentTime + 0.005, f = 440 * Math.pow(2, (midi - 69) / 12), v = Math.max(0.1, vel), dur = midi < 40 ? 2.2 : 1.8;
    var burst = noiseSrc(t, 0.012), bg = c.createGain(); bg.gain.setValueAtTime(1, t); bg.gain.setValueAtTime(0, t + 0.01);
    var d = c.createDelay(0.1); d.delayTime.value = Math.max(0.0005, 1 / f - 0.0004); var fb = c.createGain(); fb.gain.value = 0.985; var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = Math.min(9000, f * 9); 
    burst.connect(bg); bg.connect(d); d.connect(lp); lp.connect(fb); fb.connect(d);
    var out = c.createGain(); lp.connect(out);
    var ws = c.createWaveShaper(), k = (amp || gs.amp) === 'crunch' ? 6 : (amp || gs.amp) === 'bassdi' ? 1.5 : 0; ws.curve = curve(k); ws.oversample = '2x';
    var cab = c.createBiquadFilter(); cab.type = 'lowpass'; cab.frequency.value = k > 3 ? 3800 : (amp || gs.amp) === 'bassdi' ? 2500 : 6500;
    out.connect(ws); ws.connect(cab); var g = c.createGain(); cab.connect(g); g.connect(st.dry);
    env(g, t, 0.003, (0.5 + 0.5 * v) * (k > 3 ? 0.35 : 0.9), dur);
    setTimeout(function () { try { d.disconnect(); fb.disconnect(); } catch (e) {} }, (dur + 0.4) * 1000); spatial();
  }
  function guitarCard(id) {
    var T = GT[gs.instr], frets = [0, 2, 3, 5, 7, 9, 12];
    var strings = T.names.map(function (n, i) { var idx = T.names.length - 1 - i; return '<div data-str="' + idx + '" style="touch-action:none;height:34px;display:flex;align-items:center;border-bottom:1px solid #3a4a6e;position:relative"><span style="width:26px;text-align:center;font-weight:800;font-size:12px;opacity:.8">' + T.names[idx] + '</span><span style="flex:1;height:' + (1 + (idx < 3 ? 2 : 0)) + 'px;background:#d9c9a0;opacity:.85"></span></div>'; }).join('');
    function chip(attr, val, label, on) { return '<div ' + attr + '="' + val + '" style="flex:1;padding:9px 4px;border-radius:9px;text-align:center;font-size:12px;font-weight:800;background:' + (on ? '#ffd23f;color:#111' : '#27324a;color:#c9d0d6') + '">' + label + '</div>'; }
    card.innerHTML = head(id, '<div style="font-size:13px;opacity:.85;margin-top:6px">Demo instrument in the game. Tap a string to pluck it; pick a fret first to change the note.</div>') +
      '<div style="display:flex;gap:6px;margin-top:10px">' + chip('data-gi', 'guitar', 'Guitar', gs.instr === 'guitar') + chip('data-gi', 'bass', 'Bass', gs.instr === 'bass') + '</div>' +
      '<div style="display:flex;gap:6px;margin-top:6px">' + Object.keys(AMPS).map(function (k) { return chip('data-amp', k, AMPS[k], gs.amp === k); }).join('') + '</div>' +
      '<div style="font-size:11px;opacity:.65;margin-top:3px">The amp here only shapes this demo sound. It does not change the song\'s gear.</div>' +
      '<div style="display:flex;gap:4px;margin-top:8px">' + frets.map(function (f) { return chip('data-fret', f, f === 0 ? 'Open' : f, gs.fret === f); }).join('') + '</div>' +
      '<div style="margin-top:8px;border-top:1px solid #3a4a6e">' + strings + '</div>' +
      '<div data-strum style="margin-top:8px;padding:10px;border-radius:9px;text-align:center;font-size:13px;font-weight:800;background:#1d2740;border:1px solid #3a4a6e">' + (gs.instr === 'guitar' ? 'Strum' : 'Play all strings') + '</div>' + midiRow() + soundRow() +
      '<div style="' + CSS_B + 'background:#27324a;color:#c9d0d6" data-off="1">Real guitar or bass (USB interface)<span style="display:block;font-weight:600;font-size:12px;opacity:.8">Not connected in the game yet. Not tested with real hardware.</span></div>' +
      songRow(id, '<div style="' + CSS_B + 'background:#27324a;color:#c9d0d6" data-off="1">Send to song track<span style="display:block;font-weight:600;font-size:12px;opacity:.8">Not connected yet. Nothing is saved from here.</span></div>', 'Play guitar or bass in the studio') + back();
  }
  function stringHit(idx, vel) { var st = station('WD-LIVE-GUITARS'); if (!st) return; var m = GT[gs.instr].midi[idx] + gs.fret; pluck(st, m, vel); root.__wdLastHit = { voice: gs.instr + ' string ' + idx, midi: m, vel: +vel.toFixed(2), amp: gs.amp, t: Date.now() }; }
  // ---------- vocal booth ----------
  function dB(v) { return 20 * Math.log10(Math.max(v, 1e-5)); }
  function boothCard(id) {
    var armed = mic && mic.armed, on = !!(mic && mic.stream);
    card.innerHTML = head(id, '<div style="font-size:13px;opacity:.85;margin-top:6px">Your mic is off until you turn it on, and it turns off when you leave this card.</div>') +
      '<div data-bt="on" style="' + CSS_B + 'background:' + (on ? '#27324a;color:#c9d0d6' : '#ffd23f;color:#111') + '">' + (on ? 'Mic on' : 'Turn on mic') + '</div>' +
      '<select data-bt="dev" style="width:100%;margin-top:8px;padding:10px;border-radius:9px;background:#141c30;color:#e8ecf4;border:1px solid #3a4a6e;font-size:13px"' + (on ? '' : ' disabled') + '><option>Mic: choose after turning on</option></select>' +
      '<div style="margin-top:10px;height:14px;border-radius:7px;background:#0b1020;border:1px solid #3a4a6e;overflow:hidden;position:relative"><div data-bt="meter" style="height:100%;width:0%;background:linear-gradient(90deg,#4fd37a,#ffd23f 75%,#d63a30)"></div></div>' +
      '<div style="display:flex;justify-content:space-between;font-size:11px;opacity:.75;margin-top:3px"><span data-bt="db">-- dB</span><span data-bt="clip">&nbsp;</span></div>' +
      '<div style="display:flex;gap:6px;margin-top:8px;font-size:12px;font-weight:800"><div data-bt="arm" style="flex:1;padding:10px;border-radius:9px;text-align:center;background:' + (armed ? '#d63a30;color:#fff' : '#27324a;color:#c9d0d6') + '">' + (armed ? 'Armed' : 'Arm') + '</div><div data-bt="chain" style="flex:1;padding:10px;border-radius:9px;text-align:center;background:#27324a;color:#c9d0d6">Take: ' + ((mic && mic.chain) || 'dry') + '</div><div data-bt="mon" style="flex:1;padding:10px;border-radius:9px;text-align:center;background:' + (mic && mic.mon ? '#ffd23f;color:#111' : '#27324a;color:#c9d0d6') + '">Monitor: ' + (mic && mic.mon ? 'on' : 'off') + '</div></div>' +
      '<div data-bt="rec" style="' + CSS_B + (armed ? 'background:#d63a30;color:#fff' : 'background:#27324a;color:#c9d0d6') + ';text-align:center">' + (armed ? 'Record' : 'Record (arm first)') + '</div>' +
      '<div data-bt="takes" style="font-size:12px;margin-top:6px"></div>' +
      '<div style="font-size:11px;opacity:.65;margin-top:6px">Dry keeps your raw mic. Clean adds a gentle low-cut and level control. Monitoring is heard in the game only and is never in a take. Use headphones if you turn it on.</div>' +
      songRow(id, '<div style="' + CSS_B + 'background:#27324a;color:#c9d0d6" data-off="1" data-bt="send">Send to song track<span style="display:block;font-weight:600;font-size:12px;opacity:.8">Not connected yet. Takes stay on this device.</span></div>', 'Record in the studio booth') + '<div data-bt="putrow">' + putRow() + '</div>' + back();
    drawTakes(); if (on) fillDevices();
  }
  function putRow() {
    var L = link(); if (!L || !takes.length) return '';
    return '<div data-link-put="1" role="button" tabindex="0" style="' + CSS_B + 'background:#27324a;color:#e8ecf4">Send take ' + takes.length + ' to my song<span data-link-note style="display:block;font-weight:600;font-size:12px;opacity:.8">' + (L.state() === 'connected' ? 'It becomes a new track.' : 'Open the studio once first, so it knows which song.') + '</span></div>';
  }
  function drawTakes() { var pr = card.querySelector('[data-bt="putrow"]'); if (pr) pr.innerHTML = putRow(); var t = card.querySelector('[data-bt="takes"]'); if (!t) return; t.innerHTML = takes.map(function (k, i) { return '<div data-play="' + i + '" style="padding:8px;border-radius:8px;background:#1d2740;margin-top:4px">&#9654; Take ' + (i + 1) + ' &middot; ' + k.chain + ' &middot; ' + k.dur.toFixed(1) + 's</div>'; }).join(''); }
  function fillDevices() {
    navigator.mediaDevices.enumerateDevices().then(function (ds) {
      var sel = card.querySelector('[data-bt="dev"]'); if (!sel) return; var ins = ds.filter(function (d) { return d.kind === 'audioinput'; });
      sel.disabled = false; sel.innerHTML = ins.map(function (d, i) { return '<option value="' + esc(d.deviceId) + '"' + (mic && mic.devId === d.deviceId ? ' selected' : '') + '>' + esc(d.label || 'Microphone ' + (i + 1)) + '</option>'; }).join('') || '<option>No microphone found</option>';
    }).catch(function () {});
  }
  function micStop() { if (mic) { try { mic.stream && mic.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {} try { mic.rec && mic.rec.state !== 'inactive' && mic.rec.stop(); } catch (e) {} try { mic.src && mic.src.disconnect(); mic.hp && mic.hp.disconnect(); mic.mon && mic.monG && mic.monG.disconnect(); } catch (e) {} mic.stream = null; mic.armed = false; mic.mon = false; } clearInterval(meterT); }
  function micStart(devId) {
    var a = audio(); if (!a || !navigator.mediaDevices) { setNote('This browser has no microphone access.'); return Promise.resolve(); }
    var keepChain = mic && mic.chain; micStop();
    return navigator.mediaDevices.getUserMedia({ audio: { deviceId: devId ? { exact: devId } : undefined, echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(function (stream) {
      var c = a.c, src = c.createMediaStreamSource(stream), an = c.createAnalyser(); an.fftSize = 1024; src.connect(an);
      var hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 80; var comp = c.createDynamicsCompressor(); comp.threshold.value = -24; comp.ratio.value = 3; var cd = c.createMediaStreamDestination(); src.connect(hp); hp.connect(comp); comp.connect(cd);
      var track = stream.getAudioTracks()[0], st = track && track.getSettings ? track.getSettings() : {};
      mic = { stream: stream, src: src, an: an, hp: hp, comp: comp, cd: cd, armed: false, chain: keepChain || 'dry', mon: false, devId: st.deviceId || devId || '', peak: 0, clipT: 0, rec: null };
      meterT = setInterval(meter, 60); boothCard('WD-BOOTH-MIC');
    }).catch(function (e) { setNote(e && e.name === 'NotAllowedError' ? 'Mic permission was not given.' : 'Could not open the microphone.'); });
  }
  function setNote(t) { var n = card.querySelector('[data-st-id]'); if (n) n.insertAdjacentHTML('afterend', '<div style="font-size:12px;color:#ffb4a8;margin-top:6px">' + esc(t) + '</div>'); }
  function meter() {
    if (!mic || !mic.an) return; var buf = new Float32Array(mic.an.fftSize); mic.an.getFloatTimeDomainData(buf); var s = 0, pk = 0; for (var i = 0; i < buf.length; i++) { s += buf[i] * buf[i]; pk = Math.max(pk, Math.abs(buf[i])); }
    var rms = Math.sqrt(s / buf.length), db = dB(rms); mic.peak = Math.max(pk, mic.peak * 0.9); if (pk > 0.98) mic.clipT = Date.now(); root.__wdMicMeter = { rms: +rms.toFixed(4), db: +db.toFixed(1), peak: +pk.toFixed(3) };
    var m = card.querySelector('[data-bt="meter"]'), d = card.querySelector('[data-bt="db"]'), cl = card.querySelector('[data-bt="clip"]');
    if (m) m.style.width = Math.max(0, Math.min(100, (db + 60) / 60 * 100)) + '%'; if (d) d.textContent = db < -59 ? '-- dB' : db.toFixed(0) + ' dB'; if (cl) cl.textContent = Date.now() - mic.clipT < 1500 ? 'CLIP' : '\u00a0';
  }
  function recToggle() {
    if (!mic || !mic.stream) return setNote('Turn on the mic first.'); if (!mic.armed) return setNote('Arm the track first.');
    if (mic.rec && mic.rec.state === 'recording') { mic.rec.stop(); return; }
    var stream = mic.chain === 'clean' ? mic.cd.stream : mic.stream, chunks = [], t0 = Date.now(), rec;   // always taken BEFORE the monitor path
    try { rec = new MediaRecorder(stream); } catch (e) { return setNote('Recording is not supported here.'); }
    rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
    rec.onstop = function () { var blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' }); takes.push({ chain: mic.chain, blob: blob, url: URL.createObjectURL(blob), dur: (Date.now() - t0) / 1000, size: blob.size }); root.__wdTakes = takes.map(function (k) { return { chain: k.chain, size: k.size, dur: +k.dur.toFixed(2) }; }); var r = card.querySelector('[data-bt="rec"]'); if (r) { r.textContent = mic.armed ? 'Record' : 'Record (arm first)'; r.style.background = mic.armed ? '#d63a30' : '#27324a'; r.style.color = mic.armed ? '#fff' : '#c9d0d6'; } drawTakes(); };
    rec.start(); mic.rec = rec; var rb = card.querySelector('[data-bt="rec"]'); if (rb) { rb.textContent = 'Stop recording'; rb.style.background = '#d63a30'; rb.style.color = '#fff'; }
  }
  function monitor() {
    if (!mic || !mic.stream) return; var c = A.c;
    if (mic.mon) { try { mic.monG.disconnect(); } catch (e) {} mic.mon = false; }
    else { mic.monG = c.createGain(); mic.monG.gain.value = 0.7; (mic.chain === 'clean' ? mic.comp : mic.src).connect(mic.monG); mic.monG.connect(A.master); mic.mon = true; }   // monitor goes to the scene master only; recorder taps are upstream
    boothCard('WD-BOOTH-MIC');
  }
  // ---------- MIDI ----------
  function midiOn() {
    if (!navigator.requestMIDIAccess) { midiNote = 'This browser has no MIDI.'; return refreshNote(); }
    navigator.requestMIDIAccess().then(function (m) {
      midiAccess = m; var n = 0; m.inputs.forEach(function (inp) { n++; inp.onmidimessage = midiMsg; }); midiNote = n ? 'Listening to ' + n + ' MIDI device' + (n > 1 ? 's' : '') : 'No MIDI device found. Plug one in and tap again.'; refreshNote();
    }).catch(function () { midiNote = 'MIDI permission was not given.'; refreshNote(); });
  }
  function refreshNote() { var n = card.querySelector('[data-st-midi-note]'); if (n) n.textContent = midiNote; }
  function midiMsg(e) {
    var d = e.data, cmd = d[0] & 0xf0, note = d[1], vel = d[2] / 127; if (cmd !== 0x90 || !d[2] || !cur) return;
    if (cur === 'WD-LIVE-DRUMS') { var v = gmVoice(note), st = station(cur); if (v && st) { hit(st, v, vel); root.__wdLastHit = { voice: v, vel: +vel.toFixed(2), t: Date.now(), midi: note }; } }
    else if (cur === 'WD-LIVE-PIANO') { var s2 = station(cur); if (s2) key(s2, note, vel); }
    else if (cur === 'WD-LIVE-GUITARS') { var s3 = station(cur); if (s3) { pluck(s3, note, vel); root.__wdLastHit = { voice: 'midi pluck', midi: note, vel: +vel.toFixed(2), t: Date.now() }; } }
  }
  // ---------- public ----------
  function open(id) {
    var S = STATIONS[id]; if (!S) return; cur = id; micStopIfLeaving(id);
    if (S.kind === 'route') routeCard(id); else if (S.kind === 'drums') drumsCard(id); else if (S.kind === 'piano') pianoCard(id); else if (S.kind === 'guitar') guitarCard(id); else if (S.kind === 'booth') boothCard(id);
    card.style.display = 'block'; if (S.pos) station(id);
  }
  function micStopIfLeaving(id) { if (id !== 'WD-BOOTH-MIC') micStop(); }
  function tick(P, yaw, rx, rz, inWing) {
    var l = [P.x - rx, P.z - rz]; if (!inWing) { lastStep = { l: l, yaw: yaw }; return; }
    var prev = lastStep; lastStep = { l: l, yaw: yaw }; spatial();
    if (A && prev && Math.hypot(l[0] - (A.sx || prev.l[0]), l[1] - (A.sz || prev.l[1])) > 0.9) { A.sx = l[0]; A.sz = l[1]; footstep(); } else if (A && A.sx == null) { A.sx = l[0]; A.sz = l[1]; }
  }
  function footstep() { var c = A.c, t = c.currentTime, g = c.createGain(), b = c.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = 500 + Math.random() * 300; env(g, t, 0.002, 0.07, 0.07); var n = noiseSrc(t, 0.12); n.connect(b); b.connect(g); g.connect(A.master); root.__wdSteps = (root.__wdSteps || 0) + 1; }
  function init(ctx) {
    X = ctx; card = ctx.card; if (card.__wdSt) return; card.__wdSt = 1;
    card.addEventListener('pointerdown', function (e) {
      var t = e.target, pad = t.closest && t.closest('[data-pad]'), k = t.closest && t.closest('[data-key]'), sg = t.closest && t.closest('[data-str]');
      if (pad) { audio(); padHit(pad, e); } else if (sg) { audio(); var r = sg.getBoundingClientRect(); stringHit(+sg.dataset.str, Math.max(0.2, Math.min(1, 0.4 + 0.6 * (e.clientX - r.left) / r.width))); sg.style.background = '#1d2740'; setTimeout(function () { sg.style.background = ''; }, 120); } else if (k) { var s = station('WD-LIVE-PIANO'); if (s) { audio(); key(s, +k.dataset.key, 0.8); var wasBlack = k.style.background.indexOf('rgb(17') === 0 || k.style.zIndex === '2'; k.style.background = wasBlack ? '#444' : '#c9c4b8'; setTimeout(function () { k.style.background = wasBlack ? '#111' : '#f3efe6'; }, 120); } }
    });
    card.addEventListener('click', function (e) {
      var t = e.target; function q(s) { return t.closest ? t.closest(s) : null; }
      if (q('[data-link-st]')) { var ls = q('[data-link-st]'); goLink(ls.dataset.linkSt, ls.dataset.linkMode); }
      else if (q('[data-link-put]')) { var ln = card.querySelector('[data-link-note]'), tk0 = takes[takes.length - 1], k0 = takes.length; if (!link() || link().state() !== 'connected' || !tk0) { ln.textContent = 'Not connected. Open the studio once first.'; return; } ln.textContent = 'Sending'; fetch(tk0.url).then(function (r) { return r.arrayBuffer(); }).then(function (b) { return audio().c.decodeAudioData(b); }).then(function (b) { return link().put('Booth take ' + k0, b); }).then(function (r) { ln.textContent = r.ok ? 'In your song, which now has ' + r.tracks + ' tracks.' : r.detail || 'That did not work.'; }).catch(function () { ln.textContent = 'That take could not be read.'; }); }
      else if (q('[data-st-hat]')) { hatOpen = !hatOpen; drumsCard('WD-LIVE-DRUMS'); }
      else if (q('[data-st-hrtf]')) { hrtf = !hrtf; spatial(); (cur === 'WD-LIVE-DRUMS' ? drumsCard : cur === 'WD-LIVE-GUITARS' ? guitarCard : pianoCard)(cur); }
      else if (q('[data-sn]')) { snd.synth = q('[data-sn]').dataset.sn === 'synth'; pianoCard(cur); }
      else if (q('[data-wave]')) { snd.wave = q('[data-wave]').dataset.wave; pianoCard(cur); }
      else if (q('[data-cut]')) { snd.cut = Math.max(0, Math.min(3, snd.cut + (q('[data-cut]').dataset.cut === 'up' ? 1 : -1))); pianoCard(cur); }
      else if (q('[data-oct]')) { snd.oct = Math.max(-2, Math.min(2, snd.oct + +q('[data-oct]').dataset.oct)); pianoCard(cur); }
      else if (q('[data-gi]')) { gs.instr = q('[data-gi]').dataset.gi; guitarCard(cur); }
      else if (q('[data-amp]')) { gs.amp = q('[data-amp]').dataset.amp; guitarCard(cur); }
      else if (q('[data-fret]')) { gs.fret = +q('[data-fret]').dataset.fret; guitarCard(cur); }
      else if (q('[data-strum]')) { audio(); var n = GT[gs.instr].midi.length; for (var i = 0; i < n; i++) (function (i) { setTimeout(function () { stringHit(i, 0.75); }, i * 35); })(i); }
      else if (q('[data-st-midi]')) midiOn();
      else if (q('[data-bt="on"]')) { audio(); micStart(); }
      else if (q('[data-bt="arm"]')) { if (!mic || !mic.stream) setNote('Turn on the mic first.'); else { mic.armed = !mic.armed; boothCard('WD-BOOTH-MIC'); } }
      else if (q('[data-bt="chain"]')) { if (mic) { mic.chain = mic.chain === 'dry' ? 'clean' : 'dry'; if (mic.mon) { mic.mon = false; try { mic.monG.disconnect(); } catch (e2) {} } boothCard('WD-BOOTH-MIC'); } }
      else if (q('[data-bt="mon"]')) monitor();
      else if (q('[data-bt="rec"]')) recToggle();
      else if (q('[data-play]')) { var tk = takes[+q('[data-play]').dataset.play]; if (tk) { var au = new Audio(tk.url); au.play().catch(function () {}); } }
    });
    card.addEventListener('change', function (e) { if (e.target.dataset && e.target.dataset.bt === 'dev') micStart(e.target.value); });
    new MutationObserver(function () { if (card.style.display === 'none') { micStop(); cur = null; } }).observe(card, { attributes: true, attributeFilter: ['style'] });
  }
  // Deterministic measurement of the real voice + scene graph in an OfflineAudioContext (does not touch live audio).
  function renderTest(o) {
    var OC = root.OfflineAudioContext || root.webkitOfflineAudioContext; if (!OC) return Promise.resolve(null);
    var saveA = A, saveL = lastStep, c = new OC(1, 24000, 48000); A = makeAudio(c); A.offline = true; A.tapMode = !!o.dry; lastStep = { l: o.listener, yaw: o.yaw || 0 };
    var st = station(o.station || 'WD-LIVE-DRUMS'); spatial(); if (o.voice) hit(st, o.voice, o.vel); if (o.midi) key(st, o.midi, o.vel); if (o.pluck) pluck(st, o.pluck, o.vel, o.amp); if (o.synthNote) { var sv = snd.synth; snd.synth = true; key(st, o.synthNote, o.vel); snd.synth = sv; }
    var p = c.startRendering().then(function (buf) { var d = buf.getChannelData(0), m = 0, e = 0; for (var i = 0; i < d.length; i++) { m = Math.max(m, Math.abs(d[i])); e += d[i] * d[i]; } return { peak: +m.toFixed(4), rms: +Math.sqrt(e / d.length).toFixed(4) }; });
    A = saveA; lastStep = saveL; return p;
  }
  function stats() {
    var out = { peakScene: 0, peakDry: 0 }; if (!A) return out;
    [['sceneAn', 'peakScene'], ['tapAn', 'peakDry']].forEach(function (p) { var b = new Float32Array(A[p[0]].fftSize); A[p[0]].getFloatTimeDomainData(b); var m = 0; for (var i = 0; i < b.length; i++) m = Math.max(m, Math.abs(b[i])); out[p[1]] = +m.toFixed(4); });
    out.state = A.c.state; out.hrtf = hrtf; out.micOn = !!(mic && mic.stream); out.panModel = Object.keys(A.st).map(function (k) { return A.st[k].pan.panningModel; }); return out;
  }
  root.__wdStations = { renderTest: renderTest, init: init, open: open, tick: tick, stats: stats, hit: function (v, vel) { var st = station('WD-LIVE-DRUMS'); if (st) hit(st, v, vel); }, setHrtf: function (b) { hrtf = !!b; spatial(); }, ids: Object.keys(STATIONS) };
})(typeof window !== 'undefined' ? window : globalThis);
