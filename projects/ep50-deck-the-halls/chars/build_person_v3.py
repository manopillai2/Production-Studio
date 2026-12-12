# Bunny Meadow cartoon character builder: people and animals from one JSON spec, built entirely from our own geometry
# (no third-party model, so no third-party licence). Output: rigged GLB with Mixamo bone names (engine/MoveMaker.js moves
# work on it), face and mouth shape keys (ARKit / viseme names), a .blend and an info JSON.
#   blender --background --python-exit-code 1 --python build_person_v2.py -- <spec.json> <outDir>
# PEOPLE ONLY, v2 detail pass (skin vertex colours, fabric textures, hands, shoes, hair locks, eyes). Same skeleton, bone names and morph keys as build_cartoon.py.
# All positions below are in the CHARACTER frame: x = the character's left, y = up, z = front. Metres.
import bpy, bmesh, json, math, os, sys, random
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import v2_tex as T
from looks_v3 import LOOKS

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

def blob(name, material, shapes, voxel, keep=0.35, smooth_it=6, warp=None):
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
    if warp:
        for v in o.data.vertices: v.co = warp(v.co.copy())
    dec = o.modifiers.new('thin', 'DECIMATE'); dec.ratio = keep
    bpy.ops.object.modifier_apply(modifier=dec.name)
    for p in o.data.polygons: p.use_smooth = True
    return o


# ================================================================ v2 helpers: textures, vertex colours, UVs, tubes, patches
TEXMAP = {}      # material name -> texture recipe, applied to the materials at the end
def tmat(name, hexcol, rough, kind=None, size=0.12, nstr=1.0, **kw):
    """A material that may carry a tiling fabric texture (colour + normal map). size = metres per tile."""
    m = mat(name, hexcol, rough)
    if kind and name not in TEXMAP: TEXMAP[name] = dict(kind=kind, hex=hexcol, size=size, nstr=nstr, kw=kw)
    return m

def _img(name, arr, colour=True):
    h, w = arr.shape[:2]
    if arr.shape[2] == 3: arr = np.dstack([arr, np.ones((h, w))])
    im = bpy.data.images.new(name, w, h, alpha=True)
    im.pixels.foreach_set(np.flipud(arr).astype(np.float32).ravel())   # Blender images run bottom-up
    if not colour: im.colorspace_settings.name = 'Non-Color'
    im.pack(); return im

def _tex_node(nt, im, name):
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = im; t.interpolation = 'Linear'; t.extension = 'REPEAT'; t.label = name
    return t

def apply_textures():
    for o in bpy.data.objects:
        if o.type == 'MESH' and not o.data.uv_layers and o.data.materials and o.data.materials[0].name in TEXMAP:
            uv_cube(o, TEXMAP[o.data.materials[0].name]['size'])
    gens = {'knit': T.knit, 'rib': T.rib, 'denim': T.denim, 'cord': T.cord, 'twill': T.twill, 'pile': T.pile, 'hair': T.hairstreak}
    for name, rec in TEXMAP.items():
        m = MATS[name]; nt = m.node_tree; b = nt.nodes['Principled BSDF']
        col, h = gens[rec['kind']](T.hex2rgb(rec['hex']), **rec['kw'])
        # tiny image textures are exported as JPEG; keep the colour map close to the flat colour (the factor stays white)
        t = _tex_node(nt, _img(name + '_col', col), 'col'); b.inputs['Base Color'].default_value = (1, 1, 1, 1)
        nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
        # the texture is authored in sRGB, so mark colour data as sRGB (default)
        if rec['nstr'] <= 0: continue
        nrm = _img(name + '_nrm', T.normal_from_height(h, 2.2 * rec['nstr']), colour=False)
        nn = nt.nodes.new('ShaderNodeNormalMap'); nn.inputs['Strength'].default_value = 1.0
        tn = _tex_node(nt, nrm, 'nrm')
        nt.links.new(tn.outputs['Color'], nn.inputs['Color']); nt.links.new(nn.outputs['Normal'], b.inputs['Normal'])

def uv_cube(o, size):
    """Box projection in metres: fabric tiles keep one scale on every part; the seams of a repeating weave do not show."""
    me = o.data; uv = me.uv_layers.new(name='UVMap')
    for poly in me.polygons:
        n = poly.normal; ax = max(range(3), key=lambda i: abs(n[i]))
        for li in poly.loop_indices:
            c = me.vertices[me.loops[li].vertex_index].co
            a, b = [(c.y, c.z), (c.x, c.z), (c.x, c.y)][ax]
            uv.data[li].uv = (a / size, b / size)

def uv_tube(o, a, b, size, around=None):
    """u runs around the axis a->b (metres), v along it, so ribs and stitch columns follow the limb / garment."""
    me = o.data; uv = me.uv_layers.new(name='UVMap')
    A, Bv = B(a), B(b); ax = (Bv - A).normalized()
    ref = Vector((0, 0, 1)) if abs(ax.z) < 0.9 else Vector((1, 0, 0))
    e1 = ref.cross(ax).normalized(); e2 = ax.cross(e1)
    R = around or 0.05
    for poly in me.polygons:
        angs = []; vs = []
        for li in poly.loop_indices:
            d = me.vertices[me.loops[li].vertex_index].co - A
            angs.append(math.atan2(d.dot(e2), d.dot(e1))); vs.append(d.dot(ax))
        ref0 = angs[0]
        angs = [ref0 + ((x - ref0 + math.pi) % (2 * math.pi) - math.pi) for x in angs]
        for li, an, v in zip(poly.loop_indices, angs, vs):
            uv.data[li].uv = (an * R / size, v / size)

def paint(o, fn):
    """Vertex colours (multipliers on the material colour). fn(p, n) with p, n in the character frame -> (r, g, b)."""
    me = o.data
    ca = me.color_attributes.get('Col') or me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    for v in me.vertices:
        p = (v.co.x, v.co.z, -v.co.y); n = Vector((v.normal.x, v.normal.z, -v.normal.y))
        r, g, bl = fn(p, n); ca.data[v.index].color = (r, g, bl, 1.0)
    me.color_attributes.active_color = ca
    return o

def gauss(d, w): return math.exp(-(d / w) ** 2)

def mesh_of(name):
    return bpy.data.objects['m_' + name]

def bvh_of(objs):
    if not isinstance(objs, (list, tuple)): objs = [objs]
    verts, tris = [], []
    for o in objs:
        base = len(verts); verts += [v.co.copy() for v in o.data.vertices]
        o.data.calc_loop_triangles(); tris += [tuple(base + i for i in t.vertices) for t in o.data.loop_triangles]
    return BVHTree.FromPolygons(verts, tris)

def snap(bvh, p, lift=0.0):
    """Nearest point on the surface to p (character frame), pushed out by `lift`; returns (point, normal) in the character frame."""
    loc, nor, idx, dist = bvh.find_nearest(B(p))
    if loc is None: return p, Vector((0, 0, 1))
    q = loc + nor * lift
    return (q.x, q.z, -q.y), Vector((nor.x, nor.z, -nor.y))

def cast(bvh, origin, direction, lift=0.0):
    hit = bvh.ray_cast(B(origin), B(direction) - B((0, 0, 0)))
    if hit[0] is None: return None, None
    q = hit[0] + hit[1] * lift
    return (q.x, q.z, -q.y), Vector((hit[1].x, hit[1].z, -hit[1].y))

def catmull(pts, n=12):
    P = [Vector(p) for p in pts]; out = []
    P = [P[0] * 2 - P[1]] + P + [P[-1] * 2 - P[-2]]
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        for k in range(n):
            t = k / n
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    out.append(P[-2]); return out

def tube(name, material, pts, radii, bones=None, seg=8, flat=1.0, steps=10, smooth=True, weights=None, power=4, cap=True):
    """A tapered tube (hair lock, fringe, strap, stitch row) along a Catmull-Rom path; radii: one per control point."""
    path = catmull(pts, steps) if len(pts) > 2 else [Vector(pts[0]).lerp(Vector(pts[1]), i / steps) for i in range(steps + 1)]
    n = len(path); rad = []
    for i in range(n):
        f = i / (n - 1) * (len(radii) - 1); k = min(int(f), len(radii) - 2); t = f - k
        rad.append(radii[k] * (1 - t) + radii[k + 1] * t)
    bm = bmesh.new(); rings = []
    prev_n = None
    for i, (c, r) in enumerate(zip(path, rad)):
        t = (path[min(i + 1, n - 1)] - path[max(i - 1, 0)]).normalized()
        ref = Vector((0, 0, 1)) if prev_n is None and abs(t.z) < 0.9 else (prev_n or Vector((1, 0, 0)))
        nn = (ref - t * ref.dot(t))
        if nn.length < 1e-6: nn = Vector((1, 0, 0)) - t * t.x
        nn.normalize(); bn = t.cross(nn); prev_n = nn
        rings.append([bm.verts.new(B(c + nn * math.cos(a) * r + bn * math.sin(a) * r * flat)) for a in [2 * math.pi * j / seg for j in range(seg)]])
    for i in range(n - 1):
        for j in range(seg):
            bm.faces.new((rings[i][j], rings[i][(j + 1) % seg], rings[i + 1][(j + 1) % seg], rings[i + 1][j]))
    if cap:
        for end, d in ((0, -1), (n - 1, 1)):
            tip = bm.verts.new(B(path[end] + (path[end] - path[end - d]).normalized() * rad[end] * 0.6))
            for j in range(seg):
                a, b2 = rings[end][j], rings[end][(j + 1) % seg]
                bm.faces.new((a, b2, tip) if d == 1 else (b2, a, tip))
    o = new_object(name, bm, material, smooth)
    if bones is None: pass
    elif len(bones) == 1: rigid(o, bones[0])
    else: skin(o, bones, power=power)
    return o

def dashes(name, material, points, tangents, rl, rs, bones, normals=None):
    """Many small ellipsoids lying along tangents (stitches, beads, studs): one mesh."""
    bm = bmesh.new()
    for i, (c, t) in enumerate(zip(points, tangents)):
        ret = bmesh.ops.create_uvsphere(bm, u_segments=10, v_segments=6, radius=1.0)
        t = Vector(t).normalized(); nrm = Vector(normals[i]) if normals else Vector((0, 0, 1))
        s = nrm - t * nrm.dot(t); s = s.normalized() if s.length > 1e-5 else Vector((1, 0, 0)); w = t.cross(s)
        for v in ret['verts']:
            q = Vector((v.co.x, v.co.y, v.co.z))
            local = t * (q.x * rl) + w * (q.y * rs) + s * (q.z * rs * 0.8)
            v.co = B(Vector(c) + local)
    o = new_object(name, bm, material)
    if len(bones) == 1: rigid(o, bones[0])
    else: skin(o, bones, power=4)
    return o

