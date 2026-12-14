import os, json
OUT='/home/claude/client-sites/previews/cshq/demo'
os.makedirs(OUT,exist_ok=True)
HEAD='''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} · Center Stage HQ</title><meta name="description" content="{desc}">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=DM+Sans:wght@400;500;700&display=swap">
<link rel="stylesheet" href="demo.css"></head><body>
<header class="bar"><a class="home" href="../">← Center Stage HQ</a><nav><a href="crm.html"{a1}>CRM</a><a href="customers.html"{a2}>Customer list</a><a href="events.html"{a3}>Events &amp; tickets</a><a href="website.html"{a4}>Websites</a><a href="../#studio">Merch studio</a></nav><a class="mini" href="#mockup">Free mockup</a></header>
<section class="intro"><span class="eyebrow">How it works · {kick}</span><h1>{h1}</h1><p class="lead">{lead}</p><p class="note">Sample business shown: <b>Rusty Spur Saloon</b>, a made-up Nashville honky-tonk. Your version is built around your brand.</p></section>
'''
FORM='''<section class="mock" id="mockup"><div class="mwrap">
 <div class="mcopy"><span class="eyebrow">Free mockup</span><h2>See yours before you spend a dime.</h2>
 <p class="lead">Tell us about your business and we'll build a free mockup of your store, site or event page in your own brand, then send it to your inbox.</p>
 <ul class="ticks"><li>Built around your real logo and colors</li><li>No setup fee, no inventory, no pressure</li><li>Questions? <a href="mailto:hello@centerstagehq.app">hello@centerstagehq.app</a> or <a href="tel:+16157793799">615-779-3799</a></li></ul></div>
 <form class="mform" id="mform" novalidate>
  <label>Your name<input name="name" autocomplete="name" required></label>
  <label>Email<input name="email" type="email" autocomplete="email" required></label>
  <label>Business name<input name="business" autocomplete="organization"></label>
  <label>What should we mock up?<select name="want"><option>Merch store</option><option>Website</option><option>Event and ticket page</option><option>CRM and customer list</option><option selected>All of it</option></select></label>
  <label>Website or social link <small>(optional)</small><input name="site" placeholder="instagram.com/yourbusiness"></label>
  <label>Anything we should know? <small>(optional)</small><textarea name="notes" rows="3"></textarea></label>
  <input class="hp" name="company_site" tabindex="-1" autocomplete="off" aria-hidden="true">
  <button class="cta" type="submit">Get my free mockup</button>
  <p class="msg" role="status" aria-live="polite"></p>
 </form></div></section>
<footer class="ft">Center Stage HQ · 1818 Church Street · Nashville, Tennessee · <a href="mailto:hello@centerstagehq.app">hello@centerstagehq.app</a></footer>
<script src="mockup.js"></script></body></html>'''
def page(fn,idx,title,desc,kick,h1,lead,body):
    a=['']*4;a[idx]=' aria-current="page"'
    open(f'{OUT}/{fn}','w').write(HEAD.format(title=title,desc=desc,kick=kick,h1=h1,lead=lead,a1=a[0],a2=a[1],a3=a[2],a4=a[3])+body+FORM)

