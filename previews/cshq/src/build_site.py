"""Center Stage HQ site: the store template + the cinematic collection + services.
Run from anywhere:  python3 previews/cshq/src/build_site.py
Inputs (all in this folder): store_template.html, garments.json, logo.png, a_*.png / a_case.jpg,
cinematic.css, cinematic.js, site.css, site_sections.html.  Output: ../index.html
"""
import json, base64, os, re
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__)))
G = json.load(open('garments.json'))
def uri(p):
    mime = 'image/jpeg' if p.endswith('.jpg') else 'image/png'
    return f'data:{mime};base64,' + base64.b64encode(open(p, 'rb').read()).decode()
def ar(p):
    im = Image.open(p); return im.width / im.height

# ---------- logos (light ink for dark garments, dark ink for light garments) ----------
FILES = {'badge': ('a_badge.png', 'a_badge_d.png'), 'cs': ('a_cs.png', 'a_cs_d.png'),
         'wide': ('a_stack.png', 'a_stack_d.png'), 'clean': ('a_wm_clean.png', 'a_wm_clean_d.png'),
         'road': ('a_wm_road.png', 'a_wm_road_d.png'), 'plate': ('a_wm_plate.png', 'a_wm_plate_d.png'),
         'case': ('a_case.jpg', 'a_case.jpg'), 'qr': ('a_back.png', 'a_back_d.png')}
LGRAW, LGA = {}, {}
for k, (l, d) in FILES.items():
    LGRAW[k + '_l'] = uri(l); LGA[k + '_l'] = round(ar(l), 4)
    if d != l: LGRAW[k + '_d'] = uri(d); LGA[k + '_d'] = round(ar(d), 4)
DES = [('Logos', 'badge', 'The CSHQ Badge'), ('Logos', 'cs', 'CS HQ wordmark'), ('Logos', 'wide', 'Home Base logo'),
       ('Wordmarks', 'clean', 'Rock-On: Clean'), ('Wordmarks', 'road', 'Rock-On: Road Case'), ('Wordmarks', 'plate', 'Rock-On: Stage Plate'),
       ('Graphics', 'case', 'The full road case'), ('Graphics', 'qr', 'Scan for the store')]

# ---------- the collection: seven looks x four garments, cinematic cards ----------
C = {'black': ('Black', '#1a1718'), 'white': ('White', '#f4f4f2'), 'heather': ('Grey heather', '#9a9a9a'), 'army': ('Army', '#5b5a3c')}
B = {'tee': (['tee-front', 'tee-back'], (.502, .33, .28, .30), (.503, .31, .32, .42)),
     'long': (['longsleeve-front', 'longsleeve-back'], (.501, .32, .28, .30), (.496, .31, .32, .42)),
     'hood': (['hoodie-front', 'hoodie-back'], (.504, .39, .24, .20), (.496, .385, .34, .40)),
     'jkt': (['jacket-front', 'jacket-back'], (.665, .32, .11, .11), (.505, .30, .36, .42))}
GAR = [('tee', 'Heavyweight Tee', ['black', 'white']), ('long', 'Long Sleeve Tee', ['black', 'heather']),
       ('hood', 'Pullover Hoodie', ['black', 'heather']), ('jkt', 'Lightweight Bomber', ['black', 'army'])]
SC = {'cs': {'*': (1.35, 1)}, 'case': {'tee': (1.3, 1.3), 'long': (1.3, 1.3)}}
LINES = [('badge', 'The CSHQ Badge', 'The square stage-plate badge with the sound-wave C and lightning Q.'),
         ('cs', 'The CS HQ Wordmark', 'CS and HQ linked by the play arrow, with the sound-wave C, the music-note S and the lightning Q.'),
         ('clean', 'Rock-On Wordmark: Clean', 'CENTER STAGE HQ with the rock-on hand in the A, crisp and bold.'),
         ('road', 'Rock-On Wordmark: Road Case', 'The same mark, worn like a road case that has done a hundred tours, with the Take Center Stage tape.'),
         ('plate', 'Rock-On Wordmark: Stage Plate', 'The wordmark bolted into a stage plate, HQ on the yellow tag.'),
         ('case', 'The Full Road Case', 'The whole flight case in full color: Take Center Stage tape, Fragile and Backstage Pass stickers, and the CSHQ badge in the corner.'),
         ('wide', 'The Home Base Logo', 'The badge stacked over CENTER STAGE HQ and Your home base.')]
