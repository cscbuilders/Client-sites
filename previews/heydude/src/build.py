#!/usr/bin/env python3
"""Build a client store preview.
Usage: python3 build.py <template.html> <art_block.js> <garments.json> <out/index.html>
Replaces __ART__ with the art/collection code and __IMGS__ with the garment cut-outs.
If profile.json (CSHQ client profile data, same shape as the app's brand_profiles/storefronts)
sits next to the output, it also fills __PROFILE__ / __SHEETJS__ and builds menu.html and
menu-print.html from src/menu.html and src/menu-print.html."""
import json, os, sys
t, a, g, out = sys.argv[1:5]
src = os.path.dirname(os.path.abspath(t))
outdir = os.path.dirname(os.path.abspath(out))
html = open(t).read()
assert '__ART__' in html and '__IMGS__' in html, 'template is missing placeholders'
prof_path = os.path.join(outdir, 'profile.json')
prof = json.dumps(json.load(open(prof_path)), ensure_ascii=False) if os.path.exists(prof_path) else None
sheet_path = os.path.join(src, 'menu_sheet.js')
sheet = open(sheet_path).read() if os.path.exists(sheet_path) else ''
ins_path = os.path.join(src, 'instock.html')
ins = open(ins_path).read() if os.path.exists(ins_path) else None
def fill(h):
    if ins: h = h.replace('__INSTOCK__', ins)
    if prof: h = h.replace('__PROFILE__', prof.replace('</', '<\\/'))
    return h.replace('__SHEETJS__', sheet)
imgs = json.load(open(g))
open(out, 'w').write(fill(html.replace('__ART__', open(a).read())).replace('__IMGS__', json.dumps(imgs)))
print('built', out)
for name in ('menu.html', 'menu-print.html'):
    p = os.path.join(src, name)
    if prof and os.path.exists(p):
        open(os.path.join(outdir, name), 'w').write(fill(open(p).read()))
        print('built', name)
