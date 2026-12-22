# baby65b (ep 65 v2, PLAN.md 2.7): a skinned, about-3-month-old baby for close-ups. Own geometry only.
#   blender -b --python-exit-code 1 --python baby65b.py -- <out dir>
# MODELLED STANDING (stand frame: x = the baby's left, y = feet to crown, z = the face side) and written LYING:
#   lie(x, y, z) = (-(y - 0.28), z + BACK, -x)  -> head toward -x, face up (+y), the baby's LEFT hand toward -z, underside y = 0.
import bpy, bmesh, json, math, os, sys
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

OUT = sys.argv[sys.argv.index('--') + 1]
bpy.ops.wm.read_factory_settings(use_empty=True)
TAU = math.tau
BACK, MID = 0.074, 0.28
def lie(p): return Vector((-(p[1] - MID), p[2] + BACK, -p[0]))          # stand -> character frame (y up)
def B(p): q = lie(p); return Vector((q.x, -q.z, q.y))                     # stand -> Blender
def V(*a): return Vector(a)
def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def sm(x): k = clamp(x); return k * k * (3 - 2 * k)
def g1(x, s): return math.exp(-(x / s) ** 2)

# ---------------------------------------------------------------- materials
def lin(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
def hexs(h): h = h.lstrip('#'); return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])
MATS = {}
def mat(name, hexcol='#ffffff', rough=0.7, emit=0.0, spec=0.3):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*lin(hexcol), 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = 0
    if 'Specular IOR Level' in b.inputs: b.inputs['Specular IOR Level'].default_value = spec
    if emit: b.inputs['Emission Color'].default_value = (*lin(hexcol), 1); b.inputs['Emission Strength'].default_value = emit
    MATS[name] = m; return m
def vmat(name, rough=0.6, spec=0.25):
    if name in MATS: return MATS[name]
    m = mat(name, '#ffffff', rough, spec=spec); nt = m.node_tree
    vc = nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'
    nt.links.new(vc.outputs['Color'], nt.nodes['Principled BSDF'].inputs['Base Color']); return m
def img(name, arr, nonc=False):
    h, w = arr.shape[:2]; im = bpy.data.images.new(name, w, h, alpha=False)
    im.colorspace_settings.name = 'Non-Color' if nonc else 'sRGB'
    buf = np.ones((h, w, 4), np.float32); buf[..., :3] = np.clip(arr[..., :3], 0, 1)
    im.pixels.foreach_set(buf.ravel()); im.pack(); return im
def tmat(name, col, height, rough=0.9, nstr=1.0):
    m = mat(name, '#ffffff', rough, spec=0.15); nt = m.node_tree; b = nt.nodes['Principled BSDF']
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = img(name + '_c', col); nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    gy, gx = np.gradient(height); n = np.stack([-gx, -gy, np.ones_like(height)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
    tn = nt.nodes.new('ShaderNodeTexImage'); tn.image = img(name + '_n', n * 0.5 + 0.5, True)
    nm = nt.nodes.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = nstr
    nt.links.new(tn.outputs['Color'], nm.inputs['Color']); nt.links.new(nm.outputs['Normal'], b.inputs['Normal']); return m

# ---------------------------------------------------------------- armature (stand frame)
arm = bpy.data.armatures.new('rig'); rig = bpy.data.objects.new('rig', arm); bpy.context.collection.objects.link(rig)
bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode='EDIT')
JOINTS = {}
def bone(name, h, t, parent=None):
    e = arm.edit_bones.new(name); e.head = B(h); e.tail = B(t)
    if parent: e.parent = arm.edit_bones[parent]
    JOINTS[name] = (V(*h), V(*t))
bone('Root', (0, 0.225, 0), (0, 0.29, 0))
bone('Chest', (0, 0.29, 0), (0, 0.405, -0.004), 'Root')
bone('Neck', (0, 0.405, -0.004), (0, 0.432, -0.004), 'Chest')
bone('Head', (0, 0.432, -0.004), (0, 0.56, -0.004), 'Neck')
bone('Kick', (0, 0.225, 0), (0, 0.04, 0.01), 'Root')
SIDES = {'Left': 1, 'Right': -1}
ANG = math.radians(52)
HANDS = {}
for side, m in SIDES.items():
    d = V(m * math.sin(ANG), -math.cos(ANG), 0)                      # arm direction in the bind pose
    sh = V(m * 0.060, 0.374, 0.004); el = sh + d * 0.070; wr = el + d * 0.062
    u = V(m * math.cos(ANG), math.sin(ANG), 0)                       # across the palm toward the thumb side (up and out)
    n = V(0, 0, 1)                                                    # palm normal (palm to the face side)
    bone(side + 'Arm', sh, el, 'Chest'); bone(side + 'ForeArm', el, wr, side + 'Arm'); bone(side + 'Hand', wr, wr + d * 0.022, side + 'ForeArm')
    fingers = {}
    for name, off, L, spread in (('Index', 0.0118, 0.0215, 0.10), ('Middle', 0.0039, 0.0235, 0.02), ('Ring', -0.0040, 0.0220, -0.06), ('Pinky', -0.0116, 0.0180, -0.17)):
        base = wr + d * 0.022 + u * off
        fd = (d + u * spread).normalized()
        mid = base + fd * L * 0.55; tip = mid + (fd * 0.94 + n * 0.30).normalized() * L * 0.45
        bone(f'{side}{name}1', base, mid, side + 'Hand'); bone(f'{side}{name}2', mid, tip, f'{side}{name}1')
        fingers[name] = (base, mid, tip)
    base = wr + d * 0.006 + u * 0.0150 + n * 0.002
    td = (d * 0.62 + u * 0.70 + n * 0.25).normalized(); mid = base + td * 0.0110; tip = mid + (d * 0.85 + u * 0.35 + n * 0.35).normalized() * 0.0095
    bone(side + 'Thumb1', base, mid, side + 'Hand'); bone(side + 'Thumb2', mid, tip, side + 'Thumb1')
    fingers['Thumb'] = (base, mid, tip)
    HANDS[side] = dict(sh=sh, el=el, wr=wr, d=d, u=u, n=n, fingers=fingers)
bpy.ops.object.mode_set(mode='OBJECT')

# ---------------------------------------------------------------- mesh helpers (vertices given in the stand frame)
def mesh(name, verts, faces, material, weights, uvs=None, colors=None, keys=None, out_from=None):
    """weights: bone name, or fn(p_stand) -> {bone: w}. keys: {name: fn(index, p_stand) -> new p_stand}"""
    if out_from is not None:     # wind faces away from out_from
        s = 0.0
        for f in faces:
            a, b, c = verts[f[0]], verts[f[1]], verts[f[2]]
            s += (b - a).cross(c - a).dot((a + b + c) / 3 - out_from)
        if s < 0: faces = [f[::-1] for f in faces]; uvs = [u[::-1] for u in uvs] if uvs else None
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(B(v)) for v in verts], [], faces); me.update()
    if uvs:
        lay = me.uv_layers.new(name='UVMap'); k = 0
        for fu in uvs:
            for uv in fu: lay.data[k].uv = uv; k += 1
    if colors is not None:
        ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
        for i, c in enumerate(colors): ca.data[i].color = (float(c[0]), float(c[1]), float(c[2]), 1.0)
    for p in me.polygons: p.use_smooth = True
    me.materials.append(material)
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    groups = {}
    for i, v in enumerate(verts):
        w = {weights: 1.0} if isinstance(weights, str) else weights(v)
        tot = sum(w.values())
        for bn, x in w.items():
            if x / tot > 0.005:
                if bn not in groups: groups[bn] = o.vertex_groups.new(name=bn)
                groups[bn].add([i], x / tot, 'REPLACE')
    if keys:
        o.shape_key_add(name='Basis', from_mix=False)
        for kn, fn in keys.items():
            k = o.shape_key_add(name=kn, from_mix=False)
            for i, v in enumerate(verts): k.data[i].co = B(fn(i, v))
            k.value = 0.0
    o.parent = rig; md = o.modifiers.new('rig', 'ARMATURE'); md.object = rig
    return o

