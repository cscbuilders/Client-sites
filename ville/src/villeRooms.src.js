(function () {
  var app = pc.app || pc.AppBase.getApplication(), v, world, G, done = {}, cur = null, lx = 0, lz = 0, near = null, SOL, STA;
  var APP = 'https://www.centerstagehq.app';
  function C(h) { return new pc.Color().fromString(h); }
  var MC = {};
  function m(c, e, g) { var k = c + '|' + (e || '') + (g || ''); if (MC[k]) return MC[k]; var o = new pc.StandardMaterial(); o.diffuse = C(c); o.emissive = C(e || c); o.emissiveIntensity = e ? 2.2 : 0.5; o.useMetalness = true; o.gloss = g || 0.3; o.update(); return MC[k] = o; }
  function tx(fn, w, h, it) { var c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d')); var t = new pc.Texture(app.graphicsDevice, { mipmaps: true }); t.setSource(c); var o = new pc.StandardMaterial(); o.diffuse = C('#000000'); o.emissive = C('#ffffff'); o.emissiveMap = t; o.emissiveIntensity = it || 2; o.update(); return o; }
  function lab(s, col) { return tx(function (g) { g.fillStyle = '#0a0c14'; g.fillRect(0, 0, 256, 64); g.strokeStyle = col; g.lineWidth = 4; g.strokeRect(3, 3, 250, 58); g.textAlign = 'center'; g.textBaseline = 'middle'; var f = 30; g.font = '900 ' + f + 'px Arial'; while (g.measureText(s).width > 236 && f > 10) { f -= 2; g.font = '900 ' + f + 'px Arial'; } g.shadowColor = col; g.shadowBlur = 12; g.fillStyle = '#fff'; g.fillText(s, 128, 33); }, 256, 64); }
  function b(t, mt, x, y, z, sx, sy, sz, r) { var e = new pc.Entity(); e.addComponent('render', { type: t, material: mt, castShadows: false }); e.setLocalPosition(x, y, z); e.setLocalScale(sx, sy, sz); if (r) e.setLocalEulerAngles(r[0], r[1], r[2]); G.addChild(e); return e; }
  function sol(x, z, w, d) { if (Math.abs(x) - w / 2 < 1.5 && z + d / 2 > -2.5) return; SOL.push([x - w / 2 - 0.3, x + w / 2 + 0.3, z - d / 2 - 0.3, z + d / 2 + 0.3]); }
  var DK = '#1a1c24', WD = '#6b4426', WH = '#f1f3f5', SV = '#c9d0d6';
  // props
  function stool(x, z, c) { b('cylinder', m(SV, null, 0.8), x, 0.4, z, 0.1, 0.8, 0.1); b('cylinder', m(c), x, 0.85, z, 0.6, 0.12, 0.6); }
  function tbl(x, z, c) { b('cylinder', m(DK), x, 0.4, z, 0.15, 0.8, 0.15); b('cylinder', m(c || WD), x, 0.84, z, 1.5, 0.08, 1.5); stool(x - 1.2, z, c || WD); stool(x + 1.2, z, c || WD); sol(x, z, 1.5, 1.5); }
  function booth(x, z, c) { [-1.1, 1.1].forEach(function (o) { b('box', m(c), x, 0.35, z + o, 2.4, 0.7, 0.7); b('box', m(c), x, 1.0, z + o * 1.28, 2.4, 1.3, 0.2); }); b('box', m(WH, null, 0.7), x, 0.82, z, 2.2, 0.08, 1.0); b('cylinder', m(SV), x, 0.4, z, 0.12, 0.8, 0.12); sol(x, z, 2.4, 3); }
  function sofa(x, z, c, side) { var w = side ? 1.1 : 3, d = side ? 3 : 1.1; b('box', m(c), x, 0.35, z, w, 0.7, d); b('box', m(c), x + (side ? -0.45 * side : 0), 0.9, z + (side ? 0 : -0.45), side ? 0.25 : 3, 1.0, side ? 3 : 0.25); sol(x, z, w, d); }
  function rug(x, z, w, d, c) { b('box', m(c), x, 0.115, z, w, 0.03, d); }
  function plant(x, z) { b('cylinder', m('#8a5a3a'), x, 0.35, z, 0.6, 0.7, 0.6); b('sphere', m('#2f8a4a'), x, 1.3, z, 1.1, 1.5, 1.1); }
  function lamp(x, z, c) { b('cylinder', m(DK), x, 1.1, z, 0.06, 2.2, 0.06); b('sphere', m('#000000', c || '#ffe2a8'), x, 2.3, z, 0.45, 0.45, 0.45); }
  function amp(x, z, h) { b('box', m(DK, null, 0.5), x, (h || 1.2) / 2, z, 1.3, h || 1.2, 0.7); b('box', m('#3a3d48'), x, (h || 1.2) / 2 - 0.1, z + 0.36, 1.1, (h || 1.2) - 0.45, 0.02); b('box', m('#000000', '#ff8a3d'), x, (h || 1.2) - 0.12, z + 0.36, 1.1, 0.06, 0.02); sol(x, z, 1.3, 0.7); }
  function gtr(x, y, z, c) { b('box', m(c, null, 0.8), x, y, z, 0.62, 0.8, 0.12); b('cylinder', m(DK), x, y, z + 0.07, 0.2, 0.02, 0.2, [90, 0, 0]); b('box', m(WD), x, y + 0.95, z, 0.11, 1.15, 0.07); b('box', m(DK), x, y + 1.6, z, 0.17, 0.26, 0.07); }
  function mic(x, z, y) { b('cylinder', m(DK), x, (y || 0) + 0.8, z, 0.05, 1.6, 0.05); b('sphere', m(SV, null, 0.9), x, (y || 0) + 1.68, z, 0.22, 0.26, 0.22); }
  function stage(x, z, w, d) { b('box', m('#4a2f1e'), x, 0.3, z, w, 0.6, d); b('box', m('#000000', '#ffd23f'), x, 0.62, z + d / 2 - 0.05, w, 0.03, 0.08); sol(x, z, w, d); }
  function hat(x, y, z, c, wall) { var r = wall ? [90, 0, 0] : null; b('cylinder', m(c), x, y, z, 0.8, 0.05, 0.8, r); b('cylinder', m(c), x, y + (wall ? 0 : 0.2), z + (wall ? 0.2 : 0), 0.44, 0.38, 0.44, r); }
  function lights(z, y) { var c = ['#ff4fa3', '#ffd23f', '#39c6ff', '#7dff8a', '#ff8a3d']; for (var i = 0; i < 11; i++) b('sphere', m('#000000', c[i % 5]), -9 + i * 1.8, (y || 6.2) - Math.sin(i / 10 * 3.14) * 0.5, z, 0.22, 0.22, 0.22); }
  function grid(x0, y0, nx, ny, dx, dy, fn) { for (var i = 0; i < nx; i++) for (var j = 0; j < ny; j++) fn(x0 + i * dx, y0 + j * dy, i, j); }
  function both(fn) { fn(-1); fn(1); }
  function st(l, x, z, t, d, p, at) { STA.push({ l: l, x: x, z: z, t: t, d: d, p: p }); b('torus', m('#000000', p ? '#ffd23f' : '#39c6ff'), x, 0.14, z, 1.5, 0.25, 1.5); if (at) b('box', lab(l, p ? '#ffd23f' : '#39c6ff'), at[0], at[1], at[2], 2.1, 0.5, 0.08); else { b('cylinder', m(DK), x, 1.25, z - 1, 0.07, 2.5, 0.07); b('box', lab(l, p ? '#ffd23f' : '#39c6ff'), x, 2.7, z - 1, 2.3, 0.56, 0.08); } }
  var PAL = ['#ff4fa3', '#39c6ff', '#ffd23f', '#7dff8a', '#ff8a3d', '#b98cff', '#c8322c', '#2f6fd8'];
  var R = {
    'Boots & Brims': function () {
      rug(0, 2.5, 4, 9, '#7a2a22');
      grid(-6.5, -1, 2, 3, 13, 3, function (x, z, i, j) { b('box', m('#e9e2d2'), x, 0.5, z, 1, 1, 1); var c = m(['#5a2f1c', '#111111', '#8a2a22', '#c9a06a', '#2f3f6f', '#3a1d14'][i * 3 + j], null, 0.7); b('box', c, x, 1.45, z - 0.1, 0.32, 0.9, 0.36); b('box', c, x, 1.12, z + 0.1, 0.32, 0.24, 0.8); sol(x, z, 1, 1); });
      both(function (s) { b('cylinder', m(DK), s * 3.6, 1, 6.6, 0.07, 2, 0.07); hat(s * 3.6, 2.05, 6.6, s < 0 ? '#c9a06a' : '#1a1c24'); hat(s * 3.6, 1.4, 6.6, '#f1f3f5'); });
      b('box', m('#bfe6ff', '#bfe6ff', 0.95), 8.3, 2.6, -8.8, 2, 3.6, 0.06);
      st('Your Avatar', -3.6, 1.2, 'Your avatar', 'Change how your avatar looks in Center Stage HQ.', '/avatar');
    },
    'Vinyl Barn': function () {
      grid(-6.3, -1, 2, 3, 12.6, 3, function (x, z) { b('box', m(WD), x, 0.5, z, 2.2, 1, 1.3); for (var i = 0; i < 7; i++) b('box', m(PAL[(i + (z | 0) + 8) % 8]), x - 0.9 + i * 0.3, 1.22, z, 0.06, 0.5, 1.1); sol(x, z, 2.2, 1.3); });
      both(function (s) { b('cylinder', m('#111111', null, 0.9), s * 7.4, 3.6, -8.75, 2.6, 0.06, 2.6, [90, 0, 0]); b('cylinder', m('#000000', s < 0 ? '#ffd23f' : '#ff4fa3'), s * 7.4, 3.6, -8.7, 0.9, 0.06, 0.9, [90, 0, 0]); });
      lights(3);
      st('Release Calendar', -3.4, 1.5, 'Release Calendar', 'Plan when your next song comes out.', '/release-calendar');
      st('Distribution', 3.4, 1.5, 'Music Distribution', 'Get your music out to the streaming stores.', '/distribution');
    },
    'Neon Taco': function () {
      grid(-6.8, 0, 2, 2, 13.6, 4.6, function (x, z) { booth(x, z, '#1f7a4a'); });
      both(function (s) { b('box', m('#000000', '#7dff8a'), s * 7.6, 3.2, -8.75, 0.5, 2.6, 0.08); b('box', m('#000000', '#7dff8a'), s * 7.6 - 0.7, 3.3, -8.75, 0.35, 1.1, 0.08); b('box', m('#000000', '#7dff8a'), s * 7.6 + 0.7, 3.7, -8.75, 0.35, 1.1, 0.08); });
      grid(-3, 1.33, 4, 1, 2, 0, function (x, y, i) { b('cylinder', m(['#c8322c', '#7dff8a', '#ffd23f', '#ff8a3d'][i]), x, y, -5.2, 0.5, 0.18, 0.5); });
      lights(2); lights(5.5);
    },
    'Six String Supply': function () {
      grid(-9.2, 2.4, 4, 1, 1.25, 0, function (x, y, i) { gtr(x, y, -8.7, PAL[i]); gtr(-x, y, -8.7, PAL[i + 4]); });
      amp(-7, 5.5, 2.2); amp(-7, 3, 1.2); amp(7, 5.5, 1.6); amp(7, 3, 2.2);
      b('box', m(WD), 6.6, 0.45, -0.6, 3, 0.9, 1.2); sol(6.6, -0.6, 3, 1.2);
      grid(5.5, 0.97, 5, 1, 0.55, 0, function (x, y, i) { b('box', m('#000000', PAL[i]), x, y, -0.6, 0.38, 0.12, 0.6); });
      rug(-6.6, -0.6, 3, 2.4, '#8a2a22'); stool(-6.6, -0.6, '#111111');
      st('Sound Rack', -3.4, 2.5, 'Sound Rack', 'Your sounds and tones, ready to pull into a session.', '/backstage/sound-rack');
      st('Road Case', 3.4, 2.5, 'My Road Case', 'Everything you carry to the gig, in one case.', '/road-case');
    },
    'Songwriter Lounge': function () {
      rug(-5.6, 3, 6.4, 6.4, '#4a2f7a'); sofa(-8.6, 3, '#6a4aa8', 1); sofa(-5.6, 6.2, '#6a4aa8', 0);
      b('box', m(WD), -5.4, 0.35, 3, 1.8, 0.5, 1.1); b('box', m(WH), -5.6, 0.63, 3, 0.5, 0.03, 0.7); b('box', m('#ffd23f'), -4.9, 0.63, 2.8, 0.06, 0.03, 0.5, [0, 30, 0]);
      lamp(-8.8, -0.4); lamp(8.8, -2.6, '#b98cff');
      stage(6, 4, 5, 4.4); stool(6, 4.4, '#33294a'); mic(5, 5.2, 0.6); gtr(7.6, 1.5, 3, '#c9a06a');
      b('box', m('#111111', null, 0.9), 6.4, 0.6, -1.4, 2.6, 1.2, 1.1); b('box', m(WH), 6.4, 1.22, -0.95, 2.4, 0.06, 0.3); sol(6.4, -1.4, 2.6, 1.1);
      lights(1, 6.4);
      st('Song Pitch', -3.2, -0.6, 'Song Pitch', 'Pitch your songs to artists who are looking for cuts.', '/song-pitch');
      st('Publishing Vault', 2.6, 0.2, 'Publishing Vault', 'Keep your songs, splits and paperwork in one safe place.', '/publishing-vault');
    },
    'Broadway Boot Scoot': function () {
      grid(-3, -1, 4, 4, 2, 2, function (x, z, i, j) { b('box', m('#000000', PAL[(i * 3 + j * 5) % 6]), x, 0.115, z, 1.9, 0.03, 1.9).render.material = m('#000000', PAL[(i * 3 + j * 5) % 6]); });
      b('sphere', m(SV, null, 0.98), 0, 5.6, 2, 1.1, 1.1, 1.1); b('cylinder', m(DK), 0, 6.5, 2, 0.05, 1, 0.05);
      both(function (s) { b('box', m(DK, null, 0.5), s * 8.3, 1.6, -2.6, 1.4, 3.2, 1.2); b('cylinder', m('#3a3d48'), s * 8.3, 2.3, -1.98, 0.9, 0.04, 0.9, [90, 0, 0]); b('cylinder', m('#3a3d48'), s * 8.3, 0.9, -1.98, 1.1, 0.04, 1.1, [90, 0, 0]); sol(s * 8.3, -2.6, 1.4, 1.2); b('box', m('#d9b44a'), s * 8, 0.45, 6.4, 1.8, 0.9, 1.2); b('box', m('#d9b44a'), s * 8, 1.25, 6.4, 1.2, 0.7, 1.1); sol(s * 8, 6.4, 1.8, 1.2); });
      lights(-2); lights(6);
    },
    'Hot Chicken 3050': function () {
      grid(-6.8, 0, 2, 2, 13.6, 4.6, function (x, z) { booth(x, z, '#a3261e'); });
      grid(5.6, 0, 5, 1, 0.8, 0, function (x, y, i) { b('box', m('#000000', ['#ffd23f', '#ffb03a', '#ff8a3d', '#ff5a2a', '#ff2a1a'][i]), x, 2 + i * 0.3, -8.75, 0.6, 1 + i * 0.6, 0.08); });
      grid(-8.8, 0, 3, 1, 1.1, 0, function (x, y, i) { b('cone', m('#000000', i === 1 ? '#ffd23f' : '#ff5a2a'), x, 2.6 + (i === 1 ? 0.5 : 0), -8.7, 0.9, 1.8 + (i === 1 ? 1 : 0), 0.2); });
      b('box', m(SV, null, 0.9), -2.6, 1.5, -5.2, 1.6, 0.6, 1); b('box', m('#000000', '#ff8a3d'), -2.6, 1.5, -4.68, 1.3, 0.3, 0.03);
      lights(2.3);
    },
    'Hat Bar': function () {
      both(function (s) { grid(s * 5.9, 2.2, 4, 2, s * 1.15, 1.5, function (x, y, i, j) { hat(x, y, -8.7, ['#c9a06a', '#1a1c24', '#f1f3f5', '#8a2a22', '#5a3d8a', '#2f6fd8', '#7a5a3a', '#ff4fa3'][i + j * 4], 1); }); });
      grid(-3, 0, 4, 1, 2, 0, function (x) { stool(x, -3.7, '#5a3d8a'); });
      grid(-6.4, 1, 2, 2, 12.8, 3.8, function (x, z, i, j) { b('cylinder', m(SV, null, 0.8), x, 0.8, z, 0.08, 1.6, 0.08); b('sphere', m('#e9d7c2'), x, 1.75, z, 0.5, 0.6, 0.5); hat(x, 2.02, z, PAL[i * 2 + j + 2]); });
      b('box', m(SV, null, 0.9), 2.6, 1.6, -5.2, 0.7, 0.8, 0.7); b('sphere', m('#ffffff', '#ffffff'), 2.6, 2.3, -5.2, 0.5, 0.5, 0.5).render.material = m('#dfe9f2', null, 0.2);
      st('Merch Studio', -3.4, 2.8, 'Design your own hat', 'Put your own art on a hat in the Merch Studio.', '/merch-studio');
    },
    'Steel Guitar Saloon': function () {
      stage(6, 3.6, 6, 5.4); b('box', m(SV, null, 0.9), 6, 1.5, 4, 1.8, 0.14, 0.55); grid(5.2, 0, 2, 2, 1.6, 0.4, function (x, y, i, j) { b('cylinder', m(SV, null, 0.8), x, 1.05, 3.8 + j * 0.4, 0.05, 0.9, 0.05); });
      b('box', m('#000000', '#ffd23f'), 6, 1.58, 4, 1.6, 0.02, 0.06); stool(6, 3, '#4a2a22'); mic(4.2, 5, 0.6); b('box', m(DK), 8.2, 1.2, 2, 1.2, 1.2, 0.7);
      grid(-3, 0, 4, 1, 2, 0, function (x) { stool(x, -3.7, '#8a2a22'); });
      tbl(-6.4, 0.6, WD); tbl(-6.4, 4.6, WD);
      both(function (s) { b('cylinder', m('#7a5230'), -8.6, 0.7, s * 4.4 + 2.2 > 0 ? 7 : -2.6, 1.2, 1.4, 1.2); });
      b('torus', m('#8a5a3a'), -7.4, 4, -8.75, 2.6, 0.5, 2.6, [90, 0, 0]);
      lights(0.6);
      st('Booking Agent', -3, 2.6, 'Booking Agent', 'Find rooms to play and send your booking pitch.', '/booking-agent');
      st('Set Lists', -3, 6.2, 'Set Lists', 'Build tonight\u2019s set list and take it on stage.', '/set-lists');
    },
    'Moon Pie Diner': function () {
      grid(-8, -2, 9, 5, 2, 2, function (x, z, i, j) { if ((i + j) % 2) b('box', m('#20242c', null, 0.7), x, 0.112, z, 2, 0.02, 2); });
      grid(-6.8, 0, 2, 2, 13.6, 4.6, function (x, z) { booth(x, z, '#2f8fd0'); });
      grid(-3, 0, 4, 1, 2, 0, function (x) { stool(x, -3.7, '#c8322c'); });
      b('sphere', m('#000000', '#fff3c4'), -7, 4.6, -9.3, 3, 3, 3);
      b('box', m('#bfe6ff', null, 0.95), 2.6, 1.6, -5.2, 1.6, 0.7, 0.9); grid(2.1, 1.4, 3, 1, 0.5, 0, function (x, y) { b('cylinder', m('#5a3a26'), x, y, -5.2, 0.36, 0.14, 0.36); });
      b('box', m('#8a2a22', null, 0.7), 8.8, 1.1, 7, 1.3, 2.2, 0.9); b('cylinder', m('#000000', '#ffd23f'), 8.8, 2.2, 7, 1.3, 0.9, 1.3, [90, 0, 0]); b('box', m('#000000', '#39c6ff'), 8.8, 1.2, 6.53, 0.9, 1, 0.03);
    },
    'Ville Hotel': function () {
      both(function (s) { var x = s * 7; b('box', m(WD), x, 0.3, 2.6, 3.2, 0.6, 5.2); b('box', m(WH), x, 0.72, 2.6, 3, 0.3, 5); b('box', m('#ffd23f'), x, 0.9, 3.8, 3.02, 0.08, 2.6); b('box', m(WH), x, 1, 0.6, 2, 0.25, 0.8); b('box', m('#3b4660'), x, 1.2, -0.1, 3.4, 2.4, 0.2); sol(x, 2.6, 3.2, 5.4); b('box', m(WD), x - s * 2.4, 0.4, 0.5, 0.9, 0.8, 0.9); b('sphere', m('#000000', '#ffe2a8'), x - s * 2.4, 1.1, 0.5, 0.45, 0.5, 0.45); });
      rug(0, 2.5, 3.4, 9, '#7a1f2a');
      grid(-2.5, 2.6, 6, 2, 1, 0.7, function (x, y) { b('box', m('#000000', '#ffd23f'), x, y, -8.75, 0.16, 0.36, 0.05); });
      b('box', m('#c9a04a', null, 0.9), 3.4, 0.2, 6.4, 2, 0.12, 1); both(function (s) { b('cylinder', m('#c9a04a', null, 0.9), 3.4 + s * 0.9, 1.1, 6.4, 0.06, 2, 0.06); }); b('cylinder', m('#c9a04a', null, 0.9), 3.4, 2.1, 6.4, 0.06, 1.9, 0.06, [0, 0, 90]); b('box', m('#8a2a22'), 3.1, 0.6, 6.4, 0.9, 0.7, 0.6); b('box', m('#2f3f6f'), 3.9, 0.5, 6.4, 0.6, 0.5, 0.7);
      plant(-9.3, 7); plant(9.3, 7);
    },
    'Post Office': function () {
      both(function (s) { grid(s * 5.6, 1.6, 5, 4, s * 0.95, 0.8, function (x, y) { b('box', m('#b58a3a', null, 0.85), x, y, -8.75, 0.8, 0.66, 0.1); b('sphere', m('#000000', '#ffd23f'), x, y, -8.68, 0.12, 0.12, 0.05); }); });
      b('box', m(WD), -6.6, 0.45, 1, 3, 0.9, 1.6); sol(-6.6, 1, 3, 1.6); grid(-7.5, 0.93, 4, 2, 0.6, 0, function (x, y, i, j) { b('box', m(WH), x, y + j * 0.03, 1 + (i % 2) * 0.3 - 0.2, 0.5, 0.03, 0.34, [0, i * 17, 0]); });
      [[-7, 5.5, 1.4], [-5.6, 5.9, 0.9], [-6.8, 5.6, 0.8, 1.4], [7, 5.4, 1.5], [7, 5.4, 1, 1.5], [7.4, 1.4, 1.2], [5.9, 1.8, 0.8]].forEach(function (q) { b('box', m(q[3] ? '#b58a5a' : '#a3764a'), q[0], (q[3] || 0) + q[2] / 2, q[1], q[2], q[2], q[2]); b('box', m('#e9d7b0'), q[0], (q[3] || 0) + q[2] + 0.01, q[1], 0.18, 0.02, q[2]); });
      sol(-6.6, 5.6, 2.6, 1.6); sol(7, 5.4, 1.5, 1.5); sol(6.9, 1.5, 2.6, 1.4);
      b('box', m('#2f6fd8', null, 0.7), 3.4, 0.7, 6.8, 0.9, 1.4, 0.8); b('cylinder', m('#2f6fd8', null, 0.7), 3.4, 1.4, 6.8, 0.9, 0.8, 0.9, [90, 0, 0]); b('box', m(DK), 3.4, 1.25, 7.21, 0.6, 0.08, 0.02);
      st('Messages', -3.2, 3, 'Messages', 'Your messages with bands, venues and fans.', '/messages');
      st('The Feed', 3.2, 2.4, 'The Feed', 'See what everybody in Center Stage HQ is posting.', '/feed');
    },
    'Studio Row': function () {
      var CY = '#39c6ff', OR = '#ff8a3d', NV = m('#0b1430', null, 0.5);
      b('box', NV, 0, 3.5, -8.82, 21.6, 7, 0.06); b('box', NV, 0, 0.113, -0.5, 21.6, 0.02, 17);
      [[0, -8.6, 21.4, 0.1], [0, 8.4, 21.4, 0.1]].forEach(function (q) { b('box', m('#000000', CY), q[0], 0.14, q[1], q[2], 0.04, q[3]); b('box', m('#000000', OR), q[0], 6.95, q[1], q[2], 0.04, q[3]); });
      grid(-7, 0, 3, 1, 7, 0, function (x) { b('box', m('#000000', CY), x, 6.95, 0, 0.12, 0.04, 16); });
      var fad = tx(function (g) { g.fillStyle = '#0b1430'; g.fillRect(0, 0, 512, 96); for (var i = 0; i < 24; i++) { g.fillStyle = '#16244a'; g.fillRect(10 + i * 21, 10, 6, 76); g.fillStyle = i % 5 ? '#39c6ff' : '#ff8a3d'; g.fillRect(6 + i * 21, 20 + ((i * 37) % 50), 14, 10); } }, 512, 96, 1.6);
      b('box', fad, 0, 1.42, -5, 7.6, 0.06, 1.3, [16, 0, 0]);
      grid(-2.7, 0, 3, 1, 2.7, 0, function (x, y, i) { b('box', tx(function (g) { g.fillStyle = '#07101f'; g.fillRect(0, 0, 256, 128); g.strokeStyle = i === 1 ? '#ff8a3d' : '#39c6ff'; g.lineWidth = 3; g.beginPath(); for (var k = 0; k < 256; k += 4) g.lineTo(k, 64 + Math.sin(k * (0.06 + i * 0.03)) * (18 + 20 * Math.sin(k * 0.021 + i))); g.stroke(); g.fillStyle = '#39c6ff'; for (var q = 0; q < 12; q++) g.fillRect(8 + q * 20, 118 - ((q * 29 + i * 13) % 26), 12, 6); }, 256, 128, 1.8), x, 2.7, -6.4, 2.5, 1.4, 0.08, [-8, 0, 0]); });
      both(function (s) { b('box', m(DK, null, 0.5), s * 4.9, 2.2, -5.6, 1, 1.5, 0.9); b('cylinder', m('#000000', OR), s * 4.9, 2.4, -5.13, 0.6, 0.03, 0.6, [90, 0, 0]); b('cylinder', m('#3a3d48'), s * 4.9, 1.8, -5.13, 0.3, 0.03, 0.3, [90, 0, 0]); b('box', m(DK), s * 4.9, 0.75, -5.6, 0.3, 1.5, 0.3); });
      b('box', m(DK, null, 0.6), 0, 0.5, -2.9, 1, 0.2, 1); b('box', m('#16244a'), 0, 1.1, -2.5, 1, 1.2, 0.2); b('cylinder', m(SV), 0, 0.25, -2.9, 0.12, 0.5, 0.12);
      var tabs = [['VOCAL', -7.4, -1.6], ['AMP', -7.4, 1.6], ['BEATS', -7.4, 4.8, '/backstage/beat-machine'], ['SONG', 7.4, -1.6], ['CLUB', 7.4, 1.6], ['STUDIO', 7.4, 4.8, '/backstage/demo-studio'], ['MASTER', 3.6, 6.4]];
      var why = { VOCAL: 'Vocal sound, tuning and the pitch graph.', AMP: 'Guitar amps, cabs and tones.', BEATS: 'Build drum beats in the Beat Machine.', SONG: 'Build the song around your idea.', CLUB: 'Club remixes and the DJ Booth.', STUDIO: 'Record and build your track in Center Stage Studio.', MASTER: 'The mix and master board for the whole song.' };
      tabs.forEach(function (t, i) {
        var x = t[1], z = t[2], s = x < 0 ? 1 : -1, w = i === 6;
        b('box', m('#101a36', null, 0.6), x, 0.9, z, 1.5, 1.8, 0.8); b('box', m('#000000', i % 2 ? OR : CY), x, 1.84, z, 1.5, 0.04, 0.8);
        b('box', m('#000000', CY), x, 1.25, z + 0.41, 1.2, 0.6, 0.02); grid(x - 0.45, 0.6, 4, 1, 0.3, 0, function (kx, ky) { b('cylinder', m(SV, null, 0.9), kx, ky, z + 0.42, 0.16, 0.05, 0.16, [90, 0, 0]); });
        sol(x, z, 1.5, 0.8);
        st(t[0], w ? x : x + s * 2.1, w ? z - 1.9 : z, t[0], why[t[0]] + (t[3] ? '' : ' This tab of the Center Stage plugin is not open in the app yet.'), t[3], [x, 2.25, z]);
      });
      mic(-8.6, -0.6); amp(-8.8, 2.9, 1.2); b('cylinder', m('#8a2a22', null, 0.8), -8.7, 0.5, 6.3, 1.2, 0.8, 1.2); b('cylinder', m(WH), -8.7, 0.92, 6.3, 1.15, 0.03, 1.15);
      st('Center Stage Studio', -3.4, 6.2, 'Center Stage Studio', 'Open your studio: record, build tracks and finish songs.', '/backstage/demo-studio');
    },
    'Rocket Diner': function () {
      var x = -6.6, z = 3.2; b('cylinder', m(DK), x, 0.3, z, 2.2, 0.6, 2.2); b('cone', m('#000000', '#ff8a3d'), x, 1, z, 1, 1.2, 1).setLocalEulerAngles(180, 0, 0); b('cylinder', m(WH, null, 0.8), x, 3, z, 1.5, 3.2, 1.5); b('cone', m('#c8322c', null, 0.7), x, 5.3, z, 1.5, 1.5, 1.5); b('sphere', m('#000000', '#39c6ff'), x, 3.6, z + 0.7, 0.6, 0.6, 0.25);
      [0, 120, 240].forEach(function (a) { var r = a * 0.01745; b('box', m('#c8322c', null, 0.7), x + Math.sin(r) * 0.95, 1.9, z + Math.cos(r) * 0.95, 0.12, 1.4, 0.9, [0, a, 0]); }); sol(x, z, 2.2, 2.2);
      booth(6.8, 0, '#ff4fa3'); booth(6.8, 4.6, '#ff4fa3'); tbl(-6.8, -1, WH);
      grid(-3, 0, 4, 1, 2, 0, function (sx) { stool(sx, -3.7, '#ff4fa3'); });
      for (var i = 0; i < 16; i++) b('sphere', m('#000000', i % 3 ? '#ffffff' : '#ffd23f'), -9 + (i * 7.3) % 18, 6.7, -3 + (i * 4.1) % 11, 0.14, 0.14, 0.14);
    },
    'Strike City Bowl': function () {
      [-7.7, -5.3, 5.3, 7.7].forEach(function (x, i) {
        b('box', m('#c9a06a', null, 0.85), x, 0.14, 1.6, 2, 0.06, 10.4); both(function (s) { b('box', m('#000000', i % 2 ? '#ff4fa3' : '#7dff8a'), x + s * 1.05, 0.18, 1.6, 0.08, 0.05, 10.4); });
        for (var p = 0; p < 6; p++) { var r = p < 3 ? 0 : p < 5 ? 1 : 2, c = p < 3 ? p : p < 5 ? p - 3 : 0; b('cylinder', m(WH, null, 0.8), x + (c - (2 - r) / 2) * 0.4, 0.42, -3 + r * 0.36, 0.16, 0.5, 0.16); }
        b('sphere', m(PAL[i + 1], null, 0.95), x, 0.36, 5.6 - i * 0.5, 0.42, 0.42, 0.42);
        b('box', tx(function (g) { g.fillStyle = '#07101f'; g.fillRect(0, 0, 128, 64); g.fillStyle = i % 2 ? '#ff4fa3' : '#7dff8a'; g.font = '900 22px Arial'; g.textAlign = 'center'; g.fillText('LANE ' + (i + 1), 64, 26); g.fillStyle = '#fff'; g.fillText(['X  9/', '7-  X', 'X  X', '8/  6'][i], 64, 52); }, 128, 64), x, 3.5, -3.7, 2, 1, 0.08);
      });
      both(function (s) { b('box', m(DK), s * 6.5, 1.5, -4.1, 4.6, 3, 0.3); sol(s * 6.5, 1.4, 4.7, 10.6); b('box', m('#3a3f52'), s * 3.6, 0.4, 6.9, 0.9, 0.8, 1.8); grid(0, 0, 3, 1, 0, 0, function (q, y, k) { b('sphere', m(PAL[k + (s > 0 ? 3 : 0)], null, 0.95), s * 3.6, 0.98, 6.3 + k * 0.6, 0.42, 0.42, 0.42); }); });
      st('Bowl a Game', -2.4, 2.6, 'Bowling', 'Ten frames on a neon lane, scored the real way.', '/dashboard?arcade=bowling');
    },
    'Band Aid Clinic': function () {
      b('box', m(SV, null, 0.8), 6.6, 0.45, 2.4, 2.2, 0.5, 4.6); b('box', m(WH), 6.6, 0.8, 2.4, 2.1, 0.25, 4.5); b('box', m('#bfe6ff'), 6.6, 1, 0.8, 1.4, 0.2, 0.8); sol(6.6, 2.4, 2.2, 4.6);
      b('cylinder', m(SV, null, 0.9), 8.4, 1.2, 0.6, 0.05, 2.4, 0.05); b('box', m('#bfe6ff', null, 0.9), 8.4, 2.2, 0.6, 0.3, 0.5, 0.12);
      b('box', m('#7dd6c0'), 4.6, 1.3, 2.4, 0.08, 2.2, 4.4); b('box', m(SV), 4.6, 0.1, 2.4, 0.5, 0.1, 0.5);
      grid(0, -1.6, 1, 4, 0, 1.5, function (q, z) { b('box', m('#2fa88a'), -8.9, 0.5, z, 1, 0.15, 1); b('box', m('#2fa88a'), -9.35, 1, z, 0.12, 1, 1); b('box', m(SV), -8.9, 0.25, z, 0.8, 0.5, 0.08); });
      b('box', m(WD), -8.8, 0.3, 4.9, 1.2, 0.5, 1); b('box', m(PAL[1]), -8.8, 0.58, 4.9, 0.5, 0.04, 0.7); plant(-9.2, 6.9);
      b('box', m(WH), 8.6, 1.4, -2.8, 1.4, 2.8, 0.8); b('box', m('#000000', '#ff3040'), 8.6, 2.1, -2.38, 0.6, 0.2, 0.02); b('box', m('#000000', '#ff3040'), 8.6, 2.1, -2.38, 0.2, 0.6, 0.02);
      b('box', tx(function (g) { g.fillStyle = '#07101f'; g.fillRect(0, 0, 256, 64); g.strokeStyle = '#7dff8a'; g.lineWidth = 3; g.beginPath(); for (var k = 0; k < 256; k += 2) { var p = k % 64; g.lineTo(k, 36 - (p > 26 && p < 30 ? 22 : p >= 30 && p < 34 ? -16 : 0)); } g.stroke(); }, 256, 64), -6, 3.4, -8.75, 4, 1, 0.06);
      st('Band Aid', -3.4, 2.6, 'Band Aid', 'Need a player or a sub? Post it here and get your band covered.', '/band-aid');
    },
    'Tour Bus Depot': function () {
      var x = -6.4, z = 2.4; b('box', m('#d9dde2', null, 0.85), x, 1.9, z, 2.8, 2.8, 9.6); b('box', m('#12141a', null, 0.9), x, 2.4, z, 2.84, 0.9, 8.6); b('box', m('#000000', '#ffd23f'), x, 1.35, z, 2.86, 0.14, 9.62); b('box', m('#12141a', null, 0.9), x, 2.3, z + 4.82, 2.5, 1.3, 0.05);
      both(function (s) { b('sphere', m('#000000', '#fff6c8'), x + s * 0.95, 1, z + 4.82, 0.4, 0.3, 0.1); [-3, 3].forEach(function (o) { b('cylinder', m('#111111'), x + s * 1.3, 0.55, z + o, 1.1, 0.4, 1.1, [0, 0, 90]); }); });
      b('box', m('#000000', '#39c6ff'), x, 2.95, z + 4.84, 1.6, 0.3, 0.03); sol(x, z, 2.8, 9.6);
      [[6.6, 5.4, 1.8, 1.1], [7.4, 2.6, 1.4, 1.5], [5.7, 1.2, 1.1, 0.8], [8, 0.2, 1, 1.9]].forEach(function (q) { b('box', m('#15161c', null, 0.6), q[0], q[3] / 2, q[1], q[2], q[3], 1.1); b('box', m(SV, null, 0.9), q[0], q[3] + 0.02, q[1], q[2] + 0.04, 0.05, 1.14); b('box', m(SV, null, 0.9), q[0], q[3] / 2, q[1] + 0.56, q[2] * 0.3, 0.14, 0.03); sol(q[0], q[1], q[2], 1.1); });
      b('box', tx(function (g) { g.fillStyle = '#07101f'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#ffd23f'; g.setLineDash([8, 6]); g.lineWidth = 3; g.beginPath(); var P = [[26, 96], [70, 40], [120, 78], [170, 30], [226, 70]]; P.forEach(function (p) { g.lineTo(p[0], p[1]); }); g.stroke(); P.forEach(function (p, i) { g.fillStyle = i ? '#39c6ff' : '#ff4fa3'; g.beginPath(); g.arc(p[0], p[1], 7, 0, 7); g.fill(); }); g.fillStyle = '#fff'; g.font = '900 16px Arial'; g.fillText('TOUR ROUTE', 12, 20); }, 256, 128), 6.6, 3.4, -8.75, 5.4, 2.7, 0.06);
      grid(2.6, 0, 1, 3, 0, 2.6, function (q, zz, i, j) { b('cone', m('#ff8a3d'), -4.2, 0.45, -1.4 + j * 3.6, 0.5, 0.8, 0.5); });
      st('Calendar', 3, 3.8, 'Calendar', 'Your shows, load-ins and days off.', '/calendar');
      st('Show Tools', 3, 0, 'Show Tools', 'Everything you need on show day.', '/show-tools');
    },
    'Volt Up Charging': function () {
      grid(-6.6, 0, 2, 2, 13.2, 4.6, function (x, z, i, j) { b('box', m('#101826', null, 0.7), x, 1.3, z, 0.9, 2.6, 0.6); b('box', m('#000000', '#39c6ff'), x, 1.9, z + 0.31, 0.6, 0.8, 0.02); b('box', m('#000000', '#7dff8a'), x, 1.1, z + 0.31, 0.6, 0.12 + 0.12 * (i + j), 0.02); b('box', m('#000000', '#39c6ff'), x, 2.62, z, 0.92, 0.05, 0.62); b('torus', m('#000000', '#39c6ff'), x, 0.14, z + 1.7, 2.2, 0.3, 2.2); b('cylinder', m(DK), x + 0.5, 0.8, z + 0.8, 0.06, 1.7, 0.06, [50, 0, 12]); sol(x, z, 0.9, 0.6); });
      both(function (s) { grid(s * 5.6, 1.8, 5, 3, s * 0.95, 1.1, function (x, y, i, j) { b('box', m('#16202e'), x, y, -8.75, 0.8, 0.95, 0.08); b('box', m('#000000', (i + j * 2) % 5 ? '#7dff8a' : '#ffd23f'), x, y - 0.35 + ((i * 3 + j * 5) % 4 + 1) * 0.09, -8.7, 0.6, ((i * 3 + j * 5) % 4 + 1) * 0.18, 0.03); }); });
      lights(2.4, 6.4);
    },
    'Pop-Up Market': function () {
      grid(-6.6, 0, 2, 2, 13.2, 4.8, function (x, z, i, j) {
        var c = PAL[i * 2 + j]; b('box', m(WD), x, 0.45, z, 2.8, 0.9, 1.4); sol(x, z, 2.8, 1.4);
        grid(x - 1.35, 0, 2, 2, 2.7, 1.6, function (px, q, a, k) { b('cylinder', m(SV, null, 0.8), px, 1.3, z - 0.8 + k * 1.6, 0.07, 2.6, 0.07); });
        for (var s = 0; s < 5; s++) b('box', m(s % 2 ? WH : c), x - 1.28 + s * 0.64, 2.65, z, 0.64, 0.1, 2);
        for (var q = 0; q < 4; q++) b(q % 2 ? 'box' : 'cylinder', m(PAL[(q * 3 + i + j * 2) % 8]), x - 1 + q * 0.66, 1.1, z, 0.4, 0.4, 0.4);
      });
      lights(-1.6); lights(2.4); lights(6.4);
      b('box', m('#a3764a'), -2.6, 0.4, 6.9, 0.9, 0.8, 0.9); b('box', m('#a3764a'), 2.8, 0.3, 7, 0.7, 0.6, 0.7);
      st('Storefront', -3.3, 2.4, 'Your storefront', 'See your own store the way fans see it.', '/storefront');
      st('Designs', 3.3, 2.4, 'Designs', 'Your saved designs, ready to put on merch.', '/designs');
    }
  };
  // UI
  var ui = document.createElement('div'); ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;font-family:-apple-system,Arial,sans-serif;z-index:7;user-select:none;-webkit-user-select:none'; document.body.appendChild(ui);
  var btn = document.createElement('div'); btn.style.cssText = 'position:absolute;pointer-events:auto;right:10px;bottom:94px;background:#ffd23f;color:#111;border-radius:12px;padding:10px 14px;font-weight:800;font-size:16px;display:none'; ui.appendChild(btn);
  var card = document.createElement('div'); card.style.cssText = 'position:absolute;pointer-events:auto;left:50%;top:50%;transform:translate(-50%,-50%);width:min(88vw,360px);background:#0f1320;color:#fff;border:1px solid #39c6ff;border-radius:16px;padding:16px;display:none'; ui.appendChild(card);
  btn.addEventListener('pointerdown', function (e) {
    e.stopPropagation(); e.preventDefault(); if (!near) return;
    card.innerHTML = '<div style="font-size:10px;font-weight:800;letter-spacing:1px;color:#39c6ff">' + cur.n.toUpperCase() + ' &middot; CENTER STAGE HQ</div><div style="font-size:22px;font-weight:900;margin:6px 0">' + near.t + '</div><div style="font-size:14px;line-height:1.45;opacity:.9">' + near.d + '</div>' + (near.p ? '<a href="' + APP + near.p + '" target="_blank" rel="noopener" style="display:block;margin-top:14px;text-align:center;padding:12px;border-radius:10px;font-weight:900;background:#ffd23f;color:#111;text-decoration:none">Open in the CSHQ app</a><div style="font-size:11px;opacity:.65;margin-top:8px">Opens the real page in the Center Stage HQ app in a new tab. Close that tab to come back here.</div>' : '') + '<div data-x="1" style="margin-top:10px;text-align:center;padding:9px;border-radius:10px;font-weight:800;background:#39c6ff;color:#04121c">Back to the room</div>';
    card.style.display = 'block';
  });
  card.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
  card.addEventListener('click', function (e) { if (e.target.dataset.x) card.style.display = 'none'; });
  function inS(r, x, z) { for (var i = 0; i < r.S.length; i++) { var q = r.S[i]; if (x > r.x + q[0] && x < r.x + q[1] && z > r.z + q[2] && z < r.z + q[3]) return true; } return false; }
  app.on('update', function () {
    if (!v) { v = window.__v; world = app.root.findByName('VilleWorld'); if (!v || !world) { v = null; return; } }
    var P = v.P, r = P.room, lb = '';
    if (r && R[r.n]) {
      if (!done[r.n]) {
        world.children.forEach(function (c) { if (c.children.length >= 40) { var p = c.children[0].getLocalPosition(); if (Math.abs(p.x - r.x) < 0.5 && Math.abs(p.z - r.z) < 0.5) for (var i = 40; i < c.children.length; i++) c.children[i].enabled = false; } });
        G = new pc.Entity(); world.addChild(G); G.setLocalPosition(r.x, 0, r.z); SOL = []; STA = [];
        try { R[r.n](); } catch (e) { window.__err && window.__err.push('room ' + r.n + ': ' + e.message); }
        done[r.n] = { S: SOL, T: STA, x: r.x, z: r.z, n: r.n };
      }
      if (cur !== done[r.n]) { cur = done[r.n]; lx = P.x; lz = P.z; }
      if (inS(cur, P.x, P.z) && !inS(cur, lx, lz)) { P.x = lx; P.z = lz; P.goal = null; }
      lx = P.x; lz = P.z; near = null;
      if (card.style.display === 'none') { var best = 2.1; cur.T.forEach(function (s) { var d = Math.hypot(P.x - cur.x - s.x, P.z - cur.z - s.z); if (d < best) { best = d; near = s; } }); if (near) lb = (near.p ? 'Open ' : 'About ') + near.l; }
    } else { cur = null; near = null; if (card.style.display !== 'none') card.style.display = 'none'; }
    if (lb !== btn.lab) { btn.lab = lb; btn.style.display = lb ? 'block' : 'none'; btn.textContent = lb; }
  });
})();
