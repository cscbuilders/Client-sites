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
 logoPlate:()=>`<rect x="8" y="8" width="284" height="284" rx="26" fill="#0d110b"/><rect x="18" y="18" width="264" height="264" rx="20" fill="none" stroke="#569c44" stroke-width="3"/><image href="${BRAND.logo}" x="20" y="20" width="260" height="260"/>`
};
/* collection: only the blanks we have real photos for (tee, hoodie, bomber, dad hat, beanie, bucket hat) */
const GREEN='#569c44',DARK='#1e2a16',CREAM='#f3e7a6';
const auto=l=>l.map(([n,h,alt])=>{const L=lumA(h);let i,a;
 if(L<.16){i=alt?CREAM:GREEN;a=alt?GREEN:CREAM}          /* black, charcoal, denim */
 else if(L<.36){i=CREAM;a=alt?'#c0323e':GREEN}             /* forest, red, maroon, army, indigo */
 else {i=DARK;a=GREEN}                                     /* white, bone, khaki, grey, chambray */
 return [n,h,i,a]});
const P=[
 {c:'Duck Blind Classics',n:'Duck Blind logo tee',t:'tee',p:34,d:'The bar\'s own sign huge across the back, their logo on the chest. Style 1717.',f:['logo','c'],b:['logo','m'],cw:auto([['Black','#1a1718',1],['Black, green','#1a1718',0],['White','#f4f4f2',0]])},
 {c:'Duck Blind Classics',n:'Duck Blind logo hoodie',t:'hoodie',p:68,d:'Big Duck Blind sign on the back, their logo on the chest. Style SS4500.',f:['logo','c'],b:['logo','m'],cw:auto([['Black','#1a1718',1],['Forest green','#24402f',0],['Charcoal heather','#4b4b4f',0]])},
 {c:'Heritage',n:'Decoy label tee',t:'tee',p:36,d:'The vintage decoy label big on the back, their logo on the chest. Style 1717.',f:['logo','c'],b:['heritageOval','m'],cw:auto([['Black','#1a1718',1],['White','#f4f4f2',0],['Black, green','#1a1718',0]])},
 {c:'Heritage',n:'Decoy label hoodie',t:'hoodie',p:72,d:'The decoy label on a heavy hoodie. Style SS4500.',f:['logo','c'],b:['heritageOval','m'],cw:auto([['Black','#1a1718',1],['Forest green','#24402f',0],['Sandstone','#d6c4a3',0]])},
 {c:'Heritage',n:'Engraved stamp tee',t:'tee',p:36,d:'The engraved mallard stamp across the back. Style 1717.',f:['logo','c'],b:['outfitter','m'],cw:auto([['Black','#1a1718',1],['White','#f4f4f2',0],['Black, green','#1a1718',0]])},
 {c:'Heritage',n:'Engraved stamp dad hat',t:'hat',p:34,d:'The mallard stamp embroidered on the front. Bio-washed dad hat.',fin:'emb',f:['outfitter','m'],b:null,cw:auto([['Black','#1a1718',1],['Khaki','#b8a47e',0],['Forest','#24402f',0]])},
 {c:'Heritage',n:'Engraved stamp beanie',t:'beanie',p:32,d:'The mallard stamp on a sewn patch. Style SP90.',fin:'patch',f:['outfitter','m'],b:null,cw:auto([['Black','#1a1718',1],['Heather charcoal','#4b4b4f',0],['Navy','#1b2440',0]])},
 {c:'Heritage',n:'Hunt club crest hoodie',t:'hoodie',p:74,d:'Shield, sunburst, crossed calls and the Hunt Club banner. Style SS4500.',f:['logo','c'],b:['crest','m'],cw:auto([['Black','#1a1718',1],['Charcoal heather','#4b4b4f',0],['Bone','#e8e0cf',0]])},
 {c:'Heritage',n:'Hunt club crest bomber',t:'jacket',p:120,d:'Their logo on the chest, the Hunt Club crest on the back. Style EXP52BMR.',f:['logo','c'],b:['crest','m'],cw:auto([['Black','#1a1718',1],['Army','#5b5a3c',0],['Black, green','#1a1718',0]])},
 {c:'Party Line',n:'Get Ducked Up tee',t:'tee',p:36,d:'Drake shotgunning a cold one in a green blast. The one every college kid grabs first. Style 1717.',f:['logo','c'],b:['duckedUp','m'],cw:auto([['Black','#1a1718',1],['White','#f4f4f2',0],['Black, green','#1a1718',0]])},
 {c:'Party Line',n:'Get Ducked Up hoodie',t:'hoodie',p:72,d:'The same blast, oversized on a heavy hoodie. Style SS4500.',f:['logo','c'],b:['duckedUp','m'],cw:auto([['Black','#1a1718',1],['Forest green','#24402f',0],['Sandstone','#d6c4a3',0]])},
 {c:'Party Line',n:'Tailgate King tee',t:'tee',p:36,d:'Crowned Drake holding court on the tailgate. Style 1717.',f:['logo','c'],b:['tailgate','m'],cw:auto([['Black','#1a1718',1],['White','#f4f4f2',0],['Black, green','#1a1718',0]])},
 {c:'Party Line',n:'Duck Blind logo dad hat',t:'hat',p:34,d:'The Duck Blind logo embroidered on the front. Bio-washed dad hat.',fin:'emb',f:['logo','m'],b:null,cw:auto([['Black','#1a1718',1],['Khaki','#b8a47e',0],['Forest','#24402f',0]])},
 {c:'Camo Edition',n:'Camo block hoodie',t:'hoodie',p:74,d:'Real camo inside giant Duck Blind letters, blaze orange edge. Hunt hard, party harder. Style SS4500.',f:['logo','c'],b:['camoBlock','m'],cw:auto([['Black','#1a1718',1],['Army','#5b5a3c',0],['Sandstone','#d6c4a3',0]])},
 {c:'Camo Edition',n:'Camo block tee',t:'tee',p:36,d:'The camo letters on a heavy tee. Style 1717.',f:['logo','c'],b:['camoBlock','m'],cw:auto([['Black','#1a1718',1],['White','#f4f4f2',0],['Black, green','#1a1718',0]])},
 {c:'Camo Edition',n:'Duck Blind patch beanie',t:'beanie',p:32,d:'Duck Blind logo patch on a chunky knit. Style SP90.',fin:'patch',f:['logo','m'],b:null,cw:auto([['Black','#1a1718',1],['Heather charcoal','#4b4b4f',0],['Navy','#1b2440',0]])},
 {c:'West End Edition',n:'West End Edition hoodie',t:'hoodie',p:74,d:'Black and gold varsity for the West End crowd two blocks over. Style SS4500.',f:['logo','c'],b:['westEnd','m'],cw:auto([['Black','#1a1718',1],['Charcoal heather','#4b4b4f',0],['Bone','#e8e0cf',0]])},
 {c:'West End Edition',n:'West End Edition tee',t:'tee',p:36,d:'The black and gold shield on a heavy tee. Style 1717.',f:['logo','c'],b:['westEnd','m'],cw:auto([['Black','#1a1718',1],['White','#f4f4f2',0],['Black, green','#1a1718',0]])},
 {c:'Rivalry',n:'House Divided tee',t:'tee',p:36,d:'Crimson on one side, orange on the other, two Drakes squaring up for Saturday. Style 1717.',f:['logo','c'],b:['houseDivided','m'],cw:auto([['Black','#1a1718',1],['White','#f4f4f2',0],['Black, green','#1a1718',0]])},
 {c:'Rivalry',n:'House Divided hoodie',t:'hoodie',p:72,d:'The rivalry split, oversized. Style SS4500.',f:['logo','c'],b:['houseDivided','m'],cw:auto([['Black','#1a1718',1],['Grey heather','#9a9a9a',0],['Bone','#e8e0cf',0]])},
 {c:'Riley\'s Version',n:'Red Clay Edition tee',t:'tee',p:38,d:'Riley\'s version: his QB1 years in Jacksonville, Ala. Big 07, Drake in a helmet. Needs Riley\'s team to sign off. Style 1717.',hold:1,f:['logo','c'],b:['redClay','m'],cw:auto([['Black','#1a1718',1],['White','#f4f4f2',0],['Black, green','#1a1718',0]])},
 {c:'Riley\'s Version',n:'Red Clay Edition hoodie',t:'hoodie',p:76,d:'Riley\'s version on a red heavy hoodie. Needs Riley\'s team to sign off. Style SS4500.',hold:1,f:['logo','c'],b:['redClay','m'],cw:auto([['Red','#9b2a33',0],['Black','#1a1718',1],['White','#f4f4f2',0]])},
 {c:'Riley\'s Version',n:'QB1 bomber',t:'jacket',p:118,d:'their logo on the chest, Red Clay Edition on the back. Needs Riley\'s team to sign off. Style EXP52BMR.',hold:1,f:['logo','c'],b:['redClay','m'],cw:auto([['Black','#1a1718',1],['Army','#5b5a3c',0],['Black, green','#1a1718',0]])}
];