def pillow(name, material, centre, du, dv, w, h, bvh, direction, lift, puff, shape='rect', bones=('Spine1',), corner=0.35, seg=48, rings=7):
    """A soft raised patch (pocket, badge, button, buckle) laid on a surface along `direction`.
    du, dv: in-plane unit vectors; w, h: half sizes (m)."""
    def rho(a):
        c, s = math.cos(a), math.sin(a)
        if shape == 'rect':
            e = 2.0 + 6.0 * (1 - corner)
            return 1.0 / ((abs(c) ** e + abs(s) ** e) ** (1 / e))
        if shape == 'star':
            return 0.62 + 0.38 * (0.5 + 0.5 * math.cos(5 * (a - math.pi / 2)))
        if shape == 'heart':
            return 1.0
        return 1.0
    centre = Vector(centre); du = Vector(du).normalized(); dv = Vector(dv).normalized(); dirn = Vector(direction).normalized()
    verts, faces = [], []
    qc, _nc = cast(bvh, tuple(centre - dirn * 0.4), tuple(dirn), 0.0)
    pts = [(0.0, 0.0, 0.0)] + [(k / rings, 2 * math.pi * i / seg, 0) for k in range(1, rings + 1) for i in range(seg)]
    for k, a, _ in pts:
        r = k * (rho(a) if k else 1.0)
        x, y = r * math.cos(a), r * math.sin(a)
        if shape == 'heart' and k:
            t = a; hx_ = 16 * math.sin(t) ** 3 / 17; hy_ = (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 17
            x, y = hx_ * k, hy_ * k
        o3 = centre + du * x * w + dv * y * h - dirn * 0.4
        q, nrm = cast(bvh, tuple(o3), tuple(dirn), 0.0)
        if q is None:
            ref = Vector(qc) if qc else centre
            q, nrm = snap(bvh, tuple(centre + du * x * w + dv * y * h + (ref - centre).dot(dirn) * dirn), 0.0)
        prof = (1 - k ** 2.6) ** 0.55 if k else 1.0
        verts.append(B(Vector(q) + nrm * (lift + puff * prof)))
    for i in range(seg): faces.append((0, 1 + i, 1 + (i + 1) % seg))
    for k in range(1, rings):
        a, b2 = 1 + (k - 1) * seg, 1 + k * seg
        faces += [(a + i, b2 + i, b2 + (i + 1) % seg, a + (i + 1) % seg) for i in range(seg)]
    me = bpy.data.meshes.new('m_' + name); me.from_pydata(verts, [], faces); me.update()
    for p_ in me.polygons: p_.use_smooth = True
    me.materials.append(material)
    o = bpy.data.objects.new('m_' + name, me); bpy.context.collection.objects.link(o)
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    if len(bones) == 1: rigid(o, bones[0])
    else: skin(o, list(bones), power=4)
    return o

def thicken(o, t):
    sol = o.modifiers.new('thick', 'SOLIDIFY'); sol.thickness = t; sol.offset = 1
    bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier=sol.name)

def torus(name, material, c, R, r, bones, n=40, m_=10, flat=1.0, axis='y', zs=1.0):
    """A ring (collar, cuff, hoop, scrunchie) round `axis` through c; zs squeezes it front-to-back (or the second ring axis)."""
    bm = bmesh.new(); rows = []
    for i in range(n):
        a = 2 * math.pi * i / n; row = []
        for j in range(m_):
            b2 = 2 * math.pi * j / m_
            rr = R + r * math.cos(b2); mi = r * math.sin(b2) * flat
            u, w = rr * math.sin(a), rr * math.cos(a) * zs
            q = {'y': (u, mi, w), 'x': (mi, u, w), 'z': (u, w, mi)}[axis]
            row.append(bm.verts.new(B((c[0] + q[0], c[1] + q[1], c[2] + q[2]))))
        rows.append(row)
    for i in range(n):
        for j in range(m_):
            bm.faces.new((rows[i][j], rows[(i + 1) % n][j], rows[(i + 1) % n][(j + 1) % m_], rows[i][(j + 1) % m_]))
    o = new_object(name, bm, material)
    if len(bones) == 1: rigid(o, bones[0])
    else: skin(o, bones, power=4)
    return o

def img_mat(name, arr, rough=0.5, alpha=False):
    """A material whose colour (and optionally alpha) comes from a small generated image."""
    if name in MATS: return MATS[name]
    m = mat(name, '#ffffff', rough); nt = m.node_tree; b = nt.nodes['Principled BSDF']
    t = _tex_node(nt, _img(name, arr), name); t.extension = 'EXTEND'
    nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    if alpha:
        nt.links.new(t.outputs['Alpha'], b.inputs['Alpha']); m.surface_render_method = 'BLENDED'
    return m

def seam_stitches(name, material, bvh, a, b, n, lift, rl, rs, bones, sway=None):
    """A dashed stitch row from a to b, snapped to the garment surface."""
    pts, tans, nrms = [], [], []
    for i in range(n):
        t = (i + 0.5) / n; p = Vector(a).lerp(Vector(b), t)
        if sway: p = p + Vector(sway(t))
        q, nr = snap(bvh, tuple(p), lift); pts.append(q); nrms.append(nr)
        t2 = Vector(b) - Vector(a); tans.append(t2 - nr * t2.dot(nr))
    return dashes(name, material, pts, tans, rl, rs, bones, nrms)

# ---------------------------------------------------------------- proportions
head_ry = HEAD_H / 2
head_r = (head_ry * SPEC.get('headWide', 1.06), head_ry, head_ry * SPEC.get('headDepth', 0.98))
CHIN = SPEC.get('chin', 0.0); CHEEK = SPEC.get('cheekFull', 0.0); CHEEKY = SPEC.get('cheekY', -0.35)
def hscale(qy):
    """Width factor of the head at height qy (-1 chin .. 1 crown): fuller cheeks and a narrower / pointier or rounder chin."""
    t = max(0.0, min(1.0, (-qy - 0.30) / 0.70)); sm = t * t * (3 - 2 * t)
    return (1 + CHEEK * math.exp(-((qy - CHEEKY) / 0.38) ** 2)) * (1 - CHIN * sm)
chin_y = H - HEAD_H
head_c = (0.0, chin_y + head_ry, 0.012 * H)
neck_y = chin_y - SPEC.get('neckLen', 0.005) * H
hip_y = H * SPEC.get('hipRatio', 0.235)
chest_y = hip_y + (neck_y - hip_y) * 0.68
torso_rx = 0.100 * H * BUILD
shoulder_x = torso_rx * SPEC.get('shoulderK', 0.92)
shoulder_y = neck_y - SPEC.get('shoulderDrop', 0.045) * H
arm_len = (shoulder_y - hip_y) * SPEC.get('armK', 0.98)
HANDK = SPEC.get('handK', 1.0); FOOTK = SPEC.get('footK', 1.0)
TD = SPEC.get('torsoD', 0.78); BELLY = SPEC.get('belly', 0.0); CHESTK = SPEC.get('chestK', 1.0); WAISTK = SPEC.get('waistK', 1.0); HIPK = SPEC.get('hipK', 1.0)
KNOB = SPEC.get('knobby', 0.0)
ang = math.radians(SPEC.get('armAngle', 38))  # A-pose: arms down and out
def along(p, d, k): return (p[0] + d[0] * k, p[1] + d[1] * k, p[2] + d[2] * k)
leg_x = torso_rx * SPEC.get('legGap', 0.55)
knee_y = hip_y * 0.54
ankle_y = 0.045 * H
limb = 0.036 * H * SPEC.get('limbT', BUILD)
limbL = limb * SPEC.get('legT', 1.0)       # legs and shoes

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
    J[side + 'Tip'] = along(sh, d, arm_len * (0.88 + 0.24 * HANDK))
    J[side + 'Dir'] = d
    J[side + 'UpLeg'] = (m * leg_x, hip_y, 0.0)
    J[side + 'Leg'] = (m * leg_x * 1.02, knee_y, 0.004 * H)
    J[side + 'Foot'] = (m * leg_x * 1.05, ankle_y, 0.0)
    J[side + 'Toe'] = (m * leg_x * 1.05, ankle_y * 0.55, 0.075 * H * FOOTK)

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
        bone(side + 'ToeBase', J[side + 'Toe'], (J[side + 'Toe'][0], J[side + 'Toe'][1], 0.11 * H * FOOTK), side + 'Foot')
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

# ---------------------------------------------------------------- body parts
NAME = SPEC['name']
LK = LOOKS[NAME]
def lighten(hexcol, k=1.09):
    c = T.hex2rgb(hexcol); return '#%02x%02x%02x' % tuple(int(min(1.0, x * k) * 255) for x in c)
SKIN_BASE = lighten(COL['skin'], LK.get('skinLift', 1.09))   # the brightest tone; vertex colours shade it down (rosy, creased, shadowed)
skin_m = mat('skin', SKIN_BASE, 0.60)
fur_m = skin_m
top_m = tmat('top', COL.get('top', COL['skin']), 0.88, **LK['top'])
bottom_m = tmat('bottom', COL.get('bottom', COL['skin']), 0.86, **LK['bottom'])
shoe_m = mat('shoes', COL.get('shoes', COL['skin']), 0.50)
sole_m = mat('sole', LK['sole'], 0.65)
lace_m = mat('lace', LK.get('lace', '#f4efe4'), 0.8)
V = H * 0.0065  # voxel size
HANDINFO = {}; FEET = {}; EARBALLS = []; SCARF_OBJS = []; hcy_ = head_c[1]
dress = SPEC.get('outfit') == 'dress'
long_sleeve = SPEC.get('sleeves') == 'long'
long_legs = SPEC.get('legs') != 'shorts'

