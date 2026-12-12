# Ep 52 v2 pets: Pepper (puppy) and Snowdrop (kitten), rebuilt soft and alive. Own geometry, no third-party assets.
# Same skeleton, bone names, morph names, height and rest pose as the ep 45 v5 builder (client/src/engine/Nick6.js posePets works unchanged).
#   blender --background --python-exit-code 1 --python build_pet.py -- <spec.json> <outDir>
# Character frame: x = the pet's left, y = up, z = front. Metres.
import bpy, bmesh, json, math, os, sys
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:]
SPEC = json.load(open(argv[0], encoding='utf-8'))
OUT = os.path.abspath(argv[1]); os.makedirs(OUT, exist_ok=True)
H = SPEC['height']; ANIMAL = SPEC['animal']; COL = SPEC['colors']
PUP = ANIMAL == 'puppy'; KIT = ANIMAL == 'kitten'
HEAD_H = H * SPEC.get('headRatio', 0.45)
SIDES = {'Left': 1, 'Right': -1}

def B(p): return Vector((p[0], -p[2], p[1]))
def C(v): return Vector((v.x, v.z, -v.y))   # blender -> character frame
def lerp(a, b, t): return a + (b - a) * t
def smooth(t): t = max(0.0, min(1.0, t)); return t * t * (3 - 2 * t)

bpy.ops.wm.read_factory_settings(use_empty=True)

def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c] + [1]

MATS = {}
def mat(name, hexcol, rough=0.9, spec=0.25):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = srgb(hexcol)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = 0.0          # unset metallic = full metal in the engine: always explicit
    if 'Specular IOR Level' in b.inputs: b.inputs['Specular IOR Level'].default_value = spec
    MATS[name] = m; return m

def new_object(name, bm, material, smooth_shade=True):
    me = bpy.data.meshes.new('m_' + name); bm.to_mesh(me); bm.free()
    if smooth_shade:
        for p in me.polygons: p.use_smooth = True
    me.materials.append(material)
    o = bpy.data.objects.new('m_' + name, me); bpy.context.collection.objects.link(o)
    return o

def add_ellipsoid(bm, c, r, seg=32, rings=20, tilt=0.0):
    ret = bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=1.0)
    t = math.radians(tilt)
    for v in ret['verts']:
        x, y, z = v.co.x * r[0], v.co.z * r[1], -v.co.y * r[2]
        x, y = x * math.cos(t) - y * math.sin(t), x * math.sin(t) + y * math.cos(t)
        v.co = B((c[0] + x, c[1] + y, c[2] + z))

def add_capsule(bm, a, b, ra, rb, seg=20):
    a, b = Vector(a), Vector(b)
    n = max(3, int((b - a).length / (min(ra, rb) * 0.35)) + 1)
    for i in range(n):
        k = i / (n - 1); r = ra + (rb - ra) * k
        add_ellipsoid(bm, a.lerp(b, k), (r, r, r), seg=seg, rings=12)

KEEP_SCALE = 0.5
def blob(name, material, shapes, voxel, keep=0.3, smooth_it=6, factor=0.6):
    bm = bmesh.new()
    for s in shapes:
        if s[0] == 'e': add_ellipsoid(bm, s[1], s[2], tilt=(s[3] if len(s) > 3 else 0.0))
        else: add_capsule(bm, *s[1:])
    o = new_object(name, bm, material)
    bpy.context.view_layer.objects.active = o
    rm = o.modifiers.new('remesh', 'REMESH'); rm.mode = 'VOXEL'; rm.voxel_size = voxel; rm.use_smooth_shade = True
    bpy.ops.object.modifier_apply(modifier=rm.name)
    sm = o.modifiers.new('smooth', 'SMOOTH'); sm.factor = factor; sm.iterations = smooth_it
    bpy.ops.object.modifier_apply(modifier=sm.name)
    dec = o.modifiers.new("thin", "DECIMATE"); dec.ratio = keep * KEEP_SCALE
    bpy.ops.object.modifier_apply(modifier=dec.name)
    for p in o.data.polygons: p.use_smooth = True
    return o

# ---------------------------------------------------------------- proportions (identical formulas to the ep 45 v5 builder, so every bone sits where it did)
head_ry = HEAD_H / 2
head_r = (head_ry * SPEC.get('headWide', 1.06), head_ry, head_ry * SPEC.get('headDeep', 0.98))
hx, hy, hz = head_r
BUILD = 1.0
leg_len = H * 0.24
body_rx, body_ry, body_rz = H * 0.165, H * 0.165, H * 0.29
body_y = leg_len + body_ry * 0.72
front_z, rear_z = body_rz * 0.62, -body_rz * 0.62
head_c = (0.0, H - head_ry, body_rz * 0.92)
neck_a = (0.0, body_y + body_ry * 0.35, front_z)
neck_b = (0.0, head_c[1] - head_ry * 0.45, head_c[2] - head_r[2] * 0.30)
limb = H * 0.050
hip_y = body_y; torso_rx = body_rx
HCX, HCY, HCZ = head_c

# ---------------------------------------------------------------- armature
arm_data = bpy.data.armatures.new('rig'); rig = bpy.data.objects.new('rig', arm_data)
bpy.context.collection.objects.link(rig); bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode='EDIT')
BONES = {}
def bone(name, h, t, parent=None):
    e = arm_data.edit_bones.new(name); e.head = B(h); e.tail = B(t)
    if parent: e.parent = arm_data.edit_bones[parent]
    BONES[name] = (Vector(h), Vector(t))
