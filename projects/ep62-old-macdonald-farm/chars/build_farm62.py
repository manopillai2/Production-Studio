"""Ep 62 v4 (user, 19 Dec 2026): the farm animals built the way the Jingle Bells horse (ep 44 v5 build_horse.py) was built:
capsules of spheres fused by a voxel remesh, smoothed, a painted vertex-colour coat with a soft sheen, strands, real eyes with lashes,
all skinned to the same Quad rig (Hips Spine Chest Neck Head Jaw Ear* Front/Rear legs Tail*) so Farm62Animal.js poses them like Bramble.
usage: blender -b --python build_farm62.py -- <species> <out_dir>      species: cow calf pig dot ewe puff cloud
Blender: Z up, the animal faces -Y (glTF: +Z). f = forward distance. Our own geometry."""
import math
import os
import random
import sys

import bmesh
import bpy
from mathutils import Vector, noise
from mathutils.kdtree import KDTree

SPECIES, OUT = sys.argv[sys.argv.index("--") + 1], sys.argv[sys.argv.index("--") + 2]
os.makedirs(OUT, exist_ok=True)
rnd = random.Random(sum(map(ord, SPECIES)))
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o, do_unlink=True)


def P(x, f, z):
    if SPECIES in ("pig", "dot") and f < 0.20:  # piglets: a shorter body, the head and features stay
        f = 0.20 + (f - 0.20) * 0.8
    return Vector((x, -f, z))


def srgb(h):
    v = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in v] + [1.0]


def mix(a, b, f):
    f = max(0.0, min(1.0, f))
    return [a[i] * (1 - f) + b[i] * f for i in range(4)]


def material(name, colour=None, rough=0.7, metal=0.0, vcol=False, sheen=0.0, sheen_tint="#c08a6a"):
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
    if vcol:
        a = t.nodes.new("ShaderNodeVertexColor")
        a.layer_name = "col"
        t.links.new(a.outputs["Color"], b.inputs["Base Color"])
    return m


# ================================================================ species data
# BONES: (name, parent, head, tail). CAPS: (a, ra, b, rb, bone). All in P(x, f, z).
def legs_bones(fx, ff, fz, rx, rf, rz):
    """fx/ff/fz: front leg (x, f at the shoulder joint, z of shoulder, knee z, ankle z, paw end z); same for rear."""
    out = []
    for s, m in (("L", 1), ("R", -1)):
        out += [("FrontLeg" + s, "Chest", P(m * fx, ff, fz[0]), P(m * fx, ff + 0.04, fz[1])),
                ("FrontLwr" + s, "FrontLeg" + s, P(m * fx, ff + 0.04, fz[1]), P(m * fx, ff + 0.04, fz[2])),
                ("FrontPaw" + s, "FrontLwr" + s, P(m * fx, ff + 0.04, fz[2]), P(m * fx, ff + 0.09, fz[3])),
                ("RearUpr" + s, "Hips", P(m * rx, rf, rz[0]), P(m * rx, rf - 0.12, rz[1])),
                ("RearLwr" + s, "RearUpr" + s, P(m * rx, rf - 0.12, rz[1]), P(m * rx, rf - 0.06, rz[2])),
                ("RearPaw" + s, "RearLwr" + s, P(m * rx, rf - 0.06, rz[2]), P(m * rx, rf, rz[3]))]
    return out


