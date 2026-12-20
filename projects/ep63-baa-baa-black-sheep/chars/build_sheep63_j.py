"""Ep 63 v4 (user, 19 Dec 2026): Berry, the white ewes and the lamb built the way the Jingle Bells horse / ep 62 farm animals were:
spheres along capsules fused by a voxel remesh, smoothed, curly wool lumps (voronoi clumps) with real depth, a painted vertex-colour coat with a soft sheen,
real glossy eyes with catchlights, skinned to the Jingle Quad rig (Hips Spine Chest Neck Head Jaw Ear* Front/Rear legs Tail*), so Sheep63Animal.js poses them like Bramble.
Ideas copied from ep 62 build_farm62.py (ewe). Cute proportions of the v1-v3 sheep: big round head, big glinting eyes, pink nose and inner ears, short sturdy legs, black hooves.
usage: blender -b --python build_sheep63_j.py -- <species> <out_dir>      species: berry ewe lamb
Blender: Z up, the animal faces -Y (glTF: +Z). f = forward distance. Our own geometry, 0 Meshy credits."""
import math
import os
import random
import sys

import bmesh
import bpy
from mathutils import Euler, Vector, noise
from mathutils.kdtree import KDTree

SPECIES, OUT = sys.argv[sys.argv.index("--") + 1], sys.argv[sys.argv.index("--") + 2]
os.makedirs(OUT, exist_ok=True)
rnd = random.Random(sum(map(ord, SPECIES)) * 7)
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o, do_unlink=True)

LAMB = SPECIES == "lamb"
HK = 1.14 if LAMB else 1.0          # head size factor (the lamb's head is bigger for its body)
BK = 0.93 if LAMB else 1.0          # trunk radius factor
FLUFF = 1.35 if LAMB else 1.0       # wool lump amplitude


def P(x, f, z):
    """f is in the 'old frame' of the first draft; the trunk is shortened (f * 0.8 up to 0.36, shifted after) so the big head sits close to the shoulders"""
    f = f * 0.8 if f <= 0.36 else f - 0.072
    return Vector((x, -f, z))


def fold(f):
    """a real forward distance back to the old frame (for the wool / colour masks)"""
    return f / 0.8 if f <= 0.288 else f + 0.072


def srgb(h):
    v = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in v] + [1.0]


def mix(a, b, f):
    f = max(0.0, min(1.0, f))
    return [a[i] * (1 - f) + b[i] * f for i in range(4)]


def material(name, colour=None, rough=0.7, metal=0.0, vcol=False, sheen=0.0, sheen_tint="#ffffff", coat=0.0, spec=0.5):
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
        b.inputs["Sheen Tint"].default_value = srgb(sheen_tint)
    if coat:
        b.inputs["Coat Weight"].default_value = coat
        b.inputs["Coat Roughness"].default_value = 0.25
    if vcol:
        a = t.nodes.new("ShaderNodeVertexColor")
        a.layer_name = "col"
        t.links.new(a.outputs["Color"], b.inputs["Base Color"])
    return m


# ================================================================ colours (user: Berry warm charcoal #62504f family, ewes creamy white)
COATS = {
    "berry": dict(wool="#3a3030", deep="#1d1818", tip="#6a5a5a", face="#4a3b38", leg="#3e3330", muzzle="#5a4743", nose="#e58f9c", sheen="#8a8088"),
    "ewe": dict(wool="#f1e9d6", deep="#d9cdb6", tip="#fffaee", face="#e9d3c8", leg="#e9d3c8", muzzle="#e3c6bc", nose="#f08fa0", sheen="#ffffff"),
    "lamb": dict(wool="#f7f0e0", deep="#e2d6bf", tip="#ffffff", face="#e9d3c8", leg="#e6d0c4", muzzle="#e3c6bc", nose="#f08fa0", sheen="#ffffff"),
}[SPECIES]
EARIN = "#f4a6b4"

