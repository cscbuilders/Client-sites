#!/usr/bin/env python3
"""CSHQ venue store page builder (Cumberland Hospitality rollout).
Base: Nuthin Fancy generic store template (real-logo-only merch) + Palace menu system.
Usage: python3 venue_build.py <venue.json> <out_dir>
venue.json: slug, name, short, colors{primary,deep,accent,accent_rgb}, hfont, hfamily,
  logos[{key,file,label}], cover_url, story{title,steps[[b,p]]}, ship[[b,p]x3], footer,
  feat_lead, ribbons{food,drinks}, fav_label, profile{...cshq profile incl. menu}"""
import json, sys, os, base64, io, shutil, subprocess
from PIL import Image
NF = '/home/claude/nf/src'
PAL = '/home/claude/client-sites/previews/nashville-palace/src'
V = json.load(open(sys.argv[1])); OUT = sys.argv[2]
os.makedirs(OUT + '/src', exist_ok=True)
C = V['colors']

def R(t, a, b, n=1):
    assert a in t, ('missing', a[:80]); return t.replace(a, b, n)

def logo_uri(path, w=900):
    im = Image.open(path).convert('RGBA'); im = im.crop(im.getbbox())
    r = w / max(im.size); im = im.resize((max(1, int(im.width * r)), max(1, int(im.height * r))), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'PNG'); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode(), im.size

# ---------- garments + logos
g = json.load(open(NF + '/garments.json'))
for k in [k for k in g if k.startswith('nf-')]: del g[k]
ars = {}
for L in V['logos']:
    g[L['key']], sz = logo_uri(L['file']); ars[L['key']] = sz[0] / sz[1]
    if L.get('file_light'): g[L['key'] + '-light'], _ = logo_uri(L['file_light'])
json.dump(g, open(OUT + '/src/garments.json', 'w'))

# ---------- art block: logo images only
def art_fn(L):
    ar = ars[L['key']]; w, h = (276, 276 / ar) if ar >= 1 else (240 * ar, 240)
    w, h = min(w, 276), min(h, 240); x, y = 150 - w / 2, 150 - h / 2
    light = L['key'] + '-light' if L.get('file_light') else L['key']
    return (f" {L['key'].replace('-', '_')}:(i,a)=>{{const n=parseInt(i.slice(1),16),l=(.3*(n>>16)+.59*((n>>8)&255)+.11*(n&255))/255;"
            f"return `<image href=\"${{IMG[l>.5?'{light}':'{L['key']}']}}\" x=\"{x:.1f}\" y=\"{y:.1f}\" width=\"{w:.1f}\" height=\"{h:.1f}\"/>`}}")
main = V['logos'][0]['key'].replace('-', '_')
art = "const ART={\n" + ",\n".join(art_fn(L) for L in V['logos']) + "\n};\n"
P = []
for p in V['merch']:
    P.append(dict(c=p[0], n=p[1], t=p[2], p=p[3], d=p[4], f=[p[5] if len(p) > 5 and p[5] else main, p[6] if len(p) > 6 else 'c'],
                  b=([main, 'm'] if (len(p) > 7 and p[7]) else None), cw=p[8] if len(p) > 8 else V['colorways'], **({'fin': p[9]} if len(p) > 9 and p[9] else {})))
art += 'const P=' + json.dumps(P, ensure_ascii=False) + ';\n'
open(OUT + '/src/art_block.js', 'w').write(art)

