"""Cinematic pass for the CSHQ merch preview.
Run after build.py:  python3 cinematic.py ../index.html
Keeps every word and section; swaps the stylesheet, dedupes logo art into
<symbol>s (smaller page), adds the raised-logo light filter, the logo sheen
mask, the Front/Back flip and the motion script."""
import re, sys, os
here=os.path.dirname(os.path.abspath(__file__))
path=sys.argv[1] if len(sys.argv)>1 else os.path.join(here,'..','index.html')
h=open(path).read()
if 'id="raise"' in h:  # page already has the cinematic layer: refresh style, motion lib and script only
    css=open(os.path.join(here,'cinematic.css')).read(); js=open(os.path.join(here,'cinematic.js')).read()
    head='<style>'+css+'</style><script>document.documentElement.classList.add("js")</script><script src="https://cdn.jsdelivr.net/npm/motion@11.11.13/dist/motion.js" defer></script>'
    h=re.sub(r'<style>.*?</style><script>document\.documentElement\.classList\.add\("js"\)</script>(<script src="https://cdn\.jsdelivr[^"]*" defer></script>)?',lambda m:head,h,count=1,flags=re.S)
    h=re.sub(r'<script>(\(\(\)=>\{\nconst items|document\.addEventListener\(\'DOMContentLoaded\').*?</script>(?=\s*</body>)',lambda m:'<script>'+js+'</script>',h,count=1,flags=re.S)
    h=h.replace('stop-opacity=".35"','stop-opacity=".5"').replace('stop-color="#fffaf0" stop-opacity=".9"','stop-color="#fffaf0" stop-opacity="1"')
    open(path,'w').write(h); print('refreshed cinematic layer, bytes:',len(h)); sys.exit()
css=open(os.path.join(here,'cinematic.css')).read()
js=open(os.path.join(here,'cinematic.js')).read()

h=re.sub(r'<style>.*?</style>',lambda m:'<style>'+css+'</style><script>document.documentElement.classList.add("js")</script><script src="https://cdn.jsdelivr.net/npm/motion@11.11.13/dist/motion.js" defer></script>',h,count=1,flags=re.S)

pat=re.compile(r'<image href="(data:image/(?:png|jpeg);base64,[A-Za-z0-9+/=]+)" x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)" preserveAspectRatio="none"/>')
ids={}; n=[0]
def glint(x,y,w,h):
    r=max(5,min(w,h)*.13); gx=x+w*.9; gy=y+h*.1
    return (f'<path class="glint" d="M{gx:.1f},{gy-r:.1f} Q{gx:.1f},{gy:.1f} {gx+r:.1f},{gy:.1f} Q{gx:.1f},{gy:.1f} {gx:.1f},{gy+r:.1f} '
            f'Q{gx:.1f},{gy:.1f} {gx-r:.1f},{gy:.1f} Q{gx:.1f},{gy:.1f} {gx:.1f},{gy-r:.1f}Z"/>')
def rep(m):
    d,x,y,w,hh=m.groups()
    if d not in ids: ids[d]=f'lg{len(ids)}'
    k=ids[d]; n[0]+=1; mid=f'm{n[0]}'; W=float(w)
    return (f'<use href="#{k}" x="{x}" y="{y}" width="{w}" height="{hh}" filter="url(#raise)"/>'
            f'<mask id="{mid}" maskUnits="userSpaceOnUse" style="mask-type:alpha"><use href="#{k}" x="{x}" y="{y}" width="{w}" height="{hh}"/></mask>'
            f'<g mask="url(#{mid})" style="mix-blend-mode:screen"><rect class="sheen{' photo' if d.startswith('data:image/jpeg') else ''}" x="{float(x)-2*W:.1f}" y="{y}" width="{3*W:.1f}" height="{hh}" fill="url(#sheenG)"/></g>'+glint(float(x),float(y),W,float(hh)))
h=pat.sub(rep,h)

defs=''.join(f'<symbol id="{k}" viewBox="0 0 100 100" preserveAspectRatio="none"><image href="{d}" width="100" height="100" preserveAspectRatio="none"/></symbol>' for d,k in ids.items())
defs+=('<linearGradient id="sheenG" x1="0" y1="0" x2="1" y2=".35">'
 '<stop offset=".40" stop-color="#fff" stop-opacity="0"/><stop offset=".47" stop-color="#ffe9a8" stop-opacity=".5"/>'
 '<stop offset=".5" stop-color="#fffaf0" stop-opacity="1"/><stop offset=".53" stop-color="#ffe9a8" stop-opacity=".5"/>'
 '<stop offset=".60" stop-color="#fff" stop-opacity="0"/></linearGradient>'
 '<filter id="raise" x="-8%" y="-8%" width="116%" height="124%" color-interpolation-filters="sRGB">'
 '<feGaussianBlur in="SourceAlpha" stdDeviation="1.3" result="b"/>'
 '<feSpecularLighting in="b" surfaceScale="2.4" specularConstant="1" specularExponent="18" lighting-color="#fff1c8" result="s"><feDistantLight azimuth="240" elevation="50"/></feSpecularLighting>'
 '<feComposite in="s" in2="SourceAlpha" operator="in" result="sh"/>'
 '<feComposite in="SourceGraphic" in2="sh" operator="arithmetic" k2="1" k3=".5" result="lit"/>'
 '<feOffset in="SourceAlpha" dx=".6" dy="1.8" result="o"/><feGaussianBlur in="o" stdDeviation="1.4" result="ob"/>'
 '<feFlood flood-color="#000" flood-opacity=".5"/><feComposite in2="ob" operator="in" result="shadow"/>'
 '<feMerge><feMergeNode in="shadow"/><feMergeNode in="lit"/></feMerge></filter>')
h=h.replace('<defs>',' <defs>'+defs,1).replace(' <defs>','<defs>',1)

h=re.sub(r'<script>document\.querySelectorAll\(\'\.item\'\).*?</script>',lambda m:'<script>'+js+'</script>',h,count=1,flags=re.S)
h=re.sub(r'<meta name="claude:[^>]*>','',h)
open(path,'w').write(h)
print('logos deduped:',len(ids),'uses:',n[0],'bytes:',len(h))
