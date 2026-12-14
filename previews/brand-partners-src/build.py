#!/usr/bin/env python3
"""Brand partner pages (CSHQ). python3 build.py <out_root>"""
import json, sys, os, html
QR = open('/home/claude/bp/qr.txt').read().strip()
BADGE = open('/home/claude/bp/badge.txt').read().strip()

BRANDS = [
 dict(slug='nuthin-fancy', name='Nuthin Fancy', short='NF', kind='Outdoor apparel · hunting, fishing & golf',
      font="'Rye',serif", send='3 snapback hats',kids='10 hats',shop='',gear=[('cap','Snapback hats','Trucker and rope caps'),('beanie','Beanies','Stocking caps for cold mornings'),('tee','Tees & long sleeves','Everyday outdoor shirts'),('hood','Hoodies','Layers for the stand or the course'),('polo','NF Golf','Polos and quarter zips')],about='Outdoor apparel for hunting, fishing and golf. Hats first, and a crowd that likes it real.', each='a Nuthin Fancy snapback',
      line='Hats for people who live outside. Now riding on Broadway.',
      facts=['Hats, beanies, tees and hoodies built for hunting, fishing and golf.','Already on the shelf at big outdoor retailers.','A name that fits a Nashville crowd that likes it real.'],
      themes=[('Field','#2f3a24','#c9a24a','#f3ead7'),('Blaze','#1d1d1b','#ff6a13','#f5efe4'),('River','#16313b','#8fc1b5','#eef4f1')]),
 dict(slug='crocs', name='Crocs', short='C', kind='Footwear · Classic Clogs, Jibbitz charms',
      font="'Oswald',sans-serif", send='3 pairs of Crocs',kids='10 pairs',shop='https://www.crocs.com',gear=[('clog','Classic Clogs','The original, in every color'),('charm','Jibbitz charms','Make every pair your own'),('sandal','Sandals & slides','Easy summer pairs'),('boot','Boots & lined','Cold-weather comfort')],about='Comfort footwear made to be customized, and the parent company of HEYDUDE.', each='Crocs, decked out with Jibbitz',
      line='The loudest shoe in the room, on the loudest street in Music City.',
      facts=['Owns HEYDUDE too, so one partner covers two brands.','Built for comfort, made to be customized with charms.','Fans love showing them off. We put them on stage.'],
      themes=[('Lime','#132a13','#8cc63f','#f1f7e8'),('Night','#121212','#ffd23f','#f6f2e6'),('Pool','#0f2a44','#5ec8f2','#ecf6fb')]),
 dict(slug='heydude', name='HEYDUDE', short='HD', kind='Footwear · casual slip-ons',
      font="'Oswald',sans-serif", send='3 pairs of HEYDUDE',kids='10 pairs',shop='https://www.heydude.com',gear=[('slip','Wally (men)','The classic slip-on'),('slip','Wendy (women)','Light and easy'),('sneaker','Sneakers','Lace-ups for long days'),('boot','Boots','Slip-on boots for colder nights')],about='Light, casual slip-ons founded in Italy in 2008, now part of Crocs, Inc.', each='HEYDUDE slip-ons',
      line='Easy shoes for long nights: load-in to last call.',
      facts=['Started in Italy in 2008, now part of the Crocs family.','Light, slip-on and made for being on your feet all night.','A natural fit for musicians and the crowds that follow them.'],
      themes=[('Denim','#1c2b45','#d9b382','#f3efe7'),('Sand','#2b2620','#e7c59a','#f7f1e8'),('Smoke','#202326','#9fb4c7','#eef1f4')]),
]
FOUNDERS = [('CJ','CJ Johnson','Founder · artist, TN Wolves'),('KH','Keith Hopkins','Co-founder'),('BV','Big Vinny','Co-founder · Overall Attractions')]

