const T=(x,y,s,txt,o='')=>`<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle" ${o}>${txt}</text>`;
const arc=(id,r,cy)=>`<path id="${id}" d="M ${150-r} ${cy} A ${r} ${r} 0 0 1 ${150+r} ${cy}" fill="none"/>`;
const arcB=(id,r,cy)=>`<path id="${id}" d="M ${150-r} ${cy} A ${r} ${r} 0 0 0 ${150+r} ${cy}" fill="none"/>`;
let uid=0;
const SLAB="font-family=\"'Alfa Slab One',Rye,serif\"";
const OSW='font-family="Oswald" font-weight="700"';
/* simple original pictograms */
const antlers=(cx,cy,s,c,w=9)=>`<g transform="translate(${cx} ${cy}) scale(${s})" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"><path d="M-8 40 C-30 10 -40 -20 -36 -56 M-30 -8 L-58 -26 M-34 -32 L-62 -54 M-37 -50 L-24 -74"/><path d="M8 40 C30 10 40 -20 36 -56 M30 -8 L58 -26 M34 -32 L62 -54 M37 -50 L24 -74"/></g>`;
const fish=(cx,cy,s,c,eye)=>`<g transform="translate(${cx} ${cy}) scale(${s})"><path d="M-80 0 C-50 -40 30 -42 62 -8 L96 -34 L88 0 L96 34 L62 8 C30 42 -50 40 -80 0 Z" fill="${c}"/><path d="M-20 -30 L0 -46 L20 -30" fill="${c}"/><circle cx="-52" cy="-6" r="6" fill="${eye}"/></g>`;
const duck=(cx,cy,s,c)=>`<g transform="translate(${cx} ${cy}) scale(${s})" fill="${c}"><path d="M-78 10 C-70 -18 -30 -26 10 -16 C26 -40 58 -46 74 -26 L96 -22 L76 -10 C70 6 58 14 44 18 C20 34 -50 36 -78 10 Z"/></g>`;
const flag=(cx,cy,s,c,a)=>`<g transform="translate(${cx} ${cy}) scale(${s})"><path d="M0 70 V-70" stroke="${c}" stroke-width="7" stroke-linecap="round"/><path d="M3 -70 L60 -52 L3 -34 Z" fill="${a}"/><ellipse cx="0" cy="72" rx="34" ry="8" fill="none" stroke="${c}" stroke-width="5"/></g>`;
const hook=(cx,cy,s,c)=>`<g transform="translate(${cx} ${cy}) scale(${s})" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round"><circle cx="0" cy="-58" r="9"/><path d="M0 -49 V30 A26 26 0 0 1 -52 30 V14 L-40 26"/></g>`;
const sun=(cx,cy,r,c)=>{let s='';for(let n=0;n<13;n++){const a=Math.PI+n*Math.PI/12;s+=`<path d="M${cx+Math.cos(a)*(r+8)} ${cy+Math.sin(a)*(r+8)} L${cx+Math.cos(a)*(r+30)} ${cy+Math.sin(a)*(r+30)}" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`}return s+`<path d="M${cx-r} ${cy} A${r} ${r} 0 0 1 ${cx+r} ${cy} Z" fill="${c}"/>`};
const hills=(c)=>`<path d="M20 214 L96 132 L136 172 L184 108 L280 214 Z" fill="${c}"/>`;
const pine=(x,y,h,c)=>{const w=h*.42;return `<path d="M${x} ${y-h} L${x+w*.55} ${y-h*.55} L${x+w*.28} ${y-h*.55} L${x+w*.8} ${y-h*.18} L${x+w*.45} ${y-h*.18} L${x+w} ${y} H${x-w} L${x-w*.45} ${y-h*.18} L${x-w*.8} ${y-h*.18} L${x-w*.28} ${y-h*.55} L${x-w*.55} ${y-h*.55} Z" fill="${c}"/><rect x="${x-h*.035}" y="${y}" width="${h*.07}" height="${h*.1}" fill="${c}"/>`};
const ridge=(c,y=200)=>`<path d="M40 ${y} L92 ${y-52} L118 ${y-30} L160 ${y-78} L206 ${y-34} L226 ${y-48} L262 ${y} Z" fill="${c}"/>`;
const rope=(r,c)=>`<circle cx="150" cy="150" r="${r}" fill="none" stroke="${c}" stroke-width="7" stroke-dasharray="3 5"/>`;
const ART={
 nfLogo:(i,a)=>{const n=parseInt(i.slice(1),16),l=(.3*(n>>16)+.59*((n>>8)&255)+.11*(n&255))/255;return `<image href="${IMG[l>.5?'nf-white':'nf-black']}" x="12" y="58" width="276" height="170"/>`}
};
const CWD=[['Black','#1a1718','#f2efe8','#fa633b'],['Bone','#e8e0cf','#121212','#fa633b'],['Army','#5b5a3c','#f2efe8','#fa633b']];
const P=[
 {c:'Hats',n:'NF logo dad hat',t:'hat',p:40,d:'Embroidered NF logo on the front. Style VC300A.',fin:'emb',f:['nfLogo','m'],b:null,cw:[['Black','#1a1718','#f2efe8','#fa633b'],['Stone','#cbbd9f','#121212','#fa633b'],['Olive','#59603f','#f2efe8','#fa633b']]},
 {c:'Tees',n:'NF chest logo tee',t:'tee',p:36,d:'NF logo on the left chest. Style 1717.',f:['nfLogo','c'],b:null,cw:[['Black','#1a1718','#f2efe8','#fa633b'],['White','#f4f4f2','#121212','#fa633b'],['Bone','#e8e0cf','#121212','#fa633b']]},
 {c:'Tees',n:'NF big logo tee',t:'tee',p:36,d:'Small NF on the chest, big NF across the back. Style 1717.',f:['nfLogo','c'],b:['nfLogo','m'],cw:[['Black','#1a1718','#f2efe8','#fa633b'],['White','#f4f4f2','#121212','#fa633b'],['Army','#5b5a3c','#f2efe8','#fa633b']]},
 {c:'Tees',n:'NF logo long sleeve',t:'crew',p:40,d:'NF on the chest and across the back.',f:['nfLogo','c'],b:['nfLogo','m'],cw:[['Black','#1a1718','#f2efe8','#fa633b'],['White','#f4f4f2','#121212','#fa633b'],['Bone','#e8e0cf','#121212','#fa633b']]},
 {c:'Layers',n:'NF logo hoodie',t:'hoodie',p:70,d:'NF on the chest, big NF on the back. Style SS4500.',f:['nfLogo','c'],b:['nfLogo','m'],cw:[['Black','#1a1718','#f2efe8','#fa633b'],['Army','#5b5a3c','#f2efe8','#fa633b'],['Bone','#e8e0cf','#121212','#fa633b']]},
 {c:'Layers',n:'NF front logo hoodie',t:'hoodie',p:70,d:'Big NF across the front. Style SS4500.',f:['nfLogo','m'],b:null,cw:[['Heather grey','#9a9a9a','#121212','#fa633b'],['Black','#1a1718','#f2efe8','#fa633b'],['Forest','#24402f','#f2efe8','#fa633b']]},
 {c:'Layers',n:'NF bomber',t:'jacket',p:115,d:'NF on the chest and back. Style EXP52BMR.',f:['nfLogo','c'],b:['nfLogo','m'],cw:[['Black','#1a1718','#f2efe8','#fa633b'],['Army','#5b5a3c','#f2efe8','#fa633b'],['Black, white','#1a1718','#f2efe8','#fa633b']]}
];
