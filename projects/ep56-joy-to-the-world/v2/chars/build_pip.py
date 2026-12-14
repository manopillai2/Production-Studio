# Episode 50 pets, version 4 (build_pets_v4.py): realistic-but-sweet Biscuit (beagle-like puppy) and Mitten (silver tabby kitten).
# From v3: NO all-over fur clumps (they read speckled). The coat is painted per vertex at ~3 mm (hair grain, tricolour/tabby markings), real eyes
# (dark iris almost filling the eye, catchlights, thin lids), subtle brows/blush, natural proportions (smaller head, longer muzzle, smaller paws),
# and only a SMALL amount of real fur: chest ruff, ears, tail, paw feathering, cheek tuft (kitten). Same 22 bones, same 28 morph names, same mesh names as v3.
#   blender --background --python-exit-code 1 build_pets_v4.py -- <biscuit|mitten> <outDir>
# Character frame: x = character's left, y up, z front, metres. Blender frame: front = -Y.
import bpy, bmesh, json, math, os, sys
from mathutils import Vector
from mathutils.bvhtree import BVHTree

WHO = sys.argv[sys.argv.index('--') + 1]
OUT = os.path.abspath(sys.argv[sys.argv.index('--') + 2]); os.makedirs(OUT, exist_ok=True)
PUP = WHO == 'biscuit'
H = 0.46
S = float(os.environ.get('PET_S', 1.0)) if 'PET_S' in os.environ else (1.10 if PUP else 1.03)   # overall size: both pets reach 0.50 m (Actor.H)
import random
rnd = random.Random(7 if PUP else 11)

def B(p): return Vector((p[0], -p[2], p[1])) * S
def C(v): return (v.x / S, v.z / S, -v.y / S)           # blender -> character
bpy.ops.wm.read_factory_settings(use_empty=True)

def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
def lin(h): return tuple(srgb(h))
MATS = {}
def mat(name, hexcol, rough=0.75, vcol=False, spec=0.35):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = srgb(hexcol) + [1]
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = 0.8 if 'gold' in name.lower() else 0.0
    try: b.inputs['Specular IOR Level'].default_value = spec
    except Exception: pass
    if vcol:
        b.inputs['Base Color'].default_value = [1, 1, 1, 1]
        n = m.node_tree.nodes.new('ShaderNodeVertexColor'); n.layer_name = 'Col'
        m.node_tree.links.new(n.outputs['Color'], b.inputs['Base Color'])
    MATS[name] = m; return m

def new_object(name, bm, material, smooth=True):
    me = bpy.data.meshes.new('m_' + name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = smooth
    me.materials.append(material)
    o = bpy.data.objects.new('m_' + name, me); bpy.context.collection.objects.link(o); return o

def ell(bm, c, r, seg=24, rings=14, tilt=0.0, tiltx=0.0):
    ret = bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=1.0)
    t = math.radians(tilt); u = math.radians(tiltx)
    for v in ret['verts']:
        x, y, z = v.co.x * r[0], v.co.z * r[1], -v.co.y * r[2]
        x, y = x * math.cos(t) - y * math.sin(t), x * math.sin(t) + y * math.cos(t)       # about the front axis
        y, z = y * math.cos(u) - z * math.sin(u), y * math.sin(u) + z * math.cos(u)       # about the side axis
        v.co = B((c[0] + x, c[1] + y, c[2] + z))
def cap(bm, a, b, ra, rb, n=None, seg=20):
    a, b = Vector(a), Vector(b)
    n = n or max(3, int((b - a).length / (min(ra, rb) * 0.4)) + 1)
    for i in range(n):
        k = i / (n - 1); r = ra + (rb - ra) * k; ell(bm, a.lerp(b, k), (r, r, r), seg=seg, rings=12)

def fuse(name, material, shapes, voxel, smooth_it=4, target=None):
    bm = bmesh.new()
    for s in shapes:
        if s[0] == 'e': ell(bm, *s[1:])
        else: cap(bm, *s[1:])
    o = new_object(name, bm, material)
    bpy.context.view_layer.objects.active = o
    m = o.modifiers.new('remesh', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = voxel; m.use_smooth_shade = True
    bpy.ops.object.modifier_apply(modifier=m.name)
    m = o.modifiers.new('smooth', 'SMOOTH'); m.factor = 0.5; m.iterations = smooth_it
    bpy.ops.object.modifier_apply(modifier=m.name)
    if target:
        o.data.calc_loop_triangles(); k = target / max(1, len(o.data.loop_triangles))
        if k < 1:
            d = o.modifiers.new('dec', 'DECIMATE'); d.ratio = k; bpy.ops.object.modifier_apply(modifier=d.name)
    for p in o.data.polygons: p.use_smooth = True
    return o

# ------------------------------------------------------------------ design (metres; character frame)
if PUP:
    BODY_Y = 0.165
    FRONT_Z, REAR_Z = 0.085, -0.095
    NECK_A, NECK_B = (0, 0.205, 0.09), (0, 0.300, 0.118)
    HEAD_C, HEAD_R = (0, 0.352, 0.122), (0.104, 0.097, 0.098)
    MUZ_C, MUZ_R = (0, 0.324, 0.212), (0.040, 0.033, 0.068)
    TAIL = [(0, 0.19, -0.13), (0, 0.205, -0.19), (0, 0.235, -0.24), (0, 0.285, -0.268)]
    LEGX, LEGR = 0.058, 0.0285
    EYE_DX, EYE_Y, EYE_RX, EYE_RY = 0.047, 0.366, 0.0165, 0.0180
    MOUTH_Y, MOUTH_W = 0.306, 0.022
    C_BASE, C_LIGHT, C_DARK = lin('#ecd4a8'), lin('#fdf9f0'), lin('#b98a55')  # ep 56: Pip is a cream puppy
    C_TAN = lin('#d9ae74')
    EYE = dict(outer='#1c0e07', iris='#5a3017', glow='#6c4022', pupil='#080403')
else:
    BODY_Y = 0.175
    FRONT_Z, REAR_Z = 0.09, -0.10
    NECK_A, NECK_B = (0, 0.215, 0.095), (0, 0.285, 0.112)
    HEAD_C, HEAD_R = (0, 0.338, 0.118), (0.106, 0.091, 0.096)
    MUZ_C, MUZ_R = (0, 0.311, 0.188), (0.030, 0.022, 0.030)
    TAIL = [(0, 0.19, -0.125), (0, 0.17, -0.205), (0, 0.20, -0.275), (0, 0.275, -0.305)]
    LEGX, LEGR = 0.050, 0.021
    EYE_DX, EYE_Y, EYE_RX, EYE_RY = 0.045, 0.347, 0.0195, 0.0200
    MOUTH_Y, MOUTH_W = 0.299, 0.017
    C_BASE, C_LIGHT, C_DARK = lin('#a9aeb7'), lin('#f7f6f3'), lin('#3d424c')
    C_TAN = C_BASE
    EYE = dict(outer='#11301f', iris='#4aa06a', glow='#6fb27c', pupil='#050a07')
hx, hy, hz = HEAD_R
SIDES = {'Left': 1, 'Right': -1}

# ------------------------------------------------------------------ armature (same names as build_cartoon.py quadrupeds)
arm_data = bpy.data.armatures.new('rig'); rig = bpy.data.objects.new('rig', arm_data)
bpy.context.collection.objects.link(rig); bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode='EDIT')
BONES = {}
def bone(name, h, t, parent=None):
    e = arm_data.edit_bones.new(name); e.head = B(h); e.tail = B(t)
    if parent: e.parent = arm_data.edit_bones[parent]
    BONES[name] = (Vector(B(h)), Vector(B(t)))      # Blender frame, for weighting
