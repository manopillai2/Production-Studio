# Bunny Meadow cartoon character builder: people and animals from one JSON spec, built entirely from our own geometry
# (no third-party model, so no third-party licence). Output: rigged GLB with Mixamo bone names (engine/MoveMaker.js moves
# work on it), face and mouth shape keys (ARKit / viseme names), a .blend and an info JSON.
#   blender --background --python-exit-code 1 --python build_cartoon.py -- <spec.json> <outDir>
# All positions below are in the CHARACTER frame: x = the character's left, y = up, z = front. Metres.
import bpy, bmesh, json, math, os, sys
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:]
SPEC = json.load(open(argv[0], encoding='utf-8'))
OUT = os.path.abspath(argv[1]); os.makedirs(OUT, exist_ok=True)

H = SPEC['height']
HEAD_H = H * SPEC.get('headRatio', 0.40)     # chin to crown
ANIMAL = SPEC.get('animal')                  # None | 'bunny' | 'puppy' | 'kitten' | 'dragon' | 'pony' | 'unicorn'
QUAD = SPEC.get('body') == 'quad'            # four legs (bone names the studio's four-legged moves already use)
BUILD = SPEC.get('build', 1.0)               # body width
COL = SPEC['colors']

def B(p):  # character frame -> Blender frame (front = -Y)
    return Vector((p[0], -p[2], p[1]))

bpy.ops.wm.read_factory_settings(use_empty=True)

def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c] + [1]

MATS = {}
def mat(name, hexcol, rough=0.75):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = srgb(hexcol)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = 0.0
    MATS[name] = m; return m

def new_object(name, bm, material, smooth=True):
    name = 'm_' + name
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    if smooth:
        for p in me.polygons: p.use_smooth = True
    me.materials.append(material)
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    return o

def add_ellipsoid(bm, c, r, seg=32, rings=20, tilt=0.0):
    """Ellipsoid at c (character frame), radii r=(x,y,z); tilt = degrees about the front axis (for ears)."""
    ret = bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=1.0)
    t = math.radians(tilt)
    for v in ret['verts']:
        x, y, z = v.co.x * r[0], v.co.z * r[1], -v.co.y * r[2]
        x, y = x * math.cos(t) - y * math.sin(t), x * math.sin(t) + y * math.cos(t)
        v.co = B((c[0] + x, c[1] + y, c[2] + z))

def add_capsule(bm, a, b, ra, rb, seg=20):
    """A rounded limb from a to b with radius ra at a and rb at b (a chain of spheres joined by a voxel remesh later)."""
    a, b = Vector(a), Vector(b)
    n = max(3, int((b - a).length / (min(ra, rb) * 0.35)) + 1)
    for i in range(n):
        k = i / (n - 1); r = ra + (rb - ra) * k
        add_ellipsoid(bm, a.lerp(b, k), (r, r, r), seg=seg, rings=12)

def blob(name, material, shapes, voxel, keep=0.35, smooth_it=6):
    if QUAD: keep = min(keep, 0.26)     # one large body: thin a little more to stay within the budget
    """Join primitive shapes into ONE smooth surface: voxel remesh, smooth, thin out."""
    bm = bmesh.new()
    for s in shapes:
        if s[0] == 'e': add_ellipsoid(bm, *s[1:])
        else: add_capsule(bm, *s[1:])
    o = new_object(name, bm, material)
    bpy.context.view_layer.objects.active = o
    rm = o.modifiers.new('remesh', 'REMESH'); rm.mode = 'VOXEL'; rm.voxel_size = voxel; rm.use_smooth_shade = True
    bpy.ops.object.modifier_apply(modifier=rm.name)
    sm = o.modifiers.new('smooth', 'SMOOTH'); sm.factor = 0.6; sm.iterations = smooth_it
    bpy.ops.object.modifier_apply(modifier=sm.name)
    dec = o.modifiers.new('thin', 'DECIMATE'); dec.ratio = keep
    bpy.ops.object.modifier_apply(modifier=dec.name)
    for p in o.data.polygons: p.use_smooth = True
    return o

# ---------------------------------------------------------------- proportions
head_ry = HEAD_H / 2
head_r = (head_ry * SPEC.get('headWide', 1.06), head_ry, head_ry * SPEC.get('headDeep', 0.98))
chin_y = H - HEAD_H
head_c = (0.0, chin_y + head_ry, 0.012 * H)
neck_y = chin_y - 0.005 * H
hip_y = H * SPEC.get('hipRatio', 0.235)
chest_y = hip_y + (neck_y - hip_y) * 0.68
torso_rx = 0.100 * H * BUILD
shoulder_x = torso_rx * 0.92
shoulder_y = neck_y - 0.045 * H
arm_len = (shoulder_y - hip_y) * 0.98
ang = math.radians(38)  # A-pose: arms down and out
def along(p, d, k): return (p[0] + d[0] * k, p[1] + d[1] * k, p[2] + d[2] * k)
leg_x = torso_rx * 0.55
knee_y = hip_y * 0.54
ankle_y = 0.045 * H
limb = 0.036 * H * BUILD * SPEC.get('limbK', 1.0)   # v6 cute: chubbier limbs

SIDES = {'Left': 1, 'Right': -1}
if QUAD:
    leg_len = H * SPEC.get('legRatio', 0.24)
    body_rx, body_ry, body_rz = H * 0.165 * BUILD, H * 0.165 * BUILD, H * 0.29
    body_y = leg_len + body_ry * 0.72
    front_z, rear_z = body_rz * 0.62, -body_rz * 0.62
    head_c = (0.0, H - head_ry, body_rz * 0.92)
    neck_a = (0.0, body_y + body_ry * 0.35, front_z)
    neck_b = (0.0, head_c[1] - head_ry * 0.45, head_c[2] - head_r[2] * 0.30)
    neck_y = neck_b[1] - head_ry * 0.25
    hip_y, chest_y, torso_rx, limb = body_y, body_y, body_rx, H * 0.050 * BUILD
J = {}  # joint positions
for side, m in SIDES.items():
    d = (m * math.sin(ang), -math.cos(ang), 0.0)
    sh = (m * shoulder_x, shoulder_y, 0.0)
    J[side + 'Arm'] = sh
    J[side + 'ForeArm'] = along(sh, d, arm_len * 0.46)
    J[side + 'Hand'] = along(sh, d, arm_len * 0.88)
    J[side + 'Tip'] = along(sh, d, arm_len * 1.12)
    J[side + 'Dir'] = d
    J[side + 'UpLeg'] = (m * leg_x, hip_y, 0.0)
    J[side + 'Leg'] = (m * leg_x * 1.02, knee_y, 0.004 * H)
    J[side + 'Foot'] = (m * leg_x * 1.05, ankle_y, 0.0)
    J[side + 'Toe'] = (m * leg_x * 1.05, ankle_y * 0.55, 0.075 * H)

# ---------------------------------------------------------------- armature
arm_data = bpy.data.armatures.new('rig'); rig = bpy.data.objects.new('rig', arm_data)
bpy.context.collection.objects.link(rig); bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode='EDIT')
BONES = {}  # name -> (head, tail) in character frame
def bone(name, h, t, parent=None):
    e = arm_data.edit_bones.new(name); e.head = B(h); e.tail = B(t)
    if parent: e.parent = arm_data.edit_bones[parent]
    BONES[name] = (Vector(h), Vector(t))

if not QUAD:
    spine_pts = [hip_y, hip_y + (neck_y - hip_y) * 0.22, hip_y + (neck_y - hip_y) * 0.45, chest_y, neck_y, chin_y + 0.03 * H]
    bone('Hips', (0, spine_pts[0], 0), (0, spine_pts[1], 0))
    bone('Spine', (0, spine_pts[1], 0), (0, spine_pts[2], 0), 'Hips')
    bone('Spine1', (0, spine_pts[2], 0), (0, spine_pts[3], 0), 'Spine')
    bone('Spine2', (0, spine_pts[3], 0), (0, spine_pts[4], 0), 'Spine1')
    bone('Neck', (0, spine_pts[4], 0), (0, spine_pts[5], 0), 'Spine2')
    bone('Head', (0, spine_pts[5], 0), (0, H, 0), 'Neck')
    for side, m in SIDES.items():
        bone(side + 'Shoulder', (m * 0.02 * H, shoulder_y, 0), J[side + 'Arm'], 'Spine2')
        bone(side + 'Arm', J[side + 'Arm'], J[side + 'ForeArm'], side + 'Shoulder')
        bone(side + 'ForeArm', J[side + 'ForeArm'], J[side + 'Hand'], side + 'Arm')
        hand_mid = tuple((Vector(J[side + 'Hand']) + Vector(J[side + 'Tip'])) / 2)
        bone(side + 'Hand', J[side + 'Hand'], hand_mid, side + 'ForeArm')
        bone(side + 'HandIndex1', hand_mid, J[side + 'Tip'], side + 'Hand')
        thumb_a = along(J[side + 'Hand'], J[side + 'Dir'], 0.020 * H); thumb_a = (thumb_a[0], thumb_a[1], 0.020 * H)
        thumb_b = along(thumb_a, J[side + 'Dir'], 0.022 * H); thumb_b = (thumb_b[0], thumb_b[1], 0.040 * H)
        J[side + 'ThumbA'], J[side + 'ThumbB'] = thumb_a, thumb_b
        bone(side + 'HandThumb1', thumb_a, thumb_b, side + 'Hand')
        bone(side + 'UpLeg', J[side + 'UpLeg'], J[side + 'Leg'], 'Hips')
        bone(side + 'Leg', J[side + 'Leg'], J[side + 'Foot'], side + 'UpLeg')
        bone(side + 'Foot', J[side + 'Foot'], J[side + 'Toe'], side + 'Leg')
        bone(side + 'ToeBase', J[side + 'Toe'], (J[side + 'Toe'][0], J[side + 'Toe'][1], 0.11 * H), side + 'Foot')