def species_spec(sp):
    """Returns dict: bones, caps, voxel, smooth, decimate, scale (young), coat painter name, features."""
    young = sp in ("calf", "puff", "cloud", "dot")
    if sp in ("cow", "calf"):
        B = [("Hips", None, P(0, -0.62, 1.02), P(0, -0.25, 1.02)), ("Spine", "Hips", P(0, -0.25, 1.02), P(0, 0.30, 1.02)),
             ("Chest", "Spine", P(0, 0.30, 1.02), P(0, 0.70, 1.06)), ("Neck", "Chest", P(0, 0.70, 1.06), P(0, 1.02, 1.00)),
             ("Head", "Neck", P(0, 1.02, 1.00), P(0, 1.45, 0.88)), ("Jaw", "Head", P(0, 1.28, 0.93), P(0, 1.47, 0.86)),
             ("Tail1", "Hips", P(0, -0.80, 1.00), P(0, -0.90, 0.86)), ("Tail2", "Tail1", P(0, -0.90, 0.86), P(0, -0.95, 0.42))]
        for s, m in (("L", 1), ("R", -1)):
            B.append(("Ear" + s, "Head", P(m * 0.12, 1.07, 1.09), P(m * 0.32, 1.05, 1.09)))
        B += legs_bones(0.20, 0.52, (0.88, 0.50, 0.13, 0.03), 0.22, -0.60, (0.92, 0.55, 0.14, 0.03))
        C = [(P(0, -0.62, 1.00), 0.34, P(0, -0.28, 0.98), 0.38, "Hips"), (P(0, -0.28, 0.98), 0.38, P(0, 0.25, 0.95), 0.41, "Spine"),
             (P(0, 0.25, 0.97), 0.41, P(0, 0.55, 1.00), 0.38, "Chest"), (P(0.13, -0.66, 1.20), 0.19, P(-0.13, -0.66, 1.20), 0.19, "Hips"),
             (P(0, 0.30, 1.22), 0.16, P(0, 0.50, 1.24), 0.15, "Chest"),
             (P(0, 0.55, 1.03), 0.27, P(0, 0.85, 1.04), 0.22, "Neck"), (P(0, 0.85, 1.04), 0.22, P(0, 1.02, 1.01), 0.19, "Neck"), (P(0, 0.70, 0.82), 0.11, P(0, 0.62, 0.78), 0.10, "Neck"),
             (P(0, 1.04, 1.02), 0.17, P(0, 1.22, 0.97), 0.165, "Head"), (P(0, 1.22, 0.98), 0.16, P(0, 1.36, 0.94), 0.115, "Head"), (P(0, 1.36, 0.94), 0.11, P(0, 1.47, 0.91), 0.092, "Head"),
             (P(0.07, 1.16, 0.97), 0.125, P(-0.07, 1.16, 0.97), 0.125, "Head"),
             (P(0, -0.38, 0.66), 0.15, P(0, -0.46, 0.62), 0.14, "Hips")]
        for s, m in (("L", 1), ("R", -1)):
            C += [(P(m * 0.17, 0.50, 0.95), 0.14, P(m * 0.20, 0.55, 0.62), 0.085, "FrontLeg" + s), (P(m * 0.20, 0.55, 0.62), 0.082, P(m * 0.20, 0.56, 0.50), 0.066, "FrontLeg" + s),
                  (P(m * 0.20, 0.56, 0.50), 0.060, P(m * 0.20, 0.56, 0.22), 0.050, "FrontLwr" + s), (P(m * 0.20, 0.56, 0.22), 0.052, P(m * 0.20, 0.58, 0.13), 0.064, "FrontLwr" + s),
                  (P(m * 0.18, -0.60, 1.00), 0.19, P(m * 0.22, -0.72, 0.70), 0.11, "RearUpr" + s), (P(m * 0.22, -0.72, 0.70), 0.10, P(m * 0.22, -0.74, 0.55), 0.072, "RearUpr" + s),
                  (P(m * 0.22, -0.74, 0.55), 0.066, P(m * 0.22, -0.70, 0.20), 0.052, "RearLwr" + s), (P(m * 0.22, -0.70, 0.20), 0.054, P(m * 0.22, -0.64, 0.13), 0.064, "RearLwr" + s)]
        return dict(B=B, C=C, voxel=0.024, smooth=(0.6, 14), dec=0.35, young=young)
    if sp in ("pig", "dot"):
        B = [("Hips", None, P(0, -0.20, 0.22), P(0, -0.08, 0.22)), ("Spine", "Hips", P(0, -0.08, 0.22), P(0, 0.10, 0.22)),
             ("Chest", "Spine", P(0, 0.10, 0.22), P(0, 0.24, 0.22)), ("Neck", "Chest", P(0, 0.24, 0.22), P(0, 0.32, 0.22)),
             ("Head", "Neck", P(0, 0.32, 0.22), P(0, 0.50, 0.19)), ("Jaw", "Head", P(0, 0.42, 0.17), P(0, 0.52, 0.15)),
             ("Tail1", "Hips", P(0, -0.27, 0.25), P(0, -0.31, 0.27)), ("Tail2", "Tail1", P(0, -0.31, 0.27), P(0, -0.33, 0.31))]
        for s, m in (("L", 1), ("R", -1)):
            B.append(("Ear" + s, "Head", P(m * 0.06, 0.35, 0.30), P(m * 0.12, 0.39, 0.28)))
        B += legs_bones(0.075, 0.16, (0.17, 0.10, 0.05, 0.015), 0.08, -0.17, (0.19, 0.11, 0.05, 0.015))
        C = [(P(0, -0.21, 0.20), 0.125, P(0, -0.02, 0.20), 0.14, "Hips"), (P(0, -0.02, 0.20), 0.14, P(0, 0.18, 0.20), 0.14, "Spine"), (P(0, 0.18, 0.20), 0.14, P(0, 0.28, 0.21), 0.12, "Chest"),
             (P(0, 0.27, 0.215), 0.11, P(0, 0.34, 0.215), 0.105, "Neck"),
             (P(0, 0.34, 0.215), 0.10, P(0, 0.43, 0.195), 0.09, "Head"), (P(0, 0.43, 0.195), 0.088, P(0, 0.50, 0.175), 0.066, "Head"), (P(0.05, 0.38, 0.19), 0.075, P(-0.05, 0.38, 0.19), 0.075, "Head")]
        for s, m in (("L", 1), ("R", -1)):
            C += [(P(m * 0.07, 0.16, 0.22), 0.07, P(m * 0.075, 0.17, 0.12), 0.045, "FrontLeg" + s), (P(m * 0.075, 0.17, 0.12), 0.045, P(m * 0.075, 0.18, 0.07), 0.034, "FrontLwr" + s), (P(m * 0.075, 0.18, 0.07), 0.034, P(m * 0.075, 0.19, 0.03), 0.04, "FrontLwr" + s),
                  (P(m * 0.08, -0.17, 0.22), 0.085, P(m * 0.085, -0.21, 0.13), 0.05, "RearUpr" + s), (P(m * 0.085, -0.21, 0.13), 0.05, P(m * 0.085, -0.19, 0.07), 0.036, "RearLwr" + s), (P(m * 0.085, -0.19, 0.07), 0.036, P(m * 0.085, -0.17, 0.03), 0.042, "RearLwr" + s)]
        return dict(B=B, C=C, voxel=0.011, smooth=(0.6, 12), dec=0.4, young=young)
    # ewe / lambs
    B = [("Hips", None, P(0, -0.38, 0.58), P(0, -0.15, 0.58)), ("Spine", "Hips", P(0, -0.15, 0.58), P(0, 0.15, 0.58)),
         ("Chest", "Spine", P(0, 0.15, 0.58), P(0, 0.35, 0.62)), ("Neck", "Chest", P(0, 0.35, 0.62), P(0, 0.58, 0.70)),
         ("Head", "Neck", P(0, 0.58, 0.70), P(0, 0.80, 0.60)), ("Jaw", "Head", P(0, 0.70, 0.62), P(0, 0.80, 0.56)),
         ("Tail1", "Hips", P(0, -0.44, 0.58), P(0, -0.50, 0.50)), ("Tail2", "Tail1", P(0, -0.50, 0.50), P(0, -0.52, 0.40))]
    for s, m in (("L", 1), ("R", -1)):
        B.append(("Ear" + s, "Head", P(m * 0.06, 0.63, 0.77), P(m * 0.18, 0.61, 0.74)))
    B += legs_bones(0.11, 0.30, (0.50, 0.28, 0.08, 0.02), 0.12, -0.30, (0.52, 0.30, 0.09, 0.02))
    C = [(P(0, -0.38, 0.56), 0.25, P(0, -0.02, 0.57), 0.27, "Hips"), (P(0, -0.02, 0.57), 0.27, P(0, 0.30, 0.58), 0.25, "Spine"), (P(0, 0.30, 0.59), 0.24, P(0, 0.42, 0.62), 0.19, "Chest"),
         (P(0, 0.40, 0.63), 0.19, P(0, 0.56, 0.70), 0.15, "Neck"),
         (P(0, 0.58, 0.71), 0.094, P(0, 0.70, 0.66), 0.088, "Head"), (P(0, 0.70, 0.66), 0.086, P(0, 0.80, 0.60), 0.060, "Head"), (P(0.04, 0.64, 0.68), 0.07, P(-0.04, 0.64, 0.68), 0.07, "Head")]
    for s, m in (("L", 1), ("R", -1)):
        C += [(P(m * 0.10, 0.28, 0.50), 0.085, P(m * 0.11, 0.31, 0.30), 0.04, "FrontLeg" + s), (P(m * 0.11, 0.31, 0.30), 0.04, P(m * 0.11, 0.32, 0.10), 0.032, "FrontLwr" + s), (P(m * 0.11, 0.32, 0.10), 0.032, P(m * 0.11, 0.34, 0.04), 0.038, "FrontLwr" + s),
              (P(m * 0.11, -0.30, 0.52), 0.11, P(m * 0.12, -0.38, 0.32), 0.05, "RearUpr" + s), (P(m * 0.12, -0.38, 0.32), 0.05, P(m * 0.12, -0.34, 0.10), 0.034, "RearLwr" + s), (P(m * 0.12, -0.34, 0.10), 0.034, P(m * 0.12, -0.30, 0.04), 0.04, "RearLwr" + s)]
    return dict(B=B, C=C, voxel=0.016, smooth=(0.55, 8), dec=0.4, young=young, wool=True)


