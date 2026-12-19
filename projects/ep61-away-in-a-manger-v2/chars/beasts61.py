# v2b-beasts (ep 61 draft-11, 17 Dec 2026): the detailed cow and lamb for ep 61 ONLY (ep 58's Manger58Beast is untouched).
# blender -b --python-exit-code 1 --python beasts61.py -- <out dir> [cow|lamb]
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
KINDS = argv[1:] or ['cow', 'lamb']
TEXDIR = os.path.join(OUT, 'tex61'); os.makedirs(TEXDIR, exist_ok=True)
K = 1.7  # metaball field radius per surface radius (stiffness 2, threshold 0.6)

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def mball(name, res):
    mb = bpy.data.metaballs.new(name); mb.resolution = res; mb.render_resolution = res; mb.threshold = 0.6
    ob = bpy.data.objects.new(name, mb); bpy.context.scene.collection.objects.link(ob); return ob, mb

def ell(mb, c, s, rot=None):
    e = mb.elements.new(type='ELLIPSOID'); e.co = Vector(c); e.radius = K; e.size_x, e.size_y, e.size_z = s; e.stiffness = 2.0
    if rot: e.rotation = rot
    return e

def ball(mb, c, r):
    e = mb.elements.new(type='BALL'); e.co = Vector(c); e.radius = r * K; e.stiffness = 2.0; return e

def cap(mb, a, b, r):
    a, b = Vector(a), Vector(b); d = b - a
    e = mb.elements.new(type='CAPSULE'); e.co = (a + b) / 2; e.radius = r * K; e.size_x = d.length / 2; e.stiffness = 2.0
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

def hexc(col): return [(int(col[i:i + 2], 16) / 255) ** 2.2 for i in (1, 3, 5)]

def paint(ob, fn):
    me = ob.data; ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    for i, v in enumerate(me.vertices): ca.data[i].color = (*fn(v.co), 1.0)

def on_surface(body, inner, out_dir, r):
    from mathutils.bvhtree import BVHTree
    bvh = BVHTree.FromObject(body, bpy.context.evaluated_depsgraph_get()); od = Vector(out_dir).normalized()
    hit = bvh.ray_cast(Vector(inner), od)          # from inside the head outward: the head surface (from outside the ray met the ear first)
    return (hit[0] - od * r * 0.38) if hit[0] is not None else Vector(inner)

def eye_parts(c, r, out_dir, lid_col, name):
    """a drawn eye at c (radius r) looking along out_dir: white, iris, pupil, glint, + the upper lid cap (basis open, shape key shut)"""
    objs = []; od = Vector(out_dir).normalized(); q = Vector((0, -1, 0)).rotation_difference(od)
    def sph(nm, cc, rr, sc, mat):
        bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=20, v_segments=12, radius=rr)
        for v in bm.verts: v.co = Vector((v.co.x * sc[0], v.co.y * sc[1], v.co.z * sc[2]))
        me = bpy.data.meshes.new(nm); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(nm, me); bpy.context.scene.collection.objects.link(o)
        o.data.materials.append(mat); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = q; o.location = cc
        for p in me.polygons: p.use_smooth = True
        objs.append(o); return o
    W = flat_mat(name + 'white', '#fbf8f2', 0.35); I = flat_mat(name + 'iris', '#3b2414', 0.3); P = flat_mat(name + 'pupil', '#0c0806', 0.2); G = flat_mat(name + 'glint', '#ffffff', 0.1)
    sph(name + '_white', Vector(c), r, (1.0, 0.55, 1.12), W)
    sph(name + '_iris', Vector(c) + od * r * 0.42, r * 0.68, (1, 0.25, 1.08), I)
    sph(name + '_pupil', Vector(c) + od * r * 0.52, r * 0.4, (1, 0.2, 1.1), P)
    up = q @ Vector((0, 0, 1)); side = q @ Vector((1, 0, 0))
    sph(name + '_glint', Vector(c) + od * r * 0.6 + up * r * 0.32 - side * r * 0.22, r * 0.16, (1, 0.3, 1), G)
    # lid: a cap of a sphere 1.1 r over the eye, polar angle from the top 0..th; basis th 0.95 rad (open), key th 2.75 (shut)
    L = flat_mat(name + 'lid', lid_col, 0.6) if isinstance(lid_col, str) else lid_col
    def lidverts(th):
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

