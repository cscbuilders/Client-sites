#!/usr/bin/env python3
"""Build a client store preview.
Usage: python3 build.py <template.html> <art_block.js> <garments.json> <out/index.html> [logos_dir]
Replaces __ART__ with the art/collection code, __IMGS__ with the garment cut-outs, and (optional) __LOGOS__ with a {name: dataURL} map of the PNGs in logos_dir."""
import json, sys, base64, glob, os
t, a, g, out = sys.argv[1:5]
html = open(t).read()
assert '__ART__' in html and '__IMGS__' in html, 'template is missing placeholders'
imgs = json.load(open(g))
art = open(a).read()
if len(sys.argv) > 5:
    logos = {os.path.basename(f)[:-4]: 'data:image/png;base64,' + base64.b64encode(open(f, 'rb').read()).decode() for f in glob.glob(sys.argv[5] + '/*.png')}
    art = art.replace('__LOGOS__', json.dumps(logos))
os.makedirs(os.path.dirname(out) or '.', exist_ok=True)
open(out, 'w').write(html.replace('__ART__', art).replace('__IMGS__', json.dumps(imgs)))
print('built', out)
