/* HEYDUDE: their official badge logo only (logo-heydude-badge.svg from heydude.com), drawn as-is.
   No redrawn or invented HEYDUDE marks. The badge keeps its own blue and white on every garment. */
const ART={
 hdBadge:(i,a)=>`<image href="${IMG['hd-badge']}" x="10" y="60.4" width="280" height="179.2"/>`
};
const P=[
 {c:'Hats',n:'HEYDUDE badge dad hat',t:'hat',p:32,d:'Embroidered HEYDUDE badge on the front. Style VC300A.',fin:'emb',f:['hdBadge','m'],b:null,cw:[['Stone','#cbbd9f','#121212','#4f87c6'],['Navy','#1b2440','#f2efe8','#4f87c6'],['White','#f4f4f2','#121212','#4f87c6']]},
 {c:'Tees',n:'HEYDUDE chest badge tee',t:'tee',p:34,d:'HEYDUDE badge on the left chest. Style 1717.',f:['hdBadge','c'],b:null,cw:[['White','#f4f4f2','#121212','#4f87c6'],['Black','#1a1718','#f2efe8','#4f87c6']]},
 {c:'Tees',n:'HEYDUDE big badge tee',t:'tee',p:34,d:'Small badge on the chest, big badge across the back. Style 1717.',f:['hdBadge','c'],b:['hdBadge','m'],cw:[['Black','#1a1718','#f2efe8','#4f87c6'],['White','#f4f4f2','#121212','#4f87c6']]},
 {c:'Hoodies',n:'HEYDUDE badge hoodie',t:'hoodie',p:68,d:'Badge on the chest, big badge on the back. Style SS4500.',f:['hdBadge','c'],b:['hdBadge','m'],cw:[['Grey heather','#9a9a9a','#121212','#4f87c6'],['Navy','#1b2440','#f2efe8','#4f87c6'],['Black','#1a1718','#f2efe8','#4f87c6']]},
 {c:'Hoodies',n:'HEYDUDE front badge hoodie',t:'hoodie',p:68,d:'Big HEYDUDE badge across the front. Style SS4500.',f:['hdBadge','m'],b:null,cw:[['Sandstone','#d6c4a3','#121212','#4f87c6'],['Bone','#e8e0cf','#121212','#4f87c6'],['Charcoal heather','#4b4b4f','#f2efe8','#4f87c6']]}
];
