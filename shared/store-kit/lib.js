/* CSHQ store kit: type engine. Every line is measured, so nothing is stretched and nothing can collide. */
const TM=__TM__;window.__need={};
const lumA=h=>{const n=parseInt(h.slice(1),16);return(.3*(n>>16)+.59*((n>>8)&255)+.11*(n&255))/255};
const con=h=>lumA(h)>.5?'#16130f':'#ffffff';
let uid=0;
const tm=(f,t)=>{const k=f+'|'+t;if(!TM[k]){window.__need[k]=1;return[t.length*55,72,4]}return TM[k]};
const esc=t=>t.replace(/&/g,'&amp;');
/* a block is {h,w,d:(y)=>svg}; y is its top */
const L=(t,f,w,fill,o={})=>{const m=tm(f,t),s=Math.min(o.max||400,w/m[0]*100),h=(m[1]+m[2])*s/100;const sh=(m[3]||0)*s/100;return{h,w:m[0]*s/100,d:y=>`<text${Math.abs(sh)>1||(m[4]||0)*s/100>284?' data-a="skip"':''} x="${(150-sh).toFixed(2)}" y="${(y+m[1]*s/100).toFixed(1)}" font-size="${s.toFixed(2)}" text-anchor="middle" style="font:${f.replace('$',s.toFixed(2)+'px')}" fill="${fill}"${o.st?` stroke="${o.st}" stroke-width="${o.sw||3}" paint-order="stroke" stroke-linejoin="round"`:''}>${esc(t)}</text>`}};
const G=(h,w,fn)=>({h,w,d:y=>`<g transform="translate(150 ${(y+h/2).toFixed(1)})">${fn()}</g>`});
const BAR=(w,h,fill)=>({h,w,d:y=>`<rect x="${150-w/2}" y="${y}" width="${w}" height="${h}" rx="${h/2}" fill="${fill}"/>`});
const GAP=h=>({h:Math.max(0,h),w:0,gap:1,d:()=>''});
const PLATE=(b,fill,px=12,py=8,rx=6,st='',sw=0)=>({h:b.h+py*2,w:b.w+px*2,d:y=>`<rect x="${150-b.w/2-px}" y="${y}" width="${b.w+px*2}" height="${b.h+py*2}" rx="${rx}" fill="${fill}"${st?` stroke="${st}" stroke-width="${sw}"`:''}/>${b.d(y+py)}`});
const COL=(bs,g=9)=>{let h=0,w=0;bs.forEach((b,i)=>{h+=b.h+(i?(b.gap||bs[i-1].gap?0:g):0);w=Math.max(w,b.w)});return{h,w,d:y=>{let s='',c=y;bs.forEach((b,i)=>{if(i)c+=(b.gap||bs[i-1].gap?0:g);s+=b.d(c);c+=b.h});return s}}};
/* fit a block to the print box, dead center */
const ART_=(b,max=282)=>{const k=Math.min(max/b.h,max/b.w);return `<g transform="translate(${(150-150*k).toFixed(2)} ${(150-b.h*k/2).toFixed(2)}) scale(${k.toFixed(4)})">${b.d(0)}</g>`};
const ST=(bs,g)=>ART_(COL(bs,g));
const FRAME=(b,shape)=>({h:shape.h,w:shape.w,d:y=>`<g transform="translate(150 ${y+shape.h/2})">${shape.s}</g>${b.d(y+shape.h/2-b.h/2+(shape.dy||0))}`});
const RECT=(w,h,rx,fill,st,sw=0,inset=0)=>({w,h,s:`<rect x="${-w/2+sw/2}" y="${-h/2+sw/2}" width="${w-sw}" height="${h-sw}" rx="${rx}" fill="${fill}"${st?` stroke="${st}" stroke-width="${sw}"`:''}/>${inset?`<rect x="${-w/2+inset}" y="${-h/2+inset}" width="${w-2*inset}" height="${h-2*inset}" rx="${Math.max(0,rx-inset)}" fill="none" stroke="${st}" stroke-width="2.5"/>`:''}`});
const SHIELD=(w,h,fill,st,sw)=>({w,h,dy:-h*.05,s:`<path d="M${-w/2} ${-h/2} H${w/2} V${h*.08} Q${w/2} ${h*.36} 0 ${h/2} Q${-w/2} ${h*.36} ${-w/2} ${h*.08} Z" fill="${fill}"/><path transform="scale(.93)" d="M${-w/2} ${-h/2} H${w/2} V${h*.08} Q${w/2} ${h*.36} 0 ${h/2} Q${-w/2} ${h*.36} ${-w/2} ${h*.08} Z" fill="none" stroke="${st}" stroke-width="${sw}"/>`});
/* round badge with ring type measured to its arc */
const BADGE=(top,bot,f,i,a,inner,o={})=>{const id='r'+(uid++),r=o.r||104,c=o.solid===false?i:con(i),R=141;const fit=(t,rad)=>{const m=tm(f,t);return Math.min(o.max||30,Math.PI*rad*.86/(m[4]||m[0])*100)};
 const s1=fit(top,r+9),m1=tm(f,top),s2=bot?fit(bot,r+9):0,m2=bot?tm(f,bot):[0,0,0];const band=R-5-(r-12);const rr1=(r-12)+(band-m1[1]*s1/100)/2,rr2=(r-12)+(band+m2[1]*s2/100)/2;
 return `<circle cx="150" cy="150" r="${R}" fill="${o.solid===false?'none':i}"${o.solid===false?` stroke="${i}" stroke-width="6"`:''}/><circle cx="150" cy="150" r="${r-15}" fill="${o.core||'none'}" stroke="${o.ring||c}" stroke-width="3"/>
 <defs><path id="${id}" d="M ${150-rr1} 150 A ${rr1} ${rr1} 0 0 1 ${150+rr1} 150"/><path id="${id}b" d="M ${150-rr2} 150 A ${rr2} ${rr2} 0 0 0 ${150+rr2} 150"/></defs>
 <text style="font:${f.replace('$',s1.toFixed(2)+'px')}" fill="${c}"><textPath href="#${id}" startOffset="50%" text-anchor="middle">${esc(top)}</textPath></text>${bot?`<text style="font:${f.replace('$',s2.toFixed(2)+'px')}" fill="${c}"><textPath href="#${id}b" startOffset="50%" text-anchor="middle">${esc(bot)}</textPath></text>`:''}
 ${(()=>{const k=Math.min(1,(o.fit||130)/Math.hypot(inner.w,inner.h));return `<g transform="translate(${150-150*k} ${150-inner.h*k/2}) scale(${k})">${inner.d(0)}</g>`})()}`};