if not QUAD:
    def ripple(a, b, bumps):
        """Cloth gathers: radial bumps (t0, width, amp) along the garment axis a -> b."""
        A = B(a); ax = B(b) - A; L = ax.length; axn = ax / L
        def f(co):
            d = co - A; t = d.dot(axn) / L; r = d - axn * d.dot(axn)
            return A + axn * (t * L) + r * (1 + sum(amp * math.exp(-((t - t0) / w) ** 2) for t0, w, amp in bumps))
        return f
    tights_m = tmat('tights', LK['tights'], 0.85, 'knit', 0.05, 0.5, cols=10, rows=12, chunky=0.7) if LK.get('tights') else skin_m
    # torso
    torso = [('e', (0, chest_y - 0.01 * H, 0), (torso_rx * CHESTK, 0.105 * H, torso_rx * TD * CHESTK)),
             ('c', (0, hip_y + 0.05 * H, 0.004 * H), (0, chest_y, 0), torso_rx * 0.96 * WAISTK, torso_rx * 0.84 * WAISTK),
             ('e', (0, hip_y + 0.045 * H, 0.002 * H), (torso_rx * 0.97 * HIPK, 0.07 * H, torso_rx * TD * 1.02 * HIPK)),
             ('c', (-shoulder_x * 0.8, shoulder_y, 0), (shoulder_x * 0.8, shoulder_y, 0), limb * 1.25, limb * 1.25)]
    if BELLY:
        torso.append(('e', (0, hip_y + (chest_y - hip_y) * 0.42, torso_rx * TD * 0.30), (torso_rx * 0.95, (chest_y - hip_y) * 0.55, torso_rx * TD * (0.72 + BELLY))))
    if dress:
        for k in range(9):
            t = k / 8
            torso.append(('e', (0, hip_y + 0.08 * H - t * 0.13 * H, 0), (torso_rx * (1.0 + 0.55 * t), 0.022 * H, torso_rx * (0.85 + 0.45 * t))))
    def torso_warp(co):   # a soft belly under the waist and a little chest curve
        p = (co.x, co.z, -co.y)
        if p[2] > 0:
            co.y -= 0.0
        return co
    t_obj = blob('top', top_m, torso, V)
    if SPEC.get('xmas') and not dress:   # a jumper ends in a straight hem, never a bodysuit point
        for v_ in t_obj.data.vertices:
            if v_.co.z < hip_y + 0.035 * H: v_.co.z = hip_y + 0.035 * H + (v_.co.z - hip_y - 0.035 * H) * 0.08
    skin(t_obj, ['Hips', 'Spine', 'Spine1', 'Spine2'] + ([] if not dress else ['LeftUpLeg', 'RightUpLeg']), power=4)
    uv_tube(t_obj, (0, hip_y, 0), (0, neck_y, 0), LK['top']['size'], around=torso_rx)
    hips_obj = blob('hips', bottom_m, [('e', (0, hip_y + 0.025 * H, 0), (torso_rx * 0.97 * HIPK, 0.062 * H, torso_rx * (TD + 0.02) * HIPK))] +
                    [('c', J[s + 'UpLeg'], along(J[s + 'UpLeg'], (0, -1, 0), (hip_y - knee_y) * 0.4), limbL * 1.30, limbL * 1.18) for s in SIDES], V)
    skin(hips_obj, ['Hips', 'LeftUpLeg', 'RightUpLeg'], power=4)
    # neck
    NECKR = SPEC.get('neckR', 1.0)
    n_obj = blob('neck', skin_m, [('c', (0, neck_y - 0.03 * H, 0), (0, chin_y + 0.06 * H, 0), limb * 1.05 * NECKR, limb * 1.0 * NECKR)], V)
    skin(n_obj, ['Spine2', 'Neck', 'Head'])

    for side, m in SIDES.items():
        sh, el, wr, tip, d = J[side + 'Arm'], J[side + 'ForeArm'], J[side + 'Hand'], J[side + 'Tip'], J[side + 'Dir']
        sleeve_end = wr if long_sleeve else tuple(Vector(sh).lerp(Vector(el), 0.75))
        sw = ripple(sh, sleeve_end, [(0.50, 0.07, -0.045), (0.83, 0.05, 0.05), (0.93, 0.04, -0.035)]) if long_sleeve else None
        sl = blob(side + 'sleeve', top_m, [('c', sh, sleeve_end, limb * 1.28, limb * (0.98 if long_sleeve else 1.14))] + ([('e', el, (limb * (1.0 + KNOB), limb * (1.0 + KNOB), limb * (1.0 + KNOB)))] if KNOB and long_sleeve else []), V, warp=sw)
        skin(sl, [side + 'Shoulder', side + 'Arm'] + ([side + 'ForeArm'] if long_sleeve else []))
        uv_tube(sl, sh, sleeve_end, LK['top']['size'], around=limb * 1.1)
        if not long_sleeve:
            fa = blob(side + 'arm', skin_m, [('c', tuple(Vector(sh).lerp(Vector(el), 0.6)), el, limb * 0.92, limb * 0.86), ('c', el, wr, limb * 0.86, limb * 0.70)], V)
            skin(fa, [side + 'Arm', side + 'ForeArm', side + 'Hand'])
        # ---- hand: a soft palm, four separate chubby fingers with a relaxed curl, a thumb that points forward
        dv = Vector(d); inw = Vector((-m, 0, 0)); fr = Vector((0, 0, 1))
        wr_v, tip_v = Vector(wr), Vector(tip)
        hl = (tip_v - wr_v).length           # wrist to fingertip, straight
        P = hl * 0.44; Lf = hl * 0.70; fw = limb * 0.54 * HANDK ** 0.5; rf = limb * 0.265 * HANDK ** 0.5
        palm_c = wr_v + dv * P * 0.52
        shapes = [('e', tuple(palm_c), (limb * 0.62, P * 0.62, limb * 0.98), 24, 16, m * math.degrees(ang)),
                  ('c', tuple(wr_v - dv * 0.004 * H), tuple(wr_v + dv * P * 0.30), limb * 0.62, limb * 0.74)]
        hand = blob(side + 'hand', skin_m, shapes, limb * 0.10, keep=0.5, smooth_it=3)
        skin(hand, [side + 'ForeArm', side + 'Hand', side + 'HandIndex1', side + 'HandThumb1'], power=3)
        fb = [side + 'ForeArm', side + 'Hand', side + 'HandIndex1', side + 'HandThumb1']
        fingers = []
        for fi, (zf, lf) in enumerate(((1.5, 0.92), (0.5, 1.0), (-0.5, 0.93), (-1.5, 0.72))):
            base = wr_v + dv * P * 0.80 + fr * zf * fw
            mid = base + dv * Lf * lf * 0.50 + inw * Lf * 0.05
            end = mid + dv * Lf * lf * 0.40 + inw * Lf * lf * 0.20
            tube(side + f'finger{fi}', skin_m, [tuple(base), tuple(mid), tuple(end), tuple(end + (end - mid).normalized() * rf * 0.55)], [rf * 1.0, rf * 1.0, rf * 0.90, rf * 0.55], fb, seg=12, steps=4, power=3)
            fingers.append(tuple(end))
        ta, tb = Vector(J[side + 'ThumbA']), Vector(J[side + 'ThumbB'])
        tbase = wr_v + dv * P * 0.36 + fr * limb * 0.52 + inw * limb * 0.05
        tmid = tbase.lerp(ta, 0.9) + dv * 0.002 * H
        tend = tmid + (tb - ta).normalized() * Lf * 0.50 + dv * Lf * 0.10 + inw * Lf * 0.08
        tube(side + 'thumb', skin_m, [tuple(tbase), tuple(tmid), tuple(tend), tuple(tend + (tend - tmid).normalized() * limb * 0.15)], [limb * 0.40, limb * 0.36, limb * 0.31, limb * 0.18], fb, seg=12, steps=4, power=3)
        HANDINFO[side] = dict(m=m, fingers=fingers, thumb=tuple(tend), palm=tuple(palm_c), rf=rf)
        hipj, knee, ankle, toe = J[side + 'UpLeg'], J[side + 'Leg'], J[side + 'Foot'], J[side + 'Toe']
        if dress or not long_legs:
            end = tuple(Vector(hipj).lerp(Vector(knee), 0.8))
            if not dress:
                sh_obj = blob(side + 'shorts', bottom_m, [('c', hipj, end, limbL * 1.22, limbL * 1.10)], V)
                skin(sh_obj, ['Hips', side + 'UpLeg'])
            legm = blob(side + 'leg', tights_m, [('c', tuple(Vector(hipj).lerp(Vector(knee), 0.45)), knee, limbL * 1.05, limbL * 0.98), ('c', knee, ankle, limbL * 0.98, limbL * 0.84)], V)
            skin(legm, [side + 'UpLeg', side + 'Leg', side + 'Foot'])
            if LK.get('tights'): uv_tube(legm, hipj, ankle, 0.05, around=limb)
        else:
            lend = along(ankle, (0, 1, 0), 0.012 * H)
            lw = ripple(hipj, lend, [(0.52, 0.06, -0.035), (0.84, 0.05, 0.055), (0.95, 0.04, -0.03)])
            legm = blob(side + 'leg', bottom_m, [('c', hipj, knee, limbL * 1.22, limbL * 1.06), ('c', knee, lend, limbL * 1.06, limbL * 0.98)] + ([('e', knee, (limbL * (1.0 + KNOB), limbL * (1.0 + KNOB), limbL * (1.0 + KNOB)))] if KNOB else []), V, warp=lw)
            skin(legm, ['Hips', side + 'UpLeg', side + 'Leg'])
            uv_tube(legm, hipj, lend, LK['bottom']['size'], around=limb * 1.1)
        # ---- shoe: upper, rubber sole, toe bumper, laces
        ax_, ay_ = ankle[0], ankle[1]
        shoe = blob(side + 'foot', shoe_m, [('e', (ax_, ay_ * 0.62, 0.026 * H * FOOTK), (limbL * 1.22, ay_ * 0.58, 0.062 * H * FOOTK)),
                                            ('e', (ax_, ay_ * 0.70, 0.012 * H * FOOTK), (limbL * 1.12, ay_ * 0.62, 0.050 * H * FOOTK)),
                                            ('e', (ax_, ay_ * 0.78, -0.006 * H), (limbL * 1.10, ay_ * 0.70, limbL * 1.10))], V * 0.6, keep=0.4, smooth_it=3,
                    warp=lambda co, f=ay_ * 0.20: Vector((co.x, co.y, max(co.z, f))))
        skin(shoe, [side + 'Foot', side + 'ToeBase'])
        sole = blob(side + 'sole', sole_m, [('e', (ax_, ay_ * 0.15, 0.018 * H * FOOTK), (limbL * 1.25, ay_ * 0.15, 0.086 * H * FOOTK)),
                                            ('e', (ax_, ay_ * 0.15, -0.008 * H), (limbL * 1.13, ay_ * 0.15, limbL * 1.14))], V * 0.5, keep=0.4, smooth_it=3)
        skin(sole, [side + 'Foot', side + 'ToeBase'])
        FEET[side] = bvh_of(shoe)
        if LK.get('laces', True):
            for zz in (0.020, 0.034, 0.048):
                lp = []
                for t in (-1.0, -0.5, 0.0, 0.5, 1.0):
                    q, nr = snap(FEET[side], (ax_ + t * limbL * 0.95, ay_ * 1.6, zz * H * FOOTK), 0.0016 * H); lp.append(q)
                tube(side + 'lace%d' % int(zz * 1000), lace_m, lp, [0.0042 * H] * 5, [side + 'Foot', side + 'ToeBase'], seg=7, flat=0.7, steps=3)
        if LK.get('bootcuff'):
            torus(side + 'bootcuff', tmat('bootTrim', LK['bootcuff'], 0.92, 'pile', 0.07, 0.7), (ax_, ay_ * 1.12, 0.0), limbL * 1.12, 0.014 * H, [side + 'Foot', side + 'Leg'])
        if LK.get('strap'):
            sp = []
            for t in (-1, -0.5, 0.0, 0.5, 1):
                q, nr = snap(FEET[side], (ax_ + t * limbL * 1.25, ay_ * (1.15 - 0.35 * abs(t)), 0.016 * H), 0.0012 * H); sp.append(q)
            tube(side + 'strap', mat('strap', LK['strap'], 0.4), sp, [0.0045 * H] * 5, [side + 'Foot', side + 'ToeBase'], seg=8, flat=0.55, steps=5)
            q, nr = snap(FEET[side], (ax_ + m * limbL * 1.1, ay_ * 0.98, 0.016 * H), 0.002 * H)
            dashes(side + 'strapbtn', mat('buttonYellow', '#f4d37a', 0.35), [q], [(0, 1, 0)], 0.0075 * H, 0.0075 * H, [side + 'Foot', side + 'ToeBase'], [nr])
    if SPEC.get('outfit') == 'overalls':
        bib_m = bottom_m
        bib = blob('bib', bib_m, [('e', (0, hip_y + (chest_y - hip_y) * 0.42, torso_rx * (0.66 + (TD - 0.78) + BELLY * 0.35)), (torso_rx * 0.70 * CHESTK, (chest_y - hip_y) * 0.52, torso_rx * 0.40))], V)
        skin(bib, ['Hips', 'Spine', 'Spine1', 'Spine2'], power=4)
        for side, m in SIDES.items():
            strap = blob(side + 'strap', bib_m, [('c', (m * torso_rx * 0.42, chest_y - 0.02 * H, torso_rx * (0.98 + (TD - 0.78) + BELLY * 0.5)), (m * torso_rx * 0.55, shoulder_y + limb * 1.15, torso_rx * 0.22), limb * 0.34, limb * 0.34)], V * 0.7, keep=0.5, smooth_it=2)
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
bm = bmesh.new(); add_ellipsoid(bm, head_c, head_r, seg=96, rings=72)
head = new_object('head', bm, skin_m)
for v_ in head.data.vertices:      # fuller cheeks / pointier or rounder chin
    v_.co.x *= hscale((v_.co.z - head_c[1]) / head_ry)
