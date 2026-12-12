"""Bramble, the dark bay cob (all our own geometry). usage: blender -b --python build_horse.py -- <out_dir>
Bone names match the engine's four-legged posing (Hips, Spine, Chest, Neck, Head, Ear, Tail, Front/Rear legs).
Blender: Z up, the horse faces -Y (glTF: faces +Z). f = forward distance."""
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
rnd = random.Random(4)
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o, do_unlink=True)


def P(x, f, z):
    return Vector((x, -f, z))


def srgb(h):
    v = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in v] + [1.0]


# ---------------------------------------------------------------- skeleton
BONES = [("Hips", None, P(0, -0.55, 1.22), P(0, -0.20, 1.22)),
         ("Spine", "Hips", P(0, -0.20, 1.22), P(0, 0.25, 1.22)),
         ("Chest", "Spine", P(0, 0.25, 1.22), P(0, 0.58, 1.30)),
         ("Neck", "Chest", P(0, 0.58, 1.30), P(0, 0.98, 1.84)),
         ("Head", "Neck", P(0, 0.98, 1.84), P(0, 1.36, 1.55))]
for s, m in (("L", 1), ("R", -1)):
    BONES += [("Ear" + s, "Head", P(m * 0.085, 0.99, 1.97), P(m * 0.11, 0.98, 2.13)),
              ("FrontLeg" + s, "Chest", P(m * 0.19, 0.50, 1.02), P(m * 0.19, 0.55, 0.56)),
              ("FrontLwr" + s, "FrontLeg" + s, P(m * 0.19, 0.55, 0.56), P(m * 0.19, 0.55, 0.15)),
              ("FrontPaw" + s, "FrontLwr" + s, P(m * 0.19, 0.55, 0.15), P(m * 0.19, 0.64, 0.04)),
              ("RearUpr" + s, "Hips", P(m * 0.20, -0.58, 1.08), P(m * 0.20, -0.74, 0.60)),
              ("RearLwr" + s, "RearUpr" + s, P(m * 0.20, -0.74, 0.60), P(m * 0.20, -0.64, 0.15)),
              ("RearPaw" + s, "RearLwr" + s, P(m * 0.20, -0.64, 0.15), P(m * 0.20, -0.55, 0.04))]
BONES += [("Tail1", "Hips", P(0, -0.82, 1.38), P(0, -0.98, 1.34)),
          ("Tail2", "Tail1", P(0, -0.98, 1.34), P(0, -1.08, 1.20))]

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

# ---------------------------------------------------------------- body: capsules of spheres, fused by remeshing
CAPS = [  # (a, ra, b, rb, bone)
    (P(0, -0.58, 1.18), 0.37, P(0, -0.30, 1.13), 0.385, "Hips"),
    (P(0, -0.30, 1.12), 0.385, P(0, 0.18, 1.09), 0.375, "Spine"),
    (P(0, 0.18, 1.11), 0.375, P(0, 0.50, 1.16), 0.35, "Chest"),
    (P(0.07, -0.66, 1.27), 0.25, P(-0.07, -0.66, 1.27), 0.25, "Hips"),
    (P(0, 0.30, 1.33), 0.17, P(0, 0.50, 1.40), 0.16, "Chest"),
    (P(0, 0.50, 1.27), 0.29, P(0, 0.76, 1.56), 0.225, "Neck"),
    (P(0, 0.76, 1.56), 0.225, P(0, 0.98, 1.82), 0.15, "Neck"),
    (P(0, 0.98, 1.85), 0.135, P(0, 1.14, 1.76), 0.125, "Head"),
    (P(0, 1.14, 1.76), 0.12, P(0, 1.34, 1.57), 0.082, "Head"),
    (P(0, 1.06, 1.76), 0.125, P(0, 1.14, 1.66), 0.095, "Head"),
]
for s, m in (("L", 1), ("R", -1)):
    CAPS += [(P(m * 0.17, 0.47, 1.12), 0.155, P(m * 0.19, 0.54, 0.80), 0.092, "FrontLeg" + s),
             (P(m * 0.19, 0.54, 0.80), 0.088, P(m * 0.19, 0.55, 0.56), 0.068, "FrontLeg" + s),
             (P(m * 0.19, 0.55, 0.56), 0.062, P(m * 0.19, 0.55, 0.24), 0.052, "FrontLwr" + s),
             (P(m * 0.19, 0.55, 0.24), 0.056, P(m * 0.19, 0.57, 0.12), 0.080, "FrontLwr" + s),
             (P(m * 0.17, -0.58, 1.12), 0.215, P(m * 0.20, -0.73, 0.78), 0.11, "RearUpr" + s),
             (P(m * 0.20, -0.73, 0.78), 0.10, P(m * 0.20, -0.74, 0.60), 0.072, "RearUpr" + s),
             (P(m * 0.20, -0.74, 0.60), 0.068, P(m * 0.20, -0.65, 0.24), 0.054, "RearLwr" + s),
             (P(m * 0.20, -0.65, 0.24), 0.058, P(m * 0.20, -0.62, 0.12), 0.082, "RearLwr" + s)]

