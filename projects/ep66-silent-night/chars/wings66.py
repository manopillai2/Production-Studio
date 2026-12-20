# wings66.py: angel wings (exec'd by upgrade_rig_v3.py after the v3 weights, shares its globals).
# Bones WingL1..3 / WingR1..3 (shoulder, elbow, hand) under Spine2. Bind pose = FOLDED (a teardrop on the back).
# Shape key 'wingOpen' on each wing mesh: 0 = folded, 1 = open (span 1.20 m at height 1.25, raised ~15 deg).
# The bones sit along the OPEN wing; flap / breath / flutter are bone rotations on top (Wing1 at any time, Wing2/3 when open).
# Coordinates here are the CHARACTER frame (x = left, y = up, z = front); CV() converts to Blender.
from mathutils.bvhtree import BVHTree as _BVH

WK = OPT['wings']                                   # size factor = height / 1.25
def CV(x, y, z): return Vector((x, -z, y))
_iv, _if = [], []
for o_ in meshes:
    if KIND[o_.name] in ('hand', 'hair'): continue
    base_ = len(_iv); _iv += wpos(o_)
    Wo_ = read_w(o_); arm_ = [any(k in w for k in ('LeftArm', 'RightArm', 'LeftForeArm', 'RightForeArm')) and sum(v for k, v in w.items() if 'Arm' in k) > 0.6 for w in Wo_]
    for f_ in o_.data.polygons:
        if not any(arm_[i] for i in f_.vertices): _if.append([base_ + i for i in f_.vertices])
TORSO = _BVH.FromPolygons(_iv, _if)
def back_z(x, y):
    """the most backward surface (character z, negative) near (x, y); None outside the body"""
    best = None
    for dx in (-0.02 * WK, 0.0, 0.02 * WK):
        h = TORSO.ray_cast(CV(x + dx, y, -1.5), Vector((0, -1, 0)), 3.0)
        if h[0] is not None:
            z = -h[0].y
            if abs(z) < 0.5 and (best is None or z < best): best = z
    return best

sh_y = BH('LeftArm').z
_zs = [back_z(x * WK, sh_y - 0.03 * WK) for x in (0.0, 0.03, 0.06, 0.09)]
ZB = min(z for z in _zs if z is not None)           # back of the robe at the shoulder blades

# ---- the open wing: three bones
P0 = Vector((0.060 * WK, sh_y - 0.060 * WK, ZB - 0.004 * WK))
P1 = P0 + Vector((0.120, 0.075, -0.035)) * WK
P2 = P1 + Vector((0.160, 0.055, -0.015)) * WK
P3 = P2 + Vector((0.160, 0.000, 0.000)) * WK
JO = [P0, P1, P2, P3]
def chain_point(s):
    """s in 0..3 along the open bone chain"""
    i = min(2, int(s)); return JO[i].lerp(JO[i + 1], s - i)

# ---- feather list: (row, i, n, open: s along chain, angle (deg, 0 = out, -90 = down), length, width, layer;
#                  folded: u along the teardrop 0 top .. 1 tip, v across -1 inner .. 1 outer, length)
FEATHERS = []
def rows(name, n, s0, s1, a0, a1, L0, L1, W, layer, u0, u1, FL0, FL1):
    for i in range(n):
        t = i / (n - 1)
        v = math.sin(i * 2.399963) * 0.55 if name != 'prim' else (0.55 - 1.1 * t) * (1 - t)
        FEATHERS.append(dict(row=name, s=s0 + (s1 - s0) * t, ang=a0 + (a1 - a0) * t, L=(L0 + (L1 - L0) * t) * WK, W=W * WK, layer=layer,
                             u=u0 + (u1 - u0) * t, v=v, FL=(FL0 + (FL1 - FL0) * t) * WK))
#     name     n  chain span   open angle    open length   width  layer  folded u     folded length
rows('small', 8, 0.05, 2.30, -100, -80, 0.060, 0.070, 0.055, 3, 0.00, 0.20, 0.110, 0.130)
rows('cov', 10, 0.08, 2.45, -105, -68, 0.115, 0.125, 0.070, 2, 0.03, 0.34, 0.190, 0.220)
rows('sec', 9, 0.15, 2.05, -102, -80, 0.200, 0.235, 0.085, 1, 0.12, 0.52, 0.270, 0.300)
rows('prim', 9, 2.05, 3.00, -82, -8, 0.235, 0.105, 0.072, 0, 0.30, 0.72, 0.300, 0.190)

