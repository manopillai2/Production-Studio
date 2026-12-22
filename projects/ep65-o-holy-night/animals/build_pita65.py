"""Ep 65: Pita, a small cute grey donkey (all our own geometry; method of ep62 build_foal62.py).
usage: blender -b --python build_pita65.py -- <out_dir>
Metres, Blender Z up, facing -Y (glTF faces +Z). f = forward distance; f = 0 is the middle of the back (the saddle socket).
Back top 0.945, rounded barrel radius 0.19, head about 1.3x for cuteness, ears 0.28 m in two bones.
Eyes and lids are NOT here: Holy65Animals.js attaches them to the Head bone."""
import math
import os
import random
import sys

import bmesh
import bpy
from mathutils import Vector, noise
from mathutils.kdtree import KDTree

out_dir = sys.argv[sys.argv.index("--") + 1]
os.makedirs(out_dir, exist_ok=True)
rnd = random.Random(65)
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o, do_unlink=True)


def P(x, f, z):
    return Vector((x, -f, z))


def srgb(h):
    v = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in v] + [1.0]


def mix(a, b, f):
    f = max(0.0, min(1.0, f))
    return [a[i] * (1 - f) + b[i] * f for i in range(4)]


BONES = [("Hips", None, P(0, -0.30, 0.75), P(0, -0.08, 0.75)),
         ("Spine", "Hips", P(0, -0.08, 0.75), P(0, 0.14, 0.75)),
         ("Chest", "Spine", P(0, 0.14, 0.75), P(0, 0.33, 0.80)),
         ("Neck", "Chest", P(0, 0.33, 0.80), P(0, 0.52, 1.07)),
         ("Head", "Neck", P(0, 0.52, 1.07), P(0, 0.80, 1.02)),
         ("Jaw", "Head", P(0, 0.63, 1.03), P(0, 0.80, 0.94))]
for s, m in (("L", 1), ("R", -1)):
    BONES += [("Ear" + s, "Head", P(m * 0.095, 0.53, 1.25), P(m * 0.135, 0.52, 1.385)),
              ("Ear" + s + "2", "Ear" + s, P(m * 0.135, 0.52, 1.385), P(m * 0.175, 0.505, 1.52)),
              ("FrontLeg" + s, "Chest", P(m * 0.115, 0.27, 0.65), P(m * 0.118, 0.292, 0.36)),
              ("FrontLwr" + s, "FrontLeg" + s, P(m * 0.118, 0.292, 0.36), P(m * 0.118, 0.285, 0.085)),
              ("FrontPaw" + s, "FrontLwr" + s, P(m * 0.118, 0.285, 0.085), P(m * 0.118, 0.34, 0.02)),
              ("RearUpr" + s, "Hips", P(m * 0.12, -0.33, 0.66), P(m * 0.122, -0.405, 0.37)),
              ("RearLwr" + s, "RearUpr" + s, P(m * 0.122, -0.405, 0.37), P(m * 0.122, -0.36, 0.085)),
              ("RearPaw" + s, "RearLwr" + s, P(m * 0.122, -0.36, 0.085), P(m * 0.122, -0.30, 0.02))]
BONES += [("Tail1", "Hips", P(0, -0.49, 0.84), P(0, -0.57, 0.76)),
          ("Tail2", "Tail1", P(0, -0.57, 0.76), P(0, -0.60, 0.64)),
          ("Tail3", "Tail2", P(0, -0.60, 0.64), P(0, -0.61, 0.50))]

arm = bpy.data.armatures.new("rig")
rig = bpy.data.objects.new("rig", arm)
bpy.context.scene.collection.objects.link(rig)
bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode="EDIT")
for name, parent, head, tail in BONES:
    b = arm.edit_bones.new(name)
    b.head, b.tail = head, tail
    if parent:
        b.parent = arm.edit_bones[parent]
bpy.ops.object.mode_set(mode="OBJECT")

