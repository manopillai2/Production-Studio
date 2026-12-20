"""Ep 63 v5 (user, 19 Dec 2026): Clover the bunny rebuilt the Jingle way: our own geometry in Blender (spheres along capsules fused by a voxel remesh, smoothed),
a real armature, a painted vertex-colour coat with a soft sheen, glossy catchlight eyes. Cute cartoon bunny for 3-5 year olds: round head ~45% of the body,
big dark eyes with two catchlights, small pink nose with a Y mouth, long soft ears (pink inside, a gentle lean + fold), plump body, cotton tail, big hind feet,
short front paws, warm tan / cream coat with a white belly and muzzle (distinct from the sheep palette). Rest pose = SITTING (feet on the ground).
usage: blender -b --python build_bunny63_j.py -- <out_dir>      Blender: Z up, the bunny faces -Y (glTF +Z). f = forward distance. 0 Meshy credits."""
import math, os, random, sys
import bmesh, bpy
from mathutils import Euler, Vector, noise
from mathutils.kdtree import KDTree

OUT = sys.argv[sys.argv.index("--") + 1]
os.makedirs(OUT, exist_ok=True)
rnd = random.Random(63)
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


def material(name, colour=None, rough=0.7, vcol=False, sheen=0.0, sheen_tint="#ffffff", coat=0.0, emit=None):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    t = m.node_tree
    b = next(n for n in t.nodes if n.type == "BSDF_PRINCIPLED")
    if colour:
        b.inputs["Base Color"].default_value = srgb(colour)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = 0.0
    if sheen:
        b.inputs["Sheen Weight"].default_value = sheen
        b.inputs["Sheen Tint"].default_value = srgb(sheen_tint)
    if coat:
        b.inputs["Coat Weight"].default_value = coat
        b.inputs["Coat Roughness"].default_value = 0.2
    if vcol:
        a = t.nodes.new("ShaderNodeVertexColor")
        a.layer_name = "col"
        t.links.new(a.outputs["Color"], b.inputs["Base Color"])
    return m


TAN, DARK, CREAM, WHITE = srgb("#cf9f6c"), srgb("#a97a4c"), srgb("#f3e3c6"), srgb("#fff9ee")
PINK = "#f4a6b4"

# ---------------------------------------------------------------- bones (sitting rest pose)
B = [("Hips", None, P(0, -0.04, 0.085), P(0, 0.02, 0.12)), ("Spine", "Hips", P(0, 0.02, 0.12), P(0, 0.07, 0.15)),
     ("Chest", "Spine", P(0, 0.07, 0.15), P(0, 0.105, 0.19)), ("Neck", "Chest", P(0, 0.105, 0.19), P(0, 0.12, 0.235)),
     ("Head", "Neck", P(0, 0.12, 0.235), P(0, 0.15, 0.30)), ("Nose", "Head", P(0, 0.205, 0.225), P(0, 0.225, 0.225)),
     ("Tail", "Hips", P(0, -0.15, 0.10), P(0, -0.19, 0.11))]
for s, m in (("L", 1), ("R", -1)):
    B += [("Lid" + s, "Head", P(m * 0.056, 0.19, 0.262), P(m * 0.056, 0.2, 0.262)),
          ("Ear" + s, "Head", P(m * 0.04, 0.10, 0.315), P(m * 0.06, 0.085, 0.40)),
          ("Ear" + s + "2", "Ear" + s, P(m * 0.06, 0.085, 0.40), P(m * 0.085, 0.05, 0.49)),
          ("FrontLeg" + s, "Chest", P(m * 0.055, 0.10, 0.165), P(m * 0.055, 0.125, 0.095)),
          ("FrontLwr" + s, "FrontLeg" + s, P(m * 0.055, 0.125, 0.095), P(m * 0.055, 0.15, 0.035)),
          ("FrontPaw" + s, "FrontLwr" + s, P(m * 0.055, 0.15, 0.035), P(m * 0.055, 0.19, 0.012)),
          ("RearUpr" + s, "Hips", P(m * 0.105, -0.06, 0.10), P(m * 0.115, 0.03, 0.065)),
          ("RearLwr" + s, "RearUpr" + s, P(m * 0.115, 0.03, 0.065), P(m * 0.105, 0.06, 0.03)),
          ("RearPaw" + s, "RearLwr" + s, P(m * 0.105, 0.06, 0.03), P(m * 0.105, 0.19, 0.014))]

