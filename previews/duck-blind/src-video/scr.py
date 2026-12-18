import subprocess,os,sys
from playwright.sync_api import sync_playwright
fps=30;ease=lambda t:t*t*(3-2*t)
SEGS={'duck-blind':[(0,2.3,0,180),(2.3,5.0,6100,7300),(5.0,7.3,4567,4950),(7.3,9.2,20782,21050)],
'losers':[(0,2.3,0,180),(2.3,5.0,6150,7350),(5.0,7.3,4657,5050),(7.3,9.2,20178,20450)],
'nashville-palace':[(0,2.3,0,180),(2.3,5.0,16466,17660),(5.0,7.3,5538,5900),(7.3,9.2,9109,9380)]}
v=sys.argv[1];out=f'/home/claude/vid3/sc_{v}.mp4';tmp=out+'.part.mp4'
ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate',str(fps),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p',tmp],stdin=subprocess.PIPE)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    g=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True)
    g.goto(f'http://localhost:8765/{v}/');g.wait_for_timeout(2500)
    H=g.evaluate('document.documentElement.scrollHeight')
    for y in range(0,H,700): g.evaluate(f'scrollTo(0,{y})');g.wait_for_timeout(60)
    for (a,bb,y0,y1) in SEGS[v]:
        n=round((bb-a)*fps)
        for k in range(n):
            y=y0+(y1-y0)*ease(k/max(1,n-1));g.evaluate(f'scrollTo(0,{y:.1f})')
            ff.stdin.write(g.screenshot(type='jpeg',quality=90))
    b.close()
ff.stdin.close()
if ff.wait()==0: os.replace(tmp,out);print('ok',v)