else:
    mid_z = (front_z + rear_z) / 2
    bone('Hips', (0, body_y, rear_z), (0, body_y, mid_z - 0.02 * H))
    bone('Spine', (0, body_y, mid_z - 0.02 * H), (0, body_y, mid_z + 0.06 * H), 'Hips')
    bone('Chest', (0, body_y, mid_z + 0.06 * H), neck_a, 'Spine')
    bone('Neck', neck_a, neck_b, 'Chest')
    bone('Head', neck_b, (0, H, head_c[2]), 'Neck')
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

hx, hy, hz = head_r
EARS = []  # (bone, base, tip, radius_x, radius_z, tilt)
ez = head_c[2] if QUAD else 0.0
if ANIMAL == 'bunny':
    for side, m in SIDES.items():
        EARS.append(('Ear' + side[0], (m * hx * 0.38, head_c[1] + hy * 0.82, ez), (m * hx * 0.60, head_c[1] + hy * 2.05, ez - 0.01 * H), 0.052 * H, 0.026 * H, -m * 11))
elif ANIMAL == 'puppy':
    for side, m in SIDES.items():
        EARS.append(('Ear' + side[0], (m * hx * 0.82, head_c[1] + hy * 0.55, ez), (m * hx * 1.12, head_c[1] - hy * 0.40, ez), 0.058 * H, 0.030 * H, m * 14))
elif ANIMAL in ('pony', 'unicorn', 'dragon'):
    for side, m in SIDES.items():
        EARS.append(('Ear' + side[0], (m * hx * 0.62, head_c[1] + hy * 0.66, head_c[2] - hz * 0.15), (m * hx * 0.92, head_c[1] + hy * 1.22, head_c[2] - hz * 0.2), 0.050 * H, 0.024 * H, -m * 28))
elif ANIMAL == 'kitten':
    for side, m in SIDES.items():
        EARS.append(('Ear' + side[0], (m * hx * 0.55, head_c[1] + hy * 0.72, ez), (m * hx * 0.80, head_c[1] + hy * 1.35, ez), 0.075 * H, 0.028 * H, -m * 24))
for name, base, tip, *_ in EARS: bone(name, base, tip, 'Head')
TAIL = []
if ANIMAL:
    start = (0, hip_y * 1.06, -torso_rx * 0.80) if not QUAD else (0, body_y + body_ry * 0.30, -body_rz * 0.92)
    # offsets from the tail root, in units of the body width: (up as a share of hip height, back)
    shape = {'bunny': [(0.04, 0.40)], 'puppy': [(0.19, 0.75), (0.69, 1.00)], 'kitten': [(-0.11, 0.95), (0.44, 1.45), (1.14, 1.25)],
             'dragon': [(-0.45, 0.95), (-0.75, 1.80), (-0.70, 2.60)], 'pony': [(0.02, 0.55), (-0.30, 0.95), (-0.70, 1.00)],
             'unicorn': [(0.02, 0.55), (-0.30, 0.95), (-0.70, 1.00)]}[ANIMAL]
    pts = [start] + [(0, start[1] + u * hip_y, start[2] - back * torso_rx) for u, back in shape]
    for i in range(len(pts) - 1):
        bone(f'Tail{i + 1}', pts[i], pts[i + 1], 'Hips' if i == 0 else f'Tail{i}')
    TAIL = pts
WINGS = []
if SPEC.get('wings') and not QUAD:
    for side, m in SIDES.items():
        base = (m * torso_rx * 0.35, chest_y + 0.02 * H, -torso_rx * 0.80)
        tip = (m * torso_rx * 2.7, chest_y + 0.20 * H, -torso_rx * 1.35)
        bone('Wing' + side[0], base, tip, 'Spine2'); WINGS.append(('Wing' + side[0], base, tip, m))
HAIR_BONES = []
if not ANIMAL and SPEC.get('hair') in ('pigtails', 'ponytail'):
    cy_, cz_ = head_c[1], head_c[2]
    if SPEC['hair'] == 'pigtails':
        for side, m in SIDES.items():
            HAIR_BONES.append(('Hair' + side[0], (m * hx * 1.02, cy_ + hy * 0.25, cz_ - hz * 0.12), (m * hx * 1.30, cy_ - hy * 0.30, cz_ - hz * 0.14)))
    else:
        HAIR_BONES.append(('HairBack', (0, cy_ + hy * 0.45, cz_ - hz * 0.95), (0, cy_ - hy * 0.55, cz_ - hz * 1.25)))
    for n_, a_, b_ in HAIR_BONES: bone(n_, a_, b_, 'Head')
bpy.ops.object.mode_set(mode='OBJECT')

# ---------------------------------------------------------------- skinning
def seg_dist(p, name):
    a, b = BONES[name]; ab = b - a
    k = max(0.0, min(1.0, (p - a).dot(ab) / ab.length_squared))
    return (p - (a + ab * k)).length

def skin(obj, bones, power=6.0):
    """Weight each vertex to its nearest bones (only the ones listed for this part), falling off sharply."""
    groups = {n: obj.vertex_groups.new(name=n) for n in bones}
    for v in obj.data.vertices:
        p = Vector((v.co.x, v.co.z, -v.co.y))
        ds = sorted((max(seg_dist(p, n), 1e-4), n) for n in bones)[:3]
        base = ds[0][0]
        ws = [((base / d) ** power, n) for d, n in ds]
        total = sum(w for w, _ in ws)
        for w, n in ws:
            if w / total > 0.01: groups[n].add([v.index], w / total, 'REPLACE')
    obj.parent = rig
    md = obj.modifiers.new('rig', 'ARMATURE'); md.object = rig

def rigid(obj, bone_name): skin(obj, [bone_name])
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, 'v2lib.py'), encoding='utf-8').read())   # v2 helpers (shares these globals)

# ---------------------------------------------------------------- body parts
skin_m = mat('skin', COL['skin'])
fur_m = skin_m
top_m = mat('top', COL.get('top', COL['skin']), 0.85)
bottom_m = mat('bottom', COL.get('bottom', COL['skin']), 0.85)
shoe_m = mat('shoes', COL.get('shoes', COL['skin']), 0.55)
V = H * 0.0065  # voxel size
dress = SPEC.get('outfit') == 'dress'
long_sleeve = SPEC.get('sleeves') == 'long'
long_legs = SPEC.get('legs') != 'shorts'

if not QUAD:
    # torso
    torso = [('e', (0, chest_y - 0.01 * H, 0), (torso_rx, 0.105 * H, torso_rx * 0.78)),
             ('c', (0, hip_y + 0.05 * H, 0.004 * H), (0, chest_y, 0), torso_rx * 0.96, torso_rx * 0.84),
             ('c', (-shoulder_x * 0.8, shoulder_y, 0), (shoulder_x * 0.8, shoulder_y, 0), limb * 1.25, limb * 1.25)]
    if SPEC.get('belly'):   # folk: a round belly (rx scale, rz scale)
        torso.append(('e', (0, hip_y + 0.10 * H, 0.016 * H), (torso_rx * SPEC['belly'][0], 0.125 * H, torso_rx * SPEC['belly'][1])))
    if dress:
        for k in range(9):
            t = k / 8
            torso.append(('e', (0, hip_y + 0.08 * H - t * 0.13 * H, 0), (torso_rx * (1.0 + 0.55 * t), 0.022 * H, torso_rx * (0.85 + 0.45 * t))))
    t_obj = blob('top', top_m, torso, V)
    if SPEC.get('xmas') and not dress:   # a jumper ends in a straight hem, never a bodysuit point
        for v_ in t_obj.data.vertices:
            if v_.co.z < hip_y + 0.035 * H: v_.co.z = hip_y + 0.035 * H + (v_.co.z - hip_y - 0.035 * H) * 0.08
    skin(t_obj, ['Hips', 'Spine', 'Spine1', 'Spine2'] + ([] if not dress else ['LeftUpLeg', 'RightUpLeg']), power=4)
    hips_obj = blob('hips', bottom_m, [('e', (0, hip_y + 0.025 * H, 0), (torso_rx * 0.97, 0.062 * H, torso_rx * 0.80))] +
                    [('c', J[s + 'UpLeg'], along(J[s + 'UpLeg'], (0, -1, 0), (hip_y - knee_y) * 0.4), limb * 1.30, limb * 1.18) for s in SIDES], V)
    skin(hips_obj, ['Hips', 'LeftUpLeg', 'RightUpLeg'], power=4)
    # neck
    n_obj = blob('neck', skin_m, [('c', (0, neck_y - 0.03 * H, 0), (0, chin_y + 0.06 * H, 0), limb * 1.05, limb * 1.0)], V)
    skin(n_obj, ['Spine2', 'Neck', 'Head'])

    for side, m in SIDES.items():
        sh, el, wr, tip, d = J[side + 'Arm'], J[side + 'ForeArm'], J[side + 'Hand'], J[side + 'Tip'], J[side + 'Dir']
        sleeve_end = wr if long_sleeve else tuple(Vector(sh).lerp(Vector(el), 0.75))
        sl = blob(side + 'sleeve', top_m, [('c', sh, sleeve_end, limb * 1.28, limb * (0.98 if long_sleeve else 1.14))], V)
        skin(sl, [side + 'Shoulder', side + 'Arm'] + ([side + 'ForeArm'] if long_sleeve else []))
        if not long_sleeve:
            fa = blob(side + 'arm', skin_m, [('c', tuple(Vector(sh).lerp(Vector(el), 0.6)), el, limb * 0.92, limb * 0.86), ('c', el, wr, limb * 0.86, limb * 0.70)], V)
            skin(fa, [side + 'Arm', side + 'ForeArm', side + 'Hand'])
        palm_c = tuple(Vector(wr).lerp(Vector(tip), 0.55))
        if not V2 and not SPEC.get('v2hands'): hand = blob(side + 'hand', skin_m, [('c', wr, palm_c, limb * 0.66, limb * 0.95),
                                            ('c', palm_c, tuple(Vector(wr).lerp(Vector(tip), 0.92)), limb * 0.95, limb * 0.62),
                                            ('c', J[side + 'ThumbA'], J[side + 'ThumbB'], limb * 0.48, limb * 0.36)], V * 0.7, keep=0.4, smooth_it=3)
        if not V2 and not SPEC.get('v2hands'): skin(hand, [side + 'ForeArm', side + 'Hand', side + 'HandIndex1', side + 'HandThumb1'])
        if SPEC.get('v2hands'): P2['handChub'] = float(SPEC['v2hands']); v2_hand(side, m)   # ep 54: the ep 52 five-finger hand with nails
        hipj, knee, ankle, toe = J[side + 'UpLeg'], J[side + 'Leg'], J[side + 'Foot'], J[side + 'Toe']
        if dress or not long_legs:
            end = tuple(Vector(hipj).lerp(Vector(knee), 0.8))
            if not dress:
                sh_obj = blob(side + 'shorts', bottom_m, [('c', hipj, end, limb * 1.22, limb * 1.10)], V)
                skin(sh_obj, ['Hips', side + 'UpLeg'])
            legm = blob(side + 'leg', skin_m, [('c', tuple(Vector(hipj).lerp(Vector(knee), 0.45)), knee, limb * 1.05, limb * 0.98), ('c', knee, ankle, limb * 0.98, limb * 0.84)], V)
            skin(legm, [side + 'UpLeg', side + 'Leg', side + 'Foot'])
        else:
            legm = blob(side + 'leg', bottom_m, [('c', hipj, knee, limb * 1.22, limb * 1.06), ('c', knee, along(ankle, (0, 1, 0), 0.012 * H), limb * 1.06, limb * 0.98)], V)
            skin(legm, ['Hips', side + 'UpLeg', side + 'Leg'])
        if not V2: shoe = blob(side + 'foot', shoe_m, [('e', (ankle[0], ankle[1] * 0.62, 0.018 * H), (limb * 1.28, ankle[1] * 0.62, 0.062 * H)),
                                            ('e', (ankle[0], ankle[1] * 0.85, -0.006 * H), (limb * 1.10, ankle[1] * 0.70, limb * 1.10))], V * 0.7, keep=0.4, smooth_it=3)
        if not V2: skin(shoe, [side + 'Foot', side + 'ToeBase'])
    if SPEC.get('outfit') == 'overalls':
        bib_m = mat('bottom', COL.get('bottom', COL['skin']), 0.85)
        bib = blob('bib', bib_m, [('e', (0, hip_y + (chest_y - hip_y) * 0.42, torso_rx * 0.66), (torso_rx * 0.70, (chest_y - hip_y) * 0.52, torso_rx * 0.40))], V)
        skin(bib, ['Hips', 'Spine', 'Spine1', 'Spine2'], power=4)
        for side, m in SIDES.items():
            strap = blob(side + 'strap', bib_m, [('c', (m * torso_rx * 0.42, chest_y - 0.02 * H, torso_rx * 0.98), (m * torso_rx * 0.55, shoulder_y + limb * 1.15, torso_rx * 0.22), limb * 0.34, limb * 0.34)], V * 0.7, keep=0.5, smooth_it=2)
            skin(strap, ['Spine1', 'Spine2'], power=4)