# capsules (a, ra, b, rb, bone)
C = [(P(0, -0.10, 0.10), 0.115, P(0, 0.02, 0.12), 0.125, "Hips"), (P(0, 0.02, 0.12), 0.125, P(0, 0.075, 0.155), 0.105, "Spine"),
     (P(0, 0.075, 0.155), 0.105, P(0, 0.10, 0.19), 0.085, "Chest"), (P(0, 0.10, 0.19), 0.075, P(0, 0.12, 0.235), 0.07, "Neck"),
     (P(0, 0.12, 0.255), 0.115, P(0, 0.14, 0.255), 0.115, "Head"),
     (P(0, 0.19, 0.225), 0.05, P(0, 0.205, 0.22), 0.042, "Head"),               # muzzle
     (P(0.06, 0.15, 0.22), 0.055, P(-0.06, 0.15, 0.22), 0.055, "Head")]       # cheeks
for s, m in (("L", 1), ("R", -1)):
    C += [(P(m * 0.10, -0.06, 0.10), 0.085, P(m * 0.115, 0.01, 0.075), 0.07, "RearUpr" + s),     # haunch
          (P(m * 0.115, 0.01, 0.075), 0.065, P(m * 0.108, 0.05, 0.04), 0.04, "RearLwr" + s),
          (P(m * 0.105, 0.05, 0.03), 0.037, P(m * 0.105, 0.17, 0.02), 0.032, "RearPaw" + s),     # the big hind foot
          (P(m * 0.055, 0.10, 0.165), 0.042, P(m * 0.055, 0.125, 0.095), 0.034, "FrontLeg" + s),
          (P(m * 0.055, 0.125, 0.095), 0.034, P(m * 0.055, 0.15, 0.04), 0.030, "FrontLwr" + s),
          (P(m * 0.055, 0.15, 0.04), 0.030, P(m * 0.055, 0.175, 0.02), 0.031, "FrontPaw" + s)]

arm = bpy.data.armatures.new("rig")
rig = bpy.data.objects.new("rig", arm)
bpy.context.scene.collection.objects.link(rig)
bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode="EDIT")
for name, parent, head, tail in B:
    b = arm.edit_bones.new(name)
    b.head, b.tail = head, tail
    if parent:
        b.parent = arm.edit_bones[parent]
bpy.ops.object.mode_set(mode="OBJECT")

bm = bmesh.new()
for a, ra, b, rb, _ in C:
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
me = bpy.data.meshes.new("bunny")
bm.to_mesh(me)
bm.free()
body = bpy.data.objects.new("bunny_body", me)
bpy.context.scene.collection.objects.link(body)
bpy.context.view_layer.objects.active = body
body.select_set(True)
mod = body.modifiers.new("remesh", "REMESH")
mod.mode, mod.voxel_size = "VOXEL", 0.0055
bpy.ops.object.modifier_apply(modifier="remesh")
mod = body.modifiers.new("smooth", "SMOOTH")
mod.factor, mod.iterations = 0.6, 10
bpy.ops.object.modifier_apply(modifier="smooth")
seed_off = Vector((rnd.uniform(0, 50), rnd.uniform(0, 50), rnd.uniform(0, 50)))
for v in body.data.vertices:   # a soft fluff: fine grain + low tufts
    p = v.co
    n = (p - Vector((0, p.y, 0.12))).normalized()
    g = noise.noise(p * 55 + seed_off) * 0.0016 + max(0.0, noise.voronoi(p * 30 + seed_off)[0][0] * -1 + 0.6) * 0.0016
    v.co = p + n * g
for p_ in body.data.polygons:
    p_.use_smooth = True


def seg_dist(p, a, b):
    ab = b - a
    t = max(0.0, min(1.0, (p - a).dot(ab) / ab.length_squared))
    return (p - (a + ab * t)).length, t


def weights_at(p):
    d = {}
    for a, ra, b, rb, bone in C:
        dist, t = seg_dist(p, a, b)
        d[bone] = min(d.get(bone, 9), dist - (ra + (rb - ra) * t))
    best = min(d.values())
    w = {k: max(0.0, 1 - (v - best) / 0.04) ** 2 for k, v in d.items()}
    w = dict(sorted(((k, v) for k, v in w.items() if v > 0.01), key=lambda kv: -kv[1])[:3])
    tot = sum(w.values())
    return {k: v / tot for k, v in w.items()}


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


