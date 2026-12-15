import re
s=open("assets/template.html").read()
# 1. remove palace ART + DES (between __ART__ and 'const C=')
a=s.index("__ART__")+len("__ART__"); c=s.index("const C={")
s=s[:a]+"\n"+s[c:]
# keep P (in art file); DES lives in art file now
# 2. PR array
pr="""const PR=[
 ['Tees','Heavyweight tee','tee','',0,'yes',['black','white'],0,['F','B'],['print','emb','patch']],
 ['Fleece','Pullover hoodie','hood','',0,'yes',['black','navy','red','white','army','char','sand','forest','maroon','bone','heather'],0,['F','B'],['print','emb','patch']],
 ['Long sleeves','Long sleeve tee','long','',0,'yes',['black','navy','red','white','army','heather','dgreen','sand','maroon','bone'],0,['F','B'],['print','emb','patch']],
 ['Jackets','Lightweight bomber','jkt','',0,'yes',['black','army'],0,['F','B'],['print','emb','patch']],
 ['Headwear','Chunky knit beanie','bean','',0,'yes',['char','black','navy','maroon'],0,['F'],['patch']],
 ['Headwear','Chambray bucket hat','buck','',0,'yes',['chambray','indigo','bdenim'],0,['F'],['print','emb','patch']]
];"""
s=re.sub(r"const PR=\[.*?\n\];",lambda m:pr,s,flags=re.S)
# POS
s=s.replace("const POS={tee:'tee',hoodie:'hood',jacket:'jkt',crew:'long',hat:'cap'};","const POS={tee:'tee',hoodie:'hood',jacket:'jkt',crew:'long',beanie:'bean',bucket:'buck'};")
s=s.replace("cap:{c:'front',m:'front',b:'back'}}","cap:{c:'front',m:'front',b:'back'},bean:{c:'front',m:'front',b:'back'},buck:{c:'front',m:'front',b:'back'}}")
# INK
s=re.sub(r"const INK=\{.*?\};","const INK={gold:['#f5b800','#f4f4f2'],red:['#0c0c0e','#d99a00'],cream:['#f4f4f2','#f5b800'],black:['#0c0c0e','#f5b800'],white:['#ffffff','#f5b800'],navy:['#1b2440','#f5b800']};",s,flags=re.S)
s=s.replace("Palace gold &amp; cream","Yellow &amp; white").replace("Palace red &amp; gold","Black &amp; yellow").replace("Cream &amp; red","White &amp; yellow").replace("Black &amp; gold","Black &amp; yellow ink").replace("White &amp; red","White").replace("Navy &amp; gold","Navy &amp; yellow")
# colors/hex
M={'#6b0f1f':'#141416','#3d0812':'#08080a','#e0ad45':'#f5b800','#2a0d12':'#0c0c0e','#8f1a2c':'#26262b','#f7ecdc':'#f4f4f2','#f0d9c4':'#d9d9d4','#fff4e0':'#ffffff','#e8c9b0':'#b9b9b4','#fbf6ec':'#f6f4ee','#1c0b0f':'#0c0c0e','#f3ece2':'#ecebe6','#341a1f':'#17171a','#ead9c5':'#dcdad2','#4a2128':'#2a2a2f','#6e5257':'#5f5f63','#c9b2a6':'#a8a8ac','#2a1217':'#17171a','#f4e6cf':'#f4f4f2','#f6d27a':'#ffd45e','#160809':'#0f0f11','#f4ebdc':'#efede6','#b3121f':'#f5b800'}
for k,v in M.items(): s=s.replace(k,v)
s=s.replace("Rye,Georgia,serif","'Bebas Neue',Oswald,Impact,sans-serif").replace('family=Rye&family=Oswald:wght@500;700&family=Yellowtail&family=Inter','family=Bebas+Neue&family=Oswald:wght@500;700&family=Inter')
s=s.replace("font-family=\"Rye\"","")
# head
s=re.sub(r'<title>.*?</title>\s*<meta name="claude:search"[^>]*>','<title>Center Stage HQ merch store preview</title>',s,flags=re.S)
s=s.replace("Concept preview by Center Stage HQ for Nashville Palace — not for sale","Concept preview of the Center Stage HQ merch store — not for sale").replace("<span>Store by <b>Center Stage HQ</b></span>","<span>Made-to-order <b>merch for bands</b></span>")
# hero
s=s.replace("<h1>Nashville Palace store preview</h1>","<h1>Take center stage in your own merch</h1>")
s=re.sub(r'<p>A Center Stage HQ concept for the Palace:.*?</p>','<p>The Center Stage HQ merch line: real garments, real print and embroidery spots, and a studio where any band can put a logo on everything. Every piece is made to order.</p>',s,flags=re.S)
s=s.replace('<div class="addr">2611 McGavock Pike · Music Valley, Nashville</div>','<div class="addr">centerstagehq.app</div>')
s=s.replace("$('heroArt').innerHTML=`<svg viewBox=\"0 0 300 300\">${ART.marquee('#0c0c0e','#ffd45e',0)}</svg>`;","$('heroArt').innerHTML=`<svg viewBox=\"0 0 300 300\">${ART.wm('#f4f4f2','#f5b800')}</svg>`;")
s=s.replace("$('gcrown').innerHTML=`<svg viewBox=\"0 0 300 300\" width=\"96\" height=\"96\">${ART.crown('#141416','#f5b800')}</svg>`;","$('gcrown').innerHTML=`<svg viewBox=\"0 0 300 300\" width=\"96\" height=\"96\">${ART.bs('#f4f4f2','#f5b800')}</svg>`;")
# tonight strip
s=re.sub(r'<section class="tonight">.*?</section>','<section class="tonight"><div class="wrap"><div><small>Every band gets a store</small><h2>Your band, your merch, your table</h2></div><a class="cta" style="background:#0c0c0e;color:#ffffff" href="#shop">See the collection</a></div></section>',s,count=1,flags=re.S)
# studio/lead copy
s=s.replace("Pick any Palace logo or graphic","Pick any CSHQ logo or graphic").replace("Palace gold","Yellow")
s=s.replace("Every product, color, print spot and finish here comes straight from our print partner's live catalog.","Every product, color, print spot and finish here is something we can really make.")
# logo suite
s=re.sub(r'<p class="lead">Eleven marks.*?</p>','<p class="lead">Five logos and seven graphics, all built from the real Center Stage HQ marks. Tap any one to load it in the studio.</p>',s,flags=re.S)
s=re.sub(r'<h3 style="[^"]*">Palace legends.*?<div class="lgrid" id="lgR"></div>','<div class="lgrid" id="lgR" hidden></div>',s,flags=re.S)
s=s.replace("['Logos','Graphics','Randy (pending approval)']","['Logos','Graphics']")
s=s.replace("S={d:'crown'","S={d:'wm'")
# collection copy
s=re.sub(r'<p class="lead">Eighteen curated pieces.*?</p>','<p class="lead">Nineteen pieces in five collections, each with three colorways. Tap a color to change it, or flip a piece to see the back.</p>',s,flags=re.S)
# story
s=re.sub(r'<section class="story band".*?</section>','<section class="story band" id="story"><div class="wrap"><h2>How it works</h2><div class="step"><b>Pick a design</b><p>Choose a logo or graphic, a garment and a color in the studio.</p></div><div class="step"><b>Place it</b><p>Start from the suggested spot, then nudge or resize it on the garment.</p></div><div class="step"><b>We make it</b><p>Each piece is printed or embroidered when it is ordered, then shipped to the door.</p></div></div></section>',s,count=1,flags=re.S)
s=re.sub(r'<section class="ship band">.*?</section>','',s,count=1,flags=re.S)
s=s.replace("Nashville Palace · 2611 McGavock Pike · Music Valley","Center Stage HQ").replace("Powered by <b>Center Stage HQ</b>","Take center stage")
s=s.replace("Welcome to the Palace","Welcome to Center Stage HQ").replace("Join the Palace list to open the store, see tonight's band and get first pick of new drops.","Join the list to open the store and get first pick of new drops.")
# prices + codes
s=s.replace("<div class=\"pp\"><span class=\"mini\">Suggested retail</span><b id=\"price\"></b></div>","")
s=s.replace("$('price').textContent='$'+pr[7]}","}")
s=s.replace("<dt>Product</dt><dd>${pr[1]}${pr[3]?' · '+pr[3]:''}</dd>","<dt>Product</dt><dd>${pr[1]}</dd>")
s=re.sub(r"<dt>Base cost</dt><dd>\$\{[^}]*\}</dd>","",s)
s=s.replace("<small>${C[p[6][0]][0]} · $${p[7]}</small>","<small>${C[p[6][0]][0]}</small>")
s=s.replace('<div class="price">$${x.p}</div>','')
s=s.replace("Preview only, not for sale yet","Preview only")
# default art key for empty back
s=s.replace("x.b?x.b[0]:'crown'","x.b?x.b[0]:'wm'")


