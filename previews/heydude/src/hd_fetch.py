#!/usr/bin/env python3
"""Pull HEYDUDE in-stock picks from heydude.com: name, color, image, link, price, regular price.
Usage: python3 hd_fetch.py picks.json out.json   (picks.json = [[pid, colorCode or null, group, desc], ...])"""
import json, re, sys, urllib.request
S='https://www.heydude.com/on/demandware.store/Sites-heydude_us-Site/default/'
def get(u):
    r=urllib.request.Request(S+u,headers={'User-Agent':'Mozilla/5.0','Accept':'application/json'})
    return urllib.request.urlopen(r,timeout=40).read().decode()
picks=json.load(open(sys.argv[1])); out=[]
for pid,col,grp,desc in picks:
    card=json.loads(get(f'Search-ProductCard?pid={pid}'))
    card=card.get(pid,card) if isinstance(card,dict) and pid in card else card
    api=json.loads(get(f'Product-API?pid={pid}'))['data']
    col=col or api['defaultColor']
    cv={c['colorNum']:c['colorName'] for c in api['variationData']['cvrcArray']}
    full=json.loads(get(f'Product-API?pid={pid}'))
    t=json.dumps(full)
    m=re.search(r'"colors": (\{"[0-9.]+": \{"isSale".*?\}\}), "single"',t)
    tiers=json.loads(m.group(1)); stock={}
    for v in tiers.values():
        for c in v['colors']: stock[c]=(v['price'],v['regularPrice'],c not in v['oosColors'])
    if col not in stock or not stock[col][2]:
        col=next((c for c in [api['defaultColor']]+list(cv) if c in stock and stock[c][2]),col)
    price,reg,_=stock[col]
    img=card['image'] if f'{pid}_{col}_' in card['image'] else None
    if not img:
        img=re.sub(r'/products/\d+_[A-Z0-9]+_','/products/%s_%s_'%(pid,col),card['image'])
    img=img.replace('t_ok_card','t_pdp_main') if False else img
    link=api['urls']['link']+f'?cid={col}'
    out.append(dict(pid=pid,col=col,colorName=cv.get(col,''),name=api['name'],img=img,link=link,price=price,reg=reg,group=grp,desc=desc))
    print(pid,api['name'],cv.get(col),price,reg,'img-ok' if f'{pid}_{col}_' in card['image'] else 'img-built')
json.dump(out,open(sys.argv[2],'w'),indent=1)
