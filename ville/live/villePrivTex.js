// PRIVATE SCRATCH ONLY. Never commit or publish.
// GPU-compressed textures. The textured models have a second copy under models/k/ whose pictures are KTX2 (Basis Universal):
// the phone keeps them compressed in graphics memory (4 or 8 bits a pixel instead of 32) and no longer builds their smaller
// copies itself. This script only redirects the download: every model keeps its name, nodes and materials.
//   on by default where the device has ASTC or ETC2 (phones and tablets); ?ktx=on forces it (desktop S3TC), ?ktx=off uses the
//   original files. If a compressed copy fails or takes too long, the original file loads instead and that is recorded.
// Decoder: Basis Universal transcoder (Apache 2.0, Binomial LLC) as shipped with the PlayCanvas engine examples, in lib/basis/.
// Must load before the scripts that fetch the models.
(function () {
  if (window.__vtex) return;
  var app = pc.app || pc.AppBase.getApplication(), dev = app.graphicsDevice, Q = location.search;
  var LIVE = window.__VL || 'https://raw.githubusercontent.com/cscbuilders/client-sites/ville/ville/live/', LIB = LIVE + 'lib/basis/';
  var GLB = ["broadway/block.glb", "broadway/homes.glb", "private/dock.glb", "private/corner.glb", "private/interior.glb", "private/ville_brick_corner_LOD1.glb", "private/ville_bus_shop_LOD0.glb", "private/ville_bus_shop_LOD1.glb", "private/ville_bus_shop_LOD2.glb", "private/ville_cottage_LOD0.glb", "private/ville_cottage_LOD1.glb", "private/ville_cottage_LOD2.glb", "private/ville_trailer_LOD0.glb", "private/ville_trailer_LOD1.glb", "private/ville_trailer_LOD2.glb", "private/people/male-street.glb", "private/people/female-street.glb", "private/dolly/dolly.glb", "private/dolly/dolly_far.glb"], TEX = {"private/people/male-1-512.jpg": "private/people/male-1-512.ktx2", "private/people/male-2-512.jpg": "private/people/male-2-512.ktx2", "private/people/male-3-512.jpg": "private/people/male-3-512.ktx2", "private/people/female-1-512.jpg": "private/people/female-1-512.ktx2", "private/people/female-2-512.jpg": "private/people/female-2-512.ktx2", "private/people/female-3-512.jpg": "private/people/female-3-512.ktx2", "private/people/male-normal.jpg": "private/people/male-normal.ktx2", "private/people/female-normal.jpg": "private/people/female-normal.ktx2"};
  var has = { astc: !!dev.extCompressedTextureASTC, etc2: !!dev.extCompressedTextureETC, s3tc: !!dev.extCompressedTextureS3TC };
  var st = window.__vtex = { on: false, why: '', has: has, swapped: [], failed: [], broken: false, wait: 30000 };
  if (/[?&]ktx=off/.test(Q)) st.why = 'switched off';
  else if (typeof pc.basisInitialize !== 'function' || typeof WebAssembly !== 'object' || typeof Worker !== 'function') st.why = 'no decoder support';
  else if (has.astc || has.etc2) { st.on = true; st.why = has.astc ? 'astc' : 'etc2'; }
  else if (/[?&]ktx=on/.test(Q) && has.s3tc) { st.on = true; st.why = 's3tc (forced)'; }
  else st.why = 'no phone-class compressed formats here';
  function rel(u) { var s = String(u).split('?')[0], i = s.lastIndexOf('/models/'); return i < 0 ? null : [s.slice(0, i + 8), s.slice(i + 8)]; }
  // the compressed copy's address for a model, or null when there is none or the switch is off
  st.url = function (u) { var r = rel(u); return st.on && !st.broken && r && r[1].indexOf('k/') !== 0 && GLB.indexOf(r[1]) >= 0 ? r[0] + 'k/' + r[1] : null; };
  st.tex = function (u) { var r = rel(u); return st.on && !st.broken && r && TEX[r[1]] ? r[0] + 'k/' + TEX[r[1]] : u; };
  st.note = function (u, e) { st.failed.push(String(u).split('/models/').pop() + ': ' + e); if (st.failed.length >= 2) st.broken = true; };
  st.is = function (t) { return !!(t && (t._compressed || (pc.isCompressedPixelFormat && pc.isCompressedPixelFormat(t.format)))); };
  if (!st.on) return;
  try { pc.basisInitialize({ glueUrl: LIB + 'basis.wasm.js', wasmUrl: LIB + 'basis.wasm.wasm', fallbackUrl: LIB + 'basis.js', lazyInit: true, numWorkers: 1 }); }
  catch (e) { st.on = false; st.why = 'decoder: ' + e.message; return; }
  var h = app.loader.getHandler('container'), load0 = h.load;
  h.load = function (url, cb, asset) {
    var u = typeof url === 'string' ? url : url.load, k = st.url(u), done = false, timer;
    if (!k) return load0.call(h, url, cb, asset);
    function back(why) { if (done) return; done = true; clearTimeout(timer); st.note(k, why); load0.call(h, url, cb, asset); }
    timer = setTimeout(function () { back('timed out'); }, st.wait);
    try {
      load0.call(h, { load: k, original: k }, function (err, res) {
        if (err) return back(err); if (done) return; done = true; clearTimeout(timer); st.swapped.push(k.split('/models/k/').pop()); cb(null, res);
      }, asset);
    } catch (e) { back(e.message); }
  };
})();