FL = 0.62 * WK                                       # folded length
FTOP = sh_y + 0.050 * WK                             # the top of the folded wing stands above the shoulder joint
def fold_x(u):
    """inner and outer edge of the folded teardrop at u (0 top .. 1 tip)"""
    inner = lerp(0.050, 0.100, sm01(u / 0.45)) + 0.030 * sm01((u - 0.7) / 0.3)
    width = 0.180 * (math.sin(math.pi * min(1.0, 0.10 + 0.90 * u)) ** 0.55 if u < 0.999 else 0.0)
    return inner * WK, (inner + max(0.012, width)) * WK
def fold_axis(u):
    a, b = fold_x(u); return (a + b) / 2, FTOP - u * FL

NS, NC = 7, (-1.0, -0.55, 0.0, 0.55, 1.0)
def prof(s): return max(0.10, math.sqrt(max(0.0, 1 - ((s - 0.45) / 0.56) ** 2))) if s < 0.995 else 0.12

def open_vert(f, s, c):
    base = chain_point(f['s'])
    a = math.radians(f['ang']); d = Vector((math.cos(a), math.sin(a), 0)); side = Vector((-d.y, d.x, 0))
    w = f['W'] * prof(s) / 2
    z = -0.006 * f['layer'] * WK - 0.004 * c * c * WK + 0.0012 * ((f['row'] != 'small') and s) * WK
    return base - d * 0.012 * WK + d * (f['L'] * s) + side * (c * w) + Vector((0, 0, z))

def fold_vert(f, s, c, sign):
    # the feather runs from (u, v) down the teardrop, converging on its tip
    u0 = f['u']; u1 = min(1.0, u0 + f['FL'] / FL)
    u = lerp(u0, u1, s)
    a, b = fold_x(u); mid, half = (a + b) / 2, (b - a) / 2
    x = mid + half * f['v'] * (1 - 0.6 * sm01((u - 0.75) / 0.25)) + c * min(f['W'] * prof(s) * 0.42, half * 0.95)
    x = min(b + 0.006 * WK, max(a - 0.006 * WK, x))
    y = FTOP - u * FL - 0.012 * WK * c * c - 0.020 * WK * sm01(1 - u / 0.10) * abs(x - mid) / max(half, 1e-4)
    zs = back_z(sign * x, min(y, sh_y - 0.02 * WK))
    if zs is None: zs = back_z(sign * min(x, 0.08 * WK), min(y, sh_y - 0.02 * WK))
    if zs is None: zs = ZB
    z = min(zs, ZB + 0.02 * WK) - (0.001 + 0.018 * sm01((u - 0.05) / 0.45)) * WK - 0.005 * f["layer"] * WK * sm01(u / 0.3) - 0.022 * WK * u - 0.004 * c * c * WK - 0.003 * s * WK - 0.022 * WK * sm01((x / WK - 0.085) / 0.06) * (1 - sm01((u - 0.35) / 0.25))
    return Vector((x, y, z)), min(zs, ZB + 0.02 * WK)

wm = bpy.data.materials.new('wingFeather'); wm.use_nodes = True
nt_ = wm.node_tree; bs_ = nt_.nodes['Principled BSDF']
vc_ = nt_.nodes.new('ShaderNodeVertexColor'); vc_.layer_name = 'Col'
nt_.links.new(vc_.outputs['Color'], bs_.inputs['Base Color'])
bs_.inputs['Roughness'].default_value = 0.55; bs_.inputs['Metallic'].default_value = 0.0
def lin(h): return [((int(h[i:i + 2], 16) / 255 + 0.055) / 1.055) ** 2.4 for i in (1, 3, 5)]
WHITE, PERI, SHAFT = lin('#FDFDFD'), lin('#DCE6F7'), lin('#C9D6EF')