else:
    body_m = skin_m
    b_obj = blob('body', body_m, [('e', (0, body_y, 0), (body_rx, body_ry, body_rz)),
                                   ('e', (0, body_y + body_ry * 0.05, front_z * 0.75), (body_rx * 0.95, body_ry * 0.98, body_rz * 0.42)),
                                   ('e', (0, body_y, rear_z * 0.75), (body_rx * 1.02, body_ry * 1.0, body_rz * 0.42))], V)
    skin(b_obj, ['Hips', 'Spine', 'Chest'], power=4)
    n_obj = blob('neck', body_m, [('c', (0, body_y + body_ry * 0.15, front_z * 0.8), neck_b, body_rx * 0.62, head_r[0] * 0.46)], V)
    skin(n_obj, ['Chest', 'Neck', 'Head'])
    for (side, kind), (top, knee, paw, up_n, low_n, paw_n, parent) in LEGS.items():
        leg = blob(side + kind + 'leg', body_m, [('c', top, knee, limb * 1.30, limb * 0.96), ('c', knee, paw, limb * 0.96, limb * 0.86)], V)
        skin(leg, [parent, up_n, low_n])
        foot = blob(side + kind + 'paw', mat('shoes', COL.get('shoes', COL['skin']), 0.6), [('e', (paw[0], 0.034 * H, paw[2] + 0.018 * H), (limb * 1.08, 0.034 * H, limb * 1.30))], V * 0.7, keep=0.4, smooth_it=3)
        skin(foot, [paw_n])
    belly = blob('belly', mat('belly', COL.get('muzzle', '#ffffff')), [('e', (0, body_y - body_ry * 0.48, 0.02 * H), (body_rx * 0.70, body_ry * 0.58, body_rz * 0.72))], V)
    skin(belly, ['Hips', 'Spine', 'Chest'], power=4)

# ---------------------------------------------------------------- head
head_shapes = [(head_c, head_r)]
bm = bmesh.new(); add_ellipsoid(bm, head_c, head_r, seg=64, rings=48)
head = new_object('head', bm, skin_m); rigid(head, 'Head')
muzzle = None
if ANIMAL:
    mz = {'bunny': ((0, head_c[1] - hy * 0.38, head_c[2] + hz * 0.78), (hx * 0.44, hy * 0.28, hz * 0.30)),
          'puppy': ((0, head_c[1] - hy * 0.38, head_c[2] + hz * 0.82), (hx * 0.46, hy * 0.33, hz * 0.40)),
          'kitten': ((0, head_c[1] - hy * 0.40, head_c[2] + hz * 0.76), (hx * 0.40, hy * 0.25, hz * 0.30)),
          'dragon': ((0, head_c[1] - hy * 0.38, head_c[2] + hz * 0.80), (hx * 0.50, hy * 0.30, hz * 0.42)),
          'pony': ((0, head_c[1] - hy * 0.42, head_c[2] + hz * 0.80), (hx * 0.46, hy * 0.31, hz * 0.46)),
          'unicorn': ((0, head_c[1] - hy * 0.42, head_c[2] + hz * 0.80), (hx * 0.46, hy * 0.31, hz * 0.46))}[ANIMAL]
    muzzle = mz
    head_shapes.append(mz)
    bm = bmesh.new(); add_ellipsoid(bm, mz[0], mz[1], seg=48, rings=32)
    rigid(new_object('muzzle', bm, mat('muzzle', COL.get('muzzle', COL['skin']))), 'Head')

def surface_z(x, y, lift=0.0):
    """Front surface of the head (and muzzle) at (x, y), pushed out by `lift`."""
    best = None
    for c, r in head_shapes:
        q = 1 - ((x - c[0]) / r[0]) ** 2 - ((y - c[1]) / r[1]) ** 2
        if q > 0:
            z = c[2] + r[2] * math.sqrt(q)
            best = z if best is None else max(best, z)
    return (best if best is not None else head_c[2]) + lift

def decal(name, material, cx, cy, rx, ry, lift, dome=0.0, rings=4, seg=40, shape=None):
    """A smooth oval lying on the face. `shape(u, v)` may remap unit-disc points (used for the mouth and brows)."""
    shape = shape or (lambda u, v: (cx + u * rx, cy + v * ry))
    pts = [(0.0, 0.0)] + [(k / rings * math.cos(2 * math.pi * i / seg), k / rings * math.sin(2 * math.pi * i / seg))
                          for k in range(1, rings + 1) for i in range(seg)]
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
    o['_place'] = 1
    return o, place

def shape_keys(obj, place, variants):
    obj.shape_key_add(name='Basis', from_mix=False)
    for name, f in variants.items():
        k = obj.shape_key_add(name=name, from_mix=False)
        for i, co in enumerate(place(f)): k.data[i].co = co
        k.value = 0.0   # Blender 5 creates keys switched on; exported weights must start at rest