# ---------- template
t = open(NF + '/template.html').read()
pt = open(PAL + '/template.html').read()
t = R(t, 'family=Rye&family=Jost:wght@500;700;800', 'family=Rye&family=Jost:wght@500;700;800&family=' + V['hfamily'].replace(' ', '+') + (':wght@400;700' if V.get('hweights') else ''))
t = R(t, "h1,h2,h3{font-family:Jost,Futura,sans-serif;font-weight:800;", f"h1,h2,h3{{font-family:{V['hfont']};font-weight:{V.get('hweight', 800)};")
t = R(t, 'aria-label="Nuthin Fancy cover"', f'aria-label="{V["name"]} cover"')
t = R(t, '<title>Nuthin Fancy × Center Stage HQ</title>', f"<title>{V['name']} × Center Stage HQ</title>")
t = R(t, 'Concept preview by Center Stage HQ for Nuthin Fancy Co. · not for sale', f"Concept preview by Center Stage HQ for {V['name']} · not for sale")
t = R(t, '<a class="cta" href="#feat">Shop in-stock gear</a>', '<a class="cta" href="menu.html">Order food &amp; drinks</a>')
t = t.replace('<a class="cta ghost" href="#studio"', '<a class="cta ghost" href="#feat"', 1)
t = t.replace('>Merch studio</a></div>', '>Shop merch</a></div>', 1)
t = R(t, '<a href="#feat">In stock</a>', '<a href="#feat">Merch</a><a href="#menu">Menu</a>' + ('<a href="#instock">In stock</a>' if V.get('instock') else ''))
# featured merch (hat + shirt) + menus (+ optional in-stock) replace NF in-stock block
a = t.index('<style>.isk img'); b = t.index('</div></section>', a) + len('</div></section>')
pa = pt.index('<section class="feat band" id="feat">'); pb = pt.index('</div></section>', pa) + len('</div></section>')
feat = pt[pa:pb]
import re
feat = re.sub(r'<h2>[^<]*</h2>', f"<h2>{V['feat_title']}</h2>", feat, count=1)
feat = re.sub(r'<p class="lead">.*?</p>', f"<p class=\"lead\">{V['feat_lead']}</p>", feat, count=1, flags=re.S)
ma = pt.index('<section class="menus band" id="menu">'); mb = pt.index('</div></section>', ma) + len('</div></section>')
menus = pt[ma:mb].replace('<div class="two"><span>📱 Order from your phone · skip the line</span><span>🍺 Or order with bar staff</span></div>',
                          '<div class="two"><span>📱 Order from your phone</span><span>🍺 Or order with your server or bartender</span></div>')
inst = ''
if V.get('instock'):
    cards = ''.join(f'<article class="card"><div class="stage isk"><span class="tag">In stock</span><img src="{x["img"]}" alt="{x["n"]}" loading="lazy"></div><div class="info"><p class="coll">In stock · from {V["short_title"]}</p><h3>{x["n"]}</h3><p class="desc">{x["d"]}</p><div class="row"><div class="price">{x["price"]}</div></div><span class="cta" style="opacity:.85">{x.get("buy","Ask at the bar")}</span></div></article>' for x in V['instock'])
    inst = f'<section class="shop band sec" id="instock"><div class="wrap"><h2>{V.get("instock_title","In stock now")}</h2><p class="lead">{V["instock_lead"]}</p><div class="grid">{cards}</div></div></section>'
t = t[:a] + '<style>.isk img{width:100%;height:100%;object-fit:cover;display:block;background:#fff}</style>\n' + feat + '\n' + menus + '\n' + inst + t[b:]
# featured JS from Palace (hat + shirt)
fa = pt.index('/* featured shirt + hat */'); fb = pt.index("}).join('')})();", fa) + len("}).join('')})();")
fjs = pt[fa:fb]
fjs = re.sub(r"const pick=\[[^\]]*\]", "const pick=[" + ",".join(f"P.findIndex(x=>x.n==={json.dumps(n)})" for n in V['feat_pick']) + "]", fjs, count=1)
fjs = fjs.replace("'crown'", f"'{main}'")
t = R(t, '/* profile header from CSHQ profile data */', fjs + '\n/* profile header from CSHQ profile data */')
t = R(t, 'const PROFILE=__PROFILE__;\n', 'const PROFILE=__PROFILE__;\n__SHEETJS__\n'+"""(function(){if(typeof SHEET_CSS==='undefined')return;document.head.insertAdjacentHTML('beforeend',`<style>${SHEET_CSS}</style>`);\n document.querySelectorAll('[data-sheet-host]').forEach(h=>h.innerHTML=sheetHTML(PROFILE,h.dataset.kind));\n requestAnimationFrame(()=>fitSheets());addEventListener('resize',()=>fitSheets())})();\n""")

