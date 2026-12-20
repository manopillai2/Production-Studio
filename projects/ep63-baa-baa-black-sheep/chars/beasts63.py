# ep 62 animals (copy of the ep 61 beasts61.py technique, own geometry, 0 credits): calf (Buttercup), ewe (Snowy), cloud (lamb, darker face and legs),
# piglet (Rosie / Dot coats), foal (Ginger / Pebble coats). Same bone names as cow61 / lamb61 (Root, Hips, Spine, Chest, Neck, Head, Jaw, EarL/R, Tail1.., FrontUp/Lo/Can/Hoof L/R, RearThigh/Shin/Can/Hoof L/R)
# plus MacDonald-farm extras: foal Mane1-4 (lagging spring bones), piglet 4-bone coiled tail.
# blender -b --python-exit-code 1 --python beasts62.py -- <out dir> [calf|ewe|cloud|piglet_rosie|piglet_dot|foal_ginger|foal_pebble]
# One continuous body per animal: a metaball field (anatomy blobs + capsules: chest, barrel, hook bones, udder, dewlap, jointed legs,
# cloven hooves, tail with tuft / a lamb's body of many overlapping wool tufts), converted, decimated, flat-soled at y 0, coloured by
# region (vertex colours: brown patches on cream + lighter belly / cream wool, dark muzzle and hooves), a short-hair or curl normal map,
# drawn cartoon eyes (white, iris, pupil, glint) with lid caps (shape keys blinkL / blinkR), a flank shape key 'breathe', skinned by
# distance to the bone segments. Forward = -Y in Blender = +Z in glTF (heading 0 faces +z, as the old beasts).
import bpy, bmesh, sys, os, math, json
import numpy as np
from mathutils import Vector, Quaternion, noise

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = argv[0] if argv else '.'
KINDS = argv[1:] or ['berry', 'flock']
import tempfile
TEXDIR = os.path.join(tempfile.gettempdir(), 'bm_tex63'); os.makedirs(TEXDIR, exist_ok=True)
K = 1.7  # metaball field radius per surface radius (stiffness 2, threshold 0.6)

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def mball(name, res):
    mb = bpy.data.metaballs.new(name); mb.resolution = res; mb.render_resolution = res; mb.threshold = 0.6
    ob = bpy.data.objects.new(name, mb); bpy.context.scene.collection.objects.link(ob); return ob, mb

SCL = 1.0   # uniform scale applied to every element (calf = cow x 0.62, ewe = lamb x 2.0)
def ell(mb, c, s, rot=None):
    e = mb.elements.new(type='ELLIPSOID'); e.co = Vector(c) * SCL; e.radius = K * SCL; e.size_x, e.size_y, e.size_z = [x * SCL for x in s]; e.stiffness = 2.0
    if rot: e.rotation = rot
    return e

def ball(mb, c, r):
    e = mb.elements.new(type='BALL'); e.co = Vector(c) * SCL; e.radius = r * K * SCL; e.stiffness = 2.0; return e

def cap(mb, a, b, r):
    a, b = Vector(a) * SCL, Vector(b) * SCL; d = b - a
    e = mb.elements.new(type='CAPSULE'); e.co = (a + b) / 2; e.radius = r * K * SCL; e.size_x = d.length / 2; e.stiffness = 2.0
    e.rotation = Vector((1, 0, 0)).rotation_difference(d.normalized()); return e

def chain(mb, pts, rads):
    for i in range(len(pts) - 1): cap(mb, pts[i], pts[i + 1], rads[i])
    for p, r in zip(pts[1:-1], rads[1:]): ball(mb, p, r * 1.08)   # joints read as knees / hocks

def to_mesh(ob, faces):
    bpy.context.view_layer.objects.active = ob; ob.select_set(True)
    bpy.ops.object.convert(target='MESH'); me_ob = bpy.context.view_layer.objects.active
    bm = bmesh.new(); bm.from_mesh(me_ob.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    # flat soles: cut at z = 0 and fill
    geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
    r = bmesh.ops.bisect_plane(bm, geom=geom, plane_co=(0, 0, 0.0), plane_no=(0, 0, 1), clear_inner=True)
    edges = [e for e in r['geom_cut'] if isinstance(e, bmesh.types.BMEdge)]
    if edges: bmesh.ops.holes_fill(bm, edges=edges, sides=0)
    bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4])
    bm.to_mesh(me_ob.data); bm.free()
    n = len(me_ob.data.polygons)
    if n > faces:
        m = me_ob.modifiers.new('dec', 'DECIMATE'); m.ratio = faces / n
        bpy.ops.object.modifier_apply(modifier='dec')
    for p in me_ob.data.polygons: p.use_smooth = True
    return me_ob

def save_img(name, rgb, nonc=True):
    h, w = rgb.shape[:2]; img = bpy.data.images.new(name, w, h, alpha=False)
    img.colorspace_settings.name = 'Non-Color' if nonc else 'sRGB'
    buf = np.ones((h, w, 4), np.float32); buf[..., :3] = np.clip(rgb, 0, 1); img.pixels.foreach_set(buf.ravel())
    img.filepath_raw = os.path.join(TEXDIR, name + '.png'); img.file_format = 'PNG'; img.save(); return img

def normal_tex(name, kind, n=512, seed=3):
    rng = np.random.default_rng(seed); h = np.zeros((n, n), np.float32)
    yy, xx = np.mgrid[0:n, 0:n]
    if kind == 'hair':   # short hair: many short streaks along v (the hair lies back along the body)
        for _ in range(9000):
            x, y = rng.integers(0, n, 2); L = rng.integers(6, 14); a = rng.normal(0, 0.25)
            for k in range(L):
                xi = int(x + k * math.sin(a)) % n; yi = int(y + k * math.cos(a)) % n; h[yi, xi] += 1 - k / L
        from_k = 2.2
    else:                # wool: tight curls (small rings), overlapping
        for _ in range(2600):
            x, y = rng.integers(0, n, 2); r = rng.uniform(3, 7)
            x0, x1, y0, y1 = int(x - r - 2), int(x + r + 3), int(y - r - 2), int(y + r + 3)
            sub_y, sub_x = np.mgrid[y0:y1, x0:x1]; d = np.sqrt((sub_x - x) ** 2 + (sub_y - y) ** 2)
            v = np.clip(1 - np.abs(d - r * 0.7) / (r * 0.45), 0, 1) + 0.6 * np.clip(1 - d / r, 0, 1)
            h[sub_y % n, sub_x % n] = np.maximum(h[sub_y % n, sub_x % n], v)
        from_k = 3.0
    hp = np.pad(h, 1, mode='wrap'); gx = (hp[1:-1, 2:] - hp[1:-1, :-2]) * 0.5; gy = (hp[2:, 1:-1] - hp[:-2, 1:-1]) * 0.5
    nx, ny, nz = -gx * from_k, -gy * from_k, np.ones_like(h); L = np.sqrt(nx * nx + ny * ny + nz * nz)
    return save_img(name, np.stack([nx / L * 0.5 + 0.5, ny / L * 0.5 + 0.5, nz / L * 0.5 + 0.5], -1))

def coat_mat(name, nimg, nstr, rough):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    vc = nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'; nt.links.new(vc.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = 0.0
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = nimg; t.extension = 'REPEAT'
    nm = nt.nodes.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = nstr
    nt.links.new(t.outputs['Color'], nm.inputs['Color']); nt.links.new(nm.outputs['Normal'], b.inputs['Normal']); return m

def flat_mat(name, col, rough=0.5):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    c = tuple(int(col[i:i + 2], 16) / 255 for i in (1, 3, 5)); b.inputs['Base Color'].default_value = (*[x ** 2.2 for x in c], 1)
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = 0.0; return m

