"""Ep 70: Tam, own puppy from the ep 62 build (never edited there): longer, thicker, clearly visible legs and paws, short plush coat, golden colours.
Ep 62 v4: Biscuit and Patch from the ep 44 v5 puppy build (DOG=biscuit|patch env var picks the coat). usage: blender -b --python build_dog62.py -- <out_dir>"""
"""Biscuit version 5: a soft natural puppy, built the same way as the horse (fused forms, painted coat, fur tufts),
so it belongs with the rest of the cast. Our own geometry. usage: blender -b --python build_puppy.py -- <out_dir>
Blender: Z up, faces -Y. f = forward distance. Real size: about 0.34 m at the shoulder."""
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
rnd = random.Random(9)
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o, do_unlink=True)


def up70(z):
    return z if z < 0.04 else 0.04 + (z - 0.04) * (0.23 / 0.18) if z < 0.22 else z + 0.05


def down70(z):
    return z if z < 0.04 else 0.04 + (z - 0.04) * (0.18 / 0.23) if z < 0.27 else z - 0.05


def P(x, f, z):
    return Vector((x, -f, up70(z)))


def srgb(h):
    v = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in v] + [1.0]


BONES = [("Hips", None, P(0, -0.11, 0.25), P(0, -0.04, 0.25)), ("Spine", "Hips", P(0, -0.04, 0.25), P(0, 0.05, 0.255)),
         ("Chest", "Spine", P(0, 0.05, 0.255), P(0, 0.11, 0.275)), ("Neck", "Chest", P(0, 0.11, 0.275), P(0, 0.16, 0.37)),
         ("Head", "Neck", P(0, 0.16, 0.37), P(0, 0.26, 0.37))]
for s_, m in (("L", 1), ("R", -1)):
    BONES += [("Ear" + s_, "Head", P(m * 0.068, 0.165, 0.455), P(m * 0.10, 0.165, 0.37)),
              ("FrontLeg" + s_, "Chest", P(m * 0.062, 0.095, 0.22), P(m * 0.064, 0.105, 0.12)),
              ("FrontLwr" + s_, "FrontLeg" + s_, P(m * 0.064, 0.105, 0.12), P(m * 0.064, 0.108, 0.035)),
              ("FrontPaw" + s_, "FrontLwr" + s_, P(m * 0.064, 0.108, 0.035), P(m * 0.064, 0.145, 0.012)),
              ("RearUpr" + s_, "Hips", P(m * 0.068, -0.105, 0.23), P(m * 0.072, -0.145, 0.13)),
              ("RearLwr" + s_, "RearUpr" + s_, P(m * 0.072, -0.145, 0.13), P(m * 0.072, -0.12, 0.035)),
              ("RearPaw" + s_, "RearLwr" + s_, P(m * 0.072, -0.12, 0.035), P(m * 0.072, -0.085, 0.012))]
BONES += [("Tail1", "Hips", P(0, -0.17, 0.29), P(0, -0.23, 0.34)), ("Tail2", "Tail1", P(0, -0.23, 0.34), P(0, -0.25, 0.41))]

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

CAPS = [(P(0, -0.115, 0.235), 0.093, P(0, -0.03, 0.225), 0.092, "Hips"), (P(0, -0.03, 0.225), 0.092, P(0, 0.05, 0.235), 0.094, "Spine"),
        (P(0, 0.05, 0.24), 0.096, P(0, 0.095, 0.255), 0.092, "Chest"), (P(0, 0.095, 0.27), 0.078, P(0, 0.16, 0.36), 0.062, "Neck"),
        (P(0, 0.178, 0.405), 0.083, P(0, 0.19, 0.402), 0.083, "Head"), (P(0, 0.23, 0.376), 0.047, P(0, 0.283, 0.372), 0.033, "Head"),
        (P(0.034, 0.222, 0.372), 0.037, P(-0.034, 0.222, 0.372), 0.037, "Head"),
        (P(0, -0.17, 0.285), 0.032, P(0, -0.23, 0.34), 0.025, "Tail1"), (P(0, -0.23, 0.34), 0.025, P(0, -0.248, 0.40), 0.017, "Tail2")]