mid_z = (front_z + rear_z) / 2
bone('Hips', (0, body_y, rear_z), (0, body_y, mid_z - 0.02 * H))
bone('Spine', (0, body_y, mid_z - 0.02 * H), (0, body_y, mid_z + 0.06 * H), 'Hips')
bone('Chest', (0, body_y, mid_z + 0.06 * H), neck_a, 'Spine')
bone('Neck', neck_a, neck_b, 'Chest')
bone('Head', neck_b, (0, H, HCZ), 'Neck')
LEGS = {}
for side, m in SIDES.items():
    s1 = side[0]
    for kind, z, up_name, low_name, paw_name, parent, bend in (
            ('front', front_z, 'FrontLeg', 'FrontLwr', 'FrontPaw', 'Chest', 0.012),
            ('rear', rear_z, 'RearUpr', 'RearLwr', 'RearPaw', 'Hips', -0.018)):
        top = (m * body_rx * 0.62, body_y - body_ry * 0.15, z)
        knee = (m * body_rx * 0.66, (body_y - body_ry * 0.15) * 0.52, z + bend * H)
        paw = (m * body_rx * 0.66, 0.045 * H, z)
        toe = (m * body_rx * 0.66, 0.028 * H, z + 0.07 * H)
        bone(up_name + s1, top, knee, parent); bone(low_name + s1, knee, paw, up_name + s1); bone(paw_name + s1, paw, toe, low_name + s1)
        LEGS[(side, kind)] = (top, knee, paw, up_name + s1, low_name + s1, paw_name + s1, parent)
ez = HCZ
EARS = []
if PUP:
    for side, m in SIDES.items():
        EARS.append(('Ear' + side[0], (m * hx * 0.82, HCY + hy * 0.55, ez), (m * hx * 1.12, HCY - hy * 0.40, ez), m))
else:
    for side, m in SIDES.items():
        EARS.append(('Ear' + side[0], (m * hx * 0.55, HCY + hy * 0.72, ez), (m * hx * 0.80, HCY + hy * 1.35, ez), m))
for name, base, tip, _ in EARS: bone(name, base, tip, 'Head')
start = (0, body_y + body_ry * 0.30, -body_rz * 0.92)
shape = [(0.19, 0.75), (0.69, 1.00)] if PUP else [(-0.11, 0.95), (0.44, 1.45), (1.14, 1.25)]
TAIL = [start] + [(0, start[1] + u * hip_y, start[2] - back * torso_rx) for u, back in shape]
for i in range(len(TAIL) - 1):
    bone(f'Tail{i + 1}', TAIL[i], TAIL[i + 1], 'Hips' if i == 0 else f'Tail{i}')
bpy.ops.object.mode_set(mode='OBJECT')

# ---------------------------------------------------------------- skinning
def seg_dist(p, name):
    a, b = BONES[name]; ab = b - a
    k = max(0.0, min(1.0, (p - a).dot(ab) / ab.length_squared))
    return (p - (a + ab * k)).length

def skin(obj, bones, power=6.0):
    groups = {n: obj.vertex_groups.new(name=n) for n in bones}
    for v in obj.data.vertices:
        p = C(v.co)
        ds = sorted((max(seg_dist(p, n), 1e-4), n) for n in bones)[:3]
        base = ds[0][0]
        ws = [((base / d) ** power, n) for d, n in ds]
        total = sum(w for w, _ in ws)
        for w, n in ws:
            if w / total > 0.01: groups[n].add([v.index], w / total, 'REPLACE')
    obj.parent = rig
    md = obj.modifiers.new('rig', 'ARMATURE'); md.object = rig
    obj['_bones'] = bones; obj['_power'] = power

def rigid(obj, bone_name): skin(obj, [bone_name])

SUBDIV = 6
def shell(src, name, material, mask, off=0.0016, ramp=0.006, min_off=0.0004):
    """A colour patch that follows the surface of `src`: the faces where mask(p) > 0 (p in character frame, metres),
    lifted a hair along the normal (more inside, almost none at the border) and skinned like the source. Gives organic patch edges."""
    bm = bmesh.new(); bm.from_mesh(src.data)
    for _ in range(SUBDIV):   # refine only along the patch border, so its edge is smooth and the interior stays light
        sg = {v: mask(C(v.co)) > 0 for v in bm.verts}
        ed = [e for e in bm.edges if sg[e.verts[0]] != sg[e.verts[1]]]
        if not ed: break
        bmesh.ops.subdivide_edges(bm, edges=ed, cuts=1, use_grid_fill=True)
        bm.verts.ensure_lookup_table()
    mv = {v: mask(C(v.co)) for v in bm.verts}
    kill = [f for f in bm.faces if any(mv[v] <= 0 for v in f.verts)]
    bmesh.ops.delete(bm, geom=kill, context='FACES')
    for v in [v for v in bm.verts if not v.link_faces]: bm.verts.remove(v)
    bm.normal_update()
    for v in bm.verts:
        k = min(1.0, max(0.0, mv[v]) / ramp)
        v.co += v.normal * (min_off + (off - min_off) * k)
    if not bm.faces: bm.free(); return None
    o = new_object(name, bm, material)
    skin(o, list(src['_bones']), src['_power'])
    return o

def tuft(name, material, base, direction, length, radius, bone_name, curl=0.0, seg=10, rings=6, taper=0.72):
    """A soft teardrop of fur: round at the root (buried in the body), tapering to a gentle point."""
    d = Vector(direction).normalized()
    rot = Vector((0, 0, 1)).rotation_difference(d)
    perp = (rot @ Vector((1, 0, 0)))
    bm = bmesh.new(); ret = bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=1.0)
    for v in ret['verts']:
        lz = v.co.z; t = (lz + 1) / 2
        rad = radius * (1 - taper * t * t)
        local = Vector((v.co.x * rad, v.co.y * rad * 0.82, t * length))
        p = Vector(base) + rot @ local + perp * (curl * length * t * t)
        v.co = B(p)
    o = new_object(name, bm, material)
    rigid(o, bone_name); return o

def ball(name, material, c, r, bone_name='Head', tilt=0.0, seg=20, rings=12):
    bm = bmesh.new(); add_ellipsoid(bm, c, r, seg=seg, rings=rings, tilt=tilt)
    o = new_object(name, bm, material); rigid(o, bone_name); return o

