#!/usr/bin/env python3
"""Broadway street block, draft asset pipeline (original procedural assets, no third-party art).

Builds one game-ready GLB for the Broadway block between z -57.5 and -18.5:
  node "facades": six 3D building fronts (inset windows, sills, lintels, pilasters, corbelled cornices,
                  storefronts with bulkheads, transoms and doors, sign boards, sloped awnings, lamps)
  node "street":  asphalt, lane lines, flush granite curbs, concrete sidewalks, soft contact shadows
All textures are generated here with numpy (tileable brick, ashlar, limestone, concrete, asphalt...).
Usage: python3 ville/tools/broadway_block.py ville/live/models/broadway [--lod1]
"""
import sys, os, io, json, struct, math
import numpy as np
from PIL import Image

RNG = np.random.default_rng(3050)

# ----------------------------------------------------------------------------- textures
def tnoise(n, sigma, seed=None):
    """Tileable smooth noise in 0..1 (gaussian low-pass of white noise through the FFT, so it wraps)."""
    r = np.random.default_rng(seed).standard_normal((n, n)) if seed is not None else RNG.standard_normal((n, n))
    fx = np.fft.fftfreq(n)[:, None]; fy = np.fft.fftfreq(n)[None, :]
    g = np.exp(-2 * (math.pi * sigma) ** 2 * (fx * fx + fy * fy))
    o = np.real(np.fft.ifft2(np.fft.fft2(r) * g)); o -= o.min(); o /= max(o.max(), 1e-9); return o

def fbm(n, seed):
    o = sum(tnoise(n, s, seed + i) * w for i, (s, w) in enumerate([(48, .5), (16, .25), (5, .15), (1.5, .1)])); return (o - o.min()) / (o.max() - o.min())

def normal_from_height(h, strength):
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * strength; dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * strength
    nz = 1 / np.sqrt(dx * dx + dy * dy + 1); n = np.stack([-dx * nz, dy * nz, nz], -1)
    return ((n * .5 + .5) * 255).clip(0, 255).astype(np.uint8)

def to_jpg(a, q=88):
    """Lossy colour texture. WebP (decoded by the browser) is about half the size of JPEG at the same look."""
    b = io.BytesIO(); Image.fromarray(a).save(b, 'WEBP', quality=max(60, q - 8), method=5); return b.getvalue()

def mime(d): return 'image/png' if d[:4] == b'\x89PNG' else 'image/webp' if d[:4] == b'RIFF' else 'image/jpeg'

def to_png(a):
    b = io.BytesIO(); Image.fromarray(a).save(b, 'PNG'); return b.getvalue()

def masonry(n, rows, cols, joint, palette, mortar, seed, bevel=2.5, tone=.16, bond=True):
    """Brick or ashlar: returns albedo (n,n,3 float), height (n,n float)."""
    rg = np.random.default_rng(seed); ch = n / rows; cw = n / cols
    yy, xx = np.mgrid[0:n, 0:n].astype(np.float32)
    row = np.floor(yy / ch).astype(int); off = (row % 2) * (cw / 2) if bond else 0
    xs = (xx + off) % n; col = np.floor(xs / cw).astype(int) % cols
    fy = yy - row * ch; fx = xs - np.floor(xs / cw) * cw
    d = np.minimum(np.minimum(fx, cw - fx), np.minimum(fy, ch - fy))          # distance to the joint centre line
    brick = np.clip((d - joint / 2) / bevel, 0, 1)                               # 0 in the joint, 1 on the face
    ids = row * cols + col; k = rg.random(rows * cols); pick = rg.integers(0, len(palette), rows * cols)
    pal = np.array(palette, np.float32)
    base = pal[pick][ids] * (1 - tone / 2 + tone * k[ids])[..., None]
    burnt = (rg.random(rows * cols) < .06)[ids]; base = np.where(burnt[..., None], base * .62, base)
    grain = fbm(n, seed + 7); speck = tnoise(n, .8, seed + 9)
    base = base * (.88 + .2 * grain[..., None]) * (.95 + .1 * speck[..., None])
    mort = np.array(mortar, np.float32) * (.9 + .2 * tnoise(n, 1.2, seed + 11))[..., None]
    alb = mort * (1 - brick[..., None]) + base * brick[..., None]
    stain = fbm(n, seed + 21); alb *= (.9 + .14 * stain[..., None])
    hgt = brick * (.8 + .2 * k[ids]) + .05 * grain + .03 * speck
    return alb.clip(0, 1), hgt

def orm(height, rough_face, rough_joint):
    ao = (.55 + .45 * np.clip(height * 1.4, 0, 1)); r = rough_joint + (rough_face - rough_joint) * np.clip(height, 0, 1)
    return (np.stack([ao, r, np.zeros_like(r)], -1) * 255).astype(np.uint8)

def u8(a): return (a.clip(0, 1) * 255).astype(np.uint8)

def half(a):
    """2 x 2 box filter: half-size texture (a quarter of the graphics memory)."""
    a = a.astype(np.float32); return ((a[0::2, 0::2] + a[1::2, 0::2] + a[0::2, 1::2] + a[1::2, 1::2]) / 4 + .5).astype(np.uint8)

