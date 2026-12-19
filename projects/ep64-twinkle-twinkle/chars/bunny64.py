# Baby Bunny for ep 64 ("Goodnight, Meadow"): code-built, own geometry, quadruped rig family (pets_v2b.py / Manger61Pets.js bone names).
#   blender -b --python bunny64.py -- <outDir>        -> <outDir>/babybunny64.glb (+ .blend, .info.json)
# Bind pose = SITTING (feet flat, haunches folded). Character frame: x = bunny's left, y up, z front; metres; B() maps it to Blender (front = -Y).
# Sitting height (head top) 0.24 m, ear tips 0.37 m.
# Bones (same names as the quadruped family): Hips, Spine, Chest (ribcage: scale it for breathing), Neck, Head, EarL/EarL2, EarR/EarR2 (two ear segments),
#   FrontLegL/R, FrontLwrL/R, FrontPawL/R, RearUprL/R, RearLwrL/R, RearPawL/R, Tail1.
#   New here: Nose (twitch / sniff, carries the whiskers), Jaw (yawn: chin + the mouth cavity shows), LidL/LidR (toon eyelids: bind = OPEN, the lid shell
#   sits inside the head; rotate the bone about its X axis by about +-170 deg to sweep it over the eye = blink / closed).
# One material for all fur (vertex colours), one for the dark eyes, one for the catchlights.
import bpy, bmesh, sys, os, math, json, random
from mathutils import Vector, Matrix

argv = sys.argv[sys.argv.index('--') + 1:]
OUT = os.path.abspath(argv[0]); os.makedirs(OUT, exist_ok=True)
NAME = 'babybunny64'
random.seed(64)
bpy.ops.wm.read_factory_settings(use_empty=True)

def B(p): return Vector((p[0], -p[2], p[1]))
def hexc(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return Vector([x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c])
CREAM, CREAM2, CARAMEL, CARAMEL2, PINK, PINK2, NOSEP, MOUTH = hexc('#FBF3E4'), hexc('#F3E6CC'), hexc('#C98B4E'), hexc('#B5733A'), hexc('#F6B2BA'), hexc('#EE97A4'), hexc('#E8808E'), hexc('#8E2F42')
def mix(a, b, t): return a * (1 - t) + b * t
def sm(x): x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)

# ------------------------------------------------------------------ armature
rig_data = bpy.data.armatures.new('rig'); rig = bpy.data.objects.new('rig', rig_data)
bpy.context.collection.objects.link(rig); bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode='EDIT')
BONE = {}
def bone(name, h, t, parent=None, roll=0.0):
    e = rig_data.edit_bones.new(name); e.head = B(h); e.tail = B(t); e.roll = roll
    if parent: e.parent = rig_data.edit_bones[parent]
    BONE[name] = (Vector(h), Vector(t))
bone('Hips', (0, 0.070, -0.040), (0, 0.105, -0.005))
bone('Spine', (0, 0.105, -0.005), (0, 0.135, 0.030), 'Hips')
bone('Chest', (0, 0.135, 0.030), (0, 0.165, 0.058), 'Spine')
bone('Neck', (0, 0.165, 0.058), (0, 0.185, 0.080), 'Chest')
bone('Head', (0, 0.185, 0.080), (0, 0.236, 0.092), 'Neck')
for s, m in (('L', 1), ('R', -1)):
    bone(f'Ear{s}', (m * 0.030, 0.224, 0.078), (m * 0.040, 0.292, 0.064), 'Head')
    bone(f'Ear{s}2', (m * 0.040, 0.292, 0.064), (m * 0.045, 0.368, 0.046), f'Ear{s}')
    bone(f'Lid{s}', (m * 0.033, 0.194, 0.118), (m * 0.047, 0.194, 0.118), 'Head')
    bone(f'FrontLeg{s}', (m * 0.034, 0.128, 0.066), (m * 0.036, 0.078, 0.084), 'Chest')
    bone(f'FrontLwr{s}', (m * 0.036, 0.078, 0.084), (m * 0.034, 0.030, 0.098), f'FrontLeg{s}')
    bone(f'FrontPaw{s}', (m * 0.034, 0.030, 0.098), (m * 0.032, 0.012, 0.130), f'FrontLwr{s}')
    bone(f'RearUpr{s}', (m * 0.056, 0.085, -0.045), (m * 0.062, 0.045, 0.035), 'Hips')
    bone(f'RearLwr{s}', (m * 0.062, 0.045, 0.035), (m * 0.060, 0.024, -0.050), f'RearUpr{s}')
    bone(f'RearPaw{s}', (m * 0.060, 0.024, -0.050), (m * 0.058, 0.012, 0.052), f'RearLwr{s}')