# ---------------------------------------------------------------- body and head: capsules, fused by remeshing
CAPS = [  # (a, ra, b, rb, bone)
    (P(0, -0.33, 0.755), 0.185, P(0, -0.10, 0.745), 0.195, "Hips"),
    (P(0, -0.10, 0.745), 0.195, P(0, 0.10, 0.745), 0.19, "Spine"),
    (P(0, 0.10, 0.745), 0.19, P(0, 0.27, 0.76), 0.18, "Chest"),
    (P(0.055, -0.36, 0.77), 0.15, P(-0.055, -0.36, 0.77), 0.15, "Hips"),
    (P(0, 0.26, 0.78), 0.15, P(0, 0.42, 0.93), 0.118, "Neck"),
    (P(0, 0.42, 0.93), 0.118, P(0, 0.53, 1.07), 0.11, "Neck"),
    # the big round cute head: cranium, cheeks, short face
    (P(0, 0.575, 1.14), 0.155, P(0, 0.595, 1.15), 0.155, "Head"),
    (P(0, 0.59, 1.12), 0.14, P(0, 0.73, 1.045), 0.09, "Head"),
    (P(0.06, 0.60, 1.08), 0.09, P(-0.06, 0.60, 1.08), 0.09, "Head"),
]
for s, m in (("L", 1), ("R", -1)):
    CAPS += [(P(m * 0.10, 0.25, 0.71), 0.095, P(m * 0.117, 0.29, 0.52), 0.062, "FrontLeg" + s),
             (P(m * 0.117, 0.29, 0.52), 0.060, P(m * 0.118, 0.292, 0.36), 0.050, "FrontLeg" + s),
             (P(m * 0.118, 0.292, 0.36), 0.048, P(m * 0.118, 0.286, 0.13), 0.040, "FrontLwr" + s),
             (P(m * 0.118, 0.286, 0.13), 0.042, P(m * 0.118, 0.29, 0.08), 0.052, "FrontLwr" + s),
             (P(m * 0.10, -0.33, 0.70), 0.125, P(m * 0.122, -0.39, 0.51), 0.072, "RearUpr" + s),
             (P(m * 0.122, -0.39, 0.51), 0.068, P(m * 0.122, -0.405, 0.37), 0.052, "RearUpr" + s),
             (P(m * 0.122, -0.405, 0.37), 0.050, P(m * 0.122, -0.365, 0.13), 0.041, "RearLwr" + s),
             (P(m * 0.122, -0.365, 0.13), 0.043, P(m * 0.122, -0.355, 0.08), 0.052, "RearLwr" + s)]


def remesh(name, caps, voxel, smooth_it, ratio):
    bm = bmesh.new()
    for a, ra, b, rb, _ in caps:
        n = max(2, int((b - a).length / (min(ra, rb) * 0.28)) + 1)
        for i in range(n + 1):
            f = i / n
            tmp = bmesh.new()
            bmesh.ops.create_icosphere(tmp, subdivisions=3, radius=ra + (rb - ra) * f)
            bmesh.ops.translate(tmp, verts=tmp.verts, vec=a.lerp(b, f))
            me = bpy.data.meshes.new("t")
            tmp.to_mesh(me)
            tmp.free()
            bm.from_mesh(me)
            bpy.data.meshes.remove(me)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    bpy.ops.object.select_all(action="DESELECT")
    bpy.context.view_layer.objects.active = o
    o.select_set(True)
    mod = o.modifiers.new("remesh", "REMESH")
    mod.mode, mod.voxel_size = "VOXEL", voxel
    bpy.ops.object.modifier_apply(modifier="remesh")
    mod = o.modifiers.new("smooth", "SMOOTH")
    mod.factor, mod.iterations = 0.6, smooth_it
    bpy.ops.object.modifier_apply(modifier="smooth")
    mod = o.modifiers.new("decimate", "DECIMATE")
    mod.ratio = ratio
    bpy.ops.object.modifier_apply(modifier="decimate")
    for p in o.data.polygons:
        p.use_smooth = True
    return o


def seg_dist(p, a, b):
    ab = b - a
    t = max(0.0, min(1.0, (p - a).dot(ab) / max(1e-9, ab.length_squared)))
    return (p - (a + ab * t)).length, t