# --- separate front / back logos ---
def rep(a,b,cnt=1):
    global s
    assert a in s, a[:60]
    s=s.replace(a,b) if cnt==0 else s.replace(a,b,cnt)
rep('<label>Design<select id="selD"></select></label>','<label>Front logo<select id="selD"></select></label>\n      <label>Back logo<select id="selD2"></select></label>')
rep('<div><div class="lstrip" id="lstrip"','<div><div class="tgt" id="tgt"><button type="button" data-t="f" aria-pressed="true">Pick front logo</button><button type="button" data-t="k" aria-pressed="false">Pick back logo</button></div><div class="lstrip" id="lstrip"')
rep("S={d:'wm'","S={d:'wm',d2:'',tgt:'f'")
rep("function stage(blank,g,key,ink,fin,plc,label,swap,adj){","function stage(blank,g,key,ink,fin,plc,label,swap,adj,keyB){")
rep("view(blank,1,s.k,g,key,ink,fin,label+' back',adj&&adj.k)","view(blank,1,s.k,g,keyB||key,ink,fin,label+' back',adj&&adj.k)")
rep("stage(pr[2],g,S.d,ink,S.f,S.pl,pr[1],S.swap,S.adj)","stage(pr[2],g,S.d,ink,S.f,S.pl,pr[1],S.swap,S.adj,S.d2||S.d)")
rep('aria-pressed="${d[1]===S.d}"','aria-pressed="${d[1]===(S.tgt===\'k\'?(S.d2||S.d):S.d)}"',0)
rep("function all(){drawStrip();$('selD').value=S.d;","function all(){drawStrip();$('selD').value=S.d;$('selD2').value=S.d2;document.querySelectorAll('#tgt button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===S.tgt));")
rep("$('selD').addEventListener('change'","""const both=()=>{const pl=placements(PR[S.p][2],PR[S.p]);if(pl.includes('both'))S.pl='both'};
$('selD2').innerHTML='<option value="">Same as front</option>'+$('selD').innerHTML;
$('selD2').addEventListener('change',e=>{S.d2=e.target.value;S.tgt='k';S.swap=true;S.edit=false;both();syncProduct(true);all()});
$('tgt').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;S.tgt=b.dataset.t;S.swap=S.tgt==='k';if(S.tgt==='k')both();syncProduct(true);all()});
$('selD').addEventListener('change'""")
rep("const pickD=e=>{const b=e.target.closest('[data-d]');if(!b)return;S.d=b.dataset.d;","const pickD=e=>{const b=e.target.closest('[data-d]');if(!b)return;if(S.tgt==='k'){S.d2=b.dataset.d;S.swap=true;both()}else{S.d=b.dataset.d}")
rep("$('lstrip').addEventListener('click',e=>{const b=e.target.closest('[data-d]');if(!b)return;S.d=b.dataset.d;S.edit=false;","$('lstrip').addEventListener('click',e=>{const b=e.target.closest('[data-d]');if(!b)return;if(S.tgt==='k'){S.d2=b.dataset.d;S.swap=true;both()}else{S.d=b.dataset.d}S.edit=false;")
rep("</style>\n<section class=\"spband","\n.tgt{display:flex;gap:6px;margin-bottom:8px}.tgt button{flex:1;min-height:40px;border-radius:999px;border:2px solid var(--line);background:var(--card);color:var(--ink);font-weight:700}.tgt button[aria-pressed=true]{background:var(--gold);border-color:var(--gold);color:#0c0c0e}\n</style>\n<section class=\"spband") if False else None