# eyes: white, iris, pupil, two highlights, each flattening to a closed line on blink
eye_dx = hx * SPEC.get('eyeGap', 0.36)
eye_y = head_c[1] - hy * SPEC.get('eyeLow', 0.04)   # v6 cute: eyes set lower on the face
eye_rx, eye_ry = hx * 0.185 * SPEC.get('eyeSize', 1.0), hy * 0.235 * SPEC.get('eyeSize', 1.0)
lid_y = -0.35
for side, m in SIDES.items():
    ex = m * eye_dx
    layers = [('white', mat('eyeWhite', '#ffffff', 0.25), 0, 0, 1.0, 1.0, 0.0022),
              ('iris', mat('iris', COL.get('eyes', '#4a2c17'), 0.2), -m * 0.08, -0.06, 0.76 * SPEC.get('irisK', 1.0), 0.80 * SPEC.get('irisK', 1.0), 0.0042),
              ('pupil', mat('pupil', '#120a06', 0.15), -m * 0.08, -0.06, 0.46 * SPEC.get('irisK', 1.0), 0.50 * SPEC.get('irisK', 1.0), 0.0056),
              ('glint', mat('glint', '#ffffff', 0.1), 0.22, 0.30, 0.22 * SPEC.get('glintK', 1.0), 0.20 * SPEC.get('glintK', 1.0), 0.0072),
              ('glint2', mat('glint', '#ffffff', 0.1), -0.24, -0.34, 0.10 * SPEC.get('glintK', 1.0), 0.09 * SPEC.get('glintK', 1.0), 0.0072)]
    for part, material, ox, oy, sx, sy, lift in layers:
        cx, cy, rx, ry = ex + ox * eye_rx, eye_y + oy * eye_ry, eye_rx * sx, eye_ry * sy
        o, place = decal(f'{side}Eye_{part}', material, cx, cy, rx, ry, lift * H, dome=0.004 * H if part == 'white' else 0.003 * H)
        def squash(k, oy=oy, sy=sy, cx=cx, rx=rx):
            # every layer collapses onto the same closed-lid curve (a happy arc)
            def f(u, v):
                y_open = eye_y + (oy + v * sy) * eye_ry
                x = cx + u * rx
                lid = eye_y + eye_ry * (lid_y + 0.28 * (1 - ((x - ex) / eye_rx) ** 2)) + v * sy * eye_ry * 0.07
                return (x, y_open * (1 - k) + lid * k)
            return f
        wide = lambda u, v, ex=ex, ox=ox, oy=oy, sx=sx, sy=sy: (ex + (ox + u * sx) * eye_rx * 1.10, eye_y + (oy + v * sy) * eye_ry * 1.14)
        shape_keys(o, place, {f'eyeBlink{side}': squash(1.0), f'eyeSquint{side}': squash(0.4), f'eyeWide{side}': wide})
        rigid(o, 'Head')
    # upper lash line, so a closed eye reads clearly
    def lash(u, v, ex=ex, m=m):
        x = ex + u * eye_rx * 1.06
        return (x, eye_y + eye_ry * (1.02 * math.sqrt(max(0.0, 1 - (u * 0.94) ** 2))) + v * hy * 0.018 * SPEC.get('lashK', 1.0))
    o, place = decal(f'{side}Lash', mat('lash', COL.get('lash', '#2b1a10'), 0.6), ex, eye_y, 0, 0, 0.0085 * H, rings=3, shape=lash)
    def closed_lash(u, v, ex=ex):
        x = ex + u * eye_rx * 1.06
        return (x, eye_y + eye_ry * (lid_y + 0.28 * (1 - (u * 1.06) ** 2)) + v * hy * 0.022)
    shape_keys(o, place, {f'eyeBlink{side}': closed_lash,
                          f'eyeWide{side}': lambda u, v, f=lash: (f(u, v)[0], f(u, v)[1] + eye_ry * 0.14)})
    rigid(o, 'Head')
    # brows
    def brow(u, v, inner=0.0, outer=0.0, lift_all=0.0, ex=ex, m=m):
        x = ex + u * eye_rx * 0.88
        toward_in = max(0.0, -u * m); toward_out = max(0.0, u * m)
        thick = 0.062 if SPEC.get('santa') else 0.024
        arch = 0.09 if SPEC.get('santa') else 0.05
        y = eye_y + eye_ry * (1.62 if SPEC.get('santa') else 1.36) + hy * arch * (1 - u * u) + v * hy * thick * (1 - 0.4 * u * u) * (1 + 0.16 * math.sin(u * 14) if SPEC.get('santa') else 1)
        if SPEC.get('santa'): x = ex + u * eye_rx * 1.2
        return (x, y + hy * (inner * toward_in + outer * toward_out + lift_all))
    o, place = decal(f'{side}Brow', mat('brow', COL.get('brow', COL.get('hair', '#5a3b25')), 0.7), ex, eye_y, 0, 0, 0.006 * H, rings=3, shape=brow)
    shape_keys(o, place, {'browInnerUp': lambda u, v, f=brow: f(u, v, inner=0.16, lift_all=0.03),
                          f'browDown{side}': lambda u, v, f=brow: f(u, v, inner=-0.11, lift_all=-0.04),
                          f'browOuterUp{side}': lambda u, v, f=brow: f(u, v, outer=0.13)})
    rigid(o, 'Head')
    # cheeks
    cheek_y = head_c[1] + hy * SPEC.get('cheekY', -0.38); CKX = SPEC.get('cheekX', 0.60); CKK = SPEC.get('cheekK', 1.0)
    o, place = decal(f'{side}Cheek', mat('cheek', COL.get('cheek', '#ff9d9d'), 0.9), m * hx * CKX, cheek_y, hx * 0.13 * CKK, hy * 0.085 * CKK, 0.0012 * H)
    shape_keys(o, place, {f'cheekSquint{side}': lambda u, v, m=m: (m * hx * CKX + u * hx * 0.14 * CKK, cheek_y + hy * 0.05 + v * hy * 0.10 * CKK)})
    rigid(o, 'Head')

# nose
if ANIMAL:
    ny = muzzle[0][1] + muzzle[1][1] * 0.46
    o, _ = decal('nose', mat('nose', COL.get('nose', '#4b2a2a'), 0.3), 0, ny, hx * (0.15 if ANIMAL == 'puppy' else 0.10), hy * (0.085 if ANIMAL == 'puppy' else 0.06), 0.004 * H, dome=0.016 * H)
    rigid(o, 'Head')
    mouth_y = muzzle[0][1] - muzzle[1][1] * 0.22
else:
    bm = bmesh.new()
    ny = head_c[1] + hy * SPEC.get('noseY', -0.30)
    add_ellipsoid(bm, (0, ny, surface_z(0, ny, -0.002 * H if SPEC.get('santa') else -0.006 * H)), (hx * 0.145, hy * 0.112, 0.034 * H) if SPEC.get('santa') else (hx * 0.065 * SPEC.get('noseK', 1.0), hy * 0.058 * SPEC.get('noseK', 1.0), 0.016 * H * SPEC.get('noseK', 1.0)), seg=24, rings=14)
    rigid(new_object('nose', bm, mat('noseSkin', SPEC['colors'].get('noseSkin', COL['skin']))), 'Head')
    mouth_y = head_c[1] + hy * SPEC.get('mouthY', -0.53)

# mouth: one oval whose width, top and bottom edges and corners are set per shape
mw = hx * (0.20 if ANIMAL else 0.23) * SPEC.get('mouthK', 1.0)
thin = hy * 0.016
def mouth(width=1.0, top=0.0, bottom=0.0, corner_l=SPEC.get('restSmile', 0.05), corner_r=SPEC.get('restSmile', 0.05), inner=1.0):
    def f(u, v):
        x = u * mw * width * inner
        corner = corner_l if u > 0 else corner_r     # +x is the character's left
        base = mouth_y + hy * corner * (u * u)
        edge = max(0.0, 1 - u * u * 0.85)
        half = (thin + hy * (top if v >= 0 else bottom) * edge) * inner
        return (x, base + v * half)
    return f
# name: (width, top, bottom, left corner, right corner)
MOUTH = {'jawOpen': (0.86, 0.01, 0.17, 0.04, 0.04), 'viseme_aa': (0.92, 0.04, 0.14, 0.04, 0.04), 'viseme_E': (1.14, 0.03, 0.07, 0.07, 0.07),
         'viseme_I': (1.20, 0.015, 0.045, 0.08, 0.08), 'viseme_O': (0.55, 0.075, 0.12, 0.0, 0.0), 'viseme_U': (0.40, 0.045, 0.07, 0.0, 0.0),
         'viseme_PP': (0.82, 0.0, 0.0, 0.01, 0.01), 'viseme_FF': (0.90, 0.015, 0.025, 0.03, 0.03), 'viseme_TH': (0.90, 0.02, 0.055, 0.03, 0.03),
         'viseme_kk': (0.90, 0.025, 0.065, 0.04, 0.04), 'viseme_nn': (0.85, 0.01, 0.04, 0.04, 0.04),
         'mouthSmileLeft': (1.18, 0.0, 0.035, 0.17, 0.05), 'mouthSmileRight': (1.18, 0.0, 0.035, 0.05, 0.17),
         'mouthFrownLeft': (0.92, 0.0, 0.0, -0.11, 0.05), 'mouthFrownRight': (0.92, 0.0, 0.0, 0.05, -0.11)}
for part, material, inner, lift in [('lips', mat('lips', COL.get('lips', '#b4534f'), 0.45), 1.0, 0.0050),
                                    ('inside', mat('mouthInside', '#5c1f24', 0.9), 0.80, 0.0064)]:
    o, place = decal('mouth_' + part, material, 0, mouth_y, 0, 0, lift * H, rings=6, shape=mouth(inner=inner))
    shape_keys(o, place, {n: mouth(*p, inner=inner) for n, p in MOUTH.items()})
    rigid(o, 'Head')
def tongue(open_):
    def f(u, v):
        return (u * mw * 0.45 * min(1.0, open_ * 8 + 0.02), mouth_y - hy * open_ * 0.45 + v * hy * max(0.001, open_ * 0.32))
    return f
o, place = decal('mouth_tongue', mat('tongue', '#e8747c', 0.6), 0, mouth_y, 0, 0, 0.0070 * H, rings=4, shape=tongue(0.0))
shape_keys(o, place, {n: tongue(MOUTH[n][2]) for n in ('jawOpen', 'viseme_aa', 'viseme_O', 'viseme_E')})
rigid(o, 'Head')

# ---------------------------------------------------------------- hair, ears, tail, markings
def hair_cap(name, material, front, side_drop, back_drop, puff=1.055, wave=0.0):
    """A shell over the head; faces below the hairline are removed. Hairline height is a fraction of the head radius."""
    bm = bmesh.new(); add_ellipsoid(bm, head_c, tuple(r * puff for r in head_r), seg=64, rings=48)
    def line(p):
        x = p.x / (hx * puff); z = (-p.y - head_c[2]) / (hz * puff)
        a = math.atan2(abs(x), z)              # 0 = front, pi = back
        pts = [(0.0, front), (0.62, front - 0.08), (1.30, side_drop), (math.pi, back_drop)]
        for (a0, h0), (a1, h1) in zip(pts, pts[1:]):
            if a <= a1:
                k = (a - a0) / (a1 - a0); return h0 + (h1 - h0) * k * k * (3 - 2 * k) + wave * math.sin(p.x / hx * 9)
        return back_drop
    under = {v for v in bm.verts if (v.co.z - head_c[1]) / (hy * puff) < line(v.co)}
    edge = {v for v in under if any(e.other_vert(v) not in under for e in v.link_edges)}
    for v in edge:   # slide the first row below the hairline up onto it, staying on the head's surface
        q = max(-0.999, min(0.999, line(v.co)))
        dx, dz = v.co.x, -v.co.y - head_c[2]
        flat = math.sqrt((dx / (hx * puff)) ** 2 + (dz / (hz * puff)) ** 2) or 1.0
        k = math.sqrt(1 - q * q) / flat
        v.co = B((dx * k, head_c[1] + q * hy * puff, head_c[2] + dz * k))
    bmesh.ops.delete(bm, geom=list(under - edge), context='VERTS')
    o = new_object(name, bm, material)
    sol = o.modifiers.new('thick', 'SOLIDIFY'); sol.thickness = 0.012 * H; sol.offset = 0
    bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier=sol.name)
    rigid(o, 'Head'); return o

