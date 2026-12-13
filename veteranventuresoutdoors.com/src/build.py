#!/usr/bin/env python3
"""Build a client store preview.
Usage: python3 build.py <template.html> <art_block.js> <garments.json> <out/index.html>
Replaces __ART__ with the art/collection code and __IMGS__ with the garment cut-outs."""
import json, sys
t, a, g, out = sys.argv[1:5]
html = open(t).read()
assert '__ART__' in html and '__IMGS__' in html, 'template is missing placeholders'
imgs = json.load(open(g))
open(out, 'w').write(html.replace('__ART__', open(a).read()).replace('__IMGS__', json.dumps(imgs)))
print('built', out)
