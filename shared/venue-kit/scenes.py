#!/usr/bin/env python3
"""Render a venue's new scenes for the door-scan partnership video.
python3 scenes.py <cfg.json>  -> writes intro_<k>.mp4 (7.6s), scroll_<k>.mp4 (9.2s), end_<k>.mp4 (7.4s), patch_<k>.png
cfg: key, name (intro line, caps), short (card title), acc, accink, lb (logo plate bg), logo (png path), photo (jpg path), page (local index.html path)"""
import json, sys, base64, io, subprocess, os
from PIL import Image
from playwright.sync_api import sync_playwright
C = json.load(open(sys.argv[1])); K = C['key']; FPS = 30
def uri(p, fmt='JPEG', mx=1920):
    i = Image.open(p).convert('RGBA' if fmt == 'PNG' else 'RGB'); i.thumbnail((mx, mx)); b = io.BytesIO()
    i.save(b, fmt, **({'quality': 90} if fmt == 'JPEG' else {})); return f'data:image/{fmt.lower()};base64,' + base64.b64encode(b.getvalue()).decode()
PH, LG = uri(C['photo']), uri(C['logo'], 'PNG', 1000)
HEAD = f"""<!DOCTYPE html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Inter:wght@600;800&display=swap" rel="stylesheet">
<style>:root{{--a:{C['acc']};--ai:{C['accink']};--lb:{C['lb']}}}html,body{{margin:0;background:#000;width:1080px;height:1920px;overflow:hidden}}
.bg{{position:absolute;left:0;top:0;width:1080px;height:1920px;object-fit:cover;transform-origin:50% 45%}}
.vig{{position:absolute;inset:0;background:radial-gradient(120% 80% at 50% 40%,rgba(0,0,0,0) 45%,rgba(0,0,0,.55) 100%),linear-gradient(180deg,rgba(0,0,0,.45),rgba(0,0,0,0) 28%,rgba(0,0,0,0) 55%,rgba(0,0,0,.85))}}
.logo{{position:absolute;top:120px;left:220px;width:640px;height:580px;box-sizing:border-box;padding:40px;border-radius:44px;background:var(--lb);object-fit:contain;filter:drop-shadow(0 6px 20px rgba(0,0,0,.7))}}
.ptn{{position:absolute;left:60px;right:60px;top:740px;text-align:center;font:400 54px/1.05 'Bebas Neue';color:#f1ede0;letter-spacing:2px;text-shadow:0 4px 18px rgba(0,0,0,.9)}}.ptn b{{color:var(--a);font-weight:400;display:block;font-size:96px;letter-spacing:6px}}
.end{{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:34px;text-align:center}}
.end img{{width:620px;height:520px;box-sizing:border-box;padding:36px;border-radius:44px;background:var(--lb);object-fit:contain}}.x{{font:400 66px 'Bebas Neue';color:#f1ede0;letter-spacing:4px}}
.pill{{background:var(--a);color:var(--ai);border-radius:30px;padding:30px 60px;font:400 80px/1 'Bebas Neue'}}.pill small{{display:block;font:800 34px Inter;margin-top:8px}}
.lab{{position:absolute;left:0;right:0;bottom:30px;text-align:center;font:400 70px/1 'Bebas Neue';color:#f1ede0;text-shadow:0 4px 16px rgba(0,0,0,.9)}}.lab b{{color:var(--a);font-weight:400}}
#blk{{position:absolute;inset:0;background:#000}}</style></head><body>"""
JS = "<script>const $=i=>document.getElementById(i),cl=x=>Math.max(0,Math.min(1,x)),sg=(t,a,b)=>cl((t-a)/(b-a)),ez=x=>x*x*(3-2*x),win=(t,a,b)=>Math.min(sg(t,a,a+.4),1-sg(t,b-.4,b));"
intro = HEAD + f"""<img class="bg" id="bg" src="{PH}"><div class="vig"></div><img class="logo" id="lg" src="{LG}"><div class="ptn" id="pt">{C['name']} × CENTER STAGE HQ<b>PARTNERSHIP</b></div><div id="blk"></div>
{JS}window.frame=t=>{{$('bg').style.transform=`scale(${{1.04+.07*cl(t/7.6)}})`;$('lg').style.opacity=win(t,.4,7.4);$('lg').style.transform=`scale(${{.9+.1*ez(sg(t,.4,1.6))}})`;$('pt').style.opacity=win(t,1.4,7.4);$('blk').style.opacity=Math.max(1-sg(t,0,.6),sg(t,7.1,7.6))}};frame(0)</script></body></html>"""
end = HEAD + f"""<img class="bg" src="{PH}" style="filter:blur(18px) brightness(.28)"><div class="end"><img id="el" src="{LG}"><div class="x">×&nbsp; CENTER STAGE HQ · PARTNERSHIP</div><div class="pill">FREE TO GET IN.<br>SCAN TO GET IN.<small>FREE 30-DAY TEST</small></div></div><div id="blk"></div>
{JS}window.frame=t=>{{$('el').style.transform=`scale(${{.92+.08*ez(sg(t,.2,1.2))}})`;$('blk').style.opacity=Math.max(1-sg(t,0,.5),sg(t,6.4,7.4))}};frame(0)</script></body></html>"""
scroll = HEAD + f"""<img class="bg" src="{PH}" style="filter:blur(22px) brightness(.4);transform:scale(1.1)"><div class="lab">{C['short']} PAGE · <b>ALL IN ONE PLACE</b></div>
<div style="position:absolute;left:152px;top:150px;width:776px;height:1637px;border-radius:96px;background:#0b0b0c;box-shadow:0 30px 80px rgba(0,0,0,.7),inset 0 0 0 4px #2b2b2e"></div>
<div style="position:absolute;left:170px;top:168px;width:740px;height:1601px;border-radius:80px;overflow:hidden;background:#fff"><iframe id="fr" src="{C['page_url']}" style="width:390px;height:844px;border:0;transform:scale(1.8974);transform-origin:0 0"></iframe></div>
<div style="position:absolute;left:430px;top:186px;width:220px;height:44px;border-radius:22px;background:#0b0b0c"></div><div id="blk"></div>
{JS}window.frame=(t,y)=>{{$('fr').contentWindow.scrollTo(0,y);$('blk').style.opacity=Math.max(1-sg(t,0,.35),sg(t,8.85,9.2))}};</script></body></html>"""
patch = f"""<!DOCTYPE html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&display=swap" rel="stylesheet"><style>html,body{{margin:0;background:transparent;width:1080px;height:1920px}}
#p{{position:absolute;left:112px;top:170px;width:684px;height:72px;background:rgba(13,8,5,.96);border-radius:10px;-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 3%,#000 90%,transparent 100%),linear-gradient(180deg,transparent 0,#000 12%,#000 88%,transparent 100%);-webkit-mask-composite:source-in;mask-composite:intersect}}#t{{position:absolute;left:123px;top:181px;font:400 50px/1 'Bebas Neue';color:#f1ede0;white-space:nowrap}}</style></head><body><div id="p"></div><div id="t">{C['short']} · GUEST LIST</div></body></html>"""
for n, h in [('intro', intro), ('end', end), ('scroll', scroll), ('patch', patch)]: open(f'{n}_{K}.html', 'w').write(h)

