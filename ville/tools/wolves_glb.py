#!/usr/bin/env python3
"""Wolves Den Studio: original hand-modelled GLB generator (numpy only, no Blender needed).
Every mesh here is authored in this file (original work, no scans, no third-party models).
Geometry: bevelled boxes (true rounded edges), lathe surfaces, real normals and UVs.
Units: 1 unit = 1 metre. Output: ville/live/models/wolves/*.glb + stats.json.
Run: python3 ville/tools/wolves_glb.py
"""
import json, math, struct, os, sys
import numpy as np

OUT = os.path.join(os.path.dirname(__file__), '..', 'live', 'models', 'wolves')
UVS = 0.8  # texture tiles per metre


# ---------- transforms ----------
def rot(rx=0, ry=0, rz=0):
    rx, ry, rz = [math.radians(a) for a in (rx, ry, rz)]
    cx, sx, cy, sy, cz, sz = math.cos(rx), math.sin(rx), math.cos(ry), math.sin(ry), math.cos(rz), math.sin(rz)
    Rx = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]])
    Ry = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]])
    Rz = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
    return Ry @ Rx @ Rz


class Geo:
    def __init__(s, p, n, uv, i): s.p, s.n, s.uv, s.i = p, n, uv, i


def place(g, pos=(0, 0, 0), r=(0, 0, 0), sc=1.0):
    R = rot(*r)
    p = (g.p * sc) @ R.T + np.array(pos)
    n = g.n @ R.T
    return Geo(p, n, g.uv, g.i)


def rbox(sx, sy, sz, r=0.01, bev=2):
    """Box with truly rounded edges. Vertices of a subdivided cube are projected onto a rounded box."""
    hx, hy, hz = sx / 2, sy / 2, sz / 2
    r = max(1e-4, min(r, min(hx, hy, hz) * 0.999))
    sharp = bev <= 0
    if sharp:
        r = 1e-4; bev = 1
    ang = [math.tan(math.radians(45.0 * k / bev)) for k in range(bev + 1)]

    def axis(h):
        if sharp: return np.array([-h, h])
        lo = [-(h - r) - r * a for a in reversed(ang)]
        hi = [(h - r) + r * a for a in ang]
        return np.array(lo + hi)
    cx, cy, cz = axis(hx), axis(hy), axis(hz)
    P, N, UV, I = [], [], [], []
    base = 0
    faces = [(0, 1, 2, +1), (0, 1, 2, -1), (1, 0, 2, +1), (1, 0, 2, -1), (2, 0, 1, +1), (2, 0, 1, -1)]
    coords = [cx, cy, cz]
    hs = [hx, hy, hz]
    for (ax, a1, a2, sgn) in faces:
        A, B = np.meshgrid(coords[a1], coords[a2], indexing='ij')
        pts = np.zeros(A.shape + (3,))
        pts[..., ax] = sgn * hs[ax]
        pts[..., a1] = A
        pts[..., a2] = B
        q = np.clip(pts, [-(hx - r), -(hy - r), -(hz - r)], [hx - r, hy - r, hz - r])
        d = pts - q
        ln = np.linalg.norm(d, axis=-1, keepdims=True)
        nn = d / np.maximum(ln, 1e-9)
        pos = q + nn * r
        uv = np.stack([pos[..., a1], pos[..., a2]], -1) * UVS
        P.append(pos.reshape(-1, 3)); N.append(nn.reshape(-1, 3)); UV.append(uv.reshape(-1, 2))
        h, w = A.shape
        ids = np.arange(h * w).reshape(h, w) + base
        a, b, c, dd = ids[:-1, :-1].ravel(), ids[1:, :-1].ravel(), ids[1:, 1:].ravel(), ids[:-1, 1:].ravel()
        # winding so that the face is counter-clockwise seen from outside
        tri = np.concatenate([np.stack([a, b, c], 1), np.stack([a, c, dd], 1)])
        # orientation fix by comparing with normal
        e1 = pos.reshape(-1, 3)[tri[:, 1] - base] - pos.reshape(-1, 3)[tri[:, 0] - base]
        e2 = pos.reshape(-1, 3)[tri[:, 2] - base] - pos.reshape(-1, 3)[tri[:, 0] - base]
        fn = np.cross(e1, e2)
        nm = nn.reshape(-1, 3)[tri[:, 0] - base]
        flip = (fn * nm).sum(1) < 0
        tri[flip] = tri[flip][:, [0, 2, 1]]
        I.append(tri); base += h * w
    return Geo(np.concatenate(P), np.concatenate(N), np.concatenate(UV), np.concatenate(I).astype(np.uint32))


