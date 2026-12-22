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


# ---- v3b: premium "Model 3030" hybrid analog board ------------------------------------------------------
DS = 0.86
IH = int(round(IW * DS / WS))
ROWS = {'gain': 0.815, 'hf': 0.755, 'hmf': 0.710, 'lmf': 0.665, 'lf': 0.620, 'dyn': 0.560, 'snd1': 0.505, 'snd2': 0.505,
        'pan': 0.445, 'mute': 0.385, 'solo': 0.345}
FADER_V0, FADER_V1 = 0.06, 0.30
SLOT_DU = -0.016      # slot centre offset from strip centre
LED_DU = 0.031        # LED bar offset
SEC = {  # section tint bands (v0, v1, rgb)
    'pre': (0.775, 0.855, (44, 54, 70)), 'eq': (0.595, 0.775, (50, 46, 46)), 'dyn': (0.535, 0.595, (40, 58, 56)),
    'snd': (0.480, 0.535, (66, 58, 38)), 'pan': (0.415, 0.480, (52, 52, 56)), 'btn': (0.320, 0.415, (44, 44, 48))}
COLS = {'gain': (92, 150, 214), 'hf': (214, 62, 52), 'hmf': (232, 164, 52), 'lmf': (70, 130, 206), 'lf': (80, 168, 104),
        'dyn': (60, 180, 164), 'snd1': (226, 190, 70), 'snd2': (226, 190, 70), 'pan': (214, 210, 196)}
KNOBMAT = {'gain': 'knob_pre', 'hf': 'knob_red', 'hmf': 'knob_amber', 'lmf': 'knob_blue', 'lf': 'knob_green', 'dyn': 'knob_dyn',
           'snd1': 'knob_send', 'snd2': 'knob_send', 'pan': 'knob_cream'}
LEDN = 12


def _font(sz, bold=False):
    try:
        return ImageFont.load_default(size=sz)
    except Exception:
        return ImageFont.load_default()


def snd_u(key): return -0.022 if key == 'snd1' else 0.022 if key == 'snd2' else 0.0


