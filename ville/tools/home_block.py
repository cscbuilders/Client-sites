#!/usr/bin/env python3
"""Residential lane next to Broadway, draft asset pipeline (original procedural assets, no third-party art).

Replaces the eight plain box houses at x 15.5..69.5, z 40..48 and z 60..68 with real 3D houses that keep the same
9 x 8 footprints (so the game's own walking collision still matches), and adds a lane between the two rows with
curbs, sidewalks, driveways, parked cars and a truck, trees, fences, mailboxes and lamps.
Writes homes.glb and homes.json (soft colliders for the cars and tree trunks).
Usage: python3 ville/tools/home_block.py ville/live/models/broadway
"""
import sys, os, json, math
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import broadway_block as bb
from broadway_block import Mesh, MATS, tnoise, fbm, normal_from_height, to_jpg, u8, write_glb

MATS.update({
    'siding': dict(tex='siding_a', nrm='siding_n', orm='siding_orm', scale=(1.6, 1.6), rough=1.0),
    'shingle': dict(tex='shingle_a', nrm='shingle_n', orm='shingle_orm', scale=(2.0, 2.0), rough=1.0),
    'soft': dict(tex='soft', scale=(1, 1), rough=1, blend=True),
    'plate': dict(tex='plate_a', scale=(1, 1), rough=.45),
    'deck': dict(tex='deck_a', scale=(1.2, 1.2), rough=.78),
    'leaf': dict(tex='leaf_a', scale=(1.4, 1.4), rough=.95),
    'carpaint': dict(color=(1, 1, 1), scale=(1, 1), rough=.38, metal=.35, clearcoat=1.0, ccrough=.07),
    'tire': dict(color=(.045, .045, .05), scale=(1, 1), rough=.92),
    'chrome': dict(color=(.84, .85, .87), scale=(1, 1), rough=.2, metal=1.0),
})
COLLIDERS = []          # world rectangles [x0, x1, z0, z1] the add-on keeps the player out of
TREES = []              # [x, z, yaw degrees, width scale, height scale] for the instanced tree
LOD = False             # True while building the far version: no small parts, flat windows, coarse curves
MATS['paint']['rough'] = .58

def home_textures(T):
    n = 256; yy, xx = np.mgrid[0:n, 0:n].astype(np.float32)
    fy = (yy % 25.6) / 25.6                                                 # lap siding: 10 boards per 1.6 m tile (16 cm exposure)
    grain = tnoise(n, 1.0, 201) * .04 + tnoise(n, 7, 203)[:, :1] * .04 + tnoise(n, 40, 205)[:1, :] * .03
    lap = np.clip(fy / .12, 0, 1)                                           # shadow under the board above
    a = (.86 + .08 * fy + grain) * (.5 + .5 * lap)
    T['siding_a'] = to_jpg(u8(np.stack([a, a, a], -1)), 88); T['siding_n'] = to_jpg(normal_from_height(fy * 1.1 + grain * .8, 2.6), 86)
    T['siding_orm'] = to_jpg(u8(np.stack([.55 + .45 * lap, .56 + .5 * grain + .12 * (1 - lap), np.zeros_like(lap)], -1)), 84)
    n = 512; yy, xx = np.mgrid[0:n, 0:n].astype(np.float32); row = (yy // 32).astype(int)       # shingles: 16 rows per 2 m tile
    xo = (xx + (row % 2) * 32) % n; tab = (xo // 64).astype(int); fy = (yy % 32) / 32; fx = (xo % 64)
    rg = np.random.default_rng(211); tone = rg.random((16, 8))[row % 16, tab % 8]
    a = (.66 + .22 * tone + .08 * tnoise(n, .8, 213)) * np.where(fy < .14, .5, 1.0) * np.where(fx < 2.5, .6, 1.0) * (.9 + .1 * fy)
    gran = tnoise(n, .5, 215)                                               # mineral granules
    a = a * (.92 + .16 * gran)
    T['shingle_a'] = to_jpg(u8(np.stack([a, a, a * 1.02], -1)), 86); T['shingle_n'] = to_jpg(normal_from_height(fy * 1.0 + .15 * tone + .12 * (fx > 2.5) + .12 * gran, 2.4), 84)
    occ = np.where(fy < .14, .55, 1.0) * np.where(fx < 2.5, .7, 1.0)
    T['shingle_orm'] = to_jpg(u8(np.stack([occ, .84 + .12 * gran, np.zeros_like(occ)], -1))[::2, ::2], 82)
    t_ = np.linspace(0, 1, 64); f1 = np.clip(np.minimum(t_, 1 - t_) / .24, 0, 1); f1 = f1 * f1 * (3 - 2 * f1)   # soft rounded-rectangle contact shadow
    T['soft'] = bb.to_png(np.dstack([np.zeros((64, 64, 3)), np.outer(f1, f1) * 255]).astype(np.uint8))
    from PIL import Image as _I, ImageDraw as _D, ImageFont as _F
    im = _I.new('RGB', (128, 64), (232, 230, 222)); d_ = _D.Draw(im); d_.rectangle([2, 2, 125, 61], outline=(30, 40, 70), width=2)
    d_.text((64, 26), 'VILLE', font=_F.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 30), fill=(26, 38, 78), anchor='mm'); d_.text((64, 50), 'NASHVILLE 3050', font=_F.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 9), fill=(150, 60, 40), anchor='mm')
    T['plate_a'] = to_jpg(np.array(im), 90)
    n = 256; yy, xx = np.mgrid[0:n, 0:n].astype(np.float32); fx = (xx % 32)
    a = (.8 + .12 * tnoise(n, 9, 221)[:1, :] + .06 * tnoise(n, .9, 223)) * np.where(fx < 2, .45, 1.0)
    T['deck_a'] = to_jpg(u8(np.stack([a, a * .97, a * .93], -1)), 86)
    f = fbm(n, 231); sp = tnoise(n, 1.4, 233)
    a = .55 + .45 * f; a = np.where(sp > .68, a * 1.18, np.where(sp < .3, a * .7, a))
    T['leaf_a'] = to_jpg(u8(np.stack([a * .96, a, a * .9], -1)), 84)
    return T

# ----------------------------------------------------------------------------- low-level helpers
def place(M, cx, cz, yaw=0.0):
    c, s = math.cos(yaw), math.sin(yaw)
    M.xf = lambda q: np.array([cx + c * q[0] + s * q[2], q[1], cz - s * q[0] + c * q[2]])
    M.tw = lambda x, z: (cx + c * x + s * z, cz - s * x + c * z)
    return lambda x, z: (cx + c * x + s * z, cz - s * x + c * z)

def cub(M, m, x0, x1, y0, y1, z0, z1, col=(1, 1, 1), faces='xXyYzZ', ao=None):
    A = ao or (lambda q: 1.0)
    def Q(pts, k=1.0): M.quad(m, pts, col, [A(q) * k for q in pts])
    if 'Z' in faces: Q([(x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)])
    if 'z' in faces: Q([(x1, y0, z0), (x0, y0, z0), (x0, y1, z0), (x1, y1, z0)])
    if 'X' in faces: Q([(x1, y0, z1), (x1, y0, z0), (x1, y1, z0), (x1, y1, z1)], .9)
    if 'x' in faces: Q([(x0, y0, z0), (x0, y0, z1), (x0, y1, z1), (x0, y1, z0)], .9)
    if 'Y' in faces: Q([(x0, y1, z1), (x1, y1, z1), (x1, y1, z0), (x0, y1, z0)])
    if 'y' in faces: Q([(x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1)], .6)

def emit(M, m, P, N, C, I, UV=None):
    """Raw triangles with given normals (smooth shading). Points and normals are local."""
    a = M._a(m); base = len(a['pos'])
    for k in range(len(P)):
        p = np.array(P[k], float); w = M.xf(p); wn = M.xf(p + np.array(N[k], float)) - w
        c = C[k] if hasattr(C[0], '__len__') else C
        a['pos'].append(w); a['nrm'].append(wn / max(np.linalg.norm(wn), 1e-9)); a['uv'].append(UV[k] if UV is not None else (float(p[0] + p[2]), float(-p[1]))); a['col'].append((c[0], c[1], c[2], 1.0))
    a['idx'] += [base + i for i in I]; M.tris += len(I) // 3

def surface(M, m, G, col, wrap=True, uvs=None):
    """Smooth grid surface G[i][j] (j wraps when wrap). Normals face away from the grid's centre."""
    G = np.array(G, float); ni, nj = G.shape[:2]
    gi0 = np.concatenate([G[:1], G[:-1]], 0); gi1 = np.concatenate([G[1:], G[-1:]], 0)
    if wrap: gj0 = np.roll(G, 1, 1); gj1 = np.roll(G, -1, 1)
    else: gj0 = np.concatenate([G[:, :1], G[:, :-1]], 1); gj1 = np.concatenate([G[:, 1:], G[:, -1:]], 1)
    N = np.cross(gi1 - gi0, gj1 - gj0); ln = np.linalg.norm(N, axis=-1, keepdims=True)
    cen = G.reshape(-1, 3).mean(0); out = G - cen; N = np.where(ln > 1e-9, N / np.maximum(ln, 1e-9), out / np.maximum(np.linalg.norm(out, axis=-1, keepdims=True), 1e-9))
    flip = (N * out).sum() < 0
    if flip: N = -N
    C = col if (hasattr(col, 'shape') and col.ndim == 3) else np.broadcast_to(np.array(col, float), (ni, nj, 3))
    P = G.reshape(-1, 3); I = []
    for i in range(ni - 1):
        for j in range(nj if wrap else nj - 1):
            a, b, c, d = i * nj + j, (i + 1) * nj + j, (i + 1) * nj + (j + 1) % nj, i * nj + (j + 1) % nj
            I += ([a, d, c, a, c, b] if flip else [a, b, c, a, c, d])
    emit(M, m, P, N.reshape(-1, 3), C.reshape(-1, 3), I, uvs)

