#!/usr/bin/env python3
"""Original procedural textures for the Studio Row block (no third-party images).
Writes ville/live/tex/studiorow/: brick_c/n/r.jpg (running-bond brick, 8 across x 24 rows = 1.8 m square),
conc_c/n/r.jpg (sidewalk, 2x2 slabs = 3 m), patch_c.png + patch_n.png (asphalt patches/cracks decal, RGBA)."""
import numpy as np, os
from PIL import Image, ImageFilter
rng = np.random.default_rng(3050)
OUT = os.path.join(os.path.dirname(__file__), '..', 'live', 'tex', 'studiorow'); os.makedirs(OUT, exist_ok=True)

def blur(a, r):
    im = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)); return np.asarray(im.filter(ImageFilter.GaussianBlur(r))).astype(np.float32) / 255
def noise(n, scale, seed):
    r = np.random.default_rng(seed); k = max(2, n // scale); g = r.random((k, k)).astype(np.float32)
    im = Image.fromarray((g * 255).astype(np.uint8)).resize((n, n), Image.BICUBIC); return np.asarray(im).astype(np.float32) / 255
def fbm(n, seed):
    return (noise(n, 4, seed) * .35 + noise(n, 16, seed + 1) * .3 + noise(n, 64, seed + 2) * .2 + noise(n, 256, seed + 3) * .15)
def normal(h, s):
    gy, gx = np.gradient(h); nx, ny, nz = -gx * s, gy * s, np.ones_like(h); l = np.sqrt(nx**2 + ny**2 + nz**2)
    return np.stack([(nx / l * .5 + .5), (ny / l * .5 + .5), (nz / l * .5 + .5)], -1)
def save(a, name, q=90): Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(os.path.join(OUT, name), quality=q)
def wrapblur(a, r):  # tileable blur
    p = int(r * 4) + 2; b = np.pad(a, ((p, p), (p, p)) + ((0, 0),) * (a.ndim - 2), mode='wrap'); im = Image.fromarray((np.clip(b, 0, 1) * 255).astype(np.uint8)); b = np.asarray(im.filter(ImageFilter.GaussianBlur(r))).astype(np.float32) / 255
    return b[p:-p, p:-p]

N = 1024
# ---------------- brick ----------------
cols, rows = 8, 24; pw, ph = N / cols, N / rows; mort = 9
yy, xx = np.mgrid[0:N, 0:N].astype(np.float32)
row = (yy // ph).astype(int); off = np.where(row % 2 == 0, 0, pw / 2)
cx = ((xx + off) % pw); cy = (yy % ph)
inb = (cx > mort / 2) & (cx < pw - mort / 2) & (cy > mort * .45) & (cy < ph - mort * .45)
bid = (np.floor((xx + off) / pw).astype(int) * 7 + row * 13) % 97
pal = np.array([[.55, .22, .16], [.62, .27, .19], [.48, .19, .15], [.58, .30, .22], [.42, .17, .14], [.66, .35, .25], [.36, .16, .14], [.52, .25, .2]])
pick = (bid * 5 + (bid // 3)) % len(pal); base = pal[pick] * (0.85 + 0.3 * (np.random.default_rng(1).random(97)[bid]))[..., None]
fine = fbm(N, 10)[..., None]; base = base * (0.8 + 0.4 * fine)
h = np.where(inb, 1.0, 0.0).astype(np.float32); h = wrapblur(h, 2.2) * (0.8 + 0.2 * fbm(N, 20)) + 0.08 * fbm(N, 30)
mortar = np.array([.66, .62, .55]) * (0.8 + 0.4 * noise(N, 256, 7))[..., None]
alb = np.where(inb[..., None], base, mortar)
streak = noise(N, 3, 40); streak = np.asarray(Image.fromarray((streak * 255).astype(np.uint8)).resize((N, N))).astype(np.float32) / 255
vs = wrapblur(np.repeat(noise(N, 128, 5)[:, :1], N, 1) * .0 + (noise(N, 64, 9)), 6)            # rain streak field
dark = np.clip((vs - .45) * 1.6, 0, 1) * (0.25 + 0.55 * (yy / N))
alb = alb * (1 - dark[..., None] * .55)
eff = np.clip((fbm(N, 77) - .62) * 5, 0, 1) * (1 - yy / N * .4); alb = alb * (1 - eff[..., None] * .35) + np.array([.82, .8, .74]) * (eff[..., None] * .35)   # efflorescence
alb = np.clip(alb, 0, 1)
rough = np.where(inb, .82, .95)[..., None] * np.ones((N, N, 3)) * (0.9 + 0.1 * fbm(N, 55))[..., None]
save(alb, 'brick_c.jpg'); save(normal(h, 4.0), 'brick_n.jpg'); save(rough, 'brick_r.jpg')
# ---------------- concrete sidewalk (2x2 slabs) ----------------
h = 0.5 * fbm(N, 100) + 0.5 * noise(N, 512, 9)
sl = N // 2; seam = np.zeros((N, N), np.float32)
for k in (0, sl):
    seam[:, max(0, k - 3):k + 3] = 1; seam[max(0, k - 3):k + 3, :] = 1
seam[:, :3] = 1; seam[:3, :] = 1; seam[:, -3:] = 1; seam[-3:, :] = 1
seam = wrapblur(seam, 1.4)
base = 0.52 + 0.14 * fbm(N, 101) + 0.06 * noise(N, 512, 4) - 0.08 * (np.random.default_rng(8).random((N, N)) > .985)
slab = (xx // sl + 2 * (yy // sl)).astype(int); base = base * (0.94 + 0.04 * (slab % 3))
stain = np.clip((fbm(N, 55) - .6) * 4, 0, 1); gum = (noise(N, 64, 3) > .86) * 0.08
alb = np.stack([base * 1.0, base * .98, base * .94], -1) * (1 - stain[..., None] * .25) - gum[..., None]
alb = alb * (1 - seam[..., None] * .55)
crack = np.zeros((N, N), np.float32)
r = np.random.default_rng(21)
for _ in range(3):
    x, y = r.integers(0, N), r.integers(0, N); a = r.random() * 6.28
    for s in range(260):
        a += (r.random() - .5) * .5; x += np.cos(a) * 2.2; y += np.sin(a) * 2.2; crack[int(y) % N, int(x) % N] = 1
crack = wrapblur(crack, 1.0) * 3; crack = np.clip(crack, 0, 1); alb = alb * (1 - crack[..., None] * .6)
hh = h * .5 - seam * 1.4 - crack * .6
save(np.clip(alb, 0, 1), 'conc_c.jpg'); save(normal(hh, 6.0), 'conc_n.jpg'); save(np.ones((N, N, 3)) * (0.78 + 0.18 * fbm(N, 33))[..., None], 'conc_r.jpg')
# ---------------- asphalt patch decal (RGBA) ----------------
W, H = 1024, 512; A = np.zeros((H, W, 4), np.float32); hgt = np.zeros((H, W), np.float32)
yy2, xx2 = np.mgrid[0:H, 0:W].astype(np.float32); nz = np.asarray(Image.fromarray((noise(1024, 8, 5)[:H] * 255).astype(np.uint8))).astype(np.float32) / 255
def rect(x0, y0, x1, y1, tone):
    m = (xx2 > x0) & (xx2 < x1) & (yy2 > y0) & (yy2 < y1); A[..., :3] = np.where(m[..., None], np.array([tone, tone, tone * 1.02]) * (0.9 + 0.2 * nz[..., None]), A[..., :3]); A[..., 3] = np.where(m, 1.0, A[..., 3])
    e = (m & ((xx2 < x0 + 5) | (xx2 > x1 - 5) | (yy2 < y0 + 5) | (yy2 > y1 - 5))); A[..., :3] = np.where(e[..., None], A[..., :3] * .55, A[..., :3]); hgt[m] += .35
rect(60, 90, 420, 250, .13); rect(520, 300, 900, 440, .09); rect(700, 40, 840, 150, .16)
oil = np.clip(1 - np.hypot(xx2 - 300, yy2 - 400) / 90, 0, 1) ** 1.5; A[..., :3] = A[..., :3] * (1 - oil[..., None]) + oil[..., None] * .03; A[..., 3] = np.maximum(A[..., 3], oil * .6)
cr = np.zeros((H, W), np.float32); r = np.random.default_rng(5)
for _ in range(6):
    x, y = r.integers(0, W), r.integers(0, H); a = r.random() * 6.28
    for s in range(300):
        a += (r.random() - .5) * .6; x += np.cos(a) * 2; y += np.sin(a) * 2
        if 0 <= x < W and 0 <= y < H: cr[int(y), int(x)] = 1
cr = blur(cr, 1.1) * 3.5; cr = np.clip(cr, 0, 1); A[..., :3] = A[..., :3] * (1 - cr[..., None]) + cr[..., None] * .02; A[..., 3] = np.maximum(A[..., 3], cr * .9); hgt -= cr * .4
Image.fromarray((np.clip(A, 0, 1) * 255).astype(np.uint8), 'RGBA').save(os.path.join(OUT, 'patch_c.png'))
nm = normal(hgt, 5.0); Image.fromarray((np.clip(nm, 0, 1) * 255).astype(np.uint8)).save(os.path.join(OUT, 'patch_n.jpg'), quality=90)
print('ok', sorted(os.listdir(OUT)))