def grid(nu, nv, fn, closed_u=False, cap0=False, cap1=False):
    """fn(u, v) -> Vector; returns verts, faces, uvs"""
    nuu = nu if closed_u else nu + 1
    verts = [fn(i / nu, j / nv) for j in range(nv + 1) for i in range(nuu)]
    faces, uvs = [], []
    for j in range(nv):
        for i in range(nu):
            i2 = (i + 1) % nuu if closed_u else i + 1
            faces.append([j * nuu + i, j * nuu + i2, (j + 1) * nuu + i2, (j + 1) * nuu + i])
            uvs.append([(i / nu, j / nv), ((i + 1) / nu, j / nv), ((i + 1) / nu, (j + 1) / nv), (i / nu, (j + 1) / nv)])
    for cap, row, v in ((cap0, 0, 0.0), (cap1, nv, 1.0)):
        if cap:
            ci = len(verts); verts.append(sum((verts[row * nuu + i] for i in range(nuu)), Vector()) / nuu)
            for i in range(nu):
                i2 = (i + 1) % nuu if closed_u else i + 1
                faces.append([ci, row * nuu + i2, row * nuu + i] if row == 0 else [ci, row * nuu + i, row * nuu + i2]); uvs.append([(0.5, v)] * 3)
    return verts, faces, uvs

def sweep(pts, rads, seg=14, flat=1.0, sub=4):
    """a rounded tube through pts with radius rads and round ends; returns verts, faces, centres per ring"""
    pts = [V(*p) for p in pts]
    P, R = [], []
    d0 = (pts[1] - pts[0]).normalized(); d1 = (pts[-1] - pts[-2]).normalized()
    for k in (0.92, 0.70, 0.38): P.append(pts[0] - d0 * rads[0] * k); R.append(rads[0] * math.sqrt(1 - k * k))
    for i in range(len(pts) - 1):
        for t in range(sub):
            x = t / sub; P.append(pts[i].lerp(pts[i + 1], x)); R.append(rads[i] + (rads[i + 1] - rads[i]) * x)
    P.append(pts[-1]); R.append(rads[-1])
    for k in (0.38, 0.70, 0.92): P.append(pts[-1] + d1 * rads[-1] * k); R.append(rads[-1] * math.sqrt(1 - k * k))
    verts = []; prev = V(0, 0, 1)
    for i, p in enumerate(P):
        T = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized()
        N = prev - T * prev.dot(T)
        if N.length < 1e-6: N = V(1, 0, 0) - T * T.x
        N.normalize(); prev = N; Bn = T.cross(N)
        for s in range(seg):
            a = TAU * s / seg
            verts.append(p + Bn * (R[i] * math.cos(a)) + N * (R[i] * flat * math.sin(a)))
    faces = []
    for i in range(len(P) - 1):
        for s in range(seg):
            s2 = (s + 1) % seg
            faces.append([i * seg + s, i * seg + s2, (i + 1) * seg + s2, (i + 1) * seg + s])
    for end, row, sg in ((0, 0, -1), (1, len(P) - 1, 1)):
        ci = len(verts); verts.append(P[row] + (d0 if end == 0 else d1) * sg * R[row] * 0.25)
        for s in range(seg):
            s2 = (s + 1) % seg
            faces.append([ci, row * seg + s2, row * seg + s] if end == 0 else [ci, row * seg + s, row * seg + s2])
    return verts, faces

# ---------------------------------------------------------------- colours
SKIN = hexs('#d09a76'); ROSY = hexs('#e2756c'); WARM = hexs('#c4825f'); HAIRC = hexs('#4a2c1c')
def mixc(a, b, t): return a * (1 - t) + b * t
def toLin(c): return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)