bone('Nose', (0, 0.176, 0.138), (0, 0.176, 0.152), 'Head')
bone('Jaw', (0, 0.168, 0.100), (0, 0.156, 0.140), 'Head')
bone('Tail1', (0, 0.058, -0.112), (0, 0.068, -0.145), 'Hips')
bpy.ops.object.mode_set(mode='OBJECT')
BONES = list(BONE)

# ------------------------------------------------------------------ mesh builders (one skinned object per material)
class Builder:
    def __init__(s): s.v = []; s.f = []; s.w = []; s.c = []
    def add(s, verts, faces, w, cols):
        b = len(s.v); s.v += verts; s.f += [tuple(i + b for i in f) for f in faces]; s.w += w if isinstance(w, list) and w and isinstance(w[0], list) else [w] * len(verts)
        s.c += cols if isinstance(cols, list) else [cols] * len(verts)
    def build(s, name, mat):
        me = bpy.data.meshes.new(name); me.from_pydata([tuple(B(v)) for v in s.v], [], s.f); me.update()
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
        for p in me.polygons: p.use_smooth = True
        ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
        for i, c in enumerate(s.c): ca.data[i].color = (c[0], c[1], c[2], 1)
        o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); me.materials.append(mat)
        groups = {}
        for i, wl in enumerate(s.w):
            for n, wt in wl:
                if wt <= 1e-5: continue
                if n not in groups: groups[n] = o.vertex_groups.new(name=n)
                groups[n].add([i], wt, 'REPLACE')
        o.parent = rig; md = o.modifiers.new('Armature', 'ARMATURE'); md.object = rig
        return o

def make_mat(name, rgb, rough, vcol=False, emit=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*rgb, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = 0.0
    if emit:
        b.inputs['Emission Color'].default_value = (1, 1, 1, 1); b.inputs['Emission Strength'].default_value = emit
    if vcol:
        a = m.node_tree.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Col'
        m.node_tree.links.new(a.outputs['Color'], b.inputs['Base Color'])
    return m

def ellipsoid(Bd, c, r, w, colfn, seg=18, rings=12, rot=None):
    """colfn(p, n) -> colour; w = weight list or fn(p) -> weight list"""
    vs, fs, cs, ws = [], [], [], []
    for i in range(rings + 1):
        th = math.pi * i / rings
        for j in range(seg):
            ph = 2 * math.pi * j / seg
            n = Vector((math.sin(th) * math.cos(ph), math.sin(th) * math.sin(ph), math.cos(th)))      # unit sphere, z = pole axis (up)
            p = Vector((n.x * r[0], n.z * r[1], n.y * r[2]))     # x right, y up, z front
            if rot: p = rot @ p
            P = c + p
            vs.append(P); nn = Vector((n.x / r[0], n.z / r[1], n.y / r[2])).normalized()
            cs.append(colfn(P, nn) if callable(colfn) else colfn); ws.append(w(P) if callable(w) else w)
    for i in range(rings):
        for j in range(seg):
            a = i * seg + j; b = i * seg + (j + 1) % seg; fs.append((a, a + seg, b + seg, b))
    Bd.add(vs, fs, ws, cs)

def capsule(Bd, a, b, ra, rb, w, colfn, seg=12, rings=8):
    """a smooth limb between a and b: a chain of ellipsoids"""
    a, b = Vector(a), Vector(b); n = 8
    pts = [a.lerp(b, i / n) for i in range(n + 1)]
    tube(Bd, pts, [ra + (rb - ra) * i / n for i in range(n + 1)], w, CREAM, 14)

def tube(Bd, pts, radii, w, col, seg=8):
    """a round tube along pts (list of Vector), radii per point"""
    vs, fs, cs = [], [], []
    n = len(pts)
    for i, p in enumerate(pts):
        d = (pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]).normalized()
        u = d.cross(Vector((1, 0, 0)))
        if u.length < 0.1: u = d.cross(Vector((0, 0, 1)))
        u.normalize(); v = d.cross(u).normalized()
        for j in range(seg):
            a = 2 * math.pi * j / seg
            vs.append(p + (u * math.cos(a) + v * math.sin(a)) * radii[i]); cs.append(col)
    for i in range(n - 1):
        for j in range(seg):
            j2 = (j + 1) % seg; fs.append((i * seg + j, (i + 1) * seg + j, (i + 1) * seg + j2, i * seg + j2))
    # end caps
    for end in (0, n - 1):
        c0 = len(vs); vs.append(pts[end]); cs.append(col)
        for j in range(seg):
            j2 = (j + 1) % seg; fs.append((c0, end * seg + j2, end * seg + j) if end == 0 else (c0, end * seg + j, end * seg + j2))
    Bd.add(vs, fs, w, cs)