qrpath=open("qr/qr.path").read()
css="""<style>
.spband{background:radial-gradient(90% 120% at 50% 0%,#26262b 0%,#0c0c0e 70%);color:#f4f4f2;overflow:hidden}
.spband h2{font-size:clamp(30px,4.4vw,44px);color:#fff}.spband .lead{color:#b9b9b4}
.sprow{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(8px,2vw,24px);margin-top:12px}
.sp{perspective:1000px;text-align:center}
.sp p{margin:6px 0 0;font:600 14px Inter,sans-serif;color:#d9d9d4}
.spwrap{position:relative}
.spwrap::before{content:"";position:absolute;inset:14% 10%;border-radius:50%;background:radial-gradient(circle,rgba(245,184,0,.30),transparent 68%);animation:halo 2.4s ease-in-out infinite alternate}
.spin{position:relative;aspect-ratio:1;transform-style:preserve-3d;animation:spin 8s linear infinite;animation-delay:var(--d)}
.face{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.face svg{width:100%;height:100%;display:block}
.face.bk{transform:rotateY(180deg)}
.face svg svg{animation:glow 2.2s ease-in-out infinite alternate}
@keyframes spin{to{transform:rotateY(360deg)}}
@keyframes glow{from{filter:drop-shadow(0 0 2px #f5b800) drop-shadow(0 0 5px rgba(245,184,0,.6))}to{filter:drop-shadow(0 0 6px #ffd45e) drop-shadow(0 0 16px #f5b800)}}
@keyframes halo{from{opacity:.5}to{opacity:1}}
@media(max-width:760px){.sprow{grid-template-columns:repeat(2,minmax(0,1fr))}}
.qrband .wrap{display:flex;flex-wrap:wrap;gap:24px 40px;align-items:center;justify-content:center}
.qrcard{background:#fff;border-radius:20px;padding:14px;width:min(250px,70vw);box-shadow:0 10px 30px rgba(0,0,0,.18)}
.qrcard svg{display:block;width:100%;height:auto}
.tgt{display:flex;gap:6px;margin-bottom:8px}.tgt button{flex:1;min-height:40px;border-radius:999px;border:2px solid var(--line);background:var(--card);color:var(--ink);font-weight:700}.tgt button[aria-pressed=true]{background:var(--gold);border-color:var(--gold);color:#0c0c0e}\n.qrpair{display:flex;gap:24px;flex-wrap:wrap;justify-content:center}.qrone{text-align:center}.qrone p{margin:10px 0 0}.qrtxt{max-width:30em}.qrtxt h2{font-size:clamp(30px,4.4vw,44px)}
</style>"""
spin=css+"""<section class="spband band" id="spin"><div class="wrap"><h2>Watch them glow</h2><p class="lead">The merch table never sleeps. These four spin all night, logos glowing like the whole crowd just pulled out their phone lights. The drummer already called dibs.</p><div class="sprow" id="sprow"></div></div></section>
"""
s=s.replace('<section class="studio band" id="studio">',spin+'<section class="studio band" id="studio">',1)
def qrcard(name,label):
    p=open(f"qr/{name}.path").read(); n=int(open(f"qr/{name}.n").read()); v=n+6
    return '<div class="qrone"><div class="qrcard"><svg viewBox="-3 -3 %d %d" role="img" aria-label="%s"><rect x="-3" y="-3" width="%d" height="%d" fill="#fff"/><path d="%s" fill="#0c0c0e"/></svg></div><p><b>%s</b></p></div>' % (v,v,label,v,v,p,label)
