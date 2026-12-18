import sys,subprocess,os
from playwright.sync_api import sync_playwright
STILLS=len(sys.argv)>1
FPS=30;T=43.0
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page(viewport={'width':1080,'height':1920})
    g.goto('http://localhost:8822/honest-outdoors/src/video/vid.html');g.wait_for_timeout(6000)
    fr=g.frames[1];H=fr.evaluate('document.documentElement.scrollHeight')
    for yy in range(0,H,700):fr.evaluate(f'scrollTo(0,{yy})');g.wait_for_timeout(40)
    shop=fr.evaluate("document.getElementById('shop').offsetTop")
    SEG=[(25.9,27.2,0,0),(27.2,33.1,shop+2700,shop+6300)]
    ez=lambda x:x*x*(3-2*x)
    def yat(t):
        for a,bb,y0,y1 in SEG:
            if a<=t<bb:return y0+(y1-y0)*ez((t-a)/(bb-a))
        return None
    if STILLS:
        for i,t in enumerate([2,6,10,14,19,21.5,24.5,26.5,30.5,32.5,35,40]):
            y=yat(t);g.evaluate(f'frame({t},{y if y is not None else "undefined"})');g.wait_for_timeout(200);g.screenshot(path=f'st{i:02d}.jpg',type='jpeg',quality=55)
    else:
        ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate',str(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-r',str(FPS),'video.part.mp4'],stdin=subprocess.PIPE)
        for i in range(round(T*FPS)):
            t=i/FPS;y=yat(t);g.evaluate(f'frame({t},{y if y is not None else "undefined"})');ff.stdin.write(g.screenshot(type='jpeg',quality=92))
        ff.stdin.close()
        if ff.wait()==0:os.replace('video.part.mp4','video.mp4')
    b.close()
print('done',shop)