# ------------------------------------------------------------------ colours: cream coat, caramel saddle, noise-edged
def noise(p, k=1.0):
    return 0.5 + 0.5 * math.sin(p.x * 83 * k + 1.3) * math.sin(p.y * 71 * k + 0.4) * math.sin(p.z * 97 * k + 2.1)
def saddle_mask(p, n):
    # caramel saddle across the back and haunch tops: up-facing surface, between the shoulders and the tail
    up = sm((n.y - 0.25) / 0.45)
    along = sm((p.z + 0.095) / 0.03) * (1 - sm((p.z - 0.075) / 0.035))
    wide = 1 - sm((abs(p.x) - 0.058) / 0.020)
    low = sm((p.y - 0.085) / 0.030)
    return up * along * wide * low * (0.80 + 0.20 * sm((noise(p, 1.4) - 0.25) / 0.4))
def coat(p, n):
    k = saddle_mask(p, n)
    base = mix(CREAM, CREAM2, sm((0.10 - p.y) / 0.10) * 0.55 + 0.12 * noise(p, 2.0))
    return mix(base, mix(CARAMEL, CARAMEL2, noise(p, 1.0) * 0.5), k)
def white(p, n): return mix(CREAM, CREAM2, 0.18 * noise(p, 2.0))

furM = make_mat('bunnyFur', (1, 1, 1), 0.92, vcol=True)
eyeM = make_mat('bunnyEye', (0.05, 0.03, 0.03), 0.18)
glintM = make_mat('bunnyGlint', (1, 1, 1), 0.2, emit=1.0)

F = Builder()           # fur, ears, nose, lids, whiskers, tail, tufts
E = Builder()           # dark eyes
G = Builder()           # catchlights

W = lambda **k: [(n, v) for n, v in k.items()]
# --- body (rigid chunks that overlap; same colour so the silhouette reads as one soft body)
def hips_chest_w(p):
    k = sm((p.z - (-0.01)) / 0.07); kk = sm((p.y - 0.115) / 0.05)
    t = max(k, kk * 0.5)
    return [('Hips', 1 - t), ('Chest', t * 0.55), ('Spine', t * 0.45)] if t > 0 else [('Hips', 1.0)]
ellipsoid(F, Vector((0, 0.100, -0.012)), (0.074, 0.088, 0.098), hips_chest_w, coat, 28, 18)                 # pear body
ellipsoid(F, Vector((0, 0.130, 0.040)), (0.062, 0.066, 0.068), lambda p: [('Chest', 0.7), ('Spine', 0.3)], coat, 24, 16)   # ribcage / chest (breathes)
ellipsoid(F, Vector((0, 0.115, 0.062)), (0.052, 0.062, 0.050), lambda p: [('Chest', 1.0)], white, 20, 14)                    # bib (cream)
for s, m in (('L', 1), ('R', -1)):
    # haunch (thigh), shin, long hind foot, flat on the ground
    ellipsoid(F, Vector((m * 0.058, 0.068, -0.020)), (0.040, 0.056, 0.074), lambda p, s=s: W(**{f'RearUpr{s}': 0.8, 'Hips': 0.2}), coat, 20, 14)
    capsule(F, (m * 0.062, 0.045, 0.030), (m * 0.060, 0.024, -0.048), 0.015, 0.013, W(**{f'RearLwr{s}': 1.0}), white)
    capsule(F, (m * 0.060, 0.022, -0.048), (m * 0.058, 0.014, 0.040), 0.013, 0.012, W(**{f'RearPaw{s}': 1.0}), white)
    ellipsoid(F, Vector((m * 0.058, 0.012, 0.050)), (0.014, 0.011, 0.024), W(**{f'RearPaw{s}': 1.0}), white, 14, 10)
    # front leg + paw
    capsule(F, (m * 0.034, 0.126, 0.068), (m * 0.034, 0.048, 0.090), 0.019, 0.013, W(**{f'FrontLeg{s}': 0.55, f'FrontLwr{s}': 0.45}), white)
    capsule(F, (m * 0.034, 0.048, 0.090), (m * 0.032, 0.022, 0.108), 0.012, 0.012, W(**{f'FrontLwr{s}': 0.6, f'FrontPaw{s}': 0.4}), white)
    ellipsoid(F, Vector((m * 0.032, 0.012, 0.116)), (0.016, 0.011, 0.024), W(**{f'FrontPaw{s}': 1.0}), white, 14, 10)
    # toe grooves (three tiny pink dots on the front paw)
    for dx in (-0.006, 0.0, 0.006):
        ellipsoid(F, Vector((m * 0.032 + dx, 0.0125, 0.138)), (0.0028, 0.0020, 0.0028), W(**{f'FrontPaw{s}': 1.0}), PINK2, 6, 4)