def build_textures():
    T = {}
    reds = [(.56, .25, .19), (.52, .22, .17), (.61, .29, .21), (.47, .21, .17), (.58, .31, .24)]
    reds = [tuple((.56 * c + .44 * (sum(col) / 3)) * .93 for c in col) for col in reds]      # less saturated, a touch browner
    a, h = masonry(1024, 32, 12, 4.5, reds, (.7, .68, .64), 11)
    T['brick_a'] = to_jpg(half(u8(a))); T['brick_n'] = to_jpg(half(normal_from_height(h, 3.2)), 88); T['brick_orm'] = to_jpg(half(orm(h, .86, .95)), 85)
    neutral = [(.86, .84, .8), (.82, .8, .77), (.9, .88, .84), (.78, .76, .73)]
    a2, _ = masonry(1024, 32, 12, 4.5, neutral, (.7, .69, .67), 11, tone=.1)   # same pattern, so it shares the normal and ORM maps
    T['brick_b'] = to_jpg(half(u8(a2)))
    ash = [(.8, .77, .7), (.76, .73, .66), (.83, .8, .74)]
    a3, h3 = masonry(512, 8, 4, 3.5, ash, (.6, .58, .54), 23, bevel=4, tone=.08)
    T['ashlar_a'] = to_jpg(u8(a3)); T['ashlar_n'] = to_jpg(normal_from_height(h3 + .25 * fbm(512, 31), 2.4), 92)
    s = fbm(512, 41); bed = tnoise(512, 20, 43)[:, :1] * .08
    T['stone_a'] = to_jpg(u8(np.array((.8, .77, .7))[None, None] * (.86 + .22 * s + bed)[..., None]))
    T['stone_n'] = to_jpg(normal_from_height(s + .4 * tnoise(512, 1.2, 45), 1.6), 92)
    g = tnoise(256, 30, 51)[:1, :].repeat(256, 0) * .1 + tnoise(256, 1.0, 53) * .06
    T['paint_a'] = to_jpg(u8(np.ones((256, 256, 3)) * (.86 + g)[..., None]))
    x = np.arange(256)[None, :].repeat(256, 0); st = np.where((x // 64) % 2 == 0, 1.0, .74) * (.94 + .08 * tnoise(256, .7, 55))
    T['awning_a'] = to_jpg(u8(np.ones((256, 256, 3)) * st[..., None]))
    # concrete sidewalk: 2 x 2 slabs across the tile (tile = 3 m), tooled joints, broom finish, stains
    n = 1024; yy, xx = np.mgrid[0:n, 0:n]; jd = np.minimum(np.minimum(xx % 512, 512 - xx % 512), np.minimum(yy % 512, 512 - yy % 512))
    joint = np.clip(jd / 5.0, 0, 1); broom = tnoise(n, .6, 61) * .5 + (tnoise(n, 3, 63)[:, :1] * .5)
    f = fbm(n, 65); ch = .62 + .12 * f + .05 * broom - .1 * (1 - joint)
    spots = (tnoise(n, 2.2, 67) > .78) * .05; conc = np.stack([ch + .012, ch + .006, ch - .012], -1) - spots[..., None]
    T['walk_a'] = to_jpg(half(u8(conc))); T['walk_n'] = to_jpg(normal_from_height(joint * .9 + .12 * broom + .1 * f, 2.2)[::2, ::2], 88)
    # asphalt (tile = 4 m): fine aggregate, lighter worn wheel paths, a few sealed cracks
    ag = tnoise(n, .55, 71); ag2 = tnoise(n, 1.6, 73); f2 = fbm(n, 75)
    v = .085 + .05 * ag + .035 * (ag2 > .66) + .05 * f2
    cn = tnoise(n, 60, 77); crack = (np.abs(cn - .5) < .0016) & (tnoise(n, 90, 79) > .55); v = np.where(crack, .035, v)
    T['road_a'] = to_jpg(half(u8(np.stack([v * 1.0, v * 1.0, v * 1.04], -1)))); T['road_n'] = to_jpg(normal_from_height(ag * .6 + ag2 * .3 - crack * .6, 1.4)[::2, ::2], 86)
    W_, H_ = 512, 256; yy, xx = np.mgrid[0:H_, 0:W_].astype(np.float32); rg = np.random.default_rng(91)
    room = np.stack([.34 + .1 * (1 - yy / H_), .2 + .06 * (1 - yy / H_), .1 + .02 * (1 - yy / H_)], -1) * (.8 + .3 * tnoise(512, 30, 93)[:H_, :, None])
    for sy in (70, 104, 138):                                              # back bar shelves with bottles
        room[sy:sy + 3, 40:472] *= .35
        for bx in range(46, 466, 9):
            hgt = int(rg.integers(12, 26)); c = np.array([(.55, .32, .1), (.2, .36, .16), (.5, .12, .08), (.62, .5, .2)][int(rg.integers(0, 4))]) * rg.uniform(.7, 1.2)
            room[sy - hgt:sy, bx:bx + 5] = room[sy - hgt:sy, bx:bx + 5] * .25 + c * .75
    for lx in (80, 200, 320, 440):                                         # pendant lamps and their pools of light
        d2 = ((xx - lx) / 46) ** 2 + ((yy - 34) / 30) ** 2; room += np.exp(-d2)[..., None] * np.array([.75, .5, .22]); room[20:34, lx - 9:lx + 9] = (.95, .8, .5)
    room[178:, :] *= np.linspace(.75, .3, H_ - 178)[:, None, None]         # bar counter and stools in shadow
    for sx in range(30, 500, 56): room[196:256, sx:sx + 7] *= .35; room[188:196, sx - 8:sx + 15] *= .35
    room *= (1 - .35 * ((xx / W_ - .5) ** 2 * 4))[..., None]
    T['room_a'] = to_jpg(u8(room), 86)
    sy_, sx_ = np.mgrid[0:128, 0:64].astype(np.float32); t = (sy_ / 127)[..., None]
    sky = np.array([.2, .27, .4]) * (1 - t) + np.array([.62, .45, .36]) * t                # cool top, warm horizon
    sky = sky * (.8 + .4 * tnoise(128, 14, 55)[:, :64, None]); sky[70:, :] *= np.linspace(1, .35, 58)[:, None, None]   # the street below reflects dark
    sky *= (1 - .5 * np.clip((sx_ - 40) / 24, 0, 1))[..., None]                            # a darker building edge in the reflection
    T['sky_a'] = to_jpg(u8(sky), 84)
    gy = np.linspace(0, 1, 64)[:, None].repeat(64, 1); al = (np.clip(1 - gy, 0, 1) ** 1.6) * 255
    T['shadow'] = to_png(np.dstack([np.zeros((64, 64, 3)), al]).astype(np.uint8))
    return T

# ----------------------------------------------------------------------------- mesh builder
MATS = {
    'brick_a': dict(tex='brick_a', nrm='brick_n', orm='brick_orm', scale=(2.52, 2.4), rough=1.0),
    'brick_b': dict(tex='brick_b', nrm='brick_n', orm='brick_orm', scale=(2.52, 2.4), rough=1.0),
    'ashlar': dict(tex='ashlar_a', nrm='ashlar_n', scale=(2.4, 2.4), rough=.82),
    'stone': dict(tex='stone_a', nrm='stone_n', scale=(1.4, 1.4), rough=.8),
    'paint': dict(tex='paint_a', scale=(1.0, 1.0), rough=.55),
    'awning': dict(tex='awning_a', scale=(1.6, 1.6), rough=.9, double=True),
    'glass': dict(tex='sky_a', scale=(1, 1), rough=.06, emissive_tex=True),
    'room_up': dict(tex='room_a', scale=(1, 1), rough=.08, emissive_tex=True),
    'grime': dict(tex='shadow', scale=(1, 1), rough=1, blend=True),
    'glass_lit': dict(color=(.1, .08, .05), scale=(1, 1), rough=.1, emissive=(1.0, .72, .38)),
    'room': dict(tex='room_a', scale=(1, 1), rough=.08, emissive_tex=True),
    'metal': dict(color=(.07, .075, .085), scale=(1, 1), rough=.45, metal=.7),
    'glow': dict(color=(0, 0, 0), scale=(1, 1), rough=.5, emissive=(1, 1, 1)),
    'walk': dict(tex='walk_a', nrm='walk_n', scale=(3, 3), rough=.9),
    'road': dict(tex='road_a', nrm='road_n', scale=(4, 4), rough=.88),
    'shadow': dict(tex='shadow', scale=(1, 1), rough=1, blend=True),
}

class Mesh:
    def __init__(self): self.p = {}; self.xf = lambda q: q; self.tris = 0
    def _a(self, m): return self.p.setdefault(m, dict(pos=[], nrm=[], uv=[], col=[], idx=[]))
    def quad(self, m, pts, col=(1, 1, 1), ao=None, uv=None):
        """pts: 4 local points, counter-clockwise seen from outside. ao: 4 factors. uv: optional 4 explicit pairs."""
        a = self._a(m); P = [np.array(q, float) for q in pts]; n = np.cross(P[1] - P[0], P[3] - P[0]); n /= max(np.linalg.norm(n), 1e-9)
        sx, sy = MATS[m]['scale']; ax = int(np.argmax(np.abs(n))); base = len(a['pos'])
        for i, q in enumerate(P):
            if uv is not None: t = uv[i]
            elif ax == 2: t = (q[0] / sx, -q[1] / sy)
            elif ax == 0: t = (q[2] / sx, -q[1] / sy)
            else: t = (q[0] / sx, q[2] / sy)
            w = self.xf(q); wn = self.xf(q + n) - w
            f = 1.0 if ao is None else ao[i]
            a['pos'].append(w); a['nrm'].append(wn / max(np.linalg.norm(wn), 1e-9)); a['uv'].append(t); a['col'].append((col[0] * f, col[1] * f, col[2] * f, 1.0))
        a['idx'] += [base, base + 1, base + 2, base, base + 2, base + 3]; self.tris += 2
    def box(self, m, u0, u1, y0, y1, d0, d1, col=(1, 1, 1), ao=1.0, faces='fltbr', aof=None):
        """Axis-aligned box in facade space (u along the wall, y up, d out from the wall). faces: f front, l/r sides, t top, b bottom, k back."""
        A = aof or (lambda q: ao)
        def Q(pts, k=1.0): self.quad(m, pts, col, [A(q) * k for q in pts])
        if 'f' in faces: Q([(u0, y0, d1), (u1, y0, d1), (u1, y1, d1), (u0, y1, d1)])
        if 'k' in faces: Q([(u1, y0, d0), (u0, y0, d0), (u0, y1, d0), (u1, y1, d0)])
        if 'l' in faces: Q([(u0, y0, d0), (u0, y0, d1), (u0, y1, d1), (u0, y1, d0)], .86)
        if 'r' in faces: Q([(u1, y0, d1), (u1, y0, d0), (u1, y1, d0), (u1, y1, d1)], .86)
        if 't' in faces: Q([(u0, y1, d1), (u1, y1, d1), (u1, y1, d0), (u0, y1, d0)])
        if 'b' in faces: Q([(u0, y0, d0), (u1, y0, d0), (u1, y0, d1), (u0, y0, d1)], .6)

# ----------------------------------------------------------------------------- facade
GLASS, FRAME, WALL, PIL = .04, .10, .30, .42

def window(M, wm, tint, u0, u1, y0, y1, frame, lit, arch=0.0, stone=(1, 1, 1), lod=0):
    """Inset window in the wall plane: glass, frame, reveals, sill, lintel or arch band."""
    if lit: cx = (80, 200, 320, 440)[int(abs(u0) * 7) % 4] / 512; guv = [(cx - .11, .44), (cx + .11, .44), (cx + .11, .02), (cx - .11, .02)]   # a lamp and shelves of the lit room
    else: fl = int(abs(u0) * 5) % 2; guv = [(fl, 1), (1 - fl, 1), (1 - fl, 0), (fl, 0)]
    if lod:
        M.quad('room_up' if lit else 'glass', [(u0, y0, WALL + .01), (u1, y0, WALL + .01), (u1, y1, WALL + .01), (u0, y1, WALL + .01)], uv=guv); return
    g = 'room_up' if lit else 'glass'; R = .62
    M.quad(g, [(u0, y0, GLASS), (u1, y0, GLASS), (u1, y1 + arch, GLASS), (u0, y1 + arch, GLASS)], uv=guv)
    M.quad('grime', [(u0 - .1, y0 - .72, WALL + .006), (u1 + .1, y0 - .72, WALL + .006), (u1 + .1, y0 - .14, WALL + .006), (u0 - .1, y0 - .14, WALL + .006)], uv=[(0, 1), (1, 1), (1, 0), (0, 0)])   # rain streak under the sill
    # reveals (jambs, sill bed), darker toward the glass
    M.quad(wm, [(u0, y0, GLASS), (u0, y1, GLASS), (u0, y1, WALL), (u0, y0, WALL)], tint, [R * .8, R * .8, .95, .95])
    M.quad(wm, [(u1, y0, WALL), (u1, y1, WALL), (u1, y1, GLASS), (u1, y0, GLASS)], tint, [.95, .95, R * .8, R * .8])
    n = 8 if arch else 1; xs = np.linspace(u0, u1, n + 1); c = (u0 + u1) / 2; hw = (u1 - u0) / 2
    ya = lambda x: y1 + arch * (1 - ((x - c) / hw) ** 2)
    for i in range(n):
        a, b = xs[i], xs[i + 1]
        M.quad(wm, [(a, ya(a), WALL), (b, ya(b), WALL), (b, ya(b), GLASS), (a, ya(a), GLASS)], tint, [.9, .9, R * .7, R * .7])   # head reveal
        if arch:
            top = y1 + arch + .3
            M.quad(wm, [(a, ya(a) + .24, WALL), (b, ya(b) + .24, WALL), (b, top, WALL), (a, top, WALL)], tint)                 # wall above the arch band
            M.quad('stone', [(a, ya(a), WALL + .05), (b, ya(b), WALL + .05), (b, ya(b) + .24, WALL + .05), (a, ya(a) + .24, WALL + .05)], stone)
            M.quad('stone', [(a, ya(a), WALL), (b, ya(b), WALL), (b, ya(b), WALL + .05), (a, ya(a), WALL + .05)], stone, [.6] * 4)
    if arch:
        M.box('stone', c - .13, c + .13, y1 + arch - .04, y1 + arch + .34, WALL, WALL + .09, stone)                             # keystone
    else:
        M.box('stone', u0 - .14, u1 + .14, y1, y1 + .26, WALL - .02, WALL + .05, stone, faces='fltbr')                       # flat stone lintel
    M.box('stone', u0 - .12, u1 + .12, y0 - .14, y0, GLASS + .02, WALL + .12, stone, aof=lambda q: 1.0 if q[1] > y0 - .01 else .7)  # sill
    # frame: outer bars, meeting rail, centre mullion
    f = .07
    for (a, b, c0, c1) in [(u0, u0 + f, y0, y1), (u1 - f, u1, y0, y1), (u0, u1, y0, y0 + f), (u0, u1, y1 - f, y1), (u0, u1, (y0 + y1) / 2 - .035, (y0 + y1) / 2 + .035), (c - .03, c + .03, y0, y1)]:
        M.box('paint', a, b, c0, c1, GLASS, FRAME, frame, faces='fltbr')

def facade(M, W, H, spec, lod=0):
    wm = spec['wall']; tint = spec['tint']; stone = spec.get('stone', (1, 1, 1)); paint = spec['paint']; aw = spec['awning']
    hw = W / 2; pe = hw - .55                                  # inner edge of the corner pilasters
    top = H + .58; GF = 4.25; SB0, SB1 = 4.25, 6.4            # ground floor head, sign board zone
    under = lambda q: (.74 + .26 * min(1, max(0, (H - .7 - q[1]) / 1.1))) * (.8 + .2 * min(1, q[1] / .9))
    # ---- corner pilasters with stone base and cap
    for s in (-1, 1):
        a, b = (-hw, -pe) if s < 0 else (pe, hw)
        M.box(wm, a, b, .55, H - .7, 0, PIL, tint, aof=under, faces='flr')
        M.box('stone', a - .03, b + .03, 0, .55, 0, PIL + .05, stone, aof=lambda q: .72 + .28 * min(1, q[1] / .5), faces='fltr')
        M.box('stone', a - .03, b + .03, GF - .12, GF + .1, 0, PIL + .06, stone, faces='fltbr')
    # ---- upper wall with inset windows
    rows = spec['rows']; y = SB1
    wall_top = H - .7
    def wall_strip(y0, y1, holes):
        """Wall between the pilasters from y0 to y1 with rectangular holes [(u0,u1,h0,h1)] cut out (holes must be inside)."""
        xs = sorted(set([-pe, pe] + [h[0] for h in holes] + [h[1] for h in holes]))
        for i in range(len(xs) - 1):
            a, b = xs[i], xs[i + 1]; hole = next((h for h in holes if h[0] <= a + 1e-6 and h[1] >= b - 1e-6), None)
            segs = [(y0, y1)] if hole is None else [(y0, hole[2]), (hole[3], y1)]
            for (c0, c1) in segs:
                if c1 - c0 > 1e-4: M.quad(wm, [(a, c0, WALL), (b, c0, WALL), (b, c1, WALL), (a, c1, WALL)], tint, [under((a, c0)), under((b, c0)), under((b, c1)), under((a, c1))])
    for ri, (sill, hgt, nwin, arch) in enumerate(rows):
        ww = spec.get('ww', 1.15); gap = (2 * pe - nwin * ww) / (nwin + 1); holes = []
        for i in range(nwin):
            u0 = -pe + gap + i * (ww + gap); holes.append((u0, u0 + ww, sill, sill + hgt + (arch + .3 if arch else 0)))
            window(M, wm, tint, u0, u0 + ww, sill, sill + hgt, spec['frame'], (i + ri * 2 + spec.get('seed', 0)) % 4 == 1, arch, stone, lod)
        nxt = rows[ri + 1][0] - .5 if ri + 1 < len(rows) else wall_top
        wall_strip(y, nxt, [] if lod else holes)
        if ri + 1 < len(rows) and not lod: M.box('stone', -pe, pe, nxt - .09, nxt + .09, WALL - .02, WALL + .09, stone, faces='ftb')   # string course
        y = nxt
    # ---- corbelled cornice, dentils, parapet coping
    if not lod:
        M.quad('grime', [(-pe, H - 1.5, WALL + .006), (pe, H - 1.5, WALL + .006), (pe, H - .7, WALL + .006), (-pe, H - .7, WALL + .006)], uv=[(0, 1), (1, 1), (1, 0), (0, 0)])
        for k, (c0, c1, d) in enumerate([(H - .7, H - .5, WALL + .08), (H - .5, H - .3, WALL + .16), (H - .3, H - .12, WALL + .24)]):
            M.box(wm, -hw - .02 * k, hw + .02 * k, c0, c1, 0, d, tint, aof=lambda q: .8 if q[1] < c0 + .01 else 1.0, faces='fbltr')
        nd = int((W + .2) / .34)
        for i in range(nd):
            u = -hw + .05 + i * (W - .1) / nd; M.box('stone', u, u + .16, H - .3, H - .12, WALL + .24, WALL + .36, stone, .95, faces='fblr')
    M.box('stone' if spec.get('cap', 'stone') == 'stone' else wm, -hw - .08, hw + .08, H - .12, top, 0, WALL + (.42 if not lod else .1), stone if spec.get('cap', 'stone') == 'stone' else tint, aof=lambda q: .7 if q[1] < H - .1 else 1.0, faces='fbltr')
    M.box('metal', -hw - .1, hw + .1, top, top + .06, 0, WALL + .46, faces='ftblr')
    if spec.get('pediment') and not lod:
        M.box('stone', -1.7, 1.7, top, top + .55, .1, WALL + .3, stone, faces='ftlr'); M.box('stone', -1.0, 1.0, top + .55, top + .85, .1, WALL + .3, stone, faces='ftlr')
    # ---- sign board zone (the game's own neon sign sits in front of this)
    M.quad('paint', [(-pe, SB0, WALL), (pe, SB0, WALL), (pe, SB1, WALL), (-pe, SB1, WALL)], [c * .55 for c in paint], [.85, .85, .7, .7])
    if not lod:
        M.box('paint', -pe, pe, SB0, SB0 + .12, WALL, WALL + .1, paint, faces='ftb'); M.box('paint', -pe, pe, SB1 - .14, SB1, WALL, WALL + .12, paint, faces='ftb')
        M.box('glow', -pe + .1, pe - .1, SB1 + .02, SB1 + .05, WALL + .1, WALL + .13, (1.0, .62, .2), faces='fb')                  # thin amber line: the quiet future layer
        for u in (-3.4, 0, 3.4):                                                                                                # gooseneck sign lamps
            M.box('metal', u - .025, u + .025, SB1 + .25, SB1 + .3, WALL, WALL + .78, faces='ftblr'); M.box('metal', u - .025, u + .025, SB1 + .02, SB1 + .3, WALL + .73, WALL + .78, faces='flrk')
            M.box('metal', u - .17, u + .17, SB1 - .06, SB1 + .03, WALL + .6, WALL + .92, faces='ftlrk'); M.box('glow', u - .1, u + .1, SB1 - .075, SB1 - .06, WALL + .66, WALL + .86, (1.0, .78, .5), faces='b')
    # ---- storefront: iron posts, bulkheads, display glass, transoms, door
    dw = 1.0                                                    # half width of the door bay
    if lod:
        M.quad('glass', [(-pe, .6, WALL), (pe, .6, WALL), (pe, GF - .1, WALL), (-pe, GF - .1, WALL)]); M.quad('paint', [(-pe, 0, WALL), (pe, 0, WALL), (pe, .6, WALL), (-pe, .6, WALL)], paint)
    else:
        SG = .06
        for (a, b) in [(-pe, -dw), (dw, pe)]:
            M.box('paint', a, b, 0, .62, 0, .2, paint, aof=lambda q: .7 + .3 * min(1, q[1] / .5), faces='ft')              # bulkhead
            n = 3; pw = (b - a) / n
            for i in range(n):                                                                                              # raised bulkhead panels
                M.box('paint', a + i * pw + .12, a + (i + 1) * pw - .12, .12, .5, .2, .235, [c * 1.12 for c in paint], faces='ftblr')
            fl = spec.get('seed', 0) % 2; M.quad('room', [(a, .62, SG), (b, .62, SG), (b, 3.05, SG), (a, 3.05, SG)], uv=[(1 - fl, 1), (fl, 1), (fl, 0), (1 - fl, 0)])
            M.box('paint', a, b, 3.05, 3.17, 0, .16, paint, faces='ftb')                                                    # transom bar
            M.quad('room', [(a, 3.17, SG), (b, 3.17, SG), (b, GF - .22, SG), (a, GF - .22, SG)], uv=[(0, .2), (1, .2), (1, 0), (0, 0)])
            m = 5; tw = (b - a) / m
            for i in range(1, m): M.box('paint', a + i * tw - .025, a + i * tw + .025, 3.17, GF - .22, SG, .14, paint, faces='flr')
            M.box('paint', a + (b - a) / 2 - .03, a + (b - a) / 2 + .03, .62, 3.05, SG, .13, paint, faces='flr')            # display window mullion
        for u in (-pe, -dw, dw, pe):                                                                                        # cast iron posts
            M.box('metal', u - .09, u + .09, 0, GF - .22, 0, WALL, faces='flr'); M.box('metal', u - .13, u + .13, 0, .3, 0, WALL + .05, faces='fltr'); M.box('metal', u - .13, u + .13, GF - .5, GF - .22, 0, WALL + .05, faces='flbr')
        # door bay: a pair of glazed doors with a transom over them
        for (a, b) in [(-dw + .09, 0), (0, dw - .09)]:
            M.box('paint', a + .02, b - .02, 0, 2.55, 0, .09, [c * .9 for c in paint], faces='ftlr')
            M.quad('glass', [(a + .16, .95, .095), (b - .16, .95, .095), (b - .16, 2.38, .095), (a + .16, 2.38, .095)])
            M.box('metal', (a + .08 if a < -.01 else b - .16), (a + .16 if a < -.01 else b - .08), 1.0, 1.35, .09, .15, faces='ftblr') if False else None
        M.box('metal', -.2, -.14, 1.0, 1.4, .09, .16, faces='ftblr'); M.box('metal', .14, .2, 1.0, 1.4, .09, .16, faces='ftblr')   # pull handles
        M.box('paint', -dw + .09, dw - .09, 2.55, 2.68, 0, .16, paint, faces='ftb')
        M.quad('room', [(-dw + .09, 2.68, SG), (dw - .09, 2.68, SG), (dw - .09, GF - .22, SG), (-dw + .09, GF - .22, SG)], uv=[(.3, .26), (.7, .26), (.7, 0), (.3, 0)])
        M.box('stone', -dw + .09, dw - .09, 0, .06, 0, WALL + .2, stone, faces='ft')                                          # threshold
        M.box('paint', -pe, pe, GF - .22, GF + .02, 0, WALL + .1, paint, aof=lambda q: .72 if q[1] < GF - .2 else 1.0, faces='fbt')   # storefront head beam
        M.box('glow', -pe + .1, pe - .1, GF - .245, GF - .22, WALL + .02, WALL + .06, (1.0, .62, .2), faces='fb')
    # ---- sloped canvas awning over each display window, on thin iron arms
    if not lod:
        for (a, b) in [(-pe + .1, -dw - .15), (dw + .15, pe - .1)]:
            y1, y0, d1 = 3.92, 3.12, WALL + 1.45
            M.quad('awning', [(a, y0, d1), (b, y0, d1), (b, y1, WALL), (a, y1, WALL)], aw, [.92, .92, 1, 1], uv=[(a / .8, 1), (b / .8, 1), (b / .8, 0), (a / .8, 0)])
            M.quad('awning', [(a, y0 - .26, d1), (b, y0 - .26, d1), (b, y0, d1), (a, y0, d1)], [c * .9 for c in aw], uv=[(a / .8, 1.2), (b / .8, 1.2), (b / .8, 1), (a / .8, 1)])   # valance
            M.quad('awning', [(a, y0, d1), (a, y1, WALL), (a, y0, WALL), (a, y0, WALL)], [c * .8 for c in aw]); M.quad('awning', [(b, y0, WALL), (b, y1, WALL), (b, y0, d1), (b, y0, d1)], [c * .8 for c in aw])
            for u in (a + .04, b - .04): M.box('metal', u - .02, u + .02, y0 - .02, y0 + .02, WALL, d1, faces='fblr')

SPECS = {   # one honest masonry front per venue; colours are tints on the brick and paint textures
    'The Honky-Tonk':      dict(wall='brick_a', tint=(1.0, .96, .94), paint=(.1, .2, .16), frame=(.86, .84, .78), awning=(.2, .45, .56), rows=[(7.15, 2.1, 4, 0), (10.55, 2.0, 4, 0)], pediment=True, seed=1),
    'Vinyl Barn':          dict(wall='brick_b', tint=(.2, .21, .23), paint=(.6, .44, .16), frame=(.12, .12, .13), awning=(.62, .5, .2), rows=[(7.3, 2.5, 3, .28)], ww=1.5, stone=(.78, .76, .72), seed=2),
    'Neon Taco':           dict(wall='brick_b', tint=(.84, .7, .5), paint=(.13, .3, .24), frame=(.2, .16, .12), awning=(.3, .56, .34), rows=[(6.95, 1.15, 5, 0)], ww=1.0, seed=3),
    'Hot Chicken 3050':    dict(wall='brick_a', tint=(1.12, .86, .74), paint=(.42, .1, .08), frame=(.9, .88, .8), awning=(.6, .34, .18), rows=[(7.3, 2.5, 4, .24)], seed=4),
    'Hat Bar':             dict(wall='ashlar', tint=(1, 1, 1), paint=(.12, .14, .24), frame=(.14, .14, .16), awning=(.44, .36, .58), rows=[(6.95, 1.15, 3, 0)], ww=1.9, cap='stone', seed=5),
    'Steel Guitar Saloon': dict(wall='brick_a', tint=(.82, .7, .64), paint=(.07, .07, .08), frame=(.74, .56, .3), awning=(.56, .24, .38), rows=[(7.15, 2.1, 3, 0), (10.55, 2.0, 3, .22)], ww=1.5, pediment=True, seed=6),
}
BLOCK = [('The Honky-Tonk', -8, -25, 14), ('Vinyl Barn', -8, -38, 11.5), ('Neon Taco', -8, -51, 9), ('Hot Chicken 3050', 8, -25, 11.5), ('Hat Bar', 8, -38, 9), ('Steel Guitar Saloon', 8, -51, 14)]
Z0, Z1 = -57.5, -18.5

def street(M):
    M.xf = lambda q: np.array([q[0], q[1], q[2]])
    F = lambda m, x0, x1, y, col=(1, 1, 1), uv=None, z0=Z0, z1=Z1: M.quad(m, [(x0, y, z1), (x1, y, z1), (x1, y, z0), (x0, y, z0)], col, uv=uv)
    F('road', -4.6, 4.6, 0)
    for x in (-.17, .07): F('paint', x, x + .1, .004, (.78, .62, .16))                       # worn double yellow centre line
    for x in (-4.45, 4.33): F('paint', x, x + .12, .004, (.8, .8, .78))                      # white edge lines
    for s in (-1, 1):
        a, b = (4.6, 4.92) if s > 0 else (-4.92, -4.6)
        F('stone', a, b, .012, (.62, .62, .64)); F('walk', min(s * 4.92, s * 8.0), max(s * 4.92, s * 8.0), .008)
        # soft contact shadows: in the gutter, along the building line, and under the awnings
        g0, g1 = (4.6, 4.05) if s > 0 else (-4.6, -4.05)
        M.quad('shadow', [(g0, .006, Z1), (g1, .006, Z1), (g1, .006, Z0), (g0, .006, Z0)] if s < 0 else [(g1, .006, Z1), (g0, .006, Z1), (g0, .006, Z0), (g1, .006, Z0)], (0, 0, 0), uv=[(0, 0), (0, 1), (1, 1), (1, 0)] if s < 0 else [(0, 1), (0, 0), (1, 0), (1, 1)])
        w0, w1 = s * 7.62, s * 6.2
        pts = [(w0, .014, Z1), (w1, .014, Z1), (w1, .014, Z0), (w0, .014, Z0)]; uvs = [(0, 0), (0, 1), (1, 1), (1, 0)]
        if s > 0: pts = [pts[1], pts[0], pts[3], pts[2]]; uvs = [uvs[1], uvs[0], uvs[3], uvs[2]]
        M.quad('shadow', pts, (0, 0, 0), uv=uvs)

def build(lod=0):
    F = Mesh(); S = Mesh()
    for (name, fx, cz, H) in BLOCK:
        ox = -1 if fx > 0 else 1; su = -ox
        F.xf = (lambda fx, cz, ox, su: (lambda q: np.array([fx + ox * q[2], q[1], cz + su * q[0]])))(fx, cz, ox, su)
        facade(F, 12, H, SPECS[name], lod)
    if not lod: street(S)
    return F, S

# ----------------------------------------------------------------------------- GLB writer
def write_glb(path, nodes, T, bare=()):
    """bare: material names written without textures (the add-on swaps in the copy another model already loaded)."""
    bufs = []; views = []; accs = []; images = []; textures = []; materials = []; meshes = []; gnodes = []
    def view(data, target=None):
        off = sum(len(b) for b in bufs); pad = (-len(data)) % 4; bufs.append(data + b'\0' * pad)
        v = dict(buffer=0, byteOffset=off, byteLength=len(data));
        if target: v['target'] = target
        views.append(v); return len(views) - 1
    def acc(arr, ctype, typ, target=None, mm=False, norm=False):
        a = dict(bufferView=view(arr.tobytes(), target), componentType=ctype, count=len(arr), type=typ)
        if norm: a['normalized'] = True
        if mm: a['min'] = arr.min(0).tolist(); a['max'] = arr.max(0).tolist()
        accs.append(a); return len(accs) - 1
    tix = {}
    def tex(name):
        if name not in tix:
            images.append(dict(bufferView=view(T[name]), mimeType=mime(T[name]), name=name)); textures.append(dict(source=len(images) - 1, sampler=0)); tix[name] = len(textures) - 1
        return dict(index=tix[name])
    mix = {}
    def mat(name):
        if name in mix: return mix[name]
        d = MATS[name]; pbr = dict(metallicFactor=d.get('metal', 0.0), roughnessFactor=d.get('rough', .8)); m = dict(name=name, pbrMetallicRoughness=pbr)
        if name in bare or bare == 'all': materials.append(m); mix[name] = len(materials) - 1; return mix[name]
        if 'tex' in d: pbr['baseColorTexture'] = tex(d['tex'])
        if 'color' in d: pbr['baseColorFactor'] = list(d['color']) + [1.0]
        if 'nrm' in d: m['normalTexture'] = tex(d['nrm'])
        if 'orm' in d: pbr['metallicRoughnessTexture'] = tex(d['orm']); m['occlusionTexture'] = tex(d['orm'])
        if 'emissive' in d: m['emissiveFactor'] = list(d['emissive'])
        if d.get('emissive_tex'): m['emissiveFactor'] = [1, 1, 1]; m['emissiveTexture'] = tex(d['tex']); pbr['baseColorFactor'] = [.04, .04, .04, 1]
        if d.get('blend'): m['alphaMode'] = 'BLEND'
        if d.get('double'): m['doubleSided'] = True
        if d.get('clearcoat'): m['extensions'] = dict(KHR_materials_clearcoat=dict(clearcoatFactor=d['clearcoat'], clearcoatRoughnessFactor=d.get('ccrough', .08)))
        materials.append(m); mix[name] = len(materials) - 1; return mix[name]
    stats = {}
    for (nname, M) in nodes:
        prims = []
        for mname, a in M.p.items():
            pos = np.array(a['pos'], np.float32); idx = np.array(a['idx'], np.uint32 if len(pos) > 65535 else np.uint16)
            prims.append(dict(attributes=dict(POSITION=acc(pos, 5126, 'VEC3', 34962, True), NORMAL=acc(np.array(a['nrm'], np.float32), 5126, 'VEC3', 34962), TEXCOORD_0=acc(np.array(a['uv'], np.float32), 5126, 'VEC2', 34962), COLOR_0=acc((np.array(a['col'], np.float32).clip(0, 1) * 255 + .5).astype(np.uint8), 5121, 'VEC4', 34962, norm=True)),
                              indices=acc(idx, 5125 if idx.dtype == np.uint32 else 5123, 'SCALAR', 34963), material=mat(mname)))
            stats.setdefault(nname, {})[mname] = len(idx) // 3
        meshes.append(dict(name=nname, primitives=prims)); gnodes.append(dict(name=nname, mesh=len(meshes) - 1))
    g = dict(asset=dict(version='2.0', generator='ville broadway_block.py'), scene=0, scenes=[dict(nodes=list(range(len(gnodes))))], nodes=gnodes, meshes=meshes, materials=materials,
             textures=textures, images=images, samplers=[dict(magFilter=9729, minFilter=9987, wrapS=10497, wrapT=10497)], accessors=accs, bufferViews=views, buffers=[dict(byteLength=sum(len(b) for b in bufs))])
    if any('extensions' in m for m in materials): g['extensionsUsed'] = ['KHR_materials_clearcoat']
    js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * ((-len(js)) % 4); bin_ = b''.join(bufs)
    with open(path, 'wb') as f:
        f.write(struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(bin_))); f.write(struct.pack('<II', len(js), 0x4E4F534A)); f.write(js); f.write(struct.pack('<II', len(bin_), 0x004E4942)); f.write(bin_)
    return stats

if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    T = build_textures()
    F, S = build(0); st = write_glb(os.path.join(out, 'block.glb'), [('facades', F), ('street', S)], T)
    F1, _ = build(1); st1 = write_glb(os.path.join(out, 'block_lod1.glb'), [('facades', F1)], T, bare='all')
    rep = dict(block=dict(bytes=os.path.getsize(os.path.join(out, 'block.glb')), triangles=dict(facades=F.tris, street=S.tris), by_material=st),
               lod1=dict(bytes=os.path.getsize(os.path.join(out, 'block_lod1.glb')), triangles=F1.tris), textures={k: len(v) for k, v in T.items()})
    json.dump(rep, open(os.path.join(out, 'report.json'), 'w'), indent=1); print(json.dumps(rep))