def weights_at(p):
    d = {}
    for a, ra, b, rb, bone in CAPS:
        dist, t = seg_dist(p, a, b)
        s = dist - (ra + (rb - ra) * t)
        d[bone] = min(d.get(bone, 9), s)
    best = min(d.values())
    w = {k: max(0.0, 1 - (v - best) / 0.06) ** 2 for k, v in d.items()}
    w = dict(sorted(((k, v) for k, v in w.items() if v > 0.01), key=lambda kv: -kv[1])[:3])
    total = sum(w.values())
    return {k: v / total for k, v in w.items()}


def skin(obj, wts):
    groups = {}
    for i, w in enumerate(wts):
        for bone, x in w.items():
            if bone not in groups:
                groups[bone] = obj.vertex_groups.new(name=bone)
            groups[bone].add([i], x, "REPLACE")
    obj.parent = rig
    m = obj.modifiers.new("Armature", "ARMATURE")
    m.object = rig


MATS = {}


def material(name, colour=None, rough=0.75, vcol=False):
    if name in MATS:
        return MATS[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    t = m.node_tree
    b = next(n for n in t.nodes if n.type == "BSDF_PRINCIPLED")
    if colour:
        b.inputs["Base Color"].default_value = srgb(colour)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = 0.0
    if vcol:
        a = t.nodes.new("ShaderNodeVertexColor")
        a.layer_name = "col"
        t.links.new(a.outputs["Color"], b.inputs["Base Color"])
    MATS[name] = m
    return m


def paint(obj, fn):
    cols = [fn(v.co) for v in obj.data.vertices]
    att = obj.data.color_attributes.new(name="col", type="FLOAT_COLOR", domain="POINT")
    for i, c in enumerate(cols):
        att.data[i].color = c


GREY, DARK, CREAM, DEEP = srgb("#ABA7AD"), srgb("#57525C"), srgb("#F2E8D8"), srgb("#3A353E")
BLUSH, PINK = srgb("#E6A6A0"), srgb("#F0C9C2")

body = remesh("donkey_body", CAPS, 0.012, 10, 0.30)


def coat(p):
    f, x, z = -p.y, p.x, p.z
    g = noise.noise(p * 9) * 0.07 + noise.noise(p * 41) * 0.04
    c = [GREY[0] * (1 + g), GREY[1] * (1 + g), GREY[2] * (1 + g), 1]
    # cream belly and inner legs
    c = mix(c, CREAM, (0.66 - z) / 0.07 if -0.34 < f < 0.30 and z > 0.45 else 0)
    # dorsal stripe and shoulder cross (soft edges)
    if z > 0.80 and -0.52 < f < 0.45:
        c = mix(c, DARK, (0.034 - abs(x)) / 0.014)
    if z > 0.70 and abs(x) < 0.22:
        c = mix(c, DARK, (0.030 - abs(f - 0.215)) / 0.014)
    # darker lower legs
    c = mix(c, DARK, (0.22 - z) / 0.14)
    # cream eye rings and face front, rosy cheeks
    for m in (1, -1):
        e = (p - P(m * 0.082, 0.712, 1.140)).length
        c = mix(c, CREAM, (0.078 - e) / 0.02)
        b = (p - P(m * 0.128, 0.668, 1.055)).length
        c = mix(c, BLUSH, 0.75 * (0.05 - b) / 0.03)
    if f > 0.70 and z < 1.10:
        c = mix(c, CREAM, (f - 0.70) / 0.035)
    return c


paint(body, coat)
body.data.materials.clear()
body.data.materials.append(material("coat", rough=0.8, vcol=True))
body_weights = [weights_at(v.co) for v in body.data.vertices]
skin(body, body_weights)
tree = KDTree(len(body.data.vertices))
for i, v in enumerate(body.data.vertices):
    tree.insert(v.co, i)
tree.balance()


def make(name, pos, faces, mat, wts, smooth=True, colours=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(p) for p in pos], [], faces)
    me.update()
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
    me.materials.append(mat)
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    if colours:
        att = me.color_attributes.new(name="col", type="FLOAT_COLOR", domain="POINT")
        for i, c in enumerate(colours):
            att.data[i].color = c
    skin(o, wts)
    return o


def ball(name, centre, radius, mat, bone, scale=(1, 1, 1), sub=3):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=radius)
    bm.verts.index_update()
    pos = [Vector((v.co.x * scale[0], v.co.y * scale[1], v.co.z * scale[2])) + centre for v in bm.verts]
    faces = [[v.index for v in f.verts] for f in bm.faces]
    bm.free()
    return make(name, pos, faces, mat, [{bone: 1.0}] * len(pos))