# ---------------------------------------------------------------- the head (one sculpted surface)
HC = V(0, 0.492, 0.000); RX, RY, RZ = 0.0715, 0.0665, 0.0655
def nrm(*a): return V(*a).normalized()
CHEEK = [nrm(s * 0.56, -0.46, 0.69) for s in (1, -1)]
NOSE_D = nrm(0, -0.255, 0.967)
def headpt(d):
    d = d.normalized()
    w = 1.0 + 0.035 * g1(d.y + 0.30, 0.34) - 0.075 * sm((-d.y - 0.62) / 0.38)     # fuller lower face, soft narrow chin
    p = V(d.x * RX * w, d.y * RY, d.z * RZ * (1.0 - 0.05 * sm((d.y - 0.5) / 0.5) * max(0, d.z)))
    b = sum(0.0088 * math.exp(-(d - c).length_squared / 0.075) for c in CHEEK)      # chubby cheeks
    b += 0.0022 * math.exp(-(d - nrm(0, 0.48, 0.88)).length_squared / 0.16)         # round forehead
    b += 0.0030 * math.exp(-(d - nrm(0, -0.76, 0.65)).length_squared / 0.035)       # little chin
    b += 0.0062 * math.exp(-(((d.x - NOSE_D.x) / 0.105) ** 2 + ((d.y - NOSE_D.y) / 0.085) ** 2)) * sm((d.z - 0.7) / 0.2)     # button nose
    b += 0.0016 * math.exp(-((d.x / 0.07) ** 2 + ((d.y + 0.14) / 0.13) ** 2)) * sm((d.z - 0.7) / 0.2)     # soft bridge
    b += 0.0009 * math.exp(-((d.x / 0.17) ** 2 + ((d.y + 0.47) / 0.07) ** 2)) * sm((d.z - 0.6) / 0.3)     # lip mound
    for s in (-1, 1):                                                                # a shallow socket so the eyes sit in the face
        b -= 0.0016 * math.exp(-(((d.x - s * 0.385) / 0.19) ** 2 + ((d.y + 0.09) / 0.18) ** 2)) * sm((d.z - 0.55) / 0.3)
        b -= 0.0010 * math.exp(-(((d.x - s * 0.16) / 0.06) ** 2 + ((d.y + 0.47) / 0.05) ** 2)) * sm((d.z - 0.6) / 0.3)   # mouth corner dimples
    return HC + p + d * b

def skin_colour(d, p):
    c = SKIN.copy()
    front = sm((d.z - 0.05) / 0.45)
    c = mixc(c, np.minimum(1, SKIN * 1.07), 0.6 * sm((d.y + 0.1) / 0.7) * front)
    for s in (-1, 1):
        c = mixc(c, ROSY, 0.56 * math.exp(-(((d.x - s * 0.55) / 0.22) ** 2 + ((d.y + 0.40) / 0.15) ** 2)) * front)   # rosy cheeks
        c = mixc(c, WARM, 0.20 * math.exp(-(((d.x - s * 0.39) / 0.24) ** 2 + ((d.y + 0.10) / 0.22) ** 2)) * front)
    c = mixc(c, ROSY, 0.26 * math.exp(-((d.x / 0.13) ** 2 + ((d.y + 0.25) / 0.09) ** 2)) * front)                     # nose tip
    c = mixc(c, ROSY, 0.20 * math.exp(-((d.x / 0.22) ** 2 + ((d.y + 0.50) / 0.10) ** 2)) * front)
    c = mixc(c, ROSY, 0.14 * math.exp(-((d.x / 0.20) ** 2 + ((d.y + 0.80) / 0.12) ** 2)) * front)                     # chin
    hair = sm((d.y - 0.62 - 0.22 * max(0.0, d.z) + 0.035 * math.sin(d.x * 23) * math.sin(d.z * 19)) / 0.30)          # soft baby hair
    hair = max(hair, sm((-d.z - 0.05) / 0.5) * sm((d.y + 0.30) / 0.5))
    fine = 0.82 + 0.18 * math.sin(p.x * 2100 + 3 * math.sin(p.z * 900)) * math.sin(p.y * 1700 + p.x * 600)
    c = mixc(c, HAIRC, clamp(hair * 0.82 * fine))
    return c * (1 - 0.08 * sm((-d.y - 0.6) / 0.35))

NLON, NLAT = 144, 108
hv, hd_ = [], []
for j in range(NLAT + 1):
    la = -math.pi / 2 + math.pi * j / NLAT
    for i in range(NLON):
        lo = -math.pi + TAU * i / NLON
        d = V(math.cos(la) * math.sin(lo), math.sin(la), math.cos(la) * math.cos(lo)); hd_.append(d); hv.append(headpt(d))
hf = []
for j in range(NLAT):
    for i in range(NLON):
        i2 = (i + 1) % NLON
        hf.append([j * NLON + i, j * NLON + i2, (j + 1) * NLON + i2, (j + 1) * NLON + i])
HB = BVHTree.FromPolygons(hv, hf)
def front_z(x, y, lift=0.0):
    h = HB.ray_cast(V(x, y, 0.4), V(0, 0, -1))
    return (h[0].z if h[0] is not None else HC.z) + lift
def smile_cheek(k):
    def fn(i, p):
        d = hd_[i]; w = sum(math.exp(-(d - c).length_squared / 0.055) for c in CHEEK)
        return p + V(0, 0.0024 * k * w, 0.0016 * k * w)
    return fn
def jaw(k):
    def fn(i, p):
        d = hd_[i]; w = sm((-d.y - 0.58) / 0.25) * sm((d.z - 0.25) / 0.4)
        return p + V(0, -0.0050 * k * w, 0)
    return fn
mesh('HeadSkin', hv, hf, vmat('skinV', 0.62, 0.22), 'Head', colors=[toLin(skin_colour(d, p)) for d, p in zip(hd_, hv)],
     keys={'smile': smile_cheek(0.6), 'openSmile': smile_cheek(1.0), 'yawn': jaw(1.0), 'happyArc': smile_cheek(0.7)}, out_from=HC)

