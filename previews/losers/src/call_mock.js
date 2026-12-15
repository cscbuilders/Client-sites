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