SPEC = species_spec(SPECIES)
BONES, CAPS = SPEC["B"], SPEC["C"]

# ================================================================ rig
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

# ================================================================ body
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
me = bpy.data.meshes.new(SPECIES)
bm.to_mesh(me)
bm.free()
body = bpy.data.objects.new(SPECIES + "_body", me)
bpy.context.scene.collection.objects.link(body)
bpy.context.view_layer.objects.active = body
body.select_set(True)
mod = body.modifiers.new("remesh", "REMESH")
mod.mode, mod.voxel_size = "VOXEL", SPEC["voxel"]
bpy.ops.object.modifier_apply(modifier="remesh")
mod = body.modifiers.new("smooth", "SMOOTH")
mod.factor, mod.iterations = SPEC["smooth"]
bpy.ops.object.modifier_apply(modifier="smooth")
if SPEC.get("wool"):  # wool: soft lumps over the trunk, none on the face or legs
    for v in body.data.vertices:
        p = v.co
        f, z = -p.y, p.z
        w = max(0.0, min(1.0, (z - 0.36) / 0.12)) * max(0.0, min(1.0, (0.66 - f) / 0.10))
        d = (noise.noise(p * 9) * 0.5 + noise.noise(p * 22) * 0.25) * 0.045 * w
        n = (p - Vector((0, p.y, 0.57))).normalized() if w > 0 else Vector((0, 0, 0))
        v.co = p + n * d