def lathe(profile, seg=16, smooth=True, uvk=1.0):
    """Surface of revolution about Y. profile = [(radius, y), ...] bottom to top (outside faces)."""
    prof = np.array(profile, dtype=float)
    m = len(prof)
    # profile normals (2D) from tangents
    t = np.gradient(prof, axis=0)
    nr = np.stack([t[:, 1], -t[:, 0]], 1)
    nl = np.linalg.norm(nr, axis=1, keepdims=True)
    nr = nr / np.maximum(nl, 1e-9)
    P, N, UV = [], [], []
    arc = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(prof, axis=0), axis=1))])
    for j in range(seg + 1):
        th = 2 * math.pi * j / seg
        c, s = math.cos(th), math.sin(th)
        for k in range(m):
            P.append([prof[k, 0] * c, prof[k, 1], prof[k, 0] * s])
            N.append([nr[k, 0] * c, nr[k, 1], nr[k, 0] * s])
            UV.append([j / seg * uvk * max(prof[:, 0].max(), 0.01) * 6.28 * UVS, arc[k] * UVS])
    I = []
    for j in range(seg):
        for k in range(m - 1):
            a = j * m + k; b = (j + 1) * m + k
            I += [[a, b, a + 1], [b, b + 1, a + 1]]
    g = Geo(np.array(P), np.array(N), np.array(UV), np.array(I, dtype=np.uint32))
    # make sure winding faces outwards
    e1 = g.p[g.i[:, 1]] - g.p[g.i[:, 0]]; e2 = g.p[g.i[:, 2]] - g.p[g.i[:, 0]]
    fn = np.cross(e1, e2); nm = g.n[g.i[:, 0]]
    flip = (fn * nm).sum(1) < 0
    g.i[flip] = g.i[flip][:, [0, 2, 1]]
    return g


def disc(rad, y, seg=16, up=True):
    return lathe([(0.0001, y), (rad, y)], seg) if up else lathe([(rad, y), (0.0001, y)], seg)


def cyl(rad, h, seg=14, bev=0.0, y0=0.0):
    r = bev
    prof = [(0.0001, y0)]
    if r > 0:
        prof += [(rad - r + r * math.sin(math.radians(a)), y0 + r - r * math.cos(math.radians(a))) for a in (0, 30, 60, 90)][0:]
        prof += [(rad - r + r * math.sin(math.radians(a)), y0 + h - r + r * math.cos(math.radians(a))) for a in (90, 60, 30, 0)][0:]
    else:
        prof += [(rad, y0), (rad, y0 + h)]
    prof += [(0.0001, y0 + h)]
    # fix normals at the caps: cap normals come out of the gradient; acceptable for small parts
    return lathe(prof, seg)


def knob(rad=0.045, h=0.05, seg=12, skirt=0.3):
    # skirted control knob with chamfered top
    r2 = rad * (1 - skirt * 0.6)
    prof = [(0.0001, 0), (rad, 0), (rad, h * 0.25), (r2, h * 0.32), (r2, h * 0.88), (r2 * 0.88, h), (0.0001, h)]
    return lathe(prof, seg)


class Model:
    def __init__(s, name):
        s.name = name; s.parts = {}  # material -> list of Geo

    def add(s, mat, g, pos=(0, 0, 0), r=(0, 0, 0), sc=1.0):
        s.parts.setdefault(mat, []).append(place(g, pos, r, sc))

    def box(s, mat, size, pos=(0, 0, 0), r=(0, 0, 0), rad=0.01, bev=2):
        if min(size) < 0.03 and bev <= 1: bev = 0
        s.add(mat, rbox(size[0], size[1], size[2], rad, bev), pos, r)

    def tris(s):
        return int(sum(len(g.i) for gs in s.parts.values() for g in gs))

    def bounds(s):
        ps = np.concatenate([g.p for gs in s.parts.values() for g in gs])
        return ps.min(0).tolist(), ps.max(0).tolist()


