# Makes logo.png, qr.png and the six still pictures for each figure. python3 shared/figures/render.py [slug ...] [--stills]
import sys,os,io,base64,http.server,threading,functools,qrcode
from PIL import Image
from playwright.sync_api import sync_playwright
R=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../..');sys.path.insert(0,R+'/shared/store-kit')
from clients import F
args=[a for a in sys.argv[1:] if a[0]!='-'];full='--stills' in sys.argv
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
H.extensions_map={**H.extensions_map,'.js':'text/javascript'}
sv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=R+'/previews'));threading.Thread(target=sv.serve_forever,daemon=True).start();U=f'http://127.0.0.1:{sv.server_port}'
JS='''async([slug,f,b])=>{const M=await import('/figures/js/fig.js');window.__keep=1;const W=1100,Hh=1500,cv=document.createElement('canvas');const {r,s,c}=window.__sc||(window.__sc=M.scene(cv,W,Hh));const t=(window.__t=window.__t||{})[slug]||(window.__t[slug]=await M.assets(slug));const g=M.build(t,slug,f,b);g.rotation.y=-.3;s.add(g);c.position.set(0,b?3.1:2.5,b?25:20);c.lookAt(0,b?2.35:1.75,0);c.fov=21.5;c.updateProjectionMatrix();r.render(s,c);const u=r.domElement.toDataURL('image/png');s.remove(g);return u}'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page();pg.on('console',lambda m:print(m.text) if m.type=='error' else 0);pg.goto(U+'/figures/js/fig.js')
    pg.set_default_timeout(300000)
    for k,f in F.items():
        s=f['slug']
        if args and s not in args:continue
        d=f'{R}/previews/figures/{s}';os.makedirs(d,exist_ok=True)
        i=Image.open(f"{R}/shared/store-kit/brand/L/{f['logos']['logoL']}.png").convert('RGBA');i=i.crop(i.getchannel('A').getbbox());i.thumbnail((720,720));i.save(d+'/logo.png',optimize=False)
        q=qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M,border=3,box_size=12);q.add_data(f'https://previews.centerstagehq.app/{s}/');q.make();q.make_image().convert('RGB').save(d+'/qr.png')
        for fin,bb in ([(x,y) for x in 'abc' for y in (0,1)] if full else [('a',0)]):
            im=Image.open(io.BytesIO(base64.b64decode(pg.evaluate(JS,[s,fin,bool(bb)]).split(',')[1])));im=im.crop(im.getchannel('A').getbbox());im.thumbnail((760,1040),Image.LANCZOS);im.save(f'{d}/{fin}{bb}.webp',quality=86)
        print(s,im.size,flush=True)
    b.close()
