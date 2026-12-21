# Times the scenes, makes the music bed (plus narration from vo/N.wav when present),
# and renders call.mp4 (1920x1080, 30 fps) with ffmpeg.
# Run from this folder after build_slides.py: python3 make_video.py
import json, os, glob, subprocess, wave
import numpy as np

sr = 44100; FPS = 30; XF = 0.8
S = json.load(open('script.json'))
slides = sorted(glob.glob('slides/*.png'))
assert len(slides) == len(S)


def rd(f):
    w = wave.open(f); n = w.getnframes(); r = w.getframerate(); ch = w.getnchannels(); sw = w.getsampwidth()
    x = np.frombuffer(w.readframes(n), '<i2' if sw == 2 else '<i4').astype(np.float32) / (32768 if sw == 2 else 2 ** 31)
    if ch == 2: x = x.reshape(-1, 2).mean(1)
    if r != sr: x = np.interp(np.arange(int(len(x) * sr / r)) * r / sr, np.arange(len(x)), x)
    return x


vo = [rd(f'vo/{i+1}.wav') if os.path.exists(f'vo/{i+1}.wav') else None for i in range(len(S))]
dur = []
for i, s in enumerate(S):
    words = len(s['say'].split())
    d = max(6.0, words / 2.5 + 2.0)          # time to read the slide
    if vo[i] is not None: d = max(5.0, len(vo[i]) / sr + 1.4)
    if i == 0: d = max(d, 6.5)
    dur.append(round(d, 2))
starts = [0.0]
for d in dur[:-1]: starts.append(starts[-1] + d - XF)
T = starts[-1] + dur[-1]
json.dump([[a, a + d] for a, d in zip(starts, dur)], open('scenes.json', 'w'))
print('total %.1fs' % T)

# ---- audio -------------------------------------------------------------
N = int(sr * T); t = np.arange(N) / sr
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
# warm pad: G, Em, C, D
chords = [[43, 55, 59, 62], [40, 52, 55, 59], [36, 48, 55, 60], [38, 50, 57, 62]]
bar = 4.0; pad = np.zeros(N)
for k in range(int(T / bar) + 2):
    c = chords[(k // 2) % 4]; s0 = int(k * bar * sr)
    if s0 >= N: break
    e = min(N, s0 + int((bar + 2) * sr)); tt = np.arange(e - s0) / sr
    env = np.minimum(1, tt / 1.2) * np.clip((bar + 2 - tt) / 2, 0, 1)
    pad[s0:e] += sum(np.sin(2 * np.pi * hz(m) * tt) * (.5 if j == 0 else .3) for j, m in enumerate(c)) * env
F = np.fft.rfft(pad); f = np.fft.rfftfreq(N, 1 / sr); F *= 1 / (1 + (f / 700) ** 4); pad = np.fft.irfft(F, N)
pad /= np.abs(pad).max()


def pluck(m, length=1.6):  # Karplus-Strong string, soft
    p = int(sr / hz(m)); n = int(length * sr)
    buf = np.random.RandomState(m).uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]; buf[i % p] = .996 * .5 * (buf[i % p] + buf[(i + 1) % p])
    return out * np.exp(-np.arange(n) / sr * 1.8)


cache = {}
gtr = np.zeros(N); beat = 60 / 84  # a slow two-step feel
patterns = {0: [55, 59, 62, 59], 1: [52, 55, 59, 55], 2: [48, 55, 60, 55], 3: [50, 57, 62, 57]}
bass = {0: 43, 1: 40, 2: 36, 3: 38}
k = 0; tcur = 1.5
while tcur < T - 3:
    ci = int(tcur // (2 * bar)) % 4
    notes = [bass[ci], patterns[ci][k % 4]] if k % 2 == 0 else [patterns[ci][k % 4]]
    for n_ in notes:
        if n_ not in cache: cache[n_] = pluck(n_)
        x = cache[n_] * (.9 if n_ < 47 else .45); s0 = int(tcur * sr); e = min(N, s0 + len(x)); gtr[s0:e] += x[:e - s0]
    k += 1; tcur += beat
gtr /= np.abs(gtr).max()

music = pad * 10 ** (-23 / 20) + gtr * 10 ** (-21 / 20)
fi = int(2 * sr); music[:fi] *= np.linspace(0, 1, fi); fo = int(4 * sr); music[-fo:] *= np.linspace(1, 0, fo)

v = np.zeros(N)
for i, x in enumerate(vo):
    if x is None: continue
    s0 = int((starts[i] + 0.6) * sr); e = min(N, s0 + len(x)); v[s0:e] += x[:e - s0]
if np.abs(v).max() > 0:
    v *= .89 / np.abs(v).max()
    envv = np.convolve(np.abs(v), np.ones(4410) / 4410, 'same'); music *= 1 - .55 * np.clip(envv * 20, 0, 1)
mix = v + music
mix /= max(1, np.abs(mix).max() / .95)
with wave.open('mix.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr)
    w.writeframes((np.stack([mix, mix], 1) * 32767).astype('<i2').tobytes())

# ---- video -------------------------------------------------------------
inp = []; fc = []
for i, (p, d) in enumerate(zip(slides, dur)):
    fr = int(round(d * FPS))
    inp += ['-i', p]
    zin = (i % 2 == 0)  # alternate slow push in / pull out
    r = 0.045 / fr
    z = f"1+{r:.6f}*on" if zin else f"1.045-{r:.6f}*on"
    fc.append(f"[{i}:v]scale=3840:2160,zoompan=z='{z}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={fr}:s=1920x1080:fps={FPS},setsar=1,format=yuv420p[v{i}]")
last = 'v0'; off = 0.0
for i in range(1, len(slides)):
    off += dur[i - 1] - XF
    fc.append(f"[{last}][v{i}]xfade=transition=fade:duration={XF}:offset={off:.3f}[x{i}]"); last = f'x{i}'
fc.append(f"[{last}]fade=t=in:st=0:d=0.8,fade=t=out:st={T-1.2:.2f}:d=1.2[vout]")
cmd = ['ffmpeg', '-y', '-loglevel', 'error'] + inp + ['-i', 'mix.wav', '-filter_complex', ';'.join(fc),
       '-map', '[vout]', '-map', f'{len(slides)}:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '21',
       '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', '-shortest', 'call.mp4']
subprocess.run(cmd, check=True)
print('wrote call.mp4')