# ears
for s, nm in ((1, 'Left'), (-1, 'Right')):
    c = HC + V(s * (RX * 0.985), -0.006, -0.008)
    def ear(u, v, c=c, s=s):
        lo = TAU * u; la = -math.pi / 2 + math.pi * v
        dx, dy, dz = math.cos(la) * math.sin(lo), math.sin(la), math.cos(la) * math.cos(lo)
        r2 = dy * dy + dz * dz
        dish = 0.0035 * max(0, dx * s) * math.exp(-r2 * 3.2)
        return c + V(dx * 0.0062 - s * dish, dy * 0.0165, dz * 0.0118)
    vs, fs, _ = grid(28, 18, ear, closed_u=True)
    cols = [toLin(mixc(SKIN, ROSY, 0.15 + 0.45 * g1((v - c).y, 0.010) * sm(((v - c).x * s) / 0.003 + 0.4))) for v in vs]
    mesh(nm + 'Ear', vs, fs, vmat('skinV', 0.62, 0.22), 'Head', colors=cols, out_from=c)
# neck
vs, fs, uv = grid(32, 8, lambda u, v: V(0.0300 * math.sin(TAU * u), 0.400 + 0.052 * v, -0.004 + 0.0270 * math.cos(TAU * u)), closed_u=True, cap0=True, cap1=True)
mesh('NeckSkin', vs, fs, vmat('skinV', 0.62, 0.22), lambda p: {'Neck': 1 - sm((p.y - 0.43) / 0.02), 'Head': sm((p.y - 0.43) / 0.02)}, colors=[toLin(SKIN * 0.93)] * len(vs), out_from=V(0, 0.425, -0.004))

# ---------------------------------------------------------------- face decals
def decal(name, material, shape, lift, keys=None, rings=8, seg=56, colors=None, dome=0.0):
    """shape(u, v) on the unit disc -> (x, y) on the face"""
    pts = [(0.0, 0.0)] + [(k / rings * math.cos(TAU * i / seg), k / rings * math.sin(TAU * i / seg)) for k in range(1, rings + 1) for i in range(seg)]
    def place(f):
        out = []
        for u, v in pts:
            x, y = f(u, v)
            out.append(V(x, y, front_z(x, y, lift + dome * max(0.0, 1 - u * u - v * v))))
        return out
    faces = [(0, 1 + i, 1 + (i + 1) % seg) for i in range(seg)]
    for k in range(1, rings):
        a, b = 1 + (k - 1) * seg, 1 + k * seg
        faces += [(a + i, b + i, b + (i + 1) % seg, a + (i + 1) % seg) for i in range(seg)]
    verts = place(shape)
    kd = {}
    for kn, f in (keys or {}).items():
        P = place(f); kd[kn] = (lambda P: lambda i, p: P[i])(P)
    cols = [colors(u, v) for u, v in pts] if colors else None
    return mesh(name, verts, [list(f) for f in faces], material, 'Head', colors=cols, keys=kd or None, out_from=HC)

EX, EY = 0.0272, HC.y - 0.0068          # eye centres
ERX, ERY = 0.0143, 0.0154
white_m = mat('eyeWhite', '#f8f4ee', 0.22)
pupil_m = mat('pupil', '#140b07', 0.10)
glint_m = mat('glint', '#ffffff', 0.08, emit=0.75)
lash_m = mat('lash', '#33200f', 0.55)
def iris_col(u, v):
    r = math.hypot(u, v)
    top, low = hexs('#24120a'), hexs('#8a5226')
    c = mixc(top, low, sm((-v + 0.05) / 0.9) * sm((r - 0.35) / 0.35))
    c = mixc(c, hexs('#1c0e08'), sm((r - 0.80) / 0.18))
    return toLin(c)
