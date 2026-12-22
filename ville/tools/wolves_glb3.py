#!/usr/bin/env python3
"""Wolves Den Studio v3: real-scale (1 unit = 1 m) original models + procedural console faceplate texture.
Imports the helpers of wolves_glb.py. Original geometry only. Run: python3 ville/tools/wolves_glb3.py"""
import json, math, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import wolves_glb as W0
from wolves_glb import Model, Geo, place, rbox, lathe, cyl, knob, write_glb, OUT

TEX = os.path.join(os.path.dirname(__file__), '..', 'live', 'tex', 'wolves')
SL = 8.0                       # worksurface slope (deg)
N = 24; PITCH = 0.105; WING = 0.5
WST = N * PITCH; WS = WST + 2 * WING   # faceplate width 3.52
DS = 0.78                      # faceplate depth
CW_, CD_ = WS + 0.4, 1.06      # cabinet width / depth
BASE_Y = 0.86; BASE_Z = CD_ / 2 - 0.2   # front edge of faceplate (y,z)
IW = 3072; IH = int(round(IW * DS / WS))


def S(u, v, h=0.0):
    a = math.radians(SL)
    return (u, BASE_Y + v * math.sin(a) + h * math.cos(a), BASE_Z - v * math.cos(a) + h * math.sin(a))


def strip_u(k): return -WST / 2 + PITCH * (k + 0.5)
def wing_u(s): return s * (WST / 2 + WING / 2)

# row layout (distance v from the operator edge, metres) shared by texture and geometry
ROWS = {'gain': 0.745, 'hf': 0.69, 'hmf': 0.64, 'lmf': 0.59, 'lf': 0.54, 'pan': 0.475, 'mute': 0.405, 'solo': 0.365}
FADER_V0, FADER_V1 = 0.06, 0.32


def quad(w, d, uv=True):
    p = np.array([[-w / 2, 0, -d / 2], [w / 2, 0, -d / 2], [w / 2, 0, d / 2], [-w / 2, 0, d / 2]])
    n = np.tile([0, 1, 0], (4, 1)).astype(float)
    t = np.array([[0, 0], [1, 0], [1, 1], [0, 1]], dtype=float)
    i = np.array([[0, 2, 1], [0, 3, 2]], dtype=np.uint32)
    return Geo(p, n, t, i)