mid_z = (FRONT_Z + REAR_Z) / 2
bone('Hips', (0, BODY_Y, REAR_Z), (0, BODY_Y, mid_z - 0.01))
bone('Spine', (0, BODY_Y, mid_z - 0.01), (0, BODY_Y, mid_z + 0.06), 'Hips')
bone('Chest', (0, BODY_Y, mid_z + 0.06), NECK_A, 'Spine')
bone('Neck', NECK_A, NECK_B, 'Chest')
bone('Head', NECK_B, (0, H, HEAD_C[2]), 'Neck')
LEGS = {}
for side, m in SIDES.items():
    s1 = side[0]
    for kind, z, up, low, paw_n, parent, bend in (('front', FRONT_Z, 'FrontLeg', 'FrontLwr', 'FrontPaw', 'Chest', 0.01), ('rear', REAR_Z, 'RearUpr', 'RearLwr', 'RearPaw', 'Hips', -0.02)):
        top = (m * LEGX, BODY_Y - 0.012, z); knee = (m * (LEGX + 0.002), 0.095 if PUP else 0.10, z + bend)
        pw = (m * (LEGX + 0.002), 0.045, z); toe = (m * (LEGX + 0.002), 0.026, z + 0.055)
        bone(up + s1, top, knee, parent); bone(low + s1, knee, pw, up + s1); bone(paw_n + s1, pw, toe, low + s1)
        LEGS[(side, kind)] = (top, knee, pw, toe, paw_n + s1)
EARS = {}
for side, m in SIDES.items():
    if PUP:
        base, tip = (m * hx * 0.80, HEAD_C[1] + hy * 0.62, HEAD_C[2] - 0.004), (m * hx * 1.06, HEAD_C[1] - hy * 0.55, HEAD_C[2] + 0.010)
    else:
        base, tip = (m * hx * 0.58, HEAD_C[1] + hy * 0.62, HEAD_C[2] - 0.012), (m * hx * 0.84, HEAD_C[1] + hy * 1.42, HEAD_C[2] - 0.016)
    bone('Ear' + side[0], base, tip, 'Head'); EARS[side] = (base, tip, m)
bone('Tail1', TAIL[0], TAIL[1], 'Hips'); bone('Tail2', TAIL[1], TAIL[2], 'Tail1'); bone('Tail3', TAIL[2], TAIL[3], 'Tail2')
bpy.ops.object.mode_set(mode='OBJECT')

def seg_dist(p, name):
    a, b = BONES[name]; ab = b - a
    k = max(0.0, min(1.0, (p - a).dot(ab) / ab.length_squared)); return (p - (a + ab * k)).length
def skin(obj, names, power=5.0, side_aware=False):
    groups = {n: obj.vertex_groups.new(name=n) for n in names}
    for v in obj.data.vertices:
        p = Vector(v.co)
        ok = [n for n in names if not (side_aware and n.startswith(('Front', 'Rear')) and ((n[-1] == 'L' and p.x < -0.015) or (n[-1] == 'R' and p.x > 0.015)))]
        ds = sorted((max(seg_dist(p, n), 1e-4), n) for n in ok)[:3]
        base = ds[0][0]; ws = [((base / d) ** power, n) for d, n in ds]; tot = sum(w for w, _ in ws)
        for w, n in ws:
            if w / tot > 0.01: groups[n].add([v.index], w / tot, 'REPLACE')
    obj.parent = rig; md = obj.modifiers.new('rig', 'ARMATURE'); md.object = rig
def rigid(o, b): skin(o, [b])

# ------------------------------------------------------------------ the body: ONE fused surface (torso, neck, legs, paws, toes, head, muzzle, tail, tufts)
shapes = []
if PUP:
    shapes += [('e', (0, BODY_Y, -0.01), (0.084, 0.088, 0.140)), ('e', (0, BODY_Y + 0.012, 0.082), (0.087, 0.094, 0.066)),
               ('e', (0, BODY_Y - 0.002, -0.088), (0.092, 0.087, 0.072)), ('e', (0, BODY_Y - 0.030, 0.0), (0.078, 0.066, 0.12)),   # round tummy
               ('c', (0, 0.20, 0.09), (0, 0.30, 0.118), 0.064, 0.066)]
else:
    shapes += [('e', (0, BODY_Y, -0.01), (0.062, 0.066, 0.138)), ('e', (0, BODY_Y + 0.008, 0.09), (0.062, 0.072, 0.058)),
               ('e', (0, BODY_Y - 0.004, -0.09), (0.066, 0.07, 0.07)), ('c', (0, 0.21, 0.095), (0, 0.285, 0.112), 0.046, 0.052),
               ('e', (0, BODY_Y - 0.034, 0.0), (0.062, 0.058, 0.12))]    # round belly
shapes += [('e', HEAD_C, HEAD_R, 32, 20), ('e', MUZ_C, MUZ_R, 28, 16)]
if PUP: shapes += [('e', (0, 0.344, 0.150), (0.036, 0.030, 0.050))]      # stop (forehead to muzzle)
if PUP:
    shapes += [('e', (0, 0.288, 0.19), (0.032, 0.022, 0.036)),                                   # chin
               ('e', (0, 0.386, 0.19), (0.046, 0.016, 0.040)),                                    # brow ridge
               ('e', (0.058, 0.320, 0.160), (0.036, 0.030, 0.04)), ('e', (-0.058, 0.320, 0.160), (0.036, 0.030, 0.04)),   # cheek puffs
               ('e', (0, 0.328, 0.236), (0.026, 0.022, 0.05))]
else:
    shapes += [('e', (0, 0.292, 0.175), (0.024, 0.016, 0.026)),
               ('e', (0.066, 0.316, 0.155), (0.044, 0.034, 0.038)), ('e', (-0.066, 0.316, 0.155), (0.044, 0.034, 0.038)),     # cheek ruff
               ('e', (0.082, 0.307, 0.13), (0.026, 0.016, 0.03), 20, 12, -35), ('e', (-0.082, 0.307, 0.13), (0.026, 0.016, 0.03), 20, 12, 35)]
