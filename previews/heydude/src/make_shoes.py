#!/usr/bin/env python3
"""HEYDUDE x CSHQ concept shoes: put the real CSHQ badge and QR code on real HEYDUDE shoe photos.
python3 make_shoes.py   (reads shoe_src/*.png and garments.json, writes ../shoes/*.jpg)
Looks: a = CSHQ badge patch, b = CSHQ QR patch, c = badge + QR."""
import json, base64, io, os
from PIL import Image, ImageDraw, ImageFilter, ImageChops, ImageStat
H=os.path.dirname(os.path.abspath(__file__)); G=json.load(open(os.path.join(H,'garments.json')))
def gimg(k): return Image.open(io.BytesIO(base64.b64decode(G[k].split(',')[1]))).convert('RGBA')
BADGE, QR = gimg('cshq-badge'), gimg('cshq-qr')
# per shoe: patch centre line y, x slots for one patch / two patches, patch size (px at 1600 wide)
SHOES={'40700':dict(name='Wally Stretch Canvas · Light Grey',y=330,one=480,two=(385,575),s=170),
       '41898':dict(name='Wally Stretch Sox · Black / White',y=300,one=480,two=(385,575),s=170),
       '45434':dict(name='Wendy Stretch Jersey · Black',y=265,one=490,two=(400,590),s=165)}
def patch(kind,s):
    S=s*4; p=Image.new('RGBA',(S,S),(0,0,0,0)); d=ImageDraw.Draw(p); r=S//7
    if kind=='badge':
        d.rounded_rectangle([0,0,S-1,S-1],r,fill=(20,18,21,255))
        art=BADGE.resize((int(S*.86),int(S*.86)),Image.LANCZOS); p.alpha_composite(art,((S-art.width)//2,(S-art.height)//2))
        stitch=(242,194,48,255)
    else:
        d.rounded_rectangle([0,0,S-1,S-1],r,fill=(242,239,232,255),outline=(242,194,48,255),width=S//28)
        art=QR.resize((int(S*.84),int(S*.84)),Image.NEAREST); p.alpha_composite(art,((S-art.width)//2,(S-art.height)//2))
        stitch=(20,18,21,255)
    # stitched edge
    m=S//22; L=S//34
    for a,b in [((m+r//2,m),(S-m-r//2,m)),((m+r//2,S-m),(S-m-r//2,S-m)),((m,m+r//2),(m,S-m-r//2)),((S-m,m+r//2),(S-m,S-m-r//2))]:
        n=int(max(abs(b[0]-a[0]),abs(b[1]-a[1]))/(L*2))
        for i in range(n):
            t0,t1=i/n,(i+.55)/n
            d.line([(a[0]+(b[0]-a[0])*t0,a[1]+(b[1]-a[1])*t0),(a[0]+(b[0]-a[0])*t1,a[1]+(b[1]-a[1])*t1)],fill=stitch,width=max(2,S//90))
    return p.resize((s,s),Image.LANCZOS)
def put(shoe,p,cx,cy):
    x,y=int(cx-p.width/2),int(cy-p.height/2)
    # soft shadow
    sh=Image.new('RGBA',shoe.size,(0,0,0,0)); a=p.split()[3].point(lambda v:int(v*.45))
    blk=Image.new('RGBA',p.size,(0,0,0,255)); blk.putalpha(a); sh.alpha_composite(blk,(x+3,y+5)); sh=sh.filter(ImageFilter.GaussianBlur(5))
    shoe.alpha_composite(sh)
    # pick up the fabric's light and creases
    reg=shoe.crop((x,y,x+p.width,y+p.height)).convert('L').filter(ImageFilter.GaussianBlur(3))
    mean=ImageStat.Stat(reg).mean[0] or 1
    shade=reg.point(lambda v:max(0,min(255,int(255*(0.82+0.18*v/mean)))))
    rgb=ImageChops.multiply(p.convert('RGB'),Image.merge('RGB',[shade]*3))
    q=rgb.convert('RGBA'); q.putalpha(p.split()[3]); shoe.alpha_composite(q,(x,y))
out=os.path.join(H,'..','shoes'); os.makedirs(out,exist_ok=True)
for sid,c in SHOES.items():
    base=Image.open(os.path.join(H,'shoe_src',sid+'.png')).convert('RGBA')
    for look in 'abc':
        s=base.copy()
        if look=='a': put(s,patch('badge',c['s']),c['one'],c['y'])
        elif look=='b': put(s,patch('qr',c['s']),c['one'],c['y'])
        else: put(s,patch('badge',c['s']-10),c['two'][0],c['y']); put(s,patch('qr',c['s']-10),c['two'][1],c['y'])
        bg=Image.new('RGB',s.size,'white'); bg.paste(s,mask=s.split()[3]); bg=bg.resize((1200,int(1200*s.height/s.width)),Image.LANCZOS)
        bg.save(os.path.join(out,f'{sid}-{look}.jpg'),quality=86); print(sid,look)
