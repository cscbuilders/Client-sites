import subprocess, os, json
from playwright.sync_api import sync_playwright
fps=30
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1080,'height':1920})
    pg.goto('file:///home/claude/vid/video.html'); pg.wait_for_timeout(1500)
    S=pg.evaluate('window.SCENES'); json.dump(S,open('scenes.json','w'))
    for i,(a,e) in enumerate(S):
        if i not in (1,2,3,4,5): continue
        tmp=f'scene{i}.tmp.mp4'
        ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate',str(fps),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-r',str(fps),tmp],stdin=subprocess.PIPE)
        f0=round(a*fps); f1=round(e*fps)
        for k in range(f0,f1):
            pg.evaluate(f'setT({k/fps})')
            ff.stdin.write(pg.screenshot(type='jpeg',quality=92))
        ff.stdin.close()
        if ff.wait()==0: os.rename(tmp,f'scene{i}.mp4')
    b.close()
print(S)