for (side, kind), (top, knee, pw, toe, pn) in LEGS.items():
    m = SIDES[side]
    shapes.append(('c', top, knee, LEGR * 1.05, LEGR * 0.88))
    shapes.append(('c', knee, pw, LEGR * 0.88, LEGR * 0.86))
    shapes.append(('e', (pw[0], 0.028, pw[2] + 0.018), (LEGR * (1.14 if PUP else 1.10), 0.028, LEGR * (1.55 if PUP else 1.5)), 24, 14))
    for dx in (-0.55, 0.0, 0.55):                                                           # toe bumps
        shapes.append(('e', (pw[0] + dx * LEGR * 0.85, 0.016, pw[2] + 0.052 - abs(dx) * 0.007), (LEGR * 0.42, 0.014, LEGR * 0.5), 14, 10))
    if kind == 'rear':
        shapes.append(('e', (m * (LEGX + 0.012), BODY_Y - 0.02, REAR_Z - 0.004), (0.032 if PUP else 0.034, 0.054, 0.058 if PUP else 0.06), 24, 14))     # haunch
    else:
        shapes.append(('e', (m * (LEGX + 0.002), BODY_Y - 0.02, FRONT_Z), (0.030 if PUP else 0.027, 0.05, 0.045), 20, 12))                                 # shoulder
for i in range(3):
    r0 = (0.024 if PUP else 0.0165) * (1 - 0.1 * i); r1 = (0.021 if PUP else 0.0145) * (1 - 0.1 * i)
    shapes.append(('c', TAIL[i], TAIL[i + 1], r0, r1 * (1.0 if i < 2 else (1.35 if PUP else 0.95))))
if PUP: shapes.append(('e', (0, 0.292, -0.272), (0.020, 0.030, 0.022)))
# whisker pads (soft puffs either side of the muzzle)
for m in (1, -1):
    shapes.append(('e', (m * (0.027 if PUP else 0.018), MUZ_C[1] - (0.006 if PUP else 0.004), MUZ_C[2] - 0.004), (0.024 if PUP else 0.016, 0.018 if PUP else 0.0135, 0.028 if PUP else 0.019), 22, 14))
body = fuse('body', mat('fur', '#ffffff', 0.92, vcol=True, spec=0.10), shapes, 0.0028, smooth_it=16, target=34000)

# ------------------------------------------------------------------ fur colours (painted per vertex)
def sstep(a, b, x):
    if a == b: return 0.0 if x < a else 1.0
    t = max(0.0, min(1.0, (x - a) / (b - a))); return t * t * (3 - 2 * t)
def mix(a, b, t): return tuple(a[i] + (b[i] - a[i]) * t for i in range(3))
def nz(x, y, z):
    return 0.5 + 0.5 * math.sin(41 * x + 1.7 * math.sin(33 * y)) * math.sin(37 * y + 1.5 * math.sin(29 * z)) * math.sin(35 * z + 1.3 * math.sin(31 * x))
def nrm(p, c, r): return math.sqrt(((p[0] - c[0]) / r[0]) ** 2 + ((p[1] - c[1]) / r[1]) ** 2 + ((p[2] - c[2]) / r[2]) ** 2)
def wv(x, y, z, k=1.0):                                   # soft low-frequency wobble for natural pattern edges
    return k * (0.5 * math.sin(55 * x + 3 * math.sin(40 * z)) + 0.5 * math.sin(48 * z + 2 * math.sin(37 * y + 1)))
def fur(p):
    x, y, z = p; ax = abs(x)
    col = C_BASE
    muz = sstep(1.55, 0.95, nrm(p, (0, MUZ_C[1] - 0.004, MUZ_C[2] - 0.004), (MUZ_R[0] * 1.15, MUZ_R[1] * 1.25, MUZ_R[2] * 1.2)))
    bib = sstep(1.3, 0.75, nrm(p, (0, 0.165, 0.125), (0.052, 0.095, 0.052)) + 0.08 * wv(x, y, z))
    tum = sstep(0.145, 0.105, y + 0.006 * wv(x, y, z)) * sstep(0.080, 0.03, ax) * (1 if -0.10 < z < 0.09 else 0)
    sock = sstep(0.096 + 0.008 * wv(x, y, z), 0.066, y) * (1 if ax > 0.03 else 0)
    light = max(muz, bib, tum * 0.9, sock)
    if PUP:
        ch = sstep(0.115, 0.145, z) * sstep(0.29, 0.31, y)
        blaze = sstep(0.020 - 0.004 * (1 - sstep(0.15, 0.25, z)) + 0.005 * wv(x, y, z), 0.008, ax) * sstep(0.145, 0.19, z) * sstep(0.295, 0.34, y) * sstep(0.405, 0.38, y)
        blaze = max(blaze, sstep(0.020, 0.008, ax) * sstep(0.095, 0.13, z) * sstep(0.378, 0.402, y) * sstep(0.44, 0.40, y) * 0.8)
        tail_tip = sstep(-0.256, -0.268, z) * (1 if y > 0.2 else 0)
        light = max(light, blaze, tail_tip)
        col = mix(col, C_TAN, sstep(0.30, 0.33, y) * sstep(0.01, 0.05, ax) * sstep(0.195, 0.14, z) * 0.85)          # tan cheeks and crown
        wob = 0.14 * math.sin(z * 46) + 0.10 * math.sin(x * 60 + 1) + 0.08 * wv(x, y, z)
        u = (x / 0.080) ** 2 + ((z + 0.012) / 0.118) ** 2 + wob
        saddle = sstep(1.18, 0.78, u) * sstep(0.150, 0.200, y) * sstep(0.262, 0.236, y)
        patch = sstep(1.1, 0.7, nrm(p, (-0.062, 0.385, 0.105), (0.040, 0.034, 0.060)))                              # a chocolate patch over one eye/ear
        col = mix(col, C_TAN, sstep(0.20, 0.10, z) * sstep(0.10, 0.17, y) * sstep(-0.02, -0.07, z) * 0.0)
        col = mix(col, C_DARK, max(saddle, patch) * (1 - light * 0.92))
        col = mix(col, lin('#8a5532'), saddle * 0.35 * sstep(0.5, 0.9, nz(x * 2.2, y * 2.2, z * 2.2)))                # a few warmer tones inside the saddle
        spots = 0.0
        for sxm in (1, -1):
            for (dx, dy) in ((0.012, 0.004), (0.022, -0.004), (0.016, 0.011), (0.027, 0.006)):
                spots = max(spots, sstep(0.0035, 0.0018, math.dist((x, y, z), (sxm * dx, MUZ_C[1] + dy, MUZ_C[2] + 0.040))))
        col = mix(col, lin('#7a4d34'), spots * 0.7)                                                                  # whisker dots
        # a soft tan brow dot above each eye, like a beagle
        brow = max(sstep(1.0, 0.5, nrm(p, (sx * EYE_DX, EYE_Y + EYE_RY * 1.7, HEAD_C[2] + 0.06), (0.013, 0.008, 0.018))) for sx in (1, -1))
        col = mix(col, C_TAN, brow * 0.9 * (1 - light))
        col = mix(col, lin('#f2eadb'), light)
    else:
        col = mix(col, C_LIGHT, max(light, sstep(1.5, 1.0, nrm(p, (0, 0.30, 0.172), (0.06, 0.05, 0.05)))))
        light = max(light, sstep(1.5, 1.0, nrm(p, (0, 0.30, 0.172), (0.06, 0.05, 0.05))))
        w1 = wv(x, y, z)
        def band(v, f, ph, lo=0.55, hi=0.85): return sstep(lo, hi, math.sin(v * f + ph + 2.2 * w1 + 1.6 * math.sin(y * 30 + x * 25)))
        flank = sstep(0.125, 0.17, y) * sstep(-0.13, -0.10, z) * sstep(0.095, 0.075, z) * (1 - sstep(0.225, 0.26, y) * 0.0)
        s = flank * band(z, 105, 4.5, 0.50, 0.80) * 0.95
        s = max(s, sstep(0.222, 0.240, y) * sstep(0.026, 0.010, ax) * (1 if -0.14 < z < 0.1 else 0))                     # spine line
        legz = sstep(0.150, 0.125, y) * sstep(0.070, 0.092, y)
        s = max(s, legz * (1 if ax > 0.03 else 0) * band(y, 190, 1.0, 0.45, 0.80) * 0.9)                               # leg bars
        tail = (1 if z < -0.118 else 0)
        s = max(s, tail * band(z, 120, 2.4, 0.35, 0.65))
        s = max(s, sstep(-0.288, -0.30, z) * tail)
        head_top = sstep(0.366, 0.386, y) * (1 if z > 0.085 else 0)
        s = max(s, head_top * band(x, 190, 1.57, 0.55, 0.85) * sstep(0.058, 0.03, ax) * sstep(0.112, 0.14, z) * 0.95)    # forehead M lines
        cheeks = sstep(0.050, 0.070, ax) * (1 if 0.305 < y < 0.36 and 0.06 < z < 0.17 else 0)
        s = max(s, cheeks * band(y, 215, 0.4, 0.55, 0.85) * 0.85)                                                         # cheek lines
        liner = max(sstep(0.0055, 0.0025, abs(y - (EYE_Y - 0.004 + (ax - EYE_DX) * 0.2))) * sstep(EYE_DX + 0.022, EYE_DX + 0.006, ax) * sstep(EYE_DX - 0.002, EYE_DX + 0.012, ax) if 0.30 < y < 0.40 and z > 0.12 else 0, 0)
        s = max(s, liner * 0.8)
        col = mix(col, C_DARK, s * 0.9 * (1 - light))
        col = mix(col, lin('#c5c9d0'), 0.25 * sstep(0.5, 0.9, nz(x * 1.7, y * 1.7, z * 1.7)) * (1 - s) * (1 - light))   # silver sheen patches
    # hair grain: fine streaks along the coat + per-vertex jitter (this IS the coat texture; no clumps)
    streak = math.sin(z * 380 + 6 * math.sin(x * 90 + y * 70)) * math.sin(y * 330 + 4 * math.sin(z * 120))
    n = 0.965 + 0.045 * nz(x, y, z) + 0.022 * streak + 0.030 * (rnd_c.random() - 0.5)
    return tuple(max(0.0, min(1.0, c * n)) for c in col)