rigid(head, 'Head')
if SPEC.get('doubleChin'):         # a soft roll under the chin
    bm = bmesh.new(); add_ellipsoid(bm, (0, head_c[1] - head_ry * 0.90, head_c[2] + head_r[2] * 0.12), (head_r[0] * 0.50, head_ry * 0.16, head_r[2] * 0.42), seg=48, rings=24)
    rigid(new_object('neckjowl', bm, skin_m), 'Head')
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
        sc_ = hscale((y - c[1]) / r[1]) if c is head_c else 1.0
        q = 1 - ((x - c[0]) / (r[0] * sc_)) ** 2 - ((y - c[1]) / r[1]) ** 2
        if q > 0:
            z = c[2] + r[2] * math.sqrt(q)
            best = z if best is None else max(best, z)
    return (best if best is not None else head_c[2]) + lift

def decal(name, material, cx, cy, rx, ry, lift, dome=0.0, rings=7, seg=40, shape=None):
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
    uvl = me.uv_layers.new(name='UVMap')
    for poly in me.polygons:
        for li in poly.loop_indices:
            k = me.loops[li].vertex_index
            uu, vv = pts[k]; uvl.data[li].uv = (0.5 + 0.5 * uu, 0.5 + 0.5 * vv)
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
eye_y = head_c[1] + hy * SPEC.get('eyeY', -0.04)
eye_rx, eye_ry = hx * 0.185 * SPEC.get('eyeSize', 1.0) * SPEC.get('eyeW', 1.0), hy * 0.235 * SPEC.get('eyeSize', 1.0) * SPEC.get('eyeH', 1.0)
lid_y = -0.35
for side, m in SIDES.items():
    ex = m * eye_dx
    layers = [('white', img_mat('eyeWhite', T.eyewhite_tex(), 0.25), 0, 0, 1.0, 1.0, 0.0022),
              ('iris', img_mat('iris', T.iris_tex(COL.get('eyes', '#4a2c17')), 0.2), -m * 0.08, -0.06, 0.78, 0.82, 0.0042),
              ('pupil', mat('pupil', '#120a06', 0.15), -m * 0.08, -0.06, 0.46, 0.50, 0.0056),
              ('glint', mat('glint', '#ffffff', 0.1), 0.22, 0.30, 0.22, 0.20, 0.0072),
              ('glint2', mat('glint', '#ffffff', 0.1), -0.24, -0.34, 0.10, 0.09, 0.0072)]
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
    girl = LK.get('lashes', False)
    def lash(u, v, ex=ex, m=m):
        x = ex + u * eye_rx * 1.06; w_ = max(0.0, u * m)
        fl = (eye_rx * 0.30 * w_ ** 2, eye_ry * 0.26 * w_ ** 3) if girl else (0, 0)
        return (x + m * fl[0], eye_y + eye_ry * (1.02 * math.sqrt(max(0.0, 1 - (u * 0.94) ** 2))) + fl[1] + v * hy * (0.030 if girl else 0.018) * (1 + 0.8 * w_ if girl else 1))
    o, place = decal(f'{side}Lash', mat('lash', COL.get('lash', '#2b1a10'), 0.6), ex, eye_y, 0, 0, 0.0085 * H, rings=3, shape=lash)
    def closed_lash(u, v, ex=ex, m=m):
        x = ex + u * eye_rx * 1.06; w_ = max(0.0, u * m)
        fl = (eye_rx * 0.30 * w_ ** 2, -eye_ry * 0.05 * w_ ** 3) if girl else (0, 0)
        return (x + m * fl[0], eye_y + eye_ry * (lid_y + 0.28 * (1 - (u * 1.06) ** 2)) + fl[1] + v * hy * (0.034 if girl else 0.022))
    shape_keys(o, place, {f'eyeBlink{side}': closed_lash,
                          f'eyeWide{side}': lambda u, v, f=lash: (f(u, v)[0], f(u, v)[1] + eye_ry * 0.14)})
    rigid(o, 'Head')
    # brows
    def brow(u, v, inner=0.0, outer=0.0, lift_all=0.0, ex=ex, m=m):
        x = ex + u * eye_rx * 0.88
        toward_in = max(0.0, -u * m); toward_out = max(0.0, u * m)
        thick = 0.062 if SPEC.get('santa') else SPEC.get('browThick', 0.024)
        arch = 0.09 if SPEC.get('santa') else SPEC.get('browArch', 0.05)
        y = eye_y + eye_ry * (1.62 if SPEC.get('santa') else SPEC.get('browGap', 1.36)) + hy * arch * (1 - u * u) + v * hy * thick * (1 - 0.4 * u * u) * (1 + 0.16 * math.sin(u * 14) if SPEC.get('santa') else 1)
        if SPEC.get('santa'): x = ex + u * eye_rx * 1.2
        return (x, y + hy * (inner * toward_in + outer * toward_out + lift_all))
    o, place = decal(f'{side}Brow', mat('brow', COL.get('brow', COL.get('hair', '#5a3b25')), 0.7), ex, eye_y, 0, 0, 0.006 * H, rings=3, shape=brow)
    shape_keys(o, place, {'browInnerUp': lambda u, v, f=brow: f(u, v, inner=0.16, lift_all=0.03),
                          f'browDown{side}': lambda u, v, f=brow: f(u, v, inner=-0.11, lift_all=-0.04),
                          f'browOuterUp{side}': lambda u, v, f=brow: f(u, v, outer=0.13)})
    rigid(o, 'Head')
    # cheeks
    cheek_y = head_c[1] + hy * SPEC.get('cheekDecalY', -0.38); CSZ = SPEC.get('cheekSz', 1.0)
    o, place = decal(f'{side}Cheek', img_mat('cheek', T.soft_disc(T.hex2rgb(COL.get('cheek', '#ff9d9d')), strength=LK.get('blush', 0.55), power=1.6), 0.9, alpha=True), m * hx * SPEC.get('cheekX', 0.60), cheek_y, hx * 0.17 * CSZ, hy * 0.115 * CSZ, 0.0012 * H)
    shape_keys(o, place, {f'cheekSquint{side}': lambda u, v, m=m: (m * hx * 0.60 + u * hx * 0.14, cheek_y + hy * 0.05 + v * hy * 0.10)})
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
    NS = SPEC.get('noseS', (1.0, 1.0, 1.0))
    add_ellipsoid(bm, (0, ny, surface_z(0, ny, -0.002 * H if SPEC.get('santa') else -0.006 * H * NS[2])), (hx * 0.145, hy * 0.112, 0.034 * H) if SPEC.get('santa') else (hx * 0.065 * NS[0], hy * 0.058 * NS[1], 0.016 * H * NS[2]))
    NOSE_OBJ = new_object('nose', bm, skin_m); rigid(NOSE_OBJ, 'Head')
    mouth_y = head_c[1] + hy * SPEC.get('mouthY', -0.53)
    if LK.get('freckles'):
        rf_ = random.Random(5); fp, ft_, fn_ = [], [], []
        for sd in (-1, 1):
            for _ in range(9):
                x = sd * hx * rf_.uniform(0.07, 0.36); y = head_c[1] - hy * rf_.uniform(0.10, 0.34)
                fp.append((x, y, surface_z(x, y, 0.0010 * H))); ft_.append((1, 0, 0)); fn_.append((0, 0, 1))
        o = dashes('freckles', mat('freckle', LK['freckles'], 0.8), fp, ft_, 0.0034 * H, 0.0030 * H, ['Head'], fn_)

# mouth: one oval whose width, top and bottom edges and corners are set per shape
mw = hx * (0.20 if ANIMAL else 0.23 * SPEC.get('mouthW', 1.0))
thin = hy * 0.016
def mouth(width=1.0, top=0.0, bottom=0.0, corner_l=0.05, corner_r=0.05, inner=1.0):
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
def rim_q(a, front, side_drop, back_drop):
    aa = abs(a); pts = [(0.0, front), (0.62, front - 0.08), (1.30, side_drop), (math.pi, back_drop)]
    for (a0, h0), (a1, h1) in zip(pts, pts[1:]):
        if aa <= a1:
            k = (aa - a0) / (a1 - a0); return h0 + (h1 - h0) * k * k * (3 - 2 * k)
    return back_drop
HF = lambda d: SPEC.get('hairFront', d)
HAT = bool(SPEC.get('xmas', {}).get('hat'))
def hair_cap(name, material, front, side_drop, back_drop, puff=1.055, wave=0.0):
    """A shell over the head; faces below the hairline are removed. Hairline height is a fraction of the head radius."""
    bm = bmesh.new(); add_ellipsoid(bm, head_c, tuple(r * puff for r in head_r), seg=128, rings=144)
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
    for v in bm.verts: v.co.x *= hscale((v.co.z - head_c[1]) / head_ry)
    o = new_object(name, bm, material)
    sol = o.modifiers.new('thick', 'SOLIDIFY'); sol.thickness = 0.012 * H; sol.offset = 0
    bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier=sol.name)
    rigid(o, 'Head'); return o

def ball(name, material, c, r, bone_name='Head', tilt=0.0):
    small = max(r) < 0.06 * H     # curls, mane tufts, buttons: fewer faces read the same
    bm = bmesh.new(); add_ellipsoid(bm, c, r, seg=16 if small else 32, rings=10 if small else 20, tilt=tilt)
    o = new_object(name, bm, material); rigid(o, bone_name); return o

style = SPEC.get('hair')
if style and not ANIMAL:
    hm = tmat('hair', lighten(COL['hair'], LK.get('hairLift', 1.14)), 0.50, 'hair', 0.10, 0.0) if style not in ('afro', 'curly') else mat('hair', lighten(COL['hair'], LK.get('hairLift', 1.14)), 0.55)
    cx, cy, cz = head_c
    if style == 'short':
        hair_cap('hair', hm, HF(0.62), 0.05, -0.45, wave=0.045)
        for i, (dx, dy, r) in enumerate([] if HAT else [(-0.28, 0.86, 0.26), (0.05, 0.94, 0.30), (0.36, 0.83, 0.24)]):
            ball(f'tuft{i}', hm, (dx * hx, cy + dy * hy, cz + hz * 0.52), (r * hx, r * hy * 0.62, r * hz * 0.7), tilt=-18 + i * 6)
    elif style == 'tidy':
        hair_cap('hair', hm, 0.68, 0.10, -0.40)
        ball('quiff', hm, (0.18 * hx, cy + 0.86 * hy, cz + 0.45 * hz), (0.55 * hx, 0.24 * hy, 0.42 * hz), tilt=-12)
    elif style == 'pigtails':
        hair_cap('hair', hm, HF(0.55), -0.12, -0.55, wave=0.04)
        for side, m in SIDES.items():
            ball(side + 'tie', mat('tie', COL.get('accent', '#ff5fa2'), 0.5), (m * hx * 1.02, cy + hy * 0.25, cz - hz * 0.12), (hx * 0.14, hy * 0.14, hz * 0.14))
            ball(side + 'tail', hm, (m * hx * 1.24, cy - hy * 0.02, cz - hz * 0.14), (hx * 0.28, hy * 0.38, hz * 0.28), 'Hair' + side[0], tilt=m * 28)
    elif style == 'bob':
        hair_cap('hair', hm, 0.52, -0.62, -0.68, puff=1.09)
    elif style == 'ponytail':
        hair_cap('hair', hm, HF(0.58), -0.15, -0.55)
    elif style == 'long':
        hair_cap('hair', hm, HF(0.54), -0.70, -0.80, puff=1.08)
        back = blob('hairback', hm, [('e', (0, cy - hy * 0.55, cz - hz * 0.55), (hx * 0.92, hy * 0.80, hz * 0.50))], V)
        skin(back, ['Head', 'Neck', 'Spine2'], power=4)
    elif style in ('curly', 'afro'):
        big = style == 'afro'
        hair_cap('hair', hm, HF(0.66), 0.0, -0.50)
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

