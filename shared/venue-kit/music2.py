import numpy as np, wave
sr=44100;dur=70.0;bpm=88;b=60/bpm;N=int(sr*dur);L=np.zeros(N);R=np.zeros(N)
rng=np.random.default_rng(5)
def tone(f,l,dec,h=6,br=.65):
    t=np.arange(int(sr*l))/sr;s=sum(np.sin(2*np.pi*f*k*t)*(br**k)*np.exp(-t*dec*(1+k*.35)) for k in range(1,h+1));return s*np.minimum(1,t/.003)
mid=lambda m:440*2**((m-69)/12)
def add(x,t,g=1,pan=0):
    i=int(t*sr)
    if i>=N:return
    e=min(N,i+len(x));L[i:e]+=x[:e-i]*g*(1-pan);R[i:e]+=x[:e-i]*g*(1+pan)
prog=[[40,52,55,59,64],[36,52,55,60,64],[43,55,59,62,67],[38,54,57,62,66]] # Em C G D
t=0.;bar=0;cache={}
def ct(m,l,d,h=6,br=.65):
    k=(m,l,d,h,br)
    if k not in cache:cache[k]=tone(mid(m),l,d,h,br)
    return cache[k]
while t<dur:
    ch=prog[bar%4]
    add(ct(ch[0]-12+12,1.6,1.6,4,.5),t,.5);add(ct(ch[0],1.0,2.2,4,.5),t+2.5*b,.35)
    for e in range(8):  # muted 8th-note picking, alternating strings
        m=ch[1+(e%4)];add(ct(m,.35,9,7,.62),t+e*b/2+rng.uniform(0,.008),.14*(1.2 if e%2==0 else .8),pan=(-.4 if e%2 else .4))
    if bar%2==1: add(ct(ch[4]+12,1.8,1.2,5,.55),t+3.5*b,.10,pan=.2)  # little lead note
    for q in range(4):
        tq=t+q*b;ln=int(sr*.2);tk=np.arange(ln)/sr
        if q in(0,2):add(np.sin(2*np.pi*(55+70*np.exp(-tk*25))*tk)*np.exp(-tk*14),tq,.45)
        else:add(rng.standard_normal(int(sr*.05))*np.exp(-np.arange(int(sr*.05))/sr*120),tq,.10)
        add(rng.standard_normal(int(sr*.03))*np.exp(-np.arange(int(sr*.03))/sr*160),tq+b/2,.035)
    t+=4*b;bar+=1
def verb(x):
    y=x.copy()
    for d,g in ((0.031,.35),(0.047,.3),(0.071,.25),(0.113,.2),(0.167,.15)):
        k=int(d*sr);y[k:]+=x[:-k]*g
    return y
L=verb(L);R=verb(R)
# warm lowpass
k=np.ones(6)/6;L=np.convolve(L,k,'same');R=np.convolve(R,k,'same')
tt=np.arange(N)/sr;env=np.clip(np.minimum(tt/2.0,(dur-tt)/3.0),0,1)
# dip the music a little around the slogan beat (19.6-23.4)
env*=1-0.5*np.clip(1-np.abs(tt-21.5)/2.2,0,1)
L*=env;R*=env;m=max(np.abs(L).max(),np.abs(R).max());L/=m;R/=m
d=(np.stack([L,R],1)*0.9*32767).astype(np.int16);w=wave.open('/home/claude/chg/vid/music.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes(d.tobytes());w.close();print('ok')