mod = body.modifiers.new("decimate", "DECIMATE")
mod.ratio = SPEC["dec"]
bpy.ops.object.modifier_apply(modifier="decimate")
for p in body.data.polygons:
    p.use_smooth = True


def seg_dist(p, a, b):
    ab = b - a
    t = max(0.0, min(1.0, (p - a).dot(ab) / ab.length_squared))
    return (p - (a + ab * t)).length, t


def weights_at(p):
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


# ================================================================ coats
COATS = {
    # Daisy: white with big warm brown patches, pink muzzle
    "cow": dict(base="#F1ECE2", patch="#8A4A2A", muzzle="#E6A7A0", dark="#2a1d18", patches=True, sheen="#f0d8c0"),
    "calf": dict(base="#C07840", patch="#F1ECE2", muzzle="#E6A7A0", dark="#2a1d18", patches=False, blaze=True, sheen="#f0d8c0"),
    "pig": dict(base="#F2A8A6", patch="#F2A8A6", muzzle="#E58A8E", dark="#7a4a48", patches=False, sheen="#ffd0c8"),
    "dot": dict(base="#F0AAA6", patch="#5e5250", muzzle="#E58A8E", dark="#7a4a48", patches=True, sheen="#ffd0c8"),
    "ewe": dict(base="#F4F0E6", patch="#F4F0E6", muzzle="#3b3532", dark="#3b3532", patches=False, face="#3b3532", sheen="#ffffff"),
    "puff": dict(base="#F6F1E2", patch="#F6F1E2", muzzle="#9a8e82", dark="#6e625a", patches=False, face="#a89a8a", sheen="#ffffff"),
    "cloud": dict(base="#FBFAF6", patch="#FBFAF6", muzzle="#4a4440", dark="#3b3532", patches=False, face="#4a4440", sheen="#ffffff"),
}[SPECIES]
BASE, PATCH, MUZ, DARK = srgb(COATS["base"]), srgb(COATS["patch"]), srgb(COATS["muzzle"]), srgb(COATS["dark"])
FACE = srgb(COATS.get("face", COATS["base"]))
seed_off = Vector((rnd.uniform(0, 50), rnd.uniform(0, 50), rnd.uniform(0, 50)))
colours = []
for v in body.data.vertices:
    p = v.co
    f, z = -p.y, p.z
    grain = noise.noise(p * 7) * 0.08 + noise.noise(p * 31) * 0.04
    c = [BASE[0] * (1 + grain), BASE[1] * (1 + grain), BASE[2] * (1 + grain), 1]
    if COATS.get("patches"):
        n = noise.noise(p * 2.4 + seed_off) + 0.35 * noise.noise(p * 6 + seed_off)
        c = mix(c, PATCH, (n - 0.12) / 0.10)
    if COATS.get("blaze") and f > 1.05 and z > 0.78 and abs(p.x) < 0.045:
        c = mix(c, PATCH, 1.0)
    if SPECIES in ("cow", "calf"):
        c = mix(c, MUZ, (f - 1.36) / 0.05)
        c = mix(c, DARK, (0.14 - z) / 0.05 * 0.0)  # (hooves are separate meshes)
    elif SPECIES in ("pig", "dot"):
        c = mix(c, MUZ, (f - 0.47) / 0.04)
        c = mix(c, [c[0] * 0.92, c[1] * 0.9, c[2] * 0.92, 1], 0.0)
    else:  # sheep: dark face from the poll forward, dark legs
        c = mix(c, FACE, ((f - 0.60) / 0.04) * (1 if z > 0.5 else 0))
        c = mix(c, DARK, (0.40 - z) / 0.08)
    colours.append(c)
