/* Losers Custom Shop boot mockup (Dec 15). bootSVG(look,{inlay,name}) -> SVG string. A concept: no boot maker is named. */
const BOOT_LOOKS={
 a:{n:'Midnight black',leather:'#1b1b20',shade:'#050506',hi:'#4a4a56',stitch:'#f5e400',sole:'#0a0a0a',heel:'#2e2418',star:'#f5e400',inlay:'#0b0b0d',vamp:'#242429'},
 b:{n:'Honky-tonk red',leather:'#b3141b',shade:'#4f0508',hi:'#ea5a5f',stitch:'#ffffff',sole:'#1a0a0a',heel:'#3a2214',star:'#ffffff',inlay:'#6e0a0f',vamp:'#151518'},
 c:{n:'Saddle tan',leather:'#a8703a',shade:'#4e2f12',hi:'#dca468',stitch:'#f6ead0',sole:'#24160a',heel:'#3e2510',star:'#e2e4ea',inlay:'#5e3a18',vamp:'#5e3a18'}
};
function bootSVG(k,opt={}){const L=BOOT_LOOKS[k],u='bm'+k+(Math.random()*1e6|0);
 const out='M70 46 Q112 28 154 64 Q196 28 240 46 L234 258 C238 296 268 316 304 324 L412 348 C462 358 486 372 496 386 Q500 398 484 400 L216 408 Q198 408 192 416 L104 416 Q74 408 72 372 Z';
 const vamp='M234 262 C238 298 268 316 304 324 L412 348 C462 358 486 372 496 386 Q500 398 484 400 L216 408 Q198 408 192 416 L170 416 C176 360 214 300 234 262 Z';
 const st=[[118,112],[188,112],[153,152],[118,192],[188,192]];let stars='';
 st.forEach(([x,y])=>{let d='';for(let n=0;n<10;n++){const r=n%2?9:21,an=-Math.PI/2+n*Math.PI/5;d+=(n?'L':'M')+(x+r*Math.cos(an)).toFixed(1)+' '+(y+r*Math.sin(an)).toFixed(1)}stars+=`<path d="${d}Z" fill="${L.star}" stroke="${L.shade}" stroke-width="2" stroke-linejoin="round"/>`});
 const inlay=opt.inlay==='logo'?`<rect x="92" y="96" width="122" height="116" rx="14" fill="${L.inlay}" stroke="${L.stitch}" stroke-width="2.5" stroke-dasharray="6 5"/><image href="${BRAND.logo}" x="98" y="${154-55*(288/554)}" width="110" height="${110*(288/554)}"/>`:stars;
 const name=(opt.name||'YOUR NAME').toUpperCase().slice(0,10);
 return `<svg viewBox="40 14 480 452" xmlns="http://www.w3.org/2000/svg"><defs>
  <linearGradient id="${u}g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${L.shade}"/><stop offset=".14" stop-color="${L.leather}"/><stop offset=".3" stop-color="${L.hi}"/><stop offset=".46" stop-color="${L.leather}"/><stop offset="1" stop-color="${L.shade}"/></linearGradient>
  <linearGradient id="${u}v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>
  <radialGradient id="${u}s"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>
  <ellipse cx="290" cy="452" rx="230" ry="14" fill="url(#${u}s)"/>
  <path d="M80 44 L80 20 Q80 12 88 12 L100 12 Q108 12 108 20 L108 40" fill="none" stroke="${L.shade}" stroke-width="7" stroke-linecap="round"/>
  <path d="M204 40 L204 20 Q204 12 212 12 L224 12 Q232 12 232 20 L232 44" fill="none" stroke="${L.shade}" stroke-width="7" stroke-linecap="round"/>
  <path d="${out}" fill="url(#${u}g)"/>
  <path d="${vamp}" fill="${L.vamp}" opacity="${k==='a'?.55:.9}"/><path d="${vamp}" fill="url(#${u}v)"/>
  <path d="${out}" fill="none" stroke="${L.shade}" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M104 416 L192 416 L186 450 L112 450 Z" fill="${L.heel}" stroke="${L.shade}" stroke-width="2.5"/><path d="M108 428 H190 M110 440 H188" stroke="#000" stroke-opacity=".35" stroke-width="2"/>
  <path d="M484 400 L216 408" stroke="${L.sole}" stroke-width="9" stroke-linecap="round"/>
  <g fill="none" stroke="${L.stitch}" stroke-width="3" stroke-dasharray="7 6" stroke-linecap="round">
   <path d="M84 60 Q114 46 154 78 Q194 46 226 60"/>
   <path d="M238 268 C244 300 270 318 306 330 L410 354 C452 364 474 374 484 388"/>
  </g>
  <g fill="none" stroke="${L.stitch}" stroke-width="2.5" stroke-linecap="round" opacity=".9">
   <path d="M352 352 C380 344 404 352 420 364 C404 372 380 370 352 352 Z"/><path d="M420 364 C436 368 452 374 466 384"/>
  </g>
  ${inlay}
  <rect x="98" y="262" width="94" height="40" rx="10" fill="${L.inlay}" stroke="${L.stitch}" stroke-width="2" stroke-dasharray="5 4"/>
  <text x="145" y="288" font-family="Oswald" font-weight="700" font-size="15" letter-spacing="1" text-anchor="middle" fill="${L.stitch}">${name}</text>
 </svg>`}
