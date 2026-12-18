import subprocess,os,sys
from playwright.sync_api import sync_playwright
fps=30;ease=lambda t:t*t*(3-2*t)
JOBS={'mic':('https://musicindustrycommunity.com/',[(0,3.6,0,420)],True),
'pal':('http://localhost:8765/nashville-palace/',[(0,5.1,0,700)],False),
'mer':('http://localhost:8765/cshq-merch/',None,False)}
k=sys.argv[1];url,segs,prox=JOBS[k];out=f'/home/claude/vid4/sc_{k}.mp4';tmp=out+'.part.mp4'
ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate',str(fps),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p',tmp],stdin=subprocess.PIPE)
with sync_playwright() as p:
    kw={'executable_path':'/usr/bin/google-chrome','args':['--no-sandbox']}
    if prox: kw['proxy']={'server':os.environ['HTTPS_PROXY']}
    b=p.chromium.launch(**kw)
    c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True,ignore_https_errors=True)
    g=c.new_page();g.goto(url,timeout=60000);g.wait_for_timeout(4000)
    try:
        g.get_by_text('Preview without joining').click(timeout=3000);g.wait_for_timeout(800)
    except Exception as e: pass
    H=g.evaluate('document.documentElement.scrollHeight')
    for y in range(0,H,700): g.evaluate(f'scrollTo(0,{y})');g.wait_for_timeout(60)
    if segs is None:
        t=g.evaluate("(()=>{const e=document.querySelector('#shop,#grid,.grid');return e?Math.round(e.getBoundingClientRect().top+scrollY):1500})()")
        print('shop at',t,H);segs=[(0,9.4,t-40,t+1000)]
    for (a,bb,y0,y1) in segs:
        n=round((bb-a)*fps)
        for i in range(n):
            y=y0+(y1-y0)*ease(i/max(1,n-1));g.evaluate(f'scrollTo(0,{y:.1f})')
            ff.stdin.write(g.screenshot(type='jpeg',quality=90))
    b.close()
ff.stdin.close()
if ff.wait()==0: os.replace(tmp,out);print('ok',k)