V = H * 0.0058  # voxel
cream = mat('cream', COL['muzzle'], 0.92)
base_m = mat('skin', COL['skin'], 0.92)
paw_pad_m = mat('pawPad', '#f29aa8', 0.7)

# ---------------------------------------------------------------- body (one chubby soft form)
b_shapes = [('e', (0, body_y - body_ry * 0.05, 0), (body_rx * 1.10, body_ry * 1.08, body_rz * 1.02)),
            ('e', (0, body_y + body_ry * 0.02, front_z * 0.78), (body_rx * 1.06, body_ry * 1.06, body_rz * 0.46)),
            ('e', (0, body_y - body_ry * 0.02, rear_z * 0.80), (body_rx * 1.14, body_ry * 1.12, body_rz * 0.46))]
body = blob('body', base_m, b_shapes, V, keep=0.2)
skin(body, ['Hips', 'Spine', 'Chest'], power=4)
neck = blob('neck', base_m, [('c', (0, body_y + body_ry * 0.15, front_z * 0.8), neck_b, body_rx * 0.78, hx * 0.58)], V, keep=0.2)
skin(neck, ['Chest', 'Neck', 'Head'])

# ---------------------------------------------------------------- legs and chubby paws
sock_m = mat('sock', COL['shoes'], 0.92)
SOCK_H = H * (0.115 if PUP else 0.10)
stripe_m = mat('stripe', COL.get('stripe', COL['skin']), 0.92)
for (side, kind), (top, knee, paw, up_n, low_n, paw_n, parent) in LEGS.items():
    m = SIDES[side]
    k1, k2 = (1.45, 1.05) if kind == 'front' else (1.55, 1.05)
    shapes = [('c', top, knee, limb * k1, limb * 1.12), ('c', knee, paw, limb * 1.12, limb * 1.02)]
    if kind == 'rear':   # a round haunch
        shapes.append(('e', (m * body_rx * 0.80, body_y - body_ry * 0.10, rear_z + 0.012 * H), (body_rx * 0.46, body_ry * 0.80, body_rz * 0.34)))
    else:                # a soft shoulder
        shapes.append(('e', (m * body_rx * 0.74, body_y - body_ry * 0.12, front_z), (body_rx * 0.42, body_ry * 0.72, body_rz * 0.28)))
    leg = blob(side + kind + 'leg', base_m, shapes, V, keep=0.22)
    skin(leg, [parent, up_n, low_n])
    shell(leg, side + kind + 'sock', sock_m, lambda p, SH=SOCK_H: (SH + 0.008 * math.sin(p.x * 120 + p.z * 90)) - p.y, off=0.0014, ramp=0.008)
    if KIT and kind == 'front':   # one soft stripe above the sock
        shell(leg, side + kind + 'lstripe', stripe_m, lambda p, SH=SOCK_H: 0.0075 - abs(p.y - (SH + 0.032 * H)), off=0.0012, ramp=0.004)
    # chubby paw: a wide soft foot with three toe bumps and a hinted pad
    px, py, pz = paw[0], 0.034 * H, paw[2] + 0.014 * H
    foot = blob(side + kind + 'paw', sock_m, [('e', (px, py, pz), (limb * 1.42, 0.036 * H, limb * 1.55)),
                                              ('e', (px, py + 0.01 * H, pz - 0.012 * H), (limb * 1.25, 0.04 * H, limb * 1.25))], V * 0.55, keep=0.3, smooth_it=4)
    rigid(foot, paw_n)
    for i, dx in enumerate((-1, 0, 1)):
        toe = ball(f'{side}{kind}toe{i}', sock_m, (px + dx * limb * 0.62, py - 0.004 * H, pz + limb * (1.38 - 0.18 * abs(dx))), (limb * 0.42, limb * 0.40, limb * 0.46), paw_n, seg=14, rings=9)
    ball(f'{side}{kind}pad', paw_pad_m, (px, 0.006 * H, pz + limb * 0.35), (limb * 0.85, 0.0045 * H, limb * 0.95), paw_n, seg=14, rings=8)

# ---------------------------------------------------------------- patches and markings on the body
def ell(p, cx, cy, cz, rx, ry, rz):   # 1 at the centre, 0 at the edge
    return 1 - math.sqrt(((p.x - cx) / rx) ** 2 + ((p.y - cy) / ry) ** 2 + ((p.z - cz) / rz) ** 2)

def belly_mask(p):
    line = body_y - body_ry * 0.28 + 0.010 * math.sin(p.z * 42 + 1.0)
    return (line - p.y) * 0.9 if abs(p.x) < body_rx * 1.4 else -1
def bib_mask(p):
    return ell(p, 0, body_y - 0.01 * H, front_z + body_rz * 0.50, body_rx * 0.95, body_ry * 1.35, body_rz * 0.62) * 0.05
shell(body, 'belly', cream, lambda p: max(belly_mask(p), bib_mask(p)), off=0.0016, ramp=0.008)
shell(neck, 'neckbib', cream, lambda p: (0.035 - math.hypot(p.x * 1.1, p.y - (neck_a[1] + 0.02)) * 0.9) if p.z > neck_a[2] else -1, off=0.0016, ramp=0.008)
if PUP:
    sad = mat('saddle', COL['saddle'], 0.92)
    shell(body, 'saddle', sad, lambda p: ell(p, 0.012, body_y + body_ry * 0.45, -0.012, body_rx * 0.95, body_ry * 0.95, body_rz * 0.62) * 0.06 + 0.004 * math.sin(p.z * 60) , off=0.0016, ramp=0.008)
else:
    for i, zc in enumerate((-0.020, 0.030, 0.080, 0.125)):   # soft tabby bands over the back
        zc = zc * (H / 0.46)
        shell(body, f'bstripe{i}', stripe_m, lambda p, zc=zc: (0.0085 * (1 - 0.2 * i) - abs(p.z - zc - 0.20 * (p.y - body_y) * 0.0)) if p.y > body_y - body_ry * 0.1 else -1, off=0.0016, ramp=0.004)

