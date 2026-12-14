#!/usr/bin/env python3
"""Refresh HEYDUDE in-stock cards from heydude.com, then rebuild.
  python3 hd_fetch.py instock_picks.json instock.json   # pulls name, in-stock color, photo, link, price, regular price
  python3 make_instock.py instock.json instock.html      # writes the cards that build.py puts at __INSTOCK__
heydude.com does not allow cross-site reads, so prices are baked in: run both again to refresh."""
import json, sys, html
d=json.load(open(sys.argv[1])); m=lambda v:'$%.2f'%v; out=[]
S='color:var(--mute);font-size:16px;font-weight:500;margin-left:6px'
for x in d:
    img=x['img'].replace('t_ok_card/f_auto%2Cq_auto','f_auto%2Cq_auto%2Cw_700')
    pr=m(x['price'])+(f' <s style="{S}">{m(x["reg"])}</s>' if x['reg']>x['price'] else '')
    tag='Sale' if x['reg']>x['price'] else 'In stock'
    n=html.escape(x['name']); out.append(f'<article class="card"><div class="stage isk"><span class="tag">{tag}</span><img src="{img}" alt="{n}, {html.escape(x["colorName"])}" loading="lazy"></div><div class="info"><p class="coll">{html.escape(x["group"])} · ships from HEYDUDE</p><h3>{n}</h3><p class="desc">{html.escape(x["desc"])} · {html.escape(x["colorName"])}</p><div class="row"><div class="price" data-hd="{x["pid"]}:{x["col"]}">{pr}</div></div><a class="cta" href="{x["link"]}" target="_blank" rel="noopener">Buy on heydude.com</a></div></article>')
open(sys.argv[2],'w').write('<div class="grid">'+''.join(out)+'</div>'); print('cards',len(out))