def fan(M, m, ring, n, col):
    """Flat cap over a closed ring, facing n."""
    ring = [np.array(p, float) for p in ring]; c = sum(ring) / len(ring); n = np.array(n, float)
    P = [c] + ring; I = []
    for k in range(len(ring)):
        a, b = 1 + k, 1 + (k + 1) % len(ring)
        I += [0, a, b] if np.dot(np.cross(ring[k] - c, ring[(k + 1) % len(ring)] - c), n) > 0 else [0, b, a]
    emit(M, m, P, [n] * len(P), col, I)

def solid(M, x0, x1, z0, z1):
    cs = [M.tw(a, b) for a in (x0, x1) for b in (z0, z1)]
    COLLIDERS.append([round(min(c[0] for c in cs), 2), round(max(c[0] for c in cs), 2), round(min(c[1] for c in cs), 2), round(max(c[1] for c in cs), 2)])

def blob(M, m, c, r, col, seed, ni=7, nj=10, jit=.14):
    if LOD: ni, nj = min(ni, 4), min(nj, 6)
    rg = np.random.default_rng(seed); G = np.zeros((ni, nj, 3)); C = np.zeros((ni, nj, 3))
    for i in range(ni):
        th = math.pi * (i + .0) / (ni - 1)
        for j in range(nj):
            ph = 2 * math.pi * j / nj; k = 1 + jit * (rg.random() - .5) * 2 * math.sin(th)
            d = np.array([math.sin(th) * math.cos(ph), math.cos(th), math.sin(th) * math.sin(ph)])
            G[i, j] = np.array(c) + d * np.array(r) * k; C[i, j] = np.array(col) * (.62 + .38 * (d[1] * .5 + .5)) * (.9 + .2 * rg.random())
    surface(M, m, G, C)

def cyl(M, m, c, r, h, col, n=8, r1=None):
    r1 = r if r1 is None else r1
    G = [[(c[0] + (r if i == 0 else r1) * math.cos(2 * math.pi * j / n), c[1] + i * h, c[2] + (r if i == 0 else r1) * math.sin(2 * math.pi * j / n)) for j in range(n)] for i in range(2)]
    surface(M, m, G, col)

# facade-space mappers: P(u, v, d) with u x v = d (outward)
def PF(zc): return lambda u, v, d=0.0: (u, v, zc + d)
def PB(zc): return lambda u, v, d=0.0: (-u, v, zc - d)
def PR(xc): return lambda u, v, d=0.0: (xc + d, v, -u)
def PL(xc): return lambda u, v, d=0.0: (xc - d, v, u)

def pbox(M, m, P, u0, u1, v0, v1, d0, d1, col=(1, 1, 1), faces='flrtb', k=1.0):
    Q = lambda pts, f=1.0: M.quad(m, pts, col, [f * k] * 4)
    if 'f' in faces: Q([P(u0, v0, d1), P(u1, v0, d1), P(u1, v1, d1), P(u0, v1, d1)])
    if 'l' in faces: Q([P(u0, v0, d0), P(u0, v0, d1), P(u0, v1, d1), P(u0, v1, d0)], .85)
    if 'r' in faces: Q([P(u1, v0, d1), P(u1, v0, d0), P(u1, v1, d0), P(u1, v1, d1)], .85)
    if 't' in faces: Q([P(u0, v1, d1), P(u1, v1, d1), P(u1, v1, d0), P(u0, v1, d0)])
    if 'b' in faces: Q([P(u0, v0, d0), P(u1, v0, d0), P(u1, v0, d1), P(u0, v0, d1)], .6)

def wall(M, m, P, u0, u1, v0, v1, holes, col, ao):
    us = sorted(set([u0, u1] + [h[0] for h in holes] + [h[1] for h in holes]))
    for i in range(len(us) - 1):
        a, b = us[i], us[i + 1]; hs = sorted([h for h in holes if h[0] <= a + 1e-6 and h[1] >= b - 1e-6], key=lambda h: h[2]); segs = []; y = v0
        for h in hs: segs.append((y, h[2])); y = h[3]
        segs.append((y, v1))
        for (c0, c1) in segs:
            if c1 - c0 > 1e-4: pts = [P(a, c0), P(b, c0), P(b, c1), P(a, c1)]; M.quad(m, pts, col, [ao(q) for q in pts])

def hwin(M, P, u0, u1, v0, v1, trim, lit, shut=None):
    """House window: inset glass, reveals, trim boards, sill, muntins, optional shutters."""
    g = 'room_up' if lit else 'glass'
    if lit: cx = (80, 200, 320, 440)[int(abs(u0) * 7) % 4] / 512; guv = [(cx - .1, .44), (cx + .1, .44), (cx + .1, .02), (cx - .1, .02)]
    else: guv = [(0, 1), (1, 1), (1, 0), (0, 0)]
    if LOD:
        M.quad(g, [P(u0, v0, .012), P(u1, v0, .012), P(u1, v1, .012), P(u0, v1, .012)], uv=guv); pbox(M, 'paint', P, u0 - .09, u1 + .09, v0 - .09, v0, 0, .05, trim, faces='f'); pbox(M, 'paint', P, u0 - .09, u1 + .09, v1, v1 + .1, 0, .05, trim, faces='f'); return
    I = -.07
    M.quad(g, [P(u0, v0, I), P(u1, v0, I), P(u1, v1, I), P(u0, v1, I)], uv=guv)
    dk = [c * .7 for c in trim]
    M.quad('paint', [P(u0, v0, I), P(u0, v1, I), P(u0, v1, 0), P(u0, v0, 0)], dk); M.quad('paint', [P(u1, v0, 0), P(u1, v1, 0), P(u1, v1, I), P(u1, v0, I)], dk)
    M.quad('paint', [P(u0, v1, 0), P(u1, v1, 0), P(u1, v1, I), P(u0, v1, I)], [c * .6 for c in trim]); M.quad('paint', [P(u0, v0, I), P(u1, v0, I), P(u1, v0, 0), P(u0, v0, 0)], trim)
    t = .09
    for (a, b, c0, c1) in [(u0 - t, u0, v0 - t, v1 + t), (u1, u1 + t, v0 - t, v1 + t), (u0, u1, v1, v1 + t * 1.3)]: pbox(M, 'paint', P, a, b, c0, c1, 0, .035, trim)
    pbox(M, 'paint', P, u0 - t - .04, u1 + t + .04, v0 - .08, v0, 0, .09, trim)                                   # sill
    um = (u0 + u1) / 2; vm = (v0 + v1) / 2
    for (a, b, c0, c1) in [(um - .022, um + .022, v0, v1), (u0, u1, vm - .022, vm + .022), (u0, u0 + .04, v0, v1), (u1 - .04, u1, v0, v1), (u0, u1, v0, v0 + .04), (u0, u1, v1 - .04, v1)]:
        pbox(M, 'paint', P, a, b, c0, c1, I, I + .03, trim, faces='f')
    if shut:
        for (a, b) in [(u0 - t - .36, u0 - t - .02), (u1 + t + .02, u1 + t + .36)]:
            pbox(M, 'paint', P, a, b, v0 - .02, v1 + .02, 0, .03, shut, faces='flr')
            for k in range(1, 7): pbox(M, 'paint', P, a + .04, b - .04, v0 + (v1 - v0) * k / 7 - .012, v0 + (v1 - v0) * k / 7 + .012, .03, .038, [c * .55 for c in shut], faces='f')

def hdoor(M, P, uc, v0, col, trim, w=.95, h=2.05, lite=True):
    u0, u1 = uc - w / 2, uc + w / 2
    if LOD: pbox(M, 'paint', P, u0, u1, v0, v0 + h, 0, .04, col, faces='f'); return
    pbox(M, 'paint', P, u0, u1, v0, v0 + h, 0, .04, col)
    for (a, b, c0, c1) in [(u0 - .1, u0, v0, v0 + h + .1), (u1, u1 + .1, v0, v0 + h + .1), (u0 - .1, u1 + .1, v0 + h, v0 + h + .13)]: pbox(M, 'paint', P, a, b, c0, c1, 0, .06, trim)
    dk = [c * .72 for c in col]
    for (a, b, c0, c1) in [(u0 + .1, uc - .04, v0 + .14, v0 + .95), (uc + .04, u1 - .1, v0 + .14, v0 + .95)] + ([] if lite else [(u0 + .1, uc - .04, v0 + 1.1, v0 + h - .14), (uc + .04, u1 - .1, v0 + 1.1, v0 + h - .14)]):
        pbox(M, 'paint', P, a, b, c0, c1, .04, .046, dk, faces='f')
    if lite: M.quad('room_up', [P(u0 + .12, v0 + 1.15, .045), P(u1 - .12, v0 + 1.15, .045), P(u1 - .12, v0 + h - .14, .045), P(u0 + .12, v0 + h - .14, .045)], uv=[(.28, .4), (.5, .4), (.5, .05), (.28, .05)])
    pbox(M, 'chrome', P, u1 - .13, u1 - .07, v0 + .98, v0 + 1.06, .04, .09)
    pbox(M, 'metal', P, u1 + .26, u1 + .4, v0 + 1.78, v0 + 1.98, 0, .12); M.quad('glow', [P(u1 + .28, v0 + 1.7, .1), P(u1 + .38, v0 + 1.7, .1), P(u1 + .38, v0 + 1.79, .1), P(u1 + .28, v0 + 1.79, .1)], (1.0, .72, .36))   # porch light