# ---------------------------------------------------------------- head: skull, muzzle, soft markings
head_shapes = []
bm = bmesh.new(); add_ellipsoid(bm, head_c, head_r, seg=64, rings=48)
head = new_object('head', bm, base_m); rigid(head, 'Head'); head['_bones'] = ['Head']; head['_power'] = 6.0
head_shapes.append((head_c, head_r))
if PUP:
    mz = ((0, HCY - hy * 0.40, HCZ + hz * 0.80), (hx * 0.52 * SPEC.get('muzzleK', 1.0), hy * 0.37 * SPEC.get('muzzleK', 1.0), hz * 0.50 * SPEC.get('muzzleK', 1.0)))
    parts = [mz]
else:  # two round whisker pads side by side and a small chin
    mz = ((0, HCY - hy * 0.40, HCZ + hz * 0.78), (hx * 0.40 * SPEC.get('muzzleK', 1.0), hy * 0.25 * SPEC.get('muzzleK', 1.0), hz * 0.30 * SPEC.get('muzzleK', 1.0)))
    parts = [((hx * 0.19, HCY - hy * 0.42, HCZ + hz * 0.80), (hx * 0.24, hy * 0.20, hz * 0.26)),
             ((-hx * 0.19, HCY - hy * 0.42, HCZ + hz * 0.80), (hx * 0.24, hy * 0.20, hz * 0.26))]
for i, (c_, r_) in enumerate(parts):
    bm = bmesh.new(); add_ellipsoid(bm, c_, r_, seg=48, rings=32)
    rigid(new_object(f'muzzle{i}', bm, cream), 'Head')
    head_shapes.append((c_, r_))
muzzle = mz

def surface_z(x, y, lift=0.0):
    best = None
    for c, r in head_shapes:
        q = 1 - ((x - c[0]) / r[0]) ** 2 - ((y - c[1]) / r[1]) ** 2
        if q > 0:
            z = c[2] + r[2] * math.sqrt(q)
            best = z if best is None else max(best, z)
    return (best if best is not None else HCZ) + lift

def decal(name, material, cx, cy, rx, ry, lift, dome=0.0, rings=7, seg=40, shape=None):
    shape = shape or (lambda u, v: (cx + u * rx, cy + v * ry))
    pts = [(0.0, 0.0)] + [(k / rings * math.cos(2 * math.pi * i / seg), k / rings * math.sin(2 * math.pi * i / seg)) for k in range(1, rings + 1) for i in range(seg)]
    def place(f):
        out = []
        for u, v in pts:
            x, y = f(u, v)
            out.append(B((x, y, surface_z(x, y, lift + dome * max(0.0, 1 - u * u - v * v)))))
        return out
    faces = [(0, 1 + i, 1 + (i + 1) % seg) for i in range(seg)]
    for k in range(1, rings):
        a, b = 1 + (k - 1) * seg, 1 + k * seg
        faces += [(a + i, b + i, b + (i + 1) % seg, a + (i + 1) % seg) for i in range(seg)]
    me = bpy.data.meshes.new(name); me.from_pydata(place(shape), [], faces); me.update()
    for p in me.polygons: p.use_smooth = True
    me.materials.append(material)
    o = bpy.data.objects.new('m_' + name, me); bpy.context.collection.objects.link(o)
    return o, place

def shape_keys(obj, place, variants):
    obj.shape_key_add(name='Basis', from_mix=False)
    for name, f in variants.items():
        k = obj.shape_key_add(name=name, from_mix=False)
        for i, co in enumerate(place(f)): k.data[i].co = co
        k.value = 0.0

eye_dx = hx * SPEC.get('eyeGap', 0.38)
eye_y = HCY - hy * 0.02
eye_rx, eye_ry = hx * 0.185 * SPEC.get('eyeSize', 1.0), hy * 0.235 * SPEC.get('eyeSize', 1.0)
lid_y = -0.35

# head colour patches (shells on the skull)
front = lambda p: p.z > HCZ - 0.01
if PUP:
    pm = mat('patch', COL['patch'], 0.92)
    ex = eye_dx   # character's left eye (+x): a brown patch over the eye and up to the ear
    shell(head, 'eyepatch', pm, lambda p: (ell(p, ex * 1.12, eye_y + hy * 0.12, HCZ + hz * 0.5, eye_rx * 2.3, eye_ry * 2.1, hz * 1.1) * 0.05 if p.z > HCZ - 0.02 else -1), off=0.0014, ramp=0.006)
    # cream blaze between the eyes down to the muzzle
    shell(head, 'blaze', cream, lambda p: ((0.030 * (0.5 + 0.9 * smooth((p.y - (HCY - hy * 0.1)) / (hy * 0.7))) * hx / 0.14) - abs(p.x) + 0.003 * math.sin(p.y * 90)) * 0.7 if (p.z > HCZ + hz * 0.1 and p.y > HCY - hy * 0.12) else -1, off=0.0016, ramp=0.006)
else:
    sm_ = stripe_m
    for i, x0 in enumerate((-0.30, 0.0, 0.30)):   # forehead tabby stripes
        shell(head, f'fstripe{i}', sm_, lambda p, x0=x0, i=i: (0.0048 * (1.25 if i == 1 else 1.0) * (1 - 0.7 * smooth((p.y - (HCY + hy * 0.35)) / (hy * 0.62))) - abs(p.x - x0 * hx * (1 + 0.5 * (p.y - HCY) / hy * 0.0) - x0 * 0.12 * (p.y - HCY) / hy * hx)) if (p.y > HCY + hy * 0.33 and p.z > HCZ - hz * 0.1) else -1, off=0.0014, ramp=0.0035)
    for side, m in SIDES.items():   # two cheek stripes
        for j, dy in enumerate((-0.10, -0.30)):
            shell(head, f'{side}cstripe{j}', sm_, lambda p, m=m, dy=dy: (0.0042 - abs((p.y - (HCY + dy * hy)) - (p.x * m - hx * 0.78) * -0.45)) if (p.x * m > hx * 0.76 and p.z > HCZ - hz * 0.55 and p.z < HCZ + hz * 0.45) else -1, off=0.0012, ramp=0.003)

