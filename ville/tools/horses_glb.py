#!/usr/bin/env python3
"""Original horse meshes for The Ville (no outside assets). Writes ville/live/models/horses/{paint,robot}.glb
and ville/live/tex/horses/paint_c.jpg. 1 unit = 1 m, +z forward, +y up, origin on the ground under the middle of the body.
Every part is its own node whose origin is its joint, so the game can swing legs and bend knees."""
import json, math, os, struct
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(ROOT, 'live', 'models', 'horses'); TEX = os.path.join(ROOT, 'live', 'tex', 'horses')
os.makedirs(OUT, exist_ok=True); os.makedirs(TEX, exist_ok=True)
RING = 22


def nrm(v):
    n = np.linalg.norm(v, axis=-1, keepdims=True); n[n == 0] = 1; return v / n


class Part:
    def __init__(s, name, origin=(0, 0, 0)):
        s.name, s.origin, s.prims = name, np.array(origin, float), {}   # mat -> list of (P,N,UV,I)

    def add(s, mat, P, N, UV, I): s.prims.setdefault(mat, []).append((P, N, UV, I))


def uv_side(P, origin, flip=0.0):
    W = P + origin
    return np.stack([(W[:, 2] + 1.5) / 3.6 + flip + 0.18 * np.sign(W[:, 0]), W[:, 1] / 2.4 + 0.12 * W[:, 0]], 1)


def catmull(a, sub):
    a = np.asarray(a, float); n = len(a); out = []
    ext = np.vstack([a[0] * 2 - a[1], a, a[-1] * 2 - a[-2]])
    for i in range(n - 1):
        p0, p1, p2, p3 = ext[i], ext[i + 1], ext[i + 2], ext[i + 3]
        for k in range(sub):
            t = k / sub
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    out.append(a[-1]); return np.array(out)


def loft(path, hw, hh, ring=RING, up=(0, 1, 0), cap=True, sub=1):
    """Elliptical tube along path (list of xyz). hw/hh = half width/height at each point. sub>1 spline-smooths the sections."""
    if sub > 1:
        path = catmull(path, sub); hw = np.maximum(catmull(np.array(hw, float)[:, None], sub)[:, 0], 1e-3); hh = np.maximum(catmull(np.array(hh, float)[:, None], sub)[:, 0], 1e-3)
    path = np.array(path, float); n = len(path); up = np.array(up, float)
    t = np.gradient(path, axis=0); t = nrm(t)
    P = []; N = []
    ang = np.linspace(0, 2 * math.pi, ring, endpoint=False)
    for i in range(n):
        u = up if abs(np.dot(t[i], up)) < 0.95 else np.array([1, 0, 0.0])
        side = nrm(np.cross(u, t[i])); upd = nrm(np.cross(t[i], side))
        for a in ang:
            off = side * math.cos(a) * hw[i] + upd * math.sin(a) * hh[i]
            P.append(path[i] + off)
            nn = side * math.cos(a) / max(hw[i], 1e-4) + upd * math.sin(a) / max(hh[i], 1e-4)
            N.append(nn)
    P = np.array(P); N = nrm(np.array(N))
    I = []
    for i in range(n - 1):
        for j in range(ring):
            a = i * ring + j; b = i * ring + (j + 1) % ring; c = (i + 1) * ring + j; d = (i + 1) * ring + (j + 1) % ring
            I += [a, c, b, b, c, d]
    I = np.array(I, np.uint32).reshape(-1, 3)
    # make winding outward: test first triangle against its normal
    tri = P[I[:, 1]] - P[I[:, 0]]; tri2 = P[I[:, 2]] - P[I[:, 0]]; fn = np.cross(tri, tri2)
    fnn = N[I[:, 0]]
    if np.mean(np.sum(fn * fnn, 1)) < 0: I = I[:, ::-1]
    # caps (fan) at both ends
    if cap:
        for end, flip in ((0, 1), (n - 1, 0)):
            c = len(P); P = np.vstack([P, path[end]]); N = np.vstack([N, -t[end] if end == 0 else t[end]])
            ring_idx = [end * ring + j for j in range(ring)]
            f = [[c, ring_idx[(j + 1) % ring], ring_idx[j]] if end == 0 else [c, ring_idx[j], ring_idx[(j + 1) % ring]] for j in range(ring)]
            f = np.array(f, np.uint32)
            tri = P[f[:, 1]] - P[f[:, 0]]; tri2 = P[f[:, 2]] - P[f[:, 0]]
            want = -t[end] if end == 0 else t[end]
            if np.mean(np.sum(np.cross(tri, tri2) * want, 1)) < 0: f = f[:, ::-1]
            I = np.vstack([I, f])
    return P, N, I.reshape(-1).astype(np.uint32)