qr='<section class="qrband band sec" id="scan"><div class="wrap"><div class="qrtxt"><h2>Scan. Download. Take the stage.</h2><p class="lead">Point your phone camera at a code. The first opens the website, the second opens the iPhone app on the App Store.</p></div><div class="qrpair">'+qrcard("web","Open the website")+qrcard("ios","Get the iPhone app")+'</div></div></section>\n'
s=s.replace('<footer>',qr+'<footer>',1)
js="""
function showcase(){const idx=[1,2,3,8];$('sprow').innerHTML=idx.map((i,n)=>{const x=P[i],cw=x.cw[0],bl=POS[x.t],b=B[bl];const fk=x.f[1]==='c'?SL[bl].c:SL[bl].m;const ink=[cw[2],cw[3]];const fv=view(bl,0,b.pl[fk],cw[1],x.f[0],ink,x.fin||'print',x.n+' front'),bv=view(bl,1,b.pl[SL[bl].b],cw[1],x.b[0],ink,'print',x.n+' back');return `<div class="sp" style="--d:${-n*2}s"><div class="spwrap"><div class="spin"><div class="face">${fv}</div><div class="face bk">${bv}</div></div></div><p>${x.n}</p></div>`}).join('')}
showcase();
"""
s=s.replace("rCol();\n",'rCol();\n'+js,1)

s=s.replace('rgba(42,13,18,.82)','rgba(12,12,14,.82)')
# no empty backs: only show the flip thumb when the piece has back art
s=s.replace("const m=s.v==='back'?bv:fv,th=s.v==='back'?fv:bv;return `<div class=\"main\" data-zoom=\"1\">${m}</div><button type=\"button\" class=\"thumb\"","const hb=!!x.b;const m=s.v==='back'&&hb?bv:fv,th=hb?(s.v==='back'?fv:bv):'';return `<div class=\"main\" data-zoom=\"1\">${m}</div>${th?`<button type=\"button\" class=\"thumb\"")
s=s.replace("<span>${s.v==='back'?'Front':'Back'}</span></button><button type=\"button\" class=\"zbtn\" data-zoom=\"1\" aria-label=\"Zoom in\">⤢ Zoom</button>`}\nfunction card","<span>${s.v==='back'?'Front':'Back'}</span></button>`:''}<button type=\"button\" class=\"zbtn\" data-zoom=\"1\" aria-label=\"Zoom in\">⤢ Zoom</button>`}\nfunction card")
open("assets/template_cshq.html","w").write(s)
left=[w for w in ["Palace","Randy","Nashville","Apliiq","Rye","crown"] if w in s]
print("leftover:",left)
