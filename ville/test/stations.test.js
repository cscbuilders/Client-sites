const a = require('assert'); const S = require('../live/studios/stations.js');
// doorway / wall occlusion (wing-local coords, wall at z=3 with doorways at x=-14,-2.7,5.2,17, half width 1.9)
a.equal(S.occluded([4, -7.5], [4, -5]), false);              // same room
a.equal(S.occluded([16.2, 9.2], [16.2, 8]), false);          // booth both sides
a.equal(S.occluded([4, -7.5], [0, 6]), true);                // line crosses the wall between doorways
a.equal(S.occluded([4, -7.5], [5.2, 6]), false);             // through the doorway
a.equal(S.occluded([4, -7.5], [20, 8]), true);               // crosses wall far from any gap
a.ok(S.sceneGain([4, -7.5], [4, -6]) > S.sceneGain([4, -7.5], [4, 0]));  // farther is quieter
a.ok(S.sceneGain([4, -7.5], [20, 8]) < S.sceneGain([4, -7.5], [8.4, -1.5]) * 0.5); // wall is quieter than open air at similar distance
a.ok(S.velocityFromHit(50, 50, 100, 100) > S.velocityFromHit(95, 50, 100, 100)); // centre harder than edge
a.ok(S.velocityFromHit(50, 50, 100, 100) <= 1 && S.velocityFromHit(0, 0, 100, 100) >= 0.15);
// General MIDI drum map
const m = { 36: 'kick', 38: 'snare', 42: 'hatC', 44: 'hatP', 46: 'hatO', 49: 'crash', 51: 'ride', 45: 'tom2', 48: 'tom1', 43: 'floor' };
for (const k in m) a.equal(S.gmVoice(+k), m[k]); a.equal(S.gmVoice(99), null);
// every station has an ID, a room and an intended mode
Object.keys(S.STATIONS).forEach(id => { a.ok(/^WD-/.test(id)); a.ok(S.STATIONS[id].room && S.STATIONS[id].mode); });
console.log('stations: all checks passed');
// doorway vs wall at similar distance
(function () { var a2 = require('assert'), S2 = require('../live/studios/stations.js');
  var open = S2.sceneGain([4, -7.5], [4, 8]), wall = S2.sceneGain([4, -7.5], [14, 8]);
  a2.ok(S2.occlusion([4, -7.5], [4, 8]) === 0 && S2.occlusion([4, -7.5], [14, 8]) === 1);
  a2.ok(wall < open * 0.5, 'wall must be much quieter than doorway at similar distance');
  var edge = S2.occlusion([4, -7.5], [9.5, 8]); a2.ok(edge > 0 && edge < 1, 'soft edge beside doorway: ' + edge);
  console.log('stations: doorway/wall checks passed'); })();
