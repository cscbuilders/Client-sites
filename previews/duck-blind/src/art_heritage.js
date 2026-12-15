/* ===== HERITAGE LINE v2: engraved vintage-outfitter mallard marks (Dec 14) ===== */
const HK='#15120d',HC='#efe2bf',HG='#1f4a2e',HR='#9a2b1e',HGold='#d9a33a';
const SLAB='font-family="Ultra"',SLAB2='font-family="Alfa Slab One"';
/* engraved drake head, facing left, ~300 box. o.mono -> one ink color with engraved knockouts */
const drake2=(o={})=>{const id='d2'+(uid++),ink=o.ink||HK;
 const head='M104 128 C112 106 128 90 152 86 C182 82 206 98 211 124 C214 140 208 152 207 166 C206 188 214 210 226 232 L146 236 C142 220 138 206 130 194 C122 182 114 172 104 166 C108 154 108 140 104 128 Z';
 const bill='M104 128 C84 130 60 140 40 150 C31 155 31 162 40 165 C60 170 84 170 104 166 C108 154 108 140 104 128 Z';
 const breast='M146 236 L226 232 C244 250 254 274 252 300 L116 300 C118 274 128 252 146 236 Z';
 const ring='M144 224 C174 232 204 230 224 222 L229 236 C206 246 172 248 146 240 Z';
 let hatch='';for(let n=0;n<16;n++){const r=40+n*7;hatch+=`<path d="M${206-r} ${196+r*.15} A${r} ${r*1.05} 0 0 1 ${206+r*.25} ${196-r*.98}" fill="none" stroke-width="${(1+n*.16).toFixed(2)}"/>`}
 let scal='';for(let y=248;y<300;y+=11)for(let x=112+((y/11|0)%2)*9;x<262;x+=18)scal+=`<path d="M${x} ${y} q9 9 18 0" fill="none" stroke-width="2.2"/>`;
 const feat=`<path d="M58 152 C74 154 90 155 104 154" fill="none" stroke-width="2.6"/><ellipse cx="74" cy="146" rx="5.5" ry="2.2" stroke="none"/>
  <path d="M108 132 C110 146 110 156 106 165" fill="none" stroke-width="3.5"/>`;
 const brow=`<path d="M116 112 C126 108 142 110 152 120" fill="none" stroke-width="5" stroke-linecap="round"/>`;
 const nail=`<path d="M38 151 C40 146 46 144 52 145 C50 151 50 158 54 162 C46 162 38 158 38 151 Z" fill="${ink}"/>`;
 if(o.mono){const m=id+'m';return `<g transform="translate(${o.x||0} ${o.y||0}) scale(${o.s||1})"><defs><clipPath id="${id}h"><path d="${head}"/></clipPath><clipPath id="${id}b"><path d="${breast}"/></clipPath>
  <mask id="${m}" maskUnits="userSpaceOnUse" x="-20" y="0" width="340" height="320"><rect x="-20" width="340" height="320" fill="#fff"/>
   <g stroke="#000" clip-path="url(#${id}h)">${hatch}</g><path d="${ring}" fill="#000"/>
   <g stroke="#000" clip-path="url(#${id}b)">${scal}</g><g stroke="#000" fill="#000">${feat}</g>
   <circle cx="134" cy="124" r="9" fill="#000"/><circle cx="134" cy="124" r="4.5" fill="#fff"/>
   <path d="M150 96 C170 90 192 98 202 114" stroke="#000" stroke-width="5" fill="none" stroke-linecap="round"/></mask></defs>
  <g mask="url(#${m})" fill="${ink}"><path d="${breast}"/><path d="${head}"/><path d="${bill}"/></g>
  <path d="M144 224 C174 232 204 230 224 222" stroke="${ink}" stroke-width="3" fill="none"/><path d="M146 240 C172 248 206 246 229 236" stroke="${ink}" stroke-width="3" fill="none"/>
  <g stroke="${ink}">${brow}</g>${nail}</g>`}
 return `<g transform="translate(${o.x||0} ${o.y||0}) scale(${o.s||1})"><defs>
  <linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3cc06a"/><stop offset=".4" stop-color="#14803f"/><stop offset=".85" stop-color="#0a4528"/><stop offset="1" stop-color="#2b2f72"/></linearGradient>
  <linearGradient id="${id}y" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8d64a"/><stop offset="1" stop-color="#d4951a"/></linearGradient>
  <linearGradient id="${id}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#93421d"/><stop offset="1" stop-color="#4a1d0c"/></linearGradient>
  <clipPath id="${id}h"><path d="${head}"/></clipPath><clipPath id="${id}b"><path d="${breast}"/></clipPath></defs>
  <path d="${breast}" fill="url(#${id}c)"/><g stroke="#2a0f05" opacity=".75" clip-path="url(#${id}b)">${scal}</g><path d="${breast}" fill="none" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/>
  <path d="${head}" fill="url(#${id}g)"/><g stroke="#06301a" opacity=".55" clip-path="url(#${id}h)">${hatch}</g>
  <path d="M146 96 C170 88 194 98 204 116 C186 106 166 102 148 106 Z" fill="#a6ffcc" opacity=".6"/>
  <path d="${head}" fill="none" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/>
  <path d="${ring}" fill="#fff" stroke="${ink}" stroke-width="4.5" stroke-linejoin="round"/>
  <path d="${bill}" fill="url(#${id}y)" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/>
  <g stroke="#7a4f08" fill="#7a4f08">${feat}</g>${nail}
  <circle cx="134" cy="124" r="8.5" fill="${ink}"/><circle cx="131" cy="121" r="2.6" fill="#fff"/>
  <g stroke="${ink}">${brow}</g></g>`};
