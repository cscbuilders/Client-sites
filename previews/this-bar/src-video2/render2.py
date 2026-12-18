import sys,subprocess,os
from playwright.sync_api import sync_playwright
a,b,out=float(sys.argv[1]),float(sys.argv[2]),sys.argv[3];fps=30
tmp=out.replace('.mp4','.part.mp4')
ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate',str(fps),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-r',str(fps),tmp],stdin=subprocess.PIPE)
with sync_playwright() as p:
    br=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    g=br.new_page(viewport={'width':1080,'height':1920});g.goto('file:///home/claude/vid2/compose.html');g.wait_for_timeout(2500);g.evaluate('document.fonts.ready')
    n0,n1=round(a*fps),round(b*fps)
    for n in range(n0,n1):
        g.evaluate(f'frame({n/fps})');ff.stdin.write(g.screenshot(type='jpeg',quality=92))
    br.close()
ff.stdin.close();rc=ff.wait()
if rc==0: os.rename(tmp,out)
print(out,rc)
