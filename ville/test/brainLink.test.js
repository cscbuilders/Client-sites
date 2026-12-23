var a = require('assert'), t = require('../live/studios/brainLink.js').target, B = 'https://game.example/ville/';
a.strictEqual(t(undefined, B), null); a.strictEqual(t({}, B), null); a.strictEqual(t({ url: 'javascript:alert(1)' }, B), null); a.strictEqual(t({ url: 'https://evil.example/brain' }, B), null); a.strictEqual(t({ url: 'https://u:p@www.centerstagehq.app/x' }, B), null); a.strictEqual(t({ url: 'https://www.centerstagehq.app.evil.example/' }, B), null);
a.strictEqual(t({ url: '/brain/index.html#x' }, B).href, 'https://game.example/brain/index.html'); a.strictEqual(t({ url: 'https://www.centerstagehq.app/brain' }, B).origin, 'https://www.centerstagehq.app');
console.log('brainLink: 8 checks passed');
