const T=(x,y,s,txt,o='')=>`<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle" ${o}>${txt}</text>`;
const arc=(id,r,cy)=>`<path id="${id}" d="M ${150-r} ${cy} A ${r} ${r} 0 0 1 ${150+r} ${cy}" fill="none"/>`;
const arcB=(id,r,cy)=>`<path id="${id}" d="M ${150-r} ${cy} A ${r} ${r} 0 0 0 ${150+r} ${cy}" fill="none"/>`;
let uid=0;
const lumA=h=>{const n=parseInt(h.slice(1),16);return(.3*(n>>16)+.59*((n>>8)&255)+.11*(n&255))/255};
const con=h=>lumA(h)>.6?'#141414':'#ffffff';
/* Losers brand: their real logo (neon boot + chrome script on the wood oval) leads everything.
   New graphics by Center Stage HQ use their colors: black, neon yellow, red, blue. */
const YL='#f5e400',RD='#e31e24',BL='#2f6fe0',WH='#ffffff',BK='#141414',CH='#d4d7de';
const LOGO_AR=288/554;
const ART={
 logo:()=>`<image href="${BRAND.logo}" x="6" y="${150-144*LOGO_AR}" width="288" height="${288*LOGO_AR}" preserveAspectRatio="xMidYMid meet"/>`,
 logoPlate:()=>`<rect x="8" y="58" width="284" height="184" rx="26" fill="#0d0d10"/><rect x="18" y="68" width="264" height="164" rx="18" fill="none" stroke="${YL}" stroke-width="3"/><image href="${BRAND.logo}" x="32" y="${150-118*LOGO_AR}" width="236" height="${236*LOGO_AR}"/>`
};
/* garment colors are real catalog hexes; ink picks a readable pair per garment */
const auto=l=>l.map(([n,h,alt])=>{const L=lumA(h);let i,a;
 if(L<.16){i=alt?WH:YL;a=alt?RD:BK}            /* black, charcoal, denim */
 else if(L<.36){i=WH;a=alt?BL:BK}              /* red, navy, forest, army */
 else {i=BK;a=alt?BL:RD}                       /* white, grey, bone */
 return [n,h,i,a]});