t = R(t, 'See the NF logo on every product', f"See the {V['short']} logo on every product")
t = R(t, '<h2>The logo</h2>', '<h2>The logos</h2>' if len(V['logos']) > 1 else '<h2>The logo</h2>')
t = R(t, 'The official NF logo, straight from Nuthin Fancy. We only use their own logos. New designs come only if Nuthin Fancy asks for them.',
      f"Official {V['short']} logos, straight from {V['short']}. We only use their own logos. New designs come only if {V['short']} asks for them.")
t = R(t, '<h2>Made to order</h2>', '<h2>Made to order</h2>')
t = R(t, 'Seven pieces with the NF logo, each in three colors, made when you order. Nothing goes on sale until Nuthin Fancy approves it.',
      f"{len(P)} pieces with the {V['short']} logo, each in three colors, made when you order and shipped by American Stock. Nothing goes on sale until {V['short']} approves it.")
s0 = t.index('<section class="story band" id="story">'); s1 = t.index('</div></section>', s0) + len('</div></section>')
t = t[:s0] + '<section class="story band" id="story"><div class="wrap">\n  <h2>' + V['story']['title'] + '</h2>\n' + ''.join(f'  <div class="step"><b>{b_}</b><p>{p_}</p></div>\n' for b_, p_ in V['story']['steps']) + '</div></section>' + t[s1:]
x0 = t.index('<div><b>Ships home</b>'); x1 = t.index('<div><b>Their logo only</b>'); x1 = t.index('</div>', x1 + 10) + 6
t = t[:x0] + ''.join(f'<div><b>{b_}</b><p>{p_}</p></div>\n  ' for b_, p_ in V['ship']).rstrip() + t[x1:]
t = R(t, 'Nuthin Fancy Co. · nuthinfancyco.com · concept preview', V['footer'])
t = R(t, '<h2 id="gt">Keep it simple</h2>', f"<h2 id=\"gt\">Welcome to {V['short_title']}</h2>")
t = R(t, "const DES=[['Logos','nfLogo','NF logo']];", 'const DES=' + json.dumps([['Logos', L['key'].replace('-', '_'), L['label']] for L in V['logos']]) + ';')
t = t.replace("'nfLogo'", f"'{main}'")
t = R(t, "$('pLogo').src=IMG['nf-black'];", f"$('pLogo').src=IMG['{V['logos'][0]['key']}'];")
t = R(t, '$(\'gcrown\').innerHTML=`<img src="${IMG[\'nf-black\']}" alt="Nuthin Fancy" width="110">`;', f"$('gcrown').innerHTML=`<img src=\"${{IMG['{V['logos'][0]['key']}']}}\" alt=\"{V['name']}\" width=\"130\">`;")
t = t.replace('Follow Nuthin Fancy on Center Stage HQ', f"Follow {V['short_title']} on Center Stage HQ")
COL = {'#1f1f1f': C['primary'], '#111111': C['deep'], '#fa633b': C['accent'], 'rgba(250,99,59': 'rgba(' + C['accent_rgb']}
for k, v in COL.items(): t = t.replace(k, v)
t = t.replace("const INK={gold:['#f2efe8','#fa633b'],red:['#121212','#fa633b'],", f"const INK={{gold:['#f2efe8','{C['accent']}'],red:['#121212','{C['accent']}'],")
assert 'Nuthin' not in t and 'nf-black' not in t and 'NF ' not in t, [m.start() for m in re.finditer('Nuthin|nf-black|NF ', t)][:3]
open(OUT + '/src/template.html', 'w').write(t)

# ---------- menu files from Palace, re-themed
PMAP = {'#6b0f1f': C['primary'], '#3d0812': C['deep'], '#9b1b25': C['accent2'], '#c8102e': C['accent2'], '#b3121f': C['accent2'], '#e0ad45': C['accent'],
        '#2a0d12': C['ink'], '#4a0c18': C['deep'], '#260409': C['deep'], '#1a0408': C['deep'], '#6a2a34': C['primary']}