rnd_c = random.Random(3)

me = body.data
bm_ = bmesh.new(); bm_.from_mesh(me)
tree = BVHTree.FromBMesh(bm_)           # to place the face on the real surface (before skinning; identity transform)
col = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
for v in me.vertices: col.data[v.index].color = fur(C(v.co)) + (1.0,)
skin(body, ['Hips', 'Spine', 'Chest', 'Neck', 'Head', 'Tail1', 'Tail2', 'Tail3'] + [b for b in BONES if b.startswith(('Front', 'Rear'))], power=5, side_aware=True)

def surf(x, y, lift=0.0):
    hit = tree.ray_cast(B((x, y, 0.7)), Vector((0, 1, 0)))     # from the front toward the back (Blender +Y)
    if hit[0] is None: return B((x, y, 0.12))
    return hit[0] + hit[1] * lift

def decal(name, material, shape, lift, dome=0.0, rings=6, seg=36, bone_='Head'):
    pts = [(0.0, 0.0)] + [(k / rings * math.cos(2 * math.pi * i / seg), k / rings * math.sin(2 * math.pi * i / seg)) for k in range(1, rings + 1) for i in range(seg)]
    def place(f):
        out = []
        for u, v in pts:
            x, y = f(u, v); out.append(surf(x, y, lift + dome * max(0.0, 1 - u * u - v * v)))
        return out
    faces = [(0, 1 + i, 1 + (i + 1) % seg) for i in range(seg)]
    for k in range(1, rings):
        a, b = 1 + (k - 1) * seg, 1 + k * seg
        faces += [(a + i, b + i, b + (i + 1) % seg, a + (i + 1) % seg) for i in range(seg)]
    me_ = bpy.data.meshes.new(name); me_.from_pydata(place(shape), [], faces); me_.update()
    for p in me_.polygons: p.use_smooth = True
    me_.materials.append(material)
    o = bpy.data.objects.new('m_' + name, me_); bpy.context.collection.objects.link(o)
    rigid(o, bone_); return o, place
def shape_keys(obj, place, variants):
    obj.shape_key_add(name='Basis', from_mix=False)
    for name, f in variants.items():
        k = obj.shape_key_add(name=name, from_mix=False)
        for i, co in enumerate(place(f)): k.data[i].co = co
        k.value = 0.0

# ------------------------------------------------------------------ eyes: glossy layered (dark rim, iris, warm glow low, pupil, catchlights)
lid_y = -0.35
LAY = [  # name, material, ox, oy (share of eye size), sx, sy, lift (m)
    ('white', mat('eyeWhite', '#3b2a20' if PUP else '#56655b', 0.4, spec=0.3), 0, 0, 1.0, 1.0, 0.0010),
    ('rim', mat('irisRim', EYE['outer'], 0.2, spec=0.6), 0, 0.0, 0.98, 0.96, 0.0020),
    ('iris', mat('iris', EYE['iris'], 0.2, spec=0.6), 0, -0.02, 0.88 if PUP else 0.90, 0.85 if PUP else 0.88, 0.0030),
    ('glow', mat('irisGlow', EYE['glow'], 0.2, spec=0.6), 0, -0.40, 0.44, 0.16, 0.0040),
    ('pupil', mat('pupil', EYE['pupil'], 0.12, spec=0.8), 0, 0.0, 0.44 if PUP else 0.38, 0.46 if PUP else 0.38, 0.0050),
    ('glint', mat('glint', '#ffffff', 0.08, spec=1.0), 0.30, 0.34, 0.17, 0.16, 0.0060),
    ('glint2', mat('glint', '#ffffff', 0.08, spec=1.0), -0.30, -0.30, 0.07, 0.065, 0.0060)]