# ----------------------------------------------------------------------------- roofs
def gable(M, a0, a1, b0, b1, e, rise, axis, col, trim, ov=.35, T=.11, gable_col=None, wm='siding', ends='fb'):
    """Gable roof. a: across the ridge, b: along it. axis 'z': ridge along z (a = x). axis 'x': ridge along x (a = z)."""
    fl = axis == 'x'; pt = (lambda a, b, y: (b, y, a)) if fl else (lambda a, b, y: (a, y, b))
    def Q(m, pts, c, uv=None, k=1.0):
        pts = [pt(*p) for p in pts]
        if len(pts) == 3: pts = [pts[1], pts[0], pts[2], pts[2]] if fl else [pts[0], pts[1], pts[2], pts[2]]
        elif fl: pts = [pts[0], pts[3], pts[2], pts[1]]; uv = None if uv is None else [uv[0], uv[3], uv[2], uv[1]]
        M.quad(m, pts, c, [k] * 4, uv=uv)
    am = (a0 + a1) / 2; half = (a1 - a0) / 2; A0, A1, B0, B1 = a0 - ov, a1 + ov, b0 - ov, b1 + ov; yA = e - rise * ov / half; yR = e + rise
    s = math.hypot(half + ov, yR - yA) / 2.0
    Q('shingle', [(A0, B1, yA), (am, B1, yR), (am, B0, yR), (A0, B0, yA)], col, [(B1 / 2, s), (B1 / 2, 0), (B0 / 2, 0), (B0 / 2, s)])
    Q('shingle', [(am, B1, yR), (A1, B1, yA), (A1, B0, yA), (am, B0, yR)], col, [(B1 / 2, 0), (B1 / 2, s), (B0 / 2, s), (B0 / 2, 0)])
    so = [c * .8 for c in trim]
    if not LOD: Q('paint', [(A0, B0, yA - T), (am, B0, yR - T), (am, B1, yR - T), (A0, B1, yA - T)], so, k=.75); Q('paint', [(am, B0, yR - T), (A1, B0, yA - T), (A1, B1, yA - T), (am, B1, yR - T)], so, k=.75)
    Q('paint', [(A0, B0, yA - T), (A0, B1, yA - T), (A0, B1, yA), (A0, B0, yA)], trim); Q('paint', [(A1, B1, yA - T), (A1, B0, yA - T), (A1, B0, yA), (A1, B1, yA)], trim)
    Q('paint', [(A0, B1, yA - T), (am, B1, yR - T), (am, B1, yR), (A0, B1, yA)], trim); Q('paint', [(am, B1, yR - T), (A1, B1, yA - T), (A1, B1, yA), (am, B1, yR)], trim)
    Q('paint', [(am, B0, yR - T), (A0, B0, yA - T), (A0, B0, yA), (am, B0, yR)], trim); Q('paint', [(A1, B0, yA - T), (am, B0, yR - T), (am, B0, yR), (A1, B0, yA)], trim)
    gc = gable_col or col
    if 'f' in ends: Q(wm, [(a0, b1, e), (a1, b1, e), (am, b1, yR)], gc)
    if 'b' in ends: Q(wm, [(a1, b0, e), (a0, b0, e), (am, b0, yR)], gc)
    return pt, yA

def hip(M, a0, a1, b0, b1, e, rise, axis, col, trim, ov=.35, T=.11):
    fl = axis == 'x'; pt = (lambda a, b, y: (b, y, a)) if fl else (lambda a, b, y: (a, y, b))
    def Q(m, pts, c, uv=None, k=1.0):
        pts = [pt(*p) for p in pts]
        if len(pts) == 3: pts = [pts[1], pts[0], pts[2], pts[2]] if fl else [pts[0], pts[1], pts[2], pts[2]]; uv = None
        elif fl: pts = [pts[0], pts[3], pts[2], pts[1]]; uv = None if uv is None else [uv[0], uv[3], uv[2], uv[1]]
        M.quad(m, pts, c, [k] * 4, uv=uv)
    am = (a0 + a1) / 2; half = (a1 - a0) / 2; A0, A1, B0, B1 = a0 - ov, a1 + ov, b0 - ov, b1 + ov; yA = e - rise * ov / half; yR = e + rise; H = min(half + ov, (B1 - B0) / 2 - .05)
    s = math.hypot(half + ov, yR - yA) / 2.0
    Q('shingle', [(A0, B1, yA), (am, B1 - H, yR), (am, B0 + H, yR), (A0, B0, yA)], col, [(B1 / 2, s), ((B1 - H) / 2, 0), ((B0 + H) / 2, 0), (B0 / 2, s)])
    Q('shingle', [(am, B1 - H, yR), (A1, B1, yA), (A1, B0, yA), (am, B0 + H, yR)], col, [((B1 - H) / 2, 0), (B1 / 2, s), (B0 / 2, s), ((B0 + H) / 2, 0)])
    Q('shingle', [(A0, B1, yA), (A1, B1, yA), (am, B1 - H, yR)], col); Q('shingle', [(A1, B0, yA), (A0, B0, yA), (am, B0 + H, yR)], col)
    Q('paint', [(A0, B0, yA - T), (A1, B0, yA - T), (A1, B1, yA - T), (A0, B1, yA - T)], [c * .8 for c in trim], k=.75)
    Q('paint', [(A0, B0, yA - T), (A0, B1, yA - T), (A0, B1, yA), (A0, B0, yA)], trim); Q('paint', [(A1, B1, yA - T), (A1, B0, yA - T), (A1, B0, yA), (A1, B1, yA)], trim)
    Q('paint', [(A0, B1, yA - T), (A1, B1, yA - T), (A1, B1, yA), (A0, B1, yA)], trim); Q('paint', [(A1, B0, yA - T), (A0, B0, yA - T), (A0, B0, yA), (A1, B0, yA)], trim)
    return pt, yA

# ----------------------------------------------------------------------------- house
F = .45   # floor height above the lawn