for side, m, sfx in (('Left', 1, 'L'), ('Right', -1, 'R')):
    ex = m * EX
    closed_y = lambda U: EY + ERY * (-0.34 + 0.26 * U * U)          # asleep: a soft downward bow
    happy_y = lambda U: EY + ERY * (0.14 - 0.46 * U * U)            # smiling eyes: an upward arc
    half_y = lambda U: EY + ERY * (0.10 - 0.16 * U * U)             # sleepy upper lid
    def layers():
        # name, material, offset x, y, size x, y, lift, colours
        yield 'white', white_m, 0.0, 0.0, 1.0, 1.0, 0.0008, None          # dome 0.6 mm: every layer lies above the one below
        yield 'iris', vmat('irisV', 0.14, 0.5), -m * 0.04, -0.03, 0.845, 0.865, 0.0017, iris_col
        yield 'pupil', pupil_m, -m * 0.04, -0.02, 0.50, 0.52, 0.0025, None
        yield 'glint', glint_m, -0.30, 0.34, 0.235, 0.215, 0.0034, None
        yield 'glint2', glint_m, 0.28, -0.36, 0.105, 0.100, 0.0034, None
    for part, mm, ox, oy, sx, sy, lift, cf in layers():
        gl = part.startswith('glint')
        def pos(u, v, ex=ex, ox=ox, oy=oy, sx=sx, sy=sy):
            return (ex + (ox + u * sx) * ERX, EY + (oy + v * sy) * ERY)
        def collapse(line, thick, pos=pos, ex=ex, sy=sy):
            def f(u, v):
                x, y = pos(u, v); U = clamp((x - ex) / ERX, -1, 1)
                return (x, line(U) + v * sy * ERY * thick)
            return f
        if gl:      # a highlight goes behind the lid: it shrinks to nothing on the closed line
            blink = collapse(closed_y, 0.0); happy = collapse(happy_y, 0.0)
            def half(u, v, pos=pos, ex=ex, ox=ox, oy=oy, sy=sy):
                x, y = pos(u, v); U = clamp((x - ex) / ERX, -1, 1)
                top = EY + (oy + sy) * ERY; lim = half_y(U) - ERY * 0.05
                return (x, y - max(0.0, top - lim))
        else:
            blink = collapse(closed_y, 0.015); happy = collapse(happy_y, 0.015)
            def half(u, v, pos=pos, ex=ex):
                x, y = pos(u, v); U = clamp((x - ex) / ERX, -1, 1)
                return (x, min(y, half_y(U)))
        keys = {f'eyeBlink{sfx}': blink, 'happyArc': happy, 'sleepyHalf': half}
        if part != 'white':
            dx, dy = 0.14 * ERX, 0.12 * ERY
            for kn, (ax, ay) in (('eyeLookLeft', (dx, 0)), ('eyeLookRight', (-dx, 0)), ('eyeLookUp', (0, dy)), ('eyeLookDown', (0, -dy))):
                keys[kn] = (lambda ax, ay, pos: lambda u, v: (pos(u, v)[0] + ax, pos(u, v)[1] + ay))(ax, ay, pos)
        decal(f'{side}Eye_{part}', mm, pos, lift, keys=keys, colors=cf, dome=0.0006 if not gl else 0.0003)
    # the lid line: a soft short line on the upper edge (no long lashes); it becomes the closed-eye line
    def lid(fy_, thick, spread=1.04, ex=ex):
        def f(u, v):
            U = u * spread
            return (ex + U * ERX, fy_(clamp(U, -1, 1)) + v * thick * (1 - 0.55 * u * u))
        return f
    open_y = lambda U: EY + ERY * 1.02 * math.sqrt(max(0.0, 1 - (U * 0.93) ** 2))
    decal(f'{side}Lid', lash_m, lid(open_y, 0.00120), 0.0039,
          keys={f'eyeBlink{sfx}': lid(closed_y, 0.00175, 1.02), 'happyArc': lid(happy_y, 0.00190, 1.02), 'sleepyHalf': lid(half_y, 0.00150, 1.02)}, rings=4)
    # brows
    def brow(lift=0.0, inner=0.0, ex=ex, m=m):
        def f(u, v):
            tin = max(0.0, -u * m)
            x = ex + u * ERX * 0.82
            y = EY + ERY * 1.56 + 0.0034 * (1 - u * u) + v * 0.00095 * (1 - 0.55 * u * u) + lift + inner * tin
            return (x, y)
        return f
    decal(f'{side}Brow', mat('brow', '#8a5a40', 0.8), brow(), 0.0008, keys={'browUp': brow(0.0038, 0.0012), 'pout': brow(0.0006, 0.0028), 'yawn': brow(0.0022, 0.0006)}, rings=3)

# mouth: lips, the dark inside, a tongue.  (half width, open top, open bottom, corner rise), metres
MY = HC.y - 0.0322
SHAPES = {'rest': (0.0100, 0.0000, 0.0000, 0.0019), 'smile': (0.0142, 0.0000, 0.0012, 0.0058), 'openSmile': (0.0140, 0.0008, 0.0095, 0.0054),
          'coo': (0.0050, 0.0033, 0.0046, 0.0002), 'yawn': (0.0092, 0.0068, 0.0122, 0.0000), 'pout': (0.0082, 0.0000, 0.0000, -0.0026), 'suck': (0.0052, 0.0004, 0.0006, 0.0003)}
LIPT = {'rest': (0.00165, 0.00205), 'smile': (0.00135, 0.00170), 'openSmile': (0.00140, 0.00190), 'coo': (0.00180, 0.00210), 'yawn': (0.00165, 0.00200), 'pout': (0.00185, 0.00310), 'suck': (0.00230, 0.00260)}
def mouth_fn(name, kind):
    w, ot, ob, cr = SHAPES[name]; lt, lb = LIPT[name]
    def f(u, v):
        edge = max(0.0, 1 - u * u)
        base = MY + cr * u * u - (0.0010 if name == 'openSmile' else 0.0)
        if kind == 'lips':
            bow = 0.00055 * (math.exp(-((abs(u) - 0.30) / 0.22) ** 2) - 0.6 * math.exp(-(u / 0.14) ** 2)) if v > 0 else 0.0
            half = ((ot * edge ** 0.5 + lt * edge ** 0.45 + bow) if v >= 0 else (ob * edge ** 0.5 + lb * edge ** 0.6)) + 0.00018
            return (u * w, base + v * half)
        half = (ot if v >= 0 else ob) * edge ** 0.5 + 0.00022 * edge
        return (u * w * 0.90, base + v * half)
    return f
def tongue_fn(name):
    w, ot, ob, cr = SHAPES[name]
    def f(u, v):
        h = max(ob * 0.40, 0.00006)
        return (u * w * 0.55, MY - (0.0010 if name == 'openSmile' else 0) - ob * 0.56 + v * h)
    return f
MK = [n for n in SHAPES if n != 'rest']
decal('mouth_lips', mat('lips', '#bd5f60', 0.42), mouth_fn('rest', 'lips'), 0.0009, keys={n: mouth_fn(n, 'lips') for n in MK}, rings=8, dome=0.0009)
decal('mouth_inside', mat('mouthInside', '#6a232c', 0.9), mouth_fn('rest', 'inside'), 0.0022, keys={n: mouth_fn(n, 'inside') for n in MK}, rings=7)
decal('mouth_tongue', mat('tongue', '#e9838a', 0.55), tongue_fn('rest'), 0.0027, keys={n: tongue_fn(n) for n in MK}, rings=4)