# ---- v2 hair detail: locks, baby curls, clips; ears for the people
def hp(az, el, push=1.06):
    a, e = math.radians(az), math.radians(el)
    return (hx * push * math.cos(e) * math.sin(a), cy + hy * push * math.sin(e), cz + hz * push * math.cos(e) * math.cos(a))
rngh = random.Random(SPEC['name'])
def lock(name, pts, r0, r1, bones=('Head',), flat=0.38, steps=6):
    r0, r1 = r0 * 1.5, r1 * 1.4
    mid = (r0 + r1) / 2 * 1.1
    return tube(name, hm, pts, [r0, mid, r1] if len(pts) == 3 else [r0] + [mid] * (len(pts) - 2) + [r1], list(bones), seg=7, flat=flat, steps=steps)
gold_m = mat('buttonGold', '#f0cf6e', 0.32)
if not ANIMAL:
    for side_, m_ in SIDES.items():
        EAR = SPEC.get('earS', (1.0, 1.0)); EARY = SPEC.get('earY', 0.0)
        ear = ball('ear' + side_, skin_m, (m_ * hx * hscale((eye_y - hy * 0.05 + hy * EARY - hcy_) / hy) * SPEC.get('earX', 0.985), eye_y - hy * 0.05 + hy * EARY, cz - hz * 0.02), (hx * 0.060 * EAR[0], hy * 0.150 * EAR[1], hz * 0.095 * EAR[0]), 'Head', tilt=-m_ * SPEC.get('earTilt', 12))
        EARBALLS.append(ear)
    if LK.get('hoops'):
        for side_, m_ in SIDES.items():
            torus(side_ + 'hoop', gold_m, (m_ * hx * 1.03, eye_y - hy * 0.22, cz - hz * 0.02), 0.0105 * H, 0.0016 * H, ['Head'], n=24, m_=6, flat=1.0, axis='x')
    if LK.get('studs'):
        for side_, m_ in SIDES.items():
            ball('stud' + side_, gold_m, (m_ * hx * 1.04, eye_y - hy * 0.20, cz - hz * 0.02), (0.0045 * H, 0.0045 * H, 0.0045 * H))

NM = SPEC['name']
if style and not ANIMAL:
    if NM == 'auntie':
        n2 = 70
        for i in range(n2):      # a second, smaller layer of coils on the outside so the afro has a soft, springy edge
            q = 1 - 1.55 * (i + 0.5) / n2; a = i * 2.399963 + 0.6
            ring = math.sqrt(max(0.0, 1 - q * q)); x, z = ring * math.sin(a), ring * math.cos(a)
            if z > 0.30 and q < 0.62: continue
            rr = rngh.uniform(0.11, 0.17); k = 1.30 + rngh.uniform(-0.04, 0.05)
            ball(f'curlB{i}', hm, (x * hx * k, cy + q * hy * k, cz + z * hz * k), (rr * hx, rr * hy, rr * hz))
        for i in range(11):      # baby hair at the hairline
            az = -62 + i * 12.4
            ball(f'edge{i}', hm, hp(az, 36 + 7 * math.sin(i * 1.7), 1.04), (0.060 * hx, 0.075 * hy, 0.060 * hz))
        for side_, m_ in SIDES.items():   # two gold hair clips on the left side, a hoop on each ear
            pass
        for k_, (az, el) in enumerate(((52, 50), (70, 32))):
            ball(f'clip{k_}', gold_m, hp(az, el, 1.30), (hx * 0.15, hy * 0.035, hz * 0.07), tilt=-30 + k_ * 40)
            ball(f'clipgem{k_}', mat('gemRed', '#d8323c', 0.25), hp(az, el, 1.335), (hx * 0.035, hy * 0.03, hz * 0.03))
    elif NM == 'teddy':
        for i in range(9):       # swept fringe peeking out under the beanie rim
            az0 = -62 + i * 15.5
            lock(f'fringe{i}', [hp(az0 * 0.85, 40 - (i % 3) * 3, 1.115), hp(az0, 31 - (i % 3) * 3, 1.150), hp(az0 + 12, 21 - (i % 2) * 5, 1.130)], 0.0125 * H, 0.0035 * H)
        for sd in (-1, 1):       # ginger sideburns tucked round the ears
            for k_ in range(3):
                az0 = sd * (74 + k_ * 9)
                lock(f'side{sd}_{k_}', [hp(az0, 20, 1.12), hp(az0 + sd * 3, 5 - k_ * 5, 1.15), hp(az0 + sd * 6, -14 - k_ * 5, 1.13)], 0.011 * H, 0.0035 * H)
        for i in range(8):       # back and nape locks flicking out below the hat
            az0 = 100 + i * 14
            lock(f'back{i}', [hp(az0, 2, 1.125), hp(az0 + 4, -8 - (i % 2) * 5, 1.160), hp(az0 + 8, -22 - (i % 3) * 3, 1.135)], 0.012 * H, 0.0035 * H)
    elif NM == 'pia':
        for i in range(9):       # the ponytail as a fan of locks that sway on the HairBack bone
            t = (i - 4) / 4
            tie = (0, cy + hy * 0.45, cz - hz * 1.02)
            lock(f'pony{i}', [tie, (t * hx * 0.16, cy + hy * 0.10, cz - hz * (1.28 + 0.04 * abs(t))), (t * hx * 0.46, cy - hy * 0.50, cz - hz * (1.36 + 0.10 * abs(t))), (t * hx * 0.44, cy - hy * 0.92, cz - hz * (1.33 + 0.12 * abs(t)))],
                 0.020 * H, 0.0045 * H, bones=('HairBack',), steps=5, flat=0.7)
        for i in range(7):       # side-swept fringe
            az0 = -52 + i * 15
            lock(f'fringe{i}', [hp(az0 * 0.8, 60, 1.125), hp(az0 + 2, 46, 1.160), hp(az0 + 20, 31 - (i % 2) * 5, 1.130)], 0.0125 * H, 0.0035 * H)
        for k_, (az, el) in enumerate(((-58, 28), (-64, 17))):   # two small white clips with a gem
            ball(f'clip{k_}', mat('clipWhite', '#f6f1e8', 0.4), hp(az, el, 1.07), (hx * 0.13, hy * 0.030, hz * 0.05), tilt=18 - k_ * 30)
        torus('scrunchie', tmat('scrunch', '#e0353f', 0.8, 'knit', 0.04, 0.8, cols=7, rows=8), (0, cy + hy * 0.45, cz - hz * 1.00), hx * 0.12, hx * 0.075, ['Head'], n=20, m_=8, axis='z')
    elif NM == 'bo':
        for i in range(10):      # baby curls along the hairline
            az = -62 + i * 14
            ball(f'edge{i}', hm, hp(az, 42 + 6 * math.sin(i * 1.3), 1.06), (0.085 * hx, 0.085 * hy, 0.075 * hz))
        for i in range(8):
            az0 = 80 + i * 14
            ball(f'nape{i}', hm, hp(az0, 6 + 8 * math.sin(i * 1.9), 1.06), (0.09 * hx, 0.095 * hy, 0.08 * hz))
        lock('cow0', [hp(10, 66, 1.08), hp(28, 74, 1.22), hp(56, 72, 1.25)], 0.012 * H, 0.004 * H)
    elif NM == 'noor':
        for i, az in enumerate((-100, -86, -72, -58, -45, 45, 58, 72, 86, 100, 120, 145, 170, -120, -145, -170)):      # long locks from the crown, over the shoulders; the face stays clear
            a_ = math.radians(az)
            Xs = hx * 1.04 * math.sin(a_); Zs = cz + hz * 0.86 * math.cos(a_) - 0.012 * H
            dr = 0.075 + 0.05 * ((i * 7) % 5) / 4
            lock(f'long{i}', [hp(az * 0.8, 62, 1.135), hp(az, 6, 1.155), (Xs, neck_y + 0.01 * H, Zs), (Xs * 0.98, neck_y - dr * H, Zs - 0.01 * H), (Xs * 0.96 + 0.006 * H * math.sin(i), neck_y - (dr + 0.05) * H, Zs - 0.004 * H)],
                 0.0165 * H, 0.0045 * H, bones=('Head', 'Neck', 'Spine2'), steps=5, flat=0.4)
        for i in range(8):       # centre-parted fringe
            az0 = -56 + i * 16
            lock(f'fringe{i}', [hp(az0 * 0.8, 62, 1.145), hp(az0, 48, 1.180), hp(az0 + (10 if az0 > 0 else -10), 30 - (i % 2) * 4, 1.150)], 0.0125 * H, 0.004 * H)
        ball('clipflowerC', mat('clipFlower', '#f7f1e6', 0.5), hp(-62, 40, 1.12), (hx * 0.10, hy * 0.10, hz * 0.04), tilt=10)
        for k_ in range(5):
            a_ = k_ * 72 + 10
            ball(f'petal{k_}', mat('clipFlower', '#f7f1e6', 0.5), (hp(-62, 40, 1.12)[0] + math.cos(math.radians(a_)) * hx * 0.095, hp(-62, 40, 1.12)[1] + math.sin(math.radians(a_)) * hy * 0.095, hp(-62, 40, 1.12)[2] + 0.002), (hx * 0.075, hy * 0.075, hz * 0.03))
        ball('clipcentre', gold_m, hp(-62, 40, 1.135), (hx * 0.04, hy * 0.04, hz * 0.025))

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
        ball(name + 'mesh', skin_m, tuple(mid), (rx, half, rz), name, tilt)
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

def cone(name, material, base, tip, radius, bone_name='Head', seg=20):
    base, tip = Vector(base), Vector(tip)
    bm = bmesh.new()
    ret = bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=radius, radius2=radius * 0.08, depth=(tip - base).length)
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
if 'glasses' in acc:
    gm = mat('glasses', COL.get('glasses', '#34406b'), 0.3)
    def ring(name_, cx_, cy_, rx_, ry_):
        for i in range(28):
            a0, a1 = 2 * math.pi * i / 28, 2 * math.pi * (i + 1) / 28
            p0 = (cx_ + rx_ * math.cos(a0), cy_ + ry_ * math.sin(a0)); p1 = (cx_ + rx_ * math.cos(a1), cy_ + ry_ * math.sin(a1))
            cone(f'{name_}{i}', gm, (p0[0], p0[1], surface_z(p0[0], p0[1], 0.016 * H)), (p1[0], p1[1], surface_z(p1[0], p1[1], 0.016 * H)), H * 0.0042, seg=6)
    for side, m in SIDES.items(): ring(side + 'lens', m * eye_dx, eye_y, eye_rx * 1.30, eye_ry * 1.22)
    cone('bridge', gm, (-eye_dx + eye_rx * 1.28, eye_y, surface_z(-eye_dx + eye_rx * 1.28, eye_y, 0.016 * H)), (eye_dx - eye_rx * 1.28, eye_y, surface_z(eye_dx - eye_rx * 1.28, eye_y, 0.016 * H)), H * 0.0042, seg=6)