for f in ['menu_sheet.js', 'menu.html', 'menu-print.html']:
    s = open(PAL + '/' + f).read()
    s = s.replace('Grub &amp; Grits', V['ribbons']['food']).replace('Saloon Pours', V['ribbons']['drinks'])
    s = s.replace('Nashville Palace menu · order from your table', f"{V['name']} menu · order from your table").replace('Nashville Palace printable menus', f"{V['name']} printable menus")
    s = s.replace('← Palace page', f"← {V['short_title']} page").replace('Palace favorite', V['fav_label']).replace('at the Palace page', f"at the {V['short_title']} page")
    s = s.replace('Palace', V['short_title'])
    for k, v in PMAP.items(): s = s.replace(k, v)
    if f == 'menu_sheet.js':
        s = s.replace('MUSIC VALLEY · EST. 1977', V['sheet_tag'])
        s = s.replace("const s=h.firstElementChild;if(!s)return;", "const s=h.firstElementChild;if(!s)return;shrinkSheet(s);")
        s += "\nif(document.fonts)document.fonts.ready.then(()=>{try{fitSheets()}catch(e){}});"
        s += "\nfunction shrinkSheet(s){const c=s.querySelector('.s-cols');if(!c)return;c.style.cssText='';const over=Math.max(0,s.scrollHeight-s.clientHeight),wide=c.scrollWidth>c.clientWidth+1;if(over<=2&&!wide)return;const H=c.offsetHeight-(over>2?over+6:0),W=c.clientWidth;const fit=()=>c.scrollHeight<=c.clientHeight+1&&c.scrollWidth<=c.clientWidth+1;c.style.flex='none';c.style.transformOrigin='0 0';const set=m=>{c.style.width=(W/m)+'px';c.style.height=(H/m)+'px';c.style.transform=`scale(${m})`;c.style.marginBottom=(H-H/m)+'px'};let lo=.45,hi=1;for(let i=0;i<10;i++){const m=(lo+hi)/2;set(m);if(fit())lo=m;else hi=m}set(lo)}\n"
        assert 'shrinkSheet(s);' in s and V['sheet_tag'] in s
    open(OUT + '/src/' + f, 'w').write(s)
shutil.copy(PAL + '/build.py', OUT + '/src/build.py')
NOFOOD = not V['profile']['menu']['food']
json.dump(V['profile'], open(OUT + '/profile.json', 'w'), indent=1, ensure_ascii=False)
r = subprocess.run(['python3', 'src/build.py', 'src/template.html', 'src/art_block.js', 'src/garments.json', 'index.html'], cwd=OUT, capture_output=True, text=True)
print(r.stdout.strip(), r.stderr.strip()[-400:])
for f in ['index.html', 'menu.html', 'menu-print.html']:
    s = open(OUT + '/' + f).read().lower()
    bad = [w for w in ['claude', 'apliiq', 'nuthin', 'upsell', 'pitch', 'palace'] if w in s and not (w == 'palace' and V['slug'] == 'nashville-palace')]
    print(f, 'bad words:', bad)

if NOFOOD:
    JS = "<script>(function(){document.querySelectorAll('[data-kind=food]').forEach(function(h){var c=h.closest('.mcard')||h.closest('.sheet-page')||h.parentElement;c&&c.remove()});var b=document.querySelector('[data-tab=food]');if(b){var d=document.querySelector('[data-tab=drinks]');b.remove();d&&d.click()}})();</script></body>"
    for f in ['index.html', 'menu.html']:
        p = OUT + '/' + f; s2 = open(p).read(); assert '</body>' in s2; open(p, 'w').write(s2.replace('</body>', JS, 1)); print('nofood patched', f)
    p = OUT + '/menu-print.html'; s2 = open(p).read()
    s2 = R(s2, '<div class="pg" data-sheet-host data-kind="food"></div>', '')
    s2 = R(s2, 'Page 1 is food, page 2 is drinks. Print them single-sided for table menus, or front and back for a two-sided card.', 'One page: the drink menu. Print it single-sided for table menus.')
    open(p, 'w').write(s2); print('nofood patched print')