bm = bmesh.new()
for a, ra, b, rb, _ in CAPS:
    n = max(2, int((b - a).length / (min(ra, rb) * 0.28)) + 1)
    for i in range(n + 1):
        f = i / n
        tmp = bmesh.new()
        bmesh.ops.create_icosphere(tmp, subdivisions=2, radius=ra + (rb - ra) * f)
        bmesh.ops.translate(tmp, verts=tmp.verts, vec=a.lerp(b, f))
        me = bpy.data.meshes.new("t")
        tmp.to_mesh(me)
        tmp.free()
        bm.from_mesh(me)
        bpy.data.meshes.remove(me)
me = bpy.data.meshes.new("horse")
bm.to_mesh(me)
bm.free()
body = bpy.data.objects.new("horse_body", me)
bpy.context.scene.collection.objects.link(body)
bpy.context.view_layer.objects.active = body
body.select_set(True)
mod = body.modifiers.new("remesh", "REMESH")
mod.mode, mod.voxel_size = "VOXEL", 0.022
bpy.ops.object.modifier_apply(modifier="remesh")
mod = body.modifiers.new("smooth", "SMOOTH")
mod.factor, mod.iterations = 0.6, 14
bpy.ops.object.modifier_apply(modifier="smooth")
mod = body.modifiers.new("decimate", "DECIMATE")
mod.ratio = 0.35
bpy.ops.object.modifier_apply(modifier="decimate")
for p in body.data.polygons:
    p.use_smooth = True


def seg_dist(p, a, b):
    ab = b - a
    t = max(0.0, min(1.0, (p - a).dot(ab) / ab.length_squared))
    return (p - (a + ab * t)).length, t


def weights_at(p):
    """Distance measured from each capsule's surface; blend the nearest bones."""
    d = {}
    for a, ra, b, rb, bone in CAPS:
        dist, t = seg_dist(p, a, b)
        s = dist - (ra + (rb - ra) * t)
        d[bone] = min(d.get(bone, 9), s)
    best = min(d.values())
    w = {k: max(0.0, 1 - (v - best) / 0.09) ** 2 for k, v in d.items()}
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


def material(name, colour=None, rough=0.7, metal=0.0, vcol=False, sheen=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    t = m.node_tree
    b = next(n for n in t.nodes if n.type == "BSDF_PRINCIPLED")
    if colour:
        b.inputs["Base Color"].default_value = srgb(colour)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if sheen:
        b.inputs["Sheen Weight"].default_value = sheen
        b.inputs["Sheen Tint"].default_value = srgb("#c08a6a")
    if vcol:
        a = t.nodes.new("ShaderNodeVertexColor")
        a.layer_name = "col"
        t.links.new(a.outputs["Color"], b.inputs["Base Color"])
    return m


def mix(a, b, f):
    return [a[i] * (1 - f) + b[i] * f for i in range(4)]


BAY, DARK, STAR, MUZZLE = srgb("#A8512A"), srgb("#17110f"), srgb("#F4F0E8"), srgb("#6b4a42")
colours = []
for v in body.data.vertices:
    p = v.co
    f, z = -p.y, p.z
    grain = noise.noise(p * 7) * 0.12 + noise.noise(p * 31) * 0.06
    c = [BAY[0] * (1 + grain), BAY[1] * (1 + grain), BAY[2] * (1 + grain), 1]
    c = mix(c, DARK, max(0.0, min(1.0, (0.72 - z) / 0.22)))                        # black legs
    c = mix(c, MUZZLE, max(0.0, min(1.0, (f - 1.24) / 0.09)) * (1 if z > 1.2 else 0))  # dark muzzle
    blaze = 0.030 + max(0.0, 1 - ((f - 1.13) / 0.09) ** 2) * 0.034                    # white star and blaze
    if f > 1.04 and z > 1.62 and abs(p.x) < blaze:
        c = mix(c, STAR, min(1.0, (blaze - abs(p.x)) / 0.012) * min(1.0, (f - 1.04) / 0.05))
    colours.append(c)
att = body.data.color_attributes.new(name="col", type="FLOAT_COLOR", domain="POINT")
for i, c in enumerate(colours):
    att.data[i].color = c
body.data.materials.clear()
body.data.materials.append(material("coat", rough=0.55, vcol=True, sheen=0.35))
body_weights = [weights_at(v.co) for v in body.data.vertices]
skin(body, body_weights)
tree = KDTree(len(body.data.vertices))
for i, v in enumerate(body.data.vertices):
    tree.insert(v.co, i)
tree.balance()


def make(name, pos, faces, mat, wts, smooth=True):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(p) for p in pos], [], faces)
    me.update()
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
    me.materials.append(mat)
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    skin(o, wts)
    return o