att = body.data.color_attributes.new(name="col", type="FLOAT_COLOR", domain="POINT")
for i, c in enumerate(colours):
    att.data[i].color = c
body.data.materials.clear()
body.data.materials.append(material("coat", rough=0.55 if SPECIES not in ("ewe", "puff", "cloud") else 0.9, vcol=True, sheen=0.35, sheen_tint=COATS["sheen"]))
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


def surface_weights(p):
    return body_weights[tree.find(p)[1]]


# ================================================================ hooves, eyes, nose, ears (per species)
hoof = material("hoof", "#241a16" if SPECIES not in ("ewe", "puff", "cloud") else "#2a2420", rough=0.35)
EYE = dict(cow=(P(0.128, 1.165, 1.065), 0.034), calf=(P(0.124, 1.16, 1.06), 0.040), pig=(P(0.074, 0.418, 0.222), 0.028), dot=(P(0.074, 0.418, 0.222), 0.030),
           ewe=(P(0.070, 0.655, 0.725), 0.022), puff=(P(0.070, 0.655, 0.725), 0.025), cloud=(P(0.070, 0.655, 0.725), 0.025))[SPECIES]
ec, er = EYE
for s, m in (("L", 1), ("R", -1)):
    c = Vector((m * ec.x, ec.y, ec.z))
    d = Vector((m * 0.6, -0.55, 0.0)).normalized()  # eyes look out and forward
    ball("white" + s, c - d * er * 0.1, er * 1.3, material("white" + s, "#f6f3ee", rough=0.25), "Head", (0.85, 1.0, 1.1))
    ball("eye" + s, c + d * er * 0.35, er * 0.88, material("eye" + s, "#241208", rough=0.04), "Head")
    ball("glint" + s, c + d * er * 0.78 + Vector((0, 0, er * 0.3)), er * 0.26, material("glint" + s, "#ffffff", rough=0.2), "Head")
    ball("lid" + s, c + Vector((m * 0.0, 0.0, er * 0.55)), er * 1.38, material("lid" + s, "#5a3a2a" if SPECIES not in ("pig", "dot") else "#d98a8a", rough=0.7), "Head", (1.05, 1.15, 0.45))
    if SPECIES in ("cow", "calf", "pig", "dot"):
        for k in range(5):
            a = c + Vector((m * 0.004 * k, -er * (0.55 - k * 0.2), er * 0.85))
            tube(f"lash{s}{k}", [a, a + Vector((m * er * 0.55, -0.004 * k, er * 0.35))], er * 0.1, material(f"lashm{s}{k}", "#17110f", rough=0.6), [{"Head": 1.0}] * 2, sides=5)