if 'cap' in acc:
    hair_cap('cap', accent_m, 0.66, 0.42, 0.20, puff=1.13)
    ball('peak', accent_m, (0, hcy + hy * 0.72, hcz + hz * 1.02), (hx * 0.52, hy * 0.05, hz * 0.34))
    ball('button', accent_m, (0, hcy + hy * 1.14, hcz), (hx * 0.09, hy * 0.07, hz * 0.09))
if 'bow' in acc:
    for m in (-1, 1):
        ball(f'bow{m}', accent_m, (hx * (0.45 + m * 0.19), hcy + hy * 0.98, hcz + hz * 0.30), (hx * 0.20, hy * 0.13, hz * 0.09), tilt=m * 22)
    ball('knot', accent_m, (hx * 0.45, hcy + hy * 0.98, hcz + hz * 0.33), (hx * 0.09, hy * 0.08, hz * 0.09))
if 'crown' in acc:
    gold = mat('crown', '#ffd23f', 0.25)
    for i in range(7):
        a = 2 * math.pi * i / 7
        base = (hx * 0.40 * math.sin(a), hcy + hy * 1.00, hcz + hz * 0.40 * math.cos(a))
        cone(f'crown{i}', gold, base, (base[0] * 1.12, base[1] + hy * 0.36, hcz + (base[2] - hcz) * 1.12), hx * 0.13)

# ---------------------------------------------------------------- ep 45 extensions
def ring_balls(name_, material, cy_, rx_, rz_, r, bone_name, n=36, cz_=0.0, skin_to=None):
    for i in range(n):
        a = 2 * math.pi * i / n
        o = ball(f'{name_}{i}', material, (rx_ * math.sin(a), cy_, cz_ + rz_ * math.cos(a)), (r, r, r), bone_name)

if SPEC.get('santa'):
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

if SPEC.get('dots'):   # pyjama dots, laid on the front and back of the top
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

# ---------------------------------------------------------------- v2 clothes: trims, buttons, pockets, patches, seams, belts, scarf, hat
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

def band(name, material, bvh, y, lift, half_w, bones, thick=0.003, n=64, rows=5, zbias=0.0, ytilt=0.0, rx_guess=None):
    """A flat strip that hugs a garment all the way round at height y (belt, waistband, rick-rack)."""
    bm = bmesh.new(); grid = []
    R = rx_guess or torso_rx * 1.15
    for i in range(n):
        a = 2 * math.pi * i / n; row = []
        for k in range(rows):
            t = k / (rows - 1) * 2 - 1
            yy = y + t * half_w + ytilt * math.sin(a)
            guess = (R * math.sin(a), yy, R * math.cos(a) * 0.9 + zbias)
            q, nr = snap(bvh, guess, lift + thick * (1 - abs(t) ** 3) * H)
            row.append(bm.verts.new(B(q)))
        grid.append(row)
    for i in range(n):
        for k in range(rows - 1):
            bm.faces.new((grid[i][k], grid[(i + 1) % n][k], grid[(i + 1) % n][k + 1], grid[i][k + 1]))
    o = new_object(name, bm, material); skin(o, bones, power=4)
    return o

X = SPEC.get('xmas', {})
trim_m = tmat('trim', LK.get('trimHex', X.get('trimColour', '#f7f4ee')), 0.92, LK.get('trimKind', 'pile'), 0.07, 0.9, **LK.get('trimKw', {}))
thread_m = mat('thread', LK.get('thread', '#efe6d2'), 0.85)
btn_m = mat('buttonYellow', X.get('buttons', '#f0cf6e') if X.get('buttons') else '#f0cf6e', 0.35)
dark_dot = mat('buttonHole', '#2a2020', 0.6)
TOPB = bvh_of(mesh_of('top'))
BIBB = bvh_of(mesh_of('bib')) if SPEC.get('outfit') == 'overalls' else None
FRONT = (0, 0, -1)
def button(name, cx, cy_, bvh, direction=FRONT, r=0.0105 * H, puff=0.0045 * H, material=None, bones=('Spine1',), holes=True, shape='round', w=None, h=None):
    material = material or btn_m
    ww = w or r; hh = h or r
    o = pillow(name, material, (cx, cy_, 0.5), (1, 0, 0), (0, 1, 0), ww, hh, bvh, direction, 0.0006 * H, puff, shape=shape, bones=bones, corner=0.9, seg=24, rings=4)
    if holes and shape == 'round':
        pts, tans, nrms = [], [], []
        for dx in (-0.35, 0.35):
            q, nr = cast(bvh, (cx + dx * ww, cy_ + 0.0, 0.5), direction, 0.0006 * H + puff * 0.92)
            if q: pts.append(q); tans.append((0, 1, 0)); nrms.append(nr)
        if pts: dashes(name + 'h', dark_dot, pts, tans, 0.0013 * H, 0.0013 * H, list(bones), nrms)
    return o

def pocket(name, cx, cy_, bvh, w, h, material, bones, direction=FRONT, puff=0.0035 * H, stitch=True, flap=False, shape='rect', corner=0.35):
    o = pillow(name, material, (cx, cy_, 0.5), (1, 0, 0), (0, 1, 0), w, h, bvh, direction, 0.0008 * H, puff, shape=shape, bones=bones, corner=corner, seg=48, rings=6)
    if stitch:
        pts, tans, nrms = [], [], []
        N = 30
        for i in range(N):
            a = 2 * math.pi * i / N; c_, s_ = math.cos(a), math.sin(a)
            e = 2.0 + 6.0 * (1 - corner); rho = 1.0 / ((abs(c_) ** e + abs(s_) ** e) ** (1 / e))
            k = 0.86
            q, nr = cast(bvh, (cx + c_ * rho * w * k, cy_ + s_ * rho * h * k, 0.5), direction, 0.0008 * H + puff * 0.66)
            if q is None: continue
            pts.append(q); nrms.append(nr); tans.append((-s_ * w, c_ * h, 0))
        dashes(name + 'st', thread_m, pts, tans, 0.0042 * H, 0.0011 * H, list(bones), nrms)
    return o

def stitch_row(name, bvh, a, b, n, bones, lift=0.0010):
    return seam_stitches(name, thread_m, bvh, a, b, n, lift * H, 0.0040 * H, 0.0011 * H, bones)

def rolled_cuff(side, material, level=0.93):
    hipj, ankle = Vector(J[side + 'UpLeg']), Vector(J[side + 'Foot'])
    c = ankle + Vector((0, 0.020 * H, 0))
    torus(side + 'rollcuff', material, tuple(c), limbL * 1.02, 0.0105 * H, [side + 'Leg', side + 'Foot'], n=28, m_=8, flat=1.0)

# ---- trims
if X and not QUAD:
    if X.get('collar'):
        o = torus('collar', trim_m, (0, neck_y - 0.012 * H, 0.004 * H), torso_rx * 0.50, 0.0185 * H, ['Spine2', 'Neck'], n=44, m_=10, zs=0.92)
        uv_tube(o, (0, neck_y, 0), (0, neck_y + 1, 0), 0.07, around=torso_rx * 0.5)
    if X.get('hem'):
        flare = 1.55 if SPEC.get('outfit') == 'dress' else 1.0
        y = (hip_y - 0.05 * H) if SPEC.get('outfit') == 'dress' else hip_y + 0.040 * H
        rz = (1.30 if flare > 1 else 0.84)
        o = torus('hem', trim_m, (0, y, 0), torso_rx * flare * 1.01, 0.0185 * H, ['Hips', 'LeftUpLeg', 'RightUpLeg'] if flare > 1 else ['Hips', 'Spine'], n=56, m_=10, zs=rz / flare, flat=1.15)
        uv_tube(o, (0, y, 0), (0, y + 1, 0), 0.07, around=torso_rx * flare)
    if X.get('cuffs'):
        for side, m in SIDES.items():
            wr, el = Vector(J[side + 'Hand']), Vector(J[side + 'ForeArm'])
            dn = (el - wr).normalized(); a = wr + dn * 0.036 * H; b = wr
            cc = wr + dn * 0.020 * H
            c = blob(side + 'cuff', trim_m, [('e', tuple(cc), (limb * 1.16, 0.029 * H, limb * 1.16), 28, 18, m * math.degrees(ang))], V * 0.7, keep=0.5, smooth_it=2)
            skin(c, [side + 'ForeArm']); uv_tube(c, tuple(a), tuple(b), 0.06, around=limb * 1.2)
    if X.get('band'):
        o = ring_tube('band', (0, chest_y - 0.012 * H, 0.0), torso_rx * 1.0, torso_rx * 0.80, 0.010 * H, trim_m, ['Spine1', 'Spine2'], wave=0.010 * H)
    if X.get('scarf'):
        sc_m = tmat('scarf', '#f3e8d8', 0.93, 'knit', 0.06, 0.8, cols=6, rows=7, chunky=0.9)
        o = torus('scarfring', sc_m, (0, neck_y - 0.02 * H, 0.004 * H), torso_rx * 0.58, 0.026 * H, ['Spine2', 'Neck'], n=44, m_=10, zs=0.94)
        uv_tube(o, (0, neck_y, 0), (0, neck_y + 1, 0), 0.06, around=torso_rx * 0.58)
        SCARF_OBJS.append(o)
        # two hanging ends, flat and striped, with fringe
        for k, (x, drop) in enumerate(((-0.34, 0.215), (0.13, 0.15))):
            p0 = snap(TOPB, (torso_rx * x, neck_y - 0.04 * H, torso_rx), 0.012 * H)[0]
            p1 = snap(TOPB, (torso_rx * x * 1.1, neck_y - drop * 0.55 * H, torso_rx), 0.012 * H)[0]
            p2 = snap(TOPB, (torso_rx * x * 1.2, neck_y - drop * H, torso_rx), 0.012 * H)[0]
            t = tube('scarftail%d' % k, sc_m, [p0, p1, p2], [0.030 * H, 0.030 * H, 0.030 * H], ['Spine1', 'Spine2'], seg=10, flat=0.30, steps=8, cap=False)
            uv_tube(t, (0, 0, 0), (0, 1, 0), 0.06, around=0.03)
            SCARF_OBJS.append(t)
            for fi in range(6):
                fx = (fi - 2.5) * 0.0105 * H
                e0 = (p2[0] + fx, p2[1] + 0.003 * H, p2[2] + 0.002 * H)
                tube('fringe%d_%d' % (k, fi), sc_m, [e0, (e0[0] + fx * 0.15, e0[1] - 0.014 * H, e0[2] + 0.002 * H), (e0[0] + fx * 0.3, e0[1] - 0.030 * H, e0[2] + 0.003 * H)], [0.0042 * H, 0.0038 * H, 0.0025 * H], ['Spine1', 'Spine2'], seg=5, steps=3)
            SCARF_OBJS.extend([mesh_of('fringe%d_%d' % (k, fi)) for fi in range(6)])
    if X.get('hat'):
        hmat = tmat('xhat', X['hat'], 0.93, 'knit', 0.06, 0.9, cols=6, rows=7, chunky=0.95)
        RF, RS, RB, HP = SPEC.get('hatRim', (0.58, 0.30, 0.10)) + (1.17,)
        h_ = hair_cap('xhat', hmat, RF, RS, RB, puff=HP)     # a fitted beanie: the rim rests on the forehead and sits above the ears, tilted down at the back
        for v_ in h_.data.vertices:                         # slouchy crown
            q_ = (v_.co.z - hcy) / hy
            if q_ > 0.45: v_.co.z += (q_ - 0.45) * 0.30 * hy
        uv_cube(h_, 0.06)
        # folded rib cuff along the rim
        shapes = []; pts_ = []
        for i in range(72):
            a_ = -math.pi + 2 * math.pi * i / 72; q_ = rim_q(a_, RF, RS, RB); rr_ = math.sqrt(max(0.0, 1 - q_ * q_))
            pts_.append((hx * HP * 1.045 * rr_ * math.sin(a_) * hscale(q_), hcy + q_ * hy * HP, hcz + hz * HP * 1.045 * rr_ * math.cos(a_)))
        for i in range(72): shapes.append(('c', pts_[i], pts_[(i + 1) % 72], 0.085 * hy, 0.085 * hy))
        cuff_ = blob('xhatband', trim_m, shapes, V * 0.7, keep=0.4, smooth_it=3); rigid(cuff_, 'Head')
        uv_tube(cuff_, (0, hcy, 0), (0, hcy + 1, 0), 0.07, around=hx * 0.84)
        top_ = (0.0, hcy + hy * (HP + 0.30 * (HP - 0.45) * 0.75) + hy * 0.04, hcz - hz * 0.08)
        pc = top_
        pom_m = tmat('pomPile', '#f7f4ee', 0.95, 'pile', 0.05, 0.6)
        p = blob('xpom', pom_m, [('e', pc, (0.032 * H, 0.032 * H, 0.032 * H))], V * 0.6, keep=0.5, smooth_it=2); rigid(p, 'Head')
        fz, ft, fn = [], [], []
        for i in range(44):    # fuzz tufts round the pom-pom
            u = Vector((rngh.gauss(0, 1), rngh.gauss(0, 1), rngh.gauss(0, 1))).normalized()
            fz.append(tuple(Vector(pc) + u * 0.0305 * H)); ft.append(tuple(u)); fn.append(tuple(u))
        dashes('xpomfuzz', pom_m, fz, ft, 0.0042 * H, 0.0038 * H, ['Head'], fn)