def tube(name, pts, radius, mat, wts, closed=False, sides=8, radii=None):
    pos, faces, w = [], [], []
    n = len(pts)
    for i, p in enumerate(pts):
        t = (pts[(i + 1) % n if closed else min(i + 1, n - 1)] - pts[i - 1 if (closed or i) else 0]).normalized()
        u = t.orthogonal().normalized()
        if i:
            prev = pos[-sides] - pts[i - 1]
            u = (prev - t * prev.dot(t)).normalized()
        v = t.cross(u)
        r = radii[i] if radii else radius
        for s in range(sides):
            a = 2 * math.pi * s / sides
            pos.append(p + (u * math.cos(a) + v * math.sin(a)) * r)
            w.append(wts[i])
    for i in range(n if closed else n - 1):
        for s in range(sides):
            a, b = i * sides + s, i * sides + (s + 1) % sides
            c, d = ((i + 1) % n) * sides + (s + 1) % sides, ((i + 1) % n) * sides + s
            faces.append([a, b, c, d])
    return make(name, pos, faces, mat, w)


def ball(name, centre, radius, mat, bone, scale=(1, 1, 1)):
    bm2 = bmesh.new()
    bmesh.ops.create_icosphere(bm2, subdivisions=3, radius=radius)
    bm2.verts.index_update()
    pos = [Vector((v.co.x * scale[0], v.co.y * scale[1], v.co.z * scale[2])) + centre for v in bm2.verts]
    faces = [[v.index for v in f.verts] for f in bm2.faces]
    bm2.free()
    return make(name, pos, faces, mat, [{bone: 1.0}] * len(pos))


# hooves, eyes, nostrils, ears
hoof = material("hoof", "#1b1512", rough=0.35)
for s, m in (("L", 1), ("R", -1)):
    for kind, f in (("Front", 0.575), ("Rear", -0.615)):
        x = m * (0.19 if kind == "Front" else 0.20)
        tube(f"hoof{kind}{s}", [P(x, f, 0.135), P(x, f + 0.008, 0.07), P(x, f + 0.018, 0.005), P(x, f + 0.018, 0.0)], 0, hoof,
             [{kind + "Paw" + s: 1.0}] * 4, sides=16, radii=[0.068, 0.084, 0.098, 0.004])
    ball("white" + s, P(m * 0.108, 1.118, 1.806), 0.043, material("white" + s, "#f6f3ee", rough=0.25), "Head", (0.85, 1.0, 1.1))
    ball("eye" + s, P(m * 0.131, 1.124, 1.804), 0.029, material("eye" + s, "#241208", rough=0.04), "Head")
    ball("glint" + s, P(m * 0.158, 1.134, 1.818), 0.008, material("glint" + s, "#ffffff", rough=0.2), "Head")
    ball("lid" + s, P(m * 0.108, 1.112, 1.848), 0.044, material("lid" + s, "#5a2b16", rough=0.7), "Head", (1.05, 1.2, 0.4))
    for k in range(5):
        a = P(m * (0.140 + k * 0.001), 1.095 + k * 0.014, 1.846)
        tube(f"lash{s}{k}", [a, a + Vector((m * 0.022, -0.004 * k, 0.012))], 0.0035, material(f"lashm{s}{k}", "#17110f", rough=0.6), [{"Head": 1.0}] * 2, sides=5)
    ball("nostril" + s, P(m * 0.047, 1.395, 1.575), 0.022, material("nostril" + s, "#120b09", rough=0.5), "Head", (0.8, 0.6, 1.2))
    tube("ear" + s, [P(m * 0.082, 0.99, 1.945), P(m * 0.098, 0.992, 2.015), P(m * 0.108, 0.985, 2.075), P(m * 0.113, 0.98, 2.115)], 0,
         material("earmat" + s, "#4a2a1c", rough=0.7), [{"Ear" + s: 1.0}] * 4, sides=10, radii=[0.045, 0.040, 0.024, 0.003])