CSS = r"""
*{box-sizing:border-box;margin:0}body{font-family:Inter,system-ui,sans-serif;background:var(--bg);color:var(--ink);-webkit-font-smoothing:antialiased}
:root{--bg:#0d0d0f;--card:#17171b;--line:#2a2a30;--ink:#f4f1ea;--soft:#a9a6a0}
.top{background:#000;color:#bbb;font-size:12px;text-align:center;padding:8px 12px}
.wrap{max-width:760px;margin:0 auto;padding:0 16px 60px}
.cover{height:210px;border-radius:0 0 22px 22px;background:linear-gradient(135deg,var(--b1) 0%,color-mix(in srgb,var(--b1) 60%,#000) 100%);position:relative;overflow:hidden}
.cover:before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(-35deg,transparent 0 26px,color-mix(in srgb,var(--b2) 18%,transparent) 26px 28px)}
.cover .big{position:absolute;right:-10px;bottom:-34px;font-size:150px;line-height:1;color:color-mix(in srgb,var(--b2) 30%,transparent);font-family:var(--bf);letter-spacing:-2px}
.head{display:flex;gap:16px;align-items:flex-end;margin-top:-56px;position:relative;padding:0 6px}
.av{width:112px;height:112px;border-radius:50%;background:var(--b1);border:5px solid var(--bg);display:grid;place-items:center;color:var(--b2);font:44px var(--bf);box-shadow:0 0 0 2px var(--b2) inset}
.who h1{font:34px var(--bf);line-height:1.05}.pill{display:inline-block;background:var(--b2);color:var(--b1);font:700 11px Oswald,sans-serif;letter-spacing:2px;padding:4px 10px;border-radius:99px;margin-bottom:6px}
.kind{color:var(--soft);font-size:14px;margin-top:4px}
.acts{display:flex;gap:10px;margin:16px 6px 0}.btn{flex:1;border:0;border-radius:12px;padding:12px;font:700 15px Inter;cursor:pointer}.b1{background:var(--b2);color:var(--b1)}.b2{background:var(--card);color:var(--ink);border:1px solid var(--line)}
.stats{display:flex;gap:22px;margin:14px 6px 0;color:var(--soft);font-size:14px}.stats b{color:var(--ink)}
.themes{display:flex;gap:8px;margin:14px 6px 0;align-items:center;color:var(--soft);font-size:12px}.themes button{border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:99px;padding:6px 12px;font:600 12px Inter;cursor:pointer}.themes button[aria-pressed=true]{background:var(--b2);color:var(--b1);border-color:var(--b2)}
h2{font:700 13px Oswald,sans-serif;letter-spacing:3px;color:var(--b2);margin:34px 6px 12px;text-transform:uppercase}
.friends{display:flex;gap:12px;overflow-x:auto;padding:0 6px 4px}.fr{min-width:84px;text-align:center;font-size:12px;color:var(--soft)}.fr .c{width:64px;height:64px;border-radius:50%;margin:0 auto 6px;display:grid;place-items:center;background:var(--card);border:2px solid var(--line);color:var(--ink);font:700 18px Oswald}.fr .c img{width:100%;height:100%;border-radius:50%;object-fit:cover}.fr.open .c{border-style:dashed;color:var(--soft)}
.deal{background:linear-gradient(160deg,var(--b1),#0d0d0f 120%);border:1px solid color-mix(in srgb,var(--b2) 50%,transparent);border-radius:20px;padding:24px;margin:0 6px}
.deal .h{font:40px var(--bf);line-height:1.05;color:var(--b3)}.deal .h em{color:var(--b2);font-style:normal}.deal p{color:color-mix(in srgb,var(--b3) 80%,transparent);margin-top:10px;line-height:1.5}
.steps{display:grid;gap:10px;margin-top:18px}.st{display:flex;gap:12px;align-items:flex-start;background:rgba(0,0,0,.28);border-radius:14px;padding:12px 14px}.st .n{min-width:30px;height:30px;border-radius:50%;background:var(--b2);color:var(--b1);display:grid;place-items:center;font:700 15px Oswald}.st b{display:block}.st span{color:var(--soft);font-size:14px}
.fd{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;padding:0 6px}.f{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px;text-align:center}.f .c{width:58px;height:58px;border-radius:50%;margin:0 auto 8px;background:var(--b1);color:var(--b2);display:grid;place-items:center;font:700 20px Oswald;border:2px solid var(--b2)}.f b{display:block;font-size:14px}.f span{display:block;color:var(--soft);font-size:11px;margin-top:2px}.f i{display:block;margin-top:8px;font-style:normal;font-size:12px;color:var(--b2)}
.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;padding:0 6px}.g{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px}.g b{display:block;margin-bottom:4px}.g span{color:var(--soft);font-size:14px;line-height:1.45}
.facts{padding:0 6px;display:grid;gap:8px}.facts div{background:var(--card);border-left:3px solid var(--b2);border-radius:10px;padding:10px 12px;color:var(--soft);font-size:14px}
.qr{display:flex;gap:16px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:18px;padding:16px;margin:0 6px}.qr img{width:120px;height:120px;border-radius:10px;background:#fff;padding:6px;border:3px solid var(--b2)}.qr b{display:block;font-size:17px}.qr span{color:var(--soft);font-size:14px}
.accept{margin:28px 6px 0}.accept .btn{width:100%;padding:16px;font-size:17px}
.toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:var(--b2);color:var(--b1);padding:12px 18px;border-radius:12px;font-weight:700;opacity:0;transition:.3s}.toast.on{opacity:1}
footer{color:#6d6a66;font-size:12px;text-align:center;margin-top:40px}
@media(max-width:520px){.who h1{font-size:28px}.deal .h{font-size:32px}.grid{grid-template-columns:1fr}.fd{gap:8px}.f{padding:10px}}
"""

