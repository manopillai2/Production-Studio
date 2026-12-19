# ep 62 duck (copy of the ep 61 beasts61.py helpers; biped-bird rig). Original header: ep 62 animals (copy of the ep 61 beasts61.py technique, own geometry, 0 credits): calf (Buttercup), ewe (Snowy), cloud (lamb, darker face and legs),
# piglet (Rosie / Dot coats), foal (Ginger / Pebble coats). Same bone names as cow61 / lamb61 (Root, Hips, Spine, Chest, Neck, Head, Jaw, EarL/R, Tail1.., FrontUp/Lo/Can/Hoof L/R, RearThigh/Shin/Can/Hoof L/R)
# plus MacDonald-farm extras: foal Mane1-4 (lagging spring bones), piglet 4-bone coiled tail.
# blender -b --python-exit-code 1 --python duck62.py -- <out dir> [mama|duckling]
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
KINDS = argv[1:] or ['mama', 'duckling']
import tempfile
TEXDIR = os.path.join(tempfile.gettempdir(), 'bm_tex62'); os.makedirs(TEXDIR, exist_ok=True)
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
    if kind == 'scallop':   # overlapping feather scallops in staggered rows (Pekin body feathers)
        cell = n / 26.0
        row = np.floor(yy / cell); xo = (row % 2) * cell / 2
        dx = ((xx + xo) % cell) - cell / 2; dy = (yy % cell)
        h = np.clip(1 - (dx ** 2 + ((dy - cell * 0.30) * 0.85) ** 2) / (cell * 0.58) ** 2, 0, 1) ** 0.6
        h = h.astype(np.float32); from_k = 2.6
    elif kind == 'hair':   # short hair: many short streaks along v (the hair lies back along the body)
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



def dist(p, q): return (Vector(p) - Vector(q)).length

def ell_mesh(name, c, radii, direction, mat, groups, smooth=True):
    """an ellipsoid with its long axis along `direction`: radii = (r_side, r_up, half_length). groups: {bone: weight}"""
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=20, v_segments=12, radius=1.0)
    d = Vector(direction).normalized(); q = Vector((0, 0, 1)).rotation_difference(d)
    for v in bm.verts:
        p = Vector((v.co.x * radii[0], v.co.y * radii[1], v.co.z * radii[2])); v.co = Vector(c) + q @ p
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    me.materials.append(mat)
    for p in me.polygons: p.use_smooth = smooth
    for g, w in groups.items(): o.vertex_groups.new(name=g).add(list(range(len(me.vertices))), w, 'REPLACE')
    return o