# coat colours: tan back, darker saddle/spine, cream cheeks, white belly + muzzle + chest bib, cream feet/paws
cols = []
for v in body.data.vertices:
    p = v.co
    f, z, x = -p.y, p.z, abs(p.x)
    c = mix(TAN, DARK, 0.5 * max(0.0, min(1.0, (z - 0.13) / 0.12)) * (1 if f < 0.10 else 0))        # darker over the back
    c = mix(c, CREAM, max(0.0, min(1.0, (0.095 - z) / 0.07)) * (1 if f > -0.12 else 0.3))          # belly lighter
    c = mix(c, WHITE, max(0.0, min(1.0, (0.075 - z) / 0.05)) * (1 if f > -0.1 else 0))              # white belly
    bib = max(0.0, min(1.0, (f - 0.07) / 0.04)) * max(0.0, min(1.0, (0.215 - z) / 0.05)) * max(0.0, 1 - x / 0.08)
    c = mix(c, WHITE, bib * 0.9)                                                                      # chest bib
    cheek = max(0.0, min(1.0, (f - 0.12) / 0.04)) * max(0.0, min(1.0, (x - 0.035) / 0.03)) * (1 if 0.17 < z < 0.30 else 0)
    c = mix(c, CREAM, cheek * 0.8)
    muz = max(0.0, min(1.0, (f - 0.17) / 0.025)) * max(0.0, min(1.0, 1 - (z - 0.21) / 0.05))
    c = mix(c, WHITE, muz)                                                                            # white muzzle
    c = mix(c, CREAM, max(0.0, min(1.0, (0.045 - z) / 0.03)) * max(0.0, min(1.0, (f - 0.0) / 0.05)))  # cream paws
    # a pale blaze between the eyes, a dark forehead tuft
    c = mix(c, DARK, 0.35 * max(0.0, min(1.0, (z - 0.31) / 0.03)) * (1 if f > 0.04 else 0) * max(0.0, 1 - x / 0.05))
    gr = noise.noise(p * 40 + seed_off) * 0.05
    cols.append([c[0] * (1 + gr), c[1] * (1 + gr), c[2] * (1 + gr), 1])
att = body.data.color_attributes.new(name="col", type="FLOAT_COLOR", domain="POINT")
for i, c in enumerate(cols):
    att.data[i].color = c
body.data.materials.clear()
body.data.materials.append(material("coat", rough=0.66, vcol=True, sheen=0.9, sheen_tint="#fff2dc"))
skin(body, [weights_at(v.co) for v in body.data.vertices])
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


def ball(name, centre, radius, mat, bone, scale=(1, 1, 1), rot=0.0, sub=3):
    bm2 = bmesh.new()
    bmesh.ops.create_icosphere(bm2, subdivisions=sub, radius=radius)
    eu = Euler((0, rot, 0)).to_matrix()
    pos = [Vector((v.co.x * scale[0], v.co.y * scale[1], v.co.z * scale[2])) @ eu + centre for v in bm2.verts]
    faces = [[v.index for v in f.verts] for f in bm2.faces]
    bm2.free()
    return make(name, pos, faces, mat, [{bone: 1.0}] * len(pos))


def tube(name, pts, mat, wts, sides=6, radii=None, radius=0.01):
    pos, faces, w = [], [], []
    n = len(pts)
    for i, p in enumerate(pts):
        t = (pts[min(i + 1, n - 1)] - pts[i - 1 if i else 0]).normalized()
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
    for i in range(n - 1):
        for s in range(sides):
            a, b = i * sides + s, i * sides + (s + 1) % sides
            c, d = (i + 1) * sides + (s + 1) % sides, (i + 1) * sides + s
            faces.append([a, b, c, d])
    return make(name, pos, faces, mat, w)


