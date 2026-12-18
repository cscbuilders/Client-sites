import subprocess,os
from playwright.sync_api import sync_playwright
fps=30
# (start_t, end_t, y0, y1) ; hard cuts between segments
SEG=[(0,2.8,0,90),(2.8,7.6,10330,10900),(7.6,10.6,9440,9780),(10.6,17.2,5000,7820),(17.2,20.6,11690,12900),(20.6,23.6,8000,8560),(23.6,28.0,9080,9330)]
ease=lambda t:t*t*(3-2*t)
out='/home/claude/vid2/scroll.mp4';tmp='/home/claude/vid2/scroll.part.mp4'
ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate',str(fps),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p',tmp],stdin=subprocess.PIPE)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    g=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True)
    g.goto('http://localhost:8765/this-bar/');g.wait_for_timeout(2500)
    # warm up lazy content
    for y in range(0,25000,700): g.evaluate(f'scrollTo(0,{y})');g.wait_for_timeout(60)
    g.fill('#sf_name','JAKE');g.wait_for_timeout(300)
    for (a,bb,y0,y1) in SEG:
        n=round((bb-a)*fps)
        for k in range(n):
            y=y0+(y1-y0)*ease(k/max(1,n-1));g.evaluate(f'scrollTo(0,{y:.1f})')
            ff.stdin.write(g.screenshot(type='jpeg',quality=90))
    b.close()
ff.stdin.close()
if ff.wait()==0: os.rename(tmp,out);print('ok')