# hooves: cloven for the cow, a single small hoof for the sheep and pig
def hooves():
    for s, m in (("L", 1), ("R", -1)):
        for kind in ("Front", "Rear"):
            b_up = next(b for b in BONES if b[0] == kind + "Paw" + s)
            x, f0 = b_up[2].x, -b_up[2].y
            z0 = b_up[2].z
            toes = (-1, 1) if SPECIES in ("cow", "calf", "pig", "dot") else (0,)
            for ti in toes:
                dx = ti * (0.022 if SPECIES in ("cow", "calf") else 0.011)
                r = {"cow": 0.040, "calf": 0.036, "pig": 0, "dot": 0.0, "ewe": 0.034, "puff": 0.03, "cloud": 0.03}[SPECIES] or 0.017
                tube(f"hoof{kind}{s}{ti}", [P(x + dx, f0, z0), P(x + dx, f0 + 0.008, z0 * 0.5), P(x + dx, f0 + 0.016, 0.004), P(x + dx, f0 + 0.016, 0.0)], 0, hoof,
                     [{kind + "Paw" + s: 1.0}] * 4, sides=12, radii=[r * 1.0, r * 1.25, r * 1.4, 0.003])
hooves()
for s, m in (("L", 1), ("R", -1)):
    ear_c = {"cow": ("#c9a090", [P(m * 0.11, 1.07, 1.09), P(m * 0.20, 1.06, 1.10), P(m * 0.29, 1.05, 1.09), P(m * 0.35, 1.03, 1.08)], [0.04, 0.052, 0.046, 0.004]),
             "calf": ("#c9a090", [P(m * 0.11, 1.07, 1.09), P(m * 0.20, 1.06, 1.10), P(m * 0.29, 1.05, 1.09), P(m * 0.35, 1.03, 1.08)], [0.04, 0.052, 0.046, 0.004]),
             "pig": ("#e58a8e", [P(m * 0.06, 0.355, 0.30), P(m * 0.095, 0.375, 0.315), P(m * 0.12, 0.40, 0.30), P(m * 0.135, 0.425, 0.272)], [0.032, 0.04, 0.036, 0.004]),
             "dot": ("#e58a8e", [P(m * 0.06, 0.355, 0.30), P(m * 0.095, 0.375, 0.315), P(m * 0.12, 0.40, 0.30), P(m * 0.135, 0.425, 0.272)], [0.032, 0.04, 0.036, 0.004]),
             "ewe": ("#3b3532", [P(m * 0.065, 0.635, 0.775), P(m * 0.12, 0.628, 0.775), P(m * 0.17, 0.62, 0.755), P(m * 0.20, 0.615, 0.735)], [0.026, 0.034, 0.03, 0.004]),
             "puff": ("#a89a8a", [P(m * 0.065, 0.635, 0.775), P(m * 0.12, 0.628, 0.775), P(m * 0.17, 0.62, 0.755), P(m * 0.20, 0.615, 0.735)], [0.026, 0.034, 0.03, 0.004]),
             "cloud": ("#4a4440", [P(m * 0.065, 0.635, 0.775), P(m * 0.12, 0.628, 0.775), P(m * 0.17, 0.62, 0.755), P(m * 0.20, 0.615, 0.735)], [0.026, 0.034, 0.03, 0.004])}[SPECIES]
    tube("ear" + s, ear_c[1], 0, material("earmat" + s, ear_c[0], rough=0.7), [{"Ear" + s: 1.0}] * 4, sides=10, radii=ear_c[2])