# ---------------------------------------------------------------- hair: a soft curl tuft on top of the forehead and a few fine curls
hair_m = mat('babyHair', '#43271a', 0.6); hair_l = mat('babyHairL', '#5a3624', 0.6)
def surfd(d, lift): p = headpt(d); return p + d.normalized() * lift
def curl_tube(name, az, el, length, turns, r, m_, lift=0.0035, sweep_dir=1.0):
    pts, rad = [], []
    for i in range(26):
        k = i / 25
        a = k * turns * TAU
        R_ = length * (1 - 0.62 * k)
        az_ = az + sweep_dir * (0.55 * length * 9 * k + R_ * 9 * math.sin(a) * k)
        el_ = el - 6 * length * k * 0.45 + R_ * 8 * (1 - math.cos(a)) * k
        d = V(math.cos(el_) * math.sin(az_), math.sin(el_), math.cos(el_) * math.cos(az_))
        pts.append(surfd(d, 0.0008 + lift * math.sin(math.pi * min(1, k * 0.9 + 0.05)))); rad.append(r * (1 - 0.80 * k) + 0.0002)
    vs, fs = sweep(pts[::2], rad[::2], seg=6, sub=2)
    mesh(name, vs, fs, m_, 'Head')
curl_tube('TuftA', -0.10, 1.12, 0.050, 1.25, 0.0031, hair_m, 0.0085, 1.0)
curl_tube('TuftB', 0.14, 1.18, 0.040, 1.10, 0.0024, hair_l, 0.0060, -1.0)
curl_tube('TuftC', -0.38, 1.20, 0.036, 1.00, 0.0022, hair_m, 0.0045, -1.0)
rs = np.random.default_rng(65)
for k in range(46):
    az = float(rs.uniform(-3.1, 3.1)); el = float(rs.uniform(0.95, 1.45)) if abs(az) < 1.4 else float(rs.uniform(0.45, 1.35))
    curl_tube(f'Wisp{k}', az, el, float(rs.uniform(0.020, 0.032)), float(rs.uniform(0.8, 1.4)), 0.0011, hair_m if k % 3 else hair_l, 0.0022, 1.0 if rs.random() > 0.5 else -1.0)

# ---------------------------------------------------------------- textures: cream knit, white-gold weave, rose border
def knit_tex(name, base, nx=40, ny=44, n=512):
    yy, xx = np.mgrid[0:n, 0:n].astype(np.float32) / n
    lx = (xx * nx % 1) * 2 - 1; ly = (yy * ny % 1) * 2 - 1
    h = np.exp(-((ly - (1.1 * np.abs(lx) - 0.6)) / 0.5) ** 2)
    col = hexs(base)[None, None, :] * (0.90 + 0.12 * h)[..., None]
    return tmat(name, col, h * 2.2, 0.95, 0.8)
def weave_tex(name, n=1024):
    yy, xx = np.mgrid[0:n, 0:n].astype(np.float32) / n
    nx, ny = 72, 84
    over = ((np.floor(xx * nx) + np.floor(yy * ny)) % 2)
    hw = over * np.sin(math.pi * (yy * ny % 1)) + (1 - over) * np.sin(math.pi * (xx * nx % 1))
    cream, gold, rose = hexs('#f8f0dc'), hexs('#e6c678'), hexs('#c9878a')
    col = np.ones((n, n, 1)) * cream[None, None, :]
    for c0, w in ((0.20, 0.010), (0.245, 0.004), (0.52, 0.004), (0.555, 0.010), (0.60, 0.004)):        # soft gold stripes across
        col = np.where((np.abs(yy - c0) < w)[..., None], gold, col)
    band = yy > 0.875                                                                                   # rose border at the top edge
    col = np.where(band[..., None], rose, col)
    col = np.where((np.abs(yy - 0.862) < 0.007)[..., None], gold, col)
    dots = (np.abs(yy - 0.937) < 0.012) & (((xx * 48) % 1) < 0.45)
    col = np.where(dots[..., None], hexs('#fbf2e2'), col)
    col = col * (0.91 + 0.11 * hw)[..., None]
    return tmat(name, col, hw * 2.6, 0.95, 0.9)
gown_m = knit_tex('gownKnit', '#f4ead4')
blanket_m = weave_tex('blanketWeave')
rose_m = knit_tex('roseKnit', '#c9878a', 60, 8, 256)

# ---------------------------------------------------------------- gown body
def torso_w(p):
    a = sm((p.y - 0.265) / 0.06)
    return {'Root': 1 - a, 'Chest': a}
TY = [0.165, 0.20, 0.25, 0.30, 0.35, 0.385, 0.405, 0.424]
TRX_ = [0.052, 0.063, 0.068, 0.067, 0.066, 0.061, 0.046, 0.030]
TRF = [0.036, 0.046, 0.054, 0.052, 0.047, 0.040, 0.033, 0.026]
TRB = [0.040, 0.058, 0.066, 0.066, 0.062, 0.052, 0.040, 0.030]
def torso(u, v, extra=0.0):
    y = TY[0] + (TY[-1] - TY[0]) * v
    a = TAU * u
    rx = float(np.interp(y, TY, TRX_)) + extra
    rz = float(np.interp(y, TY, TRF if math.cos(a) > 0 else TRB)) + extra
    f = 1 + 0.012 * math.sin(a * 9 + y * 70) * sm((0.37 - y) / 0.05)
    return V(rx * math.sin(a) * f, y, rz * math.cos(a) * f)
def breathe_d(p, amp=1.0):
    w = g1(p.y - 0.315, 0.055) * sm(p.z / 0.03 + 0.2)
    return p + V(p.x * 0.050 * w * amp, 0, 0.0042 * w * amp)
vs, fs, uv = grid(72, 40, torso, closed_u=True, cap0=True, cap1=True)
mesh('Gown', vs, fs, gown_m, torso_w, uvs=uv, keys={'breathe': lambda i, p: breathe_d(p)}, out_from=V(0, 0.29, 0))
# a soft round collar with a rose edge
def collar_pt(u, t):
    a = TAU * u
    scal = 1 + 0.16 * (1 - math.cos(a * 2)) / 2 * 0.5 - 0.30 * math.exp(-(math.atan2(math.sin(a), math.cos(a)) / 0.22) ** 2)
    y = 0.424 - 0.030 * t * scal
    base = torso(u, (y - TY[0]) / (TY[-1] - TY[0]), 0.0040 + 0.0025 * math.sin(math.pi * t))
    return base