def ball(name, material, c, r, bone_name='Head', tilt=0.0):
    small = max(r) < 0.06 * H     # curls, mane tufts, buttons: fewer faces read the same
    bm = bmesh.new(); add_ellipsoid(bm, c, r, seg=16 if small else 32, rings=10 if small else 20, tilt=tilt)
    o = new_object(name, bm, material); rigid(o, bone_name); return o

style = SPEC.get('hair')
if style and not ANIMAL and not V2:
    hm = mat('hair', COL['hair'], 0.6)
    cx, cy, cz = head_c
    if style == 'short':
        hair_cap('hair', hm, 0.62, 0.05, -0.45, wave=0.045)
        for i, (dx, dy, r) in enumerate([(-0.28, 0.86, 0.26), (0.05, 0.94, 0.30), (0.36, 0.83, 0.24)]):
            ball(f'tuft{i}', hm, (dx * hx, cy + dy * hy, cz + hz * 0.52), (r * hx, r * hy * 0.62, r * hz * 0.7), tilt=-18 + i * 6)
    elif style == 'tidy':
        hair_cap('hair', hm, 0.68, 0.10, -0.40)
        ball('quiff', hm, (0.18 * hx, cy + 0.86 * hy, cz + 0.45 * hz), (0.55 * hx, 0.24 * hy, 0.42 * hz), tilt=-12)
    elif style == 'pigtails':
        hair_cap('hair', hm, 0.55, -0.12, -0.55, wave=0.04)
        for side, m in SIDES.items():
            ball(side + 'tie', mat('tie', COL.get('accent', '#ff5fa2'), 0.5), (m * hx * 1.02, cy + hy * 0.25, cz - hz * 0.12), (hx * 0.14, hy * 0.14, hz * 0.14))
            ball(side + 'tail', hm, (m * hx * 1.24, cy - hy * 0.02, cz - hz * 0.14), (hx * 0.28, hy * 0.38, hz * 0.28), 'Hair' + side[0], tilt=m * 28)
    elif style == 'bob':
        hair_cap('hair', hm, 0.52, -0.62, -0.68, puff=1.09)
    elif style == 'bobfringe':   # ep 52: a bob with a straight fringe over the brows
        hair_cap('hair', hm, SPEC.get('fringe', 0.40), -0.62, -0.68, puff=1.09, wave=0.012)
    elif style == 'ponytail':
        hair_cap('hair', hm, 0.58, -0.15, -0.55)
        ball('tie', mat('tie', COL.get('accent', '#ff5fa2'), 0.5), (0, cy + hy * 0.45, cz - hz * 1.02), (hx * 0.15, hy * 0.15, hz * 0.15))
        ball('ponytail', hm, (0, cy - hy * 0.06, cz - hz * 1.18), (hx * 0.30, hy * 0.56, hz * 0.28), 'HairBack')
    elif style == 'long':
        hair_cap('hair', hm, 0.54, -0.70, -0.80, puff=1.08)
        back = blob('hairback', hm, [('e', (0, cy - hy * 0.55, cz - hz * 0.55), (hx * 0.92, hy * 0.80, hz * 0.50))], V)
        skin(back, ['Head', 'Neck', 'Spine2'], power=4)
    elif style in ('curly', 'afro'):
        big = style == 'afro'
        hair_cap('hair', hm, 0.66, 0.0, -0.50)
        n = 90 if big else 70
        for i in range(n):   # an even spiral of curls over the top and back of the head
            q = 1 - 1.55 * (i + 0.5) / n; a = i * 2.399963
            ring = math.sqrt(max(0.0, 1 - q * q))
            x, z = ring * math.sin(a), ring * math.cos(a)
            if z > 0.35 and q < 0.62: continue
            if 'cap' in (SPEC.get('accessories') or []) and q > 0.22: continue
            r = (0.25 if big else 0.17)
            k = 1.14 if big else 1.07
            ball(f'curl{i}', hm, (x * hx * k, cy + q * hy * k, cz + z * hz * k), (r * hx, r * hy, r * hz))
    elif style == 'bun':
        hair_cap('hair', hm, 0.60, -0.15, -0.55)
        ball('bun', hm, (0, cy + hy * 0.98, cz - hz * 0.35), (hx * 0.36, hy * 0.32, hz * 0.36))

for name, base, tip, rx, rz, tilt in EARS:
    base, tip = Vector(base), Vector(tip)
    mid = base.lerp(tip, 0.5); half = (tip - base).length / 2 * 1.10
    if ANIMAL in ('kitten', 'pony', 'unicorn', 'dragon'):
        bm = bmesh.new()
        ret = bmesh.ops.create_cone(bm, cap_ends=True, segments=32, radius1=rx, radius2=rx * 0.12, depth=half * 2)
        t = math.radians(tilt)
        for v in ret['verts']:
            x, y, z = v.co.x, v.co.z, -v.co.y * (rz / rx)
            x, y = x * math.cos(t) - y * math.sin(t), x * math.sin(t) + y * math.cos(t)
            v.co = B((mid[0] + x, mid[1] + y, mid[2] + z))
        ear = new_object(name + 'mesh', bm, mat('earOuter', COL.get('ears', COL['skin'])), smooth=True)
        rigid(ear, name)
        ball(name + 'in', mat('earInner', COL.get('earInner', '#ffb3c1')), (mid[0], mid[1] - half * 0.20, mid[2] + rz * 0.55), (rx * 0.40, half * 0.50, rz * 0.30), name, tilt)
    else:
        ball(name + 'mesh', mat('earOuter', COL.get('ears', COL['skin'])), tuple(mid), (rx, half, rz), name, tilt)
        if ANIMAL == 'bunny':
            ball(name + 'in', mat('earInner', COL.get('earInner', '#ffb3c1')), (mid[0], mid[1], mid[2] + rz * 0.72), (rx * 0.55, half * 0.74, rz * 0.45), name, tilt)

if ANIMAL:
    tm = mat('tail', COL.get('tail', COL['skin']))
    if ANIMAL == 'bunny':
        ball('tail', mat('tailFluff', COL.get('muzzle', '#ffffff')), tuple(TAIL[-1]), (0.07 * H, 0.07 * H, 0.065 * H), 'Tail1')
    elif SPEC.get('reindeer'):
        ball('tail', mat('tailFluff', COL.get('muzzle', '#ffffff')), tuple(TAIL[1]), (0.055 * H, 0.07 * H, 0.05 * H), 'Tail1')
    elif ANIMAL in ('pony', 'unicorn'):
        hm_ = mat('mane', COL.get('hair', '#7a4a2a'), 0.6)
        shapes = [('c', tuple(TAIL[i]), tuple(TAIL[i + 1]), limb * (0.7 + 0.35 * i), limb * (1.05 + 0.2 * i)) for i in range(len(TAIL) - 1)]
        tl = blob('tail', hm_, shapes, V * 0.9, keep=0.4, smooth_it=3)
        skin(tl, [f'Tail{i + 1}' for i in range(len(TAIL) - 1)])
    else:
        shapes = [('c', tuple(TAIL[i]), tuple(TAIL[i + 1]), limb * (1.0 - 0.12 * i), limb * (0.86 - 0.12 * i)) for i in range(len(TAIL) - 1)]
        tl = blob('tail', tm, shapes, V * 0.8, keep=0.4, smooth_it=3)
        skin(tl, [f'Tail{i + 1}' for i in range(len(TAIL) - 1)])
    if not QUAD:
        belly = blob('belly', mat('belly', COL.get('muzzle', '#ffffff')), [('e', (0, hip_y + (chest_y - hip_y) * 0.45, torso_rx * 0.50), (torso_rx * 0.62, (chest_y - hip_y) * 0.62, torso_rx * 0.34))], V)
        skin(belly, ['Hips', 'Spine', 'Spine1', 'Spine2'], power=4)
    if ANIMAL == 'kitten':
        wm = mat('whisker', '#6b5148', 0.5)
        for side, m in SIDES.items():
            for i, dy in enumerate((-0.01, -0.07)):
                def wh(u, v, m=m, dy=dy, i=i):
                    t = (u + 1) / 2
                    x = m * (hx * 0.30 + t * hx * 0.55)
                    return (x, muzzle[0][1] + hy * (dy + t * (0.05 - 0.09 * i)) + v * hy * 0.006)
                o, _ = decal(f'{side}whisker{i}', wm, 0, 0, 0, 0, 0.009 * H, rings=2, seg=24, shape=wh)
                rigid(o, 'Head')

if SPEC.get('collar') and not ANIMAL:
    ball('collar', mat('accent', COL.get('accent', '#ffffff'), 0.7), (0, neck_y - 0.012 * H, 0), (limb * 1.6, limb * 0.5, limb * 1.45), 'Spine2')
if SPEC.get('collar') and ANIMAL and QUAD:
    mid = Vector(neck_a).lerp(Vector(neck_b), 0.40)
    ball('collar', mat('accent', COL.get('accent', '#ff5a5f'), 0.5), tuple(mid), (head_r[0] * 0.58, limb * 0.34, head_r[0] * 0.58), 'Neck')
    ball('tag', mat('tag', '#ffd23f', 0.3), (0, mid.y - limb * 0.5, mid.z + head_r[0] * 0.56), (limb * 0.34, limb * 0.34, limb * 0.18), 'Neck')