def lum(h):
    n = int(h[1:], 16); return (.3 * (n >> 16) + .59 * ((n >> 8) & 255) + .11 * (n & 255)) / 255
def filt(h):
    n = int(h[1:], 16)
    return (f'<filter id="g{h[1:]}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0 0 0 1 0" result="l"/><feComponentTransfer in="l" result="s"><feFuncR type="linear" slope="1.41"/><feFuncG type="linear" slope="1.41"/><feFuncB type="linear" slope="1.41"/></feComponentTransfer><feFlood flood-color="rgb({n>>16},{(n>>8)&255},{n&255})" result="f"/><feComposite in="f" in2="s" operator="arithmetic" k1="0.92" k2="0" k3="0.22" k4="-0.18" result="t"/><feComposite in="t" in2="SourceAlpha" operator="in"/></filter>')
mid = [0]
def glint(x, y, w, h):
    r = max(5, min(w, h) * .13); gx = x + w * .9; gy = y + h * .1
    return (f'<path class="glint" d="M{gx:.1f},{gy-r:.1f} Q{gx:.1f},{gy:.1f} {gx+r:.1f},{gy:.1f} Q{gx:.1f},{gy:.1f} {gx:.1f},{gy+r:.1f} '
            f'Q{gx:.1f},{gy:.1f} {gx-r:.1f},{gy:.1f} Q{gx:.1f},{gy:.1f} {gx:.1f},{gy-r:.1f}Z"/>')
def view(g, side, col, logo):
    imgs, fbox, bbox = B[g]; h = C[col][1]; light = lum(h) > .6; W = 480
    cx, top, mw, mh = fbox if side == 0 else bbox
    key = (logo if side == 0 else 'qr')
    lk = key + ('_d' if light and key + '_d' in LGRAW else '_l')
    if side == 0:
        k = SC.get(logo, {}); sw, sh = k.get(g, k.get('*', (1, 1))); mw *= sw; mh *= sh
    a = LGA[lk]; w = mw; hh = w / a
    if hh > mh: hh = mh; w = hh * a
    x = (cx - w / 2) * W; y = top * W; w *= W; hh *= W
    mid[0] += 1; m = f'm{mid[0]}'
    photo = ' photo' if FILES[key][0].endswith('.jpg') else ''
    return (f'<svg viewBox="0 0 480 480" role="img" aria-label="{C[col][0]} {g} {"front" if side == 0 else "back"}">'
            f'<use href="#{imgs[side]}" filter="url(#g{h[1:]})"/>'
            f'<use href="#s-{lk}" x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{hh:.1f}" filter="url(#raise)"/>'
            f'<mask id="{m}" maskUnits="userSpaceOnUse" style="mask-type:alpha"><use href="#s-{lk}" x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{hh:.1f}"/></mask>'
            f'<g mask="url(#{m})" style="mix-blend-mode:screen"><rect class="sheen{photo}" x="{x-2*w:.1f}" y="{y:.1f}" width="{3*w:.1f}" height="{hh:.1f}" fill="url(#sheenG)"/></g>'
            f'{glint(x, y, w, hh)}</svg>')
lines = []
for lk, lt, ld in LINES:
    items = ''
    for g, gn, cols in GAR:
        vs = ''.join(f'<div class="cw" data-c="{i}"{" hidden" if i else ""}><div class="fb"><div>{view(g,0,c,lk)}<span>Front</span></div><div>{view(g,1,c,lk)}<span>Back</span></div></div></div>' for i, c in enumerate(cols))
        sw = ''.join(f'<button type="button" aria-pressed="{str(i==0).lower()}" data-c="{i}" aria-label="{C[c][0]}"><i style="background:{C[c][1]}"></i></button>' for i, c in enumerate(cols))
        items += f'<article class="item"><div class="views">{vs}</div><div class="meta"><h4>{gn}</h4><div class="sw">{sw}</div></div><button class="soon" type="button">Coming soon</button></article>'
    lines.append(f'<section class="logo"><div class="lh"><h2>{lt}</h2><p>{ld}</p></div><div class="grid">{items}</div></section>')