def tube(name, pts, mat, wts, radii, sides=10, flat=1.0, colours=None):
    """rings along pts; `flat` squashes the ring front-to-back (ears)."""
    pos, faces, w, cols = [], [], [], []
    n = len(pts)
    u = None
    for i, p in enumerate(pts):
        t = (pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]).normalized()
        if u is None:
            u = Vector((1, 0, 0)) - t * t.x
        u = (u - t * u.dot(t)).normalized()
        v = t.cross(u)
        for s in range(sides):
            a = 2 * math.pi * s / sides
            pos.append(p + u * math.cos(a) * radii[i] + v * math.sin(a) * radii[i] * flat)
            w.append(wts[i])
            if colours:
                cols.append(colours[i])
    for i in range(n - 1):
        for s in range(sides):
            a, b = i * sides + s, i * sides + (s + 1) % sides
            faces.append([a, b, b + sides, a + sides])
    faces.append([(n - 1) * sides + s for s in range(sides)])
    faces.append([s for s in range(sides)][::-1])
    return make(name, pos, faces, mat, w, colours=cols or None)


# ---------------------------------------------------------------- muzzle, nostrils, smile, chin (cream and soft)
muzzle = material("muzzle", "#F4EADB", rough=0.7)
ball("muzzle", P(0, 0.762, 1.035), 0.088, muzzle, "Head", (1.08, 0.92, 0.82))
ball("chin", P(0, 0.748, 0.968), 0.056, muzzle, "Jaw", (1.12, 1.0, 0.58))
for s, m in (("L", 1), ("R", -1)):
    ball("nostril" + s, P(m * 0.040, 0.838, 1.052), 0.0135, material("dark", "#4a3b40", rough=0.55), "Head", (0.85, 0.55, 1.2))
# the smile: a thin curve on the muzzle front, corners turned up
smile = [P(x, 0.762 + 0.0805 * math.sqrt(max(0.0, 1 - (x / 0.097) ** 2)) - 0.002, 0.992 + 0.026 * (x / 0.055) ** 2) for x in [(-0.055 + 0.11 * i / 12) for i in range(13)]]
tube("smile", smile, material("lip", "#8a5a5e", rough=0.6), [{"Head": 1.0}] * 13, [0.0025 + 0.002 * math.sin(math.pi * i / 12) for i in range(13)], sides=6)

# ---------------------------------------------------------------- ears: 0.28 m leaves in two bones, pale inside, dark tips
ear_mat = material("ear", rough=0.8, vcol=True)
for s, m in (("L", 1), ("R", -1)):
    a, b, c = P(m * 0.088, 0.532, 1.228), P(m * 0.135, 0.52, 1.385), P(m * 0.178, 0.504, 1.53)
    pts, wts, rad, cols, inner, irad, iw = [], [], [], [], [], [], []
    for i in range(15):
        f = i / 14
        p = a.lerp(b, f * 2) if f < 0.5 else b.lerp(c, f * 2 - 1)
        r = 0.036 + 0.028 * math.sin(math.pi * min(1.0, f * 0.95)) if f < 0.72 else 0.056 * max(0.06, (1 - f) / 0.28) ** 0.6
        k = max(0.0, min(1.0, (f - 0.40) / 0.2))
        w = {"Ear" + s: 1 - k, "Ear" + s + "2": k}
        pts.append(p)
        rad.append(r)
        wts.append({q: v for q, v in w.items() if v > 0})
        cols.append(mix(GREY, DEEP, (f - 0.78) / 0.1))
        if 1 <= i <= 11:
            inner.append(p + P(0, r * 0.34, 0))
            irad.append(r * 0.62 * math.sin(math.pi * i / 12) ** 0.35)
            iw.append(wts[-1])
    tube("ear" + s, pts, ear_mat, wts, rad, sides=14, flat=0.42, colours=cols)
    tube("earIn" + s, inner, material("earin", "#EBCDC4", rough=0.85), iw, irad, sides=12, flat=0.22)

