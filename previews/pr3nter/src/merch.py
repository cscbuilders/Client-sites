from playwright.sync_api import sync_playwright
import base64
from PIL import Image
u=lambda f:'data:image/png;base64,'+base64.b64encode(open(f,'rb').read()).decode()
m=Image.open('m_a0.png');m.thumbnail((700,900));m.save('m_print.png')
W,H=m.size;k=300/max(W,H);w,h=W*k,H*k
with sync_playwright() as p:
  b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page(viewport={'width':700,'height':700},device_scale_factor=1.5)
  g.route('**/*',lambda r:r.abort() if 'googleapis' in r.request.url or 'gstatic' in r.request.url else r.continue_())
  g.goto('http://localhost:8123/sk/out/index.html',wait_until='domcontentloaded');g.wait_for_timeout(800)
  g.evaluate("([l,m,w,h])=>{ART.prl=()=>`<image href=\"${l}\" x=\"0\" y=\"${150-150*198/1279}\" width=\"300\" height=\"${300*198/1279}\"/>`;ART.prm=()=>`<image href=\"${m}\" x=\"${150-w/2}\" y=\"${150-h/2}\" width=\"${w}\" height=\"${h}\"/>`}",[u('pr_light.png'),u('m_print.png'),w,h])
  for n,bl,side,slot,art,fin in [('tee_f','tee',0,"B.tee.pl.front",'prl','print'),('tee_b','tee',1,"B.tee.pl.back",'prm','print'),('hood_f','hood',0,"B.hood.pl.chest",'prl','print'),('hood_b','hood',1,"B.hood.pl.back",'prm','print'),('hat_f','buck',0,"B.buck.pl.front",'prl','emb')]:
    g.evaluate(f"document.getElementById('zz')?.remove();document.body.insertAdjacentHTML('beforeend','<div id=zz style=\"position:fixed;inset:0;z-index:99999;width:640px;height:640px;background:#cdd5d0\">'+view('{bl}',{side},{slot},'#1a1718','{art}','#ffffff','{fin}','x')+'</div>')");g.wait_for_timeout(400)
    g.screenshot(path=f'g_{n}.png',clip={'x':0,'y':0,'width':640,'height':640})
  b.close()
c=Image.new('RGB',(2000,400))
for i,n in enumerate(['tee_f','tee_b','hood_f','hood_b','hat_f']):c.paste(Image.open(f'g_{n}.png').resize((400,400)),(i*400,0))
c.save('gs.png')
