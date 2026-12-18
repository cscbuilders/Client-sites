/* Shared honky-tonk printed menu. Same sheet is used for the page preview, the order page and the print file. */
const SHEET_CSS=`
.sheet{width:816px;height:1056px;position:relative;overflow:hidden;color:#24180f;font-family:Inter,system-ui,sans-serif;
 background:radial-gradient(120% 80% at 30% 20%,#f8edd2 0%,#f1e1bd 55%,#e2c993 100%);box-sizing:border-box;padding:34px}
.sheet::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:.35;mix-blend-mode:multiply;
 background:radial-gradient(circle at 12% 88%,rgba(120,70,20,.35) 0 60px,transparent 160px),radial-gradient(circle at 92% 8%,rgba(120,70,20,.3) 0 40px,transparent 140px),repeating-linear-gradient(93deg,rgba(90,50,10,.05) 0 2px,transparent 2px 7px)}
.sheet .s-frame{position:absolute;inset:16px;border:4px solid #24180f;border-radius:6px;pointer-events:none}
.sheet .s-frame::after{content:"";position:absolute;inset:6px;border:2px dashed #8c2f1c;border-radius:3px}
.sheet .s-in{position:relative;height:100%;display:flex;flex-direction:column;padding:14px 18px 8px}
.sheet .s-hd{text-align:center;margin-bottom:6px}
.sheet .s-hd img{height:92px;width:auto;display:block;margin:0 auto}
.sheet .s-hd .s-logoTxt{font:400 54px Yellowtail,cursive;color:#8c2f1c;line-height:1}
.sheet .s-tag{font:700 12px Oswald,sans-serif;letter-spacing:.32em;color:#24180f;margin-top:4px}
.sheet .s-ribbon{display:inline-block;margin-top:8px;background:#8c2f1c;color:#f8edd2;font:400 30px/1 Rye,serif;padding:8px 40px;letter-spacing:.06em;clip-path:polygon(0 0,100% 0,96% 50%,100% 100%,0 100%,4% 50%);box-shadow:inset 0 0 0 3px #2b1d12}
.sheet .s-cols{flex:1;column-count:3;column-gap:24px;column-rule:1px solid rgba(42,13,18,.25);margin-top:10px}
.sheet .s-sec{break-inside:avoid;margin-bottom:9px}
.sheet .s-sec h4{font:400 19px/1.1 Rye,serif;color:#8c2f1c;text-align:center;margin:0 0 3px;display:flex;align-items:center;gap:6px}
.sheet .s-sec h4::before,.sheet .s-sec h4::after{content:"";flex:1;border-top:2px solid #24180f}
.sheet .s-sec .s-nt{font:italic 9.5px/1.3 Inter,sans-serif;text-align:center;margin:0 0 4px;color:#4a2a1c}
.sheet .s-it{margin:0 0 4px}
.sheet .s-it .s-ln{display:flex;align-items:baseline;gap:4px;font:700 11.5px/1.15 Oswald,sans-serif;text-transform:uppercase;letter-spacing:.03em}
.sheet .s-it .s-ln .s-nm{flex:none;max-width:78%}
.sheet .s-it .s-ln .s-dots{flex:1;border-bottom:1.5px dotted #24180f;transform:translateY(-3px)}
.sheet .s-it .s-ln .s-p{flex:none;color:#8c2f1c}
.sheet .s-it .s-ln .s-fav{color:#8c2f1c}
.sheet .s-it .s-d{font:9px/1.25 Inter,sans-serif;color:#3b2218;margin-top:1px}
.sheet .s-ft{border-top:3px double #24180f;padding-top:7px;margin-top:4px;text-align:center}
.sheet .s-ft b{font:400 15px Rye,serif;color:#8c2f1c;display:block}
.sheet .s-ft small{display:block;font:8.5px/1.35 Inter,sans-serif;color:#4a2a1c;margin-top:3px}
.sheet .s-star{color:#8c2f1c}
`;
function sheetHTML(P,kind){const bp=P.brand_profile;const secs=P.menu[kind];const money=c=>c==null?'':'$'+(c/100).toFixed(c%100?2:0);
 const hours=P.hours.map(h=>h[0]+' '+h[1]).join(' · ');
 return `<div class="sheet"><div class="s-frame"></div><div class="s-in">
 <div class="s-hd">${bp.logo_url?`<img src="${bp.logo_url}" alt="${bp.name}" crossorigin="anonymous" onerror="this.outerHTML='<div class=s-logoTxt>${bp.name}</div>'">`:`<div class="s-logoTxt">${bp.name}</div>`}
 <div class="s-tag"><span class="s-star">★</span> 207 BROADWAY · MOONSHINE BAR <span class="s-star">★</span></div>
 <div class="s-ribbon">${kind==='food'?'Bar Bites':'Moonshine &amp; More'}</div></div>
 <div class="s-cols">${secs.map(s=>`<div class="s-sec"><h4>${s.section}</h4>${s.note?`<p class="s-nt">${s.note}</p>`:''}${s.items.map(it=>`<div class="s-it"><div class="s-ln"><span class="s-nm">${it.favorite?'<span class="s-fav">★ </span>':''}${it.name}</span>${it.price_cents?`<span class="s-dots"></span><span class="s-p">${money(it.price_cents)}</span>`:''}</div>${it.description?`<div class="s-d">${it.description}</div>`:''}</div>`).join('')}</div>`).join('')}</div>
 <div class="s-ft"><b>${kind==='food'?'Order from your table · skip the line':'Ask your bartender for today\'s prices'}</b>
 <small>Order from your phone at the Bootleggers page, or with any bartender or server. ${bp.location} · ${bp.contact&&bp.contact.phone||''}<br>${hours}${kind==='food'?'<br>Consuming raw or undercooked meats, poultry, seafood, shellfish or eggs may increase your risk of foodborne illness.':' · Please drink responsibly. 21+ with valid ID.'}</small></div>
 </div></div>`}
function fitSheets(root){(root||document).querySelectorAll('[data-sheet-host]').forEach(h=>{const s=h.firstElementChild;if(!s)return;shrinkSheet(s);const k=h.clientWidth/816;s.style.transform=`scale(${k})`;s.style.transformOrigin='0 0';h.style.height=(1056*k)+'px'})}

if(document.fonts)document.fonts.ready.then(()=>{try{fitSheets()}catch(e){}});
function shrinkSheet(s){const c=s.querySelector('.s-cols');if(!c)return;c.style.cssText='';const over=Math.max(0,s.scrollHeight-s.clientHeight),wide=c.scrollWidth>c.clientWidth+1;if(over<=2&&!wide)return;const H=c.offsetHeight-(over>2?over+6:0),W=c.clientWidth;const fit=()=>c.scrollHeight<=c.clientHeight+1&&c.scrollWidth<=c.clientWidth+1;c.style.flex='none';c.style.transformOrigin='0 0';const set=m=>{c.style.width=(W/m)+'px';c.style.height=(H/m)+'px';c.style.transform=`scale(${m})`;c.style.marginBottom=(H-H/m)+'px'};let lo=.45,hi=1;for(let i=0;i<10;i++){const m=(lo+hi)/2;set(m);if(fit())lo=m;else hi=m}set(lo)}