def ear(name, m, mat, inner, bone, tipbone, inset):
    """a long soft ear: rings of a flattened ellipse along a curved spine (leans out and back, the tip folds forward and over), wide at 1/3, rounded tip"""
    N, S = 14, 14
    spine = []
    for i in range(N + 1):
        u = i / N
        spine.append(P(m * (0.04 + 0.05 * u + 0.02 * u * u), 0.10 - 0.05 * u - 0.045 * u * u, 0.315 + 0.17 * u - 0.02 * u * u))
    pos, faces, w = [], [], []
    for i, p in enumerate(spine):
        u = i / N
        t = (spine[min(i + 1, N)] - spine[max(i - 1, 0)]).normalized()
        side = Vector((1, 0, 0)).cross(t).cross(t).normalized() if False else Vector((m, 0, 0))
        side = (side - t * side.dot(t)).normalized()
        thick = t.cross(side).normalized()
        wd = 0.050 * (math.sin(math.pi * min(1.0, 0.18 + 0.82 * u)) ** 0.5) * (0.88 if u < 0.15 else 1.0) * (1 - max(0.0, u - 0.8) * 1.6 if u > 0.8 else 1.0)
        wd = max(0.004, wd) if i < N else 0.003
        th = (0.016 if not inset else 0.0105) * (1 - 0.35 * u)
        for s in range(S):
            a = 2 * math.pi * s / S
            q = p + side * math.cos(a) * wd + thick * math.sin(a) * th
            if inset:
                q = q + thick * (-m * 0 + 0.0) + (t.cross(side).normalized()) * 0.0
            pos.append(q)
            k = max(0.0, min(1.0, (u - 0.42) / 0.3))
            w.append({bone: 1 - k, tipbone: k} if k < 1 else {tipbone: 1.0})
    for i in range(N):
        for s in range(S):
            a, b = i * S + s, i * S + (s + 1) % S
            c, d = (i + 1) * S + (s + 1) % S, (i + 1) * S + s
            faces.append([a, b, c, d])
    return make(name, pos, faces, mat, w)


earm = material("ear", None, rough=0.7, vcol=False, sheen=0.7, sheen_tint="#fff2dc")
earm.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = srgb("#cf9f6c")
earin = material("earin", PINK, rough=0.6, sheen=0.6, sheen_tint="#ffe0e6")
for s, m in (("L", 1), ("R", -1)):
    ear("ear" + s, m, earm, False, "Ear" + s, "Ear" + s + "2", False)
    e2 = ear("earin" + s, m, earin, True, "Ear" + s, "Ear" + s + "2", True)
    # the pink inner sits on the front face of the ear: nudge forward (toward the face, -thickness) a hair
    for v in e2.data.vertices:
        v.co += Vector((-m * 0.0, -0.0075, 0.0))

# eyes: big dark glossy, two catchlights, soft lid (scaled by the engine for blinks)
ER = 0.034
for s, m in (("L", 1), ("R", -1)):
    co, _, _ = tree.find(P(m * 0.050, 0.176, 0.258))
    d = Vector((m * 0.45, -0.85, 0.12)).normalized()
    c = co - d * ER * 0.75
    ball("white" + s, c, ER * 0.80, material("white" + s, "#f6f1e8", rough=0.2), "Head", (0.9, 1.0, 1.0))
    ball("iris" + s, c + d * ER * 0.20, ER * 0.90, material("iris" + s, "#2b160c", rough=0.04, coat=1.0), "Head")
    ball("pupil" + s, c + d * ER * 0.52, ER * 0.70, material("pupil" + s, "#030202", rough=0.04, coat=1.0), "Head")
    ball("glint" + s, c + d * ER * 1.12 + Vector((-m * ER * 0.10, 0, ER * 0.42)), ER * 0.30, material("glint" + s, "#ffffff", rough=0.1), "Head", sub=2)
    ball("glint2" + s, c + d * ER * 1.13 + Vector((m * ER * 0.30, 0, -ER * 0.32)), ER * 0.14, material("glint2" + s, "#ffffff", rough=0.1), "Head", sub=2)
    ball("lid" + s, c + d * ER * 0.05, ER * 1.12, material("lid" + s, "#d9ac78", rough=0.6), "Lid" + s, (1.0, 0.95, 1.0))

