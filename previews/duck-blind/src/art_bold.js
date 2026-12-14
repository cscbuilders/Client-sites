/* ===== BOLD LINE: over-the-top college designs (Dec 13) ===== */
const K='#0b0b0b';
const outl=(x,y,s,txt,fill,o='',sw)=>{sw=sw||Math.max(3,s*.11);return `<g>${T(x+s*.06,y+s*.07,s,txt,`fill="${K}" stroke="${K}" stroke-width="${sw}" stroke-linejoin="round" ${o}`)}${T(x,y,s,txt,`fill="${fill}" stroke="${K}" stroke-width="${sw}" stroke-linejoin="round" paint-order="stroke" ${o}`)}</g>`};
const arcText=(id,txt,s,fill,font,sw,ls=2,L=300)=>{const tp=`<textPath href="#${id}" startOffset="50%" text-anchor="middle" textLength="${L}" lengthAdjust="spacingAndGlyphs">${txt}</textPath>`;return `<text ${font} font-size="${s}" fill="${K}" stroke="${K}" stroke-width="${sw}" stroke-linejoin="round" transform="translate(3 4)">${tp}</text><text ${font} font-size="${s}" fill="${fill}" stroke="${K}" stroke-width="${sw}" stroke-linejoin="round" paint-order="stroke">${tp}</text>`};
const halftone=(id,c)=>`<pattern id="${id}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="3.5" cy="3.5" r="1.7" fill="${c}"/></pattern>`;
const burst=(cx,cy,r1,r2,n,fill)=>{let d='';for(let k=0;k<n*2;k++){const r=k%2?r2:r1,a=Math.PI*k/n;d+=(k?'L':'M')+(cx+r*Math.cos(a)).toFixed(1)+' '+(cy+r*Math.sin(a)).toFixed(1)}return `<path d="${d}Z" fill="${fill}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>`};
const star=(x,y,r,f)=>{let d='';for(let k=0;k<10;k++){const rr=k%2?r*.45:r,a=-Math.PI/2+Math.PI*k/5;d+=(k?'L':'M')+(x+rr*Math.cos(a)).toFixed(1)+' '+(y+rr*Math.sin(a)).toFixed(1)}return `<path d="${d}Z" fill="${f}" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>`};
/* Drake: the Duck Blind mascot. A cocky cartoon mallard, built for loud back prints */
const drake=(o={})=>{const g=o.head||'#2f8f3a',hl=o.hl||'#58c24a',bill=o.bill||'#f2b01e',body=o.body||'#7a3f22',ring=o.ring||'#ffffff';
 const shades=o.shades===false?`<ellipse cx="22" cy="-14" rx="11" ry="12" fill="#fff" stroke="${K}" stroke-width="4"/><circle cx="25" cy="-12" r="5" fill="${K}"/><path d="M8 -30 L38 -24" stroke="${K}" stroke-width="7" stroke-linecap="round"/>`
  :`<path d="M-6 -24 L52 -24 L50 -10 C48 2 30 4 24 -6 L18 -14 L12 -6 C6 4 -10 2 -10 -10 Z" fill="${K}"/><path d="M0 -20 L14 -20 M30 -20 L44 -20" stroke="#6fd3ff" stroke-width="3" opacity=".9"/><path d="M-8 -22 L-24 -26" stroke="${K}" stroke-width="5"/>`;
 const hat=o.hat==='cap'?`<path d="M-40 -46 C-36 -86 34 -92 44 -50 Z" fill="${o.capc||'#c8102e'}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M-44 -48 C-70 -50 -82 -40 -78 -32 C-60 -36 -48 -38 -36 -40 Z" fill="${o.capc||'#c8102e'}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><circle cx="2" cy="-84" r="5" fill="${o.capc||'#c8102e'}" stroke="${K}" stroke-width="3"/>${o.capTxt?T(4,-58,16,o.capTxt,`font-family="Graduate" fill="#fff" stroke="${K}" stroke-width="2" paint-order="stroke"`):''}`
  :o.hat==='cowboy'?`<path d="M-62 -44 C-40 -36 40 -36 66 -46 C60 -34 40 -26 2 -26 C-36 -26 -56 -32 -62 -44 Z" fill="${o.capc||'#c9a26b'}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M-32 -42 C-34 -78 -18 -90 0 -76 C18 -90 36 -78 34 -42 Z" fill="${o.capc||'#c9a26b'}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M-32 -48 C-10 -42 12 -42 34 -48" stroke="${K}" stroke-width="6"/>`
  :o.hat==='helmet'?`<path d="M-44 -10 C-50 -70 40 -92 56 -30 L56 -8 L30 -8 L30 -22 L-20 -22 L-24 -6 Z" fill="${o.capc||'#c8102e'}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M4 -86 C2 -60 2 -40 6 -22" stroke="#fff" stroke-width="8"/><path d="M56 -20 L76 -20 M56 -6 L78 -8 M70 -22 L72 4" stroke="#ddd" stroke-width="5" stroke-linecap="round"/>${o.num?T(-14,-38,20,o.num,`font-family="Graduate" fill="#fff" stroke="${K}" stroke-width="2.5" paint-order="stroke"`):''}`
  :o.hat==='crown'?`<path d="M-34 -50 L-40 -92 L-16 -68 L2 -100 L20 -68 L44 -92 L38 -50 Z" fill="#ffd23f" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>${[-40,2,44].map((x,n)=>`<circle cx="${x}" cy="${[-92,-100,-92][n]}" r="6" fill="#e23b2e" stroke="${K}" stroke-width="3"/>`).join('')}`:'';
 return `<g transform="translate(${o.x||150} ${o.y||150}) scale(${o.s||1}) rotate(${o.r||0})">
 <path d="M-58 62 C-66 70 -78 66 -80 56 C-70 60 -64 56 -62 50" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/>
 <path d="M-50 72 C-76 44 -62 8 -30 0 L40 0 C74 12 78 54 54 78 C30 98 -30 98 -50 72 Z" fill="#b9b4a6" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>
 <path d="M-30 2 C-48 14 -46 50 -14 58 C14 64 44 50 48 22 C46 10 42 4 40 2 Z" fill="${body}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
 <path d="M-56 40 C-40 30 -10 34 6 50 C-8 70 -40 76 -56 62 Z" fill="#8f8a7c" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M-50 54 L-16 50" stroke="#3a6fd8" stroke-width="6"/>
 <path d="M-30 -2 C-40 6 -40 14 -28 18 L44 18 C54 12 52 4 40 -2 Z" fill="${ring}" stroke="${K}" stroke-width="5"/>
 <path d="M-44 -6 C-66 -60 -26 -100 10 -96 C50 -92 66 -54 54 -14 C46 6 -30 10 -44 -6 Z" fill="${g}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>
 <path d="M-28 -70 C-14 -86 14 -88 30 -78" stroke="${hl}" stroke-width="8" fill="none" stroke-linecap="round" opacity=".9"/>
 <path d="M40 -10 C62 -18 96 -12 104 0 C96 14 64 18 40 10 C30 4 30 -6 40 -10 Z" fill="${bill}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>
 <path d="M44 2 C64 4 86 4 100 0" stroke="${K}" stroke-width="4" fill="none"/><circle cx="90" cy="-6" r="2.5" fill="${K}"/>
 ${shades}${hat}</g>`};