used = sorted({C[c][1] for _, _, cols in GAR for c in cols})
defs = ('<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'
        + ''.join(f'<image id="{k}" data-g="{k}" width="480" height="480"/>' for k in ['tee-front', 'tee-back', 'longsleeve-front', 'longsleeve-back', 'hoodie-front', 'hoodie-back', 'jacket-front', 'jacket-back'])
        + ''.join(f'<symbol id="s-{k}" viewBox="0 0 100 100" preserveAspectRatio="none"><image data-lg="{k}" width="100" height="100" preserveAspectRatio="none"/></symbol>' for k in LGRAW)
        + ''.join(filt(h) for h in used)
        + '<linearGradient id="sheenG" x1="0" y1="0" x2="1" y2=".35"><stop offset=".40" stop-color="#fff" stop-opacity="0"/><stop offset=".47" stop-color="#ffe9a8" stop-opacity=".5"/><stop offset=".5" stop-color="#fffaf0" stop-opacity="1"/><stop offset=".53" stop-color="#ffe9a8" stop-opacity=".5"/><stop offset=".60" stop-color="#fff" stop-opacity="0"/></linearGradient>'
        + '<filter id="raise" x="-8%" y="-8%" width="116%" height="124%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="1.3" result="b"/><feSpecularLighting in="b" surfaceScale="2.4" specularConstant="1" specularExponent="18" lighting-color="#fff1c8" result="s"><feDistantLight azimuth="240" elevation="50"/></feSpecularLighting><feComposite in="s" in2="SourceAlpha" operator="in" result="sh"/><feComposite in="SourceGraphic" in2="sh" operator="arithmetic" k2="1" k3=".5" result="lit"/><feOffset in="SourceAlpha" dx=".6" dy="1.8" result="o"/><feGaussianBlur in="o" stdDeviation="1.4" result="ob"/><feFlood flood-color="#000" flood-opacity=".5"/><feComposite in2="ob" operator="in" result="shadow"/><feMerge><feMergeNode in="shadow"/><feMergeNode in="lit"/></feMerge></filter>'
        + '</defs></svg>')

# ---------- the store template, themed for CSHQ ----------
t = open('store_template.html').read()
cut = lambda a, b: t[t.index(a):t.index(b)]
head = t[:t.index('<body>')]
TOP = cut('<style>\n.top{', '<style>\n.hero{')
STUDIO = cut('<style>\n.studio h2', '<style>\n.every{')
EVERY = cut('<style>\n.every{', '<style>\n.lgrid{')
LOGOS = cut('<style>\n.lgrid{', '<style>\n.shop{')
OVER = cut('<style>\n.gate{', '<script>\n{\nconst RAW')
SCRIPT = t[t.index('<script>\n{\nconst RAW'):t.index('</body>')]

LOGO = uri('logo.png')
head = re.sub(r'<title>.*?</title>', '<title>Center Stage HQ · Merch, sites, events and music</title>', head)
head = re.sub(r'<meta name="claude:[^>]*>\n?', '', head)
head = head.replace('<meta charset="utf-8">', '<meta charset="utf-8"><meta name="description" content="Center Stage HQ builds branded merch stores, websites, event pages and fan lists, with live music from Overall Attractions, artists from Wolfpack Music Group and kids coding through the Center Stage Foundation.">')
head = re.sub(r'<link href="https://fonts.googleapis.com/css2[^"]*" rel="stylesheet">',
              '<link href="https://fonts.googleapis.com/css2?family=Anton&family=DM+Sans:wght@400;500;700&display=swap" rel="stylesheet">', head)
head = re.sub(r':root\{color-scheme:light dark;[^\n]*\n:root\[data-theme=light\][^\n]*\n',
              ':root{color-scheme:dark;--red:#141216;--deep:#070708;--gold:#f5c518;--paper:#0b0b0c;--card:#121114;--ink:#f3f3ee;--mute:#b9b4a6;--line:#2c2920;--stage:#0d0c0e}\n', head)
