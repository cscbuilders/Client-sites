import numpy as np, wave
sr=44100;dur=80.0;bpm=104;beat=60/bpm;N=int(sr*dur);out=np.zeros(N)
def note(f,l=1.2,br=1.0):
    t=np.arange(int(sr*l))/sr;s=np.zeros_like(t)
    for h in range(1,9): s+=np.sin(2*np.pi*f*h*t)*(0.7**h)*np.exp(-t*(2.2+h*1.1))
    a=np.minimum(1,t/0.004);return s*a*br
cache={}
def pl(f,l=1.2):
    k=(round(f,2),l)
    if k not in cache: cache[k]=note(f,l)
    return cache[k]
def add(x,i):
    i=int(i)
    if i>=N: return
    e=min(N,i+len(x));out[i:e]+=x[:e-i]
mid=lambda m:440*2**((m-69)/12)
chords={'G':[43,55,59,62,67],'C':[48,55,60,64,67],'D':[50,57,62,66,69],'Em':[40,55,59,64,67]}
prog=['G','G','C','C','D','D','G','G','Em','Em','C','C','D','D','G','G']
rng=np.random.default_rng(3)
bar=0;t=0.6
while t<dur-2.5:
    ch=chords[prog[bar%len(prog)]]
    # boom on 1 and 3 (root, then fifth), chick strums on 2 and 4
    add(pl(mid(ch[0]),1.0)*0.55,t*sr);add(pl(mid(ch[1]),1.0)*0.45,(t+2*beat)*sr)
    for b in (1,3):
        for k,m in enumerate(ch[1:]): add(pl(mid(m),0.5)*0.16,(t+b*beat+k*0.012)*sr)
    # kick + snare + hat
    for b in range(4):
        tt=t+b*beat;ln=int(sr*.18);tk=np.arange(ln)/sr
        if b%2==0: add(np.sin(2*np.pi*(60+80*np.exp(-tk*30))*tk)*np.exp(-tk*18)*0.5,tt*sr)
        else: add(rng.standard_normal(ln)*np.exp(-tk*28)*0.18,tt*sr)
        h=int(sr*.04);add(rng.standard_normal(h)*np.exp(-np.arange(h)/sr*90)*0.05,(tt+beat/2)*sr)
    t+=4*beat;bar+=1
# rewind section 25-31: duck music
tt=np.arange(N)/sr;env=np.ones(N)
env*=np.clip(np.minimum(tt/1.0,(dur-tt)/2.0),0,1)
env*=1-0.75*np.clip(1-np.abs(tt-28)/3.2,0,1)
out*=env;out=out/np.max(np.abs(out))*0.8
# soft lowpass
k=np.ones(4)/4;out=np.convolve(out,k,mode='same')
d=(out*32767).astype(np.int16);w=wave.open('/home/claude/vid/music.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes(d.tobytes());w.close();print('ok')