def deal(b):
    e = html.escape
    themes = json.dumps(b['themes'])
    fr = ''.join(f'<div class="fr"><div class="c">{i}</div>{e(n.split()[0] if n!="Big Vinny" else "Vinny")}</div>' for i,n,_ in FOUNDERS)
    fd = ''.join(f'<div class="f"><div class="c">{i}</div><b>{e(n)}</b><span>{e(r)}</span><i>Wears {e(b["each"])}</i></div>' for i,n,r in FOUNDERS)
    facts = ''.join(f'<div>{e(x)}</div>' for x in b['facts'])
    gets = [('Real people wearing it','The 3 of us wear it at our shows, on Broadway, in the studio and at every venue we pitch.'),
            ('Your page inside CSHQ','A brand partner page in the Center Stage HQ app that artists and fans follow.'),
            ('Every scan tracked','Our partnership QR sends people to your page, and you see every scan.'),
            ('Content every month','Photos and short videos of your gear in the wild, ready for your socials.')]
    g = ''.join(f'<div class="g"><b>{e(a)}</b><span>{e(c)}</span></div>' for a,c in gets)
    return f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>{e(b['name'])} × Center Stage HQ · Partner deal</title>
<link href="https://fonts.googleapis.com/css2?family=Rye&family=Oswald:wght@500;700&family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
<style>{CSS}</style></head><body style="--bf:{b['font']}">
<div class="top">Partner deal for {e(b['name'])} · concept preview by Center Stage HQ</div>
<div class="wrap">
<div class="cover"><div class="big">{e(b['short'])}</div></div>
<div class="head"><div class="av">{e(b['short'])}</div><div class="who"><span class="pill">BRAND PARTNER</span><h1>{e(b['name'])}</h1><div class="kind">{e(b['kind'])}</div></div></div>
<div class="acts"><button class="btn b1" id="fol">Follow</button><button class="btn b2">Message</button></div>
<div class="stats"><span><b id="fc">0</b> followers</span><span><b>4</b> partners</span><span><b>3</b> founders wearing</span></div>
<div class="themes">Look <span id="tb"></span></div>
<h2>Top friends &amp; partners</h2>
<div class="friends"><div class="fr"><div class="c"><img src="{BADGE}" alt="Center Stage HQ"></div>CSHQ</div>{fr}<div class="fr open"><div class="c">+</div>Open</div></div>
<h2>The partner deal</h2>
<div class="deal"><div class="h">Send us <em>{e(b['send'])}</em>.<br>We wear them everywhere.</div>
<p>{e(b['line'])} No fee, no contract. You send the 3 founders of Center Stage HQ your gear, and we rep {e(b['name'])} like we work for you.</p>
<div class="steps"><div class="st"><div class="n">1</div><div><b>You send {e(b['send'])}</b><span>One for each founder. You pick the styles, or let us.</span></div></div>
<div class="st"><div class="n">2</div><div><b>We build your partner page</b><span>This page goes live inside Center Stage HQ, and fans can follow you.</span></div></div>
<div class="st"><div class="n">3</div><div><b>We wear it and post it</b><span>Live shows, Broadway, studios and venue meetings, with your tag every time.</span></div></div></div></div>
<h2>Gear up the next class</h2>
<div class="deal" style="background:linear-gradient(160deg,#1a1440,#0d0d0f 120%);border-color:#8b7bff66"><span class="pill" style="background:#ffd23f;color:#1a1440">NONPROFIT</span>
<div class="h" style="margin-top:8px">Center Stage <em style="color:#ffd23f">Build Academy</em></div>
<p>Our nonprofit, Center Stage Build Academy Inc., runs a free summer program where kids 10 and up learn to build their own apps online, with mentors guiding every builder. The first class of 10 builders starts in summer 2027.</p>
<div class="steps"><div class="st"><div class="n" style="background:#ffd23f;color:#1a1440">+</div><div><b>Donate {e(b['kids'])} for the first graduating class</b><span>Every builder who finishes gets one at graduation. This part goes to the nonprofit, and you get a donation receipt for it.</span></div></div>
<div class="st"><div class="n" style="background:#ffd23f;color:#1a1440">&#9733;</div><div><b>Thanked as a founding sponsor</b><span>Your name goes on the Academy's sponsor wall at centerstagebuildacademy.org and in our graduation posts.</span></div></div></div></div>
<h2>Worn by the founders</h2><div class="fd">{fd}</div>
<h2>What {e(b['name'])} gets</h2><div class="grid">{g}</div>
<h2>Why {e(b['name'])}</h2><div class="facts">{facts}</div>
<h2>Partnership QR</h2>
<div class="qr"><img src="{QR}" alt="Center Stage HQ QR code"><div><b>Scan to follow {e(b['name'])} on CSHQ</b><span>This code goes on our posts and promo cards, and it points people to your page.</span></div></div>
<div class="accept"><button class="btn b1" id="acc">Accept the partner deal</button><a class="btn b2" href="./" style="display:block;text-align:center;text-decoration:none;margin-top:10px">See your page</a></div>
<footer>Center Stage HQ · Nashville, TN · This is a concept preview. {e(b['name'])} is not affiliated with Center Stage HQ until the deal is accepted.</footer>
</div><div class="toast" id="t">Preview only. We'll reach out to set it up.</div>
<script>
const T={themes};const tb=document.getElementById('tb');let cur=0;
function set(i){{cur=i;const [n,b1,b2,b3]=T[i];const r=document.documentElement.style;r.setProperty('--b1',b1);r.setProperty('--b2',b2);r.setProperty('--b3',b3);
 tb.querySelectorAll('button').forEach((x,k)=>x.setAttribute('aria-pressed',k===i));try{{localStorage.setItem('bp-{b['slug']}',i)}}catch(e){{}}}}
