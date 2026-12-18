document.addEventListener('DOMContentLoaded',()=>{
const M=window.Motion, RM=matchMedia('(prefers-reduced-motion:reduce)').matches, HOVER=matchMedia('(hover:hover)').matches;
const on=!!(M&&M.animate&&!RM); if(on)document.documentElement.classList.add('mo');
const A=(el,kf,o)=>on?M.animate(el,kf,o):null;
const heavy={type:'spring',stiffness:110,damping:13,mass:1.7};      // card lift
const flipS={type:'spring',stiffness:48,damping:11,mass:2.1};       // garment turn
const soft={type:'spring',stiffness:180,damping:22,mass:1};
const ease=[.16,1,.3,1];

/* ---------- hero: stage lights, dust, entrance ---------- */
const hero=document.querySelector('.hero');
const stage=document.createElement('div');stage.className='stage';stage.setAttribute('aria-hidden','true');
stage.innerHTML='<div class="haze"></div><div class="leak l1"></div><div class="leak l2"></div><div class="beam b1"></div><div class="beam b2"></div><div class="beam b3"></div><div class="floor"></div><canvas class="dust"></canvas>';
hero.prepend(stage);
const h1=hero.querySelector('h1'), kick=hero.querySelector('.kick'), ps=[...hero.querySelectorAll('p:not(.kick),.ctas')];
if(on)[h1,kick,...ps].forEach(e=>e&&(e.style.animation='none'));
const heroIn=()=>{if(on){
  stage.querySelectorAll('.beam').forEach((b,i)=>A(b,{opacity:[0,i==1?.32:.5]},{duration:2.4,delay:.2+i*.25,ease}));
  const l1=stage.querySelector('.l1'),l2=stage.querySelector('.l2');
  A([l1,l2],{opacity:[0,1]},{duration:3,delay:.6,ease});
  A(l1,{rotate:[-6,7]},{duration:14,repeat:Infinity,repeatType:'mirror',ease:'easeInOut'});
  A(l2,{rotate:[6,-8]},{duration:17,repeat:Infinity,repeatType:'mirror',ease:'easeInOut'});
  [['.b1',[-16,14],12],['.b2',[6,-12],15],['.b3',[18,-14],13]].forEach(([s,r,d])=>A(stage.querySelector(s),{rotate:r},{duration:d,repeat:Infinity,repeatType:'mirror',ease:'easeInOut'}));
  A(kick,{opacity:[0,1],y:[14,0],letterSpacing:['.7em','.38em']},{duration:1.6,ease});
  const F=(g,b)=>`drop-shadow(0 1px 0 #9c7608) drop-shadow(0 2px 0 #7a5b05) drop-shadow(0 3px 0 #563f03) drop-shadow(0 10px 14px rgba(0,0,0,.55)) drop-shadow(0 0 ${g}px rgba(255,210,80,${g>40?.95:.4})) blur(${b}px)`;
  A(h1,{opacity:[0,1,1,1],scale:[.5,1.09,.985,1],filter:[F(0,14),F(90,0),F(40,0),F(30,0)]},
    {duration:2.8,times:[0,.45,.75,1],ease:[ease,[.45,0,.2,1],'easeInOut'],delay:.35}).then(()=>{h1.style.filter='';h1.classList.add('lit')});
  A(ps,{opacity:[0,1],y:[18,0]},{duration:1.5,delay:.9,ease});
}else{h1.classList.add('lit')}};
{const g=document.getElementById('gate');if(g&&!g.hidden)new MutationObserver((m,o)=>{if(g.hidden){o.disconnect();heroIn()}}).observe(g,{attributes:true});else heroIn()}
// floating gold dust (light, paused when hero is off screen)
(()=>{const c=stage.querySelector('.dust');if(RM)return;const x=c.getContext('2d');let W,H,run=true,raf;
  const dpr=Math.min(devicePixelRatio||1,1.5),N=innerWidth<700?22:42;
  const B=Array.from({length:innerWidth<700?5:9},()=>({x:Math.random(),y:Math.random(),r:18+Math.random()*46,v:.00004+Math.random()*.00008,a:.025+Math.random()*.045,d:Math.random()*6.28}));
  const P=Array.from({length:N},()=>({x:Math.random(),y:Math.random(),r:.6+Math.random()*1.8,v:.00012+Math.random()*.00035,d:Math.random()*6.28,a:.2+Math.random()*.55}));
  const size=()=>{W=c.width=hero.clientWidth*dpr;H=c.height=hero.clientHeight*dpr};size();addEventListener('resize',size);
  const tick=t=>{x.clearRect(0,0,W,H);
    for(const b of B){b.y-=b.v;b.d+=.002;if(b.y<-.1){b.y=1.1;b.x=Math.random()}const px=(b.x+Math.sin(b.d)*.03)*W,py=b.y*H,r=b.r*dpr;
      const g=x.createRadialGradient(px,py,r*.55,px,py,r);g.addColorStop(0,`rgba(255,214,110,${b.a})`);g.addColorStop(.8,`rgba(255,200,80,${b.a*.8})`);g.addColorStop(1,'rgba(245,197,24,0)');
      x.fillStyle=g;x.beginPath();x.arc(px,py,r,0,6.283);x.fill()}
for(const p of P){p.y-=p.v;p.d+=.006;if(p.y<-.02){p.y=1.02;p.x=Math.random()}
    const px=(p.x+Math.sin(p.d)*.012)*W,py=p.y*H,tw=p.a*(.6+.4*Math.sin(t*.0015+p.d*3));
    const g=x.createRadialGradient(px,py,0,px,py,p.r*4*dpr);g.addColorStop(0,`rgba(255,226,138,${tw})`);g.addColorStop(1,'rgba(245,197,24,0)');
    x.fillStyle=g;x.beginPath();x.arc(px,py,p.r*4*dpr,0,6.283);x.fill()}
    if(run)raf=requestAnimationFrame(tick)};
  new IntersectionObserver(([e])=>{run=e.isIntersecting;cancelAnimationFrame(raf);if(run)raf=requestAnimationFrame(tick)}).observe(hero);
})();

/* ---------- cards ---------- */
const sweep=it=>{const s=it.classList.contains('is-back')?2:1;
  it.querySelectorAll(`.cw:not([hidden]) .fb>div:nth-child(${s}) .sheen`).forEach(r=>{if(!r.animate)return;
    r.animate([{transform:'translateX(0%)'},{transform:'translateX(66.667%)'}],{duration:2600,easing:'cubic-bezier(.45,0,.2,1)'})})};

document.querySelectorAll('.item').forEach(it=>{
  const glow=document.createElement('span');glow.className='glow';const bleed=document.createElement('span');bleed.className='bleed';
  const halo=document.createElement('span');halo.className='halo';
  it.append(halo,glow,bleed);it.style.setProperty('--d',(-Math.random()*7).toFixed(2)+'s');
  const views=it.querySelector('.views');
  // front/back switch from the existing Front / Back labels
  const labels=[...it.querySelectorAll('.cw .fb span')].slice(0,2).map(s=>s.textContent);
  const t=document.createElement('div');t.className='fbt';t.setAttribute('role','group');t.setAttribute('aria-label',labels.join(' / '));
  t.innerHTML='<i></i>'+labels.map((l,i)=>`<button type="button" aria-pressed="${!i}" data-s="${i}">${l}</button>`).join('');
  views.prepend(t); const pill=t.querySelector('i');
  let side=0;
  const flip=s=>{side=s;it.classList.toggle('is-back',s===1);t.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.s===s));
    it.querySelectorAll('.fb').forEach(f=>{const vis=!f.closest('.cw').hidden;
      if(on)A(f,{rotateY:s*180},vis?flipS:{duration:0})});
    A(pill,{x:s?'100%':'0%'},soft);
    if(on)A(views,{scale:[1,.965,1]},{duration:1.1,times:[0,.35,1],ease:'easeInOut'});
    setTimeout(()=>sweep(it),700)};
  t.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&+b.dataset.s!==side)flip(+b.dataset.s)});
  // full 360 presentation spin that always lands on the front
  let spinning=false,lastSpin=0;
  it._spin=()=>{if(!on||spinning)return;spinning=true;lastSpin=Date.now();
    const from=side*180,to=side?720:360;
    it.querySelectorAll('.fb').forEach(f=>{if(f.closest('.cw').hidden)A(f,{rotateY:0},{duration:0})});
    const f=it.querySelector('.cw:not([hidden]) .fb');
    A(views,{scale:[1,.94,.94,1]},{duration:3.6,times:[0,.2,.8,1],ease:'easeInOut'});
    const a=A(f,{rotateY:[from,to]},{duration:3.6,ease:[.65,0,.35,1]});
    const show=k=>{t.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.s===k));A(pill,{x:k?'100%':'0%'},soft)};
    if(!from)setTimeout(()=>show(1),1300);
    setTimeout(()=>{side=0;it.classList.remove('is-back');show(0)},2300);
    (a&&a.then?a:Promise.resolve()).then(()=>{A(f,{rotateY:0},{duration:0});spinning=false;sweep(it)})};
  it._recent=()=>Date.now()-lastSpin<5000;
  it.querySelectorAll('.fb').forEach(f=>f.addEventListener('click',()=>flip(side?0:1)));
  // colorways crossfade
  it.querySelector('.sw').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    it.querySelectorAll('.sw button').forEach(x=>x.setAttribute('aria-pressed',x===b));
    it.querySelectorAll('.cw').forEach(v=>{v.hidden=v.dataset.c!==b.dataset.c;if(!v.hidden){
      const f=v.querySelector('.fb');if(on){A(f,{rotateY:side*180},{duration:0});A(v,{opacity:[0,1],scale:[.97,1]},{duration:.9,ease})}}});
    A(b,{scale:[.85,1]},soft);setTimeout(()=>sweep(it),250)});
  // heavy hover: lift, glow, light bleed, logo sweep, slight tilt
  if(HOVER&&on){
    let tr=0;
    it.addEventListener('pointerenter',e=>{if(e.pointerType!=='mouse')return;it.classList.add('hot');
      A(it,{y:-18,scale:1.045,transformPerspective:1100},heavy);if(!it._recent())setTimeout(()=>it.classList.contains('hot')&&it._spin(),180);A(glow,{opacity:1},{duration:.9,ease});A(bleed,{opacity:1,scaleX:1.35,scaleY:1.2,y:14},{duration:1.1,ease});sweep(it)});
    it.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||tr)return;tr=requestAnimationFrame(()=>{tr=0;
      const r=it.getBoundingClientRect(),dx=(e.clientX-r.left)/r.width-.5,dy=(e.clientY-r.top)/r.height-.5;
      A(it,{rotateX:-dy*8,rotateY:dx*10},soft);const vr=views.getBoundingClientRect();views.style.setProperty('--mx',(e.clientX-vr.left)+'px');views.style.setProperty('--my',(e.clientY-vr.top)+'px');A(bleed,{x:dx*-30},soft)})});
    it.addEventListener('pointerleave',e=>{if(e.pointerType!=='mouse')return;it.classList.remove('hot');
      A(it,{y:0,scale:1,rotateX:0,rotateY:0},heavy);A(glow,{opacity:0},{duration:1.1,ease});A(bleed,{opacity:.75,scaleX:1,scaleY:1,y:0,x:0},{duration:1.2,ease})});
  }
  // gold underline
  const soon=it.querySelector('.soon'),ul=document.createElement('span');ul.className='ul';ul.setAttribute('aria-hidden','true');soon.append(ul);
  if(on){const grow=()=>A(ul,{scaleX:1},soft),shrink=()=>A(ul,{scaleX:.34},soft);
    soon.addEventListener('pointerenter',grow);soon.addEventListener('pointerleave',shrink);soon.addEventListener('focus',grow);soon.addEventListener('blur',shrink)}
});

