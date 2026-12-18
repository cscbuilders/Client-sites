import numpy as np, wave, json
sr=44100
S=json.load(open('scenes.json')); T=S[-1][1]; N=int(sr*T)
def rd(f):
    w=wave.open(f); n=w.getnframes(); r=w.getframerate(); ch=w.getnchannels()
    x=np.frombuffer(w.readframes(n),'<i2').astype(np.float32)/32768
    if ch==2: x=x.reshape(-1,2).mean(1)
    if r!=sr: x=np.interp(np.arange(int(len(x)*sr/r))*r/sr,np.arange(len(x)),x)
    return x
vo=np.zeros(N)
for i,(a,e) in enumerate(S):
    x=rd(f'vo/{i+1}.wav'); s=int((a+0.5)*sr); vo[s:s+len(x)]+=x[:N-s]
vo*=0.89/np.abs(vo).max()
# soft ambient pad: slow warm chords, no melody
t=np.arange(N)/sr
hz=lambda m:440*2**((m-69)/12)
chords=[[43,55,59,62,66],[40,52,55,59,62],[36,48,55,60,64],[38,50,57,62,66]]  # Gmaj7, Em7, Cadd9, D
dur=8.0; pad=np.zeros(N)
for k in range(int(T/dur)+1):
    c=chords[k%4]; s=int(k*dur*sr); n=int((dur+3)*sr); e=min(N,s+n)
    if s>=N: break
    tt=np.arange(e-s)/sr
    env=np.minimum(1,tt/2.5)*np.clip((dur+3-tt)/3,0,1)
    seg=sum(np.sin(2*np.pi*hz(m)*tt+ j)*(0.6 if j==0 else 0.35)+0.08*np.sin(2*np.pi*hz(m)*2.003*tt) for j,m in enumerate(c))
    pad[s:e]+=seg*env
# gentle lowpass
from numpy.fft import rfft,irfft
F=rfft(pad); f=np.fft.rfftfreq(len(pad),1/sr); F*=1/(1+(f/900)**4); pad=irfft(F,len(pad))
pad/=np.abs(pad).max()
pad*=10**(-30/20)   # very low
fi=int(2*sr); pad[:fi]*=np.linspace(0,1,fi); pad[-int(3*sr):]*=np.linspace(1,0,int(3*sr))
# duck a bit more under voice
envv=np.convolve(np.abs(vo),np.ones(4410)/4410,'same'); duck=1-0.4*np.clip(envv*20,0,1)
mix=vo+pad*duck
mix/=max(1,np.abs(mix).max()/0.95)
st=np.stack([mix,mix],1)
with wave.open('mix.wav','wb') as w:
    w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((st*32767).astype('<i2').tobytes())