def house(M, S):
    x0, x1 = S['body']; zb = S['zb']; z0 = -4.0; hw = S['hw']; e = F + hw; col = S['col']; trim = S['trim']; wm = S.get('wall', 'siding'); lit = S.get('lit', ())
    ao = lambda q: (.78 + .22 * min(1, max(0, q[1]) / .9)) * (.8 + .2 * min(1, max(0, e - q[1]) / .6))
    cub(M, S.get('base', 'stone'), x0 - .04, x1 + .04, 0, F, z0 - .04, zb + .04, S.get('basec', (.7, .68, .64)), faces='xXzZ', ao=lambda q: .7 + .3 * min(1, q[1] / .4))
    if not LOD: cub(M, 'paint', x0 - .06, x1 + .06, F - .04, F + .06, z0 - .06, zb + .06, trim, faces='xXzZY')          # water table board
    # windows: (centre, width, sill, height)
    W = S.get('ww', 1.0); ws = F + .85; wh = 1.35
    fw = [(u, W, ws, wh) for u in S['fwin']]; dx = S['door']
    holes = lambda L: [] if LOD else [(u - w / 2, u + w / 2, s, s + h) for (u, w, s, h) in L]
    Pf, Pb, Pr, Pl = PF(zb), PB(z0), PR(x1), PL(x0)
    wall(M, wm, Pf, x0, x1, F, e, holes(fw), col, ao)
    for k, (u, w, s, h) in enumerate(fw): hwin(M, Pf, u - w / 2, u + w / 2, s, s + h, trim, ('f%d' % k) in lit, S.get('shut'))
    hdoor(M, Pf, dx, F, S['doorc'], trim, lite=S.get('lite', True))
    bw = [(u, 1.0, ws, wh) for u in S.get('bwin', (-1.6, 1.6)) if -x1 + .7 < u < -x0 - .7]
    wall(M, wm, Pb, -x1, -x0, F, e, holes(bw), col, ao)
    for k, (u, w, s, h) in enumerate(bw): hwin(M, Pb, u - w / 2, u + w / 2, s, s + h, trim, ('b%d' % k) in lit)
    g = S.get('garage'); depth = zb - z0
    rw = [] if (g and g[0] >= x1 - .01) else [(u, .9, ws, wh) for u in (-zb + depth * .28, -zb + depth * .72)]
    wall(M, wm, Pr, -zb, -z0, F, e, holes(rw), col, ao)
    for k, (u, w, s, h) in enumerate(rw): hwin(M, Pr, u - w / 2, u + w / 2, s, s + h, trim, ('r%d' % k) in lit)
    lw = [] if (g and g[1] <= x0 + .01) else [(u, .9, ws, wh) for u in (z0 + depth * .28, z0 + depth * .72)]
    wall(M, wm, Pl, z0, zb, F, e, holes(lw), col, ao)
    for k, (u, w, s, h) in enumerate(lw): hwin(M, Pl, u - w / 2, u + w / 2, s, s + h, trim, ('l%d' % k) in lit)
    for (cx_, cz_) in ([] if LOD else [(x0, z0), (x1, z0), (x0, zb), (x1, zb)]):                                        # corner boards
        cub(M, 'paint', cx_ - .06, cx_ + .06, F, e, cz_ - .06, cz_ + .06, trim, faces='xXzZ')
    # ---- roof
    porch = S.get('porch'); rt = S['roof']; rise = S['rise']; rc = S['roofc']; under = porch and porch[0] == 'under'
    if rt == 'gf':
        b1 = 3.86 if under else zb
        gable(M, x0, x1, z0, b1, e, rise, 'z', rc, trim, gable_col=S.get('gablec', col), wm=S.get('gablem', wm))
        if under: cub(M, wm, x0, x1, e - .02, e + .0, zb, b1, col, faces='')
        gv = e + rise * .42; zf = b1                                                                                   # attic window in the front gable
        hwin(M, PF(zf), -.38, .38, gv, gv + .62, trim, 'a' in lit)
        cub(M, 'shingle', (x0 + x1) / 2 - .1, (x0 + x1) / 2 + .1, e + rise - .03, e + rise + .05, z0 - .36, b1 + .36, [c * .8 for c in rc], faces='xXYzZ')   # ridge cap
        if not LOD: cyl(M, 'metal', (x0 + (x1 - x0) * .25, e + rise * .42, z0 + 1.6), .055, .5, (1, 1, 1), 6)
        for xs_, sg in ([] if LOD else [(x0, -1), (x1, 1)]):                                                            # gutters along both eaves
            cub(M, 'metal', xs_ + sg * .37 - .06, xs_ + sg * .37 + .06, e - rise * .35 / ((x1 - x0) / 2) - .1, e - rise * .35 / ((x1 - x0) / 2) + .01, z0 - .3, b1 + .3)
        if not LOD: cub(M, 'metal', x1 + .1, x1 + .18, 0.05, e - .15, z0 + .1, z0 + .18)
    elif rt == 'gs':
        gable(M, z0, zb, x0, x1, e, rise, 'x', rc, trim, gable_col=S.get('gablec', col), wm=S.get('gablem', wm))
        yg = e - rise * .35 / ((zb - z0) / 2)
        cub(M, 'shingle', x0 - .36, x1 + .36, e + rise - .03, e + rise + .05, (z0 + zb) / 2 - .1, (z0 + zb) / 2 + .1, [c * .8 for c in rc], faces='xXYzZ')   # ridge cap
        if not LOD:
            cyl(M, 'metal', (x1 - 1.3, e + rise * .42, z0 + (zb - z0) * .24), .055, .5, (1, 1, 1), 6)
            for zs_, sg in ((z0, -1), (zb, 1)): cub(M, 'metal', x0 - .3, x1 + .3, yg - .1, yg + .01, zs_ + sg * .37 - .06, zs_ + sg * .37 + .06)
            cub(M, 'metal', x0 - .14, x0 - .06, .05, e - .1, zb + .2, zb + .28)
        for dxm in S.get('dormers', ()):                                                                                # dormers on the front slope
            zm = (z0 + zb) / 2; zd = zb - .55; yd0 = e + rise * (1 - (zd - zm) / ((zb - z0) / 2)) - .15; yd1 = yd0 + 1.15
            cub(M, wm, dxm - .7, dxm + .7, yd0 - .5, yd1, zd - 1.5, zd, col, faces='xXZ')
            hwin(M, PF(zd), dxm - .4, dxm + .4, yd0 + .28, yd1 - .12, trim, ('d%.0f' % dxm) in lit)
            gable(M, dxm - .7, dxm + .7, zd - 1.7, zd, yd1, .42, 'z', rc, trim, ov=.16, gable_col=col, wm=wm, ends='f')
    else:
        hip(M, x0, x1, z0, zb, e, rise, 'z' if (zb - z0) > (x1 - x0) else 'x', rc, trim) if (zb - z0) > (x1 - x0) else hip(M, z0, zb, x0, x1, e, rise, 'x', rc, trim)
        if not LOD: cub(M, 'metal', x0 - .14, x0 - .06, .05, e - .1, zb + .2, zb + .28)
    if S.get('solar'):                                                                                                  # dark glass solar tiles on one slope (the 3050 layer)
        if rt == 'gs':
            zm = (z0 + zb) / 2; hf = (zb - z0) / 2; yy_ = lambda z: e + rise * (1 - (z - zm) / hf) + .035
            for k in range(3):
                a_, b_ = x0 + .8 + k * 1.75, x0 + .8 + k * 1.75 + 1.6; za, zc = zm + .35, zm + hf - .25
                M.quad('glass', [(a_, yy_(zc), zc), (b_, yy_(zc), zc), (b_, yy_(za), za), (a_, yy_(za), za)], uv=[(0, 1), (1, 1), (1, .1), (0, .1)])
        elif rt == 'gf':
            b1 = 3.86 if under else zb; xm = (x0 + x1) / 2; hf = (x1 - x0) / 2; yy_ = lambda x: e + rise * (1 - (x - xm) / hf) + .035
            for k in range(3):
                a_, b_ = z0 + .6 + k * 1.9, z0 + .6 + k * 1.9 + 1.75; xa, xc = xm + .35, xm + hf - .25
                M.quad('glass', [(xa, yy_(xa), b_), (xc, yy_(xc), b_), (xc, yy_(xc), a_), (xa, yy_(xa), a_)], uv=[(0, .1), (0, 1), (1, 1), (1, .1)])
    ch = S.get('chimney')
    if ch is not None:
        cub(M, 'brick_a', ch - .38, ch + .38, 0, e + rise + .55, z0 + 1.2, z0 + 1.95, S.get('chimc', (.9, .82, .78)), faces='xXzZ', ao=lambda q: .75 + .25 * min(1, q[1] / 1.0))
        cub(M, 'stone', ch - .45, ch + .45, e + rise + .55, e + rise + .67, z0 + 1.13, z0 + 2.02, (.7, .69, .66))
    # ---- porch
    if porch:
        kind, px0, px1 = porch; zp = 4.0
        cub(M, 'deck', px0, px1, F - .1, F, zb, zp, S.get('deckc', (.62, .56, .5)), faces='xXZY')
        cub(M, 'paint', px0 + .03, px1 - .03, 0, F - .1, zb, zp - .04, [c * .35 for c in trim], faces='xXZ')                 # dark skirt under the deck
        bh = (e - .02) if under else F + 2.4
        nb = max(2, int(round((px1 - px0) / 2.3)) + 1); posts = [px0 + .12 + k * (px1 - px0 - .24) / (nb - 1) for k in range(nb)]
        for px in posts:
            cub(M, 'paint', px - .08, px + .08, F, bh - .18, zp - .26, zp - .1, trim, faces='xXzZ')
            if LOD: continue
            cub(M, 'paint', px - .12, px + .12, F, F + .22, zp - .3, zp - .06, trim, faces='xXzZY'); cub(M, 'paint', px - .12, px + .12, bh - .34, bh - .18, zp - .3, zp - .06, trim, faces='xXzZy')
        cub(M, 'paint', px0, px1, bh - .18, bh, zp - .28, zp - .08, trim, faces='xXzZy')
        if not under:
            yw = e - .1; zf = zp + .22; yf = bh + .04; s = math.hypot(zf - zb, yw - yf) / 2
            M.quad('shingle', [(px0 - .2, yf, zf), (px1 + .2, yf, zf), (px1 + .2, yw, zb), (px0 - .2, yw, zb)], rc, uv=[((px0 - .2) / 2, s), ((px1 + .2) / 2, s), ((px1 + .2) / 2, 0), ((px0 - .2) / 2, 0)])
            M.quad('paint', [(px0 - .2, yf - .02, zb), (px1 + .2, yf - .02, zb), (px1 + .2, yf - .02, zf), (px0 - .2, yf - .02, zf)], [c * .85 for c in trim], [.7] * 4)
            M.quad('paint', [(px0 - .2, yf, zb), (px0 - .2, yf, zf), (px0 - .2, yw, zb), (px0 - .2, yw, zb)], trim); M.quad('paint', [(px1 + .2, yf, zf), (px1 + .2, yf, zb), (px1 + .2, yw, zb), (px1 + .2, yw, zb)], trim)
            cub(M, 'paint', px0 - .2, px1 + .2, yf - .12, yf, zf - .02, zf + .02, trim, faces='Zy'); cub(M, 'metal', px0 - .25, px1 + .25, yf - .1, yf + .0, zf + .02, zf + .12)
        # railing with a gap at the steps
        sx0, sx1 = dx - .75, dx + .75
        for (a_, b_) in [(px0 + .2, sx0), (sx1, px1 - .2)]:
            if b_ - a_ < .5 or LOD: continue
            cub(M, 'paint', a_, b_, F + .84, F + .9, zp - .22, zp - .14, trim, faces='zZYy'); cub(M, 'paint', a_, b_, F + .1, F + .15, zp - .21, zp - .15, trim, faces='zZY')
            nb_ = int((b_ - a_) / .15)
            for k in range(1, nb_): xb = a_ + k * (b_ - a_) / nb_; cub(M, 'paint', xb - .02, xb + .02, F + .15, F + .84, zp - .2, zp - .16, trim, faces='zZ')
        for (zs0, zs1) in ((zb, zp - .2),):   # side rails                                                                              # side rails
            for xs_ in (() if LOD else (px0 + .08, px1 - .08)):
                if True:
                    cub(M, 'paint', xs_ - .04, xs_ + .04, F + .84, F + .9, zs0, zs1, trim, faces='xXYy')
                    for k in range(1, int((zs1 - zs0) / .15)): zz = zs0 + k * (zs1 - zs0) / int((zs1 - zs0) / .15); cub(M, 'paint', xs_ - .02, xs_ + .02, F + .15, F + .84, zz - .02, zz + .02, trim, faces='xX')
        for k in range(3): cub(M, 'stone', dx - .8, dx + .8, 0, F - .15 * (k + 1) + .0, zp + .3 * k, zp + .3 * (k + 1), (.72, .7, .66), faces='xXZY', ao=lambda q: .8 + .2 * min(1, q[1] / .2))
        bx = S.get('bench')
        if bx is not None and not LOD:                                                                                  # porch bench
            bc = S.get('benchc', (.5, .34, .2)); cub(M, 'deck', bx - .65, bx + .65, F + .4, F + .46, zb + .12, zb + .58, bc); cub(M, 'deck', bx - .65, bx + .65, F + .46, F + .95, zb + .08, zb + .14, bc, faces='xXZY')
            for lx in (bx - .6, bx + .55): cub(M, 'deck', lx, lx + .05, F, F + .4, zb + .14, zb + .19, bc, faces='xXzZ'); cub(M, 'deck', lx, lx + .05, F, F + .62, zb + .5, zb + .55, bc, faces='xXzZ'); cub(M, 'deck', lx, lx + .05, F + .58, F + .63, zb + .14, zb + .55, bc, faces='xXY')
        wz0 = zp + .9
    else:
        cub(M, 'stone', dx - .9, dx + .9, 0, F - .02, zb, zb + 1.0, (.72, .7, .66), faces='xXZY'); cub(M, 'stone', dx - .9, dx + .9, 0, F - .22, zb + 1.0, zb + 1.35, (.72, .7, .66), faces='xXZY')
        yw = F + 2.75; yf = F + 2.35                                                                                    # small roof over the stoop on brackets
        M.quad('shingle', [(dx - 1.0, yf, zb + 1.0), (dx + 1.0, yf, zb + 1.0), (dx + 1.0, yw, zb), (dx - 1.0, yw, zb)], rc); cub(M, 'paint', dx - 1.0, dx + 1.0, yf - .1, yf, zb + .96, zb + 1.02, trim, faces='Zy')
        M.quad('paint', [(dx - 1.0, yf - .03, zb), (dx + 1.0, yf - .03, zb), (dx + 1.0, yf - .03, zb + 1.0), (dx - 1.0, yf - .03, zb + 1.0)], trim, [.7] * 4)
        for xs_ in (dx - .92, dx + .92): cub(M, 'paint', xs_ - .04, xs_ + .04, yf - .5, yf - .03, zb, zb + .08, trim, faces='xXZ'); M.quad('paint', [(xs_ - .03, yf - .5, zb + .06), (xs_ + .03, yf - .5, zb + .06), (xs_ + .03, yf - .06, zb + .85), (xs_ - .03, yf - .06, zb + .85)], trim)
        wz0 = zb + 1.35
    M.quad('walk', [(dx - .6, .03, 6.36), (dx + .6, .03, 6.36), (dx + .6, .03, wz0), (dx - .6, .03, wz0)], (.78, .78, .77))    # front walk to the sidewalk
    # ---- garage
    if g:
        gx0, gx1 = g; zg = zb - .5; hg = 2.55; ag = lambda q: (.78 + .22 * min(1, max(0, q[1]) / .9)) * (.82 + .18 * min(1, max(0, hg - q[1]) / .5))
        gd0, gd1 = gx0 + .32, gx1 - .32
        wall(M, wm, PF(zg), gx0, gx1, 0, hg, [(gd0, gd1, 0, 2.12)], col, ag)
        for (P_, a_, b_) in ((PB(z0), -gx1, -gx0), (PR(gx1), -zg, -z0), (PL(gx0), z0, zg)): wall(M, wm, P_, a_, b_, 0, hg, [], col, ag)
        Pg = PF(zg); gc = S.get('garc', trim)
        M.quad('paint', [Pg(gd0, 0, -.06), Pg(gd1, 0, -.06), Pg(gd1, 2.12, -.06), Pg(gd0, 2.12, -.06)], gc, [.8, .8, .95, .95])
        for k in range(1, 4): pbox(M, 'paint', Pg, gd0, gd1, 2.12 * k / 4 - .015, 2.12 * k / 4 + .015, -.06, -.05, [c * .5 for c in gc], faces='f')
        nw = 4
        for k in range(nw): a_ = gd0 + .15 + k * (gd1 - gd0 - .3) / nw; M.quad('glass', [Pg(a_ + .06, 1.68, -.052), Pg(a_ + (gd1 - gd0 - .3) / nw - .06, 1.68, -.052), Pg(a_ + (gd1 - gd0 - .3) / nw - .06, 1.98, -.052), Pg(a_ + .06, 1.98, -.052)], uv=[(0, 1), (1, 1), (1, .3), (0, .3)])
        for (a_, b_, c0, c1) in [(gd0 - .1, gd0, 0, 2.22), (gd1, gd1 + .1, 0, 2.22), (gd0 - .1, gd1 + .1, 2.12, 2.24)]: pbox(M, 'paint', Pg, a_, b_, c0, c1, -.06, .04, trim)
        gable(M, gx0, gx1, z0, zg, hg, S.get('grise', .75), 'z', rc, trim, ov=.25, gable_col=col, wm=wm)
        pbox(M, 'metal', Pg, gd1 + .22, gd1 + .34, 1.75, 1.93, 0, .1); M.quad('glow', [Pg(gd1 + .24, 1.68, .08), Pg(gd1 + .32, 1.68, .08), Pg(gd1 + .32, 1.75, .08), Pg(gd1 + .24, 1.75, .08)], (1.0, .72, .36))
        M.quad('walk', [(gd0 - .25, .035, 7.72), (gd1 + .25, .035, 7.72), (gd1 + .25, .035, zg), (gd0 - .25, .035, zg)], (.74, .74, .73))
    sd = S.get('side')
    if sd: M.quad('walk', [(sd[0], .035, 7.72), (sd[1], .035, 7.72), (sd[1], .035, -1.5), (sd[0], .035, -1.5)], (.74, .74, .73))
    # ---- soft contact shadow under the whole house, flower boxes, bins and an AC unit
    M.quad('soft', [(-5.7, .042, 5.4), (5.7, .042, 5.4), (5.7, .042, -5.2), (-5.7, .042, -5.2)], (0, 0, 0), uv=[(0, 1), (1, 1), (1, 0), (0, 0)])
    if S.get('boxes') and not LOD:
        for k, (u, w, s_, h) in enumerate(fw):
            pbox(M, 'paint', Pf, u - w / 2 - .06, u + w / 2 + .06, s_ - .36, s_ - .12, 0, .2, [c * .45 for c in trim])
            for q in range(int(w / .26)): blob(M, 'leaf', (u - w / 2 + .13 + q * .26, s_ - .06, zb + .1), (.15, .13, .12), S['boxes'][q % len(S['boxes'])], S['seed'] * 50 + k * 9 + q, 4, 6)
    if S.get('bins') and not LOD:
        bx_, bz_ = S['bins']
        for k, bc in enumerate(((.16, .34, .2), (.14, .26, .44))):
            cub(M, 'paint', bx_ + k * .62, bx_ + k * .62 + .52, .04, .92, bz_, bz_ + .58, bc, faces='xXzZ'); cub(M, 'paint', bx_ + k * .62 - .02, bx_ + k * .62 + .54, .92, .98, bz_ - .02, bz_ + .62, [c * .8 for c in bc])
        solid(M, bx_, bx_ + 1.14, bz_, bz_ + .58)
    if S.get('ac') and not LOD:
        ax_, az_ = S['ac']; cub(M, 'metal', ax_, ax_ + .8, .06, .8, az_, az_ + .8, (2.6, 2.6, 2.5), faces='xXzZY'); cub(M, 'stone', ax_ - .08, ax_ + .88, 0, .06, az_ - .08, az_ + .88, (.6, .6, .6), faces='xXzZY')
        for k in range(5): cub(M, 'metal', ax_ - .004, ax_ + .804, .16 + k * .12, .2 + k * .12, az_ - .004, az_ + .804, (.5, .5, .5), faces='xXzZ')
        solid(M, ax_, ax_ + .8, az_, az_ + .8)
    rg = np.random.default_rng(S['seed'])
    for k, sx_ in enumerate(() if LOD else S.get('shrubs', ())):
        blob(M, 'leaf', (sx_, .42, zb + (.75 if not porch else 4.55 - zb + .0) if False else (zb + .7 if not porch or sx_ < porch[1] - 99 else 4.6)), (.55, .5, .45), S.get('shrubc', (.3, .5, .22)), S['seed'] * 10 + k, 5, 8)
    yd = S.get('yard')
    if yd == 'fence':                                                                                                  # picket fence at the sidewalk, gap at the walk
        for (a_, b_) in [(-4.4, dx - .75), (dx + .75, 4.4)]:
            if g: a_, b_ = max(a_, -4.4), min(b_, g[0] - .1) if g[0] > 0 else b_
            if g and g[1] <= 0: a_ = max(a_, g[1] + .1)
            if b_ - a_ < .6: continue
            for yy_ in (.25, .72): cub(M, 'paint', a_, b_, yy_, yy_ + .07, 6.2, 6.24, (.93, .92, .88), faces='zZY')
            for k in range(0 if LOD else int((b_ - a_) / .16) + 1): xp = a_ + k * .16; cub(M, 'paint', xp, xp + .09, .06, .95, 6.24, 6.27, (.93, .92, .88), faces='zZY')
            for xp in (a_, b_ - .1): cub(M, 'paint', xp, xp + .1, 0, 1.05, 6.16, 6.28, (.93, .92, .88), faces='xXzZY')
    elif yd == 'hedge':
        for (a_, b_) in [(-4.4, dx - .8), (dx + .8, 4.4)]:
            if g: b_ = min(b_, g[0] - .2) if g[0] > 0 else b_
            if g and g[1] <= 0: a_ = max(a_, g[1] + .2)
            n_ = 0 if LOD else int((b_ - a_) / .9)
            for k in range(n_): blob(M, 'leaf', (a_ + (k + .5) * (b_ - a_) / max(n_, 1), .4, 6.0), (.55, .46, .36), (.24, .42, .2), S['seed'] * 31 + k, 5, 8, jit=.1)
    if LOD: return
    # mailbox at the curb with a small light, and a house number glow by the door
    mx = S.get('mail', -3.9); cub(M, 'paint', mx - .045, mx + .045, 0, .98, 6.26, 6.35, (.34, .26, .2), faces='xXzZ'); cub(M, 'paint', mx - .1, mx + .1, .98, 1.17, 6.2, 6.6, trim, faces='xXzZY'); cub(M, 'paint', mx - .07, mx + .07, 1.17, 1.21, 6.2, 6.6, trim, faces='xXzZY')
    M.quad('glow', [(mx - .06, 1.03, 6.602), (mx + .06, 1.03, 6.602), (mx + .06, 1.07, 6.602), (mx - .06, 1.07, 6.602)], S.get('glowc', (.3, .9, 1.0)))
    M.quad('glow', [Pf(dx - .82, F + 1.5, .02), Pf(dx - .64, F + 1.5, .02), Pf(dx - .64, F + 1.62, .02), Pf(dx - .82, F + 1.62, .02)], S.get('glowc', (.3, .9, 1.0)))