# species extras
if SPECIES in ("cow", "calf"):
    nose = P(0, 1.47, 0.91)
    for s, m in (("L", 1), ("R", -1)):
        ball("nostril" + s, P(m * 0.035, 1.47, 0.92), 0.020, material("nostril" + s, "#6a3d3a", rough=0.5), "Head", (0.7, 0.5, 1.1))
    if SPECIES == "cow":  # little cream horns, an udder with four teats, a tail with a dark tuft
        for s, m in (("L", 1), ("R", -1)):
            tube("horn" + s, [P(m * 0.09, 1.05, 1.14), P(m * 0.13, 1.04, 1.21), P(m * 0.145, 1.04, 1.27), P(m * 0.14, 1.05, 1.31)], 0, material("horn" + s, "#EDE3C8", rough=0.5), [{"Head": 1.0}] * 4, sides=8, radii=[0.03, 0.024, 0.016, 0.004])
        for k, (dx, df) in enumerate(((0.045, 0.04), (-0.045, 0.04), (0.045, -0.04), (-0.045, -0.04))):
            tube(f"teat{k}", [P(dx, -0.44 + df, 0.55), P(dx, -0.44 + df, 0.49)], 0, material("teat", "#E9A3A0", rough=0.6), [{"Hips": 1.0}] * 2, sides=8, radii=[0.018, 0.014])
    tube("tail", [P(0, -0.80, 1.01), P(0, -0.90, 0.88), P(0, -0.94, 0.66), P(0, -0.96, 0.46)], 0, material("tailmat", COATS["base"] if SPECIES == "cow" else "#a8683a", rough=0.7), [{"Tail1": 1.0}, {"Tail1": 1.0}, {"Tail2": 1.0}, {"Tail2": 1.0}], sides=8, radii=[0.035, 0.026, 0.02, 0.016])
    ball("tuft", P(0, -0.965, 0.40), 0.05, material("tuft", "#3a2418", rough=0.8), "Tail2", (0.8, 0.8, 1.7))
elif SPECIES in ("pig", "dot"):
    ball("snout", P(0, 0.535, 0.172), 0.052, material("snoutmat", "#E58A8E", rough=0.5), "Head", (1.0, 0.45, 0.82))
    for s, m in (("L", 1), ("R", -1)):
        ball("nostril" + s, P(m * 0.02, 0.565, 0.172), 0.010, material("nostril" + s, "#5a2a2c", rough=0.5), "Head", (0.7, 0.4, 1.1))
    pts = []
    for k in range(14):  # a curly tail
        a = k / 13 * 2.3 * math.pi
        pts.append(P(math.sin(a) * 0.022 * (0.4 + k / 13), -0.27 - 0.045 * k / 13 - 0.02 * math.cos(a), 0.255 + 0.035 * k / 13 + 0.025 * math.sin(a * 0.5)))
    tube("curltail", pts, 0, material("tailmat", "#E8928F", rough=0.6), [{"Tail1": 1.0} if i < 7 else {"Tail2": 1.0} for i in range(14)], sides=6, radii=[0.012 - 0.006 * i / 13 for i in range(14)])
