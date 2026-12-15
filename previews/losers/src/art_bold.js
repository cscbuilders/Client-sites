/* New Losers graphics by Center Stage HQ. All straight (no rotate), centered, no lettering touching a line. */
const star=(cx,cy,r,fill,stroke='',sw=0)=>{let d='';for(let n=0;n<10;n++){const rr=n%2?r*.42:r,an=-Math.PI/2+n*Math.PI/5;d+=(n?'L':'M')+(cx+rr*Math.cos(an)).toFixed(1)+' '+(cy+rr*Math.sin(an)).toFixed(1)}return `<path d="${d}Z" fill="${fill}"${stroke?` stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"`:''}/>`};
const BOOT='M68 30 Q90 46 112 32 Q134 46 158 30 L150 148 Q150 172 178 180 L244 194 Q276 200 284 214 Q288 226 272 228 L134 236 L128 262 L92 262 L88 238 Q66 234 64 208 Z';
const bootG=(cx,cy,s,fill,line,sw=8)=>`<g transform="translate(${cx} ${cy}) scale(${s}) translate(-176 -146)"><path d="${BOOT}" fill="${fill}" stroke="${line}" stroke-width="${sw}" stroke-linejoin="round"/><path d="M150 150 Q148 186 182 194 L262 212" fill="none" stroke="${line}" stroke-width="${sw*.45}" stroke-linecap="round"/>${star(92,72,15,'none',line,sw*.5)+star(130,82,15,'none',line,sw*.5)+star(108,118,15,'none',line,sw*.5)+star(88,162,14,'none',line,sw*.5)+star(128,158,14,'none',line,sw*.5)}</g>`;
const LOB='font-family="Lobster"',BUN='font-family="Bungee"',OSW='font-family="Oswald" font-weight="700"';
Object.assign(ART,{
 mark:ART.logo,
 neon:(i,a)=>{const w=T(150,166,100,'Losers',`${LOB} fill="none" stroke="${i}" stroke-width="5"`);return `<rect x="10" y="50" width="280" height="200" rx="26" fill="${a}" stroke="${i}" stroke-width="3"/>
  <g opacity=".35" filter="blur(3px)">${w}</g>${w}${T(150,166,100,'Losers',`${LOB} fill="none" stroke="#ffffff" stroke-width="1.6" opacity=".8"`)}
  ${T(150,224,18,'★ OPEN TILL 3 AM ★',`${BUN} fill="${i}"`)}`},
 sheriff:(i,a)=>{let d='';for(let n=0;n<12;n++){const r=n%2?80:138,an=-Math.PI/2+n*Math.PI/6;d+=(n?'L':'M')+(150+r*Math.cos(an)).toFixed(1)+' '+(150+r*Math.sin(an)).toFixed(1)}let b='';for(let n=0;n<6;n++){const an=-Math.PI/2+n*Math.PI/3;b+=`<circle cx="${(150+138*Math.cos(an)).toFixed(1)}" cy="${(150+138*Math.sin(an)).toFixed(1)}" r="10" fill="${i}"/>`}
  return `<path d="${d}Z" fill="${i}"/>${b}<circle cx="150" cy="150" r="74" fill="${a}"/>${T(150,126,13,'MOST WANTED',`${OSW} letter-spacing="2" fill="${i}"`)}${T(150,170,38,'Losers',`${LOB} fill="${i}"`)}${T(150,194,12,'DIVISION ST',`${OSW} letter-spacing="2" fill="${i}"`)}`},
 wanted:(i,a)=>`<rect x="38" y="14" width="224" height="272" rx="6" fill="${i}"/>
  ${T(150,78,54,'WANTED',`${BUN} fill="${a}" textLength="190" lengthAdjust="spacingAndGlyphs"`)}<rect x="66" y="96" width="168" height="4" fill="${a}"/>
  ${bootG(150,150,.3,a,i,12)}${star(94,150,13,a)}${star(206,150,13,a)}
  ${T(150,214,30,'Losers',`${LOB} fill="${a}"`)}${T(150,240,12,'FOR BEING TOO MUCH FUN',`${OSW} letter-spacing="2" fill="${a}"`)}
  ${T(150,270,17,'REWARD: COLD BEER',`${BUN} fill="${a}"`)}`,
 lifeAint:(i,a)=>`<g transform="translate(0 -9)">${star(40,46,12,i)}${star(260,46,12,i)}${T(150,96,46,'THIS LIFE',`${BUN} fill="${i}" textLength="226" lengthAdjust="spacingAndGlyphs"`)}
  ${T(150,166,68,"Ain't For",`${LOB} fill="${a}" stroke="${i}" stroke-width="3" paint-order="stroke"`)}
  ${T(150,232,48,'EVERYBODY',`${BUN} fill="${i}" textLength="262" lengthAdjust="spacingAndGlyphs"`)}<rect x="40" y="252" width="220" height="5" fill="${i}"/>${T(150,284,15,'LOSERS · MIDTOWN NASHVILLE',`${OSW} letter-spacing="3" fill="${i}"`)}</g>`,
 whosWho:(i,a)=>`<g transform="translate(0 -10)">${T(150,58,22,'YOU NEVER KNOW',`${BUN} fill="${i}"`)}${T(150,90,22,'WHO YOU MIGHT',`${BUN} fill="${i}"`)}
  ${T(150,166,82,'run into',`${LOB} fill="${a}" stroke="${i}" stroke-width="3" paint-order="stroke"`)}${star(64,200,11,i)}${star(150,202,9,i)}${star(236,200,11,i)}
  ${T(150,252,40,'LOSERS',`${BUN} fill="${i}" textLength="200" lengthAdjust="spacingAndGlyphs"`)}${T(150,280,14,'1911 DIVISION ST · NASHVILLE',`${OSW} letter-spacing="3" fill="${i}"`)}</g>`,
 diveBar:(i,a)=>{let s='';for(let n=0;n<5;n++)s+=star(70+n*40,40,15,i);return `${s}${T(150,118,72,'DIVE BAR',`${BUN} fill="${i}" textLength="270" lengthAdjust="spacingAndGlyphs"`)}
  <rect x="24" y="138" width="252" height="44" fill="${i}"/>${T(150,168,22,'AN AMERICAN TRADITION',`${OSW} fill="${con(i)}" textLength="226" lengthAdjust="spacingAndGlyphs"`)}
  ${T(150,240,60,'Losers',`${LOB} fill="${i}" stroke="${a}" stroke-width="3" paint-order="stroke"`)}${T(150,280,14,'EVERY TOWN HAS ONE · THIS IS NASHVILLE’S',`${OSW} fill="${i}" textLength="250" lengthAdjust="spacingAndGlyphs"`)}`},
 gameDay:(i,a)=>`<ellipse cx="150" cy="92" rx="104" ry="58" fill="${i}"/><rect x="104" y="89" width="92" height="6" fill="${a}"/>${[116,133,150,167,184].map(x=>`<rect x="${x-3}" y="78" width="6" height="28" rx="3" fill="${a}"/>`).join('')}
  ${T(150,208,64,'GAME DAY',`${BUN} fill="${i}" stroke="${a}" stroke-width="3" paint-order="stroke" textLength="270" lengthAdjust="spacingAndGlyphs"`)}
  ${T(150,262,38,'at Losers',`${LOB} fill="${i}"`)}`,
 pigsFly:(i,a)=>`<g transform="translate(0 -18)"><g transform="translate(150 112)"><path d="M-44 -18 C-84 -70 -134 -60 -142 -30 C-114 -42 -94 -30 -84 -14 C-110 -22 -124 -6 -124 4 C-94 -6 -74 0 -60 6 Z" fill="${a}" stroke="${i}" stroke-width="4"/><path d="M44 -18 C84 -70 134 -60 142 -30 C114 -42 94 -30 84 -14 C110 -22 124 -6 124 4 C94 -6 74 0 60 6 Z" fill="${a}" stroke="${i}" stroke-width="4"/>
  <ellipse cx="0" cy="12" rx="66" ry="46" fill="${i}"/><circle cx="0" cy="-8" r="32" fill="${i}"/><ellipse cx="0" cy="4" rx="16" ry="11" fill="${a}"/><circle cx="-5" cy="4" r="3" fill="${i}"/><circle cx="5" cy="4" r="3" fill="${i}"/><circle cx="-12" cy="-16" r="4" fill="${a}"/><circle cx="12" cy="-16" r="4" fill="${a}"/>
  <path d="M-26 -30 L-20 -52 L-8 -36 Z M26 -30 L20 -52 L8 -36 Z" fill="${i}"/><path d="M-36 52 V72 M-12 56 V76 M12 56 V76 M36 52 V72" stroke="${i}" stroke-width="9" stroke-linecap="round"/></g>
  ${T(150,240,40,'WHEN PIGS FLY',`${BUN} fill="${i}" textLength="264" lengthAdjust="spacingAndGlyphs"`)}${T(150,276,24,'Losers Kitchen',`${LOB} fill="${i}"`)}</g>`,
 lastCall:(i,a)=>{let t='';for(let n=0;n<12;n++){const an=n*Math.PI/6;t+=`<path d="M${(150+90*Math.sin(an)).toFixed(1)} ${(122-90*Math.cos(an)).toFixed(1)} L${(150+102*Math.sin(an)).toFixed(1)} ${(122-102*Math.cos(an)).toFixed(1)}" stroke="${a}" stroke-width="${n%3?3:7}"/>`}
  return `<circle cx="150" cy="122" r="114" fill="${i}"/>${t}<path d="M150 122 V64 M150 122 H198" stroke="${a}" stroke-width="9" stroke-linecap="round"/><circle cx="150" cy="122" r="8" fill="${a}"/>
  ${T(150,182,18,'LOSERS',`${BUN} fill="${a}"`)}<rect x="30" y="242" width="240" height="52" rx="8" fill="${i}"/>${T(150,277,24,'LAST CALL · 3 AM',`${BUN} fill="${con(i)}" textLength="210" lengthAdjust="spacingAndGlyphs"`)}`},
 nametag:(i,a)=>{const h=con(i)==='#141414'?RD:i;return `<rect x="18" y="60" width="264" height="180" rx="18" fill="#ffffff"/><path d="M18 78 Q18 60 36 60 H264 Q282 60 282 78 V124 H18 Z" fill="${h}"/>${T(150,96,30,'HELLO',`${BUN} fill="#ffffff"`)}${T(150,116,13,"I'M A",`${OSW} letter-spacing="5" fill="#ffffff"`)}
  ${T(150,196,68,'Loser',`${LOB} fill="${h}"`)}<path d="M18 222 H282 V222 Q282 240 264 240 H36 Q18 240 18 222 Z" fill="${h}"/>`},
 streetSign:(i,a)=>`<g transform="translate(0 -11)"><rect x="14" y="40" width="272" height="80" rx="10" fill="${i}"/>${T(150,96,40,'DIVISION ST',`${BUN} fill="${a}" textLength="226" lengthAdjust="spacingAndGlyphs"`)}
  <rect x="146" y="120" width="8" height="30" fill="${i}"/><rect x="40" y="150" width="220" height="68" rx="10" fill="${i}"/>${T(150,196,34,'Losers Ln',`${LOB} fill="${a}"`)}
  <rect x="146" y="218" width="8" height="40" fill="${i}"/>${T(150,282,14,'MIDTOWN · NASHVILLE TN',`${OSW} letter-spacing="3" fill="${i}"`)}</g>`,
 naughty:(i,a)=>`<g transform="translate(0 -7)"><path d="M150 30 L276 76 L262 222 L150 284 L38 222 L24 76 Z" fill="${i}"/>
  <path d="M100 78 Q150 34 200 78 Z" fill="${RD}"/><rect x="92" y="74" width="116" height="12" rx="6" fill="#ffffff"/><circle cx="150" cy="38" r="9" fill="#ffffff"/>
  ${T(150,128,22,'MOST WANTED',`${BUN} fill="${a}" textLength="170" lengthAdjust="spacingAndGlyphs"`)}${T(150,180,50,'Losers',`${LOB} fill="${a}"`)}<rect x="66" y="196" width="168" height="32" fill="${a}"/>${T(150,219,17,'NAUGHTY LIST',`${BUN} fill="${i}"`)}${T(150,246,12,'CHECKED TWICE · STILL HERE',`${OSW} fill="${a}" textLength="120" lengthAdjust="spacingAndGlyphs"`)}</g>`
});