# mane, forelock, bobtail and feathering: flat strands
hair = material("black_hair", "#100c0b", rough=0.5)
hair.use_backface_culling = False


def strands(name, roots, length, width, droop, jitter, wts_of, segments=5):
    pos, faces, w = [], [], []
    for p, d in roots:
        q = p.copy()
        d = d.normalized()
        ln = length * rnd.uniform(0.7, 1.2)
        side = d.cross(Vector((0, 1, 0.2))).normalized()
        k = len(pos)
        wt = wts_of(p)
        for s in range(segments + 1):
            f = s / segments
            half = width * (1 - 0.85 * f) * 0.5
            pos += [q - side * half, q + side * half]
            w += [wt, wt]
            d = (d + Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1))) * jitter + Vector((0, 0, -droop))).normalized()
            q = q + d * (ln / segments)
        for s in range(segments):
            a = k + s * 2
            faces.append([a, a + 1, a + 3, a + 2])
    return make(name, pos, faces, hair, w, smooth=False)


def surface_weights(p):
    return body_weights[tree.find(p)[1]]


def on_top(f, lo=0.4, hi=2.3, x=0.0):
    """Highest body point near (x, f): where the mane grows."""
    cand = [v.co for v in body.data.vertices if abs(-v.co.y - f) < 0.03 and abs(v.co.x - x) < 0.04 and lo < v.co.z < hi]
    return max(cand, key=lambda c: c.z) if cand else P(x, f, 1.5)


mane = []
for i in range(1500):
    f = rnd.uniform(0.34, 0.99)
    p = on_top(f) + Vector((rnd.uniform(-0.025, 0.025), 0, rnd.uniform(-0.02, 0.005)))
    mane.append((p, Vector((1.0, 0.35, 0.35))))
strands("mane", mane, 0.36, 0.019, 0.5, 0.09, surface_weights)
fore = [(on_top(rnd.uniform(0.99, 1.04)) + Vector((rnd.uniform(-0.04, 0.04), 0, -0.01)), Vector((rnd.uniform(-0.3, 0.3), -1, 0.3))) for _ in range(160)]
strands("forelock", fore, 0.17, 0.01, 0.4, 0.06, lambda p: {"Head": 1.0})
tail = []
for i in range(1100):
    f = rnd.random()
    p = P(rnd.uniform(-0.05, 0.05), -0.86 - 0.16 * f, 1.40 - 0.13 * f * f + rnd.uniform(-0.04, 0.03))
    tail.append((p, Vector((rnd.uniform(-0.25, 0.25), 0.7, rnd.uniform(-0.6, 0.15)))))
strands("bobtail", tail, 0.27, 0.011, 0.35, 0.05, lambda p: {"Tail1": 1.0} if -p.y > -0.97 else {"Tail2": 1.0})
for s, m in (("L", 1), ("R", -1)):
    for kind, f in (("Front", 0.56), ("Rear", -0.63)):
        x = m * (0.19 if kind == "Front" else 0.20)
        roots = []
        for i in range(150):
            a = rnd.uniform(0, 2 * math.pi)
            roots.append((P(x + math.cos(a) * 0.06, f + math.sin(a) * 0.06, rnd.uniform(0.13, 0.22)), Vector((math.cos(a) * 0.45, -math.sin(a) * 0.45, -1))))
        strands(f"feather{kind}{s}", roots, 0.11, 0.012, 0.15, 0.07, lambda p, k=kind, s=s: {k + "Paw" + s: 0.5, k + "Lwr" + s: 0.5}, segments=3)

