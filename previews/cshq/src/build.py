import json, base64, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
G=json.load(open('garments.json'))
u=lambda p:('data:image/jpeg;base64,' if p.endswith('.jpg') else 'data:image/png;base64,')+base64.b64encode(open(p,'rb').read()).decode()
from PIL import Image as _I
def art(p):
    im=_I.open(p); return (u(p),im.width/im.height)
A={'badge':(art('a_badge.png'),art('a_badge_d.png')),
   'wide':(art('a_stack.png'),art('a_stack_d.png')),
   'clean':(art('a_wm_clean.png'),art('a_wm_clean_d.png')),
   'road':(art('a_wm_road.png'),art('a_wm_road_d.png')),
   'plate':(art('a_wm_plate.png'),art('a_wm_plate_d.png')),
   'cs':(art('a_cs.png'),art('a_cs_d.png')),
   'case':(art('a_case.jpg'),art('a_case.jpg'))}
# front-print width boost for wide marks
SC={'cs':{'*':(1.35,1)},'case':{'tee':(1.3,1.3),'long':(1.3,1.3)}}
BACK=(art('a_back.png'),art('a_back_d.png'))
LOGO=u('logo.png')
C={'black':('Black','#1a1718'),'white':('White','#f4f4f2'),'heather':('Grey heather','#9a9a9a'),'army':('Army','#5b5a3c'),'char':('Charcoal','#4b4b4f'),'navy':('Navy','#1b2440')}
# boxes: (cx, top, maxW, maxH) as fractions of the 480px frame
B={'tee':(['tee-front','tee-back'],(.502,.33,.28,.30),(.503,.31,.32,.42)),
   'long':(['longsleeve-front','longsleeve-back'],(.501,.32,.28,.30),(.496,.31,.32,.42)),
   'hood':(['hoodie-front','hoodie-back'],(.504,.39,.24,.20),(.496,.385,.34,.40)),
   'jkt':(['jacket-front','jacket-back'],(.665,.32,.11,.11),(.505,.30,.36,.42))}
GAR=[('tee','Heavyweight Tee',['black','white']),('long','Long Sleeve Tee',['black','heather']),('hood','Pullover Hoodie',['black','heather']),('jkt','Lightweight Bomber',['black','army'])]
LOGOS=[('badge','The CSHQ Badge','The square stage-plate badge with the sound-wave C and lightning Q.'),
       ('cs','The CS HQ Wordmark','CS and HQ linked by the play arrow, with the sound-wave C, the music-note S and the lightning Q.'),
       ('clean','Rock-On Wordmark: Clean','CENTER STAGE HQ with the rock-on hand in the A, crisp and bold.'),
       ('road','Rock-On Wordmark: Road Case','The same mark, worn like a road case that has done a hundred tours, with the Take Center Stage tape.'),
       ('plate','Rock-On Wordmark: Stage Plate','The wordmark bolted into a stage plate, HQ on the yellow tag.'),
       ('case','The Full Road Case','The whole flight case in full color: Take Center Stage tape, Fragile and Backstage Pass stickers, and the CSHQ badge in the corner.'),
       ('wide','The Home Base Logo','The badge stacked over CENTER STAGE HQ and Your home base.')]
def lum(h):
    n=int(h[1:],16);return (.3*(n>>16)+.59*((n>>8)&255)+.11*(n&255))/255
def filt(h):
    n=int(h[1:],16)
    return (f'<filter id="g{h[1:]}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0 0 0 1 0" result="l"/><feComponentTransfer in="l" result="s"><feFuncR type="linear" slope="1.41"/><feFuncG type="linear" slope="1.41"/><feFuncB type="linear" slope="1.41"/></feComponentTransfer><feFlood flood-color="rgb({n>>16},{(n>>8)&255},{n&255})" result="f"/><feComposite in="f" in2="s" operator="arithmetic" k1="0.92" k2="0" k3="0.22" k4="-0.18" result="t"/><feComposite in="t" in2="SourceAlpha" operator="in"/></filter>')
def view(g,side,col,logo):
    imgs,fbox,bbox=B[g]; h=C[col][1]; light=lum(h)>.6; W=480
    box=fbox if side==0 else bbox
    (src,ar)=(A[logo][1] if light else A[logo][0]) if side==0 else (BACK[1] if light else BACK[0])
    cx,top,mw,mh=box
    if side==0:
        k=SC.get(logo,{}); sw,sh=k.get(g,k.get('*',(1,1))); mw*=sw; mh*=sh
    w=mw; hh=w/ar
    if hh>mh: hh=mh; w=hh*ar
    x=(cx-w/2)*W; y=top*W
    return f'<svg viewBox="0 0 480 480" role="img" aria-label="{C[col][0]} {g} {"front" if side==0 else "back"}"><use href="#{imgs[side]}" filter="url(#g{h[1:]})"/><image href="{src}" x="{x:.1f}" y="{y:.1f}" width="{w*W:.1f}" height="{hh*W:.1f}" preserveAspectRatio="none"/></svg>'
cards=[]
for lk,lt,ld in LOGOS:
    items=''
    for g,gn,cols in GAR:
        vs=''.join(f'<div class="cw" data-c="{i}"{" hidden" if i else ""}><div class="fb"><div>{view(g,0,c,lk)}<span>Front</span></div><div>{view(g,1,c,lk)}<span>Back</span></div></div></div>' for i,c in enumerate(cols))
        sw=''.join(f'<button type="button" aria-pressed="{str(i==0).lower()}" data-c="{i}" aria-label="{C[c][0]}"><i style="background:{C[c][1]}"></i></button>' for i,c in enumerate(cols))
        items+=f'<article class="item"><div class="views">{vs}</div><div class="meta"><h4>{gn}</h4><div class="sw">{sw}</div></div><button class="soon" type="button">Coming soon</button></article>'
    cards.append(f'<section class="logo"><div class="lh"><h2>{lt}</h2><p>{ld}</p></div><div class="grid">{items}</div></section>')
used=sorted({C[c][1] for _,_,cols in GAR for c in cols})
defs='<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'+''.join(f'<image id="{k}" href="{G[k]}" width="480" height="480"/>' for k in ['tee-front','tee-back','longsleeve-front','longsleeve-back','hoodie-front','hoodie-back','jacket-front','jacket-back'])+''.join(filt(h) for h in used)+'</defs></svg>'
css=open('style.css').read()
html=f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Center Stage HQ Merch</title><meta name="description" content="Official Center Stage HQ merch: tees, long sleeves, hoodies and bombers."><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=DM+Sans:wght@400;700&display=swap"><style>{css}</style></head><body>{defs}
<header class="top"><img src="{LOGO}" alt="Center Stage HQ"></header>
<section class="hero"><p class="kick">Official merch</p><h1>Take Center Stage</h1><p>Seven looks, four garments. Every back carries the code that brought you here, so every shirt sends the next fan home base.</p></section>
{''.join(cards)}
<footer class="ft"><p>Center Stage HQ · Nashville, Tennessee · centerstagehq.app</p></footer>
<script>document.querySelectorAll('.item').forEach(it=>it.querySelector('.sw').addEventListener('click',e=>{{const b=e.target.closest('button');if(!b)return;it.querySelectorAll('.sw button').forEach(x=>x.setAttribute('aria-pressed',x===b));it.querySelectorAll('.cw').forEach(v=>v.hidden=v.dataset.c!==b.dataset.c)}}))</script>
</body></html>'''
open('../index.html','w').write(html); print(len(html))