if SPEC.get('collar') and ANIMAL and not QUAD:
    ball('collar', mat('accent', COL.get('accent', '#ff5a5f'), 0.5), (0, neck_y - 0.008 * H, 0), (limb * 1.55, limb * 0.42, limb * 1.45), 'Spine2')
    ball('tag', mat('tag', '#ffd23f', 0.3), (0, neck_y - 0.035 * H, limb * 1.45), (limb * 0.35, limb * 0.35, limb * 0.18), 'Spine2')

def cone(name, material, base, tip, radius, bone_name='Head', seg=20, taper=0.08):
    base, tip = Vector(base), Vector(tip)
    bm = bmesh.new()
    ret = bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=radius, radius2=radius * taper, depth=(tip - base).length)
    mid = base.lerp(tip, 0.5); rot = Vector((0, 0, 1)).rotation_difference(B(tip) - B(base))
    for v in ret['verts']: v.co = rot @ v.co + B(mid)
    o = new_object(name, bm, material); rigid(o, bone_name); return o

hcx, hcy, hcz = head_c
if ANIMAL in ('pony', 'unicorn') and not SPEC.get('reindeer'):
    hm_ = mat('mane', COL.get('hair', '#7a4a2a'), 0.6)
    for i in range(9):   # over the crown, then down the back of the neck
        a = math.radians(-10 + i * 17)
        ball(f'mane{i}', hm_, (0, hcy + hy * 1.0 * math.cos(a), hcz + hz * (0.45 - 1.45 * math.sin(a / 2) * 1.1)), (hx * 0.17, hy * 0.24, hz * 0.28))
    ball('forelock', hm_, (hx * 0.12, hcy + hy * 0.86, hcz + hz * 0.58), (hx * 0.28, hy * 0.20, hz * 0.30), tilt=-20)
if ANIMAL == 'unicorn':
    gold = mat('horn', COL.get('horn', '#ffd23f'), 0.28)
    cone('horn', gold, (0, hcy + hy * 0.86, hcz + hz * 0.42), (0, hcy + hy * 1.62, hcz + hz * 0.80), hx * 0.13)
    for k in range(4):
        t = 0.12 + k * 0.2
        ball(f'hornring{k}', gold, (0, hcy + hy * (0.86 + 0.76 * t), hcz + hz * (0.42 + 0.38 * t)), (hx * 0.13 * (1 - t * 0.8), hy * 0.025, hz * 0.13 * (1 - t * 0.8)))
if ANIMAL == 'dragon':
    hm_ = mat('horn', COL.get('horn', '#ffe3a3'), 0.4)
    for side, m in SIDES.items():
        cone(side + 'horn', hm_, (m * hx * 0.30, hcy + hy * 0.88, hcz), (m * hx * 0.42, hcy + hy * 1.38, hcz - hz * 0.22), hx * 0.12)
    spine_m = mat('spikes', COL.get('accent', '#ffb23f'), 0.5)
    for i, a in enumerate((0.15, 0.55, 0.95)):
        base = (0, hcy + hy * math.cos(a), hcz - hz * math.sin(a))
        cone(f'crest{i}', spine_m, base, (0, base[1] + hy * 0.22 * math.cos(a), base[2] - hz * 0.22 * math.sin(a)), hx * 0.10)
    for i in range(3):
        y = chest_y - i * (chest_y - hip_y) * 0.42
        cone(f'spike{i}', spine_m, (0, y, -torso_rx * 0.70), (0, y + 0.02 * H, -torso_rx * 1.18), torso_rx * 0.17, 'Spine1')

for name_, base, tip, m in WINGS:
    wing_m = mat('wing', COL.get('wing', '#bfe9ff'), 0.35)
    bx, by, bz = base; tx, ty, tz = tip
    for k, (frac, drop, rx_, ry_) in enumerate(((0.62, 0.0, 0.60, 0.36), (0.44, -0.55, 0.40, 0.27))):
        cx_ = bx + (tx - bx) * frac; cy_ = by + (ty - by) * frac + drop * (ty - by); cz_ = bz + (tz - bz) * frac
        ball(f'{name_}{k}', wing_m, (cx_, cy_, cz_), (torso_rx * rx_ * 1.7, torso_rx * ry_ * 1.9, torso_rx * 0.07), name_, tilt=m * (34 if k == 0 else -18))

acc = SPEC.get('accessories') or []
accent_m = mat('accent', COL.get('accent', '#ff5a5f'), 0.55)
if 'glasses' in acc and not V2:
    gm = mat('glasses', COL.get('glasses', '#34406b'), 0.3)
    def ring(name_, cx_, cy_, rx_, ry_):
        for i in range(28):
            a0, a1 = 2 * math.pi * i / 28, 2 * math.pi * (i + 1) / 28
            p0 = (cx_ + rx_ * math.cos(a0), cy_ + ry_ * math.sin(a0)); p1 = (cx_ + rx_ * math.cos(a1), cy_ + ry_ * math.sin(a1))
            cone(f'{name_}{i}', gm, (p0[0], p0[1], surface_z(p0[0], p0[1], 0.016 * H)), (p1[0], p1[1], surface_z(p1[0], p1[1], 0.016 * H)), H * 0.0042, seg=8, taper=1.0)
    for side, m in SIDES.items(): ring(side + 'lens', m * eye_dx, eye_y, eye_rx * 1.30, eye_ry * 1.22)
    cone('bridge', gm, (-eye_dx + eye_rx * 1.28, eye_y, surface_z(-eye_dx + eye_rx * 1.28, eye_y, 0.016 * H)), (eye_dx - eye_rx * 1.28, eye_y, surface_z(eye_dx - eye_rx * 1.28, eye_y, 0.016 * H)), H * 0.0042, seg=8, taper=1.0)
if 'cap' in acc and not V2:
    hair_cap('cap', accent_m, 0.66, 0.42, 0.20, puff=1.13)
    ball('peak', accent_m, (0, hcy + hy * 0.72, hcz + hz * 1.02), (hx * 0.52, hy * 0.05, hz * 0.34))
    ball('button', accent_m, (0, hcy + hy * 1.14, hcz), (hx * 0.09, hy * 0.07, hz * 0.09))
if 'bow' in acc and not V2:   # ep 52: bowX / bowLift / bowScale keep the bow clear of the hair
    BOWX, BOWL, BOWS = SPEC.get('bowX', 0.45), SPEC.get('bowLift', 0.0), SPEC.get('bowScale', 1.0)
    for m in (-1, 1):
        ball(f'bow{m}', accent_m, (hx * (BOWX + m * 0.19 * BOWS), hcy + hy * (0.98 + BOWL), hcz + hz * 0.30), (hx * 0.20 * BOWS, hy * 0.13 * BOWS, hz * 0.09 * BOWS), tilt=m * 22)
    ball('knot', accent_m, (hx * BOWX, hcy + hy * (0.98 + BOWL), hcz + hz * 0.33), (hx * 0.09 * BOWS, hy * 0.08 * BOWS, hz * 0.09 * BOWS))
if 'crown' in acc:
    gold = mat('crown', '#ffd23f', 0.25)
    for i in range(7):
        a = 2 * math.pi * i / 7
        base = (hx * 0.40 * math.sin(a), hcy + hy * 1.00, hcz + hz * 0.40 * math.cos(a))
        cone(f'crown{i}', gold, base, (base[0] * 1.12, base[1] + hy * 0.36, hcz + (base[2] - hcz) * 1.12), hx * 0.13)

if 'veil' in acc:   # ep 56: a soft headscarf that falls to the shoulders
    vm = mat('veil', COL.get('veil', '#a9cdf5'), 0.85)
    hair_cap('veil', vm, 0.56, -0.62, -0.80, puff=1.10)
    drape = blob('veilback', vm, [('e', (0, head_c[1] - hy * 0.95, head_c[2] - hz * 0.55), (hx * 1.14, hy * 1.12, hz * 0.42))], V)
    skin(drape, ['Head', 'Neck', 'Spine2'], power=4)
if 'knit' in acc:   # ep 56: a knit hat with a white pompom
    km = mat('knit', COL.get('knit', '#6c9bea'), 0.95)
    hair_cap('knit', km, 0.66, 0.30, 0.05, puff=1.15)
    ball('pompom', mat('pom', '#ffffff', 0.98), (0, head_c[1] + hy * 1.24, head_c[2]), (hx * 0.24, hy * 0.20, hz * 0.24))

# ---------------------------------------------------------------- ep 45 extensions
def ring_balls(name_, material, cy_, rx_, rz_, r, bone_name, n=36, cz_=0.0, skin_to=None):
    for i in range(n):
        a = 2 * math.pi * i / n
        o = ball(f'{name_}{i}', material, (rx_ * math.sin(a), cy_, cz_ + rz_ * math.cos(a)), (r, r, r), bone_name)