/* worn print texture: knocks small specks out of the art */
const wornMask=(id)=>`<filter id="${id}f" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="3" seed="7"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -22 17.2"/></filter><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="300" height="300"><rect width="300" height="300" filter="url(#${id}f)"/></mask>`;
const rays=(cx,cy,r1,r2,n,c)=>{let d='';for(let k=0;k<n;k++){const a0=Math.PI*(1+k/n),a1=Math.PI*(1+(k+.5)/n);d+=`M${(cx+r1*Math.cos(a0)).toFixed(1)} ${(cy+r1*Math.sin(a0)).toFixed(1)} L${(cx+r2*Math.cos(a0)).toFixed(1)} ${(cy+r2*Math.sin(a0)).toFixed(1)} L${(cx+r2*Math.cos(a1)).toFixed(1)} ${(cy+r2*Math.sin(a1)).toFixed(1)} L${(cx+r1*Math.cos(a1)).toFixed(1)} ${(cy+r1*Math.sin(a1)).toFixed(1)} Z `}return `<path d="${d}" fill="${c}"/>`};
const ribbon=(y,w,txt,fill,tc,fs=18)=>`<path d="M${150-w/2-22} ${y-4} L${150-w/2} ${y-4} L${150-w/2} ${y+26} L${150-w/2-22} ${y+26} L${150-w/2-12} ${y+11} Z M${150+w/2+22} ${y-4} L${150+w/2} ${y-4} L${150+w/2} ${y+26} L${150+w/2+22} ${y+26} L${150+w/2+12} ${y+11} Z" fill="#6a1c12" stroke="${HK}" stroke-width="4" stroke-linejoin="round"/><rect x="${150-w/2}" y="${y-10}" width="${w}" height="32" fill="${fill}" stroke="${HK}" stroke-width="4"/>${T(150,y+13,fs,txt,`${SLAB2} letter-spacing="2" fill="${tc}"`)}`;