def sm01(x): x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)
def mixc(a, b, t): return [a[i] * (1 - t) + b[i] * t for i in range(3)]
def hexc(col): return [(int(col[i:i + 2], 16) / 255) ** 2.2 for i in (1, 3, 5)]

def paint(ob, fn):
    me = ob.data; ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    for i, v in enumerate(me.vertices): ca.data[i].color = (*fn(v.co), 1.0)

def on_surface(body, inner, out_dir, r):
    from mathutils.bvhtree import BVHTree
    bvh = BVHTree.FromObject(body, bpy.context.evaluated_depsgraph_get()); od = Vector(out_dir).normalized()
    hit = bvh.ray_cast(Vector(inner), od)          # from inside the head outward: the head surface (from outside the ray met the ear first)
    return (hit[0] - od * r * 0.38) if hit[0] is not None else Vector(inner)

def eye_parts(c, r, out_dir, lid_col, name, cute=False):
    """a drawn eye at c (radius r) looking along out_dir: white, iris, pupil, glint, + the upper lid cap (basis open, shape key shut)"""
    objs = []; od = Vector(out_dir).normalized(); q = Vector((0, -1, 0)).rotation_difference(od)
    def sph(nm, cc, rr, sc, mat):
        bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=20, v_segments=12, radius=rr)
        for v in bm.verts: v.co = Vector((v.co.x * sc[0], v.co.y * sc[1], v.co.z * sc[2]))
        me = bpy.data.meshes.new(nm); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(nm, me); bpy.context.scene.collection.objects.link(o)
        o.data.materials.append(mat); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = q; o.location = cc
        for p in me.polygons: p.use_smooth = True
        objs.append(o); return o
    W = flat_mat(name + 'white', '#fbf8f2', 0.35); I = flat_mat(name + 'iris', '#1f130d' if cute else '#3b2414', 0.15 if cute else 0.3); P = flat_mat(name + 'pupil', '#050303', 0.1 if cute else 0.2); G = flat_mat(name + 'glint', '#ffffff', 0.1)
    sph(name + '_white', Vector(c), r, (1.0, 0.55, 1.12), W)
    if cute:   # big round shiny dark eye: a large dark iris, a bigger glint high up and a small second sparkle low (CAST-08 drawn face)
        sph(name + '_iris', Vector(c) + od * r * 0.42, r * 0.88, (1, 0.25, 1.08), I)
        sph(name + '_pupil', Vector(c) + od * r * 0.55, r * 0.62, (1, 0.2, 1.1), P)
    else:
        sph(name + '_iris', Vector(c) + od * r * 0.42, r * 0.68, (1, 0.25, 1.08), I)
        sph(name + '_pupil', Vector(c) + od * r * 0.52, r * 0.4, (1, 0.2, 1.1), P)
    up = q @ Vector((0, 0, 1)); side = q @ Vector((1, 0, 0))
    if cute:
        sph(name + '_glint', Vector(c) + od * r * 0.66 + up * r * 0.36 - side * r * 0.26, r * 0.27, (1, 0.3, 1), G)
        sph(name + '_glint2', Vector(c) + od * r * 0.64 - up * r * 0.34 + side * r * 0.3, r * 0.11, (1, 0.3, 1), G)
    else:
        sph(name + '_glint', Vector(c) + od * r * 0.6 + up * r * 0.32 - side * r * 0.22, r * 0.16, (1, 0.3, 1), G)
    # lid: a cap of a sphere 1.1 r over the eye, polar angle from the top 0..th; basis th 0.95 rad (open), key th 2.75 (shut)
    L = flat_mat(name + 'lid', lid_col, 0.6) if isinstance(lid_col, str) else lid_col
    def lidverts(th):
        th = th if not cute or th > 2 else 0.62
        out = []
        for i in range(10):
            a = th * min(i, 8) / 8
            rr = 1.0 if i < 9 else 1.32
            for j in range(15):
                ph = -1.9 + 3.8 * j / 14
                v = Vector((math.sin(a) * math.sin(ph), -math.sin(a) * math.cos(ph) * (1 if i < 9 else 1.25), math.cos(a) - (0 if i < 9 else 0.12 * math.cos(ph)))) * r * 1.12 * (rr if i < 9 else 1.0)
                if i == 9: v = v + Vector((0, 0, 0))
                v = Vector((v.x * 1.0, v.y * 0.62, v.z * 1.12)); out.append(Vector(c) + q @ v)
        return out
    bm = bmesh.new(); vs = [bm.verts.new(p) for p in lidverts(0.95)]
    for i in range(9):
        for j in range(14):
            f = bm.faces.new((vs[i * 15 + j], vs[i * 15 + j + 1], vs[(i + 1) * 15 + j + 1], vs[(i + 1) * 15 + j])); f.material_index = 1 if i == 8 else 0
    me = bpy.data.meshes.new(name + '_lid'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name + '_lid', me); bpy.context.scene.collection.objects.link(o)
    o.data.materials.append(L); o.data.materials.append(flat_mat(name + 'lash', '#1c1210', 0.6)); [setattr(p, 'use_smooth', True) for p in me.polygons]
    o.vertex_groups.new(name='lid_' + name)
    o.vertex_groups['lid_' + name].add(list(range(len(me.vertices))), 1.0, 'REPLACE')
    o['shut'] = [list(p) for p in lidverts(2.75)]
    objs.append(o); return objs


def dist(p, q): return (Vector(p) - Vector(q)).length

