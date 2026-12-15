/* Custom shop duck call mockup (Dec 14). callSVG(look,{logo,name}) -> 900x340 SVG string */
const CALL_LOOKS={
 a:{n:'Blind Green acrylic',ins:'#0b1f14',med:'#0c2c1a',base:'#0f3a22',sw:['#1f7a3e','#062414','#2fae5a'],band:['#f7e08a','#b8860b','#fff6c8'],etch:'#f3e7a6',etchOp:.92,gloss:.55},
 b:{n:'Walnut wood',ins:'#2a160a',med:'#4a2a12',base:'#5a3418',sw:['#7a4a24','#3e220e','#8c5a2e'],band:['#e8e8e8','#8a8a8a','#ffffff'],etch:'#f0c46a',etchOp:.95,gloss:.22,wood:1},
 c:{n:'Blaze camo acrylic',ins:'#1c1c14',med:'#2a2c1e',base:'#5a5a3a',sw:['#2f3a22','#7a6a44','#1c2014','#8f845c'],band:['#2a2a2a','#0b0b0b','#5a5a5a'],etch:'#ff6a13',etchOp:.95,gloss:.45,camo:1}
};
function callSVG(k,opt={}){const LOGO_ETCH=c=>`<defs><filter id="et${k}"><feFlood flood-color="${c}"/><feComposite in2="SourceAlpha" operator="in"/></filter></defs><image href="${BRAND.logo}" x="0" y="0" width="300" height="300" filter="url(#et${k})"/>`;if(opt.useLogo)opt.logo=LOGO_ETCH;const L=CALL_LOOKS[k],u='cm'+k+(Math.random()*1e6|0);
 const barrel='M120 150 C120 130 132 122 150 120 L540 104 C552 104 560 108 560 116 L560 224 C560 232 552 236 540 236 L150 220 C132 218 120 210 120 190 Z';
 const insert='M600 112 L760 108 C776 106 790 100 800 98 L800 242 C790 240 776 234 760 232 L600 228 Z';
 let swirl='';let sd=k.charCodeAt(0)*97;const r=()=>{sd=(sd*9301+49297)%233280;return sd/233280};
 if(L.wood){for(let n=0;n<26;n++){const y=104+n*5.4+r()*3;swirl+=`<path d="M100 ${y} C260 ${y-6+r()*12} 420 ${y+8-r()*14} 820 ${y-4+r()*8}" stroke="${L.sw[n%3]}" stroke-width="${1.5+r()*2.5}" fill="none" opacity=".75"/>`}}
 else if(L.camo){for(let n=0;n<140;n++){const x=100+r()*720,y=90+r()*170,w=14+r()*40,h=4+r()*9,a=(r()*60-30).toFixed(0);swirl+=`<path d="M${x} ${y} c${w*.3} ${-h} ${w*.7} ${-h} ${w} 0 c${-w*.3} ${h} ${-w*.7} ${h} ${-w} 0 z" transform="rotate(${a} ${x} ${y})" fill="${L.sw[n%4]}"/>`}swirl+=`<path d="M100 214 C300 200 520 226 820 206 L820 230 L100 240 Z" fill="#ff6a13" opacity=".35"/>`}
 else{for(let n=0;n<14;n++){const y=96+r()*150;swirl+=`<path d="M100 ${y} C220 ${y-40*r()} 300 ${y+50*r()} 420 ${y-20} S640 ${y+40*r()} 820 ${y-10}" stroke="${L.sw[n%3]}" stroke-width="${6+r()*14}" fill="none" opacity=".7" stroke-linecap="round"/>`}}
 const cyl=(id)=>`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset=".18" stop-color="#fff" stop-opacity="${L.gloss}"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".75" stop-color="#000" stop-opacity=".1"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></linearGradient>`;
 const logo=opt.logo?`<g transform="translate(275 123) scale(.313)" opacity="${L.etchOp}">${opt.logo(L.etch)}</g>`:'';
 const name=(opt.name||'YOUR NAME').toUpperCase();
 return `<svg viewBox="104 82 736 226" xmlns="http://www.w3.org/2000/svg"><defs>
  ${cyl(u+'c')}<linearGradient id="${u}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${L.band[1]}"/><stop offset=".22" stop-color="${L.band[2]}"/><stop offset=".5" stop-color="${L.band[0]}"/><stop offset="1" stop-color="${L.band[1]}"/></linearGradient>
  <clipPath id="${u}k"><path d="${barrel}"/></clipPath>
  <radialGradient id="${u}s"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>
  <ellipse cx="460" cy="282" rx="380" ry="22" fill="url(#${u}s)"/>
  <g clip-path="url(#${u}k)"><rect x="100" y="90" width="720" height="170" fill="${L.base}"/>${swirl}</g>
  <path d="${insert}" fill="${L.ins||'#141414'}"/>
  <circle cx="322" cy="170" r="58" fill="${L.med||L.base}" stroke="url(#${u}b)" stroke-width="4"/>
  ${logo}
  <text x="690" y="178" font-family="Oswald" font-weight="700" font-size="22" letter-spacing="3" text-anchor="middle" fill="${L.etch}" opacity="${L.etchOp}">${name}</text>
  <path d="${barrel}" fill="url(#${u}c)"/><path d="${insert}" fill="url(#${u}c)"/>
  <path d="${barrel}" fill="none" stroke="#000" stroke-opacity=".5" stroke-width="2"/><path d="${insert}" fill="none" stroke="#000" stroke-opacity=".5" stroke-width="2"/>
  <ellipse cx="122" cy="170" rx="8" ry="42" fill="#000" opacity=".5"/><ellipse cx="121" cy="170" rx="4" ry="16" fill="#000"/>
  <rect x="558" y="100" width="44" height="140" rx="6" fill="url(#${u}b)" stroke="#000" stroke-opacity=".4" stroke-width="2"/>
  <path d="M563 102 V238 M597 102 V238" stroke="#000" stroke-opacity=".22" stroke-width="2"/>
  <text x="580" y="172" font-family="Oswald" font-weight="700" font-size="11" letter-spacing="2" text-anchor="middle" fill="#000" opacity=".55" transform="rotate(-90 580 172)">CUSTOM SHOP</text>
  <ellipse cx="800" cy="170" rx="14" ry="72" fill="${L.base}" stroke="#000" stroke-opacity=".5" stroke-width="2"/><ellipse cx="800" cy="170" rx="8" ry="40" fill="#111"/><path d="M796 140 V200" stroke="#c9a24a" stroke-width="3"/>
 </svg>`}