def write_glb(models, path):
    """models: list of Model; each becomes a node (children of a scene root) with one primitive per material."""
    bin_ = bytearray(); views = []; accs = []; meshes = []; nodes = []; mats = []; matidx = {}

    def add_view(data, target):
        off = len(bin_)
        bin_.extend(data)
        while len(bin_) % 4: bin_.append(0)
        views.append({'buffer': 0, 'byteOffset': off, 'byteLength': len(data), 'target': target})
        return len(views) - 1
    for m in models:
        prims = []
        for mat, gs in m.parts.items():
            if mat not in matidx:
                matidx[mat] = len(mats); mats.append({'name': mat, 'pbrMetallicRoughness': {'baseColorFactor': [0.5, 0.5, 0.5, 1], 'metallicFactor': 0.0, 'roughnessFactor': 0.6}})
            off = 0; P = []; Nn = []; U = []; I = []
            for g in gs:
                P.append(g.p); Nn.append(g.n); U.append(g.uv); I.append(g.i + off); off += len(g.p)
            P = np.concatenate(P).astype('<f4'); Nn = np.concatenate(Nn).astype('<f4'); U = np.concatenate(U).astype('<f4'); I = np.concatenate(I).astype('<u4')
            vp = add_view(P.tobytes(), 34962); vn = add_view(Nn.tobytes(), 34962); vu = add_view(U.tobytes(), 34962); vi = add_view(I.tobytes(), 34963)
            accs.append({'bufferView': vp, 'componentType': 5126, 'count': len(P), 'type': 'VEC3', 'min': P.min(0).tolist(), 'max': P.max(0).tolist()}); ap = len(accs) - 1
            accs.append({'bufferView': vn, 'componentType': 5126, 'count': len(Nn), 'type': 'VEC3'}); an = len(accs) - 1
            accs.append({'bufferView': vu, 'componentType': 5126, 'count': len(U), 'type': 'VEC2'}); au = len(accs) - 1
            accs.append({'bufferView': vi, 'componentType': 5125, 'count': int(I.size), 'type': 'SCALAR'}); ai = len(accs) - 1
            prims.append({'attributes': {'POSITION': ap, 'NORMAL': an, 'TEXCOORD_0': au}, 'indices': ai, 'material': matidx[mat], 'mode': 4})
        meshes.append({'name': m.name, 'primitives': prims})
        nodes.append({'name': m.name, 'mesh': len(meshes) - 1})
    root = {'name': 'root', 'children': list(range(len(nodes)))}
    nodes.append(root)
    js = {'asset': {'version': '2.0', 'generator': 'CSHQ wolves_glb.py (original geometry)'}, 'scene': 0, 'scenes': [{'nodes': [len(nodes) - 1]}], 'nodes': nodes, 'meshes': meshes,
          'materials': mats, 'accessors': accs, 'bufferViews': views, 'buffers': [{'byteLength': len(bin_)}]}
    jb = json.dumps(js, separators=(',', ':')).encode()
    while len(jb) % 4: jb += b' '
    total = 12 + 8 + len(jb) + 8 + len(bin_)
    with open(path, 'wb') as f:
        f.write(struct.pack('<III', 0x46546C67, 2, total))
        f.write(struct.pack('<II', len(jb), 0x4E4F534A)); f.write(jb)
        f.write(struct.pack('<II', len(bin_), 0x004E4942)); f.write(bytes(bin_))
    return os.path.getsize(path)