# ---- buttons, pockets, patches, belts, seams per person
def pillow_on(obj_name):
    return bvh_of(mesh_of(obj_name))
NM = SPEC['name']
ghd = ['Hips', 'Spine', 'Spine1']
if NM == 'auntie':
    mustard = tmat('patchMustard', '#f2b632', 0.9, 'twill', 0.05, 0.6)
    # bib pocket with a star patch, top stitching, gold buttons on the straps, back pocket, outer-leg seams
    pocket('bibpocket', 0.0, hip_y + (chest_y - hip_y) * 0.38, BIBB, torso_rx * 0.40, 0.026 * H, bottom_m, ghd, puff=0.004 * H)
    pillow('starpatch', mustard, (0.0, hip_y + (chest_y - hip_y) * 0.40, 0.5), (1, 0, 0), (0, 1, 0), 0.020 * H, 0.020 * H, BIBB, FRONT, 0.0105 * H, 0.0035 * H, shape='star', bones=ghd, seg=60, rings=6)
    stitch_row('bibtop', BIBB, (-torso_rx * 0.60, hip_y + (chest_y - hip_y) * 0.93, torso_rx * 1.1), (torso_rx * 0.60, hip_y + (chest_y - hip_y) * 0.93, torso_rx * 1.1), 26, ghd)
    for side, m in SIDES.items():
        STR = bvh_of(mesh_of(side + 'strap'))
        button(side + 'bibbtn', m * torso_rx * 0.45, chest_y - 0.026 * H, STR, bones=('Spine1', 'Spine2'), r=0.0125 * H, material=mat('buttonGold', '#f0cf6e', 0.32))
        LG = bvh_of(mesh_of(side + 'leg'))
        stitch_row(side + 'outseam', LG, (m * torso_rx * 1.45, hip_y - 0.01 * H, 0), (m * torso_rx * 1.15, knee_y * 0.92, 0), 30, ['Hips', side + 'UpLeg', side + 'Leg'])
        stitch_row(side + 'inseamfront', LG, (m * torso_rx * 0.60, hip_y * 0.82, 0.03 * H), (m * torso_rx * 0.70, ankle_y * 2.4, 0.03 * H), 28, ['Hips', side + 'UpLeg', side + 'Leg'])
        rolled_cuff(side, bottom_m)
elif NM == 'teddy':
    patch = tmat('patchGreen', '#2f9a52', 0.9, 'twill', 0.05, 0.6)
    for side, m in SIDES.items():
        LG = bvh_of(mesh_of(side + 'leg'))
        pillow(side + 'kneepatch', mat('patchBrown', '#9a6a3a', 0.9), (m * leg_x * 1.02, knee_y + 0.004 * H, 0.5), (1, 0, 0), (0, 1, 0), 0.020 * H, 0.020 * H, LG, FRONT, 0.0008 * H, 0.0030 * H, shape='rect', bones=['Hips', side + 'UpLeg', side + 'Leg'], corner=0.5)
        stitch_row(side + 'outseam', LG, (m * torso_rx * 1.12, hip_y - 0.01 * H, 0), (m * torso_rx * 1.0, knee_y * 0.92, 0), 22, ['Hips', side + 'UpLeg', side + 'Leg'])
        rolled_cuff(side, bottom_m)
elif NM == 'pia':
    belt_m = mat('beltBlack', '#1d1b1d', 0.30)
    band('belt', belt_m, TOPB, hip_y + 0.092 * H, 0.0012 * H, 0.0105 * H, ['Hips', 'Spine'], thick=0.0035)
    pillow('buckle', mat('buckleYellow', '#f2d273', 0.3), (0, hip_y + 0.092 * H, 0.5), (1, 0, 0), (0, 1, 0), 0.020 * H, 0.016 * H, TOPB, FRONT, 0.0035 * H, 0.0040 * H, shape='rect', bones=['Hips', 'Spine'], corner=0.6)
    pillow('bucklein', belt_m, (0, hip_y + 0.092 * H, 0.5), (1, 0, 0), (0, 1, 0), 0.012 * H, 0.008 * H, TOPB, FRONT, 0.0075 * H, 0.0015 * H, shape='rect', bones=['Hips', 'Spine'], corner=0.6)
    for k in range(3):
        button('btn%d' % k, 0.0, chest_y - 0.025 * H - k * 0.040 * H, TOPB, bones=('Spine', 'Spine1', 'Spine2'), r=0.0095 * H, material=mat('buttonCream', '#f8e8b8', 0.4))
elif NM == 'bo':
    patch_m = mat('patchHeart', '#d8323c', 0.9)
    pocket('bibpocket', 0.0, hip_y + (chest_y - hip_y) * 0.36, BIBB, torso_rx * 0.34, 0.019 * H, bottom_m, ghd, puff=0.0035 * H)
    pillow('heartpatch', patch_m, (0.0, hip_y + (chest_y - hip_y) * 0.37, 0.5), (1, 0, 0), (0, 1, 0), 0.013 * H, 0.013 * H, BIBB, FRONT, 0.0092 * H, 0.0030 * H, shape='heart', bones=ghd, seg=60, rings=6)
    stitch_row('bibtop', BIBB, (-torso_rx * 0.58, hip_y + (chest_y - hip_y) * 0.93, torso_rx * 1.1), (torso_rx * 0.58, hip_y + (chest_y - hip_y) * 0.93, torso_rx * 1.1), 20, ghd)
    for side, m in SIDES.items():
        STR = bvh_of(mesh_of(side + 'strap'))
        button(side + 'bibbtn', m * torso_rx * 0.45, chest_y - 0.026 * H, STR, bones=('Spine1', 'Spine2'), r=0.0125 * H)
        LG = bvh_of(mesh_of(side + 'leg'))
        pillow(side + 'kneepatch', mat('patchYellow', '#f2d273', 0.9), (m * leg_x * 1.02, knee_y + 0.004 * H, 0.5), (1, 0, 0), (0, 1, 0), 0.016 * H, 0.016 * H, LG, FRONT, 0.0008 * H, 0.0030 * H, shape='rect', bones=['Hips', side + 'UpLeg', side + 'Leg'], corner=0.5)
        stitch_row(side + 'outseam', LG, (m * torso_rx * 1.12, hip_y - 0.01 * H, 0), (m * torso_rx * 1.0, knee_y * 0.92, 0), 20, ['Hips', side + 'UpLeg', side + 'Leg'])
        rolled_cuff(side, bottom_m)
elif NM == 'noor':
    belt_m = mat('beltBrown', '#5a3a26', 0.4)
    band('belt', belt_m, TOPB, hip_y + 0.085 * H, 0.0012 * H, 0.011 * H, ['Hips', 'Spine'], thick=0.0035)
    pillow('buckle', mat('buckleYellow', '#f2d273', 0.3), (0, hip_y + 0.085 * H, 0.5), (1, 0, 0), (0, 1, 0), 0.018 * H, 0.015 * H, TOPB, FRONT, 0.0035 * H, 0.0040 * H, shape='rect', bones=['Hips', 'Spine'], corner=0.6)
    toggle_m = mat('toggleBrown', X.get('buttons', '#6b4a34'), 0.45)
    cord_m = mat('toggleCord', '#c9b08a', 0.8)
    for k in range(3):
        yk = chest_y - 0.030 * H - k * 0.036 * H
        button('tog%d' % k, 0.0, yk, TOPB, bones=('Spine', 'Spine1', 'Spine2'), material=toggle_m, shape='rect', w=0.0165 * H, h=0.0062 * H, holes=False, puff=0.0055 * H)
        for sx in (-1, 1):
            q, nr = cast(TOPB, (sx * 0.026 * H, yk, 0.5), FRONT, 0.0030 * H)
            if q: dashes('togloop%d_%d' % (k, sx), cord_m, [q], [(1, 0, 0)], 0.0090 * H, 0.0022 * H, ['Spine', 'Spine1', 'Spine2'], [nr])
    for sx in (-1, 1):
        pocket('pocket%d' % sx, sx * torso_rx * 0.60, hip_y + 0.040 * H, TOPB, 0.034 * H, 0.030 * H, top_m, ['Hips', 'Spine'], puff=0.0042 * H)
        button('pbtn%d' % sx, sx * torso_rx * 0.60, hip_y + 0.058 * H, TOPB, bones=('Hips', 'Spine'), r=0.0062 * H, puff=0.0058 * H, material=toggle_m, holes=False)
    for side, m in SIDES.items():
        LG = bvh_of(mesh_of(side + 'leg'))
        stitch_row(side + 'outseam', LG, (m * torso_rx * 1.12, hip_y - 0.01 * H, 0), (m * torso_rx * 1.0, knee_y * 0.92, 0), 22, ['Hips', side + 'UpLeg', side + 'Leg'])