# fur: cheek fluff, forehead tuft
fluff_m = cream
for side, m in SIDES.items():
    rows = ((-0.30, 0.50, 1.0), (-0.45, 0.42, 0.9), (-0.60, 0.30, 0.8)) if PUP else ((-0.28, 0.46, 0.9), (-0.42, 0.36, 0.8), (-0.56, 0.24, 0.65))
    for j, (dy, dz, s) in enumerate(rows):
        base = (m * hx * 0.80, HCY + dy * hy, HCZ + hz * (dz - 0.2))
        tuft(f'{side}cheek{j}', fluff_m, base, (m * 0.80, -0.45, -0.25 - 0.1 * j), hx * 0.26 * s, hx * 0.15 * s, 'Head', curl=0.10 * m, taper=0.5)
if PUP:
    tuft('crown', base_m, (0.0, HCY + hy * 0.92, HCZ - hz * 0.10), (0.18, 0.55, 0.55), hx * 0.32, hx * 0.12, 'Head', curl=0.2)
    tuft('crown2', base_m, (hx * 0.14, HCY + hy * 0.90, HCZ - hz * 0.05), (0.55, 0.45, 0.50), hx * 0.25, hx * 0.10, 'Head', curl=0.2)
else:
    tuft('crown', stripe_m, (0.0, HCY + hy * 0.93, HCZ + hz * 0.10), (0.1, 0.45, 0.8), hx * 0.24, hx * 0.09, 'Head', curl=0.2)

# eyes
for side, m in SIDES.items():
    ex = m * eye_dx
    layers = [('white', mat('eyeWhite', '#efe3d3' if PUP else '#f6f4ee', 0.25), 0, 0, 1.0, 1.0, 0.0022),
              ('iris', mat('iris', COL.get('eyes', '#4a2c17'), 0.18), -m * 0.04, -0.03, 0.94 if PUP else 0.90, 0.95 if PUP else 0.92, 0.0042),
              ('iris2', mat('iris2', '#c98a45' if PUP else '#b6e08a', 0.2), -m * 0.04, -0.36, 0.66, 0.34, 0.0078),
              ('pupil', mat('pupil', '#0d0705', 0.12), -m * 0.04, -0.03, 0.54, 0.58, 0.0098),
              ('glint', mat('glint', '#ffffff', 0.08), 0.26, 0.34, 0.24 * SPEC.get('glintK', 1.0), 0.22 * SPEC.get('glintK', 1.0), 0.0125),
              ('glint2', mat('glint', '#ffffff', 0.08), -0.28, -0.40, 0.11 * SPEC.get('glintK', 1.0), 0.10 * SPEC.get('glintK', 1.0), 0.0125)]
    for part, material, ox, oy, sx, sy, lift in layers:
        cx, cy, rx, ry = ex + ox * eye_rx, eye_y + oy * eye_ry, eye_rx * sx, eye_ry * sy
        o, place = decal(f'{side}Eye_{part}', material, cx, cy, rx, ry, lift * H, dome=0.004 * H if part == 'white' else (0.001 * H if part == 'iris2' else 0.003 * H))
        def squash(k, oy=oy, sy=sy, cx=cx, rx=rx, ex=ex):
            def f(u, v):
                y_open = eye_y + (oy + v * sy) * eye_ry
                x = cx + u * rx
                lid = eye_y + eye_ry * (lid_y + 0.28 * (1 - ((x - ex) / eye_rx) ** 2)) + v * sy * eye_ry * 0.07
                return (x, y_open * (1 - k) + lid * k)
            return f
        wide = lambda u, v, ex=ex, ox=ox, oy=oy, sx=sx, sy=sy: (ex + (ox + u * sx) * eye_rx * 1.10, eye_y + (oy + v * sy) * eye_ry * 1.14)
        shape_keys(o, place, {f'eyeBlink{side}': squash(1.0), f'eyeSquint{side}': squash(0.4), f'eyeWide{side}': wide})
        rigid(o, 'Head')
    def lash(u, v, ex=ex, m=m):
        x = ex + u * eye_rx * 1.06
        return (x, eye_y + eye_ry * (1.02 * math.sqrt(max(0.0, 1 - (u * 0.94) ** 2))) + v * hy * 0.018)
    o, place = decal(f'{side}Lash', mat('lash', '#2b1a10' if PUP else '#3a3340', 0.6), ex, eye_y, 0, 0, 0.0085 * H, rings=3, shape=lash)
    def closed_lash(u, v, ex=ex):
        x = ex + u * eye_rx * 1.06
        return (x, eye_y + eye_ry * (lid_y + 0.28 * (1 - (u * 1.06) ** 2)) + v * hy * 0.022)
    shape_keys(o, place, {f'eyeBlink{side}': closed_lash, f'eyeWide{side}': lambda u, v, f=lash: (f(u, v)[0], f(u, v)[1] + eye_ry * 0.14)})
    rigid(o, 'Head')
    # brows: little round spots (a dog's eyebrow dots; a faint tabby mark on the kitten)
    def brow(u, v, inner=0.0, outer=0.0, lift_all=0.0, ex=ex, m=m):
        x = ex + u * eye_rx * (0.55 if PUP else 0.80)
        toward_in = max(0.0, -u * m); toward_out = max(0.0, u * m)
        thick = 0.075 if PUP else 0.030
        y = eye_y + eye_ry * 1.58 + hy * 0.035 * (1 - u * u) + v * hy * thick * (1 - 0.3 * u * u)
        return (x, y + hy * (inner * toward_in + outer * toward_out + lift_all))
    o, place = decal(f'{side}Brow', mat('brow', COL.get('brow', '#8a5630'), 0.8), ex, eye_y, 0, 0, 0.006 * H, rings=3, shape=brow)
    shape_keys(o, place, {'browInnerUp': lambda u, v, f=brow: f(u, v, inner=0.16, lift_all=0.03),
                          f'browDown{side}': lambda u, v, f=brow: f(u, v, inner=-0.11, lift_all=-0.04),
                          f'browOuterUp{side}': lambda u, v, f=brow: f(u, v, outer=0.13)})
    rigid(o, 'Head')
    cheek_y = HCY - hy * 0.36
    o, place = decal(f'{side}Cheek', mat('cheek', COL.get('cheek', '#ff9d9d'), 0.9), m * hx * 0.66, cheek_y, hx * 0.12 * SPEC.get('cheekK', 1.0), hy * 0.078 * SPEC.get('cheekK', 1.0), 0.0012 * H)
    shape_keys(o, place, {f'cheekSquint{side}': lambda u, v, m=m: (m * hx * 0.66 + u * hx * 0.15, cheek_y + hy * 0.05 + v * hy * 0.10)})
    rigid(o, 'Head')