def box_geo(sx, sy, sz, c=(0, 0, 0), r=(0, 0, 0)):
    h = np.array([sx, sy, sz]) / 2.0
    faces = [((1, 0, 0), (0, 1, 0), (0, 0, 1)), ((-1, 0, 0), (0, 1, 0), (0, 0, -1)), ((0, 1, 0), (0, 0, 1), (1, 0, 0)), ((0, -1, 0), (0, 0, 1), (-1, 0, 0)),
             ((0, 0, 1), (0, 1, 0), (-1, 0, 0)), ((0, 0, -1), (0, 1, 0), (1, 0, 0))]
    P = []; N = []; I = []
    for nrmv, a, b in faces:
        nv = np.array(nrmv, float); av = np.array(a, float); bv = np.array(b, float); base = len(P)
        for sa, sb in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
            P.append(nv * h + av * sa * h + bv * sb * h); N.append(nv)
        I += [base, base + 1, base + 2, base, base + 2, base + 3]
    P = np.array(P); N = np.array(N)
    R = rotm(*r); P = P @ R.T + np.array(c); N = N @ R.T
    return P, N, np.array(I, np.uint32)


def rotm(rx=0, ry=0, rz=0):
    rx, ry, rz = map(math.radians, (rx, ry, rz))
    X = np.array([[1, 0, 0], [0, math.cos(rx), -math.sin(rx)], [0, math.sin(rx), math.cos(rx)]])
    Y = np.array([[math.cos(ry), 0, math.sin(ry)], [0, 1, 0], [-math.sin(ry), 0, math.cos(ry)]])
    Z = np.array([[math.cos(rz), -math.sin(rz), 0], [math.sin(rz), math.cos(rz), 0], [0, 0, 1]])
    return Y @ X @ Z


def cyl_geo(rad, h, seg=14, c=(0, 0, 0), r=(0, 0, 0), top=None):
    top = rad if top is None else top
    P, N, I = loft([(0, -h / 2, 0), (0, h / 2, 0)], [rad, top], [rad, top], ring=seg)
    R = rotm(*r); return P @ R.T + np.array(c), N @ R.T, I


def sph_geo(rad, c=(0, 0, 0), sc=(1, 1, 1), seg=12):
    pts = [(0, -rad * (1 - 1e-3) * math.cos(a), 0) for a in []]
    path = [(0, rad * math.cos(math.pi * k / 8 + 1e-3), 0) for k in range(9)]
    path = [(0, -rad * math.cos(math.pi * k / 8), 0) for k in range(9)]
    rr = [max(rad * math.sin(math.pi * k / 8), 1e-3) for k in range(9)]
    P, N, I = loft(path, rr, rr, ring=seg, cap=False)
    return P * np.array(sc) + np.array(c), nrm(N / np.array(sc)), I


def add_part(part, mat, geo, uv='side'):
    P, N, I = geo
    UV = uv_side(P, part.origin) if uv == 'side' else np.stack([P[:, 0] * 3 + 0.5, P[:, 1] * 3 + 0.5], 1)
    part.add(mat, P, N, UV, I)