for s_, m in (("L", 1), ("R", -1)):
    CAPS += [(P(m * 0.058, 0.09, 0.22), 0.056, P(m * 0.064, 0.105, 0.12), 0.043, "FrontLeg" + s_),
             (P(m * 0.064, 0.105, 0.12), 0.042, P(m * 0.064, 0.108, 0.04), 0.039, "FrontLwr" + s_),
             (P(m * 0.064, 0.112, 0.037), 0.043, P(m * 0.064, 0.150, 0.034), 0.040, "FrontPaw" + s_),
             (P(m * 0.060, -0.11, 0.22), 0.072, P(m * 0.072, -0.14, 0.13), 0.048, "RearUpr" + s_),
             (P(m * 0.072, -0.14, 0.13), 0.045, P(m * 0.072, -0.12, 0.04), 0.039, "RearLwr" + s_),
             (P(m * 0.072, -0.115, 0.037), 0.043, P(m * 0.072, -0.078, 0.034), 0.040, "RearPaw" + s_)]

bm = bmesh.new()
for a, ra, b, rb, _ in CAPS:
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
me = bpy.data.meshes.new("puppy")
bm.to_mesh(me)
bm.free()
body = bpy.data.objects.new("puppy_body", me)
bpy.context.scene.collection.objects.link(body)
bpy.context.view_layer.objects.active = body
body.select_set(True)
mod = body.modifiers.new("remesh", "REMESH")
mod.mode, mod.voxel_size = "VOXEL", 0.0065
bpy.ops.object.modifier_apply(modifier="remesh")
mod = body.modifiers.new("smooth", "SMOOTH")
mod.factor, mod.iterations = 0.55, 7
bpy.ops.object.modifier_apply(modifier="smooth")
mod = body.modifiers.new("decimate", "DECIMATE")
mod.ratio = 0.4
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
    w = {k: max(0.0, 1 - (v - best) / 0.028) ** 2 for k, v in d.items()}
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
        b.inputs["Sheen Tint"].default_value = srgb("#f0d0a0")
    if vcol:
        a = t.nodes.new("ShaderNodeVertexColor")
        a.layer_name = "col"
        t.links.new(a.outputs["Color"], b.inputs["Base Color"])
    return m


def mix(a, b, f):
    return [a[i] * (1 - f) + b[i] * f for i in range(4)]


DOG = "tam70"
PAL = {"tam70": ("#EDBE78", "#C27A38", "#FFF0D6", "#2f6fd0"), "patch": ("#F3EEE4", "#6B4528", "#FFFFFF", "#2f6fd0")}[DOG]
CREAM, TAN, PALE = srgb(PAL[0]), srgb(PAL[1]), srgb(PAL[2])


def coat_at(p):
    f, z = -p.y, down70(p.z)
    grain = noise.noise(p * 28) * 0.06 + noise.noise(p * 110) * 0.03
    c = [CREAM[0], CREAM[1], CREAM[2], 1]
    c = mix(c, TAN, max(0.0, min(1.0, (z - 0.265) / 0.05)) * max(0.0, min(1.0, (0.12 - f) / 0.06)))      # saddle and back
    c = mix(c, TAN, max(0.0, min(1.0, (z - 0.435) / 0.025)) * min(1.0, max(0.0, (abs(p.x) - 0.016) / 0.02)))  # crown, with a pale line
    c = mix(c, PALE, max(0.0, min(1.0, (f - 0.225) / 0.03)) * max(0.0, min(1.0, (0.40 - z) / 0.02)))       # muzzle
    c = mix(c, PALE, max(0.0, min(1.0, (f - 0.09) / 0.04)) * max(0.0, min(1.0, (0.31 - z) / 0.05)))        # chest
    c = mix(c, PALE, max(0.0, min(1.0, (0.075 - z) / 0.03)))                                               # socks
    return [c[0] * (1 + grain), c[1] * (1 + grain), c[2] * (1 + grain), 1]


