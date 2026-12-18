import base64,io,json,sys
from PIL import Image
V={
'db':dict(NAME="RILEY GREEN'S DUCK BLIND",SHORT='DUCK BLIND',ACC='#5fae3e',ACCINK='#0e1a0a',logo='db_logo.png',slug='duck-blind',LB='rgba(8,14,6,.78)'),
'lo':dict(NAME='LOSERS BAR &amp; GRILL',SHORT='LOSERS',ACC='#f5d90a',ACCINK='#141210',logo='/home/claude/client-sites/previews/losers/img/losers-logo.png',slug='losers',LB='rgba(10,8,8,.72)'),
'np':dict(NAME='NASHVILLE PALACE',SHORT='THE PALACE',ACC='#e3b04b',ACCINK='#2a0a0c',logo='np_logo.png',slug='nashville-palace',LB='#f6efe2'),
}
num=dict(WK='10,000',YR='520,000',M20='$1.04M',M10='$2.08M',M2='$10.4M',FOOT='520,000 guests a year × share who buy × $40 · zero inventory, made and shipped by American Stock')
def u(q,fmt='JPEG',mx=1920):
    i=Image.open(q).convert('RGBA' if fmt=='PNG' else 'RGB');i.thumbnail((mx,mx));b=io.BytesIO();i.save(b,fmt,**({'quality':90} if fmt=='JPEG' else {}));return f'data:image/{fmt.lower()};base64,'+base64.b64encode(b.getvalue()).decode()
t=open('p.tpl.html').read()
Q={k:u(f'{k}.jpg') for k in ['q1','q2','q3','q5']}
for k,v in V.items():
    h=t
    for a,b in {**v,**num}.items(): h=h.replace(f'__{a}__',b)
    for q,d in Q.items(): h=h.replace(f'__{q.upper()}__',d)
    h=h.replace('__LOGO__',u(v['logo'],'PNG',1000))
    open(f'p_{k}.html','w').write(h)
print('ok')