# ------------------------------------------------------------------ glb writer
def write_glb(parts, path, parents):
    bin_ = bytearray(); views = []; accs = []; meshes = []; nodes = []; mats = []; matidx = {}

    def view(data, target):
        off = len(bin_); bin_.extend(data)
        while len(bin_) % 4: bin_.append(0)
        views.append({'buffer': 0, 'byteOffset': off, 'byteLength': len(data), 'target': target}); return len(views) - 1
    for pt in parts:
        prims = []
        for mat, lst in pt.prims.items():
            if mat not in matidx:
                matidx[mat] = len(mats); mats.append({'name': mat, 'pbrMetallicRoughness': {'baseColorFactor': [.5, .5, .5, 1], 'metallicFactor': 0, 'roughnessFactor': .6}})
            off = 0; Ps = []; Ns = []; Us = []; Is = []
            for P, N, UV, I in lst:
                Ps.append(P); Ns.append(N); Us.append(UV); Is.append(I + off); off += len(P)
            P = np.concatenate(Ps).astype('<f4'); N = np.concatenate(Ns).astype('<f4'); U = np.concatenate(Us).astype('<f4'); I = np.concatenate(Is).astype('<u4')
            a = []
            W = P + pt.origin
            ao = 0.50 + 0.50 * np.clip(N[:, 1] * 0.5 + 0.5, 0, 1) ** 0.8                     # undersides darker
            ao *= np.clip(0.55 + (W[:, 1] / 1.1), 0.55, 1.0)                                  # lower legs / belly shade
            ao *= 1.0 - 0.28 * np.clip(1.0 - np.abs(W[:, 0]) / 0.35, 0, 1) * (W[:, 1] < 1.0)  # inner legs / between legs
            col = np.stack([ao, ao, ao, np.ones_like(ao)], 1).astype('<f4')
            for data, tg in ((P.tobytes(), 34962), (N.tobytes(), 34962), (U.tobytes(), 34962), (I.tobytes(), 34963), (col.tobytes(), 34962)): a.append(view(data, tg))
            accs.append({'bufferView': a[0], 'componentType': 5126, 'count': len(P), 'type': 'VEC3', 'min': P.min(0).tolist(), 'max': P.max(0).tolist()})
            accs.append({'bufferView': a[1], 'componentType': 5126, 'count': len(N), 'type': 'VEC3'})
            accs.append({'bufferView': a[2], 'componentType': 5126, 'count': len(U), 'type': 'VEC2'})
            accs.append({'bufferView': a[3], 'componentType': 5125, 'count': int(I.size), 'type': 'SCALAR'})
            accs.append({'bufferView': a[4], 'componentType': 5126, 'count': len(P), 'type': 'VEC4'})
            k = len(accs) - 5
            prims.append({'attributes': {'POSITION': k, 'NORMAL': k + 1, 'TEXCOORD_0': k + 2, 'COLOR_0': k + 4}, 'indices': k + 3, 'material': matidx[mat], 'mode': 4})
        meshes.append({'name': pt.name, 'primitives': prims})
        nodes.append({'name': pt.name, 'mesh': len(meshes) - 1, 'translation': pt.origin.tolist()})
    tris = 0
    for pt in parts:
        for lst in pt.prims.values():
            for P, N, UV, I in lst: tris += len(I) // 3
    # hierarchy: children positions become relative to parent
    byname = {p.name: i for i, p in enumerate(parts)}
    kids = {}
    for ch, par in parents.items():
        if par: kids.setdefault(byname[par], []).append(byname[ch]); nodes[byname[ch]]['translation'] = (parts[byname[ch]].origin - parts[byname[par]].origin).tolist()
    for pi, ks in kids.items(): nodes[pi]['children'] = ks
    top = [i for i, p in enumerate(parts) if not parents.get(p.name)]
    nodes.append({'name': 'root', 'children': top})
    js = {'asset': {'version': '2.0', 'generator': 'CSHQ horses_glb.py (original geometry)'}, 'scene': 0, 'scenes': [{'nodes': [len(nodes) - 1]}], 'nodes': nodes, 'meshes': meshes,
          'materials': mats, 'accessors': accs, 'bufferViews': views, 'buffers': [{'byteLength': len(bin_)}]}
    jb = json.dumps(js, separators=(',', ':')).encode()
    while len(jb) % 4: jb += b' '
    with open(path, 'wb') as f:
        f.write(struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(jb) + 8 + len(bin_)))
        f.write(struct.pack('<II', len(jb), 0x4E4F534A)); f.write(jb)
        f.write(struct.pack('<II', len(bin_), 0x004E4942)); f.write(bytes(bin_))
    return tris, os.path.getsize(path)