T.forEach((t,i)=>{{const x=document.createElement('button');x.textContent=String.fromCharCode(65+i)+' · '+t[0];x.onclick=()=>set(i);tb.appendChild(x)}});
let s=0;try{{s=+localStorage.getItem('bp-{b['slug']}')||0}}catch(e){{}}set(s);
const t=document.getElementById('t');const toast=m=>{{t.textContent=m;t.classList.add('on');setTimeout(()=>t.classList.remove('on'),2200)}};
document.getElementById('acc').onclick=()=>toast('Preview only. We\\'ll reach out to set it up.');
const f=document.getElementById('fol');f.onclick=()=>{{const on=f.textContent==='Follow';f.textContent=on?'Following':'Follow';document.getElementById('fc').textContent=on?1:0}};
</script></body></html>"""

ICON={'cap':'🧢','beanie':'❄️','tee':'👕','hood':'🧥','polo':'⛳','clog':'🌈','charm':'✨','sandal':'🩴','boot':'🥾','slip':'👟','sneaker':'👟'}
PCSS = r"""
.tabs{display:flex;gap:6px;overflow-x:auto;margin:18px 6px 0;position:sticky;top:0;background:var(--bg);padding:8px 0;z-index:5}.tabs a{white-space:nowrap;color:var(--soft);text-decoration:none;font:600 13px Inter;padding:7px 12px;border-radius:99px;border:1px solid var(--line)}.tabs a:first-child{background:var(--b2);color:var(--b1);border-color:var(--b2)}
.gear{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;padding:0 6px}.ge{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px;text-decoration:none;color:var(--ink);display:block}.ge .ic{width:46px;height:46px;border-radius:12px;background:var(--b1);display:grid;place-items:center;font-size:24px;border:1px solid var(--b2);margin-bottom:10px}.ge b{display:block}.ge span{color:var(--soft);font-size:13px}.ge i{display:block;margin-top:8px;font-style:normal;color:var(--b2);font-size:12px;font-weight:700}
.spon{display:flex;gap:14px;align-items:center;background:linear-gradient(160deg,#1a1440,#0d0d0f 130%);border:1px solid #8b7bff66;border-radius:18px;padding:16px;margin:0 6px}.spon .bd{min-width:64px;height:64px;border-radius:50%;background:#ffd23f;color:#1a1440;display:grid;place-items:center;font:28px Rye}.spon b{display:block}.spon span{color:#c9c3ee;font-size:14px}
.about{margin:0 6px;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:16px;color:var(--soft);line-height:1.55}
.fab{position:fixed;right:16px;bottom:18px;background:var(--b2);color:var(--b1);font:700 14px Inter;padding:13px 18px;border-radius:99px;text-decoration:none;box-shadow:0 10px 30px rgba(0,0,0,.5)}
"""
def brand(b):
    e=html.escape
    themes=json.dumps(b['themes'])
    shop=f'<a class="btn b2" href="{e(b["shop"])}" style="text-align:center;text-decoration:none">Shop</a>' if b['shop'] else '<button class="btn b2">Shop</button>'
    gear=''.join(f'<a class="ge"{(" href="+chr(34)+e(b["shop"])+chr(34)) if b["shop"] else ""}><div class="ic">{ICON[k]}</div><b>{e(n)}</b><span>{e(d)}</span><i>Shop {e(b["name"])} &rsaquo;</i></a>' for k,n,d in b['gear'])
    fr=''.join(f'<div class="fr"><div class="c">{i}</div>{e(n.split()[0] if n!="Big Vinny" else "Vinny")}</div>' for i,n,_ in FOUNDERS)
    fd=''.join(f'<div class="f"><div class="c">{i}</div><b>{e(n)}</b><span>{e(r)}</span><i>Wears {e(b["each"])}</i></div>' for i,n,r in FOUNDERS)
    facts=''.join(f'<div>{e(x)}</div>' for x in b['facts'])
    return f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>{e(b['name'])} on Center Stage HQ</title>
<link href="https://fonts.googleapis.com/css2?family=Rye&family=Oswald:wght@500;700&family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
<style>{CSS}{PCSS}</style></head><body style="--bf:{b['font']}">
<div class="top">Concept preview by Center Stage HQ for {e(b['name'])} · not public</div>
<div class="wrap">
<div class="cover"><div class="big">{e(b['short'])}</div></div>
<div class="head"><div class="av">{e(b['short'])}</div><div class="who"><span class="pill">BRAND</span><h1>{e(b['name'])}</h1><div class="kind">{e(b['kind'])}</div></div></div>
<div class="acts"><button class="btn b1" id="fol">Follow</button>{shop}<button class="btn b2">Message</button></div>
<div class="stats"><span><b id="fc">0</b> followers</span><span><b>4</b> partners</span><span><b>3</b> founders wearing</span></div>
<div class="themes">Look <span id="tb"></span></div>
<div class="tabs"><a href="#gear">Gear</a><a href="#worn">Worn by</a><a href="#academy">Academy</a><a href="#about">About</a></div>
<h2>Top friends &amp; partners</h2>
<div class="friends"><div class="fr"><div class="c"><img src="{BADGE}" alt="Center Stage HQ"></div>CSHQ</div>{fr}<div class="fr"><div class="c" style="background:#ffd23f;color:#1a1440">CSBA</div>Academy</div><div class="fr open"><div class="c">+</div>Open</div></div>
<h2 id="gear">The gear</h2><div class="gear">{gear}</div>
<h2 id="worn">Worn by Center Stage HQ</h2><div class="fd">{fd}</div>
<h2 id="academy">Building the next class</h2>
<div class="spon"><div class="bd">&#9733;</div><div><b>Founding sponsor · Center Stage Build Academy</b><span>Gear for the first graduating class of young app builders, summer 2027. Center Stage Build Academy Inc. is our nonprofit.</span></div></div>
<h2 id="about">About</h2><div class="about">{e(b['about'])}</div>
<h2>Why it fits Center Stage</h2><div class="facts">{facts}</div>
<h2>Follow on CSHQ</h2>
<div class="qr"><img src="{QR}" alt="Center Stage HQ QR code"><div><b>Scan to follow {e(b['name'])}</b><span>Get drops, see where the founders wear it next, and shop the gear.</span></div></div>
<footer>Center Stage HQ · Nashville, TN · Concept preview. {e(b['name'])} is not affiliated with Center Stage HQ until a partnership is agreed.</footer>
</div><a class="fab" href="deal.html">See the partner deal &rsaquo;</a>
<script>
const T={themes};const tb=document.getElementById('tb');
function set(i){{const [n,b1,b2,b3]=T[i];const r=document.documentElement.style;r.setProperty('--b1',b1);r.setProperty('--b2',b2);r.setProperty('--b3',b3);
 tb.querySelectorAll('button').forEach((x,k)=>x.setAttribute('aria-pressed',k===i));try{{localStorage.setItem('bp-{b['slug']}',i)}}catch(e){{}}}}
T.forEach((t,i)=>{{const x=document.createElement('button');x.textContent=String.fromCharCode(65+i)+' · '+t[0];x.onclick=()=>set(i);tb.appendChild(x)}});
let s=0;try{{s=+localStorage.getItem('bp-{b['slug']}')||0}}catch(e){{}}set(s);
const f=document.getElementById('fol');f.onclick=()=>{{const on=f.textContent==='Follow';f.textContent=on?'Following':'Follow';document.getElementById('fc').textContent=on?1:0}};
</script></body></html>"""

root = sys.argv[1]
for b in BRANDS:
    d = os.path.join(root, b['slug']); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, 'index.html'), 'w').write(brand(b))
    open(os.path.join(d, 'deal.html'), 'w').write(deal(b))
    print('built', d)
