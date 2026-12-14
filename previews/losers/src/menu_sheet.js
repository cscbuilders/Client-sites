/* Shared Losers game-day printed menu: wood frame, green banners, white board. Same sheet is used for the page preview, the order page and the print file. */
const SHEET_CSS=`
.sheet{width:816px;height:1056px;position:relative;overflow:hidden;color:#121318;font-family:Inter,system-ui,sans-serif;box-sizing:border-box;padding:30px;
 background:repeating-linear-gradient(92deg,#8a5426 0 6px,#9a6130 6px 26px,#7c4a20 26px 30px,#a86b36 30px 58px,#82501f 58px 64px)}
.sheet::before{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(90% 70% at 50% 40%,rgba(255,200,120,.18),rgba(0,0,0,.35))}
.sheet .s-frame{position:absolute;inset:18px;border:5px solid #111;border-radius:10px;pointer-events:none;box-shadow:inset 0 0 0 3px #f5e400}
.sheet .s-in{position:relative;height:100%;display:flex;flex-direction:column;padding:16px 18px 10px}
.sheet .s-hd{text-align:center;margin-bottom:6px}
.sheet .s-hd img{height:104px;width:auto;display:block;margin:0 auto;filter:drop-shadow(0 4px 6px rgba(0,0,0,.45))}
.sheet .s-hd .s-logoTxt{font:400 60px Lobster,cursive;color:#f5e400;line-height:1}
.sheet .s-tag{font:700 12px Oswald,sans-serif;letter-spacing:.32em;color:#fff;margin-top:4px;text-shadow:0 1px 2px #000}
.sheet .s-ribbon{display:inline-block;margin-top:8px;background:#0e8a4a;color:#fff;font:400 32px/1 Bungee,Impact,sans-serif;padding:10px 46px;letter-spacing:.03em;box-shadow:0 4px 0 #075a2f,inset 0 0 0 3px #0b6e3b;clip-path:polygon(0 0,100% 0,97% 50%,100% 100%,0 100%,3% 50%)}
.sheet .s-board{flex:1;display:flex;flex-direction:column;background:#fff;border-radius:14px;margin-top:12px;padding:14px 16px 10px;box-shadow:0 10px 22px rgba(0,0,0,.45),inset 0 0 0 2px #e6e6e6}
.sheet .s-cols{flex:1;column-count:3;column-gap:22px;column-rule:1px solid #d8d8d8}
.sheet .s-sec{break-inside:avoid;margin-bottom:10px}
.sheet .s-sec h4{font:400 18px/1.1 Bungee,Impact,sans-serif;color:#fff;background:#0e8a4a;text-align:center;margin:0 0 5px;padding:5px 6px;border-radius:4px}
.sheet .s-sec .s-nt{font:italic 9.5px/1.3 Inter,sans-serif;text-align:center;margin:0 0 4px;color:#444}
.sheet .s-it{margin:0 0 5px}
.sheet .s-it .s-ln{display:flex;align-items:baseline;gap:4px;font:700 11.5px/1.15 Oswald,sans-serif;text-transform:uppercase;letter-spacing:.03em}
.sheet .s-it .s-ln .s-nm{flex:none;max-width:78%;color:#0e8a4a}
.sheet .s-it .s-ln .s-dots{flex:1;border-bottom:1.5px dotted #121318;transform:translateY(-3px)}
.sheet .s-it .s-ln .s-p{flex:none;color:#121318}
.sheet .s-it .s-ln .s-fav{color:#e31e24}
.sheet .s-it .s-d{font:9px/1.25 Inter,sans-serif;color:#333;margin-top:1px}
.sheet .s-ft{border-top:3px double #121318;padding-top:7px;margin-top:4px;text-align:center}
.sheet .s-ft b{font:400 14px Bungee,Impact,sans-serif;color:#e31e24;display:block}
.sheet .s-ft small{display:block;font:8.5px/1.35 Inter,sans-serif;color:#333;margin-top:3px}
.sheet .s-star{color:#f5e400}
`;
function sheetHTML(P,kind){const bp=P.brand_profile;const secs=P.menu[kind];const money=c=>c==null?'':'$'+(c/100).toFixed(c%100?2:0);
 const hours=P.hours.map(h=>h[0]+' '+h[1]).join(' · ');
 return `<div class="sheet"><div class="s-frame"></div><div class="s-in">
 <div class="s-hd">${bp.logo_url?`<img src="${bp.logo_url}" alt="${bp.name}" onerror="this.outerHTML='<div class=s-logoTxt>Losers</div>'">`:`<div class="s-logoTxt">Losers</div>`}
 <div class="s-tag"><span class="s-star">★</span> MIDTOWN NASHVILLE · 1911 DIVISION ST <span class="s-star">★</span></div>
 <div class="s-ribbon">${kind==='food'?'Game Day Menu':'Cold Ones'}</div></div>
 <div class="s-board"><div class="s-cols">${secs.map(s=>`<div class="s-sec"><h4>${s.section}</h4>${s.note?`<p class="s-nt">${s.note}</p>`:''}${s.items.map(it=>`<div class="s-it"><div class="s-ln"><span class="s-nm">${it.favorite?'<span class="s-fav">★ </span>':''}${it.name}</span>${it.price_cents?`<span class="s-dots"></span><span class="s-p">${money(it.price_cents)}</span>`:''}</div>${it.description?`<div class="s-d">${it.description}</div>`:''}</div>`).join('')}</div>`).join('')}</div>
 <div class="s-ft"><b>${kind==='food'?'Order from your table · skip the line':'Ask your bartender what\'s pouring'}</b>
 <small>Order from your phone on the Losers page, or with any bartender or server. ${bp.location} · ${bp.contact&&bp.contact.phone||''}<br>${hours}${kind==='food'?'<br>Consuming raw or undercooked meats, poultry, seafood, shellfish or eggs may increase your risk of foodborne illness.':' · Please drink responsibly. 21+ with valid ID.'}</small></div></div>
 </div></div>`}
function fitSheets(root){(root||document).querySelectorAll('[data-sheet-host]').forEach(h=>{const s=h.firstElementChild;if(!s)return;const k=h.clientWidth/816;s.style.transform=`scale(${k})`;s.style.transformOrigin='0 0';h.style.height=(1056*k)+'px'})}