def build(kind):
    global SCL
    reset(); mama = kind == 'mama'
    SCL = 1.0
    # proportions: ducklings have a bigger head, a rounder body, a short neck, a small bill, little tail
    hk, bk, nk, bl = (1.0, 1.0, 1.0, 1.0) if mama else (1.35, 0.92, 0.55, 0.72)
    ob, mb = mball(kind, 0.0045)
    by = 0.0 if mama else -0.01
    ell(mb, (0, 0.03, 0.20), (0.13 * bk, 0.20 * bk, 0.12 * bk)); ell(mb, (0, -0.09, 0.22), (0.115 * bk, 0.12 * bk, 0.12 * bk))
    ell(mb, (0, 0.17, 0.215), (0.09 * bk, 0.11 * bk, 0.09 * bk))
    if mama:
        ell(mb, (0, 0.20, 0.25), (0.05, 0.05, 0.035))             # tail root; the five tail feathers are cards (below)
        ell(mb, (0, -0.10, 0.135), (0.045, 0.11, 0.06))           # keel: the deep breast bone

    else: ball(mb, (0, 0.17, 0.25), 0.04)                         # small fluff tail
    nz = 0.38 if mama else 0.30                                   # neck top
    cap(mb, (0, -0.14, 0.26), (0, -0.185, nz), 0.062 * hk * (1.0 if mama else 0.9))
    hc = (0, -0.205, nz + 0.05 * hk)
    ell(mb, hc, (0.066 * hk, 0.07 * hk, 0.066 * hk)); ell(mb, (hc[0], hc[1] - 0.03 * hk, hc[2] - 0.012 * hk), (0.052 * hk, 0.05 * hk, 0.05 * hk))
    # cheeks round and soft on the duckling
    if not mama:
        for sx in (1, -1): ball(mb, (sx * 0.05, hc[1] - 0.02, hc[2] - 0.025), 0.032)
    body = to_mesh(mb and ob, 16000)
    white, yellow, belly, orange = ('#fbfaf6', '#f6d646', '#fbe88a', '#f0892a')
    def col(p):
        x, y, z = p
        if mama:
            if z > 0.08 and y > 0.20 and z > 0.27: return hexc('#e9e8e2')               # tail tip slightly grey
            if z < 0.12: return hexc('#efede6')
            return hexc(white)
        if z < 0.11: return hexc(belly)
        if y < -0.12 and z < 0.28 and abs(x) < 0.07: return hexc(belly)
        if z > hc[2] - 0.0 and y < hc[1] + 0.05: return hexc('#f8da4e')
        return hexc(yellow)
    paint(body, col); nimg = normal_tex(kind + '_down_v2', 'wool' if not mama else 'scallop', seed=51); mat = coat_mat(kind + '_down_v2', nimg, 0.5 if not mama else 0.75, 0.88)
    body.data.materials.append(mat)
    bpy.context.view_layer.objects.active = body; body.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=0.002, scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
    O = flat_mat('orange', orange, 0.5); Wm = flat_mat('wingwhite', white if mama else yellow, 0.7)
    parts = []
    # bills: upper and lower, separate meshes (a visible slit, and the lower one is the jaw)
    by0 = hc[1] - 0.06 * hk; bz = hc[2] - 0.012 * hk
    N_ = flat_mat('nail', '#f3dfae', 0.5); NS = flat_mat('nostril', '#8a4a18', 0.6)
    bw = 0.040 * bl * (1.1 if mama else 1)
    parts.append(ell_mesh('bill_upper', (0, by0 - 0.030 * bl, bz + 0.009 * bl), (bw * 0.92, 0.009 * bl + 0.003, 0.050 * bl), (0, -1, 0.04), O, {'BillUpper': 1.0}))
    parts.append(ell_mesh('bill_upper_tip', (0, by0 - 0.066 * bl, bz + 0.007 * bl), (bw * 1.22, 0.007 * bl + 0.0025, 0.026 * bl), (0, -1, 0.0), O, {'BillUpper': 1.0}))      # spatula: wider, flat tip
    parts.append(ell_mesh('bill_nail', (0, by0 - 0.091 * bl, bz + 0.0075 * bl), (bw * 0.55, 0.0045 * bl + 0.0015, 0.010 * bl), (0, -1, 0.0), N_, {'BillUpper': 1.0}))
    for sx_ in (1, -1):
        parts.append(ell_mesh('nostril%d' % sx_, (sx_ * 0.011 * bl, by0 - 0.016 * bl, bz + 0.0145 * bl), (0.0035 * bl + 0.001, 0.002, 0.0055 * bl + 0.001), (0, -1, 0), NS, {'BillUpper': 1.0}))
    parts.append(ell_mesh('bill_lower', (0, by0 - 0.026 * bl, bz - 0.012 * bl), (bw * 0.85, 0.006 * bl + 0.002, 0.044 * bl), (0, -1, -0.02), O, {'BillLower': 1.0}))
    parts.append(ell_mesh('bill_lower_tip', (0, by0 - 0.058 * bl, bz - 0.0125 * bl), (bw * 1.10, 0.005 * bl + 0.002, 0.020 * bl), (0, -1, 0.0), O, {'BillLower': 1.0}))
    # legs: shin (orange) and a flat webbed foot (three toe lobes)
    ly = 0.0 if mama else 0.0
    for sx, sd in ((1, 'L'), (-1, 'R')):
        parts.append(ell_mesh('shin' + sd, (sx * 0.06, 0.0, 0.055), (0.012, 0.012, 0.055), (0, 0, 1), O, {'LegLo' + sd: 1.0}))
        for k, ang in enumerate((-0.45, 0.0, 0.45)):
            ca, sa = math.cos(ang), math.sin(ang)
            parts.append(ell_mesh(f'toe{sd}{k}', (sx * 0.06 + sa * 0.03, -0.03 * ca, 0.007), (0.014, 0.0045, 0.042), (sa, -ca, 0.0), O, {'Foot' + sd: 1.0}))
        parts.append(ell_mesh('web' + sd, (sx * 0.06, -0.035, 0.006), (0.04, 0.004, 0.032), (0, -1, 0), O, {'Foot' + sd: 1.0}))
    # wings, folded on the sides: upper (shoulder to elbow) and lower (to the tip)
    wl = 1.0 if mama else 0.8
    for sx, sd in ((1, 'L'), (-1, 'R')):
        a, e, t = (sx * 0.118 * bk, -0.03, 0.245), (sx * 0.138 * bk, 0.07 * bk, 0.225), (sx * 0.125 * bk, 0.22 * bk * wl + 0.0, 0.205)
        for nm, p0, p1, w, g in (('wingup', a, e, 0.040, 'WingUp'), ('winglo', e, t, 0.036, 'WingLo')):
            c = tuple((Vector(p0) + Vector(p1)) / 2); d = Vector(p1) - Vector(p0)
            parts.append(ell_mesh(nm + sd, c, (0.022, w * bk, d.length / 2 + 0.02), d, Wm, {g + sd: 1.0}))
    # layered wing cards (7 primaries per wing on the mama, 4 on a duckling) and the five upturned tail feathers
    nprim = 7 if mama else 4
    for sx, sd in ((1, 'L'), (-1, 'R')):
        e_ = Vector((sx * 0.138 * bk, 0.07 * bk, 0.225)); t_ = Vector((sx * 0.125 * bk, 0.22 * bk * wl, 0.205))
        for i in range(nprim):
            k_ = i / max(1, nprim - 1); an = (k_ - 0.5) * 0.30
            d = Vector((sx * math.sin(an) * 0.35, math.cos(an), -0.10 - 0.10 * k_)).normalized()
            c = e_ + (t_ - e_) * (0.45 + 0.20 * k_) + Vector((sx * (0.006 + 0.003 * k_), 0.0, -0.012 * (1 - k_) + 0.0))
            parts.append(ell_mesh('prim%s%d' % (sd, i), tuple(c), (0.013 * bk, 0.0032, (0.050 + 0.014 * (i % 3)) * wl), d, Wm, {'WingLo' + sd: 1.0}))
    if mama:
        for i in range(5):
            an = (i - 2) * 0.28
            d = Vector((math.sin(an) * 0.6, 0.55, 0.75)).normalized()
            c = Vector((0, 0.215, 0.265)) + d * 0.04
            parts.append(ell_mesh('tailf%d' % i, tuple(c), (0.014, 0.004, 0.050 - 0.006 * abs(i - 2)), d, Wm, {'Tail': 1.0}))
    # eyes
    eyes = []
    for s, nm in ((1, 'L'), (-1, 'R')):
        od = (s * 0.8, -0.45, 0.25); er = 0.018 * hk
        eyes += eye_parts(on_surface(body, (s * 0.02, hc[1] - 0.01, hc[2] + 0.01), od, er), er, od, white if mama else yellow, 'eye' + nm)
    bones = {'Hips': ((0, 0.17, 0.21), (0, 0.03, 0.21), None), 'Spine': ((0, 0.03, 0.21), (0, -0.10, 0.23), 'Hips'), 'Neck': ((0, -0.12, 0.25), (0, -0.185, nz), 'Spine'),
             'Head': ((0, -0.185, nz), (0, hc[1] - 0.02, hc[2] + 0.04 * hk), 'Neck'), 'BillUpper': ((0, by0 - 0.005, bz + 0.009 * bl), (0, by0 - 0.09 * bl, bz + 0.012 * bl), 'Head'),
             'BillLower': ((0, by0 - 0.005, bz - 0.010 * bl), (0, by0 - 0.08 * bl, bz - 0.012 * bl), 'Head'), 'Tail': ((0, 0.17, 0.25), (0, 0.24, 0.30 if mama else 0.27), 'Hips')}
    for sx, sd in ((1, 'L'), (-1, 'R')):
        a, e, t = (sx * 0.118 * bk, -0.03, 0.245), (sx * 0.138 * bk, 0.07 * bk, 0.225), (sx * 0.125 * bk, 0.22 * bk * wl, 0.205)
        bones['WingUp' + sd] = (a, e, 'Spine'); bones['WingLo' + sd] = (e, t, 'WingUp' + sd)
        bones['LegUp' + sd] = ((sx * 0.06, 0.03, 0.16), (sx * 0.06, 0.0, 0.07), 'Hips'); bones['LegLo' + sd] = ((sx * 0.06, 0.0, 0.07), (sx * 0.06, -0.005, 0.012), 'LegUp' + sd); bones['Foot' + sd] = ((sx * 0.06, -0.005, 0.012), (sx * 0.06, -0.06, 0.006), 'LegLo' + sd)
    arm = bpy.data.armatures.new(kind + '_rig'); ao = bpy.data.objects.new(kind + '_rig', arm); bpy.context.scene.collection.objects.link(ao)
    bpy.context.view_layer.objects.active = ao; bpy.ops.object.mode_set(mode='EDIT')
    root = arm.edit_bones.new('Root'); root.head = (0, 0, 0); root.tail = (0, 0, 0.04)
    for nm, (h, t, p) in bones.items():
        b = arm.edit_bones.new(nm); b.head = h; b.tail = t
    for nm, (h, t, p) in bones.items():
        arm.edit_bones[nm].parent = arm.edit_bones[p] if p else root; arm.edit_bones[nm].use_connect = False
    bpy.ops.object.mode_set(mode='OBJECT')
    segs = {nm: (Vector(h), Vector(t)) for nm, (h, t, p) in bones.items() if nm in ('Hips', 'Spine', 'Neck', 'Head', 'Tail')}
    def dseg(p, a, b):
        ab = b - a; u = max(0.0, min(1.0, (p - a).dot(ab) / ab.length_squared)); return (p - (a + ab * u)).length
    for nm in bones: body.vertex_groups.new(name=nm)
    for v in body.data.vertices:
        p = v.co; ds = sorted(((dseg(p, *segs[nm]), nm) for nm in segs))[:3]
        ws = [(1 / (d + 0.004) ** 5, nm) for d, nm in ds]; s_ = sum(w for w, _ in ws)
        for w, nm in ws:
            if w / s_ > 0.02: body.vertex_groups[nm].add([v.index], w / s_, 'REPLACE')
    body.shape_key_add(name='Basis'); kb = body.shape_key_add(name='breathe')
    for i, v in enumerate(body.data.vertices):
        p = v.co; m = max(0.0, 1 - ((p.y + 0.05) / 0.2) ** 2) * max(0.0, min(1.0, (p.z - 0.12) / 0.1))
        kb.data[i].co = Vector((p.x * (1 + 0.03 * m / 0.12), p.y, p.z + 0.006 * m))
    for o in eyes:
        o.vertex_groups.new(name='Head'); o.vertex_groups['Head'].add(list(range(len(o.data.vertices))), 1.0, 'REPLACE')
    shut = {o.name: o['shut'] for o in eyes if 'shut' in o.keys()}
    for o in eyes + parts:
        bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); o.select_set(False)
    base_count = len(body.data.vertices)
    order = [(o.name, len(o.data.vertices)) for o in eyes]
    bpy.ops.object.select_all(action='DESELECT')
    for o in eyes + parts: o.select_set(True)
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
    # scale: mama 0.45 m, duckling 0.18 m (crown of the head, unscaled height measured first)
    bpy.context.view_layer.update()
    h0 = max(v.co.z for v in body.data.vertices[:base_count])
    target = 0.45 if mama else 0.18; k = target / h0
    bpy.ops.object.select_all(action='DESELECT'); body.select_set(True); bpy.context.view_layer.objects.active = body
    body.scale = (k, k, k); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)   # vertices and shape keys scaled in place
    bpy.context.view_layer.objects.active = ao; bpy.ops.object.mode_set(mode='EDIT')
    for eb in ao.data.edit_bones: eb.head = eb.head * k; eb.tail = eb.tail * k
    bpy.ops.object.mode_set(mode='OBJECT')
    bpy.ops.object.select_all(action='SELECT')
    glb = os.path.join(OUT, 'duck62_' + kind + '_v2.glb')
    bpy.ops.export_scene.gltf(filepath=glb, export_format='GLB', export_morph=True, export_morph_normal=False, export_skins=True, export_animations=False,
                              export_yup=True, export_image_format='JPEG', export_image_quality=88, use_selection=True)
    info = {'name': 'duck62_' + kind + '_v2', 'kind': 'duck', 'v2': 'scalloped feathers, spatula bill+nail+nostrils, Foot bones (FootL/FootR, webbed toes), 7 primary cards per wing (4 duckling), 5 tail feather cards, keel', 'triangles': tris, 'bones': ['Root'] + list(bones), 'morphs': [kk.name for kk in body.data.shape_keys.key_blocks],
            'bytes': os.path.getsize(glb), 'height_unscaled': h0, 'scale_applied': k, 'height': target, 'jaw': 'BillLower', 'upper_bill': 'BillUpper',
            'builder': 'projects/ep62-old-macdonald-farm/chars/duck62_v2.py', 'licence': 'Own geometry made by this project; no third-party assets.'}
    json.dump(info, open(os.path.join(OUT, 'duck62_' + kind + '_v2.info.json'), 'w'), indent=1)
    print('BUILT', json.dumps({kk: info[kk] for kk in ('name', 'triangles', 'height_unscaled', 'scale_applied', 'bytes')}))

for k in KINDS: build(k)