# ================================================================ bones and capsules (all in P(x, f, z))
B = [("Hips", None, P(0, -0.34, 0.46), P(0, -0.12, 0.46)), ("Spine", "Hips", P(0, -0.12, 0.46), P(0, 0.14, 0.46)),
     ("Chest", "Spine", P(0, 0.14, 0.46), P(0, 0.32, 0.48)), ("Neck", "Chest", P(0, 0.32, 0.48), P(0, 0.52, 0.57)),
     ("Head", "Neck", P(0, 0.52, 0.57), P(0, 0.70, 0.58)), ("Jaw", "Head", P(0, 0.72, 0.53), P(0, 0.82, 0.50)),
     ("Tail1", "Hips", P(0, -0.38, 0.50), P(0, -0.44, 0.45)), ("Tail2", "Tail1", P(0, -0.44, 0.45), P(0, -0.47, 0.38))]
for s, m in (("L", 1), ("R", -1)):
    B.append(("Lid" + s, "Head", P(m * 0.095, 0.72, 0.625), P(m * 0.095, 0.73, 0.625)))   # eyelid: scaled 0 (open) .. 1 (closed) by the engine
    B.append(("Ear" + s, "Head", P(m * 0.10, 0.60, 0.68), P(m * 0.26, 0.58, 0.62)))
FZ = (0.38, 0.22, 0.07, 0.02)   # front leg: shoulder, knee, ankle, hoof end z
RZ = (0.40, 0.23, 0.08, 0.02)
FX, FF, RX, RF = 0.135, 0.27, 0.14, -0.30
for s, m in (("L", 1), ("R", -1)):
    B += [("FrontLeg" + s, "Chest", P(m * FX, FF, FZ[0]), P(m * FX, FF + 0.03, FZ[1])),
          ("FrontLwr" + s, "FrontLeg" + s, P(m * FX, FF + 0.03, FZ[1]), P(m * FX, FF + 0.03, FZ[2])),
          ("FrontPaw" + s, "FrontLwr" + s, P(m * FX, FF + 0.03, FZ[2]), P(m * FX, FF + 0.07, FZ[3])),
          ("RearUpr" + s, "Hips", P(m * RX, RF, RZ[0]), P(m * RX, RF - 0.11, RZ[1])),
          ("RearLwr" + s, "RearUpr" + s, P(m * RX, RF - 0.11, RZ[1]), P(m * RX, RF - 0.05, RZ[2])),
          ("RearPaw" + s, "RearLwr" + s, P(m * RX, RF - 0.05, RZ[2]), P(m * RX, RF, RZ[3]))]

hr = 0.14 * HK
C = [(P(0, -0.34, 0.45), 0.25 * BK, P(0, -0.04, 0.46), 0.27 * BK, "Hips"), (P(0, -0.04, 0.46), 0.27 * BK, P(0, 0.22, 0.47), 0.26 * BK, "Spine"),
     (P(0, 0.22, 0.47), 0.26 * BK, P(0, 0.36, 0.49), 0.21 * BK, "Chest"),
     (P(0, 0.34, 0.49), 0.20 * BK, P(0, 0.52, 0.58), 0.175, "Neck"),
     (P(0, 0.63, 0.61), hr, P(0, 0.72, 0.585), hr * 0.90, "Head"), (P(0, 0.70, 0.585), hr * 0.80, P(0, 0.755, 0.555), hr * 0.58, "Head"),
     (P(0.06, 0.66, 0.58), hr * 0.78, P(-0.06, 0.66, 0.58), hr * 0.78, "Head")]
for s, m in (("L", 1), ("R", -1)):
    C += [(P(m * 0.12, 0.25, 0.40), 0.11, P(m * FX, 0.28, 0.27), 0.070, "FrontLeg" + s), (P(m * FX, 0.28, 0.27), 0.068, P(m * FX, 0.30, 0.20), 0.056, "FrontLeg" + s),
          (P(m * FX, 0.30, 0.20), 0.056, P(m * FX, 0.30, 0.08), 0.048, "FrontLwr" + s), (P(m * FX, 0.30, 0.08), 0.048, P(m * FX, 0.33, 0.04), 0.052, "FrontLwr" + s),
          (P(m * 0.14, -0.28, 0.44), 0.13, P(m * RX, -0.35, 0.30), 0.075, "RearUpr" + s), (P(m * RX, -0.35, 0.30), 0.072, P(m * RX, -0.38, 0.22), 0.052, "RearUpr" + s),
          (P(m * RX, -0.38, 0.22), 0.050, P(m * RX, -0.33, 0.09), 0.043, "RearLwr" + s), (P(m * RX, -0.33, 0.09), 0.043, P(m * RX, -0.30, 0.04), 0.048, "RearLwr" + s)]