for side, m in SIDES.items():
    ex = m * EYE_DX
    for part, material, ox, oy, sx, sy, lift in LAY:
        cx, cy, rx, ry = ex + ox * EYE_RX, EYE_Y + oy * EYE_RY, EYE_RX * sx, EYE_RY * sy
        base = lambda u, v, cx=cx, cy=cy, rx=rx, ry=ry: (cx + u * rx, cy + v * ry)
        o, place = decal(f'{side}Eye_{part}', material, base, lift, dome=0.0030 if part == 'white' else 0.0012)
        def squash(k, oy=oy, sy=sy, cx=cx, rx=rx, ex=ex):
            def f(u, v):
                y_open = EYE_Y + (oy + v * sy) * EYE_RY; x = cx + u * rx
                lid = EYE_Y + EYE_RY * (lid_y + 0.28 * (1 - ((x - ex) / EYE_RX) ** 2)) + v * sy * EYE_RY * 0.07
                return (x, y_open * (1 - k) + lid * k)
            return f
        wide = lambda u, v, ex=ex, ox=ox, oy=oy, sx=sx, sy=sy: (ex + (ox + u * sx) * EYE_RX * 1.10, EYE_Y + (oy + v * sy) * EYE_RY * 1.14)
        shape_keys(o, place, {f'eyeBlink{side}': squash(1.0), f'eyeSquint{side}': squash(0.4), f'eyeWide{side}': wide})
    def lash(u, v, ex=ex):
        x = ex + u * EYE_RX * 1.08
        return (x, EYE_Y + EYE_RY * (1.03 * math.sqrt(max(0.0, 1 - (u * 0.94) ** 2))) + v * hy * 0.010)
    o, place = decal(f'{side}Lash', mat('lash', '#2a1a12' if PUP else '#3a3f48', 0.6, spec=0.1), lash, 0.0068, rings=3)
    def closed_lash(u, v, ex=ex):
        x = ex + u * EYE_RX * 1.08
        return (x, EYE_Y + EYE_RY * (lid_y + 0.28 * (1 - (u * 1.08) ** 2)) + v * hy * 0.020)
    shape_keys(o, place, {f'eyeBlink{side}': closed_lash, f'eyeWide{side}': lambda u, v, f=lash: (f(u, v)[0], f(u, v)[1] + EYE_RY * 0.14)})
    def brow(u, v, inner=0.0, outer=0.0, lift_all=0.0, ex=ex, m=m):
        x = ex + u * EYE_RX * (0.72 if PUP else 0.9)
        toward_in = max(0.0, -u * m); toward_out = max(0.0, u * m)
        thick = 0.020 if PUP else 0.012
        y = EYE_Y + EYE_RY * 1.55 + hy * 0.05 * (1 - u * u) + v * hy * thick * (1 - 0.3 * u * u)
        return (x, y + hy * (inner * toward_in + outer * toward_out + lift_all))
    o, place = decal(f'{side}Brow', mat('brow', '#c98f55' if PUP else '#a3a8b1', 0.9, spec=0.1), brow, 0.0035, rings=3)
    shape_keys(o, place, {'browInnerUp': lambda u, v, f=brow: f(u, v, inner=0.16, lift_all=0.03), f'browDown{side}': lambda u, v, f=brow: f(u, v, inner=-0.11, lift_all=-0.04),
                          f'browOuterUp{side}': lambda u, v, f=brow: f(u, v, outer=0.13)})
    cy_ = EYE_Y - hy * (0.30 if PUP else 0.28)
    o, place = decal(f'{side}Cheek', mat('cheek', '#e6bda6' if PUP else '#e9c9cc', 0.95, spec=0.05), lambda u, v, m=m: (m * hx * 0.60 + u * hx * 0.01, cy_ + v * hy * 0.01), 0.0016, rings=2)
    shape_keys(o, place, {f'cheekSquint{side}': lambda u, v, m=m: (m * hx * 0.60 + u * hx * 0.02, cy_ + hy * 0.01 + v * hy * 0.02)})

# ------------------------------------------------------------------ nose (a real domed shape with a highlight), mouth
nz_c = (0, MUZ_C[1] + MUZ_R[1] * 0.50, MUZ_C[2] + MUZ_R[2] * 0.93) if PUP else (0, MUZ_C[1] + MUZ_R[1] * 0.55, MUZ_C[2] + MUZ_R[2] * 0.90)
nz_r = (0.0215, 0.0155, 0.0155) if PUP else (0.0105, 0.0078, 0.0075)
bm = bmesh.new(); ell(bm, nz_c, nz_r, 28, 16); nose = new_object('nose', bm, mat('nose', '#241513' if PUP else '#e8909d', 0.10, spec=1.0)); rigid(nose, 'Head')
for sx in (-1, 1):                                                                   # nostrils
    bm = bmesh.new(); ell(bm, (sx * nz_r[0] * 0.42, nz_c[1] - nz_r[1] * 0.12, nz_c[2] + nz_r[2] * 0.80), (nz_r[0] * 0.17, nz_r[1] * 0.30, nz_r[2] * 0.22), 12, 8, sx * 25)
    rigid(new_object('nostril', bm, mat('nostril', '#0c0605', 0.4, spec=0.2)), 'Head')
bm = bmesh.new(); ell(bm, (-nz_r[0] * 0.30, nz_c[1] + nz_r[1] * 0.50, nz_c[2] + nz_r[2] * 0.62), (nz_r[0] * 0.30, nz_r[1] * 0.20, nz_r[2] * 0.16), 12, 8, 0, -35)
rigid(new_object('noseShine', bm, mat('glint', '#ffffff', 0.08, spec=1.0)), 'Head')
mw = MOUTH_W
def mouth(width=1.0, top=0.0, bottom=0.0, corner_l=0.05, corner_r=0.05, inner=1.0):
    thin = hy * 0.014
    def f(u, v):
        x = u * mw * width * inner; corner = corner_l if u > 0 else corner_r
        base = MOUTH_Y + hy * corner * (u * u) + (hy * 0.03 * (u * u) if PUP else 0)
        edge = max(0.0, 1 - u * u * 0.85); half = (thin + hy * (top if v >= 0 else bottom) * edge) * inner
        return (x, base + v * half)
    return f
MOUTH = {'jawOpen': (0.86, 0.01, 0.17, 0.04, 0.04), 'viseme_aa': (0.92, 0.04, 0.14, 0.04, 0.04), 'viseme_E': (1.14, 0.03, 0.07, 0.07, 0.07),
         'viseme_I': (1.20, 0.015, 0.045, 0.08, 0.08), 'viseme_O': (0.55, 0.075, 0.12, 0.0, 0.0), 'viseme_U': (0.40, 0.045, 0.07, 0.0, 0.0),
         'viseme_PP': (0.82, 0.0, 0.0, 0.01, 0.01), 'viseme_FF': (0.90, 0.015, 0.025, 0.03, 0.03), 'viseme_TH': (0.90, 0.02, 0.055, 0.03, 0.03),
         'viseme_kk': (0.90, 0.025, 0.065, 0.04, 0.04), 'viseme_nn': (0.85, 0.01, 0.04, 0.04, 0.04),
         'mouthSmileLeft': (1.18, 0.0, 0.035, 0.17, 0.05), 'mouthSmileRight': (1.18, 0.0, 0.035, 0.05, 0.17),
         'mouthFrownLeft': (0.92, 0.0, 0.0, -0.11, 0.05), 'mouthFrownRight': (0.92, 0.0, 0.0, 0.05, -0.11)}
