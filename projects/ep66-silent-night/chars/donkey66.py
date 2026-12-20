# donkey66.py: Hazel, the ep 66 donkey (a copy of the foal technique of projects/ep62-old-macdonald-farm/chars/beasts62_v2.py, own geometry).
# Same bone names as the foal (Root, Hips, Spine, Chest, Neck, Head, Jaw, EarL/R, Mane1-4, Tail1-4, FrontUp/Lo/Can/Hoof, RearThigh/Shin/Can/Hoof), morphs blinkL/R, breathe.
# blender -b --python-exit-code 1 --python donkey66.py -- <out dir>       (writes hazel.glb + hazel.info.json; forward = +Z in glTF)
import bpy, bmesh, sys, os, math, json
import numpy as np
from mathutils import Vector, Quaternion, noise

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = argv[0] if argv else '.'
import tempfile
TEXDIR = os.path.join(tempfile.gettempdir(), 'bm_tex66'); os.makedirs(TEXDIR, exist_ok=True)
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

def build(kind):
    global SCL
    reset(); A = {}; fam = 'donkey'; extra = {}; SCL = 1.075
    def S(p): return tuple(x * SCL for x in p)          # kind coordinates -> metres
    ob, mb = mball(kind, 0.010)
    ell(mb, (0, 0.0, 0.69), (0.20, 0.34, 0.205)); ell(mb, (0, -0.20, 0.72), (0.18, 0.20, 0.21)); ell(mb, (0, 0.30, 0.73), (0.175, 0.20, 0.19)); ell(mb, (0, -0.22, 0.87), (0.075, 0.14, 0.06))
    chain(mb, [(0, -0.28, 0.78), (0, -0.40, 0.90), (0, -0.48, 1.0)], [0.12, 0.09]); ell(mb, (0, -0.38, 0.88), (0.09, 0.15, 0.135))
    HF = 1.30; hjf = Vector((0, -0.48, 1.0))
    def hpf(p): return tuple(hjf + (Vector(p) - hjf) * HF)
    def hsf(sz): return tuple(x * HF for x in sz)
    ell(mb, hpf((0, -0.52, 1.01)), hsf((0.080, 0.095, 0.088))); ell(mb, hpf((0, -0.58, 0.96)), hsf((0.074, 0.09, 0.072))); cap(mb, hpf((0, -0.57, 0.975)), hpf((0, -0.72, 0.905)), 0.058 * HF); ell(mb, hpf((0, -0.755, 0.89)), hsf((0.056, 0.058, 0.048)))
    EAR = [(0.048, -0.495, 1.085), (0.072, -0.480, 1.150), (0.098, -0.465, 1.225), (0.120, -0.452, 1.295), (0.132, -0.446, 1.338)]
    ER = [0.030, 0.043, 0.041, 0.027, 0.014]
    for s in (1, -1):    # long donkey ears, a soft leaf shape
        pts = [(s * x, y, z) for x, y, z in EAR]
        for i in range(len(pts) - 1): cap(mb, pts[i], pts[i + 1], (ER[i] + ER[i + 1]) * 0.36)
        for p, r in zip(pts, ER): ball(mb, p, r * 0.80)
    F = [(0.10, -0.22, 0.74), (0.10, -0.23, 0.50), (0.10, -0.25, 0.30), (0.10, -0.24, 0.09), (0.10, -0.25, 0.0)]
    R = [(0.11, 0.30, 0.76), (0.12, 0.26, 0.52), (0.115, 0.38, 0.37), (0.115, 0.36, 0.09), (0.115, 0.35, 0.0)]
    for s in (1, -1):
        f = [(s * x, y, z) for x, y, z in F]; r = [(s * x, y, z) for x, y, z in R]
        chain(mb, f, [0.072, 0.048, 0.036, 0.034]); ell(mb, (s * 0.115, -0.2, 0.70), (0.062, 0.12, 0.12)); chain(mb, r, [0.088, 0.052, 0.038, 0.034]); ell(mb, (s * 0.13, 0.30, 0.64), (0.072, 0.13, 0.17))
        for leg in (f, r):
            g = leg[-1]; ell(mb, (g[0], g[1] - 0.008, 0.034), (0.042, 0.055, 0.040))
        A['F' + ('L' if s > 0 else 'R')] = f; A['R' + ('L' if s > 0 else 'R')] = r
    T = [(0, 0.43, 0.82), (0, 0.51, 0.74), (0, 0.545, 0.60), (0, 0.55, 0.44), (0, 0.545, 0.33)]
    chain(mb, T, [0.028, 0.022, 0.019, 0.018]); ell(mb, (0, 0.545, 0.27), (0.048, 0.048, 0.085)); ball(mb, (0, 0.545, 0.34), 0.03)
    M = [(0, -0.47, 1.05), (0, -0.41, 0.995), (0, -0.35, 0.935), (0, -0.29, 0.875), (0, -0.23, 0.845)]
    for k in range(len(M)):      # short upright mane: a narrow crest
        for j in range(3):
            t = j / 3; a = M[k]; b = M[min(k + 1, len(M) - 1)]
            ell(mb, (0, a[1] * (1 - t) + b[1] * t, a[2] * (1 - t) + b[2] * t + 0.062 - 0.004 * k), (0.020, 0.030, 0.042 - 0.003 * k))
    ball(mb, (0, -0.55, 1.125), 0.030); ball(mb, (0, -0.575, 1.11), 0.022)     # a little forelock
    body = to_mesh(ob, 34000)
    coat, cream, dark, hoof, inner, nose = '#8E8580', '#E9E3DA', '#5E5550', '#3d3430', '#E7C9C0', '#BFA5A3'
    eye_r = 0.047
    centres = []
    for s in (1, -1):
        od = Vector((s * 0.66, -0.68, 0.22)).normalized(); centres.append(on_surface(body, S(hpf((s * 0.035, -0.575, 1.015))), od, eye_r * SCL))
    body.data.update()
    nrm_ = [v.normal.copy() for v in body.data.vertices]
    mz = Vector(hpf((0, -0.755, 0.89)))
    def col(p, n):
        x, y, z = p
        if z < 0.065: return hexc(hoof)
        d_eye = min((Vector(p) * SCL - c).length for c in centres) / (eye_r * SCL)
        ear = z > 1.115 and abs(x) > 0.035 and -0.56 < y < -0.36
        if ear:
            if z > 1.275: return mixc(hexc(coat), hexc(dark), sm01((z - 1.275) / 0.03))
            if n.y < -0.35 and z > 1.13: return mixc(hexc(coat), hexc(inner), sm01((-n.y - 0.35) / 0.3))
            return hexc(coat)
        m = (Vector(p) - mz).length
        if m < 0.135:                                                                 # soft muzzle
            if y < mz.y - 0.045:
                for s in (1, -1):
                    if (Vector((x, z, 0)) - Vector((s * 0.028, mz.z + 0.012, 0))).length < 0.013: return hexc('#6d5654')
                if abs(z - (mz.z - 0.038)) < 0.004 and abs(x) < 0.04: return hexc('#8d726f')     # a gentle mouth line
                return mixc(hexc(cream), hexc(nose), sm01((mz.y - 0.045 - y) / 0.025))
            return mixc(hexc(cream), hexc(coat), sm01((m - 0.11) / 0.025))
        if d_eye < 1.9: return mixc(hexc(cream), hexc(coat), sm01((d_eye - 1.55) / 0.35))
        if (y > 0.47 and z < 0.40) : return hexc(dark)                                   # tail tuft
        crest = abs(x) < 0.04 and -0.56 < y < -0.20 and z > 0.93 + (-(y + 0.23)) * 0.72 and n.y > -0.6
        if crest: return hexc(dark)                                                    # mane and forelock
        if abs(x) < 0.028 and -0.22 < y < 0.50 and n.z > 0.45 and z > 0.78: return hexc(dark)      # dorsal stripe
        if abs(y + 0.17) < 0.028 and z > 0.66 and y > -0.3 and abs(x) > 0.02 and n.z > -0.1: return hexc(dark)   # shoulder cross
        if -0.30 < y < 0.34 and n.z < -0.35 and z < 0.66: return hexc(cream)           # belly
        if -0.30 < y < 0.34 and z < 0.56 and abs(x) < 0.17: return mixc(hexc(cream), hexc(coat), sm01((z - 0.52) / 0.04))
        k = 1.0 + 0.05 * noise.noise(Vector((x * 14, y * 14, z * 14)))
        return [c * k for c in hexc(coat)]
    ca = body.data.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    for i, v in enumerate(body.data.vertices): ca.data[i].color = (*col(Vector(v.co) / SCL, nrm_[i]), 1.0)
    nimg = normal_tex('donkey_hair', 'hair', seed=66); mat = coat_mat('donkey_coat', nimg, 0.28, 0.80)
    eyes = []
    for i, (s, nm) in enumerate(((1, 'L'), (-1, 'R'))):
        od = Vector((s * 0.66, -0.68, 0.22)).normalized()
        new = eye_parts(centres[i], eye_r * SCL, od, '#8E8580', 'eye' + nm)
        for o in new:
            if o.name.endswith(('_iris', '_pupil')): o.scale = (1.16, 1.0, 1.12)
            if o.name.endswith('_glint'): o.scale = (1.35, 1.0, 1.35)
        up = Vector((0, 0, 1)); side = od.cross(up).normalized()
        W = flat_mat('g2' + nm, '#ffffff', 0.1)
        bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=10, v_segments=8, radius=eye_r * SCL * 0.075)
        me = bpy.data.meshes.new('eye' + nm + '_glint2'); bm.to_mesh(me); bm.free(); g = bpy.data.objects.new(me.name, me); bpy.context.scene.collection.objects.link(g)
        me.materials.append(W); g.location = centres[i] + od * eye_r * SCL * 0.66 - up * eye_r * SCL * 0.30 + side * eye_r * SCL * 0.18; new.append(g)
        eyes += new
    bones = {'Hips': ((0, 0.34, 0.76), (0, 0.10, 0.75), None), 'Spine': ((0, 0.10, 0.75), (0, -0.14, 0.76), 'Hips'), 'Chest': ((0, -0.14, 0.76), (0, -0.28, 0.78), 'Spine'),
             'Neck': ((0, -0.28, 0.78), (0, -0.48, 1.0), 'Chest'), 'Head': ((0, -0.48, 1.0), hpf((0, -0.72, 0.91)), 'Neck'), 'Jaw': (hpf((0, -0.60, 0.935)), hpf((0, -0.77, 0.85)), 'Head'),
             'EarL': (EAR[0], EAR[-1], 'Head'), 'EarR': ((-EAR[0][0], EAR[0][1], EAR[0][2]), (-EAR[-1][0], EAR[-1][1], EAR[-1][2]), 'Head')}
    for i in range(4): extra[f'Mane{i + 1}'] = ((0, M[i][1], M[i][2] + 0.03), (0, M[i + 1][1], M[i + 1][2] + 0.03), 'Neck' if i == 0 else f'Mane{i}')
    brk = (0.75, -0.1, 0.34, 0.02, 0.20, 0.75)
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
    root = arm.edit_bones.new('Root'); root.head = (0, 0, 0); root.tail = (0, 0, 0.1 * SCL)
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
        p = v.co; ds = sorted(((dseg(p, *segs[nm]), nm) for nm in segs))[:3]
        ws = [(1 / (d + 0.01 * sz) ** 5, nm) for d, nm in ds]; s_ = sum(w for w, _ in ws)
        for w, nm in ws:
            if w / s_ > 0.02: body.vertex_groups[nm].add([v.index], w / s_, 'REPLACE')
    for v in body.data.vertices:
        k = v.co / SCL
        if k.z > 1.085 and abs(k.x) > 0.035 and -0.56 < k.y < -0.36:
            nm = 'EarL' if k.x > 0 else 'EarR'; t = sm01((k.z - 1.085) / 0.05)
            for vg in body.vertex_groups: vg.remove([v.index])
            body.vertex_groups[nm].add([v.index], t, 'REPLACE')
            if t < 1: body.vertex_groups['Head'].add([v.index], 1 - t, 'REPLACE')
    # v2 accessory weights: ears (and the foal forelock) 100% Head; mane roots pushed 1 cm out of the neck so the swinging mane never sits inside it
    head_idx = []; mane_idx = []
    for v in body.data.vertices:
        p = v.co; dd = sorted(((dseg(p, *segs[nm]), nm) for nm in segs))
        n0 = dd[0][1]
        fore = (n0 not in ('EarL', 'EarR') and p.y < -0.53 * SCL and p.z > 1.0 * SCL and abs(p.x) < 0.045 * SCL and p.z < 1.13 * SCL)
        if fore: head_idx.append(v.index)
        if n0.startswith('Mane'): mane_idx.append(v.index)
    for i in head_idx:
        for vg in body.vertex_groups: vg.remove([i])
        body.vertex_groups['Head'].add([i], 1.0, 'REPLACE')
    if mane_idx:
        nseg = segs['Neck']
        for i in mane_idx:
            p = body.data.vertices[i].co; ab = nseg[1] - nseg[0]; u = max(0.0, min(1.0, (p - nseg[0]).dot(ab) / ab.length_squared)); q = nseg[0] + ab * u
            d = p - q
            if d.length > 1e-6 and d.length < 0.20 * SCL: body.data.vertices[i].co = p + d.normalized() * 0.010
    print('V2WEIGHTS head100', len(head_idx), 'mane_out', len(mane_idx))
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
    glb = os.path.join(OUT, 'hazel.glb')
    bpy.ops.export_scene.gltf(filepath=glb, export_format='GLB', export_morph=True, export_morph_normal=False, export_skins=True, export_animations=False,
                              export_yup=True, export_image_format='JPEG', export_image_quality=88, use_selection=True)
    xs = [v.co for v in body.data.vertices[:base_count]]
    info = {'name': 'hazel', 'kind': fam, 'triangles': tris, 'bones': ['Root'] + list(bones), 'morphs': [k.name for k in body.data.shape_keys.key_blocks],
            'bytes': os.path.getsize(glb), 'height': max(v.z for v in xs), 'length': [min(v.y for v in xs), max(v.y for v in xs)], 'width': max(abs(v.x) for v in xs),
            'jaw': 'Jaw', 'builder': 'projects/ep66-silent-night/chars/donkey66.py', 'licence': 'Own geometry made by this project; no third-party assets.'}
    json.dump(info, open(os.path.join(OUT, 'hazel.info.json'), 'w'), indent=1)
    zs = [v for v in xs]
    info['withersY'] = max(v.z for v in zs if -0.28 * SCL < v.y < -0.16 * SCL and abs(v.x) < 0.05)
    info['earTipY'] = max(v.z for v in zs)
    info['backY'] = max(v.z for v in zs if -0.02 < v.y < 0.1 and abs(v.x) < 0.05)
    info['belly'] = min(v.z for v in zs if abs(v.y) < 0.05 and abs(v.x) < 0.1)
    json.dump(info, open(os.path.join(OUT, 'hazel.info.json'), 'w'), indent=1)
    print('HAZEL withers %.3f back %.3f ears %.3f belly %.3f' % (info['withersY'], info['backY'], info['earTipY'], info['belly']))
    print('BUILT', json.dumps({k: info[k] for k in ('name', 'triangles', 'height', 'length', 'width', 'bytes')}))

build('donkey')