else:  # sheep
    for s, m in (("L", 1), ("R", -1)):
        ball("nostril" + s, P(m * 0.016, 0.80, 0.608), 0.009, material("nostril" + s, "#1a1311", rough=0.5), "Head", (0.7, 0.5, 1.0))
    ball("tail", P(0, -0.47, 0.50), 0.055, material("tailmat", COATS["base"], rough=0.95), "Tail1", (0.9, 0.9, 1.5))
    ball("topknot", P(0, 0.60, 0.78), 0.085, material("wool2", COATS["base"], rough=0.95), "Head", (1.0, 0.9, 0.8))
    for k in range(7):  # curly wool tufts over the poll
        ball(f"curl{k}", P(rnd.uniform(-0.06, 0.06), 0.57 + rnd.uniform(0, 0.07), 0.78 + rnd.uniform(0, 0.05)), 0.035, material("wool3", COATS["base"], rough=0.95), "Head")

# upper lip line / mouth: a lower jaw so the beast can moo, bleat and chew
JAW = {"cow": (P(0, 1.40, 0.855), 0.075, (0.9, 1.9, 0.55)), "calf": (P(0, 1.40, 0.855), 0.07, (0.9, 1.9, 0.55)), "pig": (P(0, 0.47, 0.145), 0.040, (0.9, 1.8, 0.5)), "dot": (P(0, 0.47, 0.145), 0.040, (0.9, 1.8, 0.5)),
       "ewe": (P(0, 0.74, 0.585), 0.042, (0.8, 1.8, 0.5)), "puff": (P(0, 0.74, 0.585), 0.042, (0.8, 1.8, 0.5)), "cloud": (P(0, 0.74, 0.585), 0.042, (0.8, 1.8, 0.5))}[SPECIES]
ball("jaw", JAW[0], JAW[1], material("jawmat", COATS["muzzle"], rough=0.6), "Jaw", JAW[2])
ball("mouthin", JAW[0] + Vector((0, JAW[1] * 0.2, JAW[1] * 0.6)), JAW[1] * 0.8, material("mouthmat", "#5a2323", rough=0.7), "Head", (0.9, 1.4, 0.5))

# ================================================================ export (+ optional preview render)
glb = os.path.join(os.path.abspath(OUT), f"{SPECIES}.glb")
bpy.ops.export_scene.gltf(filepath=glb, export_format="GLB", export_apply=False, export_skins=True, export_animations=False, export_yup=True)
print("BUILT", SPECIES, "tris", sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in bpy.data.objects if o.type == "MESH"))
if os.environ.get("PREVIEW"):
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.samples = 24
    sc.cycles.device = "CPU"
    sc.render.resolution_x, sc.render.resolution_y = 760, 480
    sc.render.film_transparent = False
    w = bpy.data.worlds.new("w")
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (0.75, 0.82, 0.9, 1)
    w.node_tree.nodes["Background"].inputs[1].default_value = 1.1
    sc.world = w
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    sc.collection.objects.link(cam)
    xs=[v.co for v in body.data.vertices]
    mid = Vector((0, sum(c.y for c in xs)/len(xs), 0.5 * max(c.z for c in xs)))
    size = max(c.y for c in xs) - min(c.y for c in xs)
    for name, ang in (("3q", 0.8), ("side", 1.5708), ("front", 2.9)):
        cam.location = mid + Vector((math.sin(ang), -math.cos(ang), 0.18)) * size * 1.9
        d = mid - cam.location
        cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
        cam.data.angle = 0.7
        sc.camera = cam
        if not bpy.data.objects.get("sun"):
            sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN"))
            sun.data.energy = 3.0
            sun.rotation_euler = (0.9, 0.2, 0.6)
            sc.collection.objects.link(sun)
        sc.render.filepath = os.path.join(os.path.abspath(OUT), f"{SPECIES}_{name}.png")
        bpy.ops.render.render(write_still=True)