for part, material, inner, lift in [('lips', mat('lips', '#4a2a25' if PUP else '#9a6a70', 0.5, spec=0.3), 1.0, 0.0030), ('inside', mat('mouthInside', '#6a2a2e', 0.9, spec=0.1), 0.80, 0.0040)]:
    o, place = decal('mouth_' + part, material, mouth(inner=inner), lift, rings=6)
    shape_keys(o, place, {n: mouth(*p, inner=inner) for n, p in MOUTH.items()})
def tongue(open_):
    def f(u, v): return (u * mw * 0.45 * min(1.0, open_ * 8 + 0.02), MOUTH_Y - hy * open_ * 0.45 + v * hy * max(0.001, open_ * 0.32))
    return f
o, place = decal('tongue', mat('tongue', '#e8808c', 0.5, spec=0.4), tongue(0.0), 0.0047, rings=4)
shape_keys(o, place, {n: tongue(MOUTH[n][2]) for n in ('jawOpen', 'viseme_aa', 'viseme_O', 'viseme_E')})

# ------------------------------------------------------------------ fur clumps (real geometry: tapered locks that lean along the coat, coloured per vertex)
from mathutils.kdtree import KDTree
kd = KDTree(len(body.data.vertices))
for v in body.data.vertices: kd.insert(v.co, v.index)
kd.balance()
VW = {v.index: [(body.vertex_groups[g.group].name, g.weight) for g in v.groups] for v in body.data.vertices}
CLUMPS = []        # (p, n, d, L, w, colBase, colTip, weights[(group, w)])
def vnorm(a):
    a = Vector(a); return a.normalized() if a.length > 1e-9 else Vector((0, 1, 0))
def body_weights(p):
    _, i, _ = kd.find(B(p)); return VW[i]
TAILPTS = [Vector(t) for t in TAIL]
def tail_tangent(p):
    best = None
    for i in range(3):
        a, b = TAILPTS[i], TAILPTS[i + 1]; ab = b - a; k = max(0.0, min(1.0, (Vector(p) - a).dot(ab) / ab.length_squared)); d = (Vector(p) - (a + ab * k)).length
        if best is None or d < best[0]: best = (d, ab.normalized())
    return best[1]
def region(p, n):
    """-> (density per m2, length, flow direction) in character frame, or None for bare coat. v4: ONLY a small amount of fur:
    chest ruff, tail, paw feathering (back of the legs), cheek tuft (kitten), a few tufts at the haunch; everything else is the painted coat."""
    x, y, z = p; ax = abs(x); m = 1 if x >= 0 else -1
    if y < 0.05: return None
    if p[2] < -0.115 and y > 0.15 and ax < 0.05:                                  # tail plume
        t = tail_tangent(p); return (1.5, 0.026 if PUP else 0.022, vnorm(t * 0.8 + Vector((0, -0.3, 0))))
    if 0.215 < y < 0.292 and 0.03 < z < 0.19 and ax < 0.1: return None           # collar band and neck stay clean
    if z > 0.045 and y > 0.262:                                                   # head: only the kitten's cheek tuft
        if not PUP and ax > hx * 0.62 and y < HEAD_C[1] + hy * 0.1 and z < HEAD_C[2] + 0.03: return (1.3, 0.016, vnorm((m * 0.5, -0.4, -0.8)))
        return None
    if y < 0.150 and ax > 0.028 and not (n.y < -0.5 and y > 0.12):
        if y < 0.05: return None
        if n.z < -0.30 and y < 0.118 and y > 0.06: return (1.5, 0.018 if PUP else 0.014, vnorm((0, -1, -0.15)))      # paw feathering
        if z < 0.0 and y > 0.090 and n.z < -0.2: return (0.9, 0.012, vnorm((0, -0.7, -0.5)))                         # back of the haunch
        return None
    if nrm(p, (0, 0.205, 0.12), (0.062, 0.105, 0.07)) < 1.3 and n.z > 0.10 and y < 0.235:                         # chest ruff
        return (1.4, 0.015 if PUP else 0.014, vnorm(Vector((0, -0.9, 0.35)) + Vector((m * 0.2, 0, 0))))
    return None
DENS = 17000.0     # clumps per m2 at density 1.0
def add_clump(p, n, d, L, cb, ct, wts):
    w = 0.0016 + L * 0.055
    CLUMPS.append((Vector(p), Vector(n), Vector(d), L, w, cb, ct, wts))
def LFs(L): return L * 0.84
def scatter(obj, f, to_design=True, wts=None, seed_dens=DENS):
    me = obj.data; me.calc_loop_triangles()
    for tri in me.loop_triangles:
        v = [Vector(me.vertices[i].co) for i in tri.vertices]
        n_b = (v[1] - v[0]).cross(v[2] - v[0]); ar = n_b.length / 2 / (S * S)
        if ar <= 0: continue
        n_b.normalize(); nd = Vector(C(n_b)) * S; nd = Vector((n_b.x, n_b.z, -n_b.y))
        dmax = 2.3 * seed_dens; k = ar * dmax; cnt = int(k) + (1 if rnd.random() < k - int(k) else 0)
        for _ in range(cnt):
            a, b = rnd.random(), rnd.random()
            if a + b > 1: a, b = 1 - a, 1 - b
            pb = v[0] + (v[1] - v[0]) * a + (v[2] - v[0]) * b; p = Vector(C(pb))
            # smooth normal from the mesh's vertex normals
            nn = Vector((0, 0, 0))
            for wgt, i in ((1 - a - b, 0), (a, 1), (b, 2)): nn += Vector(me.vertices[tri.vertices[i]].normal) * wgt
            nn = Vector((nn.x, nn.z, -nn.y)); nn = nn.normalized() if nn.length > 1e-6 else nd
            r = f(p, nn)
            if r is None: continue
            dens, L, d = r
            if rnd.random() > dens * seed_dens / dmax: continue
            L *= 0.75 + 0.5 * rnd.random()
            dd = (d * 0.8 + nn * 0.38 + Vector((rnd.uniform(-.12, .12), rnd.uniform(-.12, .12), rnd.uniform(-.12, .12)))).normalized()
            yield p, nn, dd, L
def tone(c, k): return tuple(min(1.0, max(0.0, x * k)) for x in c)
for p, nn, dd, L in scatter(body, region):
    c = fur(p); j = 0.93 + 0.14 * rnd.random()
    add_clump(p, nn, dd, LFs(L), tone(c, 0.90 * j), tone(c, 1.0 * j), body_weights(p))