# ------------------------------------------------------------------ PAINT HORSE
def paint_parts():
    parts = []; par = {}
    # barrel + croup + chest, more sections for withers, back dip, croup, belly tuck and chest
    S = [(-1.24, 1.29, .04, .05), (-1.17, 1.31, .12, .15), (-1.05, 1.34, .22, .25), (-.88, 1.34, .28, .31), (-.65, 1.29, .29, .34), (-.35, 1.22, .285, .36),
         (-.05, 1.16, .275, .38), (.25, 1.15, .27, .38), (.55, 1.19, .265, .37), (.78, 1.25, .26, .35), (.95, 1.29, .24, .32), (1.06, 1.30, .17, .26), (1.14, 1.29, .07, .13), (1.17, 1.29, .03, .04)]
    body = Part('body'); par['body'] = None
    add_part(body, 'coat', loft([(0, s_[1], s_[0]) for s_ in S], [s_[2] for s_ in S], [s_[3] for s_ in S], sub=3)); parts.append(body)
    neck = Part('neck', (0, 1.30, 0.82)); par['neck'] = 'body'
    pts = [(0, -0.02, -0.06), (0, .12, .10), (0, .30, .26), (0, .50, .42), (0, .66, .55), (0, .72, .60)]
    add_part(neck, 'coat', loft(pts, [.19, .175, .15, .125, .105, .095], [.29, .27, .22, .18, .155, .15], sub=3)); parts.append(neck)
    # mane: ribbon of hanging hair on the crest, thicker then thinning
    add_part(neck, 'mane', loft([(0, .28, -.02), (0, .42, .08), (0, .58, .22), (0, .74, .38), (0, .88, .50), (0, .92, .55)], [.022, .03, .034, .03, .026, .02], [.10, .14, .15, .14, .11, .06], sub=3))
    head = Part('head', (0, 1.98, 1.37)); par['head'] = 'neck'
    hp = [(0, .05, -.03), (0, .0, .06), (0, -.10, .16), (0, -.22, .25), (0, -.34, .31), (0, -.44, .35), (0, -.50, .375), (0, -.53, .385)]
    add_part(head, 'coat', loft(hp, [.105, .108, .10, .082, .066, .06, .056, .03], [.14, .14, .125, .105, .085, .072, .062, .035], sub=3))
    add_part(head, 'coat', loft([(0, -.30, .24), (0, -.38, .26)], [.07, .045], [.06, .045], ring=14))          # chin / jaw underside
    for sx in (-1, 1):
        add_part(head, 'coat', loft([(sx * .075, .12, -.03), (sx * .09, .21, -.055), (sx * .095, .27, -.07)], [.034, .028, .006], [.052, .042, .008], ring=12, sub=2))   # ear
        add_part(head, 'nostril', loft([(sx * .075, .13, -.026), (sx * .085, .19, -.045)], [.016, .012], [.03, .024], ring=8))                                           # ear inner
        add_part(head, 'eye', sph_geo(.024, (sx * .103, -.01, .075), (.55, 1, 1), 10))
        add_part(head, 'eye_hi', sph_geo(.007, (sx * .113, .0, .082), (1, 1, 1), 6))
        add_part(head, 'nostril', sph_geo(.016, (sx * .033, -.50, .384), (.6, 1, .7), 8))
        add_part(head, 'coat', sph_geo(.05, (sx * .085, -.18, .17), (.8, 1, 1.3), 10))                           # cheek muscle
    add_part(head, 'mane', loft([(0, .09, -.04), (0, .08, .05), (0, .02, .10), (0, -.07, .13)], [.025, .045, .05, .02], [.05, .08, .08, .03], sub=2))   # forelock
    br = []   # bridle: browband, cheekpieces, noseband, throatlatch
    add_part(head, 'bridle', loft([(-.098, -.01, .0), (-.108, -.08, .09), (-.0, -.13, .13), (.108, -.08, .09), (.098, -.01, .0)], [.011] * 5, [.007] * 5, sub=3))
    for sx in (-1, 1):
        add_part(head, 'bridle', loft([(sx * .102, .0, .0), (sx * .098, -.14, .13), (sx * .075, -.27, .22)], [.01] * 3, [.007] * 3, ring=8, sub=2))
        add_part(head, 'steel', sph_geo(.013, (sx * .076, -.28, .225), (1, 1, 1), 6))
    add_part(head, 'bridle', loft([(-.075, -.30, .255), (0, -.28, .29), (.075, -.30, .255)], [.011] * 3, [.009] * 3, ring=8, sub=3))
    add_part(head, 'bridle', loft([(-.09, -.06, .10), (0, -.30, .12), (.09, -.06, .10)], [.009] * 3, [.007] * 3, ring=8, sub=3))
    parts.append(head)
    tail = Part('tail', (0, 1.29, -1.19)); par['tail'] = 'body'
    for sx, rr in ((-.03, .0), (0, .0), (.03, .0)):
        add_part(tail, 'mane', loft([(sx, 0, 0), (sx * 2, -.14, -.10), (sx * 3.5, -.38, -.16), (sx * 4, -.66, -.14), (sx * 3, -.90, -.10), (sx * 2, -1.02, -.08)], [.035, .055, .065, .06, .04, .012], [.045, .07, .07, .06, .035, .01], ring=12, sub=3))
    parts.append(tail)
    # legs
    for nm, z0, front in (('F', .58, True), ('H', -.85, False)):
        for sx, sn in ((1, 'R'), (-1, 'L')):
            org = (sx * .20, 1.04, z0)
            up = Part('leg%s%s_u' % (nm, sn), org); par[up.name] = 'body'
            if front:
                path = [(0, .10, 0), (0, -.02, .0), (0, -.18, .005), (0, -.34, .01), (0, -.50, .005), (0, -.54, .0)]; hw = [.11, .105, .085, .062, .052, .056]; hh = [.14, .125, .10, .078, .06, .062]
            else:
                path = [(0, .13, 0), (0, -.02, -.03), (0, -.20, -.05), (0, -.36, -.03), (0, -.50, .03), (0, -.54, .05)]; hw = [.135, .125, .10, .07, .05, .056]; hh = [.21, .19, .13, .085, .07, .075]
            add_part(up, 'coat', loft(path, hw, hh, sub=3)); parts.append(up)
            lo = Part('leg%s%s_l' % (nm, sn), (org[0], org[1] - .54, org[2] + (0 if front else .05))); par[lo.name] = up.name
            add_part(lo, 'coat', loft([(0, 0, 0), (0, -.05, 0), (0, -.16, 0), (0, -.30, 0), (0, -.375, .005), (0, -.41, .03), (0, -.455, .075)], [.05, .042, .034, .033, .040, .036, .033], [.058, .05, .038, .036, .05, .042, .038], sub=3))
            add_part(lo, 'hoof', loft([(0, -.445, .068), (0, -.475, .083), (0, -.505, .102), (0, -.508, .105)], [.040, .054, .068, .070], [.044, .058, .074, .076], ring=18, sub=2))
            parts.append(lo)
    return parts, par


