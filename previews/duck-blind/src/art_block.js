const T=(x,y,s,txt,o='')=>`<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle" ${o}>${txt}</text>`;
const arc=(id,r,cy)=>`<path id="${id}" d="M ${150-r} ${cy} A ${r} ${r} 0 0 1 ${150+r} ${cy}" fill="none"/>`;
const arcB=(id,r,cy)=>`<path id="${id}" d="M ${150-r} ${cy} A ${r} ${r} 0 0 0 ${150+r} ${cy}" fill="none"/>`;
let uid=0;
/* Duck Blind lettering: chunky block with a drop bevel, like the bar's own sign */
const BLK='font-family="Graduate" font-weight="400"';
const lumA=h=>{const n=parseInt(h.slice(1),16);return(.3*(n>>16)+.59*((n>>8)&255)+.11*(n&255))/255};
const bev=(x,y,s,txt,face,acc,o='')=>{const edge=lumA(face)<.3?acc:'#1e2a16';return `<g ${BLK}>${T(x+s*.045,y+s*.05,s,txt,`fill="${edge}" ${o}`)}${T(x,y,s,txt,`fill="${face}" stroke="${edge}" stroke-width="${Math.max(1.5,s*.03)}" paint-order="stroke" ${o}`)}</g>`};
const SCR='font-family="Sacramento"';
const OSW='font-family="Oswald" font-weight="700"';
/* original flying mallard, drawn for Duck Blind */
const duck=(cx,cy,s,c,a,rot=0)=>`<g transform="translate(${cx} ${cy}) rotate(${rot}) scale(${s})">
 <path d="M-6 -4 C-24 -52 -62 -78 -98 -74 C-70 -56 -46 -30 -30 2 Z" fill="${c}" opacity=".78"/>
 <path d="M-62 2 L-92 -8 L-88 6 L-94 16 Z" fill="${c}"/>
 <ellipse cx="0" cy="4" rx="64" ry="19" fill="${c}" transform="rotate(-8)"/>
 <path d="M44 -6 C52 -16 56 -24 62 -27" stroke="${c}" stroke-width="13" stroke-linecap="round" fill="none"/>
 <circle cx="66" cy="-29" r="13" fill="${c}"/>
 <path d="M76 -31 L98 -25 L77 -21 Z" fill="${a}"/>
 <path d="M47 -12 C52 -16 57 -18 60 -16" stroke="${a}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
 <circle cx="69" cy="-32" r="2.6" fill="${a}"/>
 <path d="M4 -8 C14 -62 48 -92 82 -100 C62 -74 48 -40 30 -2 Z" fill="${c}"/>
 <path d="M14 -16 C24 -40 34 -52 46 -60" stroke="${a}" stroke-width="3" fill="none" opacity=".9"/>
</g>`;
const cattail=(x,y,h,c,lean=0)=>`<g transform="translate(${x} ${y}) rotate(${lean})"><path d="M0 0 V${-h}" stroke="${c}" stroke-width="3.5"/><rect x="-6" y="${-h*.78}" width="12" height="${h*.3}" rx="6" fill="${c}"/><path d="M0 ${-h*.2} Q-18 ${-h*.5} -14 ${-h*.85}" stroke="${c}" stroke-width="3" fill="none"/></g>`;
const ART={
 logo:()=>`<image href="${BRAND.logo}" x="0" y="0" width="300" height="300" preserveAspectRatio="xMidYMid meet"/>`,
 logoPlate:()=>`<rect x="8" y="8" width="284" height="284" rx="26" fill="#0d110b"/><rect x="18" y="18" width="264" height="264" rx="20" fill="none" stroke="#569c44" stroke-width="3"/><image href="${BRAND.logo}" x="20" y="20" width="260" height="260"/>`,
 mark:(i,a)=>{const k='a'+(uid++);return `<defs>${arc(k,104,158)}${arcB(k+'b',104,158)}</defs><circle cx="150" cy="150" r="138" fill="none" stroke="${i}" stroke-width="9"/><circle cx="150" cy="150" r="122" fill="none" stroke="${a}" stroke-width="3"/>
  ${bev(150,186,92,'DB',i,a)}<text ${OSW} font-size="22" letter-spacing="4" fill="${i}"><textPath href="#${k}" startOffset="50%" text-anchor="middle">DUCK BLIND</textPath></text><text ${OSW} font-size="17" letter-spacing="3" fill="${a}"><textPath href="#${k}b" startOffset="50%" text-anchor="middle">★ DIVISION ST ★</textPath></text>`},
 duckMark:(i,a)=>duck(150,170,1.45,i,a,-6),
 huntClub:(i,a)=>{const k='a'+(uid++);return `<defs>${arc(k,112,150)}${arcB(k+'b',118,150)}</defs><circle cx="150" cy="150" r="142" fill="${i}"/><circle cx="150" cy="150" r="128" fill="none" stroke="${a}" stroke-width="3" stroke-dasharray="3 6"/>
  ${cattail(88,232,92,a,-8)}${cattail(104,236,70,a,6)}${cattail(212,232,92,a,8)}${cattail(196,236,70,a,-6)}${duck(150,154,.95,a,i,-8)}
  <text ${BLK} font-size="25" fill="${a}"><textPath href="#${k}" startOffset="50%" text-anchor="middle">DUCK BLIND HUNT CLUB</textPath></text><text ${OSW} font-size="17" letter-spacing="3" fill="${a}"><textPath href="#${k}b" startOffset="50%" text-anchor="middle">NASHVILLE · EST. 2024</textPath></text>`},
 mallard:(i,a)=>`${duck(158,92,1.05,i,a,-10)}${T(150,170,40,'Riley Green\'s',`${SCR} fill="${a}"`)}${bev(150,228,62,'DUCK',i,a)}${bev(150,286,62,'BLIND',i,a)}`,
 feetDown:(i,a)=>`${duck(150,92,.82,i,a,-28)}<path d="M128 104 l-10 30 l-10 2 M138 106 l-4 30 l-10 4" stroke="${i}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>${bev(150,200,64,'FEET DOWN',i,a,'textLength="270" lengthAdjust="spacingAndGlyphs"')}<path d="M40 220 H260" stroke="${a}" stroke-width="4"/>${T(150,262,30,'COLD ONES UP',`${OSW} letter-spacing="5" fill="${a}"`)}`,
 firstLight:(i,a)=>{let r='';for(let n=0;n<7;n++)r+=`<rect x="40" y="${132+n*11}" width="220" height="5" fill="${i}"/>`;return `<defs><clipPath id="fl${uid}"><path d="M60 196 A90 90 0 0 1 240 196 Z"/></clipPath></defs><path d="M60 196 A90 90 0 0 1 240 196 Z" fill="${a}"/><g clip-path="url(#fl${uid++})">${r}</g>
  ${duck(96,76,.32,i,a,-12)}${duck(146,58,.36,i,a,-8)}${duck(198,80,.3,i,a,-14)}<path d="M20 196 H280" stroke="${i}" stroke-width="6"/>${cattail(40,196,70,i,-6)}${cattail(260,196,70,i,6)}
  ${bev(150,246,40,'FIRST LIGHT',i,a)}${T(150,282,24,'· LAST CALL ·',`${OSW} letter-spacing="6" fill="${a}"`)}`},
 gameDay:(i,a)=>`<g transform="translate(150 98) rotate(-18)"><ellipse rx="70" ry="40" fill="${a}"/><path d="M-40 0 H40" stroke="${i}" stroke-width="4"/>${[-24,-12,0,12,24].map(x=>`<path d="M${x} -9 V9" stroke="${i}" stroke-width="4"/>`).join('')}<path d="M-56 -18 Q-68 0 -56 18 M56 -18 Q68 0 56 18" stroke="${i}" stroke-width="3" fill="none"/></g>
  ${T(150,182,22,'SATURDAYS IN THE',`${OSW} letter-spacing="5" fill="${a}"`)}${bev(150,250,74,'BLIND',i,a)}${T(150,284,16,'GAME DAY ON DIVISION ST',`${OSW} letter-spacing="4" fill="${a}"`)}`,
 bigScreen:(i,a)=>`<rect x="30" y="40" width="240" height="150" rx="14" fill="${i}"/><rect x="44" y="54" width="212" height="122" rx="6" fill="none" stroke="${a}" stroke-width="4"/>${T(150,112,24,'GAME DAY',`${OSW} letter-spacing="7" fill="${a}"`)}${bev(150,160,52,'HQ',a,i)}<path d="M120 190 L110 212 H190 L180 190" fill="${i}"/>
  ${T(150,250,24,'BIG SCREENS',`${BLK} fill="${i}"`)}${T(150,280,20,'COLD BEER · LOUD CROWDS',`${OSW} letter-spacing="2" fill="${a}"`)}`,
 bbq:(i,a)=>`<path d="M150 22 L272 112 H246 V246 H54 V112 H28 Z" fill="${i}"/><path d="M150 44 L246 116 M150 44 L54 116" stroke="${a}" stroke-width="4"/>${[0,1,2].map(n=>`<path d="M${206+n*12} 70 c-8 -14 8 -20 0 -34 c-8 -12 6 -18 2 -28" stroke="${i}" stroke-width="5" fill="none" stroke-linecap="round" opacity="${1-n*.25}"/>`).join('')}
  ${T(150,146,36,'Riley\'s',`${SCR} fill="${a}"`)}${bev(150,192,46,'BBQ',a,i)}${T(150,226,26,'SHACK',`${BLK} fill="${a}" letter-spacing="6"`)}${T(150,282,16,'SMOKED ON DIVISION ST',`${OSW} letter-spacing="4" fill="${i}"`)}`,
 ribs:(i,a)=>`${T(150,70,26,'Riley\'s BBQ Shack',`${SCR} fill="${a}"`)}<path d="M50 88 H250" stroke="${a}" stroke-width="3"/>${bev(150,138,44,'RIBS',i,a)}${bev(150,190,44,'PULLED PORK',i,a,'textLength="250" lengthAdjust="spacingAndGlyphs"')}${bev(150,242,44,'COLD BEER',i,a,'textLength="230" lengthAdjust="spacingAndGlyphs"')}<path d="M50 262 H250" stroke="${a}" stroke-width="3"/>${T(150,288,15,'INSIDE THE DUCK BLIND · NASHVILLE',`${OSW} letter-spacing="2" fill="${a}"`)}`,
 division:(i,a)=>`${T(150,78,40,'Greetings from',`${SCR} fill="${a}"`)}${bev(150,160,62,'DIVISION',i,a,'textLength="270" lengthAdjust="spacingAndGlyphs"')}${bev(150,230,62,'STREET',i,a,'textLength="230" lengthAdjust="spacingAndGlyphs"')}${T(150,270,16,'HOME OF THE DUCK BLIND · NASHVILLE TN',`${OSW} letter-spacing="2" fill="${a}"`)}`,
 winner:(i,a)=>`<path d="M100 60 H200 V96 C200 140 176 164 150 168 C124 164 100 140 100 96 Z" fill="${a}"/><path d="M100 72 C70 72 66 120 104 124 M200 72 C230 72 234 120 196 124" stroke="${a}" stroke-width="7" fill="none"/><rect x="136" y="166" width="28" height="22" fill="${a}"/><rect x="112" y="186" width="76" height="14" rx="3" fill="${a}"/>${T(150,124,26,'★',`fill="${i}"`)}
  ${bev(150,244,50,'STILL A',i,a)}${bev(150,286,46,'WINNER',i,a)}`,
 crew:(i,a)=>`${duck(150,72,.62,a,i,-8)}${bev(150,170,70,'BLIND',i,a)}${bev(150,240,70,'CREW',i,a)}${T(150,276,16,'DUCK BLIND · DIVISION ST',`${OSW} letter-spacing="4" fill="${a}"`)}`,
 tag:(i,a)=>`<rect x="30" y="80" width="240" height="150" rx="16" fill="${a}"/><rect x="30" y="80" width="240" height="56" rx="16" fill="${i}"/><rect x="30" y="118" width="240" height="18" fill="${i}"/>${T(150,118,28,'BLIND CREW',`${BLK} fill="${a}"`)}${T(150,204,52,'Howdy',`${SCR} fill="${i}"`)}`,
 merry:(i,a)=>`<circle cx="150" cy="110" r="74" fill="none" stroke="${a}" stroke-width="16" stroke-dasharray="6 5"/><circle cx="150" cy="110" r="58" fill="none" stroke="${i}" stroke-width="3"/>${duck(152,118,.5,i,a,-8)}<path d="M132 182 l18 -12 l18 12 l-18 10 z" fill="${i}"/>${T(150,236,58,'Merry',`${SCR} fill="${i}"`)}${bev(150,282,34,'MALLARD',a,i)}`,
 duckCall:(i,a)=>`<g transform="translate(150 104) rotate(-24)"><rect x="-100" y="-16" width="70" height="32" rx="8" fill="${a}"/><rect x="-30" y="-22" width="92" height="44" rx="12" fill="${i}" stroke="${a}" stroke-width="4"/><path d="M62 -14 L104 -8 V8 L62 14 Z" fill="${a}"/><path d="M-10 -22 V22 M10 -22 V22" stroke="${a}" stroke-width="4"/></g>
  ${bev(150,214,52,'CALL YOUR',i,a,'textLength="260" lengthAdjust="spacingAndGlyphs"')}${bev(150,272,58,'SHOT',i,a)}`,
 est:(i,a)=>{const k='a'+(uid++);return `<defs>${arc(k,102,166)}</defs><path d="M150 20 L264 66 V168 Q264 252 150 286 Q36 252 36 168 V66 Z" fill="${i}"/><path d="M150 38 L248 78 V168 Q248 238 150 268 Q52 238 52 168 V78 Z" fill="none" stroke="${a}" stroke-width="4"/>${duck(150,118,.62,a,i,-8)}<text ${OSW} font-size="17" letter-spacing="3" fill="${a}"><textPath href="#${k}" startOffset="50%" text-anchor="middle">RILEY GREEN'S DUCK BLIND</textPath></text>${T(150,198,30,'EST. 2024',`${BLK} fill="${a}"`)}${T(150,232,20,'1913 DIVISION ST',`${OSW} letter-spacing="3" fill="${a}"`)}`},
 carl:(i,a)=>`<path d="M60 128 C60 70 102 54 150 54 C198 54 240 70 240 128 Z" fill="${a}"/><path d="M28 132 Q150 172 272 132 Q262 152 150 158 Q38 152 28 132 Z" fill="${a}"/><path d="M76 118 Q150 136 224 118" stroke="${i}" stroke-width="6" fill="none"/>${T(150,214,40,'Carl the',`${SCR} fill="${a}"`)}${bev(150,272,46,'COWBOY CORGI',i,a,'textLength="270" lengthAdjust="spacingAndGlyphs"')}`
};
/* collection: only the blanks we have real photos for (tee, hoodie, bomber, dad hat, beanie, bucket hat) */
const GREEN='#569c44',DARK='#1e2a16',CREAM='#f3e7a6';
const auto=l=>l.map(([n,h,alt])=>{const L=lumA(h);let i,a;
 if(L<.16){i=alt?CREAM:GREEN;a=alt?GREEN:CREAM}          /* black, charcoal, denim */
 else if(L<.36){i=CREAM;a=alt?'#c0323e':GREEN}             /* forest, red, maroon, army, indigo */
 else {i=DARK;a=GREEN}                                     /* white, bone, khaki, grey, chambray */
 return [n,h,i,a]});