def build(kind):
    global SCL
    reset(); A = {}; fam = kind.split('_')[0]; extra = {}; EARK = None
    SCL = {'calf': 0.70, 'ewe': 1.5, 'foal': 0.94, 'piglet': 1.12, 'berry': 1.18, 'flock': 1.10, 'bunny': 0.75, 'teddy': 0.92}.get(fam, 1.0)
    def S(p): return tuple(x * SCL for x in p)          # kind coordinates -> metres
    def painter(ob, fn): paint(ob, lambda p: fn(Vector(p) / SCL))
    if fam == 'calf':
        HK = 1.18; hj = Vector((0, -0.95, 1.13))
        def hp(p): return tuple(hj + (Vector(p) - hj) * HK)
        def hs(s): return tuple(x * HK for x in s)
        ob, mb = mball('calf', 0.022 * SCL)
        ell(mb, (0, 0.05, 0.92), (0.33, 0.72, 0.33)); ell(mb, (0, -0.45, 0.93), (0.30, 0.30, 0.34)); ell(mb, (0, -0.02, 0.78), (0.32, 0.5, 0.28))
        ell(mb, (0, -0.42, 1.10), (0.17, 0.26, 0.12)); ell(mb, (0, 0.58, 1.02), (0.29, 0.24, 0.24))
        for s in (1, -1): ball(mb, (s * 0.25, 0.48, 1.12), 0.07); ball(mb, (s * 0.12, 0.78, 1.10), 0.05)
        ell(mb, (0, -0.70, 0.80), (0.08, 0.10, 0.14))
        cap(mb, (0, -0.62, 1.02), (0, -0.95, 1.13), 0.19)
        ell(mb, hp((0, -1.04, 1.20)), hs((0.15, 0.15, 0.15))); cap(mb, hp((0, -1.08, 1.16)), hp((0, -1.30, 0.98)), 0.095 * HK); ell(mb, hp((0, -1.34, 0.96)), hs((0.105, 0.085, 0.085)))
        for s in (1, -1):   # big soft ears out to the sides, tiny horn buds (none)
            cap(mb, hp((s * 0.12, -1.02, 1.25)), hp((s * 0.24, -1.02, 1.23)), 0.04 * HK); ell(mb, hp((s * 0.29, -1.02, 1.21)), hs((0.10, 0.035, 0.06)))
        F = [(0.2, -0.47, 0.98), (0.2, -0.47, 0.62), (0.2, -0.49, 0.33), (0.2, -0.48, 0.10), (0.2, -0.51, 0.0)]
        R = [(0.2, 0.52, 0.98), (0.21, 0.40, 0.62), (0.2, 0.66, 0.40), (0.2, 0.62, 0.10), (0.2, 0.59, 0.0)]
        for s in (1, -1):
            f = [(s * x, y, z) for x, y, z in F]; r = [(s * x, y, z) for x, y, z in R]
            chain(mb, f, [0.11, 0.075, 0.055, 0.05]); ell(mb, (s * 0.21, 0.5, 0.78), (0.12, 0.19, 0.22)); chain(mb, r, [0.10, 0.07, 0.052, 0.05])
            for leg in (f, r):
                g = leg[-1]
                for c in (1, -1): ell(mb, (g[0] + c * 0.03, g[1] - 0.02, 0.04), (0.035, 0.06, 0.05))
            A['F' + ('L' if s > 0 else 'R')] = f; A['R' + ('L' if s > 0 else 'R')] = r
        T = [(0, 0.82, 1.15), (0, 0.9, 0.95), (0, 0.92, 0.72), (0, 0.91, 0.5), (0, 0.9, 0.36)]
        chain(mb, T, [0.032, 0.025, 0.02, 0.018]); ell(mb, (0, 0.9, 0.3), (0.06, 0.06, 0.11))
        body = to_mesh(ob, 26000)
        def col(p):
            x, y, z = p
            if z < 0.075: return hexc('#3a2c26')
            if y < -1.30 and z < 1.06: return hexc('#e8b9a8') if z < 1.0 else hexc('#f0d3c2')
            if y > 0.86 and z < 0.4: return hexc('#6a4a36')
            if y < -0.9 and abs(x) < 0.07 and z > 1.0: return hexc('#fbf6ec')
            if abs(x) > 0.2 and y < -1.0 and y > -1.07 and z > 1.17: return hexc('#e8c4b0')    # inner ear
            n = noise.noise(Vector((x * 2.6 + 9.1, y * 2.2, z * 2.6 + 3))) + 0.3 * noise.noise(Vector((x * 8 + 1, y * 8, z * 8)))
            if z < 0.72 and abs(x) < 0.3 and y > -0.6 and y < 0.7: return hexc('#fbf3e4')
            if z < 0.45: return hexc('#f3e8d4')
            return hexc('#9a6a48') if n > 0.12 else hexc('#f4ead6')
        painter(body, col); nimg = normal_tex('calf_hair', 'hair', seed=15); mat = coat_mat('calf_coat', nimg, 0.30, 0.85)
        eyes = []
        for s, nm in ((1, 'L'), (-1, 'R')):
            od = (s * 0.58, -0.78, 0.22); inner = S(hp((s * 0.05, -1.1, 1.2)))
            eyes += eye_parts(on_surface(body, inner, od, 0.075 * SCL), 0.075 * SCL, od, '#f4ead6', 'eye' + nm)
        bones = {'Hips': ((0, 0.6, 1.02), (0, 0.15, 1.0), None), 'Spine': ((0, 0.15, 1.0), (0, -0.28, 1.0), 'Hips'), 'Chest': ((0, -0.28, 1.0), (0, -0.62, 1.02), 'Spine'),
                 'Neck': ((0, -0.62, 1.02), (0, -0.95, 1.13), 'Chest'), 'Head': (hp((0, -0.95, 1.13)), hp((0, -1.28, 1.12)), 'Neck'), 'Jaw': (hp((0, -1.08, 1.03)), hp((0, -1.38, 0.9)), 'Head'),
                 'EarL': (hp((0.12, -1.02, 1.25)), hp((0.38, -1.02, 1.21)), 'Head'), 'EarR': (hp((-0.12, -1.02, 1.25)), hp((-0.38, -1.02, 1.21)), 'Head')}
        brk = (1.0, -0.15, 0.55, 0.035, 0.33, 0.92)       # zc, yc, ly, amp, norm, wsz
        wsz = 1.0
    elif fam in ('ewe', 'berry', 'flock'):
        ewe = True; berry = fam == 'berry'; flock = fam == 'flock'; BZ = 0.06 if ewe else 0.0
        ob, mb = mball(kind, 0.0062 * SCL)
        # v4 CUTE (19 Dec): a round cloud body of many big overlapping curly tufts, a bigger head, a fluffy forehead fringe, a soft round muzzle,
        # big round eyes, short thick legs with small dark hooves, a woolly tail. Leg points, bone heads / tails and body centre are UNCHANGED (gait).
        ell(mb, (0, 0.03, 0.27 + BZ), (0.125, 0.20, 0.115))
        rng = np.random.default_rng(17); wool = []
        for _ in range(340):
            u = rng.normal(size=3); u /= np.linalg.norm(u)
            if u[2] < -0.5: continue
            if u[1] < -0.55 and u[2] > -0.1: u[1] *= 0.6; u /= np.linalg.norm(u)     # fewer wool balls ahead of the shoulder (the head stays clear)
            c = (u[0] * 0.176, 0.03 + u[1] * 0.246, 0.27 + BZ + u[2] * 0.152); rr = rng.uniform(0.036, 0.054)
            ball(mb, c, rr); wool.append(c)
        # soft curly collar (ruff) round the neck, so the head sits in a cloud
        for k in range(26):
            a = 2 * math.pi * k / 26; ball(mb, (0.062 * math.cos(a), -0.155 + 0.03 * math.sin(a), 0.335 + BZ + 0.05 * math.sin(a + 0.6) * 0.5), 0.046)
        cap(mb, (0, -0.13, 0.30 + BZ), (0, -0.19, 0.36 + BZ), 0.065)
        HB = 1.42                                                          # a slightly larger head
        ell(mb, (0, -0.238, 0.385 + BZ), (0.052 * HB, 0.060 * HB, 0.054 * HB))                              # skull (rounder)
        ell(mb, (0, -0.292, 0.357 + BZ), (0.036 * HB, 0.040 * HB, 0.031 * HB))                              # soft rounded muzzle
        for s in (1, -1): ball(mb, (s * 0.034, -0.272, 0.352 + BZ), 0.027)                                  # round cheeks
        # forehead fringe: a fluffy curly tuft sitting above and slightly ahead of the eyes, plus a topknot
        for k in range(15): ball(mb, (rng.uniform(-0.042, 0.042), -0.250 + rng.uniform(-0.02, 0.012), 0.452 + BZ + rng.uniform(-0.012, 0.032)), rng.uniform(0.022, 0.032))
        for dx in (-0.03, 0.0, 0.03): ball(mb, (dx, -0.285 + abs(dx) * 0.7, 0.452 + BZ - abs(dx) * 0.4), 0.021)
        for s in (1, -1):   # drooping rounded ears (a short thick base capsule + a big soft paddle)
            cap(mb, (s * 0.045, -0.225, 0.405 + BZ), (s * 0.082, -0.225, 0.395 + BZ), 0.017); ell(mb, (s * 0.128, -0.222, 0.372 + BZ), (0.082, 0.021, 0.050))
        F = [(0.065, -0.12, 0.22 + BZ), (0.065, -0.115, 0.15 + BZ * 0.4), (0.065, -0.12, 0.09), (0.065, -0.115, 0.03), (0.065, -0.122, 0.0)]
        R = [(0.065, 0.14, 0.24 + BZ), (0.07, 0.10, 0.16 + BZ * 0.4), (0.065, 0.17, 0.10), (0.065, 0.155, 0.03), (0.065, 0.148, 0.0)]
        for s in (1, -1):
            f = [(s * x, y, z) for x, y, z in F]; r = [(s * x, y, z) for x, y, z in R]
            chain(mb, f, [0.036, 0.027, 0.025, 0.024]); chain(mb, r, [0.040, 0.029, 0.026, 0.024])        # short thick legs (the points are the old ones)
            for leg in (f, r):
                g = leg[-1]
                for c in (1, -1): ell(mb, (g[0] + c * 0.009, g[1] - 0.006, 0.013), (0.011, 0.019, 0.015))
            A['F' + ('L' if s > 0 else 'R')] = f; A['R' + ('L' if s > 0 else 'R')] = r
        T = [(0, 0.21, 0.3 + BZ), (0, 0.245, 0.25 + BZ), (0, 0.255, 0.2 + BZ)]
        chain(mb, T, [0.03, 0.025]); ball(mb, T[-1], 0.048); ball(mb, (0.018, 0.262, 0.215 + BZ), 0.034); ball(mb, (-0.018, 0.262, 0.215 + BZ), 0.034); ball(mb, (0, 0.27, 0.235 + BZ), 0.034)   # tiny woolly pom-pom tail
        body = to_mesh(ob, 40000)
        ymin = min(v.co.y for v in body.data.vertices) / SCL; print('YMIN', ymin)
        # curly tuft bumps: push the wool outward in rounded Voronoi cells (clouds of curls); not on the face, ears, legs or hooves
        me_ = body.data; me_.calc_normals() if hasattr(me_, 'calc_normals') else None
        for v in me_.vertices:
            x, y, z = v.co / SCL
            w = sm01((y + 0.205) / 0.05) * sm01((z - 0.19) / 0.06) + sm01((z - 0.43) / 0.02) * sm01((0.05 - abs(x)) / 0.02) * sm01((-0.2 - y) / 0.02) * 0.6
            if w <= 0.0: continue
            d = noise.voronoi(Vector((x * 24 + 11, y * 24, z * 24)))[0][0]
            v.co = v.co + v.normal * (0.0105 * SCL * min(1.0, w) * (sm01(1.0 - d / 0.85) - 0.35))
        if berry: face_c, leg_c, ear_c, muz_c, nose_c = '#7a5a4c', '#6b5045', '#7a5a4c', '#8a6a5c', '#e58f9c'
        elif flock: face_c, leg_c, ear_c, muz_c, nose_c = '#f4dccf', '#f2dcd0', '#f4dccf', '#f2cfc6', '#f08fa0'
        else: face_c, leg_c, ear_c, muz_c, nose_c = '#f3dccd', '#f1d9cc', '#f4dccf', '#f2cfc6', '#f08fa0'
        EARIN = '#f4b4be'
        def col(p):
            x, y, z = p
            if z > 0.1: z = z - BZ * sm01((z - 0.1) / 0.1)
            if z < 0.034: return hexc('#2a1d1a')                                                   # small dark hooves
            if ((x / 0.028) ** 2 + ((z - 0.332) / 0.020) ** 2 < 1.0) and y < ymin + 0.03: return hexc(nose_c)          # rosy-pink nose (round)
            if y < ymin + 0.07 and abs(x) < 0.05:                                                    # tiny smile: a soft dark curve under the nose
                sm = 0.318 - 0.0 - 0.014 * (1 - (x / 0.034) ** 2) if abs(x) < 0.034 else 9
                if abs(z - (0.306 + 0.0 + 0.012 * (abs(x) / 0.034) ** 2)) < 0.0035 and abs(x) < 0.034: return hexc('#5a2f33')
            if y < -0.31 and z < 0.385: return hexc(muz_c)
            if abs(x) > 0.07 and y < -0.185 and y > -0.262 and z > 0.31:                              # ears: a soft pink inner (oval) with a brown / cream rim
                return hexc(EARIN) if (y < -0.222 and ((abs(x) - 0.130) / 0.056) ** 2 + ((z - 0.372) / 0.030) ** 2 < 1.0) else hexc(ear_c)
            fw = sm01((0.085 - abs(x)) / 0.02) * sm01((-0.205 - y) / 0.02) * sm01((0.465 - z) / 0.03) * sm01((z - 0.285) / 0.02)       # the face patch, soft edges
            if fw > 0.5: return hexc(face_c)
            if z < 0.2 and (abs(y + 0.12) < 0.05 or abs(y - 0.14) < 0.06) and z < 0.17: return hexc(leg_c)
            n = noise.noise(Vector((x * 22 + 3, y * 22, z * 22))) * 0.8 + 0.35 * noise.noise(Vector((x * 70 + 7, y * 70, z * 70)))
            t = max(0.0, min(1.0, (n + 0.55) / 1.1))
            if berry:    # warm soft charcoal-brown wool with silver-lavender highlights on the curls
                return mixc(mixc(hexc('#4a3c3c'), hexc('#62504f'), t), hexc('#a8969e'), max(0.0, (t - 0.8) / 0.2) * 0.3)
            return mixc(hexc('#efe6d4'), hexc('#fffaee'), t)       # creamy white wool, warm shade in the curls
        painter(body, col)
        # cavity shading: darker in the folds between tufts, lighter on the curl tops, so the wool reads as clouds even under flat white light
        import bmesh as _bm
        bmx = _bm.new(); bmx.from_mesh(body.data); bmx.verts.ensure_lookup_table()
        P0 = [v.co.copy() for v in bmx.verts]; Pc = P0
        for _ in range(4):
            Pn = []
            for v in bmx.verts:
                nb = [Pc[e.other_vert(v).index] for e in v.link_edges]
                Pn.append(sum(nb, Vector()) / len(nb) if nb else Pc[v.index])
            Pc = Pn
        ca = body.data.color_attributes['Col']
        for v in bmx.verts:
            cav = (v.normal.dot(P0[v.index] - Pc[v.index])) / (0.007 * SCL)           # > 0 convex (curl top), < 0 concave (fold)
            cc = max(-1.0, min(1.0, cav)); k = 1.0 + 0.40 * cc if v.co.z > 0.07 * SCL else 1.0
            c0 = ca.data[v.index].color; tint = hexc('#b4a3aa') if berry else hexc('#fff6e6'); m = max(0.0, cc) * 0.30 if v.co.z > 0.07 * SCL else 0.0
            ca.data[v.index].color = (c0[0] * k * (1 - m) + tint[0] * m, c0[1] * k * (1 - m) + tint[1] * m, c0[2] * k * (1 - m) + tint[2] * m, 1.0)
        bmx.free()
        nimg = normal_tex(kind + '_wool', 'wool', seed=21); mat = coat_mat(kind + '_wool', nimg, 0.3, 0.9)
        eyes = []
        for s, nm in ((1, 'L'), (-1, 'R')):
            od = (s * 0.62, -0.78, 0.12); er = 0.041
            eyes += eye_parts(on_surface(body, S((s * 0.024, -0.255, 0.388 + BZ)), od, er * SCL), er * SCL, od, ('#7a5a4c' if berry else '#f2dcd0'), 'eye' + nm, cute=True)
        bones = {'Hips': ((0, 0.17, 0.27), (0, 0.04, 0.27), None), 'Spine': ((0, 0.04, 0.27), (0, -0.07, 0.28), 'Hips'), 'Chest': ((0, -0.07, 0.28), (0, -0.14, 0.3), 'Spine'),
                 'Neck': ((0, -0.14, 0.3), (0, -0.2, 0.37), 'Chest'), 'Head': ((0, -0.2, 0.37), (0, -0.3, 0.38), 'Neck'), 'Jaw': ((0, -0.24, 0.355), (0, -0.315, 0.345), 'Head'),
                 'EarL': ((0.04, -0.22, 0.4), (0.14, -0.22, 0.385), 'Head'), 'EarR': ((-0.04, -0.22, 0.4), (-0.14, -0.22, 0.385), 'Head')}
        bones = {nm: ((h[0], h[1], h[2] + BZ), (t[0], t[1], t[2] + BZ), p) for nm, (h, t, p) in bones.items()}
        brk = (0.27 + BZ, -0.02, 0.15, 0.012, 0.12, 0.3)
        wsz = 0.3
    elif fam == 'bunny':
        ob, mb = mball(kind, 0.0035)
        ell(mb, (0, 0.10, 0.115), (0.085, 0.125, 0.095)); ell(mb, (0, -0.045, 0.105), (0.068, 0.10, 0.078)); ell(mb, (0, 0.0, 0.07), (0.07, 0.15, 0.05))   # haunch, chest, belly
        cap(mb, (0, -0.09, 0.125), (0, -0.14, 0.155), 0.050)                                                   # neck
        ell(mb, (0, -0.17, 0.165), (0.052, 0.064, 0.052)); ell(mb, (0, -0.222, 0.150), (0.030, 0.034, 0.027))   # head, muzzle
        for s_ in (1, -1): ball(mb, (s_ * 0.036, -0.205, 0.148), 0.026)                                          # cheeks
        for s_ in (1, -1):                                                                                       # long ears (flat blades), tips carry EarX2
            cap(mb, (s_ * 0.024, -0.150, 0.205), (s_ * 0.034, -0.145, 0.255), 0.012)
            ell(mb, (s_ * 0.040, -0.140, 0.285), (0.017, 0.007, 0.050), rot=None)
        F = [(0.040, -0.090, 0.100), (0.040, -0.092, 0.075), (0.040, -0.096, 0.050), (0.040, -0.100, 0.020), (0.040, -0.105, 0.0)]
        R = [(0.062, 0.110, 0.115), (0.066, 0.140, 0.070), (0.066, 0.150, 0.030), (0.060, 0.100, 0.012), (0.060, 0.050, 0.0)]
        for s_ in (1, -1):
            f = [(s_ * x, y, z) for x, y, z in F]; r = [(s_ * x, y, z) for x, y, z in R]
            chain(mb, f, [0.018, 0.013, 0.012, 0.012]); ell(mb, (s_ * 0.062, 0.115, 0.095), (0.036, 0.085, 0.075)); chain(mb, r, [0.030, 0.018, 0.014, 0.013])
            ell(mb, (f[-1][0], f[-1][1] - 0.012, 0.008), (0.012, 0.022, 0.010)); ell(mb, (r[-1][0], r[-1][1] - 0.025, 0.008), (0.014, 0.050, 0.010))   # paws; long hind foot
            A['F' + ('L' if s_ > 0 else 'R')] = f; A['R' + ('L' if s_ > 0 else 'R')] = r
        T = [(0, 0.215, 0.125), (0, 0.255, 0.140)]
        chain(mb, T, [0.028]); ball(mb, T[-1], 0.036)                                                            # cotton tail
        body = to_mesh(ob, 22000)
        fur, dark, light, belly, inner = '#8d7c69', '#6a5b4d', '#a89885', '#eadfcb', '#e6c7ba'
        def col(p):
            x, y, z = p
            if z < 0.012 and abs(y) > 0.0: return hexc('#cbbfae')
            if y > 0.235 and z > 0.10: return hexc('#fbf8f0')                                                     # white tail
            if z > 0.215 and y < -0.12 and abs(x) > 0.012:                                                      # ears
                if z > 0.245 and y < -0.1435 and abs(x) > 0.024: return hexc(inner)                              # inside of the blade
                return hexc(fur) if z < 0.245 else hexc(dark if (y > -0.1435 and z > 0.31) else '#9b8a77')
            if y < -0.232 and z < 0.165: return hexc('#d9cdb8')                                                   # muzzle
            if z < 0.062 and abs(x) < 0.075 and y > -0.10: return hexc(belly)                                    # belly and chest
            n = noise.noise(Vector((x * 85 + 3, y * 85, z * 85))) + 0.5 * noise.noise(Vector((x * 190 + 7, y * 190, z * 190)))   # agouti ticking (fine, low contrast)
            if n > 0.62: return mixc(hexc(fur), hexc(light), 0.8)
            if n < -0.50: return mixc(hexc(fur), hexc(dark), 0.7)
            return hexc(fur)
        painter(body, col); nimg = normal_tex('bunny_fur', 'hair', seed=63); mat = coat_mat('bunny_fur', nimg, 0.30, 0.88)
        eyes = []
        for s_, nm in ((1, 'L'), (-1, 'R')):
            od = (s_ * 0.80, -0.45, 0.18); eyes += eye_parts(on_surface(body, S((s_ * 0.012, -0.175, 0.172)), od, 0.020 * SCL), 0.020 * SCL, od, '#8d7c69', 'eye' + nm)
        bones = {'Hips': ((0, 0.18, 0.12), (0, 0.04, 0.11), None), 'Spine': ((0, 0.04, 0.11), (0, -0.04, 0.105), 'Hips'), 'Chest': ((0, -0.04, 0.105), (0, -0.09, 0.12), 'Spine'),
                 'Neck': ((0, -0.09, 0.12), (0, -0.14, 0.16), 'Chest'), 'Head': ((0, -0.14, 0.16), (0, -0.235, 0.15), 'Neck'), 'Jaw': ((0, -0.20, 0.138), (0, -0.238, 0.128), 'Head'),
                 'EarL': ((0.024, -0.150, 0.205), (0.040, -0.142, 0.285), 'Head'), 'EarR': ((-0.024, -0.150, 0.205), (-0.040, -0.142, 0.285), 'Head')}
        extra = {'EarL2': ((0.040, -0.142, 0.285), (0.046, -0.138, 0.335), 'EarL'), 'EarR2': ((-0.040, -0.142, 0.285), (-0.046, -0.138, 0.335), 'EarR')}
        brk = (0.11, 0.0, 0.10, 0.006, 0.07, 0.1)
        wsz = 0.09
    elif fam == 'teddy':
        ob, mb = mball(kind, 0.0028)
        ell(mb, (0, 0.0, 0.125), (0.082, 0.075, 0.100)); ell(mb, (0, 0.0, 0.045), (0.080, 0.072, 0.045))        # tummy, seat
        ell(mb, (0, -0.005, 0.258), (0.076, 0.070, 0.066)); ell(mb, (0, -0.067, 0.242), (0.036, 0.032, 0.028))   # head, muzzle
        for s_ in (1, -1): ball(mb, (s_ * 0.058, 0.0, 0.318), 0.030); ball(mb, (s_ * 0.045, -0.040, 0.230), 0.022)   # round ears, cheeks
        ARM = [(0.082, 0.0, 0.190), (0.112, -0.030, 0.135), (0.110, -0.075, 0.105)]
        LEG = [(0.050, 0.0, 0.075), (0.062, -0.090, 0.050), (0.062, -0.138, 0.040)]
        for s_ in (1, -1):
            a_ = [(s_ * x, y, z) for x, y, z in ARM]; l_ = [(s_ * x, y, z) for x, y, z in LEG]
            chain(mb, a_, [0.028, 0.026]); ball(mb, a_[-1], 0.030)
            chain(mb, l_, [0.040, 0.034]); ell(mb, (s_ * 0.062, -0.138, 0.040), (0.036, 0.040, 0.034))              # arm, leg, foot pad
            A['arm' + ('L' if s_ > 0 else 'R')] = a_; A['leg' + ('L' if s_ > 0 else 'R')] = l_
        T = [(0, 0.070, 0.050), (0, 0.092, 0.052)]
        chain(mb, T, [0.022]); ball(mb, T[-1], 0.026)
        body = to_mesh(ob, 16000)
        fur, belly, muz, patchc, dark = '#c7a67c', '#d6b88f', '#efe3cc', '#6f8fd6', '#3b2a22'
        def col(p):
            x, y, z = p
            if x > 0.03 and y < -0.11 and 0.012 < z < 0.065: return hexc(patchc)                                            # cornflower paw patch (the left foot pad)
            d_m = math.sqrt((x / 1.25) ** 2 + (y + 0.072) ** 2 + (z - 0.240) ** 2)                                           # cream muzzle, soft edge
            c = mixc(hexc(muz), hexc(fur), sm01((d_m - 0.030) / 0.020))
            if abs(x) > 0.035 and z > 0.295 and y < 0.0:                                                                    # inner ears
                c = mixc(hexc(belly), c, 0.0 if abs(x) < 0.075 else 0.5)
            if y < -0.03 and 0.07 < z < 0.17 and abs(x) < 0.05: c = mixc(hexc(belly), c, 0.15)                              # tummy
            n = noise.noise(Vector((x * 70 + 3, y * 70, z * 70)))
            return mixc(c, hexc('#b8956a'), max(0.0, min(0.5, n * 0.4)) * sm01((d_m - 0.03) / 0.02))
        painter(body, col); nimg = normal_tex('teddy_fur', 'wool', seed=77); mat = coat_mat('teddy_plush', nimg, 0.35, 0.95)
        eyes = []
        def button(nm, c, r, sc, hexcol, rough=0.35):
            bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=20, v_segments=12, radius=r)
            for v in bm.verts: v.co = Vector((v.co.x * sc[0], v.co.y * sc[1], v.co.z * sc[2]))
            me = bpy.data.meshes.new(nm); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(nm, me); bpy.context.scene.collection.objects.link(o); o.scale = (SCL, SCL, SCL)
            o.data.materials.append(flat_mat(nm, hexcol, rough)); o.location = c
            for q_ in me.polygons: q_.use_smooth = True
            eyes.append(o)
        for s_ in (1, -1):                                                                                                  # stitched round eyes (dark buttons, tiny glint)
            c_ = on_surface(body, (s_ * 0.030 * SCL, 0.0, 0.268 * SCL), (0, -1, 0.0), 0.012 * SCL)
            button('tbtn' + str(s_), c_ + Vector((0, -0.002, 0)), 0.0100, (1.0, 0.42, 1.0), '#1d1410', 0.25)
            button('tglint' + str(s_), c_ + Vector((s_ * -0.0025, -0.0055, 0.003)), 0.0028, (1, 0.5, 1), '#ffffff', 0.1)
        nz = on_surface(body, (0, 0.0, 0.246 * SCL), (0, -1, 0), 0.012 * SCL)
        button('tnose', nz + Vector((0, -0.002, 0.003)), 0.0105, (1.1, 0.7, 0.8), '#2b1d17', 0.3)
        button('tmouth', nz + Vector((0, -0.001, -0.016)), 0.0030, (0.45, 0.35, 2.2), '#2b1d17', 0.4)
        bones = {'Hips': ((0, 0.04, 0.06), (0, 0.0, 0.10), None), 'Spine': ((0, 0.0, 0.10), (0, -0.003, 0.20), 'Hips'), 'Neck': ((0, -0.003, 0.20), (0, -0.005, 0.235), 'Spine'),
                 'Head': ((0, -0.005, 0.235), (0, -0.01, 0.32), 'Neck'),
                 'EarL': ((0.045, 0.0, 0.30), (0.062, 0.0, 0.335), 'Head'), 'EarR': ((-0.045, 0.0, 0.30), (-0.062, 0.0, 0.335), 'Head')}
        for k_, pts_ in A.items():
            sd = k_[-1]
            if k_.startswith('arm'):
                bones['ArmUp' + sd] = (pts_[0], pts_[1], 'Spine'); bones['ArmLo' + sd] = (pts_[1], pts_[2], 'ArmUp' + sd)
            else:
                bones['LegUp' + sd] = (pts_[0], pts_[1], 'Hips'); bones['LegLo' + sd] = (pts_[1], pts_[2], 'LegUp' + sd)
        A = {}
        brk = (0.12, 0.0, 0.09, 0.005, 0.08, 0.1)
        wsz = 0.07
    elif fam == 'piglet':
        dot = kind.endswith('dot')
        ob, mb = mball(kind, 0.0055)
        ell(mb, (0, 0.01, 0.20), (0.115, 0.18, 0.115)); ell(mb, (0, -0.10, 0.205), (0.105, 0.12, 0.115)); ell(mb, (0, 0.15, 0.21), (0.11, 0.12, 0.11))
        cap(mb, (0, -0.15, 0.22), (0, -0.19, 0.245), 0.085)
        ell(mb, (0, -0.215, 0.255), (0.095, 0.09, 0.09)); ell(mb, (0, -0.255, 0.235), (0.075, 0.06, 0.07))
        cap(mb, (0, -0.27, 0.232), (0, -0.305, 0.225), 0.042); ell(mb, (0, -0.325, 0.222), (0.043, 0.018, 0.038))      # snout disc
        for s in (1, -1):
            ell(mb, (s * 0.07, -0.205, 0.322), (0.048, 0.014, 0.05)); ball(mb, (s * 0.05, -0.20, 0.30), 0.03)             # flopped ears
            ball(mb, (s * 0.07, -0.27, 0.215), 0.032)                                                                          # cheeks
        F = [(0.065, -0.10, 0.16), (0.065, -0.10, 0.11), (0.065, -0.105, 0.065), (0.065, -0.105, 0.028), (0.065, -0.107, 0.0)]
        R = [(0.065, 0.14, 0.17), (0.068, 0.12, 0.115), (0.065, 0.16, 0.07), (0.065, 0.15, 0.028), (0.065, 0.147, 0.0)]
        for s in (1, -1):
            f = [(s * x, y, z) for x, y, z in F]; r = [(s * x, y, z) for x, y, z in R]
            chain(mb, f, [0.037, 0.026, 0.022, 0.021]); chain(mb, r, [0.042, 0.028, 0.023, 0.021])
            for leg in (f, r):
                g = leg[-1]
                for c in (1, -1): ell(mb, (g[0] + c * 0.012, g[1] - 0.006, 0.014), (0.013, 0.022, 0.017))                 # cloven toes
            A['F' + ('L' if s > 0 else 'R')] = f; A['R' + ('L' if s > 0 else 'R')] = r
        # coiled tail: 4 bones, a loop up, over, back down
        T = [(0, 0.258, 0.245), (0, 0.292, 0.292), (0.035, 0.315, 0.335), (0.058, 0.292, 0.31), (0.04, 0.262, 0.285)]
        chain(mb, T, [0.017, 0.014, 0.012, 0.011]); ball(mb, T[-1], 0.011)
        body = to_mesh(ob, 20000)
        pink, belly, snout, hoof, ear = '#f2b4b6', '#f8cfd0', '#e99aa2', '#8c6468', '#eda4a9'
        def col(p):
            x, y, z = p
            if z < 0.03: return hexc(hoof)
            if y < -0.335 and z > 0.19 and z < 0.255:
                if abs(abs(x) - 0.016) < 0.010 and abs(z - 0.222) < 0.011: return hexc('#8e4e5a')                   # nostrils
                return hexc(snout)
            if dot and dist((x, y, z), (-0.075, 0.07, 0.245)) < 0.07: return hexc('#8c6246')                       # Dot's brown spot
            if dot and dist((x, y, z), (0.07, 0.19, 0.20)) < 0.032: return hexc('#8c6246')
            if abs(y + 0.2) < 0.03 and abs(x) > 0.045 and z > 0.29: return hexc(ear)
            if z < 0.14 and abs(x) < 0.085 and y > -0.2 and y < 0.2: return hexc(belly)
            return hexc(pink)
        painter(body, col); nimg = normal_tex('pig_skin', 'hair', seed=31); mat = coat_mat(kind + '_skin', nimg, 0.10, 0.62)
        eyes = []
        for s, nm in ((1, 'L'), (-1, 'R')):
            od = (s * 0.75, -0.55, 0.25); eyes += eye_parts(on_surface(body, S((s * 0.03, -0.20, 0.275)), od, 0.022 * SCL), 0.022 * SCL, od, '#eda4a9', 'eye' + nm)
        bones = {'Hips': ((0, 0.20, 0.21), (0, 0.05, 0.21), None), 'Spine': ((0, 0.05, 0.21), (0, -0.07, 0.21), 'Hips'), 'Chest': ((0, -0.07, 0.21), (0, -0.16, 0.225), 'Spine'),
                 'Neck': ((0, -0.16, 0.225), (0, -0.19, 0.25), 'Chest'), 'Head': ((0, -0.19, 0.25), (0, -0.33, 0.23), 'Neck'), 'Jaw': ((0, -0.24, 0.20), (0, -0.315, 0.195), 'Head'),
                 'EarL': ((0.05, -0.20, 0.31), (0.10, -0.215, 0.34), 'Head'), 'EarR': ((-0.05, -0.20, 0.31), (-0.10, -0.215, 0.34), 'Head')}
        brk = (0.20, 0.0, 0.17, 0.010, 0.115, 0.2)
        wsz = 0.2
    elif fam == 'foal':
        ginger = kind.endswith('ginger')
        ob, mb = mball(kind, 0.012)
        ell(mb, (0, 0.0, 0.70), (0.19, 0.34, 0.20)); ell(mb, (0, -0.20, 0.72), (0.18, 0.20, 0.21)); ell(mb, (0, 0.30, 0.74), (0.17, 0.20, 0.19)); ell(mb, (0, -0.22, 0.87), (0.075, 0.14, 0.06))
        chain(mb, [(0, -0.28, 0.78), (0, -0.40, 0.90), (0, -0.48, 1.0)], [0.115, 0.085]); ell(mb, (0, -0.38, 0.88), (0.085, 0.15, 0.13))
        HF = 1.16; hjf = Vector((0, -0.48, 1.0))
        def hpf(p): return tuple(hjf + (Vector(p) - hjf) * HF)
        def hsf(sz): return tuple(x * HF for x in sz)
        ell(mb, hpf((0, -0.52, 1.01)), hsf((0.075, 0.095, 0.085))); ell(mb, hpf((0, -0.58, 0.96)), hsf((0.068, 0.09, 0.07))); cap(mb, hpf((0, -0.57, 0.985)), hpf((0, -0.75, 0.90)), 0.052 * HF); ell(mb, hpf((0, -0.79, 0.885)), hsf((0.044, 0.055, 0.040)))
        for s in (1, -1): cap(mb, hpf((s * 0.05, -0.50, 1.06)), hpf((s * 0.065, -0.49, 1.15)), 0.024)
        F = [(0.10, -0.22, 0.74), (0.10, -0.23, 0.50), (0.10, -0.25, 0.30), (0.10, -0.24, 0.09), (0.10, -0.25, 0.0)]
        R = [(0.11, 0.30, 0.76), (0.12, 0.26, 0.52), (0.115, 0.38, 0.37), (0.115, 0.36, 0.09), (0.115, 0.35, 0.0)]
        for s in (1, -1):
            f = [(s * x, y, z) for x, y, z in F]; r = [(s * x, y, z) for x, y, z in R]
            chain(mb, f, [0.068, 0.045, 0.032, 0.030]); ell(mb, (s * 0.115, -0.2, 0.70), (0.06, 0.12, 0.12)); chain(mb, r, [0.085, 0.05, 0.034, 0.030]); ell(mb, (s * 0.13, 0.30, 0.64), (0.07, 0.13, 0.17))
            for leg in (f, r):
                g = leg[-1]; ell(mb, (g[0], g[1] - 0.005, 0.03), (0.036, 0.05, 0.034))                                     # hoof
            A['F' + ('L' if s > 0 else 'R')] = f; A['R' + ('L' if s > 0 else 'R')] = r
        T = [(0, 0.42, 0.80), (0, 0.52, 0.72), (0, 0.55, 0.55), (0, 0.55, 0.38), (0, 0.54, 0.26)]
        chain(mb, T, [0.030, 0.042, 0.046, 0.040]); ell(mb, (0, 0.54, 0.22), (0.05, 0.05, 0.09))
        M = [(0, -0.47, 1.04), (0, -0.41, 0.99), (0, -0.35, 0.93), (0, -0.29, 0.87), (0, -0.23, 0.84)]
        for k in range(len(M)):
            ball(mb, (0, M[k][1], M[k][2] + 0.035), 0.046 - 0.004 * k)
            for sx in (1, -1): ball(mb, (sx * 0.028, M[k][1] + 0.01, M[k][2] + 0.012), 0.034 - 0.003 * k)
        ball(mb, (0, -0.55, 1.08), 0.035); ball(mb, (0, -0.57, 1.04), 0.028)                                              # forelock
        body = to_mesh(ob, 30000)
        if ginger: coat, belly, dark, sock, blaze = '#96603f', '#a8714e', '#5a3824', '#e8dccb', '#f1e8da'
        else: coat, belly, dark, sock, blaze = '#a7adb3', '#c0c5ca', '#62676e', '#8f959b', '#e7e9ec'
        def col(p):
            x, y, z = p
            if z < 0.06: return hexc('#2d2623')
            if (y > 0.42 and z < 0.86) or (dist((x, y, z), (0, 0.54, 0.22)) < 0.12): return hexc(dark)                    # tail
            if abs(x) < 0.06 and ((-0.50 < y < -0.20 and z > 0.84 + 0.0) and z > 0.95 - 0.7 * (y + 0.47) * 0 and (z - (0.84 + (-0.20 - y) * 0.7 * 0.0)) > 0.035 + 0.0 * y):
                if dist((0, y, z), (0, y, 0.84 + (y + 0.23) * -0.7 + 0.14)) < 0.05 or z > 0.92 + (y + 0.47) * -0.0: return hexc(dark)
            if y < -0.53 and z > 1.0 and abs(x) < 0.04 and z < 1.12: return hexc(dark)                                      # forelock
            if y < -0.78 and z < 0.97: return hexc('#4a3a35') if ginger else hexc('#aaa09c')                              # muzzle
            if ginger and z < 0.36 and y < 0.0 and z > 0.06: return hexc(sock)                                              # pale socks (fore)
            if ginger and z < 0.36 and y > 0.0 and z > 0.06: return hexc(sock)
            if ginger and y < -0.52 and z > 0.9 and abs(x) < 0.03 and z < 1.0: return hexc(blaze)                         # blaze
            if z < 0.50 and not ginger: return hexc(dark)
            if z < 0.62 and not ginger: return mixc(hexc(dark), hexc(coat), (z - 0.50) / 0.12)
            if z < 0.56 and abs(x) < 0.15 and y > -0.2 and y < 0.3: return hexc(belly)
            if not ginger:                                                                                                  # dapples: rings of darker grey on the barrel
                n = noise.noise(Vector((x * 9 + 2, y * 9, z * 9)))
                if 0.08 < n < 0.22: return hexc('#868c93')
                if n > 0.22: return hexc('#c4c9ce')
            return hexc(coat)
        painter(body, col); nimg = normal_tex(kind + '_hair', 'hair', seed=41); mat = coat_mat(kind + '_coat', nimg, 0.22, 0.78)
        eyes = []
        for s, nm in ((1, 'L'), (-1, 'R')):
            od = (s * 0.7, -0.55, 0.28); eyes += eye_parts(on_surface(body, S(hpf((s * 0.04, -0.58, 1.0))), od, 0.036 * SCL), 0.036 * SCL, od, '#4a3a35' if ginger else '#6f7379', 'eye' + nm)
        bones = {'Hips': ((0, 0.34, 0.76), (0, 0.10, 0.75), None), 'Spine': ((0, 0.10, 0.75), (0, -0.14, 0.76), 'Hips'), 'Chest': ((0, -0.14, 0.76), (0, -0.28, 0.78), 'Spine'),
                 'Neck': ((0, -0.28, 0.78), (0, -0.48, 1.0), 'Chest'), 'Head': ((0, -0.48, 1.0), hpf((0, -0.72, 0.91)), 'Neck'), 'Jaw': (hpf((0, -0.60, 0.945)), hpf((0, -0.78, 0.86)), 'Head'),
                 'EarL': (hpf((0.05, -0.50, 1.06)), hpf((0.065, -0.49, 1.15)), 'Head'), 'EarR': (hpf((-0.05, -0.50, 1.06)), hpf((-0.065, -0.49, 1.15)), 'Head')}
        for i in range(4): extra[f'Mane{i + 1}'] = ((0, M[i][1], M[i][2] + 0.03), (0, M[i + 1][1], M[i + 1][2] + 0.03), 'Neck' if i == 0 else f'Mane{i}')
        brk = (0.76, -0.1, 0.34, 0.02, 0.19, 0.76)
        wsz = 0.7
    body.data.materials.append(mat)
    bpy.context.view_layer.objects.active = body; body.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=0.002, scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
    bones = {nm: (S(h), S(t), p) for nm, (h, t, p) in bones.items()}
    bones.update({nm: (S(h), S(t), p) for nm, (h, t, p) in extra.items()})
    TT = [S(p) for p in T]
    for i in range(len(TT) - 1): bones[f'Tail{i + 1}'] = (TT[i], TT[i + 1], 'Hips' if i == 0 else f'Tail{i}')
    names = {'F': ['FrontUp', 'FrontLo', 'FrontCan', 'FrontHoof'], 'R': ['RearThigh', 'RearShin', 'RearCan', 'RearHoof']}
    for key, pts in A.items():
        fr, side = key[0], key[1]
        for i in range(4): bones[names[fr][i] + side] = (S(pts[i]), S(pts[i + 1]), ('Chest' if fr == 'F' else 'Hips') if i == 0 else names[fr][i - 1] + side)
    arm = bpy.data.armatures.new(kind + '_rig'); ao = bpy.data.objects.new(kind + '_rig', arm); bpy.context.scene.collection.objects.link(ao)
    bpy.context.view_layer.objects.active = ao; bpy.ops.object.mode_set(mode='EDIT')
    root = arm.edit_bones.new('Root'); root.head = (0, 0, 0); root.tail = (0, 0, 0.1 * SCL if fam in ('calf', 'foal') else 0.04 * (SCL if fam == 'ewe' else 1))
    for nm, (h, t, p) in bones.items():
        b = arm.edit_bones.new(nm); b.head = h; b.tail = t
    for nm, (h, t, p) in bones.items():
        arm.edit_bones[nm].parent = arm.edit_bones[p] if p else root
        arm.edit_bones[nm].use_connect = False
    bpy.ops.object.mode_set(mode='OBJECT')
    segs = {nm: (Vector(h), Vector(t)) for nm, (h, t, p) in bones.items()}
    def dseg(p, a, b):
        ab = b - a; u = max(0.0, min(1.0, (p - a).dot(ab) / ab.length_squared)); return (p - (a + ab * u)).length
    for nm in segs: body.vertex_groups.new(name=nm)
    sz = wsz * SCL
    for v in body.data.vertices:
        p = v.co; sheep = fam in ('ewe', 'berry', 'flock')
        ds = sorted(((dseg(p, *segs[nm]), nm) for nm in segs))[:(4 if sheep else 3)]
        ws = [(1 / (d + (0.16 if sheep else 0.01) * sz) ** (2.2 if sheep else 5), nm) for d, nm in ds]; s_ = sum(w for w, _ in ws)   # sheep: softer blend = no wool tear at the shoulder when a leg swings
        for w, nm in ws:
            if w / s_ > 0.02: body.vertex_groups[nm].add([v.index], w / s_, 'REPLACE')
    zc, yc, ly, amp, norm, _ = brk; zc, yc, ly, amp, norm = zc * SCL, yc * SCL, ly * SCL, amp * SCL, norm * SCL
    body.shape_key_add(name='Basis'); kb = body.shape_key_add(name='breathe')
    for i, v in enumerate(body.data.vertices):
        p = v.co; m = max(0.0, 1 - ((p.y - yc) / ly) ** 2) * max(0.0, min(1.0, (p.z - zc * 0.55) / (zc * 0.4)))
        kb.data[i].co = Vector((p.x * (1 + amp * m / norm), p.y, p.z + amp * 0.25 * m * (1 if p.z > zc else 0)))
    for o in eyes:
        o.vertex_groups.new(name='Head'); o.vertex_groups['Head'].add(list(range(len(o.data.vertices))), 1.0, 'REPLACE')
    shut = {o.name: o['shut'] for o in eyes if 'shut' in o.keys()}
    for o in eyes:
        bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); o.select_set(False)
    base_count = len(body.data.vertices)
    order = [(o.name, len(o.data.vertices)) for o in eyes]
    bpy.ops.object.select_all(action='DESELECT')
    for o in eyes: o.select_set(True)
    body.select_set(True); bpy.context.view_layer.objects.active = body; bpy.ops.object.join()
    idx = base_count
    for nm, n in order:
        if nm.endswith('_lid'):
            key = 'blink' + ('L' if 'eyeL' in nm else 'R'); kb = body.shape_key_add(name=key, from_mix=False)
            for j, co in enumerate(shut[nm]): kb.data[idx + j].co = Vector(co)
        idx += n
    for vg in list(body.vertex_groups):
        if vg.name.startswith('lid_'): body.vertex_groups.remove(vg)
    mod = body.modifiers.new('Armature', 'ARMATURE'); mod.object = ao; body.parent = ao; body.name = 'm_' + kind
    for kb in body.data.shape_keys.key_blocks[1:]: kb.value = 0.0
    tris = sum(len(p.vertices) - 2 for p in body.data.polygons)
    bpy.ops.object.select_all(action='SELECT')
    OUTN = {'berry': 'sheep63', 'flock': 'sheep63_white', 'bunny': 'bunny63', 'teddy': 'teddy63'}.get(kind, kind + '63')
    glb = os.path.join(OUT, OUTN + '.glb')
    bpy.ops.export_scene.gltf(filepath=glb, export_format='GLB', export_morph=True, export_morph_normal=False, export_skins=True, export_animations=False,
                              export_yup=True, export_image_format='JPEG', export_image_quality=88, use_selection=True)
    xs = [v.co for v in body.data.vertices[:base_count]]
    info = {'name': OUTN, 'kind': fam, 'triangles': tris, 'bones': ['Root'] + list(bones), 'morphs': [k.name for k in body.data.shape_keys.key_blocks],
            'bytes': os.path.getsize(glb), 'height': max(v.z for v in xs), 'length': [min(v.y for v in xs), max(v.y for v in xs)], 'width': max(abs(v.x) for v in xs),
            'jaw': 'Jaw', 'builder': 'projects/ep63-baa-baa-black-sheep/chars/beasts63.py', 'licence': 'Own geometry made by this project; no third-party assets.'}
    json.dump(info, open(os.path.join(OUT, OUTN + '.info.json'), 'w'), indent=1)
    print('BUILT', json.dumps({k: info[k] for k in ('name', 'triangles', 'height', 'length', 'width', 'bytes')}))

for k in KINDS: build(k)