const beerCan=(x,y,s,r,c='#e8e8e8',lab='#c8102e')=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><rect x="-16" y="-34" width="32" height="68" rx="6" fill="${c}" stroke="${K}" stroke-width="5"/><rect x="-16" y="-14" width="32" height="26" fill="${lab}" stroke="${K}" stroke-width="4"/><path d="M-12 -34 L-10 -42 L10 -42 L12 -34" fill="#bbb" stroke="${K}" stroke-width="4"/></g>`;
const spray=(x,y,c)=>[[0,-30,10],[18,-48,7],[-16,-50,8],[30,-24,6],[-30,-22,6],[6,-66,6],[-4,-84,4],[24,-72,4]].map(p=>`<circle cx="${x+p[0]}" cy="${y+p[1]}" r="${p[2]}" fill="${c}" stroke="${K}" stroke-width="3"/>`).join('');
const camo=(id,cols)=>{let b='';let sd=7;const rnd=()=>{sd=(sd*9301+49297)%233280;return sd/233280};for(let n=0;n<70;n++){const x=rnd()*320-10,y=rnd()*320-10,r=10+rnd()*26,c=cols[n%cols.length];b+=`<path d="M${x} ${y} q${r} ${-r*.6} ${r*1.6} ${r*.2} q${r*.4} ${r} ${-r*.6} ${r*1.2} q${-r} ${r*.2} ${-r*1.2} ${-r*.6} z" fill="${c}"/>`}return `<pattern id="${id}" width="300" height="300" patternUnits="userSpaceOnUse"><rect width="300" height="300" fill="${cols[0]}"/>${b}</pattern>`};

Object.assign(ART,{
 drakeBadge:(i,a)=>{const k='b'+(uid++);return `<defs>${arc(k,108,150)}${arcB(k+'b',112,150)}</defs><circle cx="150" cy="150" r="140" fill="${K}"/><circle cx="150" cy="150" r="128" fill="#2f8f3a" stroke="${i}" stroke-width="5"/>${drake({x:132,y:160,s:.72,hat:'cap',capc:'#1e2a16'})}${arcText(k,'DUCK BLIND',34,i,'font-family="Graduate"',7,2,250)}${arcText(k+'b','NASHVILLE',24,i,'font-family="Oswald" font-weight="700"',6,4,170)}`},
 /* 1. Get Ducked Up: Drake shotgunning a beer, huge arched type */
 duckedUp:(i,a)=>{const k='d'+(uid++);return `<defs>${arc(k,118,160)}${halftone(k+'h',a)}</defs>
  ${burst(150,150,138,112,18,a)}<circle cx="150" cy="150" r="104" fill="url(#${k}h)" opacity=".35"/>
  ${arcText(k,'GET DUCKED UP',38,i,'font-family="Graduate"',9,2,272)}
  ${spray(252,196,'#fff7c2')}${drake({x:130,y:166,s:.82,r:-12,hat:'cap',capc:'#1e2a16'})}${beerCan(240,166,.85,72,'#f2f2f2','#2f8f3a')}
  <rect x="34" y="236" width="232" height="44" rx="8" fill="${K}"/>${outl(150,270,30,'DUCK BLIND · NASHVILLE',i,'font-family="Oswald" font-weight="700" letter-spacing="2" textLength="214" lengthAdjust="spacingAndGlyphs"',4)}`},
 /* 2. Camo edition: real camo inside giant beveled letters, blaze outline */
 camoBlock:(i,a)=>{const k='c'+(uid++);return `<defs>${camo(k,['#5b5a3c','#3c3a26','#8a7a54','#2a2a1c','#a99a6c'])}</defs>
  ${T(150,58,34,'Riley Green\'s',`font-family="Sacramento" fill="${i}" stroke="${K}" stroke-width="5" paint-order="stroke"`)}
  <g font-family="Graduate">${T(156,152,104,'DUCK',`fill="${K}" textLength="276" lengthAdjust="spacingAndGlyphs"`)}${T(150,146,104,'DUCK',`fill="url(#${k})" stroke="#ff6a13" stroke-width="7" paint-order="stroke" textLength="276" lengthAdjust="spacingAndGlyphs"`)}
  ${T(156,254,104,'BLIND',`fill="${K}" textLength="276" lengthAdjust="spacingAndGlyphs"`)}${T(150,248,104,'BLIND',`fill="url(#${k})" stroke="#ff6a13" stroke-width="7" paint-order="stroke" textLength="276" lengthAdjust="spacingAndGlyphs"`)}</g>
  ${outl(150,290,22,'HUNT HARD · PARTY HARDER',i,'font-family="Oswald" font-weight="700" letter-spacing="2" textLength="262" lengthAdjust="spacingAndGlyphs"',3)}`},
 /* 3. West End edition: black + gold varsity, chenille patch look */
 westEnd:(i,a)=>{const k='w'+(uid++);return `<defs>${arc(k,112,150)}</defs>
  ${arcText(k,'DUCK BLIND',50,'#d8b45a','font-family="Graduate"',10,3,300)}
  <path d="M90 128 h120 v96 q0 30 -60 46 q-60 -16 -60 -46 z" fill="#d8b45a" stroke="${K}" stroke-width="7"/><path d="M100 138 h100 v84 q0 22 -50 36 q-50 -14 -50 -36 z" fill="${K}" stroke="#fff" stroke-width="3" stroke-dasharray="6 5"/>
  ${drake({x:150,y:200,s:.5,hat:'cap',capc:'#d8b45a',capTxt:'',shades:true,head:'#2f8f3a'})}
  ${outl(150,116,22,'WEST END EDITION',i,'font-family="Oswald" font-weight="700" letter-spacing="4"',4)}
  ${outl(150,292,20,'EST. 2024 · DIVISION ST',i,'font-family="Oswald" font-weight="700" letter-spacing="3"',3)}`},
 /* 4. Red Clay edition: Riley's version, QB1 from Jacksonville, Ala. (pending approval) */
 redClay:(i,a)=>{const k='r'+(uid++);return `<defs>${arc(k,108,168)}${halftone(k+'h','#c8102e')}</defs>
  <circle cx="150" cy="150" r="136" fill="#fff" stroke="${K}" stroke-width="8"/><circle cx="150" cy="150" r="122" fill="url(#${k}h)" opacity=".5"/>
  <g font-family="Graduate">${T(155,214,190,'07',`fill="${K}" opacity=".9"`)}${T(150,208,190,'07',`fill="#c8102e" stroke="${K}" stroke-width="8" paint-order="stroke"`)}</g>
  ${drake({x:150,y:150,s:.62,hat:'helmet',capc:'#c8102e',num:'QB1',shades:false})}
  ${arcText(k,'RED CLAY EDITION',28,'#fff','font-family="Graduate"',8,2,300)}
  <rect x="44" y="236" width="212" height="40" rx="6" fill="#c8102e" stroke="${K}" stroke-width="5"/>${outl(150,265,22,'JACKSONVILLE, ALA. · QB1',i,'font-family="Oswald" font-weight="700" letter-spacing="1" textLength="196" lengthAdjust="spacingAndGlyphs"',3)}`},
 /* 5. House Divided: crimson vs orange rivalry, two Drakes squaring up */
 houseDivided:(i,a)=>`<path d="M14 40 H150 V260 H14 Z" fill="#9e1b32" stroke="${K}" stroke-width="6"/><path d="M150 40 H286 V260 H150 Z" fill="#ff8200" stroke="${K}" stroke-width="6"/>
  <path d="M150 30 L162 150 L138 160 L150 270" stroke="#fff" stroke-width="10" fill="none"/><path d="M150 30 L162 150 L138 160 L150 270" stroke="${K}" stroke-width="4" fill="none"/>
  ${drake({x:92,y:150,s:.62,hat:'cap',capc:'#fff'})}<g transform="translate(300 0) scale(-1 1)">${drake({x:92,y:150,s:.62,hat:'cap',capc:'#fff'})}</g>
  ${outl(150,30,30,'HOUSE DIVIDED',i,'font-family="Graduate"',6)}${outl(150,292,24,'SATURDAYS AT THE DUCK BLIND',i,'font-family="Oswald" font-weight="700" letter-spacing="1" textLength="270" lengthAdjust="spacingAndGlyphs"',4)}`,
 /* 6. Tailgate King: Drake with a crown on a truck tailgate, fireworks */
 tailgate:(i,a)=>{const k='t'+(uid++);return `<defs>${arc(k,116,156)}</defs>
  ${star(46,60,18,'#ffd23f')}${star(258,70,14,'#ff6a13')}${star(232,30,9,'#fff')}${star(70,24,9,'#fff')}
  ${arcText(k,'TAILGATE KING',40,'#ffd23f','font-family="Graduate"',9,2,320)}
  <path d="M30 210 H270 V244 H30 Z" fill="#c8102e" stroke="${K}" stroke-width="6"/><path d="M40 218 H260" stroke="#fff" stroke-width="3" opacity=".6"/>
  <rect x="196" y="168" width="64" height="42" rx="6" fill="#1d6fd8" stroke="${K}" stroke-width="5"/><rect x="196" y="168" width="64" height="12" fill="#fff" stroke="${K}" stroke-width="4"/>
  ${drake({x:130,y:150,s:.66,hat:'crown'})}${beerCan(210,150,.6,-12,'#f2f2f2','#2f8f3a')}
  ${outl(150,284,26,'DUCK BLIND · GAME DAY',i,'font-family="Oswald" font-weight="700" letter-spacing="2" textLength="250" lengthAdjust="spacingAndGlyphs"',4)}`}
});