# ---------------------------------------------------------------- harness: black leather, nickel, sleigh bells
leather = material("harness", "#C8102E", rough=0.4)
nickel = material("nickel", "#E9BE45", rough=0.24, metal=1.0)
from mathutils.bvhtree import BVHTree
bvh = BVHTree.FromObject(body, bpy.context.evaluated_depsgraph_get())


def girdle(name, centre, axis, radius, mat, grow=0.012, count=48, reach=0.8):
    """A strap wrapped round the body in the plane through centre with normal axis."""
    axis = axis.normalized()
    u = axis.orthogonal().normalized()
    v = axis.cross(u)
    pts = []
    for k in range(count):
        a = 2 * math.pi * k / count
        d = u * math.cos(a) + v * math.sin(a)
        hit = bvh.ray_cast(centre + d * reach, -d)
        p = hit[0] if hit[0] is not None else centre + d * 0.3
        pts.append(p + d * grow)
    for _ in range(3):
        pts = [pts[i] * 0.5 + (pts[i - 1] + pts[(i + 1) % count]) * 0.25 for i in range(count)]
    tube(name, pts, radius, mat, [surface_weights(p) for p in pts], closed=True, sides=8)
    return pts


girth = girdle("girth", P(0, 0.17, 1.12), P(0, 1, 0), 0.022, leather)
girdle("crupper", P(0, -0.62, 1.20), P(0, 1, 0.1), 0.013, leather)
collar = girdle("collar", P(0, 0.60, 1.36), P(0, 0.55, 0.62), 0.034, leather, grow=0.022, reach=0.45)
for k in range(12):  # twelve bells along the girth strap
    a = int(len(girth) * (0.04 + k / 13.0)) % len(girth)
    p = girth[a]
    out = Vector((p.x, 0, p.z - 1.12)).normalized()
    ball(f"bell{k}", p + out * 0.042, 0.038, nickel, max(surface_weights(p), key=surface_weights(p).get))
for k, x in enumerate((-0.12, 0.0, 0.12)):  # bells on the bobtail strap
    p = on_top(-0.62, x=x)
    ball(f"tailbell{k}", p + Vector((0, 0, 0.052)), 0.04, nickel, "Hips")
for s, m in (("L", 1), ("R", -1)):
    ball("hame" + s, P(m * 0.215, 0.66, 1.50), 0.03, nickel, "Neck")
    cheek = [P(m * 0.14, 1.02, 1.93), P(m * 0.135, 1.10, 1.80), P(m * 0.108, 1.23, 1.66), P(m * 0.09, 1.30, 1.58)]
    tube("cheek" + s, cheek, 0.011, leather, [{"Head": 1.0}] * 4, sides=6)
    ball("ring" + s, cheek[-1], 0.018, nickel, "Head")
girdle("noseband", P(0, 1.27, 1.63), P(0, 1, -0.72), 0.011, leather, grow=0.006, count=32, reach=0.2)
girdle("browband", P(0, 1.03, 1.88), P(0, 1, -0.72), 0.010, leather, grow=0.006, count=32, reach=0.2)

# a holly sprig and a red bow on the bridle
holly = material("holly", "#1f7a3e", rough=0.5)
for s, m in (("L", 1), ("R", -1)):
    c0 = P(m * 0.145, 1.03, 1.93)
    for k, (dx, dz) in enumerate(((0.0, 0.055), (0.05, 0.02), (-0.05, 0.02))):
        ball(f"leaf{s}{k}", c0 + Vector((m * 0.004, -dx, dz)), 0.034, holly, "Head", (0.28, 1.35, 0.7))
    for k, side in enumerate((-1, 1)):
        ball(f"bow{s}{k}", c0 + Vector((m * 0.012, side * 0.035, -0.012)), 0.032, leather, "Head", (0.4, 1.25, 0.8))
    ball("knot" + s, c0 + Vector((m * 0.024, 0, -0.008)), 0.018, nickel, "Head")

bpy.ops.export_scene.gltf(filepath=os.path.join(os.path.abspath(out_dir), "bramble.glb"), export_format="GLB",
                          export_apply=False, export_skins=True, export_animations=False, export_yup=True)
print("BUILT bramble tris", sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in bpy.data.objects if o.type == "MESH"))