const IMG_=(k,x,y,w,h)=>`<image href="${BRAND[k].u}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"/>`;
/* real logo, sized to the print box */
const LOGO=(k,max=288,maxh=270)=>{const r=BRAND[k].r;let w=max,h=w*r;if(h>maxh){h=maxh;w=h/r}return IMG_(k,150-w/2,150-h/2,w,h)};
const LB=(k,w)=>{const h=w*BRAND[k].r;return{h,w,d:y=>IMG_(k,150-w/2,y,w,h)}};
/* ---- illustration kit: drawn around 0,0; i main, a second color, k outline ---- */
const pts=(n,r1,r2,off=-90)=>{let d='';for(let j=0;j<n*2;j++){const r=j%2?r2:r1,t=(off+j*180/n)*Math.PI/180;d+=(j?'L':'M')+(r*Math.cos(t)).toFixed(1)+' '+(r*Math.sin(t)).toFixed(1)}return d+'Z'};
const at=(x,y,s,g)=>`<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
const mir=(x,y,s,g)=>`<g transform="translate(${-x} ${y}) scale(${s})">${g}</g><g transform="translate(${x} ${y}) scale(${-s} ${s})">${g}</g>`;
const star=(r,f,st='',sw=0)=>`<path d="${pts(5,r,r*.42)}" fill="${f}"${st?` stroke="${st}" stroke-width="${sw}" stroke-linejoin="round"`:''}/>`;
const spark=(r,f)=>`<path d="M0 ${-r} Q${r*.12} ${-r*.12} ${r*.72} 0 Q${r*.12} ${r*.12} 0 ${r} Q${-r*.12} ${r*.12} ${-r*.72} 0 Q${-r*.12} ${-r*.12} 0 ${-r}Z" fill="${f}"/>`;
const rays=(n,r1,r2,f)=>{let s='';for(let j=0;j<n;j++){const t=j*2*Math.PI/n-Math.PI/2,d=Math.PI/n*.5;s+=`M${(r1*Math.cos(t-d)).toFixed(1)} ${(r1*Math.sin(t-d)).toFixed(1)}L${(r2*Math.cos(t-d)).toFixed(1)} ${(r2*Math.sin(t-d)).toFixed(1)}L${(r2*Math.cos(t+d)).toFixed(1)} ${(r2*Math.sin(t+d)).toFixed(1)}L${(r1*Math.cos(t+d)).toFixed(1)} ${(r1*Math.sin(t+d)).toFixed(1)}Z`}return `<path d="${s}" fill="${f}"/>`};
const ROW=(n,step,h,fn)=>G(h,(n-1)*step+h,()=>Array.from({length:n},(_,j)=>at((j-(n-1)/2)*step,0,1,fn(j))).join(''));
const flame=(f,f2)=>`<path d="M0 60 C-44 60 -52 20 -34 -6 C-30 8 -22 10 -20 2 C-24 -24 -6 -40 4 -62 C10 -40 34 -28 30 -2 C36 -6 38 -14 37 -20 C54 8 46 60 0 60Z" fill="${f}"/><path d="M0 54 C-24 54 -26 30 -13 16 C-10 24 -5 22 -4 14 C-4 4 4 -4 6 -14 C12 2 25 14 22 34 C20 48 12 54 0 54Z" fill="${f2}"/>`;
const E_=(c,k,w)=>`fill="${c}" stroke="${k}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

const drums=(i,a,k)=>at(-62,6,.5,IC.drum(i,a,k))+at(62,6,.5,IC.drum(i,a,k))+at(0,-2,.62,IC.drum(i,a,k));