head = head.replace('Rye,Georgia,serif', "'Anton',Impact,sans-serif").replace('Inter,system-ui,sans-serif', "'DM Sans',system-ui,sans-serif").replace('color:#2a0d12', 'color:#0b0b0c')

TOP = TOP.replace('Concept preview by Center Stage HQ for Nashville Palace — not for sale', 'Center Stage HQ · Nashville, Tennessee · Merch, websites, events, music')
TOP = TOP.replace('<span>Store by <b>Center Stage HQ</b></span>', '<span>Call or text <b>615-779-3799</b></span>')
TOP = re.sub(r'<nav class="scroll"[^>]*>.*?</nav>', ('<nav class="scroll" aria-label="Sections"><a class="nlogo" href="#top"><img src="' + LOGO + '" alt="Center Stage HQ"></a>'
       '<a href="#services">Services</a><a href="#studio">Merch studio</a><a href="#shop">The collection</a><a href="#logos">Logo suite</a>'
       '<a href="#oa">Overall Attractions</a><a href="#foundation">Foundation</a><a href="#wolfpack">Wolfpack Music</a><a href="#work">Our work</a><a class="ncta" href="#contact">Work with us</a></nav>'), TOP, flags=re.S)
STUDIO = re.sub(r'<p class="lead">Pick any .*?</p>', '<p class="lead">Pick any Center Stage HQ logo and see it on every product, in every color, placement and finish. Every product, color, print spot and finish here comes straight from our print partner\'s live catalog.</p>', STUDIO, flags=re.S)
STUDIO = re.sub(r'<select id="selI">.*?</select>', '<select id="selI"><option value="auto">Auto match</option><option value="gold">Cream &amp; gold ink</option><option value="red">Black &amp; gold ink</option></select>', STUDIO, flags=re.S)
LOGOS = re.sub(r'<section class="band sec" id="logos">.*?</div></section>', (
    '<section class="band sec" id="logos"><div class="wrap">\n  <h2>The logo suite</h2>\n'
    '  <p class="lead">Every official Center Stage HQ mark, plus the scan-for-the-store back that sends every fan home base. Tap any one to load it in the studio.</p>\n'
    '  <h3 class="lgh">Logos</h3><div class="lgrid" id="lgL"></div>\n  <h3 class="lgh">Wordmarks</h3><div class="lgrid" id="lgR"></div>\n'
    '  <h3 class="lgh">Graphics</h3><div class="lgrid" id="lgG"></div>\n</div></section>\n'), LOGOS, flags=re.S)
OVER = OVER.replace('<div id="gcrown"></div>', f'<img class="glogo" src="{LOGO}" alt="Center Stage HQ">')
OVER = OVER.replace('Welcome to the Palace', 'Welcome to Center Stage HQ')
OVER = re.sub(r'<p>Join the Palace list[^<]*</p>', '<p>Join the CSHQ list to open the store and get first pick of new drops, artists and shows.</p>', OVER)

# script: our art, our products, no curated block (the collection is the cinematic grid)
s = SCRIPT
s = s[:s.index('__ART__') + len('__ART__')] + '\n' + s[s.index('const DES=['):]
s = re.sub(r'const DES=\[.*?\n\];', 'const DES=' + json.dumps([list(d) for d in DES]) + ';', s, count=1, flags=re.S)
s = s.replace("'Randy (pending approval)'", "'Wordmarks'")
PR = [['Tees', 'Heavyweight tee', 'tee', '1717', 0, 'yes', ['black', 'white'], 34, ['F', 'B'], ['print']],
      ['Tees', 'Long sleeve tee', 'long', 'VC300A', 0, 'yes', ['black', 'heather'], 42, ['F', 'B'], ['print']],
      ['Fleece', 'Pullover hoodie', 'hood', 'SS4500', 0, 'yes', ['black', 'navy', 'red', 'white', 'army', 'char', 'sand', 'forest', 'maroon', 'bone', 'heather'], 68, ['F', 'B'], ['print', 'emb']],
      ['Jackets', 'Lightweight bomber', 'jkt', 'EXP52BMR', 28.1, 'yes', ['black', 'army'], 115, ['F', 'B'], ['print']],
      ['Headwear', 'Chunky knit beanie', 'bean', 'SP90', 9.45, 'yes', ['char', 'black', 'navy', 'maroon'], 30, ['F'], ['patch']],
      ['Headwear', 'Bucket hat', 'buck', 'BA676', 8.5, 'yes', ['chambray', 'indigo', 'bdenim'], 34, ['F'], ['emb', 'patch']]]