# ----------------------------------------------------------------------------- vehicles
def ring(w, yb, yt, ex, n=16):
    ym = (yb + yt) / 2; h = (yt - yb) / 2; out = []
    for k in range(n):
        t = 2 * math.pi * (k + .5) / n; c, s = math.cos(t), math.sin(t)
        out.append((w * math.copysign(abs(c) ** ex, c), ym + h * math.copysign(abs(s) ** ex, s)))
    return out

def wheel(M, x, z, r, w, side, hub=(.8, .8, .82), glow=None):
    n = 8 if LOD else 16; G = [[(x + (side * w * (i - .5)), r + r * math.cos(2 * math.pi * j / n), z + r * math.sin(2 * math.pi * j / n)) for j in range(n)] for i in range(2)]
    surface(M, 'tire', G, (1, 1, 1))
    xo = x + side * w * .5
    fan(M, 'tire', [(xo, r + r * math.cos(2 * math.pi * j / n), z + r * math.sin(2 * math.pi * j / n)) for j in range(n)], (side, 0, 0), (1, 1, 1))
    fan(M, 'chrome', [(xo + side * .012, r + r * .58 * math.cos(2 * math.pi * j / n), z + r * .58 * math.sin(2 * math.pi * j / n)) for j in range(n)], (side, 0, 0), hub)
    if LOD: return
    fan(M, 'tire', [(xo + side * .02, r + r * .2 * math.cos(2 * math.pi * j / 8), z + r * .2 * math.sin(2 * math.pi * j / 8)) for j in range(8)], (side, 0, 0), (1, 1, 1))
    if glow:
        for j in range(n):
            a, b = 2 * math.pi * j / n, 2 * math.pi * (j + 1) / n; ri, ro = r * .62, r * .7
            fan(M, 'glow', [(xo + side * .016, r + ri * math.cos(a), z + ri * math.sin(a)), (xo + side * .016, r + ro * math.cos(a), z + ro * math.sin(a)), (xo + side * .016, r + ro * math.cos(b), z + ro * math.sin(b)), (xo + side * .016, r + ri * math.cos(b), z + ri * math.sin(b))], (side, 0, 0), glow)

