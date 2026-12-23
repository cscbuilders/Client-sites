const assert = require('assert');
function fresh(cfg, song) { delete require.cache[require.resolve('../live/studios/brainBridge.js')]; globalThis.__WD_BRAIN = cfg; globalThis.__CSHQ_SONG = song; return require('../live/studios/brainBridge.js'); }
const U = '3f2b8c1e-4d5a-4e6f-8a7b-9c0d1e2f3a4b';
let b = fresh(undefined);
assert.equal(b.handoff('record').state, 'unavailable'); assert.equal(b.handoff('mix').ok, false); assert.equal(b.all().every(h => !h.ok && !h.url), true);
b = fresh({ enabled: false, path: '/backstage/demo-studio', modes: { record: 1 } }); assert.equal(b.handoff('record').state, 'unavailable');
b = fresh({ enabled: true, path: 'https://evil.example/x', modes: { record: 1 } }); assert.equal(b.handoff('record').state, 'bad-config');
b = fresh({ enabled: true, path: '/backstage/demo-studio', modes: { record: 1 } }); assert.equal(b.handoff('mix').state, 'mode-off');
assert.equal(b.handoff('nope').state, 'bad-mode');
let h = b.handoff('record'); assert.equal(h.url, 'https://www.centerstagehq.app/backstage/demo-studio?ws=record&from=ville&v=1'); assert.equal(h.sameSong, false);
b = fresh({ enabled: true, path: '/backstage/demo-studio', modes: { record: 1, mix: 1, split: 1 } }, { id: U });
for (const m of ['record', 'mix', 'split']) { h = b.handoff(m); assert.equal(h.ok, true); assert.equal(h.sameSong, true); assert.ok(h.url.startsWith('https://www.centerstagehq.app/backstage/')); assert.ok(h.url.endsWith('&song=' + U)); }
b = fresh({ enabled: true, path: '/backstage/demo-studio', modes: { split: 1 } }, { id: '../../x"onload=1' }); h = b.handoff('split'); assert.equal(h.sameSong, false); assert.ok(!/song=/.test(h.url));
console.log('brainBridge: all 8 groups passed');