# ---------- CRM
orders=[('#1042','Kayla R.','Spur Logo Tee, Black, M','$32','Shipped'),('#1041','Marcus T.','Trucker Hat + Koozie','$41','Printing'),('#1040','Dana W.','Honky-Tonk Hoodie, L','$68','Shipped'),('#1039','Luis P.','2 tickets: Friday Night Live','$40','Paid'),('#1038','Erin S.','Spur Logo Tee, White, S','$32','Delivered')]
crm=f'''<section class="app"><div class="frame"><div class="fbar"><i></i><i></i><i></i><span>Rusty Spur Saloon · Dashboard</span></div>
<div class="dash">
 <aside class="side"><b class="brand">RUSTY SPUR</b><a class="on">Dashboard</a><a>Orders</a><a>Customers</a><a>Events</a><a>Store</a><a>Outreach</a><a>Payouts</a></aside>
 <div class="main">
  <div class="kpis"><div><span>Sales this month</span><b>$4,860</b><em class="up">+18%</em></div><div><span>Orders</span><b>137</b><em class="up">+22</em></div><div><span>New customers</span><b>214</b><em class="up">+31%</em></div><div><span>Tickets sold</span><b>96</b><em>Fri + Sat</em></div></div>
  <div class="two">
   <div class="card"><h4>Sales, last 8 weeks</h4><svg viewBox="0 0 320 120" class="chart" aria-label="Sales trending up"><polyline fill="none" stroke="#f5c518" stroke-width="3" points="0,100 45,92 90,84 135,88 180,64 225,58 270,40 320,22"/><polyline fill="rgba(245,197,24,.12)" stroke="none" points="0,120 0,100 45,92 90,84 135,88 180,64 225,58 270,40 320,22 320,120"/></svg></div>
   <div class="card bot"><h4>🤖 Spurs, your assistant</h4>
    <p class="say you">How did the hoodie do this weekend?</p>
    <p class="say">Hoodies sold 23 this weekend, mostly size L, and most buyers came from the QR code on the bar. Want me to put the hoodie up front on your store?</p>
    <p class="say you">Yes, and remind fans about Friday's show.</p>
    <p class="say">Done. The hoodie is up front, and Friday's reminder goes to 1,284 fans at 10 AM.</p></div>
  </div>
  <div class="card"><h4>Latest orders</h4><table><thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th></tr></thead><tbody>
  {''.join(f'<tr><td>{a}</td><td>{b}</td><td>{c}</td><td>{d}</td><td><span class="pill p{e[0]}">{e}</span></td></tr>' for a,b,c,d,e in orders)}</tbody></table></div>
  <div class="two">
   <div class="card"><h4>Top sellers</h4><ol class="bars"><li><span>Spur Logo Tee</span><i style="width:92%"></i><b>58</b></li><li><span>Honky-Tonk Hoodie</span><i style="width:61%"></i><b>23</b></li><li><span>Trucker Hat</span><i style="width:48%"></i><b>19</b></li><li><span>Koozie</span><i style="width:30%"></i><b>12</b></li></ol></div>
   <div class="card"><h4>Where sales come from</h4><ol class="bars"><li><span>QR at the bar</span><i style="width:74%"></i><b>46%</b></li><li><span>Instagram</span><i style="width:38%"></i><b>24%</b></li><li><span>Event page</span><i style="width:30%"></i><b>19%</b></li><li><span>Email</span><i style="width:18%"></i><b>11%</b></li></ol></div>
  </div>
 </div></div></div></section>
<section class="why"><div class="wcols">
 <div><h3>Every sale, one screen</h3><p>Merch, tickets and donations land in one dashboard. No spreadsheets, no logging into five sites.</p></div>
 <div><h3>An assistant that knows you</h3><p>Your assistant bot is trained on your business. Ask it how things are going, and it answers and handles the busywork.</p></div>
 <div><h3>Hands-free inventory</h3><p>Every piece is made when it's ordered and shipped to the buyer. You never count boxes.</p></div>
</div></section>'''
page('crm.html',0,'The CRM','See how the Center Stage HQ dashboard tracks every sale, order and fan.','The CRM','Your whole business on one screen.','Sales, orders, tickets, payouts and your assistant bot, all in one dashboard that updates the second something sells.',crm)