# ---------------------------------------------------------------- short upright mane, forelock, tail with a tuft
hair = material("hair", "#5E5661", rough=0.7)
hair.use_backface_culling = False


def strands(name, roots, length, width, droop, jitter, wts_of, mat=hair, segments=4):
    pos, faces, w = [], [], []
    for p, d in roots:
        q = p.copy()
        d = d.normalized()
        ln = length * rnd.uniform(0.75, 1.2)
        side = d.cross(Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), 0.2))).normalized()
        k = len(pos)
        wt = wts_of(p)
        for s in range(segments + 1):
            f = s / segments
            half = width * (1 - 0.8 * f) * 0.5
            pos += [q - side * half, q + side * half]
            w += [wt, wt]
            d = (d + Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1))) * jitter + Vector((0, 0, -droop))).normalized()
            q = q + d * (ln / segments)
        for s in range(segments):
            a = k + s * 2
            faces.append([a, a + 1, a + 3, a + 2])
    return make(name, pos, faces, mat, w, smooth=False)


def on_top(f, x=0.0):
    cand = [v.co for v in body.data.vertices if abs(-v.co.y - f) < 0.018 and abs(v.co.x - x) < 0.025]
    return max(cand, key=lambda c: c.z) if cand else P(x, f, 0.95)


mane = []
for i in range(650):
    f = rnd.uniform(0.24, 0.60)
    p = on_top(f) + Vector((rnd.uniform(-0.016, 0.016), 0, -0.008))
    mane.append((p, Vector((rnd.uniform(-0.15, 0.15), 0.35, 1.0))))
strands("mane", mane, 0.085, 0.012, 0.05, 0.08, lambda p: body_weights[tree.find(p)[1]])
fore = [(on_top(rnd.uniform(0.60, 0.66), rnd.uniform(-0.035, 0.035)) + Vector((0, 0, -0.008)), Vector((rnd.uniform(-0.4, 0.4), -0.6, 1.0))) for _ in range(120)]
strands("forelock", fore, 0.085, 0.01, 0.28, 0.07, lambda p: {"Head": 1.0})

tail_pts = [P(0, -0.47, 0.86), P(0, -0.54, 0.80), P(0, -0.575, 0.74), P(0, -0.595, 0.68), P(0, -0.60, 0.62), P(0, -0.605, 0.56), P(0, -0.61, 0.50)]
tail_w = [{"Hips": 0.5, "Tail1": 0.5}, {"Tail1": 1.0}, {"Tail1": 0.5, "Tail2": 0.5}, {"Tail2": 1.0}, {"Tail2": 0.5, "Tail3": 0.5}, {"Tail3": 1.0}, {"Tail3": 1.0}]
tube("tail", tail_pts, material("tailskin", "#9C98A0", rough=0.8), tail_w, [0.034, 0.028, 0.022, 0.019, 0.018, 0.017, 0.016], sides=10)
tuft = [(P(rnd.uniform(-0.016, 0.016), -0.605 + rnd.uniform(-0.016, 0.016), rnd.uniform(0.49, 0.56)), Vector((rnd.uniform(-0.4, 0.4), rnd.uniform(-0.2, 0.6), -1))) for _ in range(260)]
strands("tuft", tuft, 0.15, 0.011, 0.25, 0.08, lambda p: {"Tail3": 1.0})

# ---------------------------------------------------------------- hooves
hoof = material("hoof", "#4A4048", rough=0.4)
for s, m in (("L", 1), ("R", -1)):
    for kind, f in (("Front", 0.29), ("Rear", -0.355)):
        x = m * (0.118 if kind == "Front" else 0.122)
        tube(f"hoof{kind}{s}", [P(x, f, 0.095), P(x, f + 0.006, 0.055), P(x, f + 0.012, 0.008), P(x, f + 0.012, 0.0)], hoof,
             [{kind + "Paw" + s: 1.0}] * 4, [0.047, 0.056, 0.064, 0.058], sides=16)

path = os.path.join(os.path.abspath(out_dir), "pita65.glb")
bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", export_apply=False, export_skins=True, export_animations=False, export_yup=True)
print("BUILT pita65 tris", sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in bpy.data.objects if o.type == "MESH"), os.path.getsize(path))