colours = [coat_at(v.co) for v in body.data.vertices]
att = body.data.color_attributes.new(name="col", type="FLOAT_COLOR", domain="POINT")
for i, c in enumerate(colours):
    att.data[i].color = c
body.data.materials.clear()
body.data.materials.append(material("puppy_coat", rough=0.88, vcol=True, sheen=0.4))
body.data.update()
body_weights = [weights_at(v.co) for v in body.data.vertices]
skin(body, body_weights)


def make(name, pos, faces, mat, wts, cols=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(p) for p in pos], [], faces)
    me.update()
    for p in me.polygons:
        p.use_smooth = True
    if cols:
        a = me.color_attributes.new(name="col", type="FLOAT_COLOR", domain="POINT")
        for i, c in enumerate(cols):
            a.data[i].color = c
    me.materials.append(mat)
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    skin(o, wts)
    return o


def ball(name, centre, radius, mat, bone, scale=(1, 1, 1), cols=None, sub=3):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=radius)
    bm.verts.index_update()
    pos = [centre + Vector((v.co.x * scale[0], v.co.y * scale[1], v.co.z * scale[2])) for v in bm.verts]
    faces = [[v.index for v in f.verts] for f in bm.faces]
    bm.free()
    return make(name, pos, faces, mat, [{bone: 1.0}] * len(pos), [cols(p) for p in pos] if cols else None)


# fur: short tufts all over, in the coat colour under them
fur = material("puppy_fur", rough=0.92, vcol=True, sheen=0.4)
fur.use_backface_culling = False


def tufts(name, roots, length, width, flow):
    pos, faces, wts, cols = [], [], [], []
    for p, n, w, c in roots:
        d = (n * 0.55 + flow(p) + Vector((rnd.uniform(-.25, .25), rnd.uniform(-.25, .25), rnd.uniform(-.25, .25)))).normalized()
        side = d.cross(n)
        side = side.normalized() if side.length > 1e-4 else d.orthogonal().normalized()
        ln = length * rnd.uniform(0.6, 1.35)
        k = len(pos)
        q = p - n * 0.001
        tint = rnd.uniform(0.93, 1.1)
        cc = [c[0] * tint, c[1] * tint, c[2] * tint, 1]
        pos += [q - side * width, q + side * width, q + d * ln * 0.55 + side * width * 0.5, q + d * ln * 0.55 - side * width * 0.5, q + d * ln]
        faces += [[k, k + 1, k + 2, k + 3], [k + 3, k + 2, k + 4]]
        wts += [w] * 5
        cols += [cc] * 5
    return make(name, pos, faces, fur, wts, cols)


EYE_L, EYE_R = P(0.036, 0.252, 0.417), P(-0.036, 0.252, 0.417)
NOSE = P(0, 0.314, 0.384)
roots = []
verts_ = body.data.vertices
order = list(range(len(verts_)))
rnd.shuffle(order)
for i in order:
    v = verts_[i]
    p, n = v.co.copy(), v.normal.copy()
    if (p - EYE_L).length < 0.024 or (p - EYE_R).length < 0.024 or (p - NOSE).length < 0.03:
        continue
    if down70(p.z) < 0.17 or (-p.y > 0.21 and down70(p.z) < 0.44) or rnd.random() < 0.25:
        continue
    roots.append((p, n, body_weights[i], colours[i]))
    if len(roots) >= 6500:
        break
if False: tufts("fur_body", roots, 0.0085, 0.0019, lambda p: Vector((0, 0.7 if -p.y < 0.2 else -0.2, -0.55)))

# soft floppy ears
ear_mat = material("puppy_ear", rough=0.9, vcol=True, sheen=0.4)
for s_, m in (("L", 1), ("R", -1)):
    c = P(m * 0.088, 0.165, 0.405)
    o = ball("ear" + s_, c, 1.0, ear_mat, "Ear" + s_, (0.020, 0.037, 0.062), lambda p: mix(TAN, srgb("#8f5c30"), max(0.0, min(1.0, (0.41 - down70(p.z)) / 0.05))))
    o.data.update()
    if False: tufts("ear_fur" + s_, [(v.co.copy(), v.normal.copy(), {"Ear" + s_: 1.0}, list(o.data.color_attributes["col"].data[v.index].color)) for v in o.data.vertices], 0.007, 0.0020,
          lambda p: Vector((0, 0, -0.9)))