s = re.sub(r'const PR=\[.*?\n\];', 'const PR=' + json.dumps(PR) + ';', s, count=1, flags=re.S)
s = re.sub(r'const INK=\{[^\n]*\};', "const INK={gold:['#f3f3ee','#f5c518'],red:['#1a1718','#f5c518']};", s, count=1)
s = s.replace("S={d:'crown'", "S={d:'badge'").replace('S.p=3;syncProduct', 'S.p=0;syncProduct')
s = s[:s.index('/* curated collection */')] + s[s.index('const Z={el:null'):]
for a, b in (('#2a0d12', '#0b0b0c'), ('#f4e6cf', '#f3f3ee'), ('#6b0f1f', '#1a1718'), ('#e0ad45', '#f5c518')):
    s = s.replace(a, b)
assert "ART.crown" not in s and "heroArt" not in s
ART = ('const LGRAW=' + json.dumps(LGRAW) + ';const LGA=' + json.dumps(LGA) + ';const LGU={};'
       "for(const k in LGRAW){const p=LGRAW[k].split(',');const mime=p[0].slice(5,p[0].indexOf(';'));const b=atob(p[1]);const u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);LGU[k]=URL.createObjectURL(new Blob([u],{type:mime}))}\n"
       "document.querySelectorAll('image[data-lg]').forEach(n=>n.setAttribute('href',LGU[n.dataset.lg]));\n"
       "document.querySelectorAll('image[data-g]').forEach(n=>n.setAttribute('href',IMG[n.dataset.g]));\n"
       "const ART={};" + json.dumps([d[1] for d in DES]) + ".forEach(k=>{ART[k]=(i,a)=>{const lt=lum(i)>.5;const key=(lt||!LGA[k+'_d'])?k+'_l':k+'_d';const r=LGA[key];let w=300,h=300/r;if(h>300){h=300;w=300*r}return `<image href=\"${LGU[key]}\" x=\"${(300-w)/2}\" y=\"${(300-h)/2}\" width=\"${w}\" height=\"${h}\" preserveAspectRatio=\"none\"/>`}});")
s = s.replace('__IMGS__', json.dumps(G)).replace('__ART__', ART)

sec = open('site_sections.html').read()
HERO = sec.split('<!--HERO-->')[1].split('<!--/HERO-->')[0]
AFTER_HERO = sec.split('<!--SERVICES-->')[1].split('<!--/SERVICES-->')[0]
AFTER_SHOP = sec.split('<!--FAMILY-->')[1].split('<!--/FAMILY-->')[0]
SHOP = ('<section class="shopc" id="shop"><div class="wrap shoph rv"><span class="eyebrow">The collection</span><h2>Seven looks. Four garments. One home base.</h2>'
        '<p class="lead">Every back carries the code that brought you here, so every shirt sends the next fan home base. Hover a piece to see it turn.</p></div>'
        + ''.join(lines) + '</section>')
css = '<style>' + open('cinematic.css').read() + '\n' + open('site.css').read() + '</style><script>document.documentElement.classList.add("js")</script><script src="https://cdn.jsdelivr.net/npm/motion@11.11.13/dist/motion.js" defer></script>'
js = '<script>' + open('cinematic.js').read() + '</script>'
html = (head.replace('</head>', css + '</head>') + '<body id="top">\n' + defs + TOP + HERO + AFTER_HERO + STUDIO + EVERY + LOGOS + SHOP + AFTER_SHOP + OVER + s + js + '</body>\n</html>\n')
open('../index.html', 'w').write(html)
print('built', len(html), 'bytes;', mid[0], 'garment views')