# nose + Y mouth + whiskers (on the Nose bone: they twitch with it)
nco, _, _ = tree.find(P(0, 0.215, 0.224))
nmat = material("nosemat", "#f08fa4", rough=0.3, coat=0.7)
ball("nose", nco + Vector((0, -0.004, 0.012)), 0.0125, nmat, "Nose", (1.2, 0.8, 0.85))
line = material("mouthline", "#7a4a3e", rough=0.6)
p0 = nco + Vector((0, -0.006, -0.002))
tube("philtrum", [p0, p0 + Vector((0, -0.002, -0.011))], line, [{"Nose": 1.0}] * 2, sides=5, radius=0.0014)
for m in (1, -1):
    tube(f"mouth{m}", [p0 + Vector((0, -0.002, -0.011)), p0 + Vector((m * 0.007, -0.0, -0.016)), p0 + Vector((m * 0.014, 0.004, -0.014)), p0 + Vector((m * 0.019, 0.01, -0.008))], line, [{"Nose": 1.0}] * 4, sides=5, radius=0.0012)
wh = material("whisker", "#fffaf0", rough=0.5)
for m in (1, -1):
    for k, (dz, up) in enumerate(((0.006, 0.012), (0.0, 0.0), (-0.006, -0.012))):
        base = nco + Vector((m * 0.018, 0.0, dz - 0.002))
        tube(f"wh{m}{k}", [base, base + Vector((m * 0.03, -0.014, up * 0.7 + 0.003)), base + Vector((m * 0.06, -0.012, up * 1.4 + 0.0))], wh, [{"Nose": 1.0}] * 3, sides=4, radii=[0.0012, 0.0009, 0.0004])

# cotton tail + cheek fur tufts + forehead tuft
cot = material("cotton", "#fffaf0", rough=0.85, sheen=1.0, sheen_tint="#ffffff")
for k in range(9):
    d = Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 0.2), rnd.uniform(-0.3, 1))).normalized()
    ball(f"cot{k}", P(0, -0.165, 0.105) + d * 0.022, 0.026, cot, "Tail", sub=2)
ball("tail", P(0, -0.165, 0.105), 0.040, cot, "Tail")
tuft = material("tuft", "#f3e3c6", rough=0.8, sheen=1.0, sheen_tint="#ffffff")
for s, m in (("L", 1), ("R", -1)):
    for k, (dz, df) in enumerate(((0.0, 0.0), (-0.016, -0.01), (0.014, -0.006))):
        ball(f"cheek{s}{k}", P(m * 0.092, 0.158 + df, 0.21 + dz), 0.021, tuft, "Head", (0.8, 1.3, 0.8), rot=m * 0.5, sub=2)
for k, dx in enumerate((-0.012, 0.0, 0.012)):
    ball(f"fore{k}", P(dx, 0.155, 0.357), 0.014, material(f"fore{k}", "#b5845a", rough=0.8, sheen=0.8), "Head", (0.8, 1.2, 1.4), rot=dx * 10, sub=2)

glb = os.path.join(os.path.abspath(OUT), "bunny.glb")
bpy.ops.export_scene.gltf(filepath=glb, export_format="GLB", export_apply=False, export_skins=True, export_animations=False, export_yup=True)
zmax = max((o.matrix_world @ Vector(c)).z for o in bpy.data.objects if o.type == "MESH" for c in o.bound_box)
print("BUILT bunny tris", sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in bpy.data.objects if o.type == "MESH"), "top", round(zmax, 4))
if os.environ.get("PREVIEW"):
    sc = bpy.context.scene
    sc.render.engine = "BLENDER_EEVEE" if "BLENDER_EEVEE" in [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items] else "CYCLES"
    sc.render.resolution_x, sc.render.resolution_y = 760, 760
    w = bpy.data.worlds.new("w")
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (0.78, 0.84, 0.92, 1)
    w.node_tree.nodes["Background"].inputs[1].default_value = 1.1
    sc.world = w
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    sc.collection.objects.link(cam)
    mid = Vector((0, -0.08, 0.24))
    sc.view_settings.view_transform = "Standard"
    sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN"))
    sun.data.energy = 3.0
    sun.rotation_euler = (0.9, 0.2, 0.6)
    sc.collection.objects.link(sun)
    for name, ang in (("3q", -0.7), ("side", -1.5708), ("front", 0.25)):
        cam.location = mid + Vector((math.sin(ang), -math.cos(ang), 0.1)) * 1.3
        cam.rotation_euler = (mid - cam.location).to_track_quat("-Z", "Y").to_euler()
        cam.data.angle = 0.6
        sc.camera = cam
        sc.render.filepath = os.path.join(os.environ["PREVIEW"], f"bunny_{name}.png")
        bpy.ops.render.render(write_still=True)