def saddle_parts(par):
    s = Part('saddle', (0, 1.50, -.02)); par['saddle'] = 'body'
    add_part(s, 'blanket', loft([(0, -.035, -.40), (0, -.03, -.2), (0, -.03, .0), (0, -.03, .22), (0, -.035, .42)], [.27, .31, .31, .30, .26], [.04, .05, .05, .05, .04], sub=2), uv=None)
    add_part(s, 'blanket_trim', loft([(0, -.038, -.43), (0, -.038, .45)], [.285, .285], [.012, .012], ring=10), uv=None)
    add_part(s, 'leather', loft([(0, .0, -.30), (0, .012, -.18), (0, .0, .0), (0, .018, .18), (0, .05, .31)], [.12, .15, .13, .09, .06], [.03, .035, .03, .035, .045], sub=3))
    for sx in (-1, 1):
        add_part(s, 'leather', loft([(sx * .17, -.02, -.28), (sx * .27, -.1, -.28), (sx * .30, -.24, -.2), (sx * .29, -.30, -.1)], [.012] * 4, [.012] * 4, ring=6), uv=None)
        add_part(s, 'leather', loft([(sx * .22, -.03, -.30), (sx * .30, -.12, -.30), (sx * .315, -.26, -.30)], [.025, .03, .02], [.20, .22, .17], ring=10, sub=2), uv=None)   # skirt
        add_part(s, 'steel', cyl_geo(.009, .07, 8, (sx * .335, -.40, -.02), (0, 0, 90)), uv=None)
        add_part(s, 'leather', loft([(sx * .345, -.06, -.02), (sx * .345, -.32, -.02)], [.014, .014], [.006, .006], ring=8), uv=None)    # stirrup leather
        add_part(s, 'steel', loft([(sx * .345, -.34, -.07), (sx * .345, -.40, -.07), (sx * .345, -.40, .03), (sx * .345, -.34, .03)], [.005] * 4, [.005] * 4, ring=6), uv=None)  # stirrup iron
    add_part(s, 'leather', sph_geo(.05, (0, .075, .30), (1, 1, .8), 10), uv=None)       # pommel swell
    add_part(s, 'steel', cyl_geo(.03, .02, 12, (0, .13, .30)), uv=None)                   # horn cap
    add_part(s, 'leather', loft([(0, .01, -.3), (0, .07, -.34)], [.11, .1], [.025, .035], ring=10), uv=None)  # cantle roll
    add_part(s, 'leather', loft([(-.30, -.28, .05), (0, -.34, .05), (.30, -.28, .05)], [.016] * 3, [.008] * 3, ring=8, sub=3), uv=None)    # cinch
    return [s]