VOXEL = 0.011

# ================================================================ rig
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

# ================================================================ body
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
me = bpy.data.meshes.new(SPECIES)
bm.to_mesh(me)
bm.free()
body = bpy.data.objects.new(SPECIES + "_body", me)
bpy.context.scene.collection.objects.link(body)
bpy.context.view_layer.objects.active = body
body.select_set(True)
mod = body.modifiers.new("remesh", "REMESH")
mod.mode, mod.voxel_size = "VOXEL", VOXEL
bpy.ops.object.modifier_apply(modifier="remesh")
mod = body.modifiers.new("smooth", "SMOOTH")
mod.factor, mod.iterations = 0.6, 8
bpy.ops.object.modifier_apply(modifier="smooth")

# wool: voronoi clumps (round curls with grooves between them) + a finer grain; the face (f > 0.55 and below the poll fringe) and the legs stay smooth
LUMP = {}
seed_off = Vector((rnd.uniform(0, 50), rnd.uniform(0, 50), rnd.uniform(0, 50)))
for v in body.data.vertices:
    p = v.co
    f, z = fold(-p.y), p.z
    wz = max(0.0, min(1.0, (z - 0.27) / 0.08))                                  # below the belly line: legs
    wf = max(0.0, min(1.0, (0.46 - f) / 0.08))                                   # past the shoulders: neck fades, face smooth
    wneck = 1.0 if f < 0.40 else max(0.35, 1.0 - (f - 0.40) * 2.0)               # the neck keeps a ruff
    ruff = max(0.0, min(1.0, (f - 0.52) / 0.06)) * max(0.0, min(1.0, (0.76 - f) / 0.06)) * max(0.0, min(1.0, (z - 0.70) / 0.04))  # the fringe over the poll
    w = wz * max(wf * wneck, ruff * 0.9)
    vo = noise.voronoi(p * 8 + seed_off)
    d1 = vo[0][0]
    clump = math.sqrt(max(0.0, 1 - min(1.0, d1 / 0.78) ** 2))                    # 1 at a clump centre, 0 in the groove
    grain = noise.noise(p * 34 + seed_off) * 0.35
    h = (0.012 + clump * 0.062 + grain * 0.008) * FLUFF * w
    n = (p - Vector((0, p.y, 0.46))).normalized() if w > 0 else Vector((0, 0, 0))
    v.co = p + n * h
    LUMP[v.index] = (clump, w)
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
        s = dist - (ra + (rb - ra) * t)
        d[bone] = min(d.get(bone, 9), s)
    best = min(d.values())
    w = {k: max(0.0, 1 - (v - best) / 0.05) ** 2 for k, v in d.items()}   # tight falloff: no smear at the shoulder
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


WOOL, DEEP, TIP = srgb(COATS["wool"]), srgb(COATS["deep"]), srgb(COATS["tip"])
FACE, LEG, MUZ = srgb(COATS["face"]), srgb(COATS["leg"]), srgb(COATS["muzzle"])
colours = []
for v in body.data.vertices:
    p = v.co
    f, z = fold(-p.y), p.z
    clump, w = LUMP[v.index]
    c = mix(DEEP, WOOL, clump * 1.3 + 0.1)                                      # dark in the grooves, wool on the curls
    c = mix(c, TIP, max(0.0, clump - 0.75) * 2.0 * 0.6)                          # sunlit curl tips
    grain = noise.noise(p * 7 + seed_off) * 0.05
    c = [c[0] * (1 + grain), c[1] * (1 + grain), c[2] * (1 + grain), 1]
    c = mix(c, WOOL, 1 - w) if w < 0.2 else c
    # smooth parts (face, legs): coat colours
    face_m = max(0.0, min(1.0, (f - 0.50) / 0.04)) * (1 if z > 0.40 else 0)
    face_m = max(face_m * (1 - max(0.0, min(1.0, (z - 0.725) / 0.03)) * (1 if f < 0.76 else 0)), 0)  # the wool fringe stays above the face
    c = mix(c, FACE, face_m * (1 - w * 0.0))
    c = mix(c, MUZ, (f - 0.74) / 0.04)
    c = mix(c, LEG, (0.30 - z) / 0.06)
    colours.append(c)
att = body.data.color_attributes.new(name="col", type="FLOAT_COLOR", domain="POINT")
for i, c in enumerate(colours):
    att.data[i].color = c
