# Writes an original bluegrass-gospel instrumental (no vocals) as music.mid and renders
# music.wav with FluidSynth and the FluidR3 GM soundfont (MIT license).
# Fiddle melody, banjo forward rolls, boom-chuck guitar, upright bass. Key of G, ~100 bpm.
# Needs: apt-get install fluidsynth fluid-soundfont-gm ; pip install mido
import random, subprocess
import mido

random.seed(7)
BPM = 100; TPB = 480
mid = mido.MidiFile(ticks_per_beat=TPB)
B = 4 * TPB  # one bar

NOTE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def n(s):  # 'F#4' -> midi
    acc = 1 if '#' in s else 0
    return 12 * (int(s[-1]) + 1) + NOTE[s[0]] + acc

CH = {'G': [n('G2'), n('G3'), n('B3'), n('D4')], 'C': [n('C3'), n('G3'), n('C4'), n('E4')],
      'D': [n('D3'), n('F#3'), n('A3'), n('D4')]}
FIFTH = {'G': n('D2'), 'C': n('G2'), 'D': n('A2')}

verse = 'G G C G G G D D G G C G G D G G'.split()
chorus = 'C C G G G G D D G G C G G D G G'.split()
form = verse + chorus  # 32 bars

mel_v = [[('D4', 1), ('G4', 1), ('B4', 2)], [('B4', 1), ('A4', 1), ('G4', 1), ('B4', 1)],
         [('C5', 2), ('E5', 1), ('C5', 1)], [('B4', 3), ('G4', 1)],
         [('D4', 1), ('G4', 1), ('B4', 1), ('D5', 1)], [('D5', 2), ('B4', 1), ('G4', 1)],
         [('A4', 2), ('F#4', 1), ('A4', 1)], [('A4', 4)],
         [('D4', 1), ('G4', 1), ('B4', 2)], [('B4', 1), ('D5', 1), ('E5', 1), ('D5', 1)],
         [('E5', 2), ('G5', 1), ('E5', 1)], [('D5', 3), ('B4', 1)],
         [('B4', 1), ('A4', 1), ('G4', 1), ('B4', 1)], [('A4', 2), ('F#4', 1), ('A4', 1)],
         [('G4', 4)], [('G4', 3), ('D4', 1)]]
mel_c = [[('E5', 2), ('E5', 1), ('D5', 1)], [('C5', 2), ('E5', 2)],
         [('D5', 2), ('B4', 1), ('G4', 1)], [('B4', 4)],
         [('B4', 1), ('D5', 1), ('G5', 2)], [('E5', 1), ('D5', 1), ('B4', 2)],
         [('A4', 2), ('B4', 1), ('C5', 1)], [('A4', 3), ('D4', 1)],
         [('G4', 1), ('B4', 1), ('D5', 2)], [('D5', 1), ('E5', 1), ('D5', 1), ('B4', 1)],
         [('C5', 2), ('E5', 1), ('G5', 1)], [('D5', 3), ('B4', 1)],
         [('B4', 1), ('A4', 1), ('G4', 1), ('B4', 1)], [('A4', 2), ('F#4', 1), ('A4', 1)],
         [('G4', 4)], [('G4', 3), None]]
melody = mel_v + mel_c

ev = {k: [] for k in ('fiddle', 'banjo', 'gtr', 'bass')}
def add(track, t, note, dur, vel):
    j = random.randint(-12, 12) if track != 'bass' else random.randint(-6, 6)
    t = max(0, int(t + j)); vel = max(20, min(127, int(vel + random.randint(-8, 8))))
    ev[track].append((t, note, dur, vel))

