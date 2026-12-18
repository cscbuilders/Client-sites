import subprocess,os
from playwright.sync_api import sync_playwright
fps=30;ease=lambda t:t*t*(3-2*t)
out='now.mp4';tmp='now.part.mp4'
ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate',str(fps),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p',tmp],stdin=subprocess.PIPE)
def run(g,dur,y0,y1):
    n=round(dur*fps)
    for k in range(n):
        y=y0+(y1-y0)*ease(k/max(1,n-1));g.evaluate(f'scrollTo(0,{y:.1f})');ff.stdin.write(g.screenshot(type='jpeg',quality=88))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    g=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True)
    g.goto('https://mwthisbar.com/',wait_until='domcontentloaded',timeout=60000);g.wait_for_timeout(5000)
    run(g,2.5,0,60)
    g.mouse.click(335,82);g.wait_for_timeout(1300)
    run(g,3.5,60,60)
    g.goto('https://shop.mwthisbar.com/collections/all',wait_until='domcontentloaded',timeout=60000);g.wait_for_timeout(4000)
    for y in range(0,3000,500):g.evaluate(f'scrollTo(0,{y})');g.wait_for_timeout(150)
    run(g,7.5,0,2300)
    g.goto('https://shop.mwthisbar.com/collections/all?page=2',wait_until='domcontentloaded',timeout=60000);g.wait_for_timeout(4000)
    for y in range(0,3000,500):g.evaluate(f'scrollTo(0,{y})');g.wait_for_timeout(150)
    sy=g.evaluate("(()=>{const e=[...document.querySelectorAll('span,div,p')].find(x=>x.children.length==0&&/^\\s*Sold out\\s*$/i.test(x.textContent)&&x.getBoundingClientRect().height>0);return e?Math.max(0,e.getBoundingClientRect().top+scrollY-420):1200})()")
    print('soldout y',sy)
    run(g,6.5,max(0,sy-700),sy)
    b.close()
ff.stdin.close()
if ff.wait()==0: os.rename(tmp,out);print('ok')