Object.assign(ART,{
 /* A. Decoy label: notched vintage label, sunburst, engraved full-color drake, heavy slab type */
 heritageOval:(i,a)=>{const k='hl'+(uid++);return `<defs>${wornMask(k+'w')}<clipPath id="${k}c"><rect x="40" y="70" width="220" height="126"/></clipPath></defs><g mask="url(#${k}w)">
  <path d="M28 20 H272 L284 32 V268 L272 280 H28 L16 268 V32 Z" fill="${HK}"/><path d="M34 28 H266 L276 38 V262 L266 272 H34 L24 262 V38 Z" fill="${HC}"/>
  <path d="M40 34 H260 L268 42 V256 L260 264 H40 L32 256 V42 Z" fill="none" stroke="${HK}" stroke-width="2.5"/>
  ${T(150,62,27,'DUCK BLIND',`${SLAB} fill="${HK}" letter-spacing="1"`)}
  <rect x="40" y="70" width="220" height="126" fill="${HG}"/>
  <g clip-path="url(#${k}c)">${rays(166,108,0,260,26,'#2a6040')}<circle cx="166" cy="108" r="34" fill="#2f7048"/>${drake2({x:66,y:30,s:.6})}</g>
  <rect x="40" y="70" width="220" height="126" fill="none" stroke="${HK}" stroke-width="5"/>
  ${ribbon(208,176,'NASHVILLE, TENN.',HR,HC,14)}
  ${T(150,250,9,'GAME DAY · LIVE MUSIC · COLD BEER',`font-family="Oswald" font-weight="700" letter-spacing="2.5" fill="${HK}"`)}</g>`},
 /* B. Engraved stamp: one-color engraved head in a rope ring, slab type around. Embroiders clean. */
 outfitter:(i,a)=>{const k='os'+(uid++);let rope='';for(let n=0;n<90;n++){const t=n/90*Math.PI*2,x=150+128*Math.cos(t),y=150+128*Math.sin(t);rope+=`<ellipse data-sym="1" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="6.5" ry="2.6" transform="rotate(${(t*180/Math.PI+45).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`}
  return `<defs>${wornMask(k+'w')}<path id="${k}t" d="M58 150 A92 92 0 0 1 242 150" fill="none"/><path id="${k}b" d="M48 150 A102 102 0 0 0 252 150" fill="none"/><clipPath id="${k}c"><circle cx="150" cy="150" r="80"/></clipPath></defs><g mask="url(#${k}w)" fill="${i}">
  <circle cx="150" cy="150" r="141" fill="none" stroke="${i}" stroke-width="5"/>${rope}
  <circle cx="150" cy="150" r="115" fill="none" stroke="${i}" stroke-width="3"/><circle cx="150" cy="150" r="84" fill="none" stroke="${i}" stroke-width="4"/>
  <text ${SLAB} font-size="21" letter-spacing="3"><textPath href="#${k}t" startOffset="50%" text-anchor="middle">DUCK BLIND</textPath></text>
  <text font-family="Oswald" font-weight="700" font-size="12" letter-spacing="4"><textPath href="#${k}b" startOffset="50%" text-anchor="middle">OUTFITTERS · NASHVILLE</textPath></text>
  ${star(50,150,6,i)}${star(250,150,6,i)}
  <g clip-path="url(#${k}c)">${drake2({x:64,y:42,s:.6,mono:1,ink:i})}</g></g>`},
 /* C. Hunt club crest: shield, sunburst, full-color engraved drake, crossed calls, banner */
 crest:(i,a)=>{const k='cr'+(uid++);const call=(r)=>`<g data-sym="1" transform="translate(150 200) rotate(${r})"><rect x="-9" y="-104" width="18" height="74" rx="6" fill="#7a3d16" stroke="${HK}" stroke-width="4"/><rect x="-11" y="-32" width="22" height="16" fill="${HGold}" stroke="${HK}" stroke-width="4"/><rect x="-12" y="-16" width="24" height="54" rx="7" fill="#2a160a" stroke="${HK}" stroke-width="4"/></g>`;const sh='M150 46 L234 74 V150 Q234 214 150 250 Q66 214 66 150 V74 Z';return `<defs>${wornMask(k+'w')}<clipPath id="${k}c"><path d="${sh}"/></clipPath></defs><g mask="url(#${k}w)">
  ${call(-40)}${call(40)}
  <path d="M150 22 L252 56 V150 Q252 232 150 276 Q48 232 48 150 V56 Z" fill="${HC}" stroke="${HK}" stroke-width="8" stroke-linejoin="round"/>
  <path d="${sh}" fill="${HG}"/>
  <g clip-path="url(#${k}c)">${rays(162,112,0,220,22,'#2a6040')}<circle cx="162" cy="112" r="30" fill="#2f7048"/>${drake2({x:72,y:40,s:.54})}</g>
  <path d="${sh}" fill="none" stroke="${HK}" stroke-width="5"/>
  
  <path d="M18 206 L282 206 L268 228 L282 250 L18 250 L32 228 Z" fill="${HR}" stroke="${HK}" stroke-width="6" stroke-linejoin="round"/>
  ${T(150,235,15,'DUCK BLIND HUNT CLUB',`${SLAB2} fill="${HC}" letter-spacing="1"`)}</g>`}
});