def enc(out):
    tmp = out.replace('.mp4', '.part.mp4')
    return tmp, subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', str(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-r', str(FPS), tmp], stdin=subprocess.PIPE)
with sync_playwright() as p:
    br = p.chromium.launch(args=['--no-sandbox'])
    g = br.new_page(viewport={'width': 1080, 'height': 1920})
    g.goto(f'file://{os.getcwd()}/patch_{K}.html'); g.wait_for_timeout(1500); g.screenshot(path=f'patch_{K}.png', omit_background=True)
    for n, dur in [('intro', 7.6), ('end', 7.4)]:
        g.goto(f'file://{os.getcwd()}/{n}_{K}.html'); g.wait_for_timeout(2000)
        tmp, ff = enc(f'{n}_{K}.mp4')
        for i in range(round(dur * FPS)):
            g.evaluate(f'frame({i / FPS})'); ff.stdin.write(g.screenshot(type='jpeg', quality=92))
        ff.stdin.close(); ff.wait(); os.replace(tmp, f'{n}_{K}.mp4')
    g.goto(f'http://localhost:8766/vid/scroll_{K}.html'); g.wait_for_timeout(3500)
    fr = g.frames[1]; H = fr.evaluate('document.documentElement.scrollHeight')
    for y in range(0, H, 700): fr.evaluate(f'scrollTo(0,{y})'); g.wait_for_timeout(40)
    secs = fr.evaluate("({feat:document.getElementById('feat').offsetTop,menu:document.getElementById('menu').offsetTop,studio:document.getElementById('studio').offsetTop})")
    SEG = [(0, 2.3, 0, 160), (2.3, 4.6, secs['feat'] - 40, secs['feat'] + 380), (4.6, 7.0, secs['menu'] - 20, secs['menu'] + 420), (7.0, 9.2, secs['studio'] - 20, secs['studio'] + 260)]
    tmp, ff = enc(f'scroll_{K}.mp4'); ease = lambda x: x * x * (3 - 2 * x)
    for a, b, y0, y1 in SEG:
        n = round((b - a) * FPS)
        for k in range(n):
            t = a + k / FPS; y = y0 + (y1 - y0) * ease(k / max(1, n - 1))
            g.evaluate(f'frame({t},{y:.1f})'); ff.stdin.write(g.screenshot(type='jpeg', quality=90))
    ff.stdin.close(); ff.wait(); os.replace(tmp, f'scroll_{K}.mp4')
    br.close()
print('scenes ok', K, secs)
