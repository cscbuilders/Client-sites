(()=>{
const items=[...document.querySelectorAll('.item')];
const shine=it=>{it.classList.remove('shine');void it.offsetWidth;it.classList.add('shine');clearTimeout(it._s);it._s=setTimeout(()=>it.classList.remove('shine'),1900)};
items.forEach(it=>{
  // colorway swatches
  it.querySelector('.sw').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    it.querySelectorAll('.sw button').forEach(x=>x.setAttribute('aria-pressed',x===b));
    it.querySelectorAll('.cw').forEach(v=>v.hidden=v.dataset.c!==b.dataset.c);shine(it)});
  // front/back toggle built from the existing Front / Back labels
  const labels=[...it.querySelectorAll('.cw .fb span')].slice(0,2).map(s=>s.textContent);
  const t=document.createElement('div');t.className='fbt';t.setAttribute('role','group');t.setAttribute('aria-label',labels.join(' / '));
  t.innerHTML='<i></i>'+labels.map((l,i)=>`<button type="button" aria-pressed="${!i}" data-s="${i}">${l}</button>`).join('');
  it.querySelector('.views').prepend(t);
  const set=s=>{it.classList.toggle('is-back',s===1);t.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.s===s));setTimeout(()=>shine(it),520)};
  t.addEventListener('click',e=>{const b=e.target.closest('button');if(b)set(+b.dataset.s)});
  it.querySelectorAll('.fb').forEach(f=>f.addEventListener('click',()=>set(it.classList.contains('is-back')?0:1)));
});
// weighted scroll reveal, staggered per row
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
  const io=new IntersectionObserver(es=>{let k=0;es.forEach(e=>{if(!e.isIntersecting)return;const it=e.target;io.unobserve(it);
    setTimeout(()=>{it.classList.add('in');setTimeout(()=>{it.classList.add('done');if(!matchMedia('(hover:hover)').matches)shine(it)},1250)},k++*120)})},{rootMargin:'0px 0px -8% 0px'});
  items.forEach(i=>io.observe(i));
}else items.forEach(i=>i.classList.add('in','done'));
})();