body.data.materials.clear()
body.data.materials.append(material("coat", rough=0.72, vcol=True, sheen=0.3 if SPECIES == "berry" else 0.7, sheen_tint=COATS["sheen"]))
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


def tube(name, pts, mat, wts, sides=8, radii=None, radius=0.01):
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


def ball(name, centre, radius, mat, bone, scale=(1, 1, 1), rot=0.0, off=(0, 0, 0), sub=3):
    bm2 = bmesh.new()
    bmesh.ops.create_icosphere(bm2, subdivisions=sub, radius=radius)
    bm2.verts.index_update()
    eu = Euler((0, rot, 0))
    pos = [Vector(((v.co.x * scale[0]) + off[0], (v.co.y * scale[1]) + off[1], (v.co.z * scale[2]) + off[2])) for v in bm2.verts]
    pos = [Vector(q) @ eu.to_matrix() + centre for q in pos]
    faces = [[v.index for v in f.verts] for f in bm2.faces]
    bm2.free()
    return make(name, pos, faces, mat, [{bone: 1.0}] * len(pos))


def on_surface(target, inset=0.0):
    """the nearest body vertex to a wanted point, pushed in by inset (m)"""
    co, idx, _ = tree.find(target)
    return co.copy(), idx


# ================================================================ hooves (small, black), ears, eyes, nose, jaw
hoof = material("hoof", "#1f1816", rough=0.3)
for s, m in (("L", 1), ("R", -1)):
    for kind, X, FFo, ZZ in (("Front", FX, FF + 0.03, FZ[2]), ("Rear", RX, RF - 0.05, RZ[2])):
        x = m * X
        tube(f"hoof{kind}{s}", [P(x, FFo, ZZ + 0.01), P(x, FFo + 0.005, ZZ * 0.5), P(x, FFo + 0.012, 0.004), P(x, FFo + 0.012, 0.0)], hoof,
             [{kind + "Paw" + s: 1.0}] * 4, sides=14, radii=[0.040, 0.047, 0.052, 0.004])

earm = material("earmat", COATS["face"], rough=0.6, sheen=0.3)
earin = material("earin", EARIN, rough=0.5)
for s, m in (("L", 1), ("R", -1)):
    ctr = P(m * 0.215, 0.61, 0.64)
    droop = m * 0.22
    ball("ear" + s, ctr, 0.115, earm, "Ear" + s, (1.0, 0.62, 0.30), rot=droop)
    ball("earin" + s, ctr, 0.100, earin, "Ear" + s, (0.95, 0.52, 0.30), rot=droop, off=(0, -0.012, 0.012))

# eyes: big, set on the front of the round head (snapped to the skin), white, dark iris, two catchlights, soft lid
ER = 0.064 * HK
tgt = P(0.07 * HK, 0.70, 0.63)
for s, m in (("L", 1), ("R", -1)):
    co, _ = on_surface(Vector((m * tgt.x, tgt.y, tgt.z)))
    d = Vector((m * 0.55, -0.80, 0.10)).normalized()
    c = co + d * ER * 0.15
    ball("white" + s, c, ER * 1.08, material("white" + s, "#fbf8f2", rough=0.2), "Head", (0.92, 1.0, 1.0))
    ball("iris" + s, c + d * ER * 0.40, ER * 0.92, material("iris" + s, "#2a170d", rough=0.05, coat=1.0), "Head")
    ball("pupil" + s, c + d * ER * 0.84, ER * 0.58, material("pupil" + s, "#050303", rough=0.05, coat=1.0), "Head")
    ball("glint" + s, c + d * ER * 1.20 + Vector((-m * ER * 0.10, 0, ER * 0.42)), ER * 0.27, material("glint" + s, "#ffffff", rough=0.1), "Head")
    ball("glint2" + s, c + d * ER * 1.22 + Vector((m * ER * 0.30, 0, -ER * 0.30)), ER * 0.12, material("glint2" + s, "#ffffff", rough=0.1), "Head")
    ball("lid" + s, c + d * ER * 0.15, ER * 1.22, material("lid" + s, COATS["face"], rough=0.6), "Lid" + s, (1.0, 0.95, 1.0))