def build(kind):
    reset(); A = {}
    if kind == 'cow':
        ob, mb = mball('cow', 0.022)
        # trunk: chest, barrel, belly, withers, rump, hook bones, pin bones, tail head
        ell(mb, (0, 0.05, 0.92), (0.33, 0.72, 0.33)); ell(mb, (0, -0.45, 0.93), (0.30, 0.30, 0.34)); ell(mb, (0, -0.02, 0.78), (0.32, 0.5, 0.28))
        ell(mb, (0, -0.42, 1.10), (0.17, 0.26, 0.12)); ell(mb, (0, 0.58, 1.02), (0.29, 0.24, 0.24))
        for s in (1, -1): ball(mb, (s * 0.25, 0.48, 1.12), 0.085); ball(mb, (s * 0.12, 0.78, 1.10), 0.06)
        ball(mb, (0, 0.8, 1.14), 0.07)
        # dewlap / brisket
        ell(mb, (0, -0.70, 0.80), (0.11, 0.12, 0.2)); ell(mb, (0, -0.78, 0.98), (0.07, 0.12, 0.14))
        # udder + teats
        ell(mb, (0, 0.46, 0.60), (0.13, 0.13, 0.09))
        for sx in (1, -1):
            for sy in (1, -1): cap(mb, (sx * 0.055, 0.46 + sy * 0.055, 0.56), (sx * 0.06, 0.46 + sy * 0.06, 0.49), 0.017)
        # neck, head (cranium, face, soft muzzle), poll, ears, horn nubs
        cap(mb, (0, -0.62, 1.02), (0, -0.95, 1.13), 0.19)
        ell(mb, (0, -1.04, 1.20), (0.15, 0.15, 0.15)); cap(mb, (0, -1.08, 1.16), (0, -1.30, 0.98), 0.11); ell(mb, (0, -1.35, 0.95), (0.14, 0.10, 0.10))
        for s in (1, -1):
            cap(mb, (s * 0.12, -1.02, 1.25), (s * 0.24, -1.02, 1.23), 0.035); ell(mb, (s * 0.29, -1.02, 1.22), (0.12, 0.04, 0.065))
            cap(mb, (s * 0.08, -0.99, 1.32), (s * 0.16, -0.97, 1.41), 0.028)
        # legs: front shoulder-elbow-knee-fetlock-ground, hind hip-stifle-hock-fetlock-ground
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
        chain(mb, T, [0.032, 0.025, 0.02, 0.018]); ell(mb, (0, 0.9, 0.3), (0.05, 0.05, 0.1))
        body = to_mesh(ob, 26000)
        # coat: brown patches (3-D noise) on cream, lighter belly, pink udder / muzzle, dark hooves, cream horns, white face blaze
        def col(p):
            x, y, z = p
            if z < 0.075: return hexc('#3a2c26')
            if abs(x) > 0.04 and z > 1.3 and y < -0.9 and y > -1.05: return hexc('#efe4c8')   # horn nubs
            if y < -1.27 and z < 1.06: return hexc('#e8b9a8') if z < 1.0 else hexc('#f0d3c2')  # soft pink muzzle
            if abs(y - 0.46) < 0.17 and z < 0.66 and abs(x) < 0.17: return hexc('#efb8ad')      # udder
            if y > 0.86 and z < 0.4: return hexc('#5a3a26')                                        # tuft
            if y < -0.9 and abs(x) < 0.06 and z > 1.0: return hexc('#fbf6ec')                     # blaze
            n = noise.noise(Vector((x * 3.4 + 5.1, y * 2.6, z * 3.4))) + 0.35 * noise.noise(Vector((x * 9 + 1, y * 9, z * 9)))
            if z < 0.72 and abs(x) < 0.3 and y > -0.6 and y < 0.7: return hexc('#fbf3e4')         # lighter belly
            if z < 0.45: return hexc('#f3e8d4')                                                    # legs pale
            return hexc('#8a5233') if n > 0.02 else hexc('#f4ead6')
        paint(body, col); nimg = normal_tex('cow_hair', 'hair', seed=5); mat = coat_mat('cow_coat', nimg, 0.35, 0.82)
        eyes = []
        for s, nm in ((1, 'L'), (-1, 'R')): od = (s * 0.58, -0.78, 0.22); eyes += eye_parts(on_surface(body, (s * 0.05, -1.1, 1.2), od, 0.068), 0.068, od, '#f4ead6', 'eye' + nm)
        bones = {'Hips': ((0, 0.6, 1.02), (0, 0.15, 1.0), None), 'Spine': ((0, 0.15, 1.0), (0, -0.28, 1.0), 'Hips'), 'Chest': ((0, -0.28, 1.0), (0, -0.62, 1.02), 'Spine'),
                 'Neck': ((0, -0.62, 1.02), (0, -0.95, 1.13), 'Chest'), 'Head': ((0, -0.95, 1.13), (0, -1.28, 1.12), 'Neck'), 'Jaw': ((0, -1.08, 1.03), (0, -1.38, 0.9), 'Head'),
                 'EarL': ((0.12, -1.02, 1.25), (0.38, -1.02, 1.21), 'Head'), 'EarR': ((-0.12, -1.02, 1.25), (-0.38, -1.02, 1.21), 'Head')}
        ear_mark = 0.15
    else:
        ob, mb = mball('lamb', 0.0075)
        ell(mb, (0, 0.03, 0.27), (0.115, 0.19, 0.105))
        # wool tufts: overlapping balls over the body ellipsoid (not underneath where the legs join), on the neck, crown and tail
        rng = np.random.default_rng(7); wool = []
        for _ in range(170):
            u = rng.normal(size=3); u /= np.linalg.norm(u)
            if u[2] < -0.55: continue
            c = (u[0] * 0.125, 0.03 + u[1] * 0.2, 0.27 + u[2] * 0.115); rr = rng.uniform(0.028, 0.04); ball(mb, c, rr); wool.append(c)
        cap(mb, (0, -0.13, 0.30), (0, -0.19, 0.36), 0.06)
        for _ in range(16):
            a = rng.uniform(0, 2 * math.pi); ball(mb, (0.05 * math.cos(a), -0.16 + 0.03 * math.sin(a), 0.34 + rng.uniform(-0.02, 0.03)), 0.03)
        ell(mb, (0, -0.235, 0.385), (0.052, 0.065, 0.055)); ell(mb, (0, -0.29, 0.36), (0.034, 0.045, 0.034))
        for k in range(6): ball(mb, (rng.uniform(-0.03, 0.03), -0.21 + rng.uniform(-0.02, 0.02), 0.43 + rng.uniform(-0.01, 0.01)), 0.022)  # top knot
        for s in (1, -1): cap(mb, (s * 0.04, -0.22, 0.4), (s * 0.075, -0.22, 0.395), 0.012); ell(mb, (s * 0.1, -0.22, 0.39), (0.04, 0.012, 0.019))
        F = [(0.065, -0.12, 0.22), (0.065, -0.115, 0.15), (0.065, -0.12, 0.09), (0.065, -0.115, 0.03), (0.065, -0.122, 0.0)]
        R = [(0.065, 0.14, 0.24), (0.07, 0.10, 0.16), (0.065, 0.17, 0.10), (0.065, 0.155, 0.03), (0.065, 0.148, 0.0)]
        for s in (1, -1):
            f = [(s * x, y, z) for x, y, z in F]; r = [(s * x, y, z) for x, y, z in R]
            chain(mb, f, [0.03, 0.017, 0.015, 0.014]); chain(mb, r, [0.035, 0.018, 0.015, 0.014])
            for leg in (f, r):
                g = leg[-1]
                for c in (1, -1): ell(mb, (g[0] + c * 0.008, g[1] - 0.005, 0.012), (0.01, 0.017, 0.014))
            A['F' + ('L' if s > 0 else 'R')] = f; A['R' + ('L' if s > 0 else 'R')] = r
        T = [(0, 0.21, 0.3), (0, 0.245, 0.25), (0, 0.255, 0.2)]
        chain(mb, T, [0.03, 0.025]); ball(mb, T[-1], 0.03)
        body = to_mesh(ob, 30000)
        def col(p):
            x, y, z = p
            if z < 0.03: return hexc('#2c221f')                                       # hooves
            if y < -0.285 and z < 0.38: return hexc('#4a3630')                        # dark muzzle
            if y < -0.205 and z < 0.42 and abs(x) < 0.06: return hexc('#e2cdb4')     # bare face
            if abs(x) > 0.07 and y < -0.19 and y > -0.25 and z > 0.37: return hexc('#e7c9b8')  # ears
            if z < 0.2 and (abs(y + 0.12) < 0.05 or abs(y - 0.14) < 0.06) and z < 0.17: return hexc('#e2cdb4')  # slim bare legs
            return hexc('#f3ebda')                                                    # cream wool (white-light safe)
        paint(body, col); nimg = normal_tex('lamb_wool', 'wool', seed=9); mat = coat_mat('lamb_wool', nimg, 0.8, 0.92)
        eyes = []
        for s, nm in ((1, 'L'), (-1, 'R')): od = (s * 0.5, -0.82, 0.2); eyes += eye_parts(on_surface(body, (s * 0.012, -0.25, 0.39), od, 0.027), 0.027, od, '#e2cdb4', 'eye' + nm)
        bones = {'Hips': ((0, 0.17, 0.27), (0, 0.04, 0.27), None), 'Spine': ((0, 0.04, 0.27), (0, -0.07, 0.28), 'Hips'), 'Chest': ((0, -0.07, 0.28), (0, -0.14, 0.3), 'Spine'),
                 'Neck': ((0, -0.14, 0.3), (0, -0.2, 0.37), 'Chest'), 'Head': ((0, -0.2, 0.37), (0, -0.3, 0.38), 'Neck'), 'Jaw': ((0, -0.24, 0.355), (0, -0.315, 0.345), 'Head'),
                 'EarL': ((0.04, -0.22, 0.4), (0.14, -0.22, 0.385), 'Head'), 'EarR': ((-0.04, -0.22, 0.4), (-0.14, -0.22, 0.385), 'Head')}
    body.data.materials.append(mat)
    # UVs for the normal map (box-like smart projection)
    bpy.context.view_layer.objects.active = body; body.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=0.002, scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
    # tail and legs
    for i in range(len(T) - 1): bones[f'Tail{i + 1}'] = (T[i], T[i + 1], 'Hips' if i == 0 else f'Tail{i}')
    names = {'F': ['FrontUp', 'FrontLo', 'FrontCan', 'FrontHoof'], 'R': ['RearThigh', 'RearShin', 'RearCan', 'RearHoof']}
    for key, pts in A.items():
        fr, side = key[0], key[1]
        for i in range(4): bones[names[fr][i] + side] = (pts[i], pts[i + 1], ('Chest' if fr == 'F' else 'Hips') if i == 0 else names[fr][i - 1] + side)
    # armature
    arm = bpy.data.armatures.new(kind + '_rig'); ao = bpy.data.objects.new(kind + '_rig', arm); bpy.context.scene.collection.objects.link(ao)
    bpy.context.view_layer.objects.active = ao; bpy.ops.object.mode_set(mode='EDIT')
    root = arm.edit_bones.new('Root'); root.head = (0, 0, 0); root.tail = (0, 0, 0.1 if kind == 'cow' else 0.04)
    for nm, (h, t, p) in bones.items():
        b = arm.edit_bones.new(nm); b.head = h; b.tail = t
    for nm, (h, t, p) in bones.items():
        arm.edit_bones[nm].parent = arm.edit_bones[p] if p else root
        arm.edit_bones[nm].use_connect = False
    bpy.ops.object.mode_set(mode='OBJECT')
    # weights: by distance to the bone segments (top 3, inverse 5th power); ears / jaw / legs strict
    segs = {nm: (Vector(h), Vector(t)) for nm, (h, t, p) in bones.items()}
    def dseg(p, a, b):
        ab = b - a; u = max(0.0, min(1.0, (p - a).dot(ab) / ab.length_squared)); return (p - (a + ab * u)).length
    for nm in segs: body.vertex_groups.new(name=nm)
    sz = 1.0 if kind == 'cow' else 0.3
    for v in body.data.vertices:
        p = v.co; ds = sorted(((dseg(p, *segs[nm]), nm) for nm in segs))[:3]
        ws = [(1 / (d + 0.01 * sz) ** 5, nm) for d, nm in ds]; s = sum(w for w, _ in ws)
        for w, nm in ws:
            if w / s > 0.02: body.vertex_groups[nm].add([v.index], w / s, 'REPLACE')
    # breathing shape key: the flank / ribcage widens (x), the back rises a little, chest and barrel only
    body.shape_key_add(name='Basis'); kb = body.shape_key_add(name='breathe')
    zc = 0.92 if kind == 'cow' else 0.27; yc = -0.15 if kind == 'cow' else -0.02; ly = 0.55 if kind == 'cow' else 0.15; amp = 0.035 if kind == 'cow' else 0.012
    for i, v in enumerate(body.data.vertices):
        p = v.co; m = max(0.0, 1 - ((p.y - yc) / ly) ** 2) * max(0.0, min(1.0, (p.z - zc * 0.55) / (zc * 0.4)))
        kb.data[i].co = Vector((p.x * (1 + amp * m / (0.33 if kind == 'cow' else 0.12)), p.y, p.z + amp * 0.25 * m * (1 if p.z > zc else 0)))
    # eyes + lids: join into the body, weighted to Head; lid shape keys
    for o in eyes:
        o.vertex_groups.new(name='Head'); o.vertex_groups['Head'].add(list(range(len(o.data.vertices))), 1.0, 'REPLACE')
    shut = {o.name: o['shut'] for o in eyes if 'shut' in o.keys()}
    for o in eyes:
        bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); o.select_set(False)
    # lids get their shape keys after the join (vertex group lid_eyeL / lid_eyeR mark them; order of vertices is kept)
    base_count = len(body.data.vertices)
    order = []
    for o in eyes: order.append((o.name, len(o.data.vertices)))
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
    for kb in body.data.shape_keys.key_blocks[1:]: kb.value = 0.0   # rest weights 0 (the exporter writes the current values as the default weights)
    tris = sum(len(p.vertices) - 2 for p in body.data.polygons)
    bpy.ops.object.select_all(action='SELECT')
    glb = os.path.join(OUT, kind + '61.glb')
    bpy.ops.export_scene.gltf(filepath=glb, export_format='GLB', export_morph=True, export_morph_normal=False, export_skins=True, export_animations=False,
                              export_yup=True, export_image_format='JPEG', export_image_quality=88, use_selection=True)
    xs = [v.co for v in body.data.vertices[:base_count]]
    info = {'name': kind + '61', 'kind': kind, 'triangles': tris, 'bones': ['Root'] + list(bones), 'morphs': [k.name for k in body.data.shape_keys.key_blocks],
            'bytes': os.path.getsize(glb), 'height': max(v.z for v in xs), 'length': [min(v.y for v in xs), max(v.y for v in xs)], 'width': max(abs(v.x) for v in xs)}
    json.dump(info, open(os.path.join(OUT, kind + '61.info.json'), 'w'), indent=1)
    print('BUILT', json.dumps(info))

for k in KINDS: build(k)