def loft(M, m, secs, col, cols=None, n=16, caps=True):
    """secs: [(z, half width, y bottom, y top, exponent)]. cols: optional per-section, per-ring-point colour function(z, x, y)."""
    G = []; C = []
    if LOD: n = 8
    for (z, w, yb, yt, ex) in secs:
        r = ring(w, yb, yt, ex, n); G.append([(x, y, z) for (x, y) in r]); C.append([(cols(z, x, y) if cols else col) for (x, y) in r])
    surface(M, m, G, np.array(C, float))
    if caps: fan(M, m, G[0], (0, 0, -1), C[0][0]); fan(M, m, G[-1], (0, 0, 1), C[-1][0])

GLASSC = (.035, .045, .06)

def vehicle(M, kind, body, x, z, yaw, trimc=(.85, .85, .86)):
    tw = place(M, x, z, yaw); dark = [c * .25 for c in body]
    if kind == 'pickup':                                             # 1950s step-side pickup
        L = 5.0; r = .37; zf, zr = 1.62, -1.5; hw_ = .86
        loft(M, 'carpaint', [(-2.45, .78, .5, 1.0, .3), (-2.38, .86, .44, 1.08, .28), (-.62, .86, .42, 1.08, .28), (-.56, .88, .4, 1.16, .32), (.72, .88, .38, 1.2, .36), (1.0, .84, .4, 1.2, .42), (1.7, .76, .42, 1.14, .5), (2.2, .68, .46, 1.04, .55), (2.42, .56, .52, .92, .6)], body)
        pill = lambda zz: any(abs(zz - p) < .05 for p in (-.52, .86)) or False
        loft(M, 'carpaint', [(-.6, .8, 1.1, 1.18, .3), (-.56, .8, 1.1, 1.74, .3), (-.48, .8, 1.1, 1.78, .3), (.3, .8, 1.1, 1.8, .32), (.62, .78, 1.1, 1.74, .34), (.9, .8, 1.1, 1.3, .4), (1.02, .8, 1.1, 1.18, .4)], body,
             cols=lambda zz, xx, yy: body if (yy > 1.66 or yy < 1.2 or zz < -.5) else GLASSC)
        for sx_ in (-1, 1):
            for zw in (zf, zr):                                       # rounded fenders
                blob(M, 'carpaint', (sx_ * .86, r + .2, zw), (.27, .38, .66), body, 1, 7, 10, jit=0)
            cub(M, 'metal', sx_ * .86 - .14, sx_ * .86 + .14, .3, .36, zr + .6, zf - .6, faces='xXzZY')               # running board
            wheel(M, sx_ * .9, zf, r, .24, sx_, (.9, .88, .8)); wheel(M, sx_ * .9, zr, r, .24, sx_, (.9, .88, .8))
            if LOD: continue
            cub(M, 'carpaint', sx_ * .93 - .07, sx_ * .93 + .07, 1.2, 1.3, .8, .86, body); cub(M, 'chrome', sx_ * .9 - .02, sx_ * .9 + .02, 1.16, 1.22, .8, .84, trimc)     # mirror
            for zs_ in (-.5, .8): cub(M, 'metal', sx_ * .885 - .004, sx_ * .885 + .004, .5, 1.12, zs_ - .008, zs_ + .008, faces='xX')   # door seams
            cub(M, 'chrome', sx_ * .885 - .02, sx_ * .885 + .02, .98, 1.02, -.38, -.22, trimc, faces='xXzZYy')
            blob(M, 'chrome', (sx_ * .56, .92, 2.36), (.13, .13, .1), trimc, 2, 5, 8, jit=0); fan(M, 'glow', [(sx_ * .56 + .09 * math.cos(2 * math.pi * j / 10), .92 + .09 * math.sin(2 * math.pi * j / 10), 2.462) for j in range(10)], (0, 0, 1), (1.0, .9, .7))
            cub(M, 'glow', sx_ * .78 - .06, sx_ * .78 + .06, .78, .9, -2.47, -2.45, (1.0, .12, .08), faces='z')
        for k in range(0 if LOD else 5): cub(M, 'chrome', -.36, .36, .6 + k * .075, .635 + k * .075, 2.4, 2.47 - k * .012, trimc, faces='xXZYy')       # grille bars
        cub(M, 'chrome', -.92, .92, .4, .52, 2.46, 2.56, trimc); cub(M, 'chrome', -.92, .92, .42, .54, -2.58, -2.48, trimc)                # bumpers
        cub(M, 'tire', -.8, .8, .2, .42, -2.3, 2.2, faces='xXzZy')
        hl = (.95, 2.6); plates = (-2.586, 2.566, .46)
    elif kind == 'sedan':                                            # late-60s coupe
        r = .34; zf, zr = 1.42, -1.38
        loft(M, 'carpaint', [(-2.42, .74, .46, .84, .36), (-2.3, .88, .34, .94, .3), (-1.5, .93, .28, .98, .28), (-.5, .94, .27, 1.0, .28), (.7, .94, .27, 1.0, .28), (1.5, .93, .28, .97, .28), (2.25, .88, .34, .92, .3), (2.4, .74, .46, .82, .36)], body)
        loft(M, 'carpaint', [(-1.32, .8, .93, 1.0, .4), (-1.05, .8, .93, 1.25, .36), (-.62, .8, .93, 1.4, .32), (.2, .8, .93, 1.42, .32), (.62, .8, .93, 1.28, .34), (1.02, .82, .93, 1.0, .4)], body,
             cols=lambda zz, xx, yy: body if (yy > 1.33 or yy < 1.0 or abs(zz + .2) < .06) else GLASSC, n=18)
        for sx_ in (-1, 1):
            wheel(M, sx_ * .88, zf, r, .22, sx_); wheel(M, sx_ * .88, zr, r, .22, sx_)
            if LOD: continue
            cub(M, 'chrome', sx_ * .99 - .06, sx_ * .99 + .06, 1.0, 1.08, .7, .76, trimc)                           # mirror
            for zw in (zf, zr): fan(M, 'tire', [(sx_ * .945, .3 + (r + .09) * max(0, math.sin(math.pi * j / 10)) + .0, zw + (r + .09) * math.cos(math.pi * j / 10)) for j in range(11)], (sx_, 0, 0), (1, 1, 1))   # wheel arch
            for zs_ in (-.75, .55): cub(M, 'metal', sx_ * .943 - .004, sx_ * .943 + .004, .4, .92, zs_ - .008, zs_ + .008, faces='xX')
            cub(M, 'chrome', sx_ * .943 - .02, sx_ * .943 + .02, .82, .85, .3, .46, trimc, faces='xXzZYy'); cub(M, 'chrome', sx_ * .945 - .006, sx_ * .945 + .006, .5, .53, -2.1, 2.1, trimc, faces='xX')
            for dxl in (.0, .2): fan(M, 'glow', [(sx_ * (.52 + dxl) + .08 * math.cos(2 * math.pi * j / 10), .68 + .08 * math.sin(2 * math.pi * j / 10), 2.415) for j in range(10)], (0, 0, 1), (1.0, .92, .75))
            cub(M, 'glow', sx_ * .46 - .32, sx_ * .46 + .32, .62, .72, -2.435, -2.425, (1.0, .1, .06), faces='z')
        cub(M, 'chrome', -.9, .9, .36, .47, 2.38, 2.5, trimc); cub(M, 'chrome', -.9, .9, .36, .47, -2.52, -2.4, trimc)
        cub(M, 'metal', -.42, .42, .56, .78, 2.39, 2.41, faces='Z'); cub(M, 'tire', -.8, .8, .16, .32, -2.2, 2.2, faces='xXzZy')
        hl = (.94, 2.55); plates = (-2.526, 2.506, .36)
    else:                                                            # 3050 hybrid: low, smooth, light bars, glowing hubs
        r = .36; zf, zr = 1.5, -1.45
        loft(M, 'carpaint', [(-2.4, .7, .42, .8, .5), (-2.25, .9, .28, 1.02, .4), (-1.4, .96, .22, 1.08, .36), (-.2, .97, .2, 1.04, .36), (1.0, .96, .2, .96, .38), (1.9, .9, .24, .8, .42), (2.3, .78, .3, .66, .5), (2.42, .6, .36, .56, .55)], body)
        loft(M, 'carpaint', [(-1.75, .7, .98, 1.04, .5), (-1.2, .78, .98, 1.3, .45), (-.3, .8, .98, 1.4, .42), (.5, .78, .98, 1.3, .45), (1.25, .72, .9, 1.0, .5)], body,
             cols=lambda zz, xx, yy: GLASSC if yy > 1.05 else body, n=18)
        for sx_ in (-1, 1):
            wheel(M, sx_ * .9, zf, r, .22, sx_, (.2, .22, .26), glow=(.3, .95, 1.0)); wheel(M, sx_ * .9, zr, r, .22, sx_, (.2, .22, .26), glow=(.3, .95, 1.0))
            if LOD: continue
            cub(M, 'carpaint', sx_ * 1.0 - .07, sx_ * 1.0 + .07, 1.0, 1.05, .88, .96, body)                           # camera pod in place of a mirror
            for zs_ in (-.9, .45): cub(M, 'metal', sx_ * .972 - .004, sx_ * .972 + .004, .36, .98, zs_ - .008, zs_ + .008, faces='xX')
            cub(M, 'glow', sx_ * .974 - .004, sx_ * .974 + .004, .3, .325, -1.0, 1.1, (.3, .95, 1.0), faces='xX')
        cub(M, 'glow', -.62, .62, .5, .53, 2.36, 2.4, (.85, .97, 1.0), faces='ZY'); cub(M, 'glow', -.78, .78, .72, .75, -2.36, -2.33, (1.0, .15, .1), faces='zY')
        cub(M, 'tire', -.82, .82, .14, .28, -2.2, 2.2, faces='xXzZy')
        hl = (.98, 2.5); plates = (-2.408, None, .44)
    wq, lq = hl[0] + .55, hl[1] + .5                                  # soft contact shadow under the body
    M.quad('soft', [(-wq, .046, lq), (wq, .046, lq), (wq, .046, -lq), (-wq, .046, -lq)], (0, 0, 0), uv=[(0, 1), (1, 1), (1, 0), (0, 0)])
    if not LOD:
        zr_, zf_, py = plates; uvp = [(0, 1), (1, 1), (1, 0), (0, 0)]
        M.quad('plate', [(.17, py, zr_), (-.17, py, zr_), (-.17, py + .15, zr_), (.17, py + .15, zr_)], uv=uvp)
        if zf_ is not None: M.quad('plate', [(-.17, py, zf_), (.17, py, zf_), (.17, py + .15, zf_), (-.17, py + .15, zf_)], uv=uvp)
    cs = [tw(a, b) for a in (-hl[0], hl[0]) for b in (-hl[1], hl[1])]
    COLLIDERS.append([round(min(c[0] for c in cs), 2), round(max(c[0] for c in cs), 2), round(min(c[1] for c in cs), 2), round(max(c[1] for c in cs), 2)])