def draw_faceplate():
    img = Image.new('RGB', (IW, IH), (30, 32, 36))
    d = ImageDraw.Draw(img)
    f = ImageFont.load_default(size=11); f2 = ImageFont.load_default(size=9)
    pxm = IW / WS
    def X(u): return (u + WS / 2) * pxm
    def Y(v): return (1 - v / DS) * IH
    # brushed look: faint horizontal streaks
    rnd = np.random.RandomState(3)
    arr = np.array(img).astype(np.int16)
    arr += rnd.randint(-3, 4, (IH, 1, 1))
    img = Image.fromarray(np.clip(arr, 0, 255).astype('uint8')); d = ImageDraw.Draw(img)
    cols = {'hf': (196, 52, 44), 'hmf': (222, 150, 46), 'lmf': (58, 118, 190), 'lf': (66, 150, 92)}
    for k in range(N):
        u = strip_u(k); x0 = X(u - PITCH / 2); x1 = X(u + PITCH / 2)
        bg = (36, 38, 43) if k % 2 == 0 else (46, 49, 55)
        d.rectangle([x0 + 1, 0, x1 - 1, IH], fill=bg)
        d.line([x1, 0, x1, IH], fill=(14, 15, 17), width=2)
        if k % 4 == 3: d.line([x1 + 1, 0, x1 + 1, IH], fill=(170, 140, 80), width=2)
        # colour header band at the top (input) and numbers at the bottom
        d.rectangle([x0 + 3, Y(DS) + 2, x1 - 3, Y(DS) + 9], fill=cols[['hf', 'hmf', 'lmf', 'lf'][(k // 6) % 4]])
        # rings + labels for knob rows
        for key, lab in (('gain', 'GAIN'), ('pan', 'PAN'), ('hf', 'HF'), ('hmf', 'HMF'), ('lmf', 'LMF'), ('lf', 'LF')):
            cx, cy = X(u), Y(ROWS[key]); r = 0.0155 * pxm
            col = cols.get(key, (210, 205, 190))
            d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=col, width=2)
            for a in range(-135, 136, 45):
                ax, ay = math.sin(math.radians(a)), -math.cos(math.radians(a))
                d.line([cx + ax * r * 1.12, cy + ay * r * 1.12, cx + ax * r * 1.38, cy + ay * r * 1.38], fill=(215, 210, 195), width=1)
            tw = d.textlength(lab, font=f2); d.text((cx - tw / 2, cy + r * 1.45), lab, fill=(205, 200, 185), font=f2)
        # buttons
        for key, lab, c in (('solo', 'SOLO', (230, 170, 50)), ('mute', 'MUTE', (200, 60, 50))):
            cx, cy = X(u), Y(ROWS[key]); w = 0.036 * pxm / 2; h = 0.0085 * pxm
            d.rectangle([cx - w, cy - h, cx + w, cy + h], fill=c if (k + (key == 'mute')) % 5 == 0 else (24, 25, 28), outline=(200, 195, 180))
            tw = d.textlength(lab, font=f2); d.text((cx - tw / 2, cy + h + 1), lab, fill=(205, 200, 185), font=f2)
        # fader slot guide + dB scale
        sx = X(u + 0.026)
        for t in range(11):
            v = FADER_V0 + (FADER_V1 - FADER_V0) * t / 10; yy = Y(v)
            d.line([sx, yy, sx + (7 if t % 5 == 0 else 4), yy], fill=(215, 210, 195), width=1)
        for t, lab in ((0, '-'), (2, '10'), (5, '0'), (8, '10')):
            v = FADER_V0 + (FADER_V1 - FADER_V0) * t / 10
            d.text((sx + 9, Y(v) - 5), lab, fill=(205, 200, 185), font=f2)
        tw = d.textlength(str(k + 1), font=f); d.text((X(u) - tw / 2, Y(0.015) - 12), str(k + 1), fill=(240, 232, 210), font=f)
    # master wings
    for s in (-1, 1):
        uc = wing_u(s); x0 = X(uc - WING / 2); x1 = X(uc + WING / 2)
        d.rectangle([x0 + 2, 0, x1 - 2, IH], fill=(30, 31, 35))
        d.line([x0, 0, x0, IH], fill=(170, 140, 80), width=2); d.line([x1, 0, x1, IH], fill=(170, 140, 80), width=2)
        for gi in range(6):
            cx = X(uc + ((gi % 3) - 1) * 0.14); cy = Y(0.52 + (gi // 3) * 0.1); r = 0.0215 * pxm
            d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=(215, 150, 60), width=2)
        for bi in range(8):
            cx = X(uc + ((bi % 4) - 1.5) * 0.1); cy = Y(0.33 - (bi // 4) * 0.06); w = 0.03 * pxm / 2; h = 0.012 * pxm
            d.rectangle([cx - w, cy - h, cx + w, cy + h], fill=(224, 160, 56) if (bi + s) % 3 == 0 else (24, 25, 28), outline=(200, 195, 180))
        lab = 'MONITOR' if s < 0 else 'MASTER'; tw = d.textlength(lab, font=f); d.text((X(uc) - tw / 2, Y(0.70)), lab, fill=(215, 210, 195), font=f)
    img = img.filter(__import__('PIL.ImageFilter', fromlist=['x']).GaussianBlur(0.5))
    os.makedirs(TEX, exist_ok=True)
    img.save(os.path.join(TEX, 'faceplate_c.jpg'), quality=90)
    return os.path.getsize(os.path.join(TEX, 'faceplate_c.jpg'))


def build_console():
    m = Model('console')
    W, D = CW_, CD_
    m.box('steel_dark', (W - 0.3, 0.1, D - 0.3), (0, 0.05, 0), rad=0.01, bev=1)                 # recessed toe kick
    m.box('walnut_dark', (W - 0.34, 0.66, D - 0.12), (0, 0.43, -0.03), rad=0.02, bev=2)         # carcass core
    m.box('steel_dark', (W - 0.34, 0.5, 0.012), (0, 0.45, D / 2 - 0.085), rad=0.004, bev=1)     # dark metal front panel
    m.box('brass', (W - 0.5, 0.008, 0.01), (0, 0.72, D / 2 - 0.075), rad=0.003, bev=1)         # thin brass inlay line
    for sx in (-1, 1):                                                                           # walnut side cheeks + armrest wings
        m.box('walnut', (0.14, 0.86, D), (sx * (W / 2 - 0.07), 0.46, 0), rad=0.02, bev=3)
        m.box('walnut', (0.2, 0.06, 0.36), (sx * (W / 2 - 0.1), BASE_Y + 0.015, D / 2 - 0.1), rad=0.02, bev=3)
    m.box('walnut', (W - 0.28, 0.06, 0.26), (0, 0.835, D / 2 - 0.1), (-4, 0, 0), rad=0.022, bev=3)   # rounded armrest lip
    # faceplate (single UV-mapped plate; real printed detail comes from faceplate_c.jpg)
    fp = Geo(*[a for a in (lambda g: (g.p, g.n, g.uv, g.i))(quad(WS, DS))])
    # re-map plane to the exact uv convention: v=0 (image top) at the back edge
    p = fp.p.copy(); p[:, 2] = fp.p[:, 2]
    m.add('faceplate', Geo(p, fp.n, np.array([[0, 0], [1, 0], [1, 1], [0, 1]], float), fp.i), S(0, DS / 2, 0.0), (SL, 0, 0))
    m.box('strip_edge', (WS + 0.02, 0.03, 0.02), S(0, -0.004, -0.004), (SL, 0, 0), rad=0.004, bev=1)
    # faders: slot + cap
    for k in range(N):
        u = strip_u(k)
        m.box('slot_black', (0.004, 0.003, FADER_V1 - FADER_V0), S(u, (FADER_V0 + FADER_V1) / 2, 0.0015), (SL, 0, 0), rad=0.001, bev=0)
        pos = FADER_V0 + 0.04 + (((k * 37) % 11) / 10.0) * (FADER_V1 - FADER_V0 - 0.08)
        m.box('fader_cream', (0.0155, 0.013, 0.026), S(u, pos, 0.0075), (SL, 0, 0), rad=0.003, bev=1)
        m.box('slot_black', (0.0155, 0.0016, 0.003), S(u, pos, 0.0145), (SL, 0, 0), rad=0.0005, bev=0)
        for key, mat in (('gain', 'knob_cream'), ('pan', 'knob_cream'), ('hf', 'knob_red'), ('hmf', 'knob_amber'), ('lmf', 'knob_blue'), ('lf', 'knob_green')):
            rad = 0.0105 if key == 'gain' else 0.0095
            m.add(mat, knob(rad, 0.017, 8), S(u, ROWS[key], 0.0), (SL, 0, 0))
        m.box('led_green' if k % 3 else 'led_red', (0.004, 0.003, 0.004), S(u + 0.034, ROWS['gain'] + 0.012, 0.0015), (SL, 0, 0), rad=0.001, bev=0)
    for s in (-1, 1):
        uc = wing_u(s)
        for gi in range(6):
            m.add('knob_cream', knob(0.0165, 0.024, 10), S(uc + ((gi % 3) - 1) * 0.14, 0.52 + (gi // 3) * 0.1, 0.0), (SL, 0, 0))
        for fi in range(2):
            u = uc + (fi - 0.5) * 0.16
            m.box('slot_black', (0.006, 0.003, 0.3), S(u, 0.19, 0.0015), (SL, 0, 0), rad=0.001, bev=0)
            m.box('fader_cream', (0.026, 0.016, 0.04), S(u, 0.14 + fi * 0.08, 0.009), (SL, 0, 0), rad=0.004, bev=1)
    # meter bridge: tilted walnut housing, brass-bezelled VU meters, restrained glow
    ba = 24; by = BASE_Y + DS * math.sin(math.radians(SL)) + 0.12; bz = BASE_Z - DS * math.cos(math.radians(SL)) - 0.12
    m.box('walnut_dark', (WS + 0.1, 0.26, 0.26), (0, by, bz), (-ba, 0, 0), rad=0.02, bev=2)
    m.box('walnut', (WS + 0.12, 0.03, 0.28), (0, by + 0.125, bz - 0.012), (-ba, 0, 0), rad=0.012, bev=2)
    nm = 12; mw = 0.2
    for i in range(nm):
        ux = -WS / 2 + 0.2 + i * ((WS - 0.4) / (nm - 1))
        fz = bz + 0.135; fy = by + 0.0
        m.box('brass', (mw, 0.115, 0.012), (ux, fy, fz), (-ba, 0, 0), rad=0.005, bev=1)
        m.box('meter_glow', (mw - 0.03, 0.085, 0.006), (ux, fy + 0.002, fz + 0.007), (-ba, 0, 0), rad=0.002, bev=0)
        m.box('needle_black', (0.002, 0.07, 0.003), (ux + 0.015 * ((i * 7) % 5 - 2) / 2, fy + 0.003, fz + 0.011), (-ba, 0, -((i * 13) % 50) + 25), rad=0.0008, bev=0)
    m.box('steel_dark', (WS, 0.02, 0.06), (0, 0.9, -D / 2 + 0.02), rad=0.005, bev=1)
    return m


def build_nearstand():
    m = Model('nearstand')
    m.add('steel_dark', cyl(0.14, 0.02, 16, 0.006))
    m.add('chrome', cyl(0.018, 1.0, 10, 0.004, 0.02))
    m.box('steel_dark', (0.22, 0.02, 0.22), (0, 1.03, 0), rad=0.005, bev=1)
    return m


def build_window():
    m = Model('windowframe')
    Wd, H = 5.6, 1.5
    m.box('walnut_dark', (Wd + 0.3, 0.14, 0.2), (0, H + 0.07, 0), rad=0.02, bev=2)
    m.box('walnut', (Wd + 0.36, 0.07, 0.3), (0, -0.035, 0.05), rad=0.02, bev=2)
    for sx in (-1, 1):
        m.box('walnut_dark', (0.14, H + 0.14, 0.2), (sx * (Wd / 2 + 0.07), H / 2 + 0.035, 0), rad=0.02, bev=2)
        m.box('brass', (0.04, H, 0.06), (sx * (Wd / 2 - 0.02), H / 2, 0), rad=0.008, bev=1)
    m.box('brass', (Wd, 0.04, 0.06), (0, H - 0.02, 0), rad=0.008, bev=1)
    m.box('brass', (Wd, 0.04, 0.06), (0, 0.02, 0), rad=0.008, bev=1)
    for k in (-1, 1):
        m.box('brass', (0.04, H, 0.06), (k * Wd / 6, H / 2, 0), rad=0.008, bev=1)
    return m


def build_slat():
    m = Model('slatpanel')
    Wd, H = 2.4, 2.9
    m.box('fabric_charcoal', (Wd, H, 0.05), (0, H / 2, -0.025), rad=0.005, bev=1)
    n = 16; pitch = Wd / n
    for k in range(n):
        m.box('walnut', (pitch * 0.55, H - 0.04, 0.05), (-Wd / 2 + pitch * (k + 0.5), H / 2, 0.025), rad=0.01, bev=1)
    m.box('walnut_dark', (Wd, 0.1, 0.07), (0, 0.05, 0.025), rad=0.01, bev=2)
    m.box('walnut_dark', (Wd, 0.08, 0.07), (0, H - 0.04, 0.025), rad=0.01, bev=2)
    return m


def build_acpanel():
    m = Model('acpanel')
    Wd, H = 1.2, 2.4
    m.box('steel_dark', (Wd, H, 0.07), (0, H / 2, 0.0), rad=0.01, bev=2)
    m.box('fabric_charcoal', (Wd - 0.06, H - 0.06, 0.05), (0, H / 2, 0.025), rad=0.012, bev=2)
    m.box('brass', (Wd - 0.02, 0.006, 0.004), (0, 0.04, 0.04), rad=0.002, bev=0)
    return m


def build_diffuser():
    m = Model('diffuser')
    Wd = 1.2; n = 12; w = Wd / n
    pat = [1, 3, 2, 5, 2, 3, 1, 0, 1, 3, 2, 4]
    m.box('walnut_dark', (Wd + 0.06, Wd + 0.06, 0.03), (0, Wd / 2, 0.0), rad=0.008, bev=1)
    for i in range(n):
        h = 0.04 + 0.03 * pat[i]
        m.box('walnut', (w * 0.92, Wd - 0.02, h), (-Wd / 2 + w * (i + 0.5), Wd / 2, 0.015 + h / 2), rad=0.004, bev=1)
    return m


def build_piano():
    m = Model('piano')
    L, Wd = 2.0, 1.45
    m.box('piano_black', (Wd, 0.22, 1.1), (0, 0.8, 0.4), rad=0.05, bev=3)
    m.box('piano_black', (0.85, 0.22, 1.05), (0.26, 0.8, -0.62), rad=0.05, bev=3)
    m.box('piano_black', (Wd - 0.1, 0.03, 0.3), (0, 0.7, 1.05), rad=0.01, bev=1)              # key slip
    m.box('key_white', (Wd - 0.2, 0.025, 0.15), (0, 0.73, 1.0), rad=0.003, bev=1)             # keys
    m.box('steel_dark', (Wd - 0.2, 0.012, 0.05), (0, 0.74, 0.92), rad=0.002, bev=0)
    m.box('piano_black', (Wd * 0.95, 0.025, 1.7), (-0.05, 1.5, -0.1), (0, 0, 36), rad=0.01, bev=1)   # open lid
    m.box('brass', (0.012, 0.18, 0.012), (0.35, 1.02, -0.5), (0, 0, 36), rad=0.003, bev=0)    # lid prop
    for (x, z) in ((-0.6, 0.85), (0.6, 0.85), (0.36, -1.0)):
        m.add('piano_black', cyl(0.045, 0.7, 10, 0.01), (x, 0.0, z))
        m.add('brass', cyl(0.05, 0.03, 10, 0.006), (x, 0.0, z))
    m.box('piano_black', (0.9, 0.06, 0.4), (0, 0.5, 1.6), rad=0.02, bev=2)
    for sx in (-1, 1):
        for sz in (-1, 1):
            m.add('piano_black', cyl(0.025, 0.5, 8), (sx * 0.38, 0.0, 1.6 + sz * 0.15))
    return m


def build_drums():
    m = Model('drums')
    def drum(r, h, x, y, z, rx=0, ry=0, mat='drum_shell'):
        m.add(mat, cyl(r, h, 18, 0.006), (x, y, z), (rx, ry, 0))
        m.add('chrome', cyl(r + 0.006, 0.014, 18, 0.004), (x, y, z), (rx, ry, 0))
        m.add('chrome', cyl(r + 0.006, 0.014, 18, 0.004, h - 0.014), (x, y, z), (rx, ry, 0))
        m.add('drum_head', lathe([(0.0001, h + 0.002), (r - 0.012, h + 0.002)], 18), (x, y, z), (rx, ry, 0))
    # kick on its side facing +z
    k = np.array([0.0, 0.34, 0.0])
    m.add('drum_shell', cyl(0.28, 0.5, 22, 0.006), (0, 0.34, -0.25), (90, 0, 0))
    m.add('drum_head', lathe([(0.0001, 0.0), (0.27, 0.0)], 22), (0, 0.34, 0.26), (90, 0, 0))
    m.add('chrome', cyl(0.285, 0.02, 22, 0.006, 0), (0, 0.34, 0.255), (90, 0, 0))
    drum(0.17, 0.2, -0.28, 0.82, 0.15, 12, 0)
    drum(0.19, 0.22, 0.28, 0.8, 0.15, 12, 0)
    drum(0.24, 0.42, 0.78, 0.0, 0.2)
    drum(0.18, 0.16, -0.5, 0.68, 0.7)
    for (x, y, z, r) in ((-0.8, 1.35, 0.1, 0.22), (0.5, 1.4, -0.35, 0.24), (0.95, 1.05, 0.5, 0.26), (-0.65, 0.9, 0.85, 0.18)):
        m.add('brass', lathe([(0.0001, 0.02), (0.02, 0.016), (r, 0.0), (r, 0.004), (0.02, 0.022)], 20), (x, y, z), (6, x * 20, 4))
        m.add('chrome', cyl(0.006, y, 6), (x, 0.0, z))
    m.add('chrome', cyl(0.006, 0.9, 6), (-0.65, 0.0, 0.85))
    m.add('steel_dark', cyl(0.18, 0.04, 14), (0, 0.42, 1.2))
    m.add('chrome', cyl(0.015, 0.0 + 0.02, 6), (0, 0.46, 1.2))
    return m


def build_guitar():
    m = Model('guitar')
    m.add('chrome', cyl(0.02, 0.01, 8), (0, 0.0, 0.0))
    for a in (0, 120, 240):
        m.add('chrome', cyl(0.007, 0.34, 6), (math.sin(math.radians(a)) * 0.14, 0.04, math.cos(math.radians(a)) * 0.14), (math.cos(math.radians(a)) * 28, 0, -math.sin(math.radians(a)) * 28))
    m.add('chrome', cyl(0.008, 0.5, 6), (0, 0.04, 0))
    for (r, y) in ((0.15, 0.2), (0.115, 0.43)):
        m.add('guitar_body', lathe([(0.0001, 0.0), (r, 0.0), (r, 0.045), (0.0001, 0.045)], 22), (0, y + 0.1, 0.02), (90, 0, 0))
    m.box('walnut_dark', (0.045, 0.62, 0.025), (0, 0.9, 0.02), rad=0.005, bev=1)
    m.box('walnut_dark', (0.06, 0.15, 0.02), (0, 1.27, 0.02), rad=0.005, bev=1)
    return m


def build_gobo():
    m = Model('gobo')
    Wd, H = 1.2, 1.8
    m.box('walnut_dark', (Wd, H, 0.05), (0, H / 2 + 0.08, 0), rad=0.01, bev=2)
    m.box('fabric_charcoal', (Wd - 0.08, H - 0.08, 0.06), (0, H / 2 + 0.08, 0.005), rad=0.01, bev=2)
    for sx in (-1, 1):
        m.box('walnut_dark', (0.05, 0.08, 0.5), (sx * (Wd / 2 - 0.1), 0.04, 0), rad=0.01, bev=1)
    return m


def build_micstand():
    m = Model('micstand')
    m.add('steel_dark', cyl(0.18, 0.02, 14, 0.006))
    m.add('chrome', cyl(0.012, 1.5, 8, 0.004, 0.02))
    m.box('chrome', (0.012, 0.012, 0.35), (0, 1.5, 0.15), (-15, 0, 0), rad=0.003, bev=1)
    m.add('steel_dark', lathe([(0.0001, 0), (0.024, 0.0), (0.03, 0.05), (0.03, 0.14), (0.0001, 0.16)], 12), (0, 1.52, 0.32), (80, 0, 0))
    return m


def build_pophead():
    return None


def stats_and_write():
    draw = draw_faceplate()
    models = {'console': build_console, 'nearstand': build_nearstand, 'windowframe': build_window, 'slatpanel': build_slat, 'acpanel': build_acpanel,
              'diffuser': build_diffuser, 'piano': build_piano, 'drums': build_drums, 'guitar': build_guitar, 'gobo': build_gobo, 'micstand': build_micstand}
    st = json.load(open(os.path.join(OUT, 'stats.json')))
    for name, fn in models.items():
        m = fn(); sz = write_glb([m], os.path.join(OUT, name + '.glb')); lo, hi = m.bounds()
        st[name] = {'file': name + '.glb', 'tris': m.tris(), 'bytes': sz, 'materials': sorted(m.parts.keys()), 'bounds': [lo, hi]}
        print('%-12s %7d tris %8d bytes  bounds %s %s' % (name, m.tris(), sz, [round(x, 2) for x in lo], [round(x, 2) for x in hi]))
    json.dump(st, open(os.path.join(OUT, 'stats.json'), 'w'), indent=1)
    print('faceplate_c.jpg', draw, 'bytes', IW, 'x', IH)


if __name__ == '__main__':
    stats_and_write()