def paint_texture():
    rng = np.random.RandomState(11); W, H = 1024, 512
    def blob(scale, seed):
        r = np.random.RandomState(seed).rand(H // scale + 2, W // scale + 2)
        im = Image.fromarray((r * 255).astype('uint8')).resize((W, H), Image.BICUBIC).filter(ImageFilter.GaussianBlur(scale * .25))
        return np.asarray(im, float) / 255
    n = blob(96, 3) * .65 + blob(40, 5) * .35
    black = np.clip((n - .50) * 14, 0, 1)
    img = np.zeros((H, W, 3))
    white = np.array([238, 234, 224]); blk = np.array([22, 20, 21])
    img[:] = white * (1 - black[..., None]) + blk * black[..., None]
    # soft shading variation
    grain = (rng.rand(H, W) - .5) * 10; img += grain[..., None]
    # pink skin tone patch is skipped: keep clean coat
    Image.fromarray(np.clip(img, 0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(.8)).save(os.path.join(TEX, 'paint_c.jpg'), quality=90)


# ------------------------------------------------------------------ ROBOT HORSE
def robot_parts():
    parts = []; par = {}
    body = Part('body'); par['body'] = None
    S = [(-1.20, 1.27, .05, .07), (-1.12, 1.29, .14, .17), (-.95, 1.31, .23, .26), (-.6, 1.25, .27, .31), (-.2, 1.19, .275, .335), (.2, 1.17, .27, .335), (.55, 1.2, .265, .33), (.85, 1.26, .25, .31), (1.03, 1.28, .19, .25), (1.12, 1.28, .09, .13), (1.16, 1.28, .03, .04)]
    pth = [(0, s_[1], s_[0]) for s_ in S]
    add_part(body, 'robo_dark', loft(pth, [s_[2] * .94 for s_ in S], [s_[3] * .94 for s_ in S], ring=16, sub=2), uv=None)                # frame core
    add_part(body, 'robo_metal', loft(pth, [s_[2] * 1.0 for s_ in S], [s_[3] * 1.0 for s_ in S], ring=16, sub=2), uv=None)               # armour shell is the same envelope, trimmed below by panel gaps
    # panel gaps: dark bands around the barrel
    for z in (-.9, -.55, -.2, .15, .5, .8):
        k = min(range(len(S)), key=lambda i: abs(S[i][0] - z))
        add_part(body, 'robo_dark', cyl_geo(S[k][2] * 1.012 + .004, .022, 22, (0, S[k][1], z), (90, 0, 0)), uv=None)
        add_part(body, 'robo_trim', cyl_geo(S[k][2] * 1.004, .006, 22, (0, S[k][1], z + .016), (90, 0, 0)), uv=None)
    for sx in (-1, 1):
        add_part(body, 'led_cyan', box_geo(.01, .018, 1.0, (sx * .285, 1.10, -.15)), uv=None)            # side light bar
        add_part(body, 'robo_dark', box_geo(.02, .13, .5, (sx * .282, 1.25, -.3)), uv=None)               # vent plate
        for k in range(6): add_part(body, 'robo_dark', box_geo(.022, .01, .44, (sx * .29, 1.2 + k * .018, -.3)), uv=None)
    add_part(body, 'robo_trim', box_geo(.06, .02, 1.3, (0, 1.65, -.05)), uv=None)                            # spine rail
    add_part(body, 'led_amber', sph_geo(.055, (0, 1.2, .95), (1, 1, .55), 10), uv=None)                       # chest core
    add_part(body, 'robo_trim', cyl_geo(.085, .03, 20, (0, 1.2, .925), (90, 0, 0)), uv=None)
    parts.append(body)
    neck = Part('neck', (0, 1.30, 0.82)); par['neck'] = 'body'
    pts = [(0, -.02, -.06), (0, .12, .10), (0, .30, .26), (0, .50, .42), (0, .66, .55), (0, .72, .60)]
    add_part(neck, 'robo_dark', loft(pts, [.15, .14, .12, .10, .085, .08], [.24, .22, .18, .15, .13, .12], ring=14, sub=3), uv=None)
    for k, (y, z, w, h) in enumerate([(.10, .09, .17, .25), (.26, .22, .15, .21), (.42, .36, .13, .17), (.57, .48, .11, .145)]):
        add_part(neck, 'robo_metal', cyl_geo(1.0, .06, 20, (0, y, z), (-38, 0, 0)), uv=None) if False else None
        add_part(neck, 'robo_metal', loft([(0, y - .015, z - .02), (0, y + .02, z + .02)], [w * 1.02, w * 1.03], [h * 1.03, h * 1.03], ring=16), uv=None)
        add_part(neck, 'robo_trim', loft([(0, y + .022, z + .022), (0, y + .028, z + .028)], [w * 1.04, w * 1.04], [h * 1.04, h * 1.04], ring=16), uv=None)
    for sx in (-1, 1): add_part(neck, 'led_cyan', loft([(sx * .105, .12, .08), (sx * .09, .5, .40)], [.007, .006], [.007, .006], ring=6), uv=None)
    parts.append(neck)
    head = Part('head', (0, 1.98, 1.37)); par['head'] = 'neck'
    hp = [(0, .05, -.03), (0, .0, .06), (0, -.10, .16), (0, -.22, .25), (0, -.34, .31), (0, -.44, .35), (0, -.50, .375), (0, -.53, .385)]
    add_part(head, 'robo_metal', loft(hp, [.10, .105, .095, .078, .062, .056, .05, .03], [.135, .135, .12, .10, .08, .068, .058, .033], ring=12, sub=3), uv=None)
    add_part(head, 'robo_dark', loft([(0, -.30, .27), (0, -.46, .36), (0, -.52, .385)], [.045, .042, .03], [.02, .02, .018], ring=8), uv=None)
    for sx in (-1, 1):
        add_part(head, 'led_cyan', loft([(sx * .10, .0, .04), (sx * .11, -.045, .10)], [.012, .008], [.022, .016], ring=8), uv=None)    # eye light
        add_part(head, 'robo_dark', loft([(sx * .075, .12, -.03), (sx * .1, .26, -.08)], [.03, .012], [.045, .012], ring=8, sub=2), uv=None)  # ear blade
        add_part(head, 'led_cyan', loft([(sx * .078, .16, -.04), (sx * .095, .24, -.07)], [.007, .004], [.01, .006], ring=6), uv=None)
        add_part(head, 'robo_trim', sph_geo(.02, (sx * .045, -.5, .38), (1, 1, .7), 8), uv=None)
    add_part(head, 'robo_dark', box_geo(.2, .03, .11, (0, -.065, .095), (-26, 0, 0)), uv=None)        # visor
    parts.append(head)
    tail = Part('tail', (0, 1.28, -1.17)); par['tail'] = 'body'
    for sx in (-.025, 0, .025):
        add_part(tail, 'robo_dark', loft([(sx, 0, 0), (sx * 2, -.14, -.09), (sx * 3, -.40, -.14), (sx * 3.5, -.68, -.12), (sx * 3, -.86, -.09)], [.014, .016, .016, .014, .01], [.014, .016, .016, .014, .01], ring=8, sub=3), uv=None)
    add_part(tail, 'led_cyan', sph_geo(.026, (0, -.88, -.09), (1, 1, 1), 8), uv=None)
    add_part(tail, 'robo_trim', cyl_geo(.045, .05, 14, (0, -.02, -.02), (60, 0, 0)), uv=None)
    parts.append(tail)
    for nm, z0, front in (('F', .58, True), ('H', -.85, False)):
        for sx, sn in ((1, 'R'), (-1, 'L')):
            org = (sx * .21, 1.04, z0)
            up = Part('leg%s%s_u' % (nm, sn), org); par[up.name] = 'body'
            add_part(up, 'robo_dark', sph_geo(.115, (0, 0, 0), (1, 1, 1), 14), uv=None)
            path = [(0, .0, 0), (0, -.18, .005), (0, -.36, .0), (0, -.52, -.01)] if front else [(0, .0, 0), (0, -.17, -.04), (0, -.34, -.04), (0, -.51, .03)]
            add_part(up, 'robo_metal', loft(path, [.095, .085, .065, .05], [.12 if front else .16, .1, .075, .055], ring=14, sub=3), uv=None)
            add_part(up, 'robo_trim', loft([(sx * .07, -.05, .07), (sx * .066, -.38, .06)], [.014, .011], [.014, .011], ring=8), uv=None)        # piston rod
            add_part(up, 'robo_dark', loft([(sx * .07, -.02, .07), (sx * .068, -.20, .065)], [.024, .024], [.024, .024], ring=10), uv=None)       # piston sleeve
            add_part(up, 'led_cyan', box_geo(.008, .30, .012, (sx * .056, -.26, -.06 if front else -.085)), uv=None)
            parts.append(up)
            lo = Part('leg%s%s_l' % (nm, sn), (org[0], org[1] - .54, org[2] + (0 if front else .05))); par[lo.name] = up.name
            add_part(lo, 'robo_dark', sph_geo(.058, (0, 0, 0), (1, 1, 1), 12), uv=None)
            add_part(lo, 'robo_metal', loft([(0, 0, 0), (0, -.16, 0), (0, -.32, 0), (0, -.38, .01)], [.04, .034, .032, .038], [.05, .04, .036, .045], ring=12, sub=3), uv=None)
            add_part(lo, 'robo_trim', cyl_geo(.036, .07, 12, (0, -.395, .012), (0, 0, 90)), uv=None)
            add_part(lo, 'robo_dark', loft([(0, -.42, .03), (0, -.45, .05), (0, -.495, .07), (0, -.505, .07)], [.036, .055, .07, .072], [.04, .06, .075, .077], ring=16, sub=2), uv=None)
            add_part(lo, 'led_amber', cyl_geo(.073, .01, 16, (0, -.503, .07)), uv=None)
            parts.append(lo)
    return parts, par


def robot_saddle(par):
    s = Part('saddle', (0, 1.55, -.02)); par['saddle'] = 'body'
    add_part(s, 'robo_dark', loft([(0, 0, -.32), (0, .02, -.1), (0, .03, .1), (0, .05, .3)], [.14, .17, .16, .09], [.04, .05, .05, .05], sub=3), uv=None)
    add_part(s, 'robo_metal', box_geo(.07, .12, .05, (0, .07, .3)), uv=None)
    add_part(s, 'led_cyan', box_geo(.2, .008, .01, (0, .05, -.33)), uv=None)
    for sx in (-1, 1):
        add_part(s, 'robo_metal', box_geo(.035, .30, .40, (sx * .27, -.12, -.02)), uv=None)
        add_part(s, 'robo_trim', box_geo(.1, .018, .06, (sx * .31, -.30, -.02)), uv=None)
    return [s]


if __name__ == '__main__':
    paint_texture()
    p, par = paint_parts(); p += saddle_parts(par)
    t1, b1 = write_glb(p, os.path.join(OUT, 'paint.glb'), par)
    r, par2 = robot_parts(); r += robot_saddle(par2)
    t2, b2 = write_glb(r, os.path.join(OUT, 'robot.glb'), par2)
    json.dump({'paint': {'tris': t1, 'bytes': b1}, 'robot': {'tris': t2, 'bytes': b2}, 'note': 'original procedural geometry, no third-party assets'}, open(os.path.join(OUT, 'stats.json'), 'w'), indent=1)
    print('paint', t1, 'tris', b1, 'B; robot', t2, 'tris', b2, 'B')