def tree_mesh():
    """One tree at the origin (6.5 m tall, 2.6 m crown). The add-on draws every tree in the lane from this one mesh."""
    M = Mesh(); place(M, 0, 0, 0); h, r = 6.5, 2.6; rg = np.random.default_rng(300); col = (.26, .44, .2)
    cyl(M, 'paint', (0, 0, 0), .2, h * .62, (.33, .25, .2), 5 if LOD else 7, .12)
    for k in range(3 if LOD else 5):
        a = k * 1.7 + rg.random(); d = r * .42 * (k > 0)
        blob(M, 'leaf', (d * math.cos(a), h * (.62 + .1 * (k % 2)) + (r * .25 if k == 0 else 0), d * math.sin(a)), (r * (.8 if k else .9), r * (.62 if k else .7), r * (.8 if k else .9)), [c * (1 + .12 * (k % 3 - 1)) for c in col], 2100 + k, 7, 10)
    M.quad('soft', [(-r * 1.25, .03, r * 1.25), (r * 1.25, .03, r * 1.25), (r * 1.25, .03, -r * 1.25), (-r * 1.25, .03, -r * 1.25)], (0, 0, 0), uv=[(0, 1), (1, 1), (1, 0), (0, 0)])
    return M

def tree(M, x, z, h, r, col, seed, trunk=None):
    if not any(abs(t[0] - x) < .01 and abs(t[1] - z) < .01 for t in TREES):
        TREES.append([x, z, int(seed * 77 % 360), round(r / 2.6, 3), round(h / 6.5, 3)]); COLLIDERS.append([round(x - .3, 2), round(x + .3, 2), round(z - .3, 2), round(z + .3, 2)])

def lamp(M, x, z, yaw):
    place(M, x, z, yaw); cyl(M, 'metal', (0, 0, 0), .09, .5, (1, 1, 1), 5 if LOD else 8, .06); cyl(M, 'metal', (0, .5, 0), .05, 3.5, (1, 1, 1), 5 if LOD else 8, .04)
    cub(M, 'metal', -.03, .03, 3.9, 3.96, 0, .9, faces='xXZYy'); cub(M, 'metal', -.16, .16, 3.74, 3.9, .7, 1.06, faces='xXzZY'); cub(M, 'glow', -.13, .13, 3.72, 3.74, .73, 1.03, (1.0, .82, .55), faces='y')

# ----------------------------------------------------------------------------- the block
HOUSES = [
    # row 1 (z 40..48), fronts face the lane (+z)
    dict(at=(20, 44, 0), seed=1, body=(-4.3, 4.3), zb=2.2, hw=2.9, roof='gf', rise=2.1, porch=('under', -4.3, 4.3), col=(.5, .58, .46), trim=(.93, .91, .85), roofc=(.36, .33, .31), doorc=(.5, .2, .14), door=0.0, fwin=(-2.5, 2.5), ww=1.3,
         chimney=3.0, side=(4.75, 7.45), yard='fence', shrubs=(), lit=('f0', 'a'), gablem='siding', gablec=(.86, .82, .72), bench=-2.5, boxes=None, ac=(-5.5, -2.6)),
    dict(at=(35, 44, 0), seed=2, body=(-4.3, 1.0), zb=2.5, hw=2.85, roof='gs', rise=1.9, porch=('shed', -4.3, 1.0), garage=(1.0, 4.4), col=(.9, .87, .78), trim=(.98, .97, .94), roofc=(.3, .34, .4), doorc=(.16, .3, .42), door=-.6, fwin=(-2.9,), ww=1.4,
         dormers=(-1.65,), yard='hedge', shut=(.16, .3, .42), lit=('f0', 'd-2'), garc=(.96, .95, .92), boxes=((.85, .3, .4), (.95, .75, .3)), bins=(4.6, -1.8)),
    dict(at=(50, 44, 0), seed=3, body=(-4.3, 4.3), zb=2.4, hw=3.0, roof='gs', rise=2.3, porch=('shed', -4.3, 4.3), col=(.95, .95, .93), trim=(.98, .98, .96), roofc=(.2, .21, .23), doorc=(.1, .1, .11), door=0.0, fwin=(-2.7, 2.7), ww=1.1,
         dormers=(-2.2, 2.2), shut=(.1, .1, .11), chimney=-3.3, side=(4.75, 7.45), yard='fence', lit=('f1', 'd2'), solar=False, bench=2.7, boxes=((.9, .9, .92), (.7, .3, .6))),
    dict(at=(65, 44, 0), seed=4, body=(-4.3, 1.1), zb=3.0, hw=2.8, roof='hip', rise=1.5, garage=(1.1, 4.4), wall='brick_a', col=(.86, .8, .76), trim=(.92, .9, .84), roofc=(.33, .3, .28), doorc=(.2, .34, .26), door=-.3, fwin=(-2.9,), ww=1.7,
         yard='hedge', shut=(.2, .34, .26), base='brick_a', basec=(.6, .55, .52), lit=('f0',), garc=(.9, .88, .82), shrubs=(-3.6, 0.6), ac=(-5.5, -1.0)),
    # row 2 (z 60..68), fronts face the lane (-z): yaw pi
    dict(at=(20, 64, math.pi), seed=5, body=(-1.0, 4.3), zb=2.5, hw=2.85, roof='gf', rise=2.0, porch=('shed', -1.0, 4.3), garage=(-4.4, -1.0), col=(.56, .2, .17), trim=(.95, .93, .88), roofc=(.26, .26, .28), doorc=(.93, .9, .82), door=.7, fwin=(2.9,), ww=1.4,
         yard='fence', lit=('f0', 'a'), garc=(.95, .93, .88), gablec=(.56, .2, .17), bench=2.9, boxes=((.95, .92, .85), (.9, .7, .2))),
    dict(at=(35, 64, math.pi), seed=6, body=(-4.3, 4.3), zb=2.3, hw=2.9, roof='hip', rise=1.7, porch=('shed', -2.4, 2.4), col=(.38, .47, .58), trim=(.95, .95, .93), roofc=(.3, .3, .32), doorc=(.86, .62, .2), door=0.0, fwin=(-3.0, 3.0), ww=1.2,
         chimney=3.2, side=(-7.45, -4.75), yard='hedge', shut=(.95, .95, .93), lit=('f1',), shrubs=(-3.3, 3.3), boxes=((.9, .35, .3), (.95, .85, .9)), bins=(4.6, -2.4)),
    dict(at=(50, 64, math.pi), seed=7, body=(-1.0, 4.3), zb=2.6, hw=2.9, roof='gs', rise=2.0, porch=('shed', -1.0, 4.3), garage=(-4.4, -1.0), col=(.82, .66, .3), trim=(.97, .96, .92), roofc=(.3, .26, .24), doorc=(.2, .32, .4), door=.5, fwin=(2.8,), ww=1.5,
         dormers=(1.65,), yard='fence', lit=('f0', 'd2'), garc=(.97, .96, .92), solar=True, bench=3.3),
    dict(at=(65, 64, math.pi), seed=8, body=(-4.3, 4.3), zb=2.2, hw=3.1, roof='gf', rise=1.9, porch=('under', -4.3, 4.3), col=(.2, .22, .25), trim=(.7, .52, .3), roofc=(.16, .17, .19), doorc=(.72, .5, .26), door=1.6, fwin=(-2.4,), ww=2.2,
         side=(-7.45, -4.75), yard='hedge', lit=('f0', 'a'), solar=True, glowc=(1.0, .6, .2), gablec=(.2, .22, .25), deckc=(.45, .4, .36)),
]