# nose, philtrum, mouth
nose_w, nose_h = (hx * 0.17, hy * 0.100) if PUP else (hx * 0.095, hy * 0.060)
ny = muzzle[0][1] + muzzle[1][1] * (0.50 if PUP else 0.62)
o, _ = decal('nose', mat('nose', COL['nose'], 0.35, 0.5), 0, ny, nose_w, nose_h, 0.004 * H, dome=0.018 * H if PUP else 0.012 * H); rigid(o, 'Head')
o, _ = decal('noseglint', mat('glint', '#ffffff', 0.08, 0.6), -nose_w * 0.32, ny + nose_h * 0.34, nose_w * 0.22, nose_h * 0.20, 0.0215 * H if PUP else 0.0165 * H); rigid(o, 'Head')
mouth_y = muzzle[0][1] - muzzle[1][1] * (0.26 if PUP else 0.30)
dark_line = mat('philtrum', '#4b2a2a' if PUP else '#a8606d', 0.6)
o, _ = decal('philtrum', dark_line, 0, (ny - nose_h + mouth_y) / 2, H * 0.0045, (ny - nose_h - mouth_y) / 2, 0.005 * H, rings=3, seg=16); rigid(o, 'Head')
for side, m in SIDES.items():   # whisker dots
    for i, (dx, dy) in enumerate(((0.55, 0.06), (0.70, -0.02), (0.50, -0.10))):
        px, py = m * muzzle[1][0] * dx * (1.0 if PUP else 1.15), muzzle[0][1] + muzzle[1][1] * dy
        o, _ = decal(f'{side}wdot{i}', mat('wdot', '#5a3a30' if PUP else '#8d7f88', 0.8), px, py, H * 0.0042, H * 0.0042, 0.006 * H, rings=2, seg=12); rigid(o, 'Head')
mw = hx * (0.22 if PUP else 0.19)
thin = hy * 0.018
def mouth(width=1.0, top=0.0, bottom=0.0, corner_l=0.07, corner_r=0.07, inner=1.0):
    def f(u, v):
        x = u * mw * width * inner
        corner = corner_l if u > 0 else corner_r
        base = mouth_y + hy * corner * (u * u)
        edge = max(0.0, 1 - u * u * 0.85)
        half = (thin + hy * (top if v >= 0 else bottom) * edge) * inner
        return (x, base + v * half)
    return f
MOUTH = {'jawOpen': (0.86, 0.01, 0.17, 0.04, 0.04), 'viseme_aa': (0.92, 0.04, 0.14, 0.04, 0.04), 'viseme_E': (1.14, 0.03, 0.07, 0.07, 0.07),
         'viseme_I': (1.20, 0.015, 0.045, 0.08, 0.08), 'viseme_O': (0.55, 0.075, 0.12, 0.0, 0.0), 'viseme_U': (0.40, 0.045, 0.07, 0.0, 0.0),
         'viseme_PP': (0.82, 0.0, 0.0, 0.01, 0.01), 'viseme_FF': (0.90, 0.015, 0.025, 0.03, 0.03), 'viseme_TH': (0.90, 0.02, 0.055, 0.03, 0.03),
         'viseme_kk': (0.90, 0.025, 0.065, 0.04, 0.04), 'viseme_nn': (0.85, 0.01, 0.04, 0.04, 0.04),
         'mouthSmileLeft': (1.18, 0.0, 0.035, 0.17, 0.05), 'mouthSmileRight': (1.18, 0.0, 0.035, 0.05, 0.17),
         'mouthFrownLeft': (0.92, 0.0, 0.0, -0.11, 0.05), 'mouthFrownRight': (0.92, 0.0, 0.0, 0.05, -0.11)}
for part, material, inner, lift in [('lips', mat('lips', '#6b3a38' if PUP else '#b4535f', 0.5), 1.0, 0.0050), ('inside', mat('mouthInside', '#5c1f24', 0.9), 0.80, 0.0064)]:
    o, place = decal('mouth_' + part, material, 0, mouth_y, 0, 0, lift * H, rings=6, shape=mouth(inner=inner))
    shape_keys(o, place, {n: mouth(*p, inner=inner) for n, p in MOUTH.items()}); rigid(o, 'Head')
def tongue(open_):
    def f(u, v): return (u * mw * 0.5 * min(1.0, open_ * 8 + 0.02), mouth_y - hy * open_ * 0.45 + v * hy * max(0.001, open_ * 0.34))
    return f
o, place = decal('mouth_tongue', mat('tongue', '#ee7f8a', 0.6), 0, mouth_y, 0, 0, 0.0070 * H, rings=4, shape=tongue(0.0))
shape_keys(o, place, {n: tongue(MOUTH[n][2]) for n in ('jawOpen', 'viseme_aa', 'viseme_O', 'viseme_E')}); rigid(o, 'Head')

