#!/usr/bin/env python3
"""Build: python3 build.py template.html art_block.js garments.json brand.json out/index.html"""
import json, sys
t, a, g, br, out = sys.argv[1:6]
html = open(t).read()
for k in ('__ART__','__IMGS__','__BRAND__'): assert k in html, k
html = html.replace('__ART__', open(a).read()+'\n'+open(a.replace('art_block.js','art_bold.js')).read()).replace('__IMGS__', json.dumps(json.load(open(g)))).replace('__BRAND__', json.dumps(json.load(open(br))))
open(out, 'w').write(html); print('built', out, len(html)//1024, 'KB')