def lane(M):
    M.xf = lambda q: np.array([q[0], q[1], q[2]]); X0, X1 = 9.0, 75.0
    Fq = lambda m, x0, x1, z0, z1, y, col=(1, 1, 1): M.quad(m, [(x0, y, z1), (x1, y, z1), (x1, y, z0), (x0, y, z0)], col)
    Fq('road', X0, X1, 51.7, 56.3, .02, (.95, .97, 1.0))
    Fq('walk', 8.0, X0, 51.2, 56.8, .022, (.9, .89, .87))                                                    # concrete apron where the lane meets Broadway
    for (za, zb_) in ((50.35, 51.55), (56.45, 57.65)):
        cub(M, 'walk', X0, X1, 0, .11, za, zb_, (.8, .8, .8), faces='zZY', ao=lambda q: .8 + .2 * min(1, q[1] / .1))
    for (za, zb_, f) in ((51.55, 51.72, 'ZY'), (56.28, 56.45, 'zY')): cub(M, 'stone', X0, X1, 0, .12, za, zb_, (.62, .62, .64), faces=f)
    for (zs, zc, uvf) in ((51.72, 52.25, 0), (56.28, 55.75, 1)):                                             # gutter shadow along each curb
        pts = [(X0, .026, max(zs, zc)), (X1, .026, max(zs, zc)), (X1, .026, min(zs, zc)), (X0, .026, min(zs, zc))]
        M.quad('shadow', pts, (0, 0, 0), uv=[(0, 0), (1, 0), (1, 1), (0, 1)] if uvf else [(0, 1), (1, 1), (1, 0), (0, 0)])
    ring_ = [(X1 + 3.2 + 4.6 * math.cos(a), .02, 54 + 4.6 * math.sin(a)) for a in np.linspace(-math.pi * .72, math.pi * .72, 15)]
    for k in range(len(ring_) - 1): M.quad('road', [(X1 + 1.0, .02, 54), ring_[k + 1], ring_[k], ring_[k]], (.95, .97, 1.0))
    M.quad('road', [(X1, .02, 56.3), (X1 + 1.0, .02, 54), (X1, .02, 51.7), (X1, .02, 51.7)], (.95, .97, 1.0)); M.quad('road', [(X1, .02, 56.3), ring_[-1], (X1 + 1.0, .02, 54), (X1 + 1.0, .02, 54)], (.95, .97, 1.0)); M.quad('road', [(X1, .02, 51.7), (X1 + 1.0, .02, 54), ring_[0], ring_[0]], (.95, .97, 1.0))
    for k in range(0, 7): cub(M, 'metal', X0 + 6 + k * 9.6 - .3, X0 + 6 + k * 9.6 + .3, .0, .024, 53.85, 54.15, faces='Y') if k in (2, 5) else None     # manhole covers
    cub(M, 'paint', 12.2, 12.5, 0, .62, 50.8, 51.1, (.75, .12, .1), faces='xXzZY'); cub(M, 'paint', 12.26, 12.44, .62, .78, 50.86, 51.04, (.75, .12, .1), faces='xXzZY')   # hydrant

def build():
    H = Mesh(); V = Mesh(); G = Mesh()
    for S in HOUSES:
        cx, cz, yaw = S['at']; place(H, cx, cz, yaw); house(H, S)
    lane(G)
    for (x, z, yw) in [(31.5, 51.3, math.pi), (61.5, 51.3, math.pi), (46.5, 56.7, 0), (74, 56.7, 0), (13, 56.7, 0)]: lamp(G, x, z, yw)
    # parked vehicles: two driveways and the curb
    vehicle(V, 'pickup', (.2, .42, .44), 26.1, 46.6, 0.0)                    # teal pickup in the bungalow driveway
    vehicle(V, 'sedan', (.62, .13, .1), 44.0, 52.75, math.pi / 2)            # red coupe at the north curb
    vehicle(V, 'hybrid', (.86, .87, .9), 71.1, 61.9, math.pi)                # pearl hybrid in a south driveway
    vehicle(V, 'pickup', (.78, .62, .3), 41.1, 61.6, math.pi, (.8, .78, .7)) # mustard pickup, south side
    vehicle(V, 'hybrid', (.16, .2, .3), 62.0, 55.25, -math.pi / 2)           # midnight hybrid at the south curb
    vehicle(V, 'sedan', (.9, .88, .8), 56.1, 46.3, 0.0)                      # cream coupe in the farmhouse driveway
    # trees: back yards as a backdrop, plus a few between the houses
    for i, (x, z, h, r, c) in enumerate([(14, 38.2, 6.5, 2.6, (.26, .45, .2)), (27.5, 37.6, 7.5, 3.0, (.22, .4, .2)), (42.5, 38.4, 6.8, 2.7, (.3, .48, .2)), (57.5, 37.4, 8.0, 3.1, (.24, .42, .22)), (72, 38.6, 6.4, 2.5, (.3, .46, .22)),
                                         (13.5, 70.2, 7.2, 2.8, (.24, .42, .2)), (27.5, 70.8, 6.4, 2.6, (.3, .47, .22)), (42.5, 69.8, 7.8, 3.0, (.22, .4, .2)), (57.5, 70.6, 6.6, 2.6, (.28, .46, .2)), (72.5, 70, 7.4, 2.9, (.25, .43, .22)),
                                         (42.5, 46.2, 5.6, 1.9, (.42, .5, .2)), (12.6, 61.5, 5.8, 2.0, (.3, .5, .24)), (44.4, 62.2, 5.4, 1.8, (.5, .46, .2))]):
        tree(G, x, z, h, r, c, 300 + i)
    return H, V, G, tree_mesh()

def merge(ms):
    """One mesh from several (one draw per material instead of one per material per group)."""
    M = Mesh()
    for m in ms:
        for k, a in m.p.items():
            d = M._a(k); base = len(d['pos'])
            d['pos'] += a['pos']; d['nrm'] += a['nrm']; d['uv'] += a['uv']; d['col'] += a['col']; d['idx'] += [i + base for i in a['idx']]
        M.tris += m.tris
    return M

if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    T = home_textures(bb.build_textures()); rep_ = {}
    bf, bs = bb.build(0); BLK = set(bf.p.keys()) | set(bs.p.keys())          # materials block.glb already carries: homes.glb leaves their textures out
    for (name, lod) in (('homes.glb', False), ('homes_lod1.glb', True)):
        LOD = lod; del COLLIDERS[:]; del TREES[:]
        H, V, G, TM = build(); st = write_glb(os.path.join(out, name), ([('far', merge([H, V, G])), ('tree', TM)] if lod else [('houses', H), ('vehicles', V), ('lane', G), ('tree', TM)]), T, bare='all' if lod else BLK)
        if not lod: json.dump(dict(colliders=list(COLLIDERS), trees=list(TREES), houses=[[S['at'][0], S['at'][1]] for S in HOUSES]), open(os.path.join(out, 'homes.json'), 'w'), separators=(',', ':'))
        rep_[name] = dict(bytes=os.path.getsize(os.path.join(out, name)), triangles=dict(houses=H.tris, vehicles=V.tris, lane=G.tris, one_tree=TM.tris, trees_drawn=TM.tris * len(TREES)), mesh_parts=sum(len(v) for v in st.values()))
    rep_['colliders'] = len(json.load(open(os.path.join(out, 'homes.json')))['colliders']); rep_['trees'] = len(TREES)
    json.dump(rep_, open(os.path.join(out, 'homes_report.json'), 'w'), indent=1); print(json.dumps(rep_))