# whiskers (kitten): a few fine curved hairs from the pads
if KIT:
    wm_ = mat('whisker', '#f4eff2', 0.6)
    for side, m in SIDES.items():
        for i, (dy, dz) in enumerate(((0.05, 0.10), (-0.01, 0.0), (-0.07, -0.10))):
            p0 = Vector((m * hx * 0.26, muzzle[0][1] + hy * dy, surface_z(m * hx * 0.26, muzzle[0][1] + hy * dy) - 0.004 * H))
            pts = [p0 + Vector((m * hx * 0.28 * t, hy * (dz * t + 0.05 * (1 - (1 - t) ** 2) * -1), -hz * 0.10 * t * t)) for t in (0.0, 0.35, 0.7, 1.0)]
            for k in range(3):
                a, b = pts[k], pts[k + 1]
                bm = bmesh.new()
                ret = bmesh.ops.create_cone(bm, cap_ends=True, segments=6, radius1=H * (0.0030 - 0.0007 * k), radius2=H * (0.0030 - 0.0007 * (k + 1)), depth=(b - a).length)
                rot = Vector((0, 0, 1)).rotation_difference(B(b) - B(a)); mid = B(a.lerp(b, 0.5))
                for v in ret['verts']: v.co = rot @ v.co + mid
                rigid(new_object(f'{side}wh{i}_{k}', bm, wm_), 'Head')

# ---------------------------------------------------------------- ears
ear_m = mat('earOuter', COL['ears'], 0.92)
for name, base, tip, m in EARS:
    base, tip = Vector(base), Vector(tip)
    if PUP:
        shapes = []
        N = 16
        for i in range(N):
            t = i / (N - 1)
            c = base.lerp(tip, t); c.x += m * hx * (0.07 * t * t + 0.03 * math.sin(t * math.pi))
            wid = hz * (0.34 + 0.46 * math.sin(min(1.0, t * 0.9 + 0.12) * math.pi * 0.62) ) * (1 - 0.18 * t * t)
            seg_len = (tip - base).length / N * 2.6
            shapes.append(('e', (c.x, c.y, c.z + hz * 0.06 * t), (hx * (0.20 - 0.05 * t), seg_len, wid), m * -14))
        eb = blob(name + 'mesh', ear_m, shapes, V * 0.6, keep=0.12, smooth_it=10)
        rigid(eb, name)
        # a soft darker rim (lighter inner shading) is carried by the next tuft rows
        for j in range(3):
            tuft(f'{name}fringe{j}', ear_m, tuple(base.lerp(tip, 0.78) + Vector((m * hx * 0.22, 0, hz * (-0.18 + 0.18 * j)))), (m * 0.25, -1, 0.0), hy * 0.26, hx * 0.075, name, curl=0.1)
    else:
        mid = base.lerp(tip, 0.5); half = (tip - base).length / 2 * 1.12
        shapes = []
        N = 14
        for i in range(N):
            t = i / (N - 1)
            c = base.lerp(tip, t)
            wid = hx * (0.40 - 0.31 * t ** 1.3)
            shapes.append(('e', (c.x, c.y, c.z), (wid, half * 2 / N * 2.4, hz * (0.19 - 0.11 * t)), -m * 22))
        eb = blob(name + 'mesh', ear_m, shapes, V * 0.5, keep=0.14, smooth_it=10)
        rigid(eb, name)
        ball(name + 'in', mat('earInner', COL['earInner'], 0.85), (mid[0] - m * hx * 0.01, mid[1] - half * 0.10, mid[2] + hz * 0.095), (hx * 0.20, half * 0.62, hz * 0.07), name, -m * 22)
        for j in range(3):   # white fluff inside the ear
            tuft(f'{name}fluff{j}', cream, (mid[0] + m * hx * (-0.06 + 0.06 * j), mid[1] - half * 0.62 + half * 0.05 * j, mid[2] + hz * 0.085),
                 (m * 0.25 * (j - 1), 0.75, 0.55), half * 0.55, hx * 0.045, name, curl=0.0)

# ---------------------------------------------------------------- tail
tail_pts = [Vector(p) for p in TAIL]
tail_names = [f'Tail{i + 1}' for i in range(len(tail_pts) - 1)]
if PUP:
    radii = [limb * 1.05, limb * 1.12, limb * 1.0]
else:
    radii = [limb * 0.66, limb * 0.60, limb * 0.56, limb * 0.52]
shapes = []
for i in range(len(tail_pts) - 1):
    shapes.append(('c', tuple(tail_pts[i]), tuple(tail_pts[i + 1]), radii[i], radii[i + 1]))
if PUP: shapes.append(('e', tuple(tail_pts[-1] + Vector((0, 0.004 * H, 0))), (limb * 0.95, limb * 1.05, limb * 0.95)))
else: shapes.append(('e', tuple(tail_pts[-1]), (limb * 0.55, limb * 0.55, limb * 0.55)))
tail_m = mat('tail', COL['tail'], 0.92)
tl = blob('tail', tail_m, shapes, V * 0.7, keep=0.35, smooth_it=4)
skin(tl, tail_names, power=4)
tip_m = cream
if PUP:
    shell(tl, 'tailtip', tip_m, lambda p: (p.y - (tail_pts[-1].y - 0.045 * H) + 0.003 * math.sin(p.x * 140 + p.z * 90)), off=0.0016, ramp=0.006)
    pl = tail_pts[-1]
    pf = blob('plume', tail_m, [('c', tuple(pl), tuple(pl + Vector((0, 0.060 * H, -0.075 * H))), limb * 1.25, limb * 0.55),
                                ('c', tuple(pl + Vector((0, 0.010 * H, -0.004 * H))), tuple(pl + Vector((limb * 1.8, 0.050 * H, -0.040 * H))), limb * 0.9, limb * 0.4),
                                ('c', tuple(pl + Vector((0, 0.010 * H, -0.004 * H))), tuple(pl + Vector((-limb * 1.8, 0.050 * H, -0.040 * H))), limb * 0.9, limb * 0.4)], V * 0.6, keep=0.4, smooth_it=4)
    skin(pf, ['Tail2'])
    shell(pf, 'plumetip', tip_m, lambda p: (p.y - (pl.y + 0.022 * H)) + 0.002 * math.sin(p.x * 150), off=0.0016, ramp=0.006)