# --- head, muzzle, cheeks
def head_w(p): return [('Head', 1.0)]
ellipsoid(F, Vector((0, 0.188, 0.085)), (0.060, 0.052, 0.058), head_w, white, 30, 20)
for s, m in (('L', 1), ('R', -1)):
    ellipsoid(F, Vector((m * 0.019, 0.171, 0.124)), (0.026, 0.021, 0.024), head_w, white, 16, 12)             # cheek / muzzle puff
    ellipsoid(F, Vector((m * 0.045, 0.176, 0.098)), (0.022, 0.024, 0.026), head_w, white, 14, 10)             # cheek fluff
ellipsoid(F, Vector((0, 0.158, 0.128)), (0.020, 0.012, 0.020), W(Jaw=1.0), white, 14, 10)                    # chin (drops on a yawn)
ellipsoid(E, Vector((0, 0.1640, 0.130)), (0.0150, 0.0060, 0.0150), W(Head=1.0), MOUTH, 12, 8)               # mouth cavity (shows when the jaw drops)
ellipsoid(F, Vector((0, 0.1765, 0.142)), (0.0105, 0.0078, 0.0075), W(Nose=1.0), NOSEP, 14, 10)              # tiny nose
ellipsoid(G, Vector((-0.0025, 0.1785, 0.1487)), (0.0028, 0.0018, 0.0014), W(Nose=1.0), Vector((1, 1, 1)), 8, 6)    # nose glint
# --- eyes: big dark, catchlights, toon lids (a shell that rests INSIDE the head; sweep over the eye to close)
for s, m in (('L', 1), ('R', -1)):
    ec = Vector((m * 0.034, 0.194, 0.117)); er = 0.0185
    ellipsoid(E, ec, (er, er * 1.05, er), W(Head=1.0), Vector((0.03, 0.02, 0.02)), 18, 14)
    ellipsoid(G, ec + Vector((-m * 0.0048, 0.0085, 0.0128)), (0.0062, 0.0068, 0.0030), W(Head=1.0), Vector((1, 1, 1)), 10, 8)     # main catchlight (upper inner)
    ellipsoid(G, ec + Vector((m * 0.0070, -0.0070, 0.0150)), (0.0030, 0.0030, 0.0016), W(Head=1.0), Vector((1, 1, 1)), 8, 6)       # small second glint
    # lid shell: spherical cap covering the BACK hemisphere (z <= centre) at bind = hidden inside the head; rotated about X it sweeps over the front
    vs, fs, cs, ws = [], [], [], []
    rl = er * 1.12; rings, seg = 8, 20
    for i in range(rings + 1):
        th = math.radians(100) * i / rings               # 0 = pole (pointing back, -z), 100 deg = past the equator
        for j in range(seg):
            ph = 2 * math.pi * j / seg
            d = Vector((math.sin(th) * math.cos(ph), math.sin(th) * math.sin(ph), -math.cos(th)))
            vs.append(ec + d * rl); cs.append(mix(CREAM, CREAM2, 0.4)); ws.append(W(**{f'Lid{s}': 1.0}))
    for i in range(rings):
        for j in range(seg):
            a = i * seg + j; b = i * seg + (j + 1) % seg; fs.append((a, b, b + seg, a + seg))
    F.add(vs, fs, ws, cs)