vs, fs, uv = grid(72, 8, lambda u, v: collar_pt(u, v), closed_u=True)
mesh('Collar', vs, fs, mat('collarCream', '#fbf5e6', 0.9), torso_w, uvs=uv, keys={'breathe': lambda i, p: breathe_d(p)}, out_from=V(0, 0.40, 0))
vs, fs = sweep([collar_pt(i / 72, 1.0) for i in range(73)], [0.0022] * 73, seg=8, sub=1)
mesh('CollarEdge', vs, fs, mat('roseTrim', '#c9878a', 0.8), torso_w, keys={'breathe': lambda i, p: breathe_d(p)})
for k, y in enumerate((0.383, 0.362)):
    p = torso(0, (y - TY[0]) / (TY[-1] - TY[0]), 0.0016)
    vs, fs, _ = grid(16, 8, lambda u, v: p + V(0.0050 * math.cos(math.pi * (v - 0.5)) * math.sin(TAU * u), 0.0050 * math.sin(math.pi * (v - 0.5)), 0.0025 * math.cos(math.pi * (v - 0.5)) * math.cos(TAU * u)), closed_u=True)
    mesh(f'Button{k}', vs, fs, mat('button', '#e6c678', 0.35), torso_w, keys={'breathe': lambda i, q: breathe_d(q)}, out_from=p)

# ---------------------------------------------------------------- sleeves and hands
skin_h = vmat('skinV', 0.62, 0.22)
for side, m in SIDES.items():
    H_ = HANDS[side]; sh, el, wr, d = H_['sh'], H_['el'], H_['wr'], H_['d']
    L = (wr - sh).length; se = (el - sh).length
    def arm_w(p, sh=sh, d=d, se=se, side=side):
        s = (p - sh).dot(d)
        a = sm((s + 0.006) / 0.030); b = sm((s - se + 0.014) / 0.028)
        return {'Chest': 1 - a, side + 'Arm': a * (1 - b), side + 'ForeArm': a * b}
    ax = d; e1 = V(0, 0, 1); e2 = ax.cross(e1).normalized()
    S_ = [-0.024, -0.006, 0.020, 0.045, se, se + 0.022, L - 0.014, L - 0.005]
    R_ = [0.020, 0.0265, 0.0240, 0.0205, 0.0190, 0.0175, 0.0140, 0.0128]
    def slv(u, v, sh=sh, ax=ax, e1=e1, e2=e2, S_=S_, R_=R_, se=se):
        s = S_[0] + (S_[-1] - S_[0]) * v; r = float(np.interp(s, S_, R_))
        r *= 1 + 0.10 * math.sin((s - se) * 520) * g1(s - se, 0.011)
        a = TAU * u
        return sh + ax * s + (e1 * math.cos(a) + e2 * math.sin(a)) * r
    vs, fs, uv = grid(32, 36, slv, closed_u=True, cap0=True)
    mesh(side + 'Sleeve', vs, fs, gown_m, arm_w, uvs=uv, out_from=(sh + wr) / 2)
    vs, fs = sweep([sh + ax * (L - 0.006) + (e1 * math.cos(TAU * i / 32) + e2 * math.sin(TAU * i / 32)) * 0.0130 for i in range(33)], [0.0036] * 33, seg=10, sub=1)
    mesh(side + 'Cuff', vs, fs, rose_m, side + 'ForeArm')
    # the hand: a chubby wrist and palm, five separate fingers with two bones each
    def hand_w(p, wr=wr, d=d, side=side):
        a = sm(((p - wr).dot(d) + 0.006) / 0.012)
        return {side + 'ForeArm': 1 - a, side + 'Hand': a}
    u_, n_ = H_['u'], H_['n']
    vs, fs = sweep([wr - d * 0.018, wr - d * 0.002], [0.0100, 0.0102], seg=20)
    mesh(side + 'Wrist', vs, fs, skin_h, hand_w, colors=[toLin(SKIN)] * len(vs), out_from=wr - d * 0.01)
    def palm(uu, vv, wr=wr, d=d, u_=u_, n_=n_):
        lo = TAU * uu; la = -math.pi / 2 + math.pi * vv
        a, b, c = math.cos(la) * math.sin(lo), math.sin(la), math.cos(la) * math.cos(lo)
        sq = lambda t, k=0.75: math.copysign(abs(t) ** k, t)
        return wr + d * (0.0125 + 0.0145 * sq(b)) + u_ * (0.0165 * sq(a) * (1 - 0.12 * max(0, -b))) + n_ * (0.0075 * c * (1.0 if c < 0 else 0.82))
    vs, fs, _ = grid(32, 20, palm, closed_u=True)
    cols = [toLin(mixc(SKIN, ROSY, 0.20 * sm((v - wr).dot(n_) / 0.006))) for v in vs]
    mesh(side + 'Palm', vs, fs, skin_h, hand_w, colors=cols, out_from=wr + d * 0.012)
    for name, (base, mid, tip) in H_['fingers'].items():
        r = 0.0050 if name == 'Thumb' else (0.0036 if name == 'Pinky' else 0.0041)
        start = base - (mid - base).normalized() * 0.004
        vs, fs = sweep([start, base, mid, tip], [r * 1.10, r * 1.04, r * 0.96, r * 0.80], seg=14)
        fd = (tip - base).normalized(); Ltot = (tip - base).length
        def fw(p, base=base, fd=fd, mid=mid, side=side, name=name):
            s = (p - base).dot(fd); sm_ = (mid - base).dot(fd)
            a = sm((s + 0.004) / 0.006); b = sm((s - sm_ + 0.0025) / 0.005)
            return {side + 'Hand': 1 - a, side + name + '1': a * (1 - b), side + name + '2': a * b}
        cols = [toLin(mixc(SKIN, ROSY, 0.42 * sm((v - base).dot(fd) / Ltot * 1.6 - 0.8))) for v in vs]
        mesh(f'{side}{name}', vs, fs, skin_h, fw, colors=cols)