else:
    shell(tl, 'tailtip', cream, lambda p: (p.y - (tail_pts[-1].y - 0.05 * H)) + 0.0, off=0.0016, ramp=0.006)
    for i, k in enumerate((0.35, 0.55, 0.75)):
        yy = lerp(tail_pts[1].y, tail_pts[-1].y, k)
        shell(tl, f'tstripe{i}', stripe_m, lambda p, yy=yy: 0.0065 - abs(p.y - yy), off=0.0012, ramp=0.003)

# ---------------------------------------------------------------- chest ruff, collar and tag/bell
ruff_m = cream
bz = front_z + body_rz * 0.12
bib = [('e', (0, neck_a[1] + 0.005 * H, bz + 0.005 * H), (hx * 0.46, 0.085 * H, 0.050 * H)),
       ('e', (0, neck_a[1] - 0.045 * H, bz + 0.012 * H), (hx * 0.50, 0.080 * H, 0.052 * H))]
for k, x in enumerate((-0.34, -0.17, 0.0, 0.17, 0.34)):   # a soft scalloped lower edge
    bib.append(('e', (x * hx * 1.1, neck_a[1] - (0.098 + 0.012 * (1 - abs(x) / 0.34)) * H, bz + 0.012 * H - abs(x) * 0.02), (hx * 0.17, 0.040 * H, 0.040 * H)))
bibo = blob('bib', ruff_m, bib, V * 0.7, keep=0.3, smooth_it=3)
skin(bibo, ['Chest', 'Neck'], power=3)

# collar: a real band round the neck, perpendicular to the neck axis
axis = (Vector(neck_b) - Vector(neck_a)).normalized()
ctr = Vector(neck_a).lerp(Vector(neck_b), 0.42)
side_v = Vector((1, 0, 0)); up_v = axis.cross(side_v).normalized()
rad_ = [((C(v.co) - ctr) - axis * (C(v.co) - ctr).dot(axis)).length for v in neck.data.vertices if abs((C(v.co) - ctr).dot(axis)) < 0.005]
rad_.sort(); nr = (rad_[len(rad_) // 2] if rad_ else hx * 0.5) * 0.99
collar_m = mat('collar', COL['accent'], 0.55, 0.35)
cs = []
n = 72
for i in range(n):
    a = i / n * math.tau
    p = ctr + side_v * math.cos(a) * nr * 1.02 + up_v * math.sin(a) * nr * 0.98
    cs.append(p)
shapes = [('e', tuple(cs[i]), (H * 0.0105, H * 0.0105, H * 0.0105)) for i in range(n)]
collar = blob('collar', collar_m, shapes, H * 0.0032, keep=0.35, smooth_it=6)
skin(collar, ['Neck'], power=4)
front_pt = ctr + up_v * -0.0   # the ring's frontmost point
fp = max(cs, key=lambda p: p.z)
gold = mat('gold', '#f2c44a', 0.35, 0.5)
if PUP:   # a round gold tag with a tiny bone shape hinted by a darker dot
    tag = ball('tag', gold, (fp.x, fp.y - H * 0.030, fp.z + H * 0.004), (H * 0.026, H * 0.026, H * 0.007), 'Neck', seg=24, rings=12)
    ball('tagdot', mat('tagdot', '#b8862a', 0.4), (fp.x, fp.y - H * 0.030, fp.z + H * 0.0105), (H * 0.011, H * 0.011, H * 0.002), 'Neck', seg=16, rings=8)
else:     # a round gold bell with a dark slit
    ball('bell', gold, (fp.x, fp.y - H * 0.034, fp.z + H * 0.004), (H * 0.028, H * 0.028, H * 0.028), 'Neck', seg=24, rings=16)
    ball('bellslit', mat('bellslit', '#6b4a14', 0.5), (fp.x, fp.y - H * 0.040, fp.z + H * 0.0305), (H * 0.015, H * 0.0035, H * 0.002), 'Neck', seg=12, rings=6)
    ball('bellshine', mat('glint', '#ffffff', 0.08), (fp.x - H * 0.009, fp.y - H * 0.024, fp.z + H * 0.0275), (H * 0.006, H * 0.005, H * 0.002), 'Neck', seg=10, rings=6)

# ---------------------------------------------------------------- save and export
for o in bpy.data.objects:
    for k in ('_bones', '_power'):
        if k in o: del o[k]
for o in bpy.data.objects:
    if o.type == 'MESH' and not o.data.shape_keys:
        bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free()
tris = 0; morphs = set()
for o in bpy.data.objects:
    if o.type != 'MESH': continue
    o.data.calc_loop_triangles(); tris += len(o.data.loop_triangles)
    if o.data.shape_keys: morphs.update(k.name for k in o.data.shape_keys.key_blocks[1:])
name = SPEC['name']
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, name + '.blend'))
glb = os.path.join(OUT, name + '.glb')
bpy.ops.export_scene.gltf(filepath=glb, export_format='GLB', export_morph=True, export_morph_normal=False, export_skins=True, export_animations=False, export_yup=True)
info = {'name': name, 'label': SPEC.get('label', name), 'kind': 'animal', 'animal': ANIMAL, 'legs': 4, 'wings': False,
        'height': H, 'triangles': tris, 'bones': len(BONES), 'morphs': sorted(morphs), 'bytes': os.path.getsize(glb),
        'builder': 'projects/ep52-jolly-old-saint-nicholas/v6/cast/build_pet.py', 'licence': 'Own geometry made by this project; no third-party assets.'}
json.dump(info, open(os.path.join(OUT, name + '.info.json'), 'w', encoding='utf-8'), indent=1)
big = sorted(((o.name, len(o.data.polygons)) for o in bpy.data.objects if o.type == 'MESH'), key=lambda x: -x[1])[:12]
print('TOP', big)
print('PET BUILT', name, 'tris', tris, 'bones', len(BONES), 'bytes', info['bytes'])
