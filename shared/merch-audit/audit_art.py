#!/usr/bin/env python3
"""Merch art audit: run before any store preview goes out. Fails the build on crooked or cut-off art.
Usage: python3 audit_art.py <built index.html>
Renders every design in ART (from the built page) alone in a 300x300 box and checks:
  - centered: ink bounding box center within 2.5 units of 150 horizontally (8 vertically)
  - nothing clipped at the edges of the print box
  - every straight line of text sits inside 6..294 and is centered (shadows must drop straight down)
  - no rotate() anywhere in the art (no tilted characters, cans, cards)
  - no words on top of lines: lettering may not touch or cross any line, ring, ribbon edge or ray (3px clearance)
Mark a deliberate off-center label (like a number on a helmet) with data-a="skip". A mirrored pair of angled pieces (crossed calls) is allowed with data-sym="1" on each, as long as the pair is symmetric.
Needs playwright + Chrome (--no-sandbox). Exit code 1 if anything fails."""
import asyncio, io, re, sys
from playwright.async_api import async_playwright
from PIL import Image; import numpy as np
JS = """()=>{const s=document.querySelector('#__a svg');const out=[];
 s.querySelectorAll('text').forEach(t=>{if(t.closest('pattern')||t.querySelector('textPath')||t.dataset.a==='skip')return;const b=t.getBBox();const m=t.getCTM();const k=s.getBoundingClientRect().width/300;
  const x0=(b.x*m.a+m.e)/k,x1=((b.x+b.width)*m.a+m.e)/k;out.push({t:t.textContent.slice(0,24),x0:+x0.toFixed(1),x1:+x1.toFixed(1),c:+((x0+x1)/2).toFixed(1)})});
 const rot=[...s.querySelectorAll('[transform]:not([data-sym])')].map(e=>e.getAttribute('transform')).filter(v=>/rotate\\((?!0[ )])/.test(v));return {texts:out,rot}}"""
async def main(page):
    fails = 0
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 600, 'height': 600})
        await pg.goto('file://' + page); await pg.wait_for_timeout(2500)
        keys = await pg.evaluate("()=>{document.body.innerHTML='<div id=__a></div>';document.body.style.background='transparent';return Object.keys(window.__ART||{})}")
        if not keys: print('page must expose window.__ART'); sys.exit(1)
        for k in keys:
            await pg.evaluate(f"()=>{{document.getElementById('__a').innerHTML=`<svg width=600 height=600 viewBox='0 0 300 300'>${{window.__ART['{k}']('#f3e7a6','#569c44')}}</svg>`}}")
            await pg.wait_for_timeout(120)
            a = np.array(Image.open(io.BytesIO(await pg.screenshot(omit_background=True))))[:, :, 3] > 20
            ys, xs = np.nonzero(a)
            if not len(xs): print('FAIL', k, 'renders nothing'); fails += 1; continue
            cx, cy = (xs.min()+xs.max())/4, (ys.min()+ys.max())/4
            clip = xs.min() < 2 or xs.max() > 597 or ys.min() < 2 or ys.max() > 597
            r = await pg.evaluate(JS)
            # words-on-lines check: render without wear texture, with and without text
            await pg.evaluate("()=>{document.querySelectorAll('#__a [mask]').forEach(e=>{const m=e.getAttribute('mask');if(/w\\)$/.test(m))e.removeAttribute('mask')})}")
            full = np.array(Image.open(io.BytesIO(await pg.screenshot())).convert('L')).astype(int)
            await pg.evaluate("()=>document.querySelectorAll('#__a text').forEach(t=>t.style.visibility='hidden')")
            notext = np.array(Image.open(io.BytesIO(await pg.screenshot())).convert('L')).astype(int)
            tx_px = np.abs(full-notext) > 40
            gx = np.abs(np.diff(notext, axis=1, prepend=notext[:, :1])); gy = np.abs(np.diff(notext, axis=0, prepend=notext[:1]))
            edges = (gx + gy) > 70
            d = tx_px.copy()
            for dy in (-3,-2,-1,0,1,2,3):
                for dx in (-3,-2,-1,0,1,2,3):
                    d |= np.roll(np.roll(tx_px, dy, 0), dx, 1)
            hit = d & edges
            hits = int(hit.sum())
            where = ''
            if hits > 25:
                ys2, xs2 = np.nonzero(hit); where = f'near ({int(np.median(xs2))/2:.0f},{int(np.median(ys2))/2:.0f})'
            r['overlap'] = hits
            tx = [x for x in r['texts'] if x['x0'] < 6 or x['x1'] > 294 or abs(x['c']-150) > 2.5]
            ok = abs(cx-150) <= 2.5 and abs(cy-150) <= 8 and not clip and not tx and not r['rot'] and r['overlap'] <= 25
            fails += not ok
            print(('PASS' if ok else 'FAIL'), k, f'center=({cx:.1f},{cy:.1f}) clipped={clip} tilts={r["rot"][:2]} text={tx[:2]} words_on_lines={r["overlap"]}px {where}')
        await b.close()
    print('FAILS:', fails); sys.exit(1 if fails else 0)
asyncio.run(main(sys.argv[1]))