nose_co, _ = on_surface(P(0, 0.80, 0.545))
ball("nose", nose_co + Vector((0, -0.002, 0.004)), 0.020, material("nosemat", COATS["nose"], rough=0.35, coat=0.6), "Head", (1.0, 0.6, 0.8))
for s, m in (("L", 1), ("R", -1)):
    ball("nostril" + s, nose_co + Vector((m * 0.009, -0.014, 0.0)), 0.005, material("nostril" + s, "#6a2f3a", rough=0.5), "Head", (0.7, 0.5, 1.0))
JAWC = P(0, 0.735, 0.515)
ball("jaw", JAWC, 0.046, material("jawmat", COATS["muzzle"], rough=0.6), "Jaw", (0.85, 1.7, 0.5))
ball("mouthin", JAWC + Vector((0, -0.01, 0.03)), 0.038, material("mouthmat", "#5a2323", rough=0.7), "Head", (0.9, 1.4, 0.5))

# wool extras: the tail, a fringe of curls over the forehead (the cute poll tuft), and a woolly cheek ruff
woolm = material("wool2", COATS["wool"], rough=0.85, sheen=0.7, sheen_tint=COATS["sheen"])
tipm = material("wool3", COATS["tip"] if SPECIES != "berry" else COATS["wool"], rough=0.85, sheen=0.7, sheen_tint=COATS["sheen"])
ball("tail", P(0, -0.46, 0.44), 0.05, woolm, "Tail1", (0.9, 1.0, 1.5))
cc = P(0, 0.63, 0.61)
for k in range(14):  # a fluffy fringe of curls over the crown and forehead, sitting on the skull
    az = rnd.uniform(-1.0, 1.0) * 1.15                     # around the head (0 = straight ahead)
    el = rnd.uniform(0.75, 1.35)                           # up from the horizon: crown to forehead
    dirv = Vector((math.sin(az) * math.cos(el * 0.55), -math.cos(az) * math.cos(el * 0.9) * 0.9, math.sin(el * 0.85) + 0.25)).normalized()
    r_ = 0.058 * HK + rnd.uniform(-0.008, 0.010)
    ball(f"curl{k}", cc + dirv * (hr * 1.0), r_, tipm if k % 2 else woolm, "Head", sub=2)
for s, m in (("L", 1), ("R", -1)):  # fluffy cheek tufts
    ball("cheek" + s, P(m * 0.10 * HK, 0.66, 0.54), 0.036 * HK, woolm, "Head", (1, 1, 0.9), sub=2)

# ================================================================ export
glb = os.path.join(os.path.abspath(OUT), f"{SPECIES}.glb")
bpy.ops.export_scene.gltf(filepath=glb, export_format="GLB", export_apply=False, export_skins=True, export_animations=False, export_yup=True)
zmax = max((o.matrix_world @ Vector(c)).z for o in bpy.data.objects if o.type == "MESH" for c in o.bound_box)
print("BUILT", SPECIES, "tris", sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in bpy.data.objects if o.type == "MESH"), "top", round(zmax, 4))
if os.environ.get("PREVIEW"):
    sc = bpy.context.scene
    sc.render.engine = "BLENDER_EEVEE" if "BLENDER_EEVEE" in [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items] else "CYCLES"
    sc.render.resolution_x, sc.render.resolution_y = 760, 560
    w = bpy.data.worlds.new("w")
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (0.78, 0.84, 0.92, 1)
    w.node_tree.nodes["Background"].inputs[1].default_value = 1.1
    sc.world = w
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    sc.collection.objects.link(cam)
    mid = Vector((0, -0.2, 0.4))
    sc.view_settings.view_transform = "Standard"
    for name, ang in (("3q", -0.7), ("side", -1.5708), ("front", 0.3)):
        cam.location = mid + Vector((math.sin(ang), -math.cos(ang), 0.18)) * 2.6
        cam.rotation_euler = (mid - cam.location).to_track_quat("-Z", "Y").to_euler()
        cam.data.angle = 0.6
        sc.camera = cam
        if not bpy.data.objects.get("sun"):
            sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN"))
            sun.data.energy = 3.0
            sun.rotation_euler = (0.9, 0.2, 0.6)
            sc.collection.objects.link(sun)
        sc.render.filepath = os.path.join(os.environ["PREVIEW"], f"{SPECIES}_{name}.png")
        bpy.ops.render.render(write_still=True)