const P=[
 {c:'Losers Classics',n:'Losers logo tee',t:'tee',p:34,d:'Their real logo big across the back and on the chest. Style 1717.',f:['logo','c'],b:['logo','m'],cw:auto([['Black','#1a1718',0],['White','#f4f4f2',0],['Black, red','#1a1718',1]])},
 {c:'Losers Classics',n:'Losers logo hoodie',t:'hoodie',p:68,d:'The Losers sign huge on the back, logo on the chest. Style SS4500.',f:['logo','c'],b:['logo','m'],cw:auto([['Black','#1a1718',0],['Red','#9b2a33',0],['Charcoal heather','#4b4b4f',0]])},
 {c:'Losers Classics',n:'Losers logo dad hat',t:'hat',p:32,d:'Their logo embroidered dead center on the front. Style VC300A.',fin:'emb',f:['logo','m'],b:null,cw:auto([['Black','#1a1718',0],['Red','#9b2a33',0],['Royal','#1d3c8f',0]])},
 {c:'Losers Classics',n:'Losers logo beanie',t:'beanie',p:32,d:'Their logo on a sewn black patch, centered on the cuff. Style SP90.',fin:'patch',f:['logo','m'],b:null,cw:auto([['Black','#1a1718',0],['Charcoal heather','#4b4b4f',0],['Navy','#1b2440',0]])},
 {c:'Losers Classics',n:'Losers logo bucket hat',t:'bucket',p:34,d:'Their logo embroidered on the front of a chambray bucket. Style BA676.',fin:'emb',f:['logo','m'],b:null,cw:auto([['Blue chambray','#7d93b0',0],['Indigo denim','#2f3e5c',0],['Black denim','#2c2d31',0]])},
 {c:'Losers Classics',n:'Losers bomber',t:'jacket',p:120,d:'Logo on the chest, the Losers neon sign across the back. Style EXP52BMR.',f:['logo','c'],b:['neon','m'],cw:auto([['Black','#1a1718',0],['Army','#5b5a3c',0],['Black, red','#1a1718',1]])},
 {c:'Most Wanted',n:'Neon sign tee',t:'tee',p:34,d:'The Losers neon sign glowing on the back. Their logo on the chest. Style 1717.',f:['logo','c'],b:['neon','m'],cw:auto([['Black','#1a1718',0],['White','#f4f4f2',0],['Black, red','#1a1718',1]])},
 {c:'Most Wanted',n:'Wanted poster tee',t:'tee',p:34,d:'Old west wanted poster on the back: reward, cold beer. Style 1717.',f:['logo','c'],b:['wanted','m'],cw:auto([['Black','#1a1718',0],['White','#f4f4f2',0],['Black, red','#1a1718',1]])},
 {c:'Most Wanted',n:'Wanted poster hoodie',t:'hoodie',p:70,d:'The wanted poster on a heavy hoodie. Style SS4500.',f:['logo','c'],b:['wanted','m'],cw:auto([['Black','#1a1718',0],['Red','#9b2a33',0],['Bone','#e8e0cf',0]])},
 {c:'Most Wanted',n:'Sheriff star tee',t:'tee',p:34,d:'Six-point sheriff star with the Losers name in the middle. Style 1717.',f:['logo','c'],b:['sheriff','m'],cw:auto([['Black','#1a1718',0],['White','#f4f4f2',1],['Black, red','#1a1718',1]])},
 {c:"This Life Ain't For Everybody",n:'This Life tee',t:'tee',p:34,d:'The Losers motto, stacked big on the back. Style 1717.',f:['logo','c'],b:['lifeAint','m'],cw:auto([['Black','#1a1718',0],['White','#f4f4f2',0],['Black, red','#1a1718',1]])},
 {c:"This Life Ain't For Everybody",n:'This Life hoodie',t:'hoodie',p:68,d:'The motto on the back of a heavy hoodie. Style SS4500.',f:['logo','c'],b:['lifeAint','m'],cw:auto([['Charcoal heather','#4b4b4f',0],['Black','#1a1718',1],['Grey heather','#9a9a9a',0]])},
 {c:"Who's Who",n:"Who's who tee",t:'tee',p:34,d:'You never know who you might run into. Style 1717.',f:['logo','c'],b:['whosWho','m'],cw:auto([['Black','#1a1718',0],['White','#f4f4f2',1],['Black, red','#1a1718',1]])},
 {c:"Who's Who",n:'Dive bar tee',t:'tee',p:34,d:'Five stars for an American tradition. Every town has one; this is Nashville’s. Style 1717.',f:['logo','c'],b:['diveBar','m'],cw:auto([['White','#f4f4f2',0],['Black','#1a1718',0],['White, blue','#f4f4f2',1]])},
 {c:'Game Day',n:'Game day tee',t:'tee',p:34,d:'Football and neon boot back print for Saturday crowds. Style 1717.',f:['logo','c'],b:['gameDay','m'],cw:auto([['Black','#1a1718',0],['White','#f4f4f2',0],['White, blue','#f4f4f2',1]])},
 {c:'Game Day',n:'Game day hoodie',t:'hoodie',p:68,d:'The game day print on the back. Style SS4500.',f:['logo','c'],b:['gameDay','m'],cw:auto([['Forest green','#24402f',0],['Black','#1a1718',0],['Red','#9b2a33',0]])},
 {c:'Losers Kitchen',n:'When Pigs Fly tee',t:'tee',p:34,d:'Named for the house sausage rolls. Flying pig back print. Style 1717.',f:['logo','c'],b:['pigsFly','m'],cw:auto([['White','#f4f4f2',0],['Black','#1a1718',0],['White, blue','#f4f4f2',1]])},
 {c:'Open Till 3',n:'Last call tee',t:'tee',p:34,d:'A clock stuck at 3 AM, because that is last call. Style 1717.',f:['logo','c'],b:['lastCall','m'],cw:auto([['Black','#1a1718',0],['White','#f4f4f2',0],['Black, red','#1a1718',1]])},
 {c:'Division Street',n:'Street sign tee',t:'tee',p:34,d:'Street signs like the ones hanging from the Losers ceiling. Style 1717.',f:['logo','c'],b:['streetSign','m'],cw:auto([['White','#f4f4f2',0],['Black','#1a1718',0],['White, blue','#f4f4f2',1]])},
 {c:'Division Street',n:'Division St bomber',t:'jacket',p:120,d:'Logo on the chest, Division St and Losers Ln signs on the back. Style EXP52BMR.',f:['logo','c'],b:['streetSign','m'],cw:auto([['Black','#1a1718',0],['Army','#5b5a3c',0],['Black, red','#1a1718',1]])},
 {c:'Losers Crew',n:'Crew tee',t:'tee',p:32,d:"The staff tee fans can buy. Logo on the chest, Hello I'm a Loser on the back. Style 1717.",f:['logo','c'],b:['nametag','m'],cw:auto([['Black','#1a1718',0],['White','#f4f4f2',0],['Black, red','#1a1718',1]])},
 {c:'Holiday',n:'Naughty list hoodie',t:'hoodie',p:70,d:'Most Wanted, on the naughty list. Holiday back print. Style SS4500.',f:['logo','c'],b:['naughty','m'],cw:auto([['Red','#9b2a33',0],['Forest green','#24402f',0],['Bone','#e8e0cf',0]])}
];
