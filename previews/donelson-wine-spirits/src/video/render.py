import sys,subprocess
from playwright.sync_api import sync_playwright
STILLS=len(sys.argv)>1
FPS=30;T=37.0
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox']);g=b.new_page(viewport={'width':1080,'height':1920})
    g.goto('http://localhost:8811/vid.html');g.wait_for_timeout(5000)
    fr=g.frames[1];H=fr.evaluate('document.documentElement.scrollHeight')
    for yy in range(0,H,700):fr.evaluate(f'scrollTo(0,{yy})');g.wait_for_timeout(30)
    sec=fr.evaluate("({feat:document.getElementById('feat').offsetTop,shop:document.getElementById('shop').offsetTop,visit:document.getElementById('visit').offsetTop})")
    SEG=[(22,24,0,160),(24,26.6,sec['feat']-40,sec['feat']+700),(26.6,30,sec['shop']+600,sec['shop']+1500)]
    ez=lambda x:x*x*(3-2*x)
    def yat(t):
        for a,bb,y0,y1 in SEG:
            if a<=t<bb:return y0+(y1-y0)*ez((t-a)/(bb-a))
        return None
    if STILLS:
        for i,t in enumerate([3,9,12.5,14,18.5,23,25.5,28.5,33]):
            y=yat(t);g.evaluate(f'frame({t},{y if y is not None else "undefined"})');g.wait_for_timeout(150);g.screenshot(path=f'st{i}.jpg',type='jpeg',quality=60)
    else:
        ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate',str(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-r',str(FPS),'video.mp4'],stdin=subprocess.PIPE)
        for i in range(round(T*FPS)):
            t=i/FPS;y=yat(t);g.evaluate(f'frame({t},{y if y is not None else "undefined"})');ff.stdin.write(g.screenshot(type='jpeg',quality=90))
        ff.stdin.close();ff.wait()
    b.close()
print('done',sec)