def section(t0, bars, fiddle='lead', banjo=70, gtr=62, bass=88):
    for b, ch in enumerate(bars):
        t = t0 + b * B; c = CH[ch]
        # upright bass: root on 1, fifth on 3, walk up into the next change
        nxt = bars[b + 1] if b + 1 < len(bars) else 'G'
        add('bass', t, c[0], int(TPB * .9), bass)
        if nxt != ch and b % 2 == 1:
            step = 2 if CH[nxt][0] > c[0] else -1
            add('bass', t + 2 * TPB, c[0] + 4, int(TPB * .9), bass - 8)
            add('bass', t + 3 * TPB, CH[nxt][0] - step, int(TPB * .9), bass - 8)
        else:
            add('bass', t + 2 * TPB, FIFTH[ch], int(TPB * .9), bass - 6)
        # guitar boom-chuck: bass note, strum, bass note, strum
        for beat in range(4):
            tt = t + beat * TPB
            if beat % 2 == 0:
                add('gtr', tt, c[0] + 12 if beat == 0 else FIFTH[ch] + 12, int(TPB * .8), gtr + 6)
            else:
                for k, m in enumerate(c[1:] + [c[1] + 12]):
                    add('gtr', tt + k * 14, m, int(TPB * .45), gtr - 4)
        # banjo forward roll in eighths, with the 5th-string G drone
        if banjo:
            roll = [1, 2, 3, 1, 2, 3, 1, 'g']
            for k, r in enumerate(roll):
                m = n('G4') if r == 'g' else c[r] + (12 if r == 3 and ch != 'G' else 0)
                add('banjo', t + k * TPB // 2, m, TPB // 2, banjo - (0 if k % 3 == 0 else 10))
        # fiddle
        if fiddle == 'lead':
            tt = t
            for item in melody[b]:
                if item is None: continue
                note, d = item
                add('fiddle', tt, n(note), int(d * TPB * 1.02), 84)
                tt += d * TPB
        elif fiddle == 'pad':  # soft long chord tones under the banjo break
            add('fiddle', t, c[2] + 12, int(B * 1.0), 52)

t = 0
# intro: 4 bars of banjo and guitar, fiddle comes in on the pickup
section(t, ['G', 'G', 'D', 'G'], fiddle=None, banjo=74); t += 4 * B
section(t, form, fiddle='lead'); t += 32 * B
section(t, form, fiddle='pad', banjo=86); t += 32 * B
section(t, form, fiddle='lead', banjo=64); t += 32 * B
# ending: G chord ring-out
for m in CH['G']:
    add('gtr', t + random.randint(0, 40), m, 3 * B, 70)
add('bass', t, n('G2'), 2 * B, 90); add('fiddle', t, n('G4'), 2 * B, 76); add('banjo', t, n('G4'), B, 70)

PROG = {'fiddle': (0, 110), 'banjo': (1, 105), 'gtr': (2, 25), 'bass': (3, 32)}
PAN = {'fiddle': 74, 'banjo': 44, 'gtr': 58, 'bass': 64}
meta = mido.MidiTrack(); mid.tracks.append(meta)
meta.append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(BPM)))
for name, (chn, prog) in PROG.items():
    tr = mido.MidiTrack(); mid.tracks.append(tr)
    msgs = [(0, mido.Message('program_change', channel=chn, program=prog)),
            (0, mido.Message('control_change', channel=chn, control=10, value=PAN[name])),
            (0, mido.Message('control_change', channel=chn, control=91, value=50)),
            (0, mido.Message('control_change', channel=chn, control=7, value=100))]
    for (tt, note, d, v) in ev[name]:
        msgs.append((tt, mido.Message('note_on', channel=chn, note=note, velocity=v)))
        msgs.append((tt + d, mido.Message('note_off', channel=chn, note=note, velocity=0)))
    msgs.sort(key=lambda x: (x[0], x[1].type == 'note_on'))
    last = 0
    for tt, m in msgs:
        tr.append(m.copy(time=tt - last)); last = tt
mid.save('music.mid')
print('length %.1fs' % mid.length)
subprocess.run(['fluidsynth', '-ni', '-g', '0.6', '-r', '44100', '-F', 'music_raw.wav',
                '/usr/share/sounds/sf2/FluidR3_GM.sf2', 'music.mid'], check=True,
               stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
# gentle polish: cut rumble, soften the top, light compression
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'music_raw.wav', '-af',
                'highpass=f=60,lowpass=f=9000,acompressor=threshold=-18dB:ratio=2.5:attack=20:release=250,loudnorm=I=-16',
                '-ar', '44100', 'music.wav'], check=True)
print('wrote music.wav')