# ---------------------------------------------------------------- the blanket: wrapped to the chest, two little feet, a rose border
BY = [-0.012, 0.004, 0.030, 0.085, 0.150, 0.215, 0.270, 0.320, 0.338]
BRX = [0.028, 0.052, 0.064, 0.068, 0.080, 0.086, 0.081, 0.077, 0.075]
BRF = [0.030, 0.050, 0.062, 0.050, 0.060, 0.068, 0.064, 0.058, 0.056]
BRB = [0.040, 0.058, 0.068, 0.070, 0.072, 0.074, 0.073, 0.070, 0.068]
def blanket(u, v, extra=0.0):
    a = TAU * u - math.pi
    top = 0.336 + 0.012 * math.sin(a * 1.0 + 0.6) - 0.008 * math.cos(a) + 0.003 * math.sin(a * 5)     # a never-level top edge
    y = BY[0] + (top - BY[0]) * v
    yy = min(y, BY[-1])
    ca, sa = math.cos(a), math.sin(a)
    rx = float(np.interp(yy, BY, BRX)) + extra
    rz = float(np.interp(yy, BY, BRF if ca > 0 else BRB)) + extra
    sq = lambda t: math.copysign(abs(t) ** 0.85, t)
    x, z = rx * sq(sa), rz * sq(ca)
    if ca > 0:
        z += 0.022 * ca ** 2 * (g1(x - 0.028, 0.022) + g1(x + 0.028, 0.022)) * g1(y - 0.028, 0.030)       # two little feet
        z -= 0.008 * g1(x, 0.012) * g1(y - 0.085, 0.080) * ca                                              # the dip between the legs
        z += 0.0042 * math.sin(y * 150 + x * 95) * ca * g1(y - 0.12, 0.07) + 0.0028 * math.sin(x * 190 - y * 60) * ca * g1(y - 0.21, 0.06)
    z = max(z, -BACK + 0.0015)                                                                            # flat where it lies
    return V(x, y, z)
def blanket_w(p):
    k = sm((0.235 - p.y) / 0.085); c = sm((p.y - 0.27) / 0.06)
    return {'Kick': k, 'Root': (1 - k) * (1 - c), 'Chest': (1 - k) * c}
vs, fs, uv = grid(96, 64, blanket, closed_u=True, cap0=True)
mesh('Blanket', vs, fs, blanket_m, blanket_w, uvs=uv, keys={'breathe': lambda i, p: breathe_d(p, 1.0)}, out_from=V(0, 0.16, 0))
vs, fs = sweep([blanket(i / 96, 1.0, 0.0022) for i in range(97)], [0.0072] * 97, seg=12, sub=1)
mesh('BlanketHem', vs, fs, rose_m, blanket_w, keys={'breathe': lambda i, p: breathe_d(p, 1.0)})
# the overlapping flap: the blanket's side edge crossing from her left hip to the right foot, with the same rose edge
pts = [blanket(0.5 + th / TAU, v, 0.0035) for th, v in ((0.95, 0.97), (0.70, 0.78), (0.35, 0.60), (-0.05, 0.45), (-0.45, 0.30), (-0.80, 0.18))]
fine = []
for i in range(len(pts) - 1):
    for k in range(10):
        t = k / 10; a, b = pts[i], pts[i + 1]; p = a.lerp(b, t)
        th = math.atan2(p.x, p.z); v = clamp((p.y - BY[0]) / (0.342 - BY[0]))
        fine.append(blanket(0.5 + th / TAU, v, 0.0038))
vs, fs = sweep(fine, [0.0048] * len(fine), seg=10, sub=1)
mesh('BlanketFlap', vs, fs, rose_m, blanket_w, keys={'breathe': lambda i, p: breathe_d(p, 1.0)})

# ---------------------------------------------------------------- export
tris = 0; morphs = set()
for o in bpy.data.objects:
    if o.type != 'MESH': continue
    o.data.calc_loop_triangles(); tris += len(o.data.loop_triangles)
    if o.data.shape_keys: morphs.update(k.name for k in o.data.shape_keys.key_blocks[1:])
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'baby65b.blend'))
glb = os.path.join(OUT, 'baby65b.glb')
bpy.ops.export_scene.gltf(filepath=glb, export_format='GLB', export_morph=True, export_morph_normal=False, export_skins=True,
                          export_animations=False, export_yup=True, export_image_format='JPEG', export_image_quality=90)
r = lambda p: [round(x, 4) for x in p]
info = {'name': 'baby65b', 'label': 'baby65b', 'kind': 'baby', 'triangles': tris, 'bones': len(arm.bones), 'morphs': sorted(morphs),
        'headCentre': r(lie(HC)), 'headRadii': [RY, RZ, RX], 'eyeL': r(lie(V(EX, EY, front_z(EX, EY)))), 'eyeR': r(lie(V(-EX, EY, front_z(-EX, EY)))),
        'mouth': r(lie(V(0, MY, front_z(0, MY)))), 'length_m': 0.572, 'head_diameter_m': round(2 * RX, 3),
        'builder': 'projects/ep65-o-holy-night/v2/chars/baby65b.py', 'licence': 'Own geometry made by this project; no third-party assets.'}
info['joints'] = {n: [r(lie(h)), r(lie(t))] for n, (h, t) in JOINTS.items()}
info['palmNormal'] = r(lie(V(0, MID, 1)) - lie(V(0, MID, 0)))
json.dump(info, open(os.path.join(OUT, 'baby65b.info.json'), 'w', encoding='utf-8'), indent=1)
print('BUILT', json.dumps({k: info[k] for k in ('name', 'triangles', 'bones')}), 'morphs', len(morphs), 'bytes', os.path.getsize(glb))