# depth smoothing for the folded pose: per x column the surface cannot jump between neighbouring rows (the fold lies like one wing)
def build_wing(sign, side_name):
    fold_co, open_co, cols, faces, wts = [], [], [], [], []
    for fi, f in enumerate(FEATHERS):
        base = len(fold_co)
        grid = []
        for j in range(NS):
            s = j / (NS - 1)
            for c in NC:
                p, zs = fold_vert(f, s, c, sign)
                grid.append(p)
        zmin_off = 0.0
        for j in range(NS):
            s = j / (NS - 1)
            for k, c in enumerate(NC):
                p = grid[j * len(NC) + k]
                o = open_vert(f, s, c)
                fold_co.append(CV(sign * p.x, p.y, p.z)); open_co.append(CV(sign * o.x, o.y, o.z))
                t = sm01((s - 0.35) / 0.65)
                col = [lerp(WHITE[i], PERI[i], t) for i in range(3)]
                if c == 0.0 and 0.05 < s < 0.85: col = [lerp(col[i], SHAFT[i], 0.7) for i in range(3)]
                if abs(c) == 1.0: col = [lerp(col[i], PERI[i], 0.55) for i in range(3)]
                cols.append(col)
                # weights by the feather's place along the chain (blended round the joints)
                q = f['s']
                w1 = 1 - sm01((q - 0.75) / 0.5); w3 = sm01((q - 1.75) / 0.5); w2 = max(0.0, 1 - w1 - w3)
                wts.append({f'Wing{side_name}1': w1, f'Wing{side_name}2': w2, f'Wing{side_name}3': w3})
        n = len(NC)
        for j in range(NS - 1):
            for k in range(n - 1):
                q = [base + j * n + k, base + (j + 1) * n + k, base + (j + 1) * n + k + 1, base + j * n + k + 1]
                faces.append(q if sign > 0 else q[::-1])
    name = f'm_wing{side_name}'
    me = bpy.data.meshes.new(name); me.from_pydata(fold_co, [], faces); me.update()
    for p_ in me.polygons: p_.use_smooth = True
    me.materials.append(wm)
    ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    for i, c in enumerate(cols): ca.data[i].color = (*c, 1.0)
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    o.parent = rig; o.matrix_parent_inverse = rig.matrix_world.inverted()
    write_w(o, wts)
    md = o.modifiers.new('rig', 'ARMATURE'); md.object = rig
    o.shape_key_add(name='Basis', from_mix=False)
    kb = o.shape_key_add(name='wingOpen', from_mix=False)
    for i, co in enumerate(open_co): kb.data[i].co = co
    kb.value = 0.0
    return o

bpy.context.view_layer.objects.active = rig
for o_ in bpy.context.selected_objects: o_.select_set(False)
rig.select_set(True); bpy.ops.object.mode_set(mode='EDIT')
eb = rig.data.edit_bones
for sign, sn in ((1, 'L'), (-1, 'R')):
    par = 'Spine2'
    for k in range(3):
        a, b = JO[k], JO[k + 1]
        e = eb.new(f'Wing{sn}{k + 1}')
        e.head = IMW @ CV(sign * a.x, a.y, a.z); e.tail = IMW @ CV(sign * b.x, b.y, b.z)
        e.parent = eb[par]; e.use_connect = False
        e.align_roll(IMW.to_3x3() @ Vector((0, 1, 0)))      # local Z = backward: a rotation about local Z raises / lowers the wing
        par = e.name
        NEW.append((e.name, CV(sign * a.x, a.y, a.z), CV(sign * b.x, b.y, b.z), 'Spine2' if k == 0 else f'Wing{sn}{k}', None))
bpy.ops.object.mode_set(mode='OBJECT')
WING_OBJS = [build_wing(1, 'L'), build_wing(-1, 'R')]
for o_ in WING_OBJS: STATS[o_.name] = 'wing'
HEM['wings'] = {'scale': WK, 'backZ': round(ZB, 4), 'shoulderY': round(sh_y, 4), 'foldTop': round(FTOP, 4), 'foldBottom': round(FTOP - FL, 4), 'jointsOpen': [[round(v, 4) for v in p] for p in JO]}