if SPEC.get('santa') and not V2:
    felt = mat('felt', '#f7f7f2', 0.95); red = top_m; dark = mat('belt', '#2a2a30', 0.45); gold = mat('gold', '#e7c35a', 0.3)
    for o in bpy.data.objects:   # white mittens
        if o.type == 'MESH' and o.name.endswith('hand'): o.data.materials[0] = mat('mitten', '#f4f4f4', 0.9)
    for side_, m in SIDES.items():
        ex = m * eye_dx; apple_y = hcy - hy * 0.31
        ball(f'{side_}apple', mat('appleCheek', '#f8a99a', 0.6), (m * hx * 0.50, apple_y, surface_z(m * hx * 0.50, apple_y, -0.012 * H)), (hx * 0.17, hy * 0.11, hz * 0.09))
        for i_, (a_, dy_) in enumerate(((24, 0.16), (2, 0.0), (-22, -0.16))):   # smile lines at the outer corner
            px, py = ex + m * eye_rx * 1.42, eye_y + eye_ry * dy_
            ball(f'{side_}crow{i_}', mat('crow', '#d4897a', 0.8), (px, py, surface_z(px, py, 0.0015 * H)), (eye_rx * 0.22, hy * 0.007, hz * 0.012), tilt=m * a_)
    # one soft beard from ear to ear down to the chest, wavy curls round its edge, the mouth left clear
    shade = mat('beardShade', '#dcdfec', 0.95)
    shapes = [('e', (0, hcy - hy * 1.12, hcz + hz * 0.52), (hx * 0.66, hy * 0.33, hz * 0.34)),
              ('e', (0, hcy - hy * 1.42, hcz + hz * 0.50), (hx * 0.44, hy * 0.28, hz * 0.28)),
              ('e', (0, hcy - hy * 1.66, hcz + hz * 0.48), (hx * 0.20, hy * 0.18, hz * 0.18))]
    for m_ in (-1, 1):
        shapes += [('e', (m_ * hx * 0.50, hcy - hy * 0.90, hcz + hz * 0.56), (hx * 0.28, hy * 0.28, hz * 0.28)),
                   ('e', (m_ * hx * 0.74, hcy - hy * 0.62, hcz + hz * 0.40), (hx * 0.21, hy * 0.30, hz * 0.28)),
                   ('e', (m_ * hx * 0.90, hcy - hy * 0.28, hcz + hz * 0.20), (hx * 0.14, hy * 0.30, hz * 0.22))]
    rigid(blob('beard', felt, shapes, V * 0.9, keep=0.45, smooth_it=7), 'Head')
    curls = [(0.0, -1.80, 0.50, 0.13), (0.24, -1.68, 0.55, 0.14), (0.46, -1.48, 0.58, 0.15), (0.66, -1.26, 0.58, 0.15), (0.80, -0.99, 0.52, 0.14), (0.93, -0.70, 0.40, 0.12)]
    for k_, (cx_, cy_, cz_, r_) in enumerate(curls):
        for m_ in ((1,) if cx_ == 0.0 else (-1, 1)):
            ball(f'curl{k_}_{m_}', felt, (m_ * hx * cx_, hcy + hy * cy_, hcz + hz * cz_), (hx * r_, hy * r_ * 0.75, hz * r_), tilt=-m_ * 18)
    for k_, (cx_, cy_, a_) in enumerate(((0.0, -1.34, 0), (0.22, -1.20, 20), (0.44, -1.02, 30), (0.16, -1.52, 12))):
        for m_ in ((1,) if cx_ == 0.0 else (-1, 1)):
            ball(f'strand{k_}_{m_}', shade, (m_ * hx * cx_, hcy + hy * cy_, hcz + hz * 0.845), (hx * 0.028, hy * 0.15, hz * 0.035), tilt=-m_ * a_)
    for m_ in (-1, 1):
        # a swooping moustache that curls up past the corners of the mouth
        for k_, (x_, y_, rx_, ry_, a_) in enumerate(((0.12, -0.425, 0.17, 0.075, -8), (0.31, -0.45, 0.15, 0.062, -2), (0.46, -0.425, 0.11, 0.045, 28), (0.55, -0.37, 0.065, 0.032, 55))):
            px, py = m_ * hx * x_, hcy + hy * y_
            ball(f'tash{m_}_{k_}', felt, (px, py, surface_z(px, py, 0.016 * H)), (hx * rx_, hy * ry_, hz * 0.09), tilt=m_ * a_)
        bx_, by_ = m_ * eye_dx, eye_y + eye_ry * 1.55
        ball(f'browS{m_}', shade, (bx_, by_ + hy * 0.03, surface_z(bx_, by_ + hy * 0.03, 0.001 * H)), (eye_rx * 1.05, hy * 0.048, hz * 0.05), tilt=-m_ * 7)
    hair_cap('whitehair', felt, 0.86, -0.12, -0.50, puff=1.05)
    # hat: a fitted crown, a floppy tail to the character's left, a felt brim and pompom
    hair_cap('hatcap', red, 0.66, 0.42, 0.18, puff=1.12)
    pts = [(0.0, 0.80, -0.05), (0.08, 1.22, -0.18), (0.38, 1.46, -0.34), (0.80, 1.40, -0.40), (1.12, 1.08, -0.36)]
    rad = [0.58, 0.40, 0.27, 0.17, 0.10]
    P_ = [(p[0] * hx, hcy + p[1] * hy, hcz + p[2] * hz) for p in pts]
    rigid(blob('hattail', red, [('c', P_[i], P_[i + 1], rad[i] * hx, rad[i + 1] * hx) for i in range(4)], V * 0.9, keep=0.3, smooth_it=3), 'Head')
    ball('pom', felt, P_[-1], (hx * 0.20, hx * 0.20, hx * 0.20))
    for i in range(44):   # brim follows the same hairline as the cap
        a = -math.pi + 2 * math.pi * i / 44; aa = abs(a)
        line = [(0.0, 0.66), (0.62, 0.56), (1.30, 0.42), (math.pi, 0.18)]
        for (a0, h0), (a1, h1) in zip(line, line[1:]):
            if aa <= a1:
                k = (aa - a0) / (a1 - a0); q = h0 + (h1 - h0) * k * k * (3 - 2 * k); break
        rr = math.sqrt(1 - q * q) * 1.13
        ball(f'brim{i}', felt, (hx * rr * math.sin(a), hcy + q * hy * 1.12, hcz + hz * rr * math.cos(a)), (hx * 0.11, hx * 0.11, hx * 0.11))
    # coat: round belly, short flared skirt (hips only, so it never swings with the legs), belt, buckle, felt trims
    belly = blob('paunch', red, [('e', (0, hip_y + 0.12 * H, torso_rx * 0.18), (torso_rx * 1.12, 0.125 * H, torso_rx * 1.05))], V)
    skin(belly, ['Hips', 'Spine', 'Spine1'], power=4)
    skirt = blob('skirt', red, [('e', (0, hip_y + 0.05 * H - t * 0.075 * H, torso_rx * 0.08), (torso_rx * (1.10 + 0.10 * t), 0.022 * H, torso_rx * (0.98 + 0.10 * t))) for t in [i / 6 for i in range(7)]], V)
    rigid(skirt, 'Hips')
    ring_balls('hem', felt, hip_y - 0.028 * H, torso_rx * 1.19, torso_rx * 1.07, 0.020 * H, 'Hips', n=52, cz_=torso_rx * 0.08)
    ring_balls('beltr', dark, hip_y + 0.075 * H, torso_rx * 1.13, torso_rx * 1.06, 0.018 * H, 'Spine', n=56, cz_=torso_rx * 0.16)
    bz = torso_rx * 1.25
    for dx_, dy_, rx_, ry_ in ((0, 0.021, 0.034, 0.008), (0, -0.021, 0.034, 0.008), (0.030, 0, 0.008, 0.025), (-0.030, 0, 0.008, 0.025)):
        ball(f'buckle{dx_}{dy_}', gold, (dx_ * H, hip_y + 0.075 * H + dy_ * H, bz), (rx_ * H, ry_ * H, 0.010 * H), 'Spine')
    for i in range(5):
        y_ = hip_y + 0.12 * H + i * 0.034 * H
        ball(f'button{i}', felt, (0, y_, torso_rx * (1.24 - 0.085 * i)), (0.016 * H, 0.016 * H, 0.012 * H), 'Spine1' if i < 3 else 'Spine2')
    for side, m in SIDES.items():
        wr, d = Vector(J[side + 'Hand']), Vector(J[side + 'Dir'])
        for i in range(14):
            a = 2 * math.pi * i / 14; u = Vector((d.y, -d.x, 0)).normalized(); w_ = Vector((0, 0, 1))
            p = wr - d * 0.012 * H + (u * math.cos(a) + w_ * math.sin(a)) * limb * 0.98
            ball(f'{side}cuff{i}', felt, tuple(p), (0.013 * H, 0.013 * H, 0.013 * H), side + 'ForeArm')
        an = J[side + 'Foot']
        ring_balls_c = [(an[0] + limb * 1.08 * math.sin(2 * math.pi * i / 14), an[1] + 0.045 * H, an[2] + limb * 1.08 * math.cos(2 * math.pi * i / 14)) for i in range(14)]
        for i, p in enumerate(ring_balls_c): ball(f'{side}bootfur{i}', felt, p, (0.013 * H, 0.013 * H, 0.013 * H), side + 'Leg')

if SPEC.get('dots') and not V2:   # pyjama dots, laid on the front and back of the top
    dm = mat('dots', '#ffffff', 0.9)
    for i, (x_, y_) in enumerate(((-0.55, 0.30), (0.45, 0.45), (0.0, 0.70), (-0.40, 0.95), (0.60, 0.90), (0.15, 0.18))):
        for z_ in (1, -1):
            ball(f'dot{i}{z_}', dm, (x_ * torso_rx * 0.85, hip_y + 0.04 * H + y_ * (chest_y - hip_y), z_ * torso_rx * 0.80 * math.sqrt(1 - (x_ * 0.8) ** 2)), (0.017 * H, 0.017 * H, 0.010 * H), 'Spine' if y_ < 0.5 else 'Spine1')