print('body clumps', len(CLUMPS))
def build_fur():
    bm = bmesh.new(); VC = []
    for (p, n, d, L, w, cb, ct, wts) in CLUMPS:
        ax_ = d.normalized(); u = ax_.cross(n); u = u.normalized() if u.length > 1e-4 else ax_.cross(Vector((0, 1, 0))).normalized(); vv = ax_.cross(u)
        rot = rnd.random() * 6.28; ring = lambda r, base: [base + (u * math.cos(rot + 2.094 * i) + vv * math.sin(rot + 2.094 * i)) * r for i in range(3)]
        curl = (u * rnd.uniform(-1, 1) + n * 0.5) * L * 0.16
        def mk(pt, col):
            vt = bm.verts.new(B(pt)); VC.append(tuple(col) + (1.0,)); return vt
        b0 = [mk(q, cb) for q in ring(w, p - n * 0.0012)]
        if L >= 0.016:
            mid = [mk(q, mix(cb, ct, 0.45)) for q in ring(w * 0.62, p + ax_ * L * 0.5 + curl * 0.4 + n * L * 0.06)]
            tip = mk(p + ax_ * L + curl, ct)
            for i in range(3): bm.faces.new((b0[i], b0[(i + 1) % 3], mid[(i + 1) % 3], mid[i]))
            for i in range(3): bm.faces.new((mid[i], mid[(i + 1) % 3], tip))
        else:
            tip = mk(p + ax_ * L + curl, ct)
            for i in range(3): bm.faces.new((b0[i], b0[(i + 1) % 3], tip))
    o = new_object('furTufts', bm, mat('furTufts', '#ffffff', 0.92, vcol=True, spec=0.12))
    ca = o.data.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')       # attached after to_mesh: a bmesh colour layer exported as a white COLOR_0 (the v3 speckle bug)
    for i, c_ in enumerate(VC): ca.data[i].color = c_
    o.data.color_attributes.active_color = ca
    groups = {}
    idx = 0
    for (p, n, d, L, w, cb, ct, wts) in CLUMPS:
        cnt = 6 + 1 if L >= 0.016 else 3 + 1
        for g, wt in wts:
            if g not in groups: groups[g] = o.vertex_groups.new(name=g)
            groups[g].add(list(range(idx, idx + cnt)), wt, 'REPLACE')
        idx += cnt
    o.parent = rig; md = o.modifiers.new('rig', 'ARMATURE'); md.object = rig
    return o

def paint_ear(o, base, light, tipdark=False):
    me_ = o.data; col_ = me_.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    ys = [C(v.co)[1] for v in me_.vertices]; y0, y1 = min(ys), max(ys)
    for v in me_.vertices:
        q = C(v.co); t = (q[1] - y0) / max(1e-6, y1 - y0)
        c = mix(light, base, sstep(0.0, 0.8, t)) if not tipdark else mix(base, light, sstep(0.75, 1.0, t))
        k = 0.95 + 0.07 * nz(q[0] * 1.3, q[1] * 1.3, q[2]) + 0.03 * (rnd_c.random() - 0.5)
        col_.data[v.index].color = tuple(min(1, x * k) for x in c) + (1.0,)
    me_.color_attributes.active_color = col_

# ------------------------------------------------------------------ ears: soft, rounded, furred (puppy: floppy leaf with a silky fringe; kitten: soft triangle with inner fur)
for side, (base, tip, m) in EARS.items():
    base, tip = Vector(base), Vector(tip); ea = (tip - base).normalized(); eb = 'Ear' + side[0]
    if PUP:
        sh = []; n = 24
        for i in range(n):
            t = i / (n - 1)
            p = base.lerp(tip, t) + Vector((m * 0.012 * math.sin(t * math.pi), 0.0, 0.0))
            w = 0.054 * (1 - 0.25 * t ** 2.2) * (1 if t < 0.80 else math.sqrt(max(0.12, 1 - ((t - 0.80) / 0.23) ** 2)))
            sh.append(('e', tuple(p), (0.0095, 0.019, w), 18, 10, m * (6 + 14 * t)))
        o = fuse('ear' + side, mat('earOuter', '#ffffff', 0.9, vcol=True, spec=0.12), sh, 0.0024, smooth_it=5)
        rigid(o, eb)
        earc = lin('#4d2c1b'); earl = lin('#6e4228'); paint_ear(o, earc, earl)
        def ef(p, nn, ea=ea):
            if nn.y < -0.45 or p[1] < tip.y + 0.03: return (0.9, 0.009, (ea * 0.9 + Vector((0, 0, -0.1 if nn.z < 0 else 0.1))).normalized())     # silky fringe on the lower edge only
            return None
        for p, nn, dd, L in scatter(o, ef):
            j = 0.92 + 0.16 * rnd.random(); add_clump(p, nn, dd, L, tone(earc, 0.9 * j), tone(mix(earc, earl, 0.4), 1.0 * j), [(eb, 1.0)])
    else:
        outer_c = C_BASE; inner_c = lin('#ffb3c1'); white = C_LIGHT
        for part, scale, off, material in (('', 1.0, 0.0, mat('earOuter', '#ffffff', 0.9, vcol=True, spec=0.12)), ('in', 0.70, 0.0085, mat('earInner', '#ffb3c1', 0.8, spec=0.2))):
            sh = []; n = 22; tmax = 1.0 if not part else 0.80
            for i in range(n):
                t = i / (n - 1) * tmax
                p = base.lerp(tip, t + (0.03 if part else 0)) + Vector((0, 0, off))
                w = max(0.011 * (1 if not part else 0.6), 0.043 * scale * (1 - t ** 1.9) ** 0.5)
                th = max(0.011, w * 0.30) if not part else 0.0065
                sh.append(('e', tuple(p), (w, 0.010, th), 18, 10, m * (-18)))
            o = fuse('ear' + part + side, material, sh, 0.0020, smooth_it=7); rigid(o, eb)
            if not part: paint_ear(o, C_BASE, mix(C_BASE, C_DARK, 0.5), tipdark=True)
            if not part:
                for p, nn, dd, L in scatter(o, lambda p, nn, ea=ea: (0.35, 0.0055, ea)):
                    j = 0.92 + 0.16 * rnd.random(); add_clump(p, nn, dd, L, tone(outer_c, 0.92 * j), tone(outer_c, 1.0 * j), [(eb, 1.0)])
                for k in range(4):    # the little lynx tuft at the ear tip
                    q = tip + Vector((rnd.uniform(-.006, .006), -0.004, rnd.uniform(-.004, .004))); add_clump(q, Vector((0, 0, 1)), (ea + Vector((rnd.uniform(-.2, .2), 0, 0))).normalized(), 0.016, tone(outer_c, 0.7), tone(C_DARK, 1.0), [(eb, 1.0)])
            else:
                def inf(p, nn, ea=ea): return (0.7, 0.008, (ea * 0.8 + Vector((m * -0.25, 0, 0.35))).normalized()) if nn.z > 0.25 else None
                for p, nn, dd, L in scatter(o, inf):
                    j = 0.92 + 0.16 * rnd.random(); add_clump(p, nn, dd, L, tone(mix(inner_c, white, 0.2), 0.95 * j), tone(mix(inner_c, white, 0.45), 1.0 * j), [(eb, 1.0)])