/* Losers boot beer mug (Dec 15): a glass cowboy-boot mug, same silhouette as the custom boot. mugSVG(look,{etch,name}) */
const MUG_LOOKS={
 a:{n:'Clear glass',glass:'#dfe9f2',gOp:.18,edge:'#ffffff',beer:['#f7b733','#d97f0f'],etch:'#ffffff',etchOp:.85},
 b:{n:'Frosted glass',glass:'#eef3f7',gOp:.55,edge:'#ffffff',beer:['#f0a93a','#c46d0c'],etch:'#ffffff',etchOp:.95},
 c:{n:'Smoke glass',glass:'#3a3f4a',gOp:.42,edge:'#9aa3b5',beer:['#c9821f','#7a3f08'],etch:'#f5e400',etchOp:.95}
};
function mugSVG(k,opt={}){const L=MUG_LOOKS[k],u='mg'+k+(Math.random()*1e6|0);
 const out='M70 46 Q112 28 154 64 Q196 28 240 46 L234 258 C238 296 268 316 304 324 L412 348 C462 358 486 372 496 386 Q500 398 484 400 L216 408 Q198 408 192 416 L104 416 Q74 408 72 372 Z';
 const inner='M84 64 Q112 50 154 80 Q196 50 226 64 L222 260 C226 302 262 326 302 334 L408 358 C448 366 470 376 480 388 L220 396 Q200 398 192 404 L108 404 Q86 398 86 370 Z';
 const name=(opt.name||'YOUR NAME').toUpperCase().slice(0,10);
 const etchF=`<filter id="${u}e"><feFlood flood-color="${L.etch}"/><feComposite in2="SourceAlpha" operator="in"/></filter>`;
 let stars='';[[118,170],[188,170],[153,210],[118,250],[188,250]].forEach(([x,y])=>{let d='';for(let n=0;n<10;n++){const r=n%2?8:19,an=-Math.PI/2+n*Math.PI/5;d+=(n?'L':'M')+(x+r*Math.cos(an)).toFixed(1)+' '+(y+r*Math.sin(an)).toFixed(1)}stars+=`<path d="${d}Z" fill="none" stroke="${L.etch}" stroke-width="3" stroke-linejoin="round"/>`});
 const etch=opt.etch==='logo'?`<image href="${BRAND.logo}" x="86" y="${206-68*(288/554)}" width="136" height="${136*(288/554)}"/>`:stars;
 const bubbles=[[120,300,3],[160,330,2.5],[140,360,3.5],[200,350,2],[260,360,3],[330,370,2.5],[110,240,2],[190,220,2.5],[150,130,2]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".55"/>`).join('');
 return `<svg viewBox="40 0 480 466" xmlns="http://www.w3.org/2000/svg"><defs>${etchF}
  <linearGradient id="${u}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${L.beer[0]}"/><stop offset="1" stop-color="${L.beer[1]}"/></linearGradient>
  <linearGradient id="${u}h" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".0"/><stop offset=".12" stop-color="#fff" stop-opacity=".55"/><stop offset=".2" stop-color="#fff" stop-opacity="0"/><stop offset=".8" stop-color="#fff" stop-opacity="0"/><stop offset=".9" stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <clipPath id="${u}c"><path d="${inner}"/></clipPath>
  <radialGradient id="${u}s"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>
  <ellipse cx="290" cy="452" rx="230" ry="12" fill="url(#${u}s)"/>
  <g clip-path="url(#${u}c)"><rect x="60" y="118" width="460" height="320" fill="url(#${u}b)"/>${bubbles}
   <path d="M60 40 H260 V118 Q230 130 200 120 Q170 132 140 120 Q110 132 80 120 L60 120 Z" fill="#fff8e6"/><circle cx="110" cy="100" r="5" fill="#fff"/><circle cx="170" cy="92" r="4" fill="#fff"/><circle cx="205" cy="104" r="3" fill="#fff"/></g>
  <path d="M72 50 Q96 24 124 40 Q150 20 176 38 Q206 22 238 46 Q228 66 200 60 Q170 72 146 60 Q118 72 96 62 Q78 64 72 50 Z" fill="#fffaf0"/>
  <path d="${out}" fill="${L.glass}" fill-opacity="${L.gOp}" stroke="${L.edge}" stroke-width="5" stroke-linejoin="round"/>
  <path d="${out}" fill="url(#${u}h)"/>
  <path d="${inner}" fill="none" stroke="${L.edge}" stroke-opacity=".5" stroke-width="2"/>
  <g opacity="${opt.etch==='logo'?1:L.etchOp}">${etch}</g>
  <text x="153" y="${opt.etch==='logo'?292:300}" font-family="Oswald" font-weight="700" font-size="17" letter-spacing="2" text-anchor="middle" fill="${L.etch}" opacity="${L.etchOp}">${name}</text>
  <path d="M104 416 L192 416 L188 440 L108 440 Z" fill="${L.glass}" fill-opacity="${Math.min(.9,L.gOp+.3)}" stroke="${L.edge}" stroke-width="4"/>
 </svg>`}
