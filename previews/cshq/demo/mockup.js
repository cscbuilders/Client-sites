(()=>{const f=document.getElementById('mform');if(!f)return;const m=f.querySelector('.msg'),b=f.querySelector('button[type=submit]');
f.addEventListener('submit',async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(f));d.page=location.pathname;
if(!d.name.trim()){m.textContent='Please add your name.';return}
if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)){m.textContent='Please enter a real email.';return}
b.disabled=true;b.textContent='Sending...';m.textContent='';
try{const r=await fetch('/api/mockup',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)});const j=await r.json();
if(j.ok){f.innerHTML='<div class="done"><h3>You\'re on the list.</h3><p>We got your request and we\'ll send your free mockup to <b></b>. Keep an eye on your inbox.</p></div>';f.querySelector('.done b').textContent=d.email}
else{m.textContent=j.error||'Something went wrong. Call or text 615-779-3799.';b.disabled=false;b.textContent='Get my free mockup'}}
catch(_){m.textContent='Something went wrong. Call or text 615-779-3799.';b.disabled=false;b.textContent='Get my free mockup'}})})();