# face: big soft brown eyes with two catchlights, a small dark nose, a little mouth and tongue
white_ = material("catchlight", "#ffffff", rough=0.2)
b_ = next(n for n in white_.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
b_.inputs["Emission Color"].default_value = (1, 1, 1, 1)
b_.inputs["Emission Strength"].default_value = 0.9
iris = material("puppy_eye", "#2a150b", rough=0.12)
lid = material("puppy_lid", "#6a4526", rough=0.8)
for m, c in ((1, EYE_L), (-1, EYE_R)):
    ball(f"rim{m}", c + Vector((0, 0.0035, 0)), 0.0185, lid, "Head")
    ball(f"eye{m}", c, 0.0172, iris, "Head")
    ball(f"glint{m}", c + Vector((0.0058, -0.0152, 0.0062)), 0.0046, white_, "Head", sub=2)
    ball(f"glint2{m}", c + Vector((-0.0052, -0.0156, -0.0055)), 0.0022, white_, "Head", sub=2)
    ball(f"brow{m}", P(m * 0.034, 0.243, 0.445), 1.0, material(f"puppy_brow{m}", "#D8AE74", rough=0.9), "Head", (0.015, 0.010, 0.007))
ball("nose", NOSE, 1.0, material("puppy_nose", "#2c1c18", rough=0.4), "Head", (0.0175, 0.0115, 0.0125))
mouth_ = material("puppy_mouth", "#5a2f28", rough=0.7)
for k in range(17):
    u = (k - 8) / 8
    ball(f"lip{k}", P(u * 0.022, 0.303 - 0.016 * u * u, 0.352 + 0.009 * u * u), 0.0027, mouth_, "Head", sub=1)
for k in range(5):
    ball(f"philtrum{k}", P(0, 0.312 - k * 0.002, 0.372 - k * 0.0048), 0.0022, mouth_, "Head", sub=1)
ball("tongue", P(0, 0.296, 0.343), 1.0, material("puppy_tongue", "#e5707a", rough=0.55), "Head", (0.011, 0.012, 0.005))

toe_ = material("puppy_toe", "#B98A58", rough=0.9)
for s_, m in (("L", 1), ("R", -1)):
    for bone, x, f in (("FrontPaw", 0.064, 0.150), ("RearPaw", 0.072, -0.078)):
        for dx in (-0.013, 0.013):
            for k in range(19):
                a = math.radians(6 + k * 3.9)
                ball(f"toe{bone}{s_}{dx}{k}", Vector((m * x + dx, -(f + 0.0395 * math.cos(a) * 0.96), 0.034 + 0.0385 * math.sin(a))), 0.0024, toe_, bone + s_, sub=1)
# a red collar with a little brass bell
red = material("collar_red", PAL[3], rough=0.5)
axis = Vector((0, -0.065, 0.095)).normalized()
centre = P(0, 0.128, 0.315)
a1 = Vector((1, 0, 0))
a2 = axis.cross(a1).normalized()
for k in range(90):
    a = 2 * math.pi * k / 90
    ball(f"tamband{k}", centre + (a1 * math.cos(a) + a2 * math.sin(a)) * 0.078, 0.0085, red, "Neck", sub=1)
front = min((centre + (a1 * math.cos(a) + a2 * math.sin(a)) * 0.092 for a in [i / 40 * 2 * math.pi for i in range(40)]), key=lambda p: p.y)
ball("tamtag", front + Vector((0, 0, -0.014)), 0.017, material("bell_brass", "#e8bc48", rough=0.25, metal=1.0), "Neck")

bpy.ops.export_scene.gltf(filepath=os.path.join(os.path.abspath(out_dir), DOG + ".glb"), export_format="GLB",
                          export_apply=False, export_skins=True, export_animations=False, export_yup=True)
print("BUILT biscuit tris", sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in bpy.data.objects if o.type == "MESH"))