def draw_faceplate():
    img = Image.new('RGB', (IW, IH), (58, 60, 64))
    pxm = IW / WS
    rnd = np.random.RandomState(7)
    # brushed graphite: strong horizontal streak noise (anisotropic), slight vertical falloff
    streak = rnd.normal(0, 1, (IH, 1)); streak = np.convolve(streak[:, 0], np.ones(3) / 3, 'same')[:, None]
    fine = rnd.normal(0, 1, (IH, IW)) * 0.35
    base = 56 + streak * 7 + fine * 5
    arr = np.stack([base, base + 1.5, base + 4.5], -1)
    img = Image.fromarray(np.clip(arr, 0, 255).astype('uint8'))
    d = ImageDraw.Draw(img, 'RGBA')
    f = _font(11); f2 = _font(9); f3 = _font(19); f4 = _font(8)
    def X(u): return (u + WS / 2) * pxm
    def Y(v): return (1 - v / DS) * IH
    for k in range(N):
        u = strip_u(k); x0 = X(u - PITCH / 2); x1 = X(u + PITCH / 2)
        # section tint blocks
        for nm, (v0, v1, rgb) in SEC.items():
            d.rectangle([x0 + 3, Y(v1), x1 - 3, Y(v0)], fill=rgb + (150,))
            d.line([x0 + 3, Y(v1), x1 - 3, Y(v1)], fill=(255, 255, 255, 38), width=1)
        # recessed strip seam
        d.line([x1, 0, x1, IH], fill=(10, 11, 13, 255), width=3); d.line([x1 + 2, 0, x1 + 2, IH], fill=(120, 124, 132, 120), width=1)
        if k % 6 == 5: d.line([x1 + 4, 0, x1 + 4, IH], fill=(176, 148, 86, 255), width=2)
        # colour code band at top of each strip: group of 6 channels shares a colour
        d.rectangle([x0 + 3, Y(DS) + 3, x1 - 3, Y(DS) + 10], fill=[(214, 62, 52), (232, 164, 52), (80, 168, 104), (70, 130, 206)][(k // 6) % 4] + (255,))
        # knob rings, tick arcs and tiny labels
        labs = {'gain': 'GAIN', 'hf': 'HF', 'hmf': 'HMF', 'lmf': 'LMF', 'lf': 'LF', 'dyn': 'COMP', 'snd1': 'A1', 'snd2': 'A2', 'pan': 'PAN'}
        for key in ROWS:
            if key in ('mute', 'solo'): continue
            cx, cy = X(u + snd_u(key)), Y(ROWS[key]); rr = (0.0125 if key in ('snd1', 'snd2') else 0.0165); r = rr * pxm
            col = COLS[key]
            d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(16, 17, 19, 255), outline=col + (255,), width=2)
            for a in range(-135, 136, 45):
                ax, ay = math.sin(math.radians(a)), -math.cos(math.radians(a))
                d.line([cx + ax * r * 1.12, cy + ay * r * 1.12, cx + ax * r * 1.4, cy + ay * r * 1.4], fill=(222, 218, 204, 255), width=1)
            tw = d.textlength(labs[key], font=f4); d.text((cx - tw / 2, cy + r * 1.45), labs[key], fill=(214, 210, 196, 255), font=f4)
        # PRE section extras: 48V / phase printed buttons
        for i, lab in enumerate(('48V', 'Ø')):
            cx, cy = X(u - 0.03 + i * 0.06), Y(0.835); w = 0.011 * pxm; h = 0.0065 * pxm
            d.rectangle([cx - w, cy - h, cx + w, cy + h], fill=(22, 24, 28, 255) if i else (176, 70, 50, 255), outline=(206, 200, 186, 255))
            tw = d.textlength(lab, font=f4); d.text((cx - tw / 2, cy - 4), lab, fill=(236, 232, 220, 255), font=f4)
        # buttons
        for key, lab, c in (('solo', 'SOLO', (236, 176, 52)), ('mute', 'MUTE', (206, 62, 50))):
            cx, cy = X(u), Y(ROWS[key]); w = 0.036 * pxm / 2; h = 0.0075 * pxm
            on = (k * 3 + (key == 'mute')) % 7 == 0
            d.rectangle([cx - w, cy - h, cx + w, cy + h], fill=c + (255,) if on else (20, 21, 24, 255), outline=(206, 200, 186, 255), width=1)
            tw = d.textlength(lab, font=f4); d.text((cx - tw / 2, cy - 4), lab, fill=(20, 20, 22, 255) if on else (214, 210, 196, 255), font=f4)
        # fader scale + recessed-slot guide (silver)
        sx0 = X(u + SLOT_DU); 
        for t in range(11):
            v = FADER_V0 + (FADER_V1 - FADER_V0) * t / 10; yy = Y(v)
            L = 8 if t % 5 == 0 else 4
            d.line([sx0 + 0.0125 * pxm, yy, sx0 + 0.0125 * pxm + L, yy], fill=(222, 218, 204, 255), width=1)
        for t, lab in ((0, '∞'), (2, '10'), (5, '0'), (8, '+5')):
            v = FADER_V0 + (FADER_V1 - FADER_V0) * t / 10
            d.text((sx0 + 0.0125 * pxm + 10, Y(v) - 5), lab, fill=(214, 210, 196, 255), font=f4)
        # scribble strip + channel number (crisp)
        sc_x0, sc_x1, sc_y0, sc_y1 = x0 + 5, x1 - 5, Y(0.050), Y(0.004)
        d.rectangle([sc_x0, sc_y0, sc_x1, sc_y1], fill=(236, 232, 218, 255), outline=(20, 20, 22, 255))
        names = ['KICK', 'SNR', 'HAT', 'TOM', 'OH L', 'OH R', 'BASS', 'GTR', 'KEYS', 'VOX', 'BV', 'FX']
        nm = names[k % 12]; tw = d.textlength(nm, font=f2); d.text((x0 + (x1 - x0 - tw) / 2, sc_y0 + 2), nm, fill=(26, 26, 28, 255), font=f2)
        s = str(k + 1); tw = d.textlength(s, font=f3); d.text((x0 + (x1 - x0 - tw) / 2, Y(0.068) - 14), s, fill=(244, 238, 220, 255), font=f3)
    # master / bus wings
    for sg in (-1, 1):
        uc = wing_u(sg); x0 = X(uc - WING / 2); x1 = X(uc + WING / 2)
        d.rectangle([x0 + 2, 0, x1 - 2, IH], fill=(40, 42, 46, 255))
        d.line([x0, 0, x0, IH], fill=(176, 148, 86, 255), width=3); d.line([x1, 0, x1, IH], fill=(176, 148, 86, 255), width=3)
        title = 'BANK 1-24 / MONITOR' if sg < 0 else 'MASTER / BUS'
        tw = d.textlength(title, font=f); d.text((X(uc) - tw / 2, Y(0.84)), title, fill=(232, 220, 190, 255), font=f)
        d.rectangle([x0 + 8, Y(0.80), x1 - 8, Y(0.77)], fill=(18, 19, 22, 255), outline=(176, 148, 86, 255))
        for gi in range(6):
            cx = X(uc + ((gi % 3) - 1) * 0.14); cy = Y(0.66 + (gi // 3) * (-0.1)); r = 0.0215 * pxm
            col = [(232, 164, 52), (70, 130, 206), (214, 62, 52)][gi % 3]
            d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(16, 17, 19, 255), outline=col + (255,), width=2)
            for a in range(-135, 136, 45):
                ax, ay = math.sin(math.radians(a)), -math.cos(math.radians(a)); d.line([cx + ax * r * 1.1, cy + ay * r * 1.1, cx + ax * r * 1.38, cy + ay * r * 1.38], fill=(222, 218, 204, 255), width=1)
        for bi in range(10):
            cx = X(uc + ((bi % 5) - 2) * 0.085); cy = Y(0.41 - (bi // 5) * 0.055); w = 0.028 * pxm / 2; h = 0.0105 * pxm
            on = (bi + (sg > 0)) % 3 == 0
            d.rectangle([cx - w, cy - h, cx + w, cy + h], fill=(236, 176, 52, 255) if on else (20, 21, 24, 255), outline=(206, 200, 186, 255))
            lab = ('PLAY', 'STOP', 'REC', 'LOOP', 'AUTO', 'READ', 'WRITE', 'TCH', 'SOLO', 'CUT')[bi]; tw = d.textlength(lab, font=f4); d.text((cx - tw / 2, cy - 4), lab, fill=(20, 20, 22, 255) if on else (214, 210, 196, 255), font=f4)
        for lab, vv in (('BUS 1-8', 0.30), ):
            tw = d.textlength(lab, font=f2); d.text((X(uc) - tw / 2, Y(vv) + 2), lab, fill=(214, 210, 196, 255), font=f2)
    img = img.filter(__import__('PIL.ImageFilter', fromlist=['x']).GaussianBlur(0.45))
    os.makedirs(TEX, exist_ok=True)
    img.save(os.path.join(TEX, 'faceplate_c.jpg'), quality=92)
    return os.path.getsize(os.path.join(TEX, 'faceplate_c.jpg'))


def draw_meter():
    w, h = 340, 210
    im = Image.new('RGB', (w, h), (236, 222, 184)); d = ImageDraw.Draw(im, 'RGBA')
    for yy in range(h):  # warm backlit gradient
        k = 1 - abs(yy - h * 0.55) / (h * 0.8); d.line([0, yy, w, yy], fill=(int(214 + 30 * k), int(190 + 30 * k), int(140 + 34 * k), 255))
    cx, cy, R = w / 2, h * 1.05, h * 0.92
    for i in range(0, 21):
        a = math.radians(-50 + i * (100 / 20)); r0 = R * (0.88 if i % 5 == 0 else 0.93)
        col = (180, 30, 24, 255) if i >= 14 else (28, 26, 22, 255)
        d.line([cx + math.sin(a) * r0, cy - math.cos(a) * r0, cx + math.sin(a) * R, cy - math.cos(a) * R], fill=col, width=3 if i % 5 == 0 else 2)
    d.arc([cx - R, cy - R, cx + R, cy + R], -90 - 50, -90 + 50, fill=(28, 26, 22, 255), width=3)
    d.arc([cx - R * 0.96, cy - R * 0.96, cx + R * 0.96, cy + R * 0.96], -90 + 14 * 5, -90 + 50, fill=(180, 30, 24, 255), width=6)
    f = ImageFont.load_default(size=26)
    d.text((w / 2 - 22, h * 0.52), 'VU', fill=(30, 28, 24, 255), font=f)
    a = math.radians(-12); d.line([cx, cy, cx + math.sin(a) * R * 0.95, cy - math.cos(a) * R * 0.95], fill=(14, 14, 14, 255), width=3)
    d.rectangle([0, 0, w - 1, h - 1], outline=(70, 56, 30, 255), width=5)
    im.save(os.path.join(TEX, 'meter_c.jpg'), quality=90)


def build_console():
    m = Model('console')
    W, D = CW_, CD_
    m.box('steel_dark', (W - 0.3, 0.1, D - 0.3), (0, 0.05, 0), rad=0.01, bev=1)
    m.box('walnut_dark', (W - 0.34, 0.66, D - 0.12), (0, 0.43, -0.03), rad=0.02, bev=2)
    m.box('steel_dark', (W - 0.34, 0.5, 0.012), (0, 0.45, D / 2 - 0.085), rad=0.004, bev=1)
    m.box('brass', (W - 0.5, 0.008, 0.01), (0, 0.72, D / 2 - 0.075), rad=0.003, bev=1)
    for sx in (-1, 1):   # deep walnut cheeks, thicker, with brass cap line
        m.box('walnut', (0.16, 0.9, D + 0.02), (sx * (W / 2 - 0.08), 0.47, 0), rad=0.025, bev=3)
        m.box('brass', (0.012, 0.012, D - 0.1), (sx * (W / 2 - 0.16), 0.915, 0), rad=0.003, bev=1)
        m.box('walnut', (0.2, 0.06, 0.36), (sx * (W / 2 - 0.1), BASE_Y + 0.015, D / 2 - 0.1), rad=0.02, bev=3)
    m.box('walnut', (W - 0.28, 0.06, 0.26), (0, 0.835, D / 2 - 0.1), (-4, 0, 0), rad=0.022, bev=3)
    # brushed graphite faceplate
    fp = quad(WS, DS)
    m.add('faceplate', Geo(fp.p, fp.n, np.array([[0, 0], [1, 0], [1, 1], [0, 1]], float), fp.i), S(0, DS / 2, 0.0), (SL, 0, 0))
    m.box('strip_edge', (WS + 0.02, 0.03, 0.02), S(0, -0.004, -0.004), (SL, 0, 0), rad=0.004, bev=1)
    m.box('strip_edge', (WS + 0.02, 0.025, 0.02), S(0, DS + 0.004, -0.004), (SL, 0, 0), rad=0.004, bev=1)
    cap_mats = ['fader_a', 'fader_b', 'fader_c', 'fader_d']
    for k in range(N):
        u = strip_u(k); su = u + SLOT_DU
        slot_len = FADER_V1 - FADER_V0 + 0.03; sv = (FADER_V0 + FADER_V1) / 2
        m.box('slot_black', (0.0052, 0.003, slot_len), S(su, sv, 0.0012), (SL, 0, 0), rad=0.0008, bev=0)
        for e in (-1, 1):   # silver rails frame the recessed slot
            m.box('rail_silver', (0.0016, 0.0024, slot_len + 0.004), S(su + e * 0.0042, sv, 0.0016), (SL, 0, 0), rad=0.0004, bev=0)
        pos = FADER_V0 + 0.03 + (((k * 37) % 11) / 10.0) * (FADER_V1 - FADER_V0 - 0.06)
        m.box('slot_black', (0.017, 0.004, 0.030), S(su, pos, 0.0045), (SL, 0, 0), rad=0.003, bev=1)       # cap shoe
        m.box(cap_mats[(k // 6) % 4], (0.0155, 0.011, 0.026), S(su, pos, 0.0105), (SL, 0, 0), rad=0.003, bev=1)
        m.box('rail_silver', (0.0155, 0.0014, 0.003), S(su, pos, 0.0165), (SL, 0, 0), rad=0.0004, bev=0)    # cap index line
        for key, mat in KNOBMAT.items():
            rad = 0.0118 if key not in ('snd1', 'snd2') else 0.0085
            if key == 'gain': rad = 0.0125
            u0 = u + snd_u(key)
            m.add(mat, knob(rad, 0.019, 12), S(u0, ROWS[key], 0.0), (SL, 0, 0))
            ang = ((k * 53 + hash(key) % 97) % 270) - 135
            m.box('pointer', (0.0016, 0.0012, rad * 0.85), S(u0 + math.sin(math.radians(ang)) * rad * 0.45, ROWS[key] + math.cos(math.radians(ang)) * rad * 0.45, 0.0196), (SL, 0, -ang), rad=0.0003, bev=0)
        # 12-segment LED level bar
        lvl = 3 + ((k * 5 + 2) % 9)
        for sgm in range(LEDN):
            mat = 'led_off' if sgm >= lvl else ('led_red' if sgm >= 10 else 'led_amber' if sgm >= 8 else 'led_green')
            m.box(mat, (0.0055, 0.0022, 0.0125), S(u + LED_DU, 0.062 + sgm * 0.0205, 0.0014), (SL, 0, 0), rad=0.0004, bev=0)
    for sgn in (-1, 1):
        uc = wing_u(sgn)
        for gi in range(6):
            m.add(['knob_amber', 'knob_blue', 'knob_red'][gi % 3], knob(0.0185, 0.026, 12), S(uc + ((gi % 3) - 1) * 0.14, 0.66 + (gi // 3) * (-0.1), 0.0), (SL, 0, 0))
        for fi in range(2):
            u = uc + (fi - 0.5) * 0.16
            m.box('slot_black', (0.007, 0.003, 0.3), S(u, 0.17, 0.0012), (SL, 0, 0), rad=0.001, bev=0)
            for e in (-1, 1): m.box('rail_silver', (0.0018, 0.0024, 0.304), S(u + e * 0.0052, 0.17, 0.0016), (SL, 0, 0), rad=0.0004, bev=0)
            m.box(cap_mats[3 if sgn > 0 else 0], (0.028, 0.015, 0.042), S(u, 0.12 + fi * 0.09, 0.0095), (SL, 0, 0), rad=0.004, bev=1)
        if sgn > 0:   # stereo master LED ladder (L/R, 16 segments)
            for ch in range(2):
                for sgm in range(16):
                    mat = 'led_red' if sgm >= 14 else 'led_amber' if sgm >= 11 else 'led_green'
                    mat = 'led_off' if sgm >= 11 + ch * 2 else mat
                    m.box(mat, (0.008, 0.0024, 0.0125), S(uc + 0.19 + ch * 0.016, 0.06 + sgm * 0.0185, 0.0014), (SL, 0, 0), rad=0.0004, bev=0)
    # meter bridge with dial faces
    ba = 24; by = BASE_Y + DS * math.sin(math.radians(SL)) + 0.12; bz = BASE_Z - DS * math.cos(math.radians(SL)) - 0.12
    m.box('walnut_dark', (WS + 0.1, 0.26, 0.26), (0, by, bz), (-ba, 0, 0), rad=0.02, bev=2)
    m.box('walnut', (WS + 0.12, 0.03, 0.28), (0, by + 0.125, bz - 0.012), (-ba, 0, 0), rad=0.012, bev=2)
    nm = 12; mw = 0.2
    for i in range(nm):
        ux = -WS / 2 + 0.2 + i * ((WS - 0.4) / (nm - 1))
        fz = bz + 0.135; fy = by + 0.0
        m.box('brass', (mw, 0.125, 0.014), (ux, fy, fz), (-ba, 0, 0), rad=0.006, bev=1)
        qd = quad(mw - 0.03, 0.095)
        m.add('meter_face', Geo(qd.p, qd.n, np.array([[0, 0], [1, 0], [1, 1], [0, 1]], float), qd.i), (ux, fy + 0.0035, fz + 0.0075), (90 - ba, 0, 0))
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
    draw = draw_faceplate(); draw_meter()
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