# ------------------------------------------------------------------ paw pads (tucked under)
padm = mat('pad', '#5b3a36' if PUP else '#f08ba0', 0.6, spec=0.2)
for (side, kind), (top, knee, pw, toe, pn) in LEGS.items():
    bm = bmesh.new(); ell(bm, (pw[0], 0.0045, pw[2] + 0.014), (LEGR * 0.52, 0.0036, LEGR * 0.50), 14, 8)
    for dx in (-0.55, 0.0, 0.55): ell(bm, (pw[0] + dx * LEGR * 0.85, 0.0045, pw[2] + 0.049 - abs(dx) * 0.006), (LEGR * 0.20, 0.0032, LEGR * 0.24), 10, 6)
    rigid(new_object(f'pad{side}{kind}', bm, padm), pn)

# ------------------------------------------------------------------ whiskers (kitten): real tapered curved tubes
def tube(name, pts, r0, r1, material, bone_):
    bm = bmesh.new(); ring = []; seg = 6
    for i, p in enumerate(pts):
        t = i / (len(pts) - 1); r = r0 + (r1 - r0) * t
        nxt = Vector(pts[min(i + 1, len(pts) - 1)]) - Vector(pts[max(i - 1, 0)]); nxt.normalize()
        a = nxt.cross(Vector((0, 0, 1)) if abs(nxt.z) < 0.9 else Vector((1, 0, 0))).normalized(); b = nxt.cross(a)
        ring.append([bm.verts.new(B(Vector(p) + (a * math.cos(2 * math.pi * k / seg) + b * math.sin(2 * math.pi * k / seg)) * r)) for k in range(seg)])
    for i in range(len(pts) - 1):
        for k in range(seg): bm.faces.new((ring[i][k], ring[i][(k + 1) % seg], ring[i + 1][(k + 1) % seg], ring[i + 1][k]))
    o = new_object(name, bm, material); rigid(o, bone_); return o
if not PUP:
    wm = mat('whisker', '#f3f1ee', 0.5, spec=0.3)
    for side, m in SIDES.items():
        for i, (dy, ang) in enumerate(((0.008, 14), (0.0, 0), (-0.008, -14))):
            a = math.radians(ang); pts = []
            root = Vector((m * MUZ_R[0] * 0.55, MUZ_C[1] + 0.001 + dy * 0.6, MUZ_C[2] + MUZ_R[2] * 0.55))
            L = 0.085
            for k in range(8):
                t = k / 7; pts.append((root.x + m * t * L * math.cos(a), root.y + t * L * math.sin(a) - 0.014 * t * t, root.z - 0.02 * t - 0.004 * t * t))
            tube(f'whisker{side}{i}', pts, 0.0006, 0.00018, wm, 'Head')

# ------------------------------------------------------------------ collar with tag / bell
def torus(name, centre, axis, rad, tube_r, material, bone_, nu=40, nv=10):
    axis = Vector(axis).normalized(); u = axis.cross(Vector((1, 0, 0))).normalized(); w = axis.cross(u)
    bm = bmesh.new(); rows = []
    for i in range(nu):
        a = 2 * math.pi * i / nu; d = u * math.cos(a) + w * math.sin(a); row = []
        for j in range(nv):
            b = 2 * math.pi * j / nv
            row.append(bm.verts.new(B(Vector(centre) + d * (rad + tube_r * math.cos(b) * 0.9) + axis * (tube_r * math.sin(b) * 1.5))))
        rows.append(row)
    for i in range(nu):
        for j in range(nv): bm.faces.new((rows[i][j], rows[(i + 1) % nu][j], rows[(i + 1) % nu][(j + 1) % nv], rows[i][(j + 1) % nv]))
    o = new_object(name, bm, material); rigid(o, bone_); return o
na, nb = Vector(NECK_A), Vector(NECK_B)
cc = na.lerp(nb, 0.50); ax = (nb - na)
def neck_radius(c):
    hit = tree.ray_cast(B(c) + Vector((0.3, 0, 0)), Vector((-1, 0, 0)))
    return abs(hit[0].x - B(c).x) / S if hit[0] is not None else 0.055
nr = neck_radius(cc)
print('neck radius', nr)
torus('collar', tuple(cc), tuple(ax), nr + 0.001, 0.0065, mat('collar', '#d4202f' if PUP else '#3f7fd8', 0.5, spec=0.4), 'Neck')
gold = mat('goldTag', '#e6b93a', 0.28, spec=0.9)
tc = (0, cc.y - nr * 0.62 - 0.010, cc.z + nr * 0.84)
if PUP:
    bm = bmesh.new(); ell(bm, tc, (0.0125, 0.0125, 0.0035), 24, 12, 0, -30); rigid(new_object('tag', bm, gold), 'Neck')
    bm = bmesh.new(); ell(bm, (tc[0], tc[1] + 0.012, tc[2] + 0.003), (0.004, 0.0035, 0.0018), 12, 8); rigid(new_object('tagRing', bm, gold), 'Neck')
else:
    bm = bmesh.new(); ell(bm, tc, (0.0115, 0.0115, 0.0115), 20, 12); rigid(new_object('bell', bm, gold), 'Neck')
    bm = bmesh.new(); ell(bm, (tc[0], tc[1] - 0.003, tc[2] + 0.0105), (0.0072, 0.0008, 0.0012), 10, 6); rigid(new_object('bellSlit', bm, mat('slit', '#5a4300', 0.5, spec=0.1)), 'Neck')

# ------------------------------------------------------------------ fur object, face outward, save, export
build_fur()
body.data.color_attributes.active_color = body.data.color_attributes['Col']

for o in bpy.data.objects:
    if o.type == 'MESH' and not o.data.shape_keys:
        bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free()
tris = 0; morphs = set(); top = 0.0
for o in bpy.data.objects:
    if o.type == 'MESH': top = max(top, max(v.co.z for v in o.data.vertices))
print('HEIGHT', round(top, 4))
tris = 0
for o in bpy.data.objects:
    if o.type != 'MESH': continue
    o.data.calc_loop_triangles(); tris += len(o.data.loop_triangles)
    if o.data.shape_keys: morphs.update(k.name for k in o.data.shape_keys.key_blocks[1:])
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, WHO + '.blend'))
glb = os.path.join(OUT, WHO + '.glb')
kw = dict(filepath=glb, export_format='GLB', export_morph=True, export_morph_normal=False, export_skins=True, export_animations=False, export_yup=True)
try: bpy.ops.export_scene.gltf(**kw, export_vertex_color='ACTIVE')
except TypeError: bpy.ops.export_scene.gltf(**kw)
info = {'name': WHO, 'builder': 'projects/ep50-deck-the-halls/chars/v4/build_pets_v4.py', 'triangles': tris, 'bones': len(BONES), 'bonesList': sorted(BONES),
        'morphs': sorted(morphs), 'bytes': os.path.getsize(glb), 'licence': 'Own geometry made by this project; no third-party assets.'}
json.dump(info, open(os.path.join(OUT, WHO + '.info.json'), 'w', encoding='utf-8'), indent=1)
print('BUILT', WHO, tris, 'tris', len(BONES), 'bones', len(morphs), 'morphs', os.path.getsize(glb))