# =====================================================================================
# MODELS
# =====================================================================================
def build_console():
    """24-channel analog console, 11 m desk is too long for a room, so 24 strips on a 0.4 pitch. Front faces +Z."""
    m = Model('console')
    W = 11.4; D = 2.9
    # cabinet: toe-kick, carcass, side cheeks with armrest, front lip
    m.box('steel_dark', (W - 0.3, 0.14, D - 0.5), (0, 0.07, 0), rad=0.02, bev=1)           # recessed toe kick
    m.box('walnut_dark', (W, 0.8, D), (0, 0.54, 0), rad=0.05, bev=3)                          # carcass
    for sx in (-1, 1):
        m.box('walnut', (0.5, 0.2, D + 0.15), (sx * (W / 2 - 0.1), 0.98, 0), rad=0.07, bev=3)   # side armrest cheek
        m.box('brass', (0.04, 0.5, D - 0.3), (sx * (W / 2 + 0.001), 0.55, 0), rad=0.015, bev=1)    # brass side inlay
    m.box('walnut', (W - 0.6, 0.13, 0.28), (0, 0.97, D / 2 - 0.05), rad=0.06, bev=3)         # rounded front arm-rest lip
    m.box('brass', (W - 0.9, 0.016, 0.02), (0, 0.905, D / 2 + 0.02), rad=0.007, bev=1)       # brass trim line
    # sloped worksurface
    sl = 9.0
    base_y, base_z = 1.01, D / 2 - 0.2
    # surface frame in a local sloped frame: u = x, v = distance away from the operator (toward -z), n = up
    def S(u, v, h=0.0):
        # point on the slope: slope rises toward the back by sl degrees
        a = math.radians(sl)
        return (u, base_y + v * math.sin(a) + h * math.cos(a), base_z - v * math.cos(a) + h * math.sin(a))
    depth = D - 0.75
    m.box('strip_edge', (W - 0.8, 0.04, depth + 0.1), S(0, depth / 2 - 0.05, -0.012), (-sl, 0, 0), rad=0.012, bev=2)
    pitch = 0.4; n = 24; x0 = -(n - 1) * pitch / 2
    cols = ['knob_red', 'knob_amber', 'knob_cream', 'knob_blue']
    capc = ['knob_red', 'knob_amber', 'knob_blue', 'knob_green', 'knob_cream', 'knob_blue']
    for k in range(n):
        u = x0 + k * pitch
        grp = (k // 4) % 6
        plate = 'strip_dark' if k % 2 == 0 else 'strip_gray'
        m.box(plate, (pitch - 0.012, 0.014, depth - 0.1), S(u, depth / 2 - 0.1, 0.0), (-sl, 0, 0), rad=0.004, bev=1)
        # fader: recessed slot + brass rails + scale ticks + cap
        m.box('slot_black', (0.026, 0.006, 0.80), S(u, 0.52, 0.012), (-sl, 0, 0), rad=0.002, bev=1)
        for t in range(9):
            m.box('mark_cream', (0.05, 0.003, 0.004), S(u + 0.055, 0.14 + t * 0.095, 0.0095), (-sl, 0, 0), rad=0.0008, bev=1)
        pos = 0.18 + (((k * 37) % 11) / 10.0) * 0.55
        m.box('fader_cream', (0.058, 0.04, 0.085), S(u, pos, 0.032), (-sl, 0, 0), rad=0.011, bev=1)
        m.box('slot_black', (0.058, 0.0042, 0.012), S(u, pos, 0.0535), (-sl, 0, 0), rad=0.001, bev=1)
        # knob stack
        for row in range(4):
            v = 1.10 + row * 0.2
            mat = capc[grp] if row in (0, 3) else ('knob_cream' if row == 1 else cols[(grp + row) % 4])
            q = S(u, v, 0.007)
            m.add(mat, knob(0.047, 0.052, 10), q, (-sl, 0, 0))
            m.box('mark_cream', (0.005, 0.003, 0.03), S(u + 0.0, v + 0.012, 0.0535), (-sl, 0, (k * 29 + row * 61) % 280 - 140), rad=0.001, bev=1)
        for b in range(3):
            lit = 'button_amber' if (k + b) % 3 == 0 else 'button_dark'
            m.box(lit, (0.05, 0.016, 0.034), S(u, 1.78 + b * 0.06, 0.012), (-sl, 0, 0), rad=0.005, bev=1)
        m.box('led_green' if k % 3 else 'led_red', (0.012, 0.01, 0.012), S(u + 0.12, 1.95, 0.008), (-sl, 0, 0), rad=0.003, bev=1)
    # master section (left/right wing) buttons
    for sx in (-1, 1):
        m.box('strip_dark', (0.9, 0.014, depth - 0.1), S(sx * (W / 2 - 0.92), depth / 2 - 0.1, 0.0), (-sl, 0, 0), rad=0.004, bev=1)
        for j in range(6):
            m.add('knob_cream', knob(0.05, 0.055, 12), S(sx * (W / 2 - 0.92) + (j % 3 - 1) * 0.25, 0.4 + (j // 3) * 0.35 + 0.8, 0.007), (-sl, 0, 0))
        m.box('fader_cream', (0.12, 0.05, 0.09), S(sx * (W / 2 - 0.92), 0.5, 0.03), (-sl, 0, 0), rad=0.015, bev=2)
    # meter bridge: tilted brass-framed housing with 12 VU meters
    br_y, br_z = base_y + depth * 0.14 + 0.28, base_z - depth * 0.99 - 0.1
    m.box('walnut_dark', (W - 0.8, 0.52, 0.5), (0, br_y, br_z), (-22, 0, 0), rad=0.05, bev=3)
    for mm in range(12):
        ux = -4.4 + mm * 0.8
        # real-plane offset along the bridge's tilted face
        a = math.radians(22)
        fy, fz = br_y + 0.04 + 0.1 * math.cos(a) * 0.0, br_z + 0.26
        m.box('brass', (0.62, 0.34, 0.03), (ux, br_y + 0.015, br_z + 0.205), (-22, 0, 0), rad=0.014, bev=2)
        m.box('meter_glow', (0.54, 0.26, 0.012), (ux, br_y + 0.016, br_z + 0.225), (-22, 0, 0), rad=0.006, bev=1)
        m.box('needle_black', (0.01, 0.2, 0.006), (ux + 0.05 * ((mm * 7) % 5 - 2) / 2, br_y + 0.018, br_z + 0.234), (-22, 0, -((mm * 13) % 50) + 25), rad=0.002, bev=1)
        m.box('mark_cream', (0.46, 0.006, 0.004), (ux, br_y - 0.045, br_z + 0.232), (-22, 0, 0), rad=0.001, bev=1)
    # speaker stands (lift for near fields) are separate. Cable boot at the back and brass feet
    m.box('steel_dark', (W - 1.2, 0.03, 0.1), (0, 0.95, -D / 2 + 0.02), rad=0.01, bev=1)
    return m


def build_rack():
    """Outboard rack tower: 8 units of vintage gear. Front faces +Z, 0.56 w x 2.0 h x 0.5 d."""
    m = Model('rack')
    W, H, D = 0.6, 2.0, 0.5
    m.box('steel_dark', (0.04, H, D), (-W / 2 + 0.02, H / 2, 0), rad=0.008, bev=2)
    m.box('steel_dark', (0.04, H, D), (W / 2 - 0.02, H / 2, 0), rad=0.008, bev=2)
    m.box('steel_dark', (W, 0.04, D), (0, H - 0.02, 0), rad=0.01, bev=2)
    m.box('steel_dark', (W, 0.14, D), (0, 0.07, 0), rad=0.01, bev=2)
    m.box('wall_dark', (W - 0.07, H - 0.2, 0.02), (0, H / 2, -D / 2 + 0.02), rad=0.004, bev=1)
    uh = (H - 0.32) / 8
    for u in range(8):
        y = 0.18 + u * uh + uh / 2
        face = 'rack_gold' if u % 3 != 1 else 'rack_char'
        m.box(face, (W - 0.07, uh - 0.012, 0.026), (0, y, D / 2 - 0.02), rad=0.004, bev=1)
        m.box('steel_dark', (W - 0.07, uh - 0.05, 0.4), (0, y, 0.0), rad=0.004, bev=1)
        for ear in (-1, 1):
            m.add('chrome', cyl(0.007, 0.006, 8), (ear * (W / 2 - 0.045), y + uh * 0.3, D / 2 - 0.004), (90, 0, 0))
            m.add('chrome', cyl(0.007, 0.006, 8), (ear * (W / 2 - 0.045), y - uh * 0.3, D / 2 - 0.004), (90, 0, 0))
        kind = u % 4
        if kind in (0, 2):  # VU meter + knobs
            m.box('brass', (0.17, uh * 0.64, 0.016), (-0.1, y, D / 2 - 0.004), rad=0.005, bev=1)
            m.box('meter_glow', (0.145, uh * 0.52, 0.01), (-0.1, y, D / 2 + 0.004), rad=0.004, bev=1)
            m.box('needle_black', (0.004, uh * 0.4, 0.004), (-0.1, y - 0.01, D / 2 + 0.011), (0, 0, 20 + u * 6), rad=0.001, bev=1)
            for j in range(3):
                m.add('knob_cream' if j != 1 else 'knob_red', knob(0.022, 0.025, 10), (0.04 + j * 0.065, y + (0.014 if j == 1 else -0.01), D / 2 + 0.01), (90, 0, 0))
        else:  # rows of small knobs + lit buttons
            for j in range(5):
                m.add('knob_amber' if j % 2 else 'knob_cream', knob(0.016, 0.02, 10), (-0.2 + j * 0.095, y + 0.012, D / 2 + 0.01), (90, 0, 0))
            for j in range(5):
                m.box('button_amber' if (u + j) % 2 else 'button_dark', (0.03, 0.012, 0.012), (-0.2 + j * 0.095, y - 0.022, D / 2 + 0.01), rad=0.003, bev=1)
        m.box('led_red' if u % 2 else 'led_green', (0.01, 0.01, 0.008), (W / 2 - 0.085, y, D / 2 + 0.006), rad=0.002, bev=1)
    return m


def build_speaker():
    """Studio monitor 1.0 w x 1.5 h x 0.75 d, front +Z. Cone, surround, dust cap, tweeter horn, port, bevelled cabinet."""
    m = Model('speaker')
    W, H, D = 0.9, 1.4, 0.7
    m.box('speaker_tolex', (W, H, D), (0, H / 2, 0), rad=0.045, bev=3)
    m.box('walnut_dark', (W - 0.1, H - 0.12, 0.012), (0, H / 2, D / 2 + 0.004), rad=0.004, bev=1)  # baffle board
    # tweeter horn
    m.add('brass', lathe([(0.0001, 0), (0.12, 0), (0.115, 0.03), (0.075, 0.09), (0.05, 0.14), (0.0001, 0.15)], 20), (0, H * 0.79, D / 2 + 0.01), (90, 0, 0))
    m.add('speaker_dust', lathe([(0.0001, 0), (0.05, 0), (0.0001, 0.034)], 12), (0, H * 0.79, D / 2 + 0.013), (90, 0, 0))
    m.add('brass', lathe([(0.17, 0), (0.17, 0.012), (0.145, 0.016)], 20), (0, H * 0.79, D / 2 + 0.002), (90, 0, 0))
    # woofer: surround roll, paper cone (concave), dust cap
    cx, cy, cz = 0, H * 0.35, D / 2 + 0.008
    m.add('chrome', lathe([(0.355, 0), (0.355, 0.014), (0.335, 0.018), (0.335, 0.0)], 28), (cx, cy, cz), (90, 0, 0))   # basket ring
    roll = [(0.33, 0.0), (0.325, 0.014), (0.31, 0.022), (0.295, 0.016), (0.285, 0.006)]
    m.add('speaker_surround', lathe(roll, 28), (cx, cy, cz), (90, 0, 0))
    cone = [(0.285, 0.006), (0.26, -0.02), (0.2, -0.06), (0.13, -0.095), (0.085, -0.115)]
    m.add('speaker_cone', lathe(cone, 28), (cx, cy, cz), (90, 0, 0))
    for rr in (0.22, 0.16):   # concentric cone ribs for read
        m.add('speaker_dust', lathe([(rr + 0.004, -0.0 - (0.285 - rr) * 0.45), (rr, -0.0 - (0.285 - rr) * 0.45 - 0.004)], 28), (cx, cy, cz), (90, 0, 0))
    m.add('speaker_dust', lathe([(0.085, -0.115), (0.085, -0.095), (0.06, -0.075), (0.0001, -0.07)], 22), (cx, cy, cz), (90, 0, 0))
    # bass-reflex port
    m.add('steel_dark', lathe([(0.065, 0), (0.07, 0.01), (0.065, 0.03), (0.0001, 0.03)], 18), (-W / 2 + 0.16, 0.13, D / 2 + 0.005), (90, 0, 0))
    m.add('brass', lathe([(0.011, 0), (0.011, 0.01), (0.0001, 0.012)], 8), (W / 2 - 0.07, H - 0.07, D / 2 + 0.014), (90, 0, 0))
    m.add('brass', lathe([(0.011, 0), (0.011, 0.01), (0.0001, 0.012)], 8), (-W / 2 + 0.07, H - 0.07, D / 2 + 0.014), (90, 0, 0))
    m.add('brass', lathe([(0.011, 0), (0.011, 0.01), (0.0001, 0.012)], 8), (W / 2 - 0.07, 0.07, D / 2 + 0.014), (90, 0, 0))
    m.add('brass', lathe([(0.011, 0), (0.011, 0.01), (0.0001, 0.012)], 8), (-W / 2 + 0.07, 0.07, D / 2 + 0.014), (90, 0, 0))
    m.box('brass', (0.2, 0.05, 0.01), (0, 0.045, D / 2 + 0.01), rad=0.004, bev=1)  # badge plate
    return m


def build_nearfield():
    m = Model('nearfield')
    W, H, D = 0.34, 0.5, 0.32
    m.box('speaker_tolex', (W, H, D), (0, H / 2, 0), rad=0.02, bev=3)
    m.add('brass', lathe([(0.0001, 0), (0.06, 0), (0.055, 0.015), (0.03, 0.04), (0.0001, 0.045)], 16), (0, H * 0.78, D / 2 + 0.004), (90, 0, 0))
    m.add('chrome', lathe([(0.13, 0), (0.13, 0.008), (0.118, 0.01), (0.118, 0)], 24), (0, H * 0.35, D / 2 + 0.004), (90, 0, 0))
    m.add('speaker_surround', lathe([(0.118, 0.0), (0.115, 0.008), (0.105, 0.012), (0.098, 0.006)], 24), (0, H * 0.35, D / 2 + 0.004), (90, 0, 0))
    m.add('speaker_cone', lathe([(0.098, 0.006), (0.075, -0.016), (0.045, -0.034), (0.03, -0.04)], 24), (0, H * 0.35, D / 2 + 0.004), (90, 0, 0))
    m.add('speaker_dust', lathe([(0.03, -0.04), (0.03, -0.034), (0.0001, -0.03)], 18), (0, H * 0.35, D / 2 + 0.004), (90, 0, 0))
    m.add('speaker_cone', lathe([(0.008, 0), (0.008, 0.01)], 6), (W / 2 - 0.04, 0.04, D / 2 + 0.004), (90, 0, 0))
    return m


def build_couch():
    """Tufted-look leather couch 2.3 w x 0.95 h x 0.95 d, front +Z."""
    m = Model('couch')
    W, D = 2.3, 0.95
    for sx in (-1, 1):
        for sz in (-1, 1):
            m.add('brass', lathe([(0.0001, 0), (0.03, 0), (0.035, 0.02), (0.022, 0.12), (0.0001, 0.12)], 10), (sx * (W / 2 - 0.1), 0, sz * (D / 2 - 0.1)))
    m.box('wood_frame', (W, 0.16, D), (0, 0.2, 0), rad=0.03, bev=2)
    for sx in (-1, 1):
        m.box('leather', (0.24, 0.62, D), (sx * (W / 2 - 0.12), 0.52, 0), rad=0.1, bev=3)   # rolled arms
    cw = (W - 0.48) / 3
    for k in range(3):
        x = -((W - 0.48) / 2) + cw / 2 + k * cw
        m.box('leather', (cw - 0.012, 0.2, D - 0.24), (x, 0.38, 0.1), rad=0.075, bev=3)          # seat cushion
        m.box('leather', (cw - 0.02, 0.5, 0.2), (x, 0.74, -D / 2 + 0.16), (-12, 0, 0), rad=0.085, bev=3)  # back cushion
        m.box('leather_dark', (cw - 0.1, 0.006, 0.006), (x, 0.485, 0.1 + (D - 0.24) / 2 - 0.0), rad=0.002, bev=1)  # piping seam
    m.box('leather', (W - 0.1, 0.62, 0.14), (0, 0.55, -D / 2 + 0.06), rad=0.05, bev=3)      # back shell
    return m


def build_table():
    m = Model('coffeetable')
    m.box('walnut', (1.2, 0.05, 0.6), (0, 0.42, 0), rad=0.02, bev=3)
    m.box('brass', (1.0, 0.012, 0.4), (0, 0.39, 0), rad=0.004, bev=1)
    for sx in (-1, 1):
        for sz in (-1, 1):
            m.add('brass', lathe([(0.0001, 0), (0.022, 0), (0.02, 0.38), (0.0001, 0.38)], 10), (sx * 0.5, 0, sz * 0.22))
    return m


def build_chair():
    m = Model('chair')
    m.add('chrome', lathe([(0.0001, 0.0), (0.02, 0.0), (0.03, 0.05), (0.03, 0.30), (0.05, 0.33), (0.0001, 0.33)], 14), (0, 0.14, 0))
    for k in range(5):
        a = k * 72
        m.add('chrome', cyl(0.018, 0.34, 8, 0.006), (math.sin(math.radians(a)) * 0.15, 0.1, math.cos(math.radians(a)) * 0.15), (90, a, 0))
        m.add('steel_dark', cyl(0.03, 0.04, 10), (math.sin(math.radians(a)) * 0.3, 0.0, math.cos(math.radians(a)) * 0.3))
    m.box('leather', (0.56, 0.12, 0.54), (0, 0.5, 0), rad=0.05, bev=3)
    m.box('leather', (0.54, 0.62, 0.12), (0, 0.9, -0.28), (-8, 0, 0), rad=0.05, bev=3)
    m.box('leather_dark', (0.5, 0.012, 0.012), (0, 0.9, -0.215), (-8, 0, 0), rad=0.004, bev=1)
    for sx in (-1, 1):
        m.box('chrome', (0.025, 0.2, 0.025), (sx * 0.31, 0.62, -0.05), rad=0.01, bev=2)
        m.box('leather', (0.07, 0.05, 0.34), (sx * 0.31, 0.74, -0.05), rad=0.022, bev=3)
    return m


def build_lamp():
    m = Model('lamp')
    m.add('brass', lathe([(0.0001, 0), (0.12, 0), (0.125, 0.012), (0.09, 0.04), (0.04, 0.07), (0.022, 0.12), (0.022, 0.42), (0.03, 0.44), (0.0001, 0.44)], 18))
    m.add('brass', lathe([(0.0001, 0.7), (0.05, 0.6), (0.16, 0.52), (0.26, 0.47), (0.265, 0.455), (0.25, 0.45), (0.16, 0.5), (0.05, 0.58), (0.0001, 0.62)], 22), (0, 0.0, 0))
    m.add('lamp_glow', lathe([(0.0001, 0.46), (0.04, 0.5), (0.0001, 0.56)], 10))
    m.add('chrome', cyl(0.004, 0.06, 6), (0.06, 0.42, 0))
    return m


def build_slat_panel():
    """Acoustic wall panel 2.4 w x 4.1 h: charcoal fabric backing, 24 walnut slats with real depth and rounded edges."""
    m = Model('slatpanel')
    W, H = 2.4, 4.1
    m.box('fabric_charcoal', (W, H, 0.06), (0, H / 2, -0.03), rad=0.008, bev=1)
    n = 24; pitch = W / n
    for k in range(n):
        x = -W / 2 + pitch * (k + 0.5)
        m.box('walnut', (pitch * 0.56, H - 0.06, 0.06), (x, H / 2, 0.03), rad=0.012, bev=1)
    m.box('walnut_dark', (W, 0.14, 0.08), (0, 0.07, 0.03), rad=0.012, bev=2)   # base rail
    m.box('walnut_dark', (W, 0.1, 0.08), (0, H - 0.05, 0.03), rad=0.012, bev=2)  # head rail
    return m


def build_door():
    """Human-scale studio door: 1.05 w x 2.3 h with frame, recessed panels, brass lever. Front +Z, hinge on -X."""
    m = Model('door')
    W, H = 1.05, 2.3
    m.box('walnut_dark', (0.1, H + 0.1, 0.22), (-W / 2 - 0.05, (H + 0.1) / 2, 0), rad=0.014, bev=2)
    m.box('walnut_dark', (0.1, H + 0.1, 0.22), (W / 2 + 0.05, (H + 0.1) / 2, 0), rad=0.014, bev=2)
    m.box('walnut_dark', (W + 0.2, 0.1, 0.22), (0, H + 0.05, 0), rad=0.014, bev=2)
    m.box('door_slab', (W, H, 0.06), (0, H / 2, -0.02), rad=0.008, bev=2)
    for (cy, ch) in ((0.55, 0.75), (1.4, 0.8), (1.95, 0.4)):
        m.box('door_panel', (W - 0.3, ch, 0.02), (0, cy, 0.018), rad=0.01, bev=2)
    for hy in (0.3, 1.15, 2.0):
        m.add('chrome', cyl(0.012, 0.1, 8, 0.004), (-W / 2 - 0.005, hy, 0.02))
    m.box('brass', (0.05, 0.2, 0.012), (W / 2 - 0.08, 1.02, 0.045), rad=0.005, bev=2)  # back plate
    m.add('brass', cyl(0.014, 0.1, 10, 0.005), (W / 2 - 0.08, 1.07, 0.045), (90, 0, 0))   # lever rose
    m.box('brass', (0.14, 0.022, 0.02), (W / 2 - 0.16, 1.07, 0.1), rad=0.008, bev=2)      # lever
    m.add('brass', cyl(0.018, 0.03, 10, 0.006), (W / 2 - 0.08, 0.98, 0.048), (90, 0, 0))  # lock cylinder
    m.box('brass', (W, 0.2, 0.005), (0, 0.1, 0.014), rad=0.002, bev=1)                  # kick plate
    return m


def build_window_frame():
    """Control-room window frame 18.0 w x 2.6 h with brass mullions, walnut surround and sill."""
    m = Model('windowframe')
    W, H = 18.0, 2.6
    m.box('walnut_dark', (W + 0.5, 0.22, 0.34), (0, H + 0.11, 0), rad=0.03, bev=3)
    m.box('walnut', (W + 0.6, 0.12, 0.5), (0, -0.06, 0.08), rad=0.035, bev=3)
    for sx in (-1, 1):
        m.box('walnut_dark', (0.22, H + 0.22, 0.34), (sx * (W / 2 + 0.11), H / 2 + 0.05, 0), rad=0.03, bev=3)
    m.box('brass', (W, 0.07, 0.1), (0, H - 0.03, 0), rad=0.014, bev=2)
    m.box('brass', (W, 0.07, 0.1), (0, 0.03, 0), rad=0.014, bev=2)
    for k in range(-3, 4):
        m.box('brass', (0.06, H, 0.1), (k * 2.4, H / 2, 0), rad=0.014, bev=2)
    for sx in (-1, 1):
        m.box('brass', (0.07, H, 0.1), (sx * (W / 2 - 0.035), H / 2, 0), rad=0.014, bev=2)
    return m


def build_sconce():
    m = Model('sconce')
    m.box('brass', (0.1, 0.18, 0.02), (0, 0, 0), rad=0.008, bev=2)
    m.add('brass', cyl(0.012, 0.2, 8, 0.004), (0, 0, 0.04), (80, 0, 0))
    m.add('brass', lathe([(0.0001, 0.0), (0.04, 0.0), (0.09, 0.12), (0.095, 0.14), (0.0001, 0.14)], 16), (0, 0.04, 0.2), (-20, 0, 0))
    m.add('lamp_glow', lathe([(0.0001, 0.0), (0.03, 0.04), (0.0001, 0.09)], 10), (0, 0.045, 0.2), (-20, 0, 0))
    return m


def build_plant():
    m = Model('plant')
    m.add('pot_clay', lathe([(0.0001, 0), (0.18, 0), (0.24, 0.35), (0.26, 0.4), (0.0001, 0.4)], 16))
    m.add('soil', lathe([(0.0001, 0.38), (0.24, 0.38)], 14))
    rnd = np.random.RandomState(7)
    for k in range(18):
        a = rnd.uniform(0, 360); tilt = rnd.uniform(15, 55); L = rnd.uniform(0.5, 0.95)
        m.add('leaf', lathe([(0.0001, 0), (0.04, 0.1), (0.075, 0.3 * L), (0.05, 0.7 * L), (0.0001, L)], 4), (0, 0.4, 0), (tilt, a, 0))
    return m


MODELS = {
    'console': build_console, 'rack': build_rack, 'speaker': build_speaker, 'nearfield': build_nearfield, 'couch': build_couch,
    'coffeetable': build_table, 'chair': build_chair, 'lamp': build_lamp, 'slatpanel': build_slat_panel, 'door': build_door,
    'windowframe': build_window_frame, 'sconce': build_sconce, 'plant': build_plant,
}

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    stats = {}
    for name, fn in MODELS.items():
        m = fn()
        sz = write_glb([m], os.path.join(OUT, name + '.glb'))
        lo, hi = m.bounds()
        stats[name] = {'file': name + '.glb', 'tris': m.tris(), 'bytes': sz, 'materials': sorted(m.parts.keys()), 'bounds': [lo, hi]}
        print('%-12s %7d tris %8d bytes' % (name, m.tris(), sz))
    json.dump(stats, open(os.path.join(OUT, 'stats.json'), 'w'), indent=1)
    group = {'console': 'control', 'rack': 'control', 'speaker': 'control', 'nearfield': 'control', 'chair': 'control', 'lamp': 'control', 'windowframe': 'control',
             'slatpanel': 'control', 'plant': 'control', 'couch': 'entrance', 'coffeetable': 'entrance', 'door': 'entrance', 'sconce': 'entrance'}
    man = {'name': 'wolves-den-studio', 'version': 2, 'note': 'Reusable asset manifest. Geometry is original (generated by ville/tools/wolves_glb.py); no third-party meshes or scans. Materials are bound by name in the add-on from CC0 ambientCG textures (see ../../tex/wolves/LICENSES.md).',
           'license': {'models': 'Original work for Center Stage HQ (no external source)', 'textures': 'CC0 1.0, ambientCG (creator: ambientCG / Lennart Demes, https://ambientcg.com/), ledger: tex/wolves/LICENSES.md'},
           'budget': {'tris_total_max': 130000, 'draw_calls_target': 'under 250 in the control room', 'texture_bytes_max': 2000000, 'target_fps': 30, 'measured_fps': None, 'note': 'measured_fps stays null until measured on a real phone'},
           'lazy': {'entrance': 'loaded when the player is within 26 m of the door', 'control': 'loaded on first entry to the studio'},
           'models': {k: {'file': v['file'], 'group': group[k], 'tris': v['tris'], 'bytes': v['bytes'], 'materials': v['materials'], 'bounds': v['bounds']} for k, v in stats.items()},
           'textures': ['slat', 'floor', 'leather', 'fabric', 'rug', 'brick', 'metal'],
           'totals': {'tris': sum(v['tris'] for v in stats.values()), 'bytes': sum(v['bytes'] for v in stats.values())}}
    json.dump(man, open(os.path.join(OUT, 'manifest.json'), 'w'), indent=1)