# ---------------------------------------------------------------- v2 finishing: skin shading, hair sheen, stripes, textures
def lerpc(a, b, t): return tuple(a[i] + (b[i] - a[i]) * t for i in range(3))
BLUSH = LK.get('blushSkin', 1.0)
def skin_mul(kind, m_side=0):
    def f(p, n):
        r, g, b = 0.935, 0.925, 0.925            # the lightest tone is the base colour; most of the body sits just under it
        def tintc(w, dr, dg, db):
            nonlocal r, g, b
            r *= 1 - dr * w; g *= 1 - dg * w; b *= 1 - db * w
        if kind == 'head':
            qx, qy, qz = (p[0] - hcx) / hx, (p[1] - hcy) / hy, (p[2] - hcz) / hz
            hi = max(0.0, qy) * max(0.0, qz) * 0.6
            r, g, b = min(1, r + 0.06 * hi), min(1, g + 0.06 * hi), min(1, b + 0.06 * hi)           # forehead and nose-bridge catch the light
            for sd in (-1, 1):
                d = math.hypot(p[0] - sd * hx * 0.60, p[1] - (hcy - hy * 0.38)) / (hx * 0.26)
                if qz > 0.1: tintc(gauss(d, 1.0), 0.02 * BLUSH, 0.15 * BLUSH, 0.12 * BLUSH)           # rosy cheeks
                d2 = math.hypot(p[0] - sd * eye_dx, p[1] - (eye_y - eye_ry * 1.45)) / (eye_rx * 1.3)
                if qz > 0.1: tintc(gauss(d2, 1.0), 0.01, 0.05, 0.02)                                     # soft shadow under the eyes
                d3 = abs(p[1] - (eye_y + eye_ry * 1.28)) / (eye_ry * 0.30)
                if qz > 0.1 and abs(p[0] - sd * eye_dx) < eye_rx * 1.35: tintc(gauss(d3, 1.0), 0.07, 0.12, 0.10)   # the eyelid fold
            tintc(gauss(math.hypot(p[0], p[1] - ny) / (hx * 0.13), 1.0) * (1 if qz > 0.3 else 0), 0.02, 0.15 * BLUSH, 0.12 * BLUSH)   # nose tip
            tintc(gauss(math.hypot(p[0], p[1] - (hcy - hy * 0.93)) / (hx * 0.20), 1.0) * (1 if qz > 0.3 else 0), 0.0, 0.06 * BLUSH, 0.05 * BLUSH)      # chin
            if qy < -0.4 and n.y < -0.35: r, g, b = r * 0.93, g * 0.91, b * 0.91                        # under the jaw
        elif kind == 'ear':
            tintc(1.0, 0.0, 0.10 * BLUSH, 0.09 * BLUSH); r, g, b = r * 0.99, g * 0.98, b * 0.98
        elif kind == 'nose':
            tintc(1.0, 0.02, 0.14 * BLUSH, 0.11 * BLUSH)
        elif kind == 'neck':
            k = max(0.0, min(1.0, (p[1] - (chin_y - 0.045 * H)) / (0.06 * H)))
            r, g, b = r * (1 - 0.14 * k), g * (1 - 0.15 * k), b * (1 - 0.15 * k)
        elif kind == 'hand':
            inward = -m_side
            palm = max(0.0, min(1.0, n.x * inward * 2.4 - 0.2))
            r, g, b = lerpc((r * 0.97, g * 0.93, b * 0.93), (min(1, r + 0.07), min(1, g + 0.07), min(1, b + 0.07)), palm)   # the palm is lighter and pinker
            for q in HANDINFO[kind_side[0]]['fingers'] + [HANDINFO[kind_side[0]]['thumb']]:
                dd = math.dist(p, q) / (HANDINFO[kind_side[0]]['rf'] * 2.2)
                tintc(gauss(dd, 1.0), 0.0, 0.10 * BLUSH, 0.09 * BLUSH)                                   # rosy fingertips
        elif kind == 'limb':
            pass
        return (r, g, b)
    return f
kind_side = ['Left']
hcx, hcy, hcz = head_c
for o in list(bpy.data.objects):
    if o.type != 'MESH' or not o.data.materials or o.data.materials[0].name != 'skin': continue
    nm_ = o.name
    if nm_ == 'm_head': paint(o, skin_mul('head'))
    elif nm_ == 'm_nose': paint(o, skin_mul('nose'))
    elif nm_ == 'm_neck': paint(o, skin_mul('neck'))
    elif nm_.startswith('m_ear'): paint(o, skin_mul('ear'))
    elif nm_.endswith('hand'):
        kind_side[0] = 'Left' if 'Left' in nm_ else 'Right'; paint(o, skin_mul('hand', 1 if 'Left' in nm_ else -1))
    else: paint(o, skin_mul('limb'))
# lips: a darker upper lip, a lighter lower lip
for o in bpy.data.objects:
    if o.type == 'MESH' and o.name == 'm_mouth_lips':
        paint(o, lambda p, n: (0.80, 0.70, 0.72) if p[1] > mouth_y + hy * 0.012 else (1.0, 0.92, 0.92))
# hair: light from above and in front, dark in the depths, a little random tone per strand / curl
Ldir = Vector((0.3, 0.8, 0.5)).normalized()
for o in list(bpy.data.objects):
    if o.type != 'MESH' or not o.data.materials or o.data.materials[0].name != 'hair': continue
    jit = rngh.uniform(0.74, 1.0); warm = rngh.uniform(-0.03, 0.03)
    def hf(p, n, jit=jit, warm=warm):
        lit = 0.5 + 0.5 * n.dot(Ldir)
        depth = math.dist((p[0] / hx, p[1] / hy, (p[2] - hcz) / hz), (0, (hcy) / hy, 0))
        ao = max(0.0, min(1.0, (depth - 0.5) / 0.9))
        k = (0.55 + 0.45 * lit * lit) * (0.58 + 0.42 * ao) * jit
        tone = LK.get('hairTone', (1.0, 1.0, 1.0))
        return (min(1, k * (1 + warm) * tone[0]), min(1, k * tone[1]), min(1, k * (1 - warm) * tone[2]))
    paint(o, hf)
# scarf: red and cream stripes
for o in SCARF_OBJS:
    red = (0.89, 0.22, 0.28)
    def sf(p, n):
        stripe = int(math.floor((p[1] / (0.022 * H)) + 100)) % 2 if p[1] < neck_y - 0.03 * H else int(math.floor(math.atan2(p[0], p[2]) / (math.pi / 5) + 100)) % 2
        return red if stripe == 0 else (1.0, 1.0, 1.0)
    paint(o, sf)
apply_textures()
for im in bpy.data.images:
    im.pack()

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

# ---- head.json: measured from the mesh vertices, in the Head bone's local frame (origin = Head bone head; x left, y up, z forward; metres, rest pose)
def head_measure():
    bone_y = BONES['Head'][0].y
    ho = mesh_of('head'); vs = [(v.co.x, v.co.z, -v.co.y) for v in ho.data.vertices]   # character frame (x, y, z)
    top = max(p[1] for p in vs); bottom = min(p[1] for p in vs)
    hw = max(abs(p[0]) for p in vs); zf = max(p[2] for p in vs); zb = min(p[2] for p in vs)
    bv = bvh_of(ho)
    def surf(y):   # front surface of the skull at x = 0, height y
        q, _n = cast(bv, (0.0, y, 1.0), (0, 0, -1), 0.0); return None if q is None else [round(q[1] - bone_y, 4), round(q[2], 4)]
    def width_at(y):
        best = 0.0
        for p in vs:
            if abs(p[1] - y) < 0.004 * H: best = max(best, abs(p[0]))
        return round(best, 4)
    hair = [o for o in bpy.data.objects if o.type == 'MESH' and o.data.materials and o.data.materials[0].name == 'hair']
    hp_ = [(v.co.x, v.co.z, -v.co.y) for o in hair for v in o.data.vertices if v.co.z > head_c[1]]
    out = {'name': NAME, 'frame': 'Head bone local, metres, rest pose: x = character left, y = up from the Head bone head, z = forward',
           'headBoneY': round(bone_y, 4), 'modelHeight': H, 'chinY': round(chin_y - bone_y, 4),
           'headTopY': round(top - bone_y, 4), 'headCentreY': round(head_c[1] - bone_y, 4), 'headCentreZ': round(head_c[2], 4),
           'headHalfWidth': round(hw, 4), 'headHalfDepth': round((zf - zb) / 2, 4), 'headDepthCentreZ': round((zf + zb) / 2, 4),
           'headFrontZ': round(zf, 4), 'headBackZ': round(zb, 4),
           'foreheadBrow': surf(head_c[1] + hy * 0.40), 'foreheadHeadband': surf(head_c[1] + hy * 0.58), 'foreheadHairline': surf(head_c[1] + hy * 0.75),
           'halfWidthAtHeadband': width_at(head_c[1] + hy * 0.58), 'halfWidthAtBrow': width_at(head_c[1] + hy * 0.40),
           'earTopY': round(eye_y - hy * 0.05 + hy * SPEC.get('earY', 0.0) + hy * 0.15 - bone_y, 4), 'earX': round(hx * SPEC.get('earX', 0.985) * hscale(0.0), 4)}
    if hp_:
        out['hairTopY'] = round(max(p[1] for p in hp_) - bone_y, 4); out['hairHalfWidth'] = round(max(abs(p[0]) for p in hp_), 4)
        out['hairBackZ'] = round(min(p[2] for p in hp_), 4)
    if SPEC.get('xmas', {}).get('hat'):
        hat = [mesh_of(n_) for n_ in ('xhat', 'xhatband', 'xpom')]
        hv = [(v.co.x, v.co.z, -v.co.y) for o in hat for v in o.data.vertices]
        out['hatTopY'] = round(max(p[1] for p in hv) - bone_y, 4); out['hatHalfWidth'] = round(max(abs(p[0]) for p in hv), 4)
        out['hatNote'] = 'baked red knit beanie: rim on the forehead above the brows and ears; stage should NOT add another hat or antlers on top'
    return out
HEADJSON = head_measure()
json.dump(HEADJSON, open(os.path.join(OUT, NAME + '.head.json'), 'w', encoding='utf-8'), indent=1)

name = SPEC['name']
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, name + '.blend'))
glb = os.path.join(OUT, name + '.glb')
bpy.ops.export_scene.gltf(filepath=glb, export_format='GLB', export_morph=True, export_morph_normal=False,
                          export_skins=True, export_animations=False, export_yup=True,
                          export_vertex_color='ACTIVE', export_image_format='AUTO')
info = {'name': name, 'label': SPEC.get('label', name), 'kind': 'animal' if ANIMAL else 'human', 'animal': ANIMAL,
        'legs': 4 if QUAD else 2, 'wings': bool(WINGS),
        'height': H, 'triangles': tris, 'bones': len(BONES), 'morphs': sorted(morphs), 'bytes': os.path.getsize(glb),
        'builder': 'projects/ep50-deck-the-halls/chars/build_person_v2.py', 'licence': 'Own geometry made by this project; no third-party assets.'}
json.dump(info, open(os.path.join(OUT, name + '.info.json'), 'w', encoding='utf-8'), indent=1)
print('BUILT', json.dumps({k: info[k] for k in ('name', 'triangles', 'bones', 'bytes')}), 'morphs', len(morphs))