# --- whiskers (three each side, skinned to Nose so a twitch moves them)
for s, m in (('L', 1), ('R', -1)):
    for k, (dy, dz) in enumerate(((0.004, 0.012), (0.0, 0.0), (-0.004, -0.010))):
        a = Vector((m * 0.020, 0.172 + dy * 0.5, 0.146)); b = Vector((m * 0.080, 0.172 + dy * 2.2 + 0.004, 0.150 + dz))
        pts = [a.lerp(b, t) + Vector((0, -0.010 * t * t, 0)) for t in (0, 0.33, 0.66, 1.0)]
        tube(F, pts, [0.0007, 0.0006, 0.0005, 0.0003], W(Nose=1.0), mix(CREAM, Vector((1, 1, 1)), 0.5), 5)
# --- ears: two segments, lofted leaf with caramel tip, pink inner
def ear_pts(m, n=14):
    # centre line: base (0.030,0.224,0.078) -> mid (0.040,0.292,0.064) -> tip (0.045,0.368,0.046)
    pts = []
    for i in range(n + 1):
        t = i / n
        if t <= 0.5: p = Vector((0.030, 0.224, 0.078)).lerp(Vector((0.040, 0.292, 0.064)), t / 0.5)
        else: p = Vector((0.040, 0.292, 0.064)).lerp(Vector((0.045, 0.368, 0.046)), (t - 0.5) / 0.5)
        pts.append(Vector((m * p.x, p.y, p.z)))
    return pts
def ear_loft(s, m, inner):
    n, ring = 14, 12
    pts = ear_pts(m, n); vs, cs, ws, fs = [], [], [], []
    for i, p in enumerate(pts):
        t = i / n
        wd = (0.022 + 0.004 * math.sin(math.pi * min(1, t * 1.3))) * (1 - 0.55 * sm((t - 0.55) / 0.45)) * (0.78 if inner else 1.0)
        th = (0.0075 if not inner else 0.0035) * (1 - 0.4 * t)
        d = (pts[min(i + 1, n)] - pts[max(i - 1, 0)]).normalized()
        side = d.cross(Vector((0, 0, 1))).normalized(); front = side.cross(d).normalized()     # across the ear, and out of its face
        if front.z < 0: front = -front
        for j in range(ring):
            a = 2 * math.pi * j / ring
            cup = 0.004 * math.sin(math.pi * t) * (math.cos(a) < 0)      # slight cup: the front face curves in
            q = p + side * (math.cos(a) * wd) + front * (math.sin(a) * th + (0.0045 + 0.001 * t if inner else 0.0) - (cup if inner else 0))
            vs.append(q)
            if inner: cs.append(mix(PINK, PINK2, 0.5 * t) * (1 - 0.1 * (1 - abs(math.cos(a)))))
            else:
                tip = sm((t - 0.46) / 0.22); k = mix(CREAM, CARAMEL, tip)
                cs.append(mix(k, CARAMEL2, 0.25 * tip * (math.sin(a) < 0)))
            tt = max(0.0, min(1.0, (t - 0.42) / 0.16)); tt = tt * tt * (3 - 2 * tt)
            ws.append([(f'Ear{s}', 1 - tt), (f'Ear{s}2', tt)] if tt > 0 else [(f'Ear{s}', 1.0)])
    for i in range(n):
        for j in range(ring):
            j2 = (j + 1) % ring; fs.append((i * ring + j, (i + 1) * ring + j, (i + 1) * ring + j2, i * ring + j2))
    for end in (0, n):
        c0 = len(vs); vs.append(sum(vs[end * ring:(end + 1) * ring], Vector()) / ring); cs.append(cs[end * ring]); ws.append(ws[end * ring])
        for j in range(ring):
            j2 = (j + 1) % ring; fs.append((c0, end * ring + j2, end * ring + j) if end == 0 else (c0, end * ring + j, end * ring + j2))
    F.add(vs, fs, ws, cs)
for s, m in (('L', 1), ('R', -1)):
    ear_loft(s, m, False); ear_loft(s, m, True)
# --- cotton tail: a cluster of puffs
for (dx, dy, dz, r) in ((0, 0.062, -0.124, 0.032), (0.012, 0.072, -0.130, 0.020), (-0.012, 0.070, -0.132, 0.020), (0, 0.082, -0.128, 0.018), (0.014, 0.054, -0.130, 0.016), (-0.014, 0.054, -0.130, 0.016), (0, 0.060, -0.142, 0.020)):
    ellipsoid(F, Vector((dx, dy, dz)), (r, r, r), W(Tail1=1.0), lambda p, n: mix(Vector((1, 1, 1)), CREAM, 0.35 + 0.25 * noise(p, 3.0)), 12, 9)
