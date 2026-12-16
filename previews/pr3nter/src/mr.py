import base64
from playwright.sync_api import sync_playwright
from PIL import Image
J=[('a',0,-.32),('a',1,-.32),('a',0,2.5),('b',0,-.32),('c',0,-.32),('b',1,-.32),('c',1,-.32)]
with sync_playwright() as p:
  b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
  g=b.new_page();g.on('pageerror',lambda e:print('ERR',e));g.goto('http://localhost:8123/m.html');g.wait_for_function("document.title=='ok'",timeout=60000)
  for f,o,y in J:
    n=f"m_{f}{o}{'_back' if y>1 else ''}.png";open(n,'wb').write(base64.b64decode(g.evaluate(f"shot('{f}',{'true' if o else 'false'},{y})").split(',')[1]));m=Image.open(n);m.crop(m.getbbox()).save(n)
  b.close()
c=Image.new('RGB',(1800,1400),'#30343a')
for i,(f,o,y) in enumerate(J):
  m=Image.open(f"m_{f}{o}{'_back' if y>1 else ''}.png");m.thumbnail((440,690));c.paste(m,(i%4*450,i//4*700),m)
c.save('ms.png')
