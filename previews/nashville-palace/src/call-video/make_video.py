# Times the scenes, mixes the music bed (music.wav) (plus narration from vo/N.wav when present),
# and renders call.mp4 (1920x1080, 30 fps) with ffmpeg.
# Run from this folder after build_slides.py: python3 make_video.py
import json, os, glob, subprocess, wave
import numpy as np

sr = 44100; FPS = 30; XF = 0.8
MUSIC_GAIN = 10 ** (-20 / 20)   # very low bed under the voice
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
# Music bed: music.wav from compose_music.py (original bluegrass-gospel instrumental,
# no vocals), kept very low, faded in and out, and ducked further under the narration.
N = int(sr * T)
w = wave.open('music.wav'); mr = w.getframerate(); mc = w.getnchannels()
m = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32).reshape(-1, mc) / 32768
if mc == 1: m = np.repeat(m, 2, 1)
assert mr == sr
if len(m) < N: m = np.concatenate([m] * (N // len(m) + 1))
music = m[:N] * MUSIC_GAIN
fi = int(2 * sr); music[:fi] *= np.linspace(0, 1, fi)[:, None]; fo = int(5 * sr); music[-fo:] *= np.linspace(1, 0, fo)[:, None]

v = np.zeros(N)
for i, x in enumerate(vo):
    if x is None: continue
    s0 = int((starts[i] + 0.6) * sr); e = min(N, s0 + len(x)); v[s0:e] += x[:e - s0]
if np.abs(v).max() > 0:
    v *= .89 / np.abs(v).max()
    envv = np.convolve(np.abs(v), np.ones(4410) / 4410, 'same'); music *= (1 - .45 * np.clip(envv * 20, 0, 1))[:, None]
mix = v[:, None] + music
mix /= max(1, np.abs(mix).max() / .95)
with wave.open('mix.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr)
    w.writeframes((mix * 32767).astype('<i2').tobytes())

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