const P=[
 {c:'Duck Blind Classics',n:'Duck Blind logo tee',t:'tee',p:34,d:'The bar\'s own sign across the back, mallard on the chest. Style 1717.',f:['duckMark','c'],b:['logo','m'],cw:auto([['Black','#1a1718',0],['Black, cream mallard','#1a1718',1],['White','#f4f4f2',0]])},
 {c:'Duck Blind Classics',n:'Duck Blind logo hoodie',t:'hoodie',p:68,d:'Big Duck Blind sign on the back, DB badge on the chest. Style SS4500.',f:['mark','c'],b:['logo','m'],cw:auto([['Black','#1a1718',0],['Forest green','#24402f',0],['Charcoal heather','#4b4b4f',0]])},
 {c:'Duck Blind Classics',n:'DB badge dad hat',t:'hat',p:32,d:'Embroidered DB badge on the front. Bio-washed dad hat.',fin:'emb',f:['mark','m'],b:null,cw:auto([['Black','#1a1718',0],['Forest','#24402f',0],['Khaki','#b8a47e',0]])},
 {c:'Duck Blind Classics',n:'Duck Blind bomber',t:'jacket',p:115,d:'Mallard on the chest, Hunt Club badge on the back. Style EXP52BMR.',f:['duckMark','c'],b:['huntClub','m'],cw:auto([['Black','#1a1718',0],['Army','#5b5a3c',0],['Black, cream','#1a1718',1]])},
 {c:'Hunt Club',n:'Hunt Club tee',t:'tee',p:34,d:'Cattails and a mallard in a Hunt Club badge on the back. Style 1717.',f:['duckMark','c'],b:['huntClub','m'],cw:auto([['Black','#1a1718',0],['White','#f4f4f2',0],['Black, cream','#1a1718',1]])},
 {c:'Hunt Club',n:'Flying mallard hoodie',t:'hoodie',p:68,d:'A drake in flight over the Duck Blind sign lettering. Style SS4500.',f:['mark','c'],b:['mallard','m'],cw:auto([['Forest green','#24402f',0],['Black','#1a1718',0],['Sandstone','#d6c4a3',0]])},
 {c:'Hunt Club',n:'Feet Down tee',t:'tee',p:34,d:'A mallard coming in to land, plus the house motto. Style 1717.',f:['duckMark','c'],b:['feetDown','m'],cw:auto([['Black','#1a1718',0],['White','#f4f4f2',0],['Black, cream','#1a1718',1]])},
 {c:'Hunt Club',n:'Mallard bucket hat',t:'bucket',p:34,d:'Embroidered flying mallard on the front. Style BA676.',fin:'emb',f:['duckMark','m'],b:null,cw:auto([['Black denim','#2c2d31',0],['Indigo denim','#2f3e5c',0],['Blue chambray','#7d93b0',0]])},
 {c:'Hunt Club',n:'Hunt Club patch beanie',t:'beanie',p:30,d:'Sewn Hunt Club patch on a chunky knit. Style SP90.',fin:'patch',f:['huntClub','m'],b:null,cw:auto([['Black','#1a1718',0],['Heather charcoal','#4b4b4f',0],['Navy','#1b2440',0]])},
 {c:'Game Day',n:'Saturdays in the Blind tee',t:'tee',p:34,d:'Game-day football over big block lettering. Style 1717.',f:['duckMark','c'],b:['gameDay','m'],cw:auto([['Black','#1a1718',0],['White','#f4f4f2',0],['Black, green','#1a1718',0]])},
 {c:'Game Day',n:'Game Day HQ hoodie',t:'hoodie',p:68,d:'Big screens, cold beer, loud crowds. Style SS4500.',f:['mark','c'],b:['bigScreen','m'],cw:auto([['Black','#1a1718',0],['Red','#9b2a33',0],['Grey heather','#9a9a9a',0]])},
 {c:'Riley\'s BBQ Shack',n:'BBQ Shack tee',t:'tee',p:34,d:'Smokehouse badge for the kitchen that feeds both bars. Style 1717.',f:['duckMark','c'],b:['bbq','m'],cw:auto([['Black','#1a1718',0],['White','#f4f4f2',0],['Black, cream','#1a1718',1]])},
 {c:'Riley\'s BBQ Shack',n:'Ribs and pulled pork tee',t:'tee',p:34,d:'The menu, stacked big on the back. Style 1717.',f:['duckMark','c'],b:['ribs','m'],cw:auto([['Black','#1a1718',0],['White','#f4f4f2',0],['Black, green','#1a1718',0]])},
 {c:'Riley\'s BBQ Shack',n:'BBQ Shack dad hat',t:'hat',p:32,d:'Embroidered shack badge. Bio-washed dad hat.',fin:'emb',f:['bbq','m'],b:null,cw:auto([['Black','#1a1718',0],['Stone','#cbbd9f',0],['Maroon','#5e1a24',0]])},
 {c:'Division St.',n:'Greetings from Division St. tee',t:'tee',p:34,d:'Postcard lettering for the Midtown strip. Style 1717.',f:['duckMark','c'],b:['division','m'],cw:auto([['White','#f4f4f2',0],['Black','#1a1718',0],['Black, cream','#1a1718',1]])},
 {c:'Division St.',n:'Still a Winner tee',t:'tee',p:34,d:'For the Winners bar top and stage the Duck Blind kept. Style 1717.',f:['duckMark','c'],b:['winner','m'],cw:auto([['Black','#1a1718',0],['White','#f4f4f2',0],['Black, green','#1a1718',0]])},
 {c:'Blind Crew',n:'Blind Crew tee',t:'tee',p:32,d:'The staff tee fans can buy. Name tag up front. Style 1717.',f:['tag','c'],b:['crew','m'],cw:auto([['Black','#1a1718',0],['White','#f4f4f2',0],['Black, cream','#1a1718',1]])},
 {c:'Holiday',n:'Merry Mallard hoodie',t:'hoodie',p:70,d:'A mallard in a holiday wreath. Style SS4500.',f:['mark','c'],b:['merry','m'],cw:auto([['Red','#9b2a33',0],['Forest green','#24402f',0],['Bone','#e8e0cf',0]])},
 {c:'Pending approval',n:'Carl the Cowboy Corgi tee',t:'tee',p:34,d:'For the bar\'s famous corgi. Name and hat only. Needs the owner\'s OK first. Style 1717.',hold:1,f:['duckMark','c'],b:['carl','m'],cw:auto([['Black','#1a1718',0],['White','#f4f4f2',0],['Black, green','#1a1718',0]])}
];
