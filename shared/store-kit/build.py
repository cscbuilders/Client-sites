import json,base64,io,sys,os
from PIL import Image
from playwright.sync_api import sync_playwright
K=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,K)
from clients import F
A=K+'/brand/';GJ=json.load(open(K+'/../../previews/losers/src/garments.json'));GJ={k:v for k,v in GJ.items() if 'longsleeve' not in k}
R=lambda p:open(os.path.join(K,p)).read()
def uri(im,f):
    b=io.BytesIO();im.save(b,'PNG') if f=='png' else im.save(b,'JPEG',quality=80,progressive=True)
    return f'data:image/{f};base64,'+base64.b64encode(b.getvalue()).decode()
def brand(c,f):
    o={}
    for k,v in f['logos'].items():
        i=Image.open(A+'L/'+v+'.png').convert('RGBA');i.thumbnail((760,760));o[k]={'u':uri(i,'png'),'r':round(i.height/i.width,4)}
    if f.get('eng'):
        s=Image.open(A+'L/'+f['eng']+'.png').convert('RGBA')
        if c=='pr':
            import numpy as np
            a=np.array(s);lum=a[...,:3]@np.array([.3,.59,.11]);yel=(a[...,0]>200)&(a[...,1]>150);dk=a[int(a.shape[0]*.84):,:,3]
            m=np.where(yel,a[...,3],0);m[int(a.shape[0]*.84):]=dk;hot=(a[...,0]>120)&(a[...,1]<70);h=a.shape[0];m[int(h*.42):int(h*.83),:int(a.shape[1]*.36)]=np.where(hot,a[...,3],0)[int(h*.42):int(h*.83),:int(a.shape[1]*.36)];al=Image.fromarray(m.astype('uint8'))
        else: al=s.getchannel('A')
        for n,col in (('engL',(233,230,222)),('engC',(224,161,92))):
            i=Image.new('RGBA',s.size,col+(0,));i.putalpha(al);i.thumbnail((600,600));o[n]={'u':uri(i,'png'),'r':round(i.height/i.width,4)}
    if f['cover']:
        i=Image.open(A+f['cover']).convert('RGB');i.thumbnail((1500,1100));o['cover']={'u':uri(i,'jpeg')}
    else: o['cover']={'u':uri(Image.new('RGBA',(2,2),(0,0,0,0)),'png')}
    if f.get('stock'):
        i=Image.open(A+f['stock']).convert('RGB');i.thumbnail((1200,900));o['stock']={'u':uri(i,'jpeg')}
    return o
def css(f):
    s=''
    for n in 'abc':
        sel=':root' if n=='a' else f':root[data-look={n}]'
        d=dict(f[n]);sc=d.pop('scheme');s+=sel+'{color-scheme:'+sc+';'+';'.join(f'--{k}:{v}' for k,v in d.items())+(f";--fh:{f['fh']};--hw:{f['hw']};--ht:{f.get('ht','none')};--rad:{f.get('rad','999px')};--coverpos:{f.get('coverpos','center')};{f['sheet']}" if n=='a' else '')+'}\n'
    return s
def make(c,tm):
    f=F[c];h=R('template.html')
    for k,v in {'__LOOKS__':css(f),'__CSS__':f.get('css',''),'__TITLE__':f['title'].replace('&','&amp;'),'__SLUG__':f['slug'],'__FONTS__':f['fonts'].replace('&','&amp;'),'__LIB__':R('lib.js').replace('__TM__',json.dumps(tm,ensure_ascii=False))+R('icons.js')+R('mock.js'),'__ART__':R('stores/_pre.js')+R(f'stores/{c}.js'),'__IMGS__':json.dumps(GJ),'__BRAND__':json.dumps(brand(c,f))}.items(): h=h.replace(k,v)
    return h
MEAS='''async(keys)=>{const c=document.createElement('canvas').getContext('2d');const o={};const fs=[...new Set(keys.map(k=>k.split('|')[0]))];await Promise.all(fs.map(f=>document.fonts.load(f.replace('$','100px'),'ABCabc123&')));for(const k of keys){const i=k.indexOf('|');c.font=k.slice(0,i).replace('$','100px');c.textAlign='center';const m=c.measureText(k.slice(i+1)),l=m.actualBoundingBoxLeft,r=m.actualBoundingBoxRight;o[k]=[+(l+r).toFixed(1),+m.actualBoundingBoxAscent.toFixed(1),+Math.max(0,m.actualBoundingBoxDescent).toFixed(1),+((r-l)/2).toFixed(1),+m.width.toFixed(1)]}return [o,fs.map(f=>[f,document.fonts.check(f.replace('$','100px'))])]}'''
def run(cs,out):
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        for c in cs:
            f=F[c];d=os.path.abspath(f'{out}/{f["slug"]}');os.makedirs(d,exist_ok=True);tmf=f'/tmp/{c}.tm.json';tm={}
            g=b.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)))
            open(d+'/index.html','w').write(make(c,tm));g.goto('file://'+d+'/index.html');g.wait_for_timeout(900)
            if er: print(c,'ERR',er[:3]);g.close();continue
            keys=g.evaluate("()=>{for(const k in __ART)for(const i of ['#ffffff','#141414'])__ART[k](i,'#cc2222');return Object.keys(__need)}")
            tm,ok=g.evaluate(MEAS,keys);json.dump(tm,open(tmf,'w'),ensure_ascii=False,indent=0)
            open(d+'/index.html','w').write(make(c,tm));print(c,len(keys),'lines measured',[x for x in ok if not x[1]],os.path.getsize(d+'/index.html')//1024,'KB');g.close()
        b.close()
if __name__=='__main__': run(sys.argv[2:] or list(F),sys.argv[1])