if SPEC.get('reindeer'):
    bone_m = mat('antler', COL.get('horn', '#f3e7cf'), 0.55); small = SPEC.get('buds')
    for side, m in SIDES.items():
        base = (m * hx * 0.28, hcy + hy * 0.90, hcz - hz * 0.10)
        if small:
            rigid(blob(side + 'bud', bone_m, [('c', base, (m * hx * 0.36, hcy + hy * 1.22, hcz - hz * 0.12), hx * 0.09, hx * 0.075)], V * 0.7, keep=0.5, smooth_it=2), 'Head')
            continue
        mid = (m * hx * 0.62, hcy + hy * 1.45, hcz - hz * 0.30); tip = (m * hx * 0.72, hcy + hy * 2.05, hcz - hz * 0.10)
        shapes = [('c', base, mid, hx * 0.095, hx * 0.075), ('c', mid, tip, hx * 0.075, hx * 0.055),
                  ('c', mid, (m * hx * 1.12, hcy + hy * 1.68, hcz - hz * 0.22), hx * 0.062, hx * 0.048),
                  ('c', (m * hx * 0.44, hcy + hy * 1.16, hcz - hz * 0.2), (m * hx * 0.40, hcy + hy * 1.52, hcz + hz * 0.24), hx * 0.058, hx * 0.045)]
        rigid(blob(side + 'antler', bone_m, shapes, V * 0.6, keep=0.45, smooth_it=2), 'Head')
    if SPEC.get('spots'):
        sm_ = mat('spot', '#fff6ea', 0.9)
        for i, (a, z_) in enumerate(((0.35, -0.55), (-0.45, -0.30), (0.62, -0.05), (-0.70, 0.12), (0.25, 0.18), (-0.20, -0.65), (0.80, -0.45))):
            k = math.sqrt(1 - (z_ * 0.8) ** 2 * 0.5)
            ball(f'spot{i}', sm_, (body_rx * math.sin(a) * k * 0.99, body_y + body_ry * math.cos(a) * k * 0.99, z_ * body_rz), (0.024 * H, 0.012 * H, 0.024 * H), 'Hips' if z_ < -0.2 else 'Spine')
    if SPEC.get('harness'):
        red_ = mat('harness', '#d8344a', 0.4); gold_ = mat('gold', '#e7c35a', 0.3)
        zc = front_z * 0.55
        for i in range(48):
            a = 2 * math.pi * i / 48
            p = (body_rx * 1.02 * math.sin(a), body_y + body_ry * 1.02 * math.cos(a), zc)
            ball(f'harn{i}', gold_ if i % 8 == 4 else red_, p, (0.022 * H, 0.022 * H, 0.028 * H), 'Chest')

# ---------------------------------------------------------------- ep 45 v4: Christmas clothes
def ring_tube(name, centre, rx, rz, r, material, bone_names, n=44, wave=0.0):
    shapes = []
    for k in range(n):
        a = k / n * math.tau
        b = (k + 1) / n * math.tau
        pa = (centre[0] + math.sin(a) * rx, centre[1] + math.sin(a * 6) * wave, centre[2] + math.cos(a) * rz)
        pb = (centre[0] + math.sin(b) * rx, centre[1] + math.sin(b * 6) * wave, centre[2] + math.cos(b) * rz)
        shapes.append(('c', pa, pb, r, r))
    o = blob(name, material, shapes, min(V, r * 0.55) if not QUAD else r * 0.55, keep=0.35, smooth_it=3)
    skin(o, bone_names, power=4)
    return o

X = SPEC.get('xmas', {})
if X and not QUAD and not V2:
    trim_m = mat('trim', X.get('trimColour', '#f7f4ee'), 0.9)
    if X.get('collar'):
        ring_tube('collar', (0, neck_y - 0.012 * H, 0.004 * H), torso_rx * 0.50, torso_rx * 0.46, 0.016 * H, trim_m, ['Spine2', 'Neck'])
    if X.get('hem'):
        flare = 1.55 if SPEC.get('outfit') == 'dress' else 1.0
        y = (hip_y - 0.05 * H) if SPEC.get('outfit') == 'dress' else hip_y + 0.040 * H
        ring_tube('hem', (0, y, 0), torso_rx * flare, torso_rx * (1.30 if flare > 1 else 0.84), 0.016 * H, trim_m, ['Hips', 'LeftUpLeg', 'RightUpLeg'] if flare > 1 else ['Hips', 'Spine'])
    if X.get('cuffs'):
        for side, m in SIDES.items():
            wr, el = Vector(J[side + 'Hand']), Vector(J[side + 'ForeArm'])
            a = wr.lerp(el, 0.16); b = wr.lerp(el, 0.02)
            c = blob(side + 'cuff', trim_m, [('c', tuple(a), tuple(b), limb * 1.22, limb * 1.22)], V * 0.7, keep=0.5, smooth_it=2)
            skin(c, [side + 'ForeArm'])
    if X.get('band'):
        ring_tube('band', (0, chest_y - 0.012 * H, 0.0), torso_rx * 1.0, torso_rx * 0.80, 0.010 * H, trim_m, ['Spine1', 'Spine2'], wave=0.010 * H)
    if X.get('scarf'):
        sm = mat('scarf', X['scarf'], 0.95)
        ring_tube('scarfring', (0, neck_y - 0.02 * H, 0.004 * H), torso_rx * 0.58, torso_rx * 0.54, 0.024 * H, sm, ['Spine2', 'Neck'])
        for k, (x, drop) in enumerate(((-0.30, 0.20), (0.12, 0.15))):
            t = blob('scarftail%d' % k, sm, [('c', (torso_rx * x, neck_y - 0.03 * H, torso_rx * 0.78), (torso_rx * x * 1.2, neck_y - drop * H, torso_rx * 0.98), 0.022 * H, 0.020 * H)], V * 0.7, keep=0.5, smooth_it=2)
            skin(t, ['Spine1', 'Spine2'], power=4)
    if X.get('apron'):
        am = mat('apron', X['apron'], 0.9)
        shapes = []
        for k in range(8):
            t = k / 7
            shapes.append(('e', (0, hip_y + 0.075 * H - t * 0.15 * H, torso_rx * (0.72 + 0.50 * t)), (torso_rx * (0.55 + 0.25 * t), 0.020 * H, torso_rx * 0.16)))
        a = blob('apron', am, shapes, V, keep=0.35, smooth_it=4)
        skin(a, ['Hips', 'LeftUpLeg', 'RightUpLeg'], power=4)
        ring_tube('apronband', (0, hip_y + 0.085 * H, 0), torso_rx * 1.02, torso_rx * 0.86, 0.008 * H, am, ['Hips', 'Spine'])
    if X.get('buttons'):
        bm_ = mat('button', X['buttons'], 0.4)
        for k in range(3):
            o = blob('btn%d' % k, bm_, [('e', (0, chest_y - 0.02 * H - k * 0.048 * H, torso_rx * 0.84), (0.011 * H, 0.011 * H, 0.008 * H))], 0.004 * H, keep=0.6, smooth_it=1)
            skin(o, ['Spine', 'Spine1', 'Spine2'], power=8)
    if X.get('hat'):
        hm = mat('xhat', X['hat'], 0.9)
        crown = head_c[1] + head_r[1] * 0.62
        cone = []
        for k in range(10):
            t = k / 9
            cone.append(('e', (head_r[0] * 0.75 * t * t, crown + head_r[1] * (0.18 + 0.85 * t - 0.45 * t * t * t), head_c[2] - head_r[2] * 0.05), (head_r[0] * (0.78 - 0.68 * t), head_r[1] * 0.16, head_r[2] * (0.78 - 0.68 * t))))
        h_ = blob('xhat', hm, cone, V, keep=0.3, smooth_it=5)
        rigid(h_, 'Head')
        ring_tube('xhatband', (0, crown + head_r[1] * 0.14, head_c[2]), head_r[0] * 0.84, head_r[2] * 0.86, 0.022 * H, mat('trim', X.get('trimColour', '#f7f4ee'), 0.9), ['Head'])
        tipx = head_r[0] * 0.75
        p = blob('xpom', mat('trim', X.get('trimColour', '#f7f4ee'), 0.9), [('e', (tipx, crown + head_r[1] * 0.60, head_c[2] - head_r[2] * 0.05), (0.028 * H, 0.028 * H, 0.028 * H))], V * 0.7, keep=0.5, smooth_it=2)
        rigid(p, 'Head')

# ---------------------------------------------------------------- v2 outfits
if V2: exec(open(os.path.join(HERE, 'v2outfit.py'), encoding='utf-8').read())

# ---------------------------------------------------------------- save and export
for o in bpy.data.objects:
    if '_place' in o: del o['_place']
# face outward everywhere, so single-sided materials never show holes
for o in bpy.data.objects:
    if o.type == 'MESH' and not o.data.shape_keys:
        bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free()
tris = 0; morphs = set()
for o in bpy.data.objects:
    if o.type != 'MESH': continue
    o.data.calc_loop_triangles(); tris += len(o.data.loop_triangles)
    if o.data.shape_keys: morphs.update(k.name for k in o.data.shape_keys.key_blocks[1:])

if os.environ.get('TRIS'):
    cnt = sorted(((len(o.data.loop_triangles), o.name) for o in bpy.data.objects if o.type == 'MESH'), reverse=True)
    print('TOPTRIS', cnt[:22]); grp = {}
    for n_, nm in cnt: grp[nm.rstrip('0123456789_')[:10]] = grp.get(nm.rstrip('0123456789_')[:10], 0) + n_
    print('GROUPS', sorted(grp.items(), key=lambda kv: -kv[1])[:14])
name = SPEC['name']
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, name + '.blend'))
glb = os.path.join(OUT, name + '.glb')
bpy.ops.export_scene.gltf(filepath=glb, export_format='GLB', export_morph=True, export_morph_normal=False,
                          export_skins=True, export_animations=False, export_yup=True)
info = {'name': name, 'label': SPEC.get('label', name), 'kind': 'animal' if ANIMAL else 'human', 'animal': ANIMAL,
        'legs': 4 if QUAD else 2, 'wings': bool(WINGS),
        'height': H, 'triangles': tris, 'bones': len(BONES), 'morphs': sorted(morphs), 'bytes': os.path.getsize(glb),
        'builder': 'projects/ep52-jolly-old-saint-nicholas/v6/cast/build_cartoon.py', 'licence': 'Own geometry made by this project; no third-party assets.'}
info.update(globals().get('INFO_EXTRA', {}))
json.dump(info, open(os.path.join(OUT, name + '.info.json'), 'w', encoding='utf-8'), indent=1)
print('BUILT', json.dumps({k: info[k] for k in ('name', 'triangles', 'bones', 'bytes')}), 'morphs', len(morphs))