/* ---------- scroll: sections fade + drift up ---------- */
if(on&&M.inView){
  document.querySelectorAll('.lh,.item,.rv').forEach(el=>{el.style.animation='none';el.style.opacity=0});
  // A menu jump lands on content that is already showing: no blank screen while a long scroll plays out.
  const shown=el=>{el.style.opacity=1;el.style.transform='none';el.style.filter='none'};
  const jump=()=>{let t;try{t=location.hash&&document.querySelector(decodeURIComponent(location.hash))}catch(e){}
    if(!t)return;[t,t.nextElementSibling].forEach(n=>{if(!n)return;if(n.matches('.lh,.item,.rv'))shown(n);n.querySelectorAll('.lh,.item,.rv').forEach(shown)})};
  addEventListener('hashchange',jump);jump();
  document.querySelectorAll('.rv').forEach((el,i)=>M.inView(el,()=>{A(el,{opacity:[0,1],y:[50,0]},{duration:1.4,delay:(+el.dataset.d||0)*.12,ease})},{margin:'0px 0px -8% 0px'}));
  document.querySelectorAll('.lh').forEach(el=>M.inView(el,()=>{A(el,{opacity:[0,1],y:[40,0],filter:['blur(8px)','blur(0px)']},{duration:1.4,ease})},{margin:'0px 0px -10% 0px'}));
  document.querySelectorAll('.grid').forEach(g=>{const its=[...g.children];
    its.forEach((el,i)=>M.inView(el,()=>{A(el,{opacity:[0,1],y:[90,0],scale:[.9,1],rotateX:[14,0]},{duration:1.8,delay:(i%4)*.13,ease}).then(()=>{el._spin&&el._spin();if(!HOVER)sweep(el);else if(el.classList.contains('hot'))el.dispatchEvent(new PointerEvent('pointerenter',{pointerType:'mouse'}))})},{margin:'0px 0px -8% 0px'}))});
}
});
