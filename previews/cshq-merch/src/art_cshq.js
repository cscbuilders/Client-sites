const LOGO=__LOGOS__;
const T=(x,y,s,txt,o='')=>`<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle" ${o}>${txt}</text>`;
const arc=(id,r,cy)=>`<path id="${id}" d="M ${150-r} ${cy} A ${r} ${r} 0 0 1 ${150+r} ${cy}" fill="none"/>`;
const arcB=(id,r,cy)=>`<path id="${id}" d="M ${150-r} ${cy} A ${r} ${r} 0 0 0 ${150+r} ${cy}" fill="none"/>`;
let uid=0;
const bright=h=>{const n=parseInt(h.slice(1),16);return(.3*(n>>16)+.59*((n>>8)&255)+.11*(n&255))/255>.5};
const F='font-family="Oswald,\'Arial Narrow\',Impact,sans-serif" font-weight="700"';
const BK='#0c0c0e',CR='#f4f4f2',YL='#f5b800';
const ART={
 wm:(i,a)=>`<image href="${LOGO[bright(i)?'wml':'wmd']}" x="38" y="58" width="224" height="182" preserveAspectRatio="xMidYMid meet"/>`,
 bs:(i,a)=>`<image href="${LOGO.bs}" x="28" y="26" width="244" height="248" preserveAspectRatio="xMidYMid meet"/>`,
 bw:(i,a)=>`<image href="${LOGO.bw}" x="10" y="84" width="280" height="99" preserveAspectRatio="xMidYMid meet"/>`,
 csw:(i,a)=>`<image href="${LOGO[bright(i)?'bwide':'bwided']}" x="10" y="95" width="280" height="77" preserveAspectRatio="xMidYMid meet"/>`,
 ring:(i,a)=>{const k='a'+(uid++);return `<defs>${arc(k,106,150)}${arcB(k+'b',106,150)}</defs>
  <circle cx="150" cy="150" r="140" fill="none" stroke="${i}" stroke-width="8"/><circle cx="150" cy="150" r="128" fill="none" stroke="${a}" stroke-width="3"/>
  <path d="M168 70 L118 160 H148 L130 232 L186 136 H156 Z" fill="${a}" stroke="${i}" stroke-width="5" stroke-linejoin="round"/>
  <text ${F} font-size="26" letter-spacing="2" fill="${i}"><textPath href="#${k}" startOffset="50%" text-anchor="middle">CENTER STAGE HQ</textPath></text>
  <text ${F} font-size="21" letter-spacing="3" fill="${i}"><textPath href="#${k}b" startOffset="50%" text-anchor="middle">BUILT FOR BANDS</textPath></text>`},
 pass:(i,a)=>`<rect x="62" y="30" width="176" height="244" rx="16" fill="${BK}" stroke="${i}" stroke-width="6"/><rect x="128" y="44" width="44" height="12" rx="6" fill="none" stroke="${CR}" stroke-width="3"/>
  ${T(150,128,50,'ALL',`${F} fill="${CR}" textLength="120" lengthAdjust="spacingAndGlyphs"`)}${T(150,184,50,'ACCESS',`${F} fill="${YL}" textLength="140" lengthAdjust="spacingAndGlyphs"`)}<path d="M84 202 H216" stroke="${YL}" stroke-width="3" stroke-dasharray="10 6"/>${T(150,236,17,'CENTER STAGE HQ',`${F} fill="${CR}" letter-spacing="2" textLength="140" lengthAdjust="spacingAndGlyphs"`)}`,
 soundcheck:(i,a)=>{const h=[10,22,38,58,34,76,50,88,62,96,62,88,50,76,34,58,38,22,10];let b='';h.forEach((v,n)=>{b+=`<rect x="${27+n*13.6}" y="${150-v/2}" width="8" height="${v}" rx="3" fill="${a}"/>`});
  return `${T(150,86,64,'SOUND',`${F} fill="${i}" textLength="250" lengthAdjust="spacingAndGlyphs"`)}${b}${T(150,252,64,'CHECK',`${F} fill="${i}" textLength="250" lengthAdjust="spacingAndGlyphs"`)}`},
 setlist:(i,a)=>{const rows=['LOAD IN','OPENER','CROWD SONG','SLOW ONE','ENCORE'];let r='';rows.forEach((t,n)=>{const y=118+n*34;r+=`<text x="84" y="${y}" font-size="20" ${F} fill="${i}" letter-spacing="1">${n+1}. ${t}</text><path d="M84 ${y+8} H216" stroke="${i}" stroke-width="1.5" opacity=".6"/>`});
  return `<rect x="62" y="28" width="176" height="248" rx="6" fill="none" stroke="${i}" stroke-width="5"/><rect x="108" y="16" width="84" height="22" fill="${a}"/>${T(150,84,32,'SET LIST',`${F} fill="${i}" letter-spacing="3" textLength="128" lengthAdjust="spacingAndGlyphs"`)}${r}<path d="M196 238 l6 -14 l6 14 l-14 -9 h16 z" fill="${a}"/>`},
 ville:(i,a)=>`<rect x="30" y="50" width="240" height="200" rx="30" fill="none" stroke="${i}" stroke-width="8"/><rect x="44" y="64" width="212" height="172" rx="20" fill="none" stroke="${a}" stroke-width="3"/>
  ${T(150,126,52,'THE',`${F} fill="${a}" letter-spacing="8" textLength="100" lengthAdjust="spacingAndGlyphs"`)}${T(150,206,86,'VILLE',`${F} fill="${i}" textLength="196" lengthAdjust="spacingAndGlyphs"`)}`,
 merchTable:(i,a)=>`${T(150,100,88,'MERCH',`${F} fill="${i}" textLength="266" lengthAdjust="spacingAndGlyphs"`)}${T(150,172,88,'TABLE',`${F} fill="${i}" textLength="266" lengthAdjust="spacingAndGlyphs"`)}<rect x="30" y="190" width="240" height="8" fill="${a}"/>${T(150,236,28,'SUPPORT THE BAND',`${F} fill="${a}" letter-spacing="4" textLength="240" lengthAdjust="spacingAndGlyphs"`)}<path d="M138 252 H162 L150 274 Z" fill="${a}"/>`,
 nameTag:(i,a)=>`<rect x="26" y="66" width="248" height="168" rx="16" fill="${YL}"/><rect x="26" y="66" width="248" height="60" rx="16" fill="${BK}"/><rect x="26" y="108" width="248" height="18" fill="${BK}"/>
  ${T(150,112,40,'HELLO',`${F} fill="${YL}" letter-spacing="8" textLength="150" lengthAdjust="spacingAndGlyphs"`)}${T(150,170,34,"I'M IN",`${F} fill="${BK}" textLength="130" lengthAdjust="spacingAndGlyphs"`)}${T(150,214,38,'THE BAND',`${F} fill="${BK}" textLength="200" lengthAdjust="spacingAndGlyphs"`)}`,
 bolt:(i,a)=>`<path d="M178 18 L84 156 H138 L112 244 L218 100 H162 Z" fill="${a}" stroke="${i}" stroke-width="7" stroke-linejoin="round"/>${T(150,278,24,'LOAD IN. PLUG IN. GO.',`${F} fill="${i}" letter-spacing="2" textLength="260" lengthAdjust="spacingAndGlyphs"`)}`
};
const P=[
 {c:'The Mark',n:'CSHQ wordmark tee',t:'tee',p:0,d:'The full Center Stage HQ wordmark across the front.',f:['wm','m'],b:null,cw:[['Black','#1a1718',CR,YL],['White','#f4f4f2',BK,'#d99a00'],['Black, yellow ink','#1a1718',YL,CR]]},
 {c:'The Mark',n:'CS HQ badge tee',t:'tee',p:0,d:'The badge on the chest, the wordmark across the back.',f:['bs','c'],b:['wm','m'],cw:[['Black','#1a1718',CR,YL],['White','#f4f4f2',BK,'#d99a00'],['Black, yellow ink','#1a1718',YL,CR]]},
 {c:'The Mark',n:'CSHQ badge hoodie',t:'hoodie',p:0,d:'Wide logo on the chest, stacked badge on the back.',f:['bw','m'],b:['bs','m'],cw:[['Black','#1a1718',CR,YL],['Charcoal heather','#4b4b4f',CR,YL],['Sandstone','#d6c4a3',BK,'#a87400']]},
 {c:'The Mark',n:'CSHQ bomber jacket',t:'jacket',p:0,d:'Badge on the chest, wordmark on the back.',f:['bs','c'],b:['wm','m'],cw:[['Black','#1a1718',CR,YL],['Army','#5b5a3c',CR,YL],['Black, yellow ink','#1a1718',YL,CR]]},
 {c:'The Mark',n:'CSHQ long sleeve',t:'crew',p:0,d:'Wide logo on the chest, Tour ring on the back.',f:['bw','m'],b:['ring','m'],cw:[['Black','#1a1718',CR,YL],['Heather grey','#9a9a9a',BK,'#7a5400'],['Navy','#1b2440',CR,YL]]},
 {c:'The Mark',n:'Badge patch beanie',t:'beanie',p:0,d:'A sewn badge patch on a chunky knit beanie.',fin:'patch',f:['bs','m'],b:null,cw:[['Black','#1a1718',CR,YL],['Charcoal heather','#4b4b4f',CR,YL],['Navy','#1b2440',CR,YL]]},
 {c:'The Mark',n:'CSHQ bucket hat',t:'bucket',p:0,d:'Embroidered wide logo on the front.',fin:'emb',f:['csw','m'],b:null,cw:[['Black denim','#2c2d31',CR,YL],['Indigo denim','#2f3e5c',CR,YL],['Blue chambray','#7d93b0',BK,'#a87400']]},
 {c:'Road Crew',n:'Road crew tee',t:'tee',p:0,d:'Name tag on the chest, Tour ring across the back.',f:['nameTag','c'],b:['ring','m'],cw:[['Black','#1a1718',CR,YL],['White','#f4f4f2',BK,'#d99a00'],['Black, yellow ink','#1a1718',YL,CR]]},
 {c:'Road Crew',n:'All-access hoodie',t:'hoodie',p:0,d:'Backstage pass on the chest, lightning bolt on the back.',f:['pass','c'],b:['bolt','m'],cw:[['Black','#1a1718',CR,YL],['Charcoal heather','#4b4b4f',CR,YL],['Forest green','#24402f',CR,YL]]},
 {c:'Road Crew',n:'Load-in bomber',t:'jacket',p:0,d:'Backstage pass on the chest, bolt on the back.',f:['pass','c'],b:['bolt','m'],cw:[['Black','#1a1718',CR,YL],['Army','#5b5a3c',CR,YL],['Black, yellow ink','#1a1718',YL,CR]]},
 {c:'Stage Hand',n:'Set list tee',t:'tee',p:0,d:'The wide logo up front and a full set list on the back.',f:['bw','m'],b:['setlist','m'],cw:[['Black','#1a1718',CR,YL],['White','#f4f4f2',BK,'#d99a00'],['Black, yellow ink','#1a1718',YL,CR]]},
 {c:'Stage Hand',n:'Sound check tee',t:'tee',p:0,d:'Waveform lettering across the front.',f:['soundcheck','m'],b:null,cw:[['Black','#1a1718',CR,YL],['White','#f4f4f2',BK,'#d99a00'],['Black, yellow ink','#1a1718',YL,CR]]},
 {c:'Stage Hand',n:'Sound check long sleeve',t:'crew',p:0,d:'Wide logo on the chest, waveform lettering on the back.',f:['bw','m'],b:['soundcheck','m'],cw:[['Black','#1a1718',CR,YL],['Heather grey','#9a9a9a',BK,'#7a5400'],['Navy','#1b2440',CR,YL]]},
 {c:'The Ville',n:'The Ville tee',t:'tee',p:0,d:'The Ville arcade crest across the front.',f:['ville','m'],b:null,cw:[['Black','#1a1718',CR,YL],['White','#f4f4f2',BK,'#d99a00'],['Black, yellow ink','#1a1718',YL,CR]]},
 {c:'The Ville',n:'The Ville hoodie',t:'hoodie',p:0,d:'Wide logo on the chest, The Ville crest on the back.',f:['bw','m'],b:['ville','m'],cw:[['Black','#1a1718',CR,YL],['Maroon','#5e1a24',CR,YL],['Navy','#1b2440',CR,YL]]},
 {c:'The Ville',n:'The Ville bucket hat',t:'bucket',p:0,d:'Embroidered Ville crest on the front.',fin:'emb',f:['ville','m'],b:null,cw:[['Black denim','#2c2d31',CR,YL],['Indigo denim','#2f3e5c',CR,YL],['Blue chambray','#7d93b0',BK,'#a87400']]},
 {c:'Merch Table',n:'Merch table tee',t:'tee',p:0,d:'Badge on the chest, Merch Table sign on the back.',f:['bs','c'],b:['merchTable','m'],cw:[['Black','#1a1718',CR,YL],['White','#f4f4f2',BK,'#d99a00'],['Black, yellow ink','#1a1718',YL,CR]]},
 {c:'Merch Table',n:'Merch table hoodie',t:'hoodie',p:0,d:'Merch Table sign on the front, wordmark on the back.',f:['merchTable','m'],b:['wm','m'],cw:[['Black','#1a1718',CR,YL],['Charcoal heather','#4b4b4f',CR,YL],['Navy','#1b2440',CR,YL]]},
 {c:'Merch Table',n:'Tour ring beanie',t:'beanie',p:0,d:'A sewn Tour ring patch on a knit beanie.',fin:'patch',f:['ring','m'],b:null,cw:[['Black','#1a1718',CR,YL],['Maroon','#5e1a24',CR,YL],['Charcoal heather','#4b4b4f',CR,YL]]}
];
const DES=[
 ['Logos','wm','CSHQ wordmark'],['Logos','bs','CS HQ badge'],['Logos','bw','CS HQ wide logo'],['Logos','csw','CS HQ wide, no plate'],['Logos','ring','Tour ring'],
 ['Graphics','pass','All-access pass'],['Graphics','nameTag','Hello, I\'m in the band'],['Graphics','soundcheck','Sound check'],['Graphics','setlist','Set list'],['Graphics','ville','The Ville'],['Graphics','merchTable','Merch table'],['Graphics','bolt','Load in. Plug in. Go.']
];