# ---------- Customers
fans=[('Kayla Robinson','kayla.r@example.com','Store · QR at bar','$142','4','VIP, Hoodie buyer'),('Marcus Thompson','marcus.t@example.com','Event page','$81','2','Friday regular'),('Dana Whitfield','dana.w@example.com','Instagram','$68','1','New'),('Luis Perez','luis.p@example.com','Event page','$120','3','Ticket buyer'),('Erin Shaw','erin.s@example.com','Store · Email','$96','3','VIP'),('Tyler Brooks','tyler.b@example.com','QR at bar','$32','1','New')]
cust=f'''<section class="app"><div class="frame"><div class="fbar"><i></i><i></i><i></i><span>Rusty Spur Saloon · Customers</span></div>
<div class="dash"><aside class="side"><b class="brand">RUSTY SPUR</b><a>Dashboard</a><a>Orders</a><a class="on">Customers</a><a>Events</a><a>Store</a><a>Outreach</a><a>Payouts</a></aside>
<div class="main">
 <div class="kpis"><div><span>Total customers</span><b>1,284</b><em class="up">+214 this month</em></div><div><span>Repeat buyers</span><b>38%</b></div><div><span>Avg. spend</span><b>$47</b></div><div><span>Email open rate</span><b>52%</b></div></div>
 <div class="card"><div class="tools"><input placeholder="Search customers" aria-label="Search customers"><span class="chip on">All</span><span class="chip">VIP</span><span class="chip">Ticket buyers</span><span class="chip">New this month</span><button class="ghostbtn" type="button">Export list</button></div>
 <table><thead><tr><th>Name</th><th>Email</th><th>Came from</th><th>Spent</th><th>Orders</th><th>Tags</th></tr></thead><tbody>
 {''.join(f'<tr><td>{a}</td><td class="mute">{b}</td><td>{c}</td><td>{d}</td><td>{e}</td><td>{"".join(f"<span class=tag>{t.strip()}</span>" for t in f.split(","))}</td></tr>' for a,b,c,d,e,f in fans)}</tbody></table></div>
 <div class="two"><div class="card"><h4>Send to a group</h4><div class="compose"><p><b>To:</b> Ticket buyers (312)</p><p><b>Subject:</b> Saturday's show is almost sold out</p><p class="mute">Hey y'all, only 20 tickets left for Saturday. Grab yours and pick up the new hoodie while you're at it.</p><button class="cta sm" type="button">Schedule for 10 AM</button></div></div>
 <div class="card"><h4>How your list grows</h4><ol class="bars"><li><span>Store email gate</span><i style="width:80%"></i><b>612</b></li><li><span>Ticket buyers</span><i style="width:50%"></i><b>312</b></li><li><span>QR sign-ups</span><i style="width:40%"></i><b>248</b></li><li><span>Donors</span><i style="width:14%"></i><b>112</b></li></ol></div></div>
</div></div></div></section>
<section class="why"><div class="wcols">
 <div><h3>Everyone joins your list</h3><p>Every shopper, ticket buyer and donor enters their email on the way in. That list belongs to you.</p></div>
 <div><h3>Know who your regulars are</h3><p>See who spends the most, who came from the QR at the bar, and who only shows up for Friday night.</p></div>
 <div><h3>Reach them again for free</h3><p>Send a show reminder or a new drop to the right group in two taps, instead of paying for ads.</p></div>
</div></section>'''
page('customers.html',1,'Customer list','See how Center Stage HQ builds and organizes your customer list.','Customer list','Your fans, all in one list.','Every buyer, ticket holder and donor lands here automatically, tagged by where they came from and what they bought.',cust)

# ---------- Events
ev='''<section class="app"><div class="evgrid">
 <div class="flyer"><div class="fly"><span class="fdate">EVERY FRIDAY · 8 PM</span><b>FRIDAY NIGHT LIVE</b><i>at the Rusty Spur</i><span class="fband">Three bands · Line dancing · $2 drafts till 9</span></div></div>
 <div class="tix card"><h3>Get your tickets</h3>
  <div class="ttype" data-p="20"><div><b>General admission</b><span>Standing room, all night</span></div><b>$20</b><div class="step"><button type="button" aria-label="Less">−</button><output>2</output><button type="button" aria-label="More">+</button></div></div>
  <div class="ttype" data-p="120"><div><b>VIP table for 4</b><span>Reserved table + first round</span></div><b>$120</b><div class="step"><button type="button" aria-label="Less">−</button><output>0</output><button type="button" aria-label="More">+</button></div></div>
  <h4>Add-ons</h4>
  <div class="ttype" data-p="28"><div><b>Event tee</b><span>Picked up at the door, or shipped</span></div><b>$28</b><div class="step"><button type="button" aria-label="Less">−</button><output>1</output><button type="button" aria-label="More">+</button></div></div>
  <div class="ttype don"><div><b>Add a donation</b><span>Supports the local music fund</span></div><div class="dchips"><button type="button" class="chip" data-d="5">$5</button><button type="button" class="chip on" data-d="10">$10</button><button type="button" class="chip" data-d="25">$25</button></div></div>
  <div class="tot"><span>Total</span><b>$78.00</b></div>
  <button class="cta wide" type="button">Continue to checkout</button><p class="mute small">Sample page. Buyers enter their email first, so every ticket holder joins your list.</p></div>
</div></section>
<script>(()=>{const t=document.querySelector('.tix');const calc=()=>{let s=0;t.querySelectorAll('.ttype[data-p]').forEach(r=>s+=r.dataset.p*r.querySelector('output').value);const d=t.querySelector('.dchips .on');if(d)s+=+d.dataset.d;t.querySelector('.tot b').textContent='$'+s.toFixed(2)};
t.querySelectorAll('.step').forEach(st=>{const o=st.querySelector('output');st.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;o.value=Math.max(0,Math.min(10,+o.value+(b.getAttribute('aria-label')==='More'?1:-1)));calc()})});
t.querySelector('.dchips').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;t.querySelectorAll('.dchips button').forEach(x=>x.classList.toggle('on',x===b&&!b.classList.contains('on')?true:x===b?false:false));calc()});calc()})();</script>
<section class="why"><div class="wcols">
 <div><h3>Tickets and merch together</h3><p>Fans buy the ticket and the shirt in the same visit, so you sell more without a second ask.</p></div>
 <div><h3>Donations right on the page</h3><p>Raising money for a cause? Donations sit next to the tickets and show up in your dashboard.</p></div>
 <div><h3>See it live</h3><p>The 22 A Day veterans 5K runs on exactly this setup: sign-ups, ticket types, donations and a race-gear store. <a href="https://veteranventuresoutdoors.com">Visit veteranventuresoutdoors.com →</a></p></div>
</div></section>'''
page('events.html',2,'Events and tickets','See what a Center Stage HQ event and ticket page looks like.','Events & tickets','One page for tickets, merch and donations.','Ticket types, add-ons, donations and an event store, all on one page in your brand, with every buyer added to your list.',ev)