# --- fur tufts (cones skinned like the surface they grow on): body, chest, haunches, cheeks, a bigger pair at the cheeks
def tuft(Bd, p, n, ln, rad, w, col):
    """a soft fur clump: a flat rounded puff lying on the coat, long axis running DOWN the body (no spikes)"""
    n = n.normalized(); down = Vector((0, -1, 0)); t = (down - n * down.dot(n))
    if t.length < 0.2: t = n.cross(Vector((1, 0, 0)))
    t.normalize(); t2 = n.cross(t).normalized()
    rot = Matrix(((t2.x, n.x, t.x), (t2.y, n.y, t.y), (t2.z, n.z, t.z)))       # local x = across, y = out of the coat, z = down the coat
    ellipsoid(Bd, p + n * rad * 0.05 + t * ln * 0.25, (rad * 1.25, rad * 0.32, ln * 0.80), w, lambda q, nn: mix(col, Vector((1, 1, 1)), 0.03 + 0.04 * noise(q, 4.0)), 8, 5, rot)
def surf(c, r, w, count, ln, rad, yclip=0.03, side=None):
    for _ in range(count):
        th = math.acos(2 * random.random() - 1); ph = 2 * math.pi * random.random()
        n = Vector((math.sin(th) * math.cos(ph), math.cos(th), math.sin(th) * math.sin(ph)))
        p = c + Vector((n.x * r[0], n.y * r[1], n.z * r[2]))
        if p.y < yclip: continue
        if side and p.x * side < 0: continue
        nn = Vector((n.x / r[0], n.y / r[1], n.z / r[2])).normalized()
        col = coat(p, nn)
        tuft(F, p, nn, ln * (0.7 + 0.6 * random.random()), rad, w(p) if callable(w) else w, col)
surf(Vector((0, 0.100, -0.012)), (0.074, 0.088, 0.098), hips_chest_w, 300, 0.012, 0.0050)
surf(Vector((0, 0.130, 0.040)), (0.062, 0.066, 0.068), lambda p: [('Chest', 0.7), ('Spine', 0.3)], 150, 0.011, 0.0048)
for s, m in (('L', 1), ('R', -1)):
    surf(Vector((m * 0.058, 0.068, -0.020)), (0.040, 0.056, 0.074), W(**{f'RearUpr{s}': 0.8, 'Hips': 0.2}), 70, 0.011, 0.0048)
    surf(Vector((m * 0.045, 0.176, 0.098)), (0.022, 0.024, 0.026), head_w, 20, 0.018, 0.0062)
    surf(Vector((m * 0.019, 0.171, 0.124)), (0.026, 0.021, 0.024), head_w, 10, 0.010, 0.0042)
surf(Vector((0, 0.188, 0.085)), (0.060, 0.052, 0.058), head_w, 60, 0.009, 0.0042, 0.18)

# ------------------------------------------------------------------ build objects, export
F.build('m_fur', furM); E.build('m_eye', eyeM); G.build('m_glint', glintM)
for o in bpy.data.objects:
    if o.type == 'MESH':
        o.parent = rig
bpy.ops.object.select_all(action='SELECT')
glb = os.path.join(OUT, NAME + '.glb')
kw = dict(filepath=glb, export_format='GLB', use_selection=False, export_skins=True, export_animations=False, export_yup=True)
try: bpy.ops.export_scene.gltf(**kw, export_vertex_color='ACTIVE')
except TypeError: bpy.ops.export_scene.gltf(**kw)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, NAME + '.blend'))
tris = sum(len(o.data.polygons) for o in bpy.data.objects if o.type == 'MESH')
zs = [(o.matrix_world @ v.co).z for o in bpy.data.objects if o.type == 'MESH' for v in o.data.vertices]
info = {'name': NAME, 'kind': 'animal', 'animal': 'bunny', 'legs': 4, 'bones': BONES, 'polys': tris, 'minY': round(min(zs), 4), 'maxY_earTips': round(max(zs), 4),
        'builder': 'projects/ep64-twinkle-twinkle/chars/bunny64.py', 'licence': 'Own geometry made by this project; no third-party assets.'}
json.dump(info, open(os.path.join(OUT, NAME + '.info.json'), 'w'), indent=1)
print('BUILT', json.dumps({k: info[k] for k in ('name', 'polys', 'minY', 'maxY_earTips')}), 'bones', len(BONES))