# ---------- Website
web='''<section class="app"><div class="frame"><div class="fbar"><i></i><i></i><i></i><span>rustyspursaloon.com</span></div>
 <div class="site">
  <div class="shero"><b>RUSTY SPUR SALOON</b><span>Live music seven nights · Music Valley, Nashville</span><div class="sbtns"><span class="cta sm">Shop merch</span><span class="cta sm ghost">Tonight's show</span></div></div>
  <div class="srow"><div class="scard"><i class="ph tee"></i><b>Spur Logo Tee</b><span>$32</span></div><div class="scard"><i class="ph hat"></i><b>Trucker Hat</b><span>$30</span></div><div class="scard menu"><b>THE MENU</b><span>Hot chicken · Burgers · Fried pickles</span><em>Tap to order from your phone</em></div></div>
  <div class="srow3"><div><b>Tonight</b><span>The Hollow Pines, 8 PM</span></div><div><b>Join the list</b><span>Shows and drops first</span></div><div><b>Find us</b><span>Open daily, 11 AM till late</span></div></div>
 </div></div></section>
<section class="why"><div class="wcols">
 <div><h3>Your domain, handled</h3><p>We find and lock down your domain, set it up and keep it online. One partner, no tech headaches.</p></div>
 <div><h3>Store, menu and shows built in</h3><p>Your merch store, a printable menu you can order from, your show calendar and your email list, all on one site.</p></div>
 <div><h3>Live client sites</h3><p><a href="https://veteranventuresoutdoors.com">veteranventuresoutdoors.com →</a><br><a href="../../nashville-palace/">A venue store preview →</a></p></div>
</div></section>'''
page('website.html',3,'Websites','See what Center Stage HQ builds for your website, domain and hosting.','Websites','A real website, on your own domain.','We buy the domain, build the site and keep it running. Your store, menu, shows and email list all live in one place.',web)

open(f'{OUT}/mockup.js','w').write('''(()=>{const f=document.getElementById('mform');if(!f)return;const m=f.querySelector('.msg'),b=f.querySelector('button[type=submit]');
f.addEventListener('submit',async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(f));d.page=location.pathname;
if(!d.name.trim()){m.textContent='Please add your name.';return}
if(!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$/.test(d.email)){m.textContent='Please enter a real email.';return}
b.disabled=true;b.textContent='Sending...';m.textContent='';
try{const r=await fetch('/api/mockup',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)});const j=await r.json();
if(j.ok){f.innerHTML='<div class="done"><h3>You\\'re on the list.</h3><p>We got your request and we\\'ll send your free mockup to <b></b>. Keep an eye on your inbox.</p></div>';f.querySelector('.done b').textContent=d.email}
else{m.textContent=j.error||'Something went wrong. Call or text 615-779-3799.';b.disabled=false;b.textContent='Get my free mockup'}}
catch(_){m.textContent='Something went wrong. Call or text 615-779-3799.';b.disabled=false;b.textContent='Get my free mockup'}})})();''')
print('ok')
