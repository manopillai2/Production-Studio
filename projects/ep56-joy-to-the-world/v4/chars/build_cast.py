"""Deck the Halls v4 people (built from the Jingle Bells v5 builder, extended here; the original is untouched).
Extras: relaxed hands, 26-bone Person rig, 28 face shapes, baked big-head and friendly eyes, stage height, head.json, dungarees/dress/coat/jumper/hat/accessories.
Original doc: Natural film characters for Jingle Bells v2: MPFB body (CC0) plus our own hair, beard, garments and trims.

usage: blender --background --python build_cast.py -- <spec.json> <out_dir>
Writes <name>.glb (plain Mixamo bone names, ARKit face shapes + visemes) and <name>.json.
Grown from tools/local-ai/human/build_human.py (left unchanged).
"""
import importlib
import json
import math
import os
import random
import struct
import sys

import bmesh
import bpy
import numpy as np
from mathutils import Vector, noise
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree

spec_path, out_dir = sys.argv[sys.argv.index("--") + 1:][:2]
with open(spec_path, encoding="utf-8") as fh:
    spec = json.load(fh)
os.makedirs(out_dir, exist_ok=True)
rnd = random.Random(spec.get("seed", 7))


def mpfb(service):
    return importlib.import_module(f"bl_ext.blender_org.mpfb.services.{service}")


HumanService = mpfb("humanservice").HumanService
TargetService = mpfb("targetservice").TargetService
AssetService = mpfb("assetservice").AssetService
FaceService = mpfb("faceservice").FaceService
LocationService = mpfb("locationservice").LocationService
ExportService = mpfb("exportservice").ExportService

for obj in list(bpy.data.objects):
    bpy.data.objects.remove(obj, do_unlink=True)

macro = TargetService.get_default_macro_info_dict()
macro.update(spec.get("macro", {}))
base = HumanService.create_human(macro_detail_dict=macro, scale=0.1)

targets_root = LocationService.get_mpfb_data("targets")
missing = []
for fragment, weight in spec.get("targets", {}).items():
    for ext in (".target.gz", ".target"):
        path = os.path.join(targets_root, fragment + ext)
        if os.path.exists(path):
            TargetService.load_target(base, path, weight=weight, name=os.path.basename(fragment))
            break
    else:
        missing.append(fragment)


def asset(fragment, subdir):
    path = AssetService.find_asset_absolute_path(fragment, asset_subdir=subdir)
    if not path:
        raise SystemExit(f"asset not found: {subdir}/{fragment}")
    return path


HumanService.set_character_skin(asset(spec["skin"], "skins"), base, skin_type="GAMEENGINE", material_instances=False)
rig = HumanService.add_builtin_rig(base, "mixamo")

PARTS = [("eyes", "Eyes"), ("eyebrows", "Eyebrows"), ("eyelashes", "Eyelashes"), ("teeth", "Teeth"),
         ("tongue", "Tongue"), ("hair", "Hair"), ("clothes", "Clothes")]
added = {}
for subdir, kind in PARTS:
    wanted = spec.get(subdir, [])
    for fragment in [wanted] if isinstance(wanted, str) else wanted:
        before = set(bpy.data.objects)
        HumanService.add_mhclo_asset(asset(fragment, subdir), base, asset_type=kind, subdiv_levels=(1 if subdir == "hair" else 0),
                                     material_type="GAMEENGINE")
        for o in set(bpy.data.objects) - before:
            added.setdefault(subdir, []).append(o)
            if subdir == "hair" and o.type == "MESH":
                bpy.context.view_layer.objects.active = o
                for m_ in list(o.modifiers):
                    if m_.type == "SUBSURF":
                        o.modifiers.remove(m_)
                sm_ = o.modifiers.new("sub4", "SUBSURF")
                sm_.levels = 1
                sm_.render_levels = 1
                bpy.ops.object.modifier_apply(modifier=sm_.name)
                for p_ in o.data.polygons:
                    p_.use_smooth = True

FaceService.load_targets(base, load_microsoft_visemes=False, load_meta_visemes=True, load_arkit_faceunits=True)
FaceService.interpolate_targets(base)


def meshes():
    return [o for o in bpy.data.objects if o.type == "MESH"]


def bake_body_shape(obj):
    keys = obj.data.shape_keys
    if not keys:
        return
    blocks = keys.key_blocks
    body = [k for k in blocks[1:] if k.name.startswith("$") or k.name in {os.path.basename(f) for f in spec.get("targets", {})}]
    if not body:
        return
    delta = [Vector() for _ in obj.data.vertices]
    for key in body:
        for i, point in enumerate(key.data):
            delta[i] += (point.co - key.relative_key.data[i].co) * key.value
    for key in [k for k in blocks if k not in body]:
        for i, point in enumerate(key.data):
            point.co = point.co + delta[i]
    for key in reversed(body):
        obj.shape_key_remove(key)
    for i, vertex in enumerate(obj.data.vertices):
        vertex.co = keys.key_blocks[0].data[i].co


bake_body_shape(base)
ExportService.bake_modifiers_remove_helpers(base, bake_masks=True, bake_subdiv=False, remove_helpers=True)
for bone in rig.data.bones:
    bone.name = bone.name.replace("mixamorig:", "")
bpy.context.view_layer.update()


def ground_fix():
    """Targets that change leg length lift the feet off z = 0: drop the whole figure (all meshes and bones) back onto the ground."""
    zmin = min(v.co.z for v in base.data.vertices)
    if abs(zmin) < 1e-4:
        return
    for o in [x for x in bpy.data.objects if x.type == "MESH"]:
        ks_ = o.data.shape_keys.key_blocks if o.data.shape_keys else None
        if ks_:
            for kb in ks_:
                for pt in kb.data:
                    pt.co.z -= zmin
            for i_, v in enumerate(o.data.vertices):
                v.co = ks_[0].data[i_].co
        else:
            for v in o.data.vertices:
                v.co.z -= zmin
    bpy.ops.object.select_all(action="DESELECT")
    bpy.context.view_layer.objects.active = rig
    rig.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    for eb in rig.data.edit_bones:
        eb.head.z -= zmin
        eb.tail.z -= zmin
    bpy.ops.object.mode_set(mode="OBJECT")
    bpy.context.view_layer.update()
    print("GROUND shifted", round(zmin, 4))


ground_fix()


def relax_hands(amount):
    """Bake a relaxed, slightly curled hand into the rest mesh (the stage rig has only index and thumb bones, so the shape must be right at rest)."""
    from mathutils import Quaternion
    curls = {"Index": (14, 22, 14), "Middle": (18, 26, 16), "Ring": (22, 30, 18), "Pinky": (26, 34, 20), "Thumb": (5, 12, 10)}
    MW = rig.matrix_world
    R3 = MW.to_3x3()
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    ev = base.evaluated_get(dg)
    before = [v.co.copy() for v in ev.to_mesh().vertices]
    ev.to_mesh_clear()
    for side, sgn in (("Left", 1), ("Right", -1)):
        hb = rig.data.bones[side + "Hand"]
        hh = MW @ hb.head_local
        mid = MW @ rig.data.bones[side + "HandMiddle1"].head_local
        d = (mid - hh).normalized()
        s = ((MW @ rig.data.bones[side + "HandThumb1"].head_local) - (MW @ rig.data.bones[side + "HandPinky1"].head_local)).normalized()
        n = d.cross(s).normalized()
        if n.dot(Vector((-sgn * 0.5, 0, -1))) < 0:
            n = -n
        for finger, angles in curls.items():
            for j, ang in enumerate(angles, 1):
                name = f"{side}Hand{finger}{j}"
                bone = rig.data.bones[name]
                bd = (R3 @ (bone.tail_local - bone.head_local)).normalized()
                axis_w = bd.cross(n).normalized()
                axis_l = (bone.matrix_local.to_3x3().inverted() @ (R3.inverted() @ axis_w)).normalized()
                pb = rig.pose.bones[name]
                pb.rotation_mode = "QUATERNION"
                pb.rotation_quaternion = Quaternion(axis_l, math.radians(ang * amount))
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    ev = base.evaluated_get(dg)
    after = [v.co.copy() for v in ev.to_mesh().vertices]
    ev.to_mesh_clear()
    for pb in rig.pose.bones:
        pb.rotation_quaternion = Quaternion((1, 0, 0, 0))
    bpy.context.view_layer.update()
    keys_ = base.data.shape_keys.key_blocks if base.data.shape_keys else []
    moved = 0
    for i in range(len(before)):
        dlt = after[i] - before[i]
        if dlt.length < 1e-7:
            continue
        moved += 1
        if keys_:
            for kb in keys_:
                kb.data[i].co += dlt
            base.data.vertices[i].co = keys_[0].data[i].co
        else:
            base.data.vertices[i].co += dlt
    print("RELAXED hand vertices", moved)


if spec.get("handCurl", 1.0):
    relax_hands(spec.get("handCurl", 1.0))


def srgb(hex_colour):
    values = [int(hex_colour[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in values] + [1.0]


def tint(obj, colour):
    for material in obj.data.materials:
        tree = material.node_tree
        for node in [n for n in tree.nodes if n.type == "BSDF_PRINCIPLED"]:
            socket = node.inputs["Base Color"]
            if socket.is_linked:
                source = socket.links[0].from_socket
                mix = tree.nodes.new("ShaderNodeMix")
                mix.data_type, mix.blend_type = "RGBA", "MULTIPLY"
                mix.inputs["Factor"].default_value = 1.0
                tree.links.new(source, mix.inputs[6])
                mix.inputs[7].default_value = srgb(colour)
                tree.links.new(mix.outputs[2], socket)
            else:
                socket.default_value = srgb(colour)


if spec.get("skinTint"):
    tint(base, spec["skinTint"])
for part, colour in spec.get("tints", {}).items():
    for o in added.get(part, []):
        tint(o, colour)

# ---------------------------------------------------------------- body facts (all in world space, Z up, face -Y)
M = base.matrix_world
verts = [M @ v.co for v in base.data.vertices]
normals = [(M.to_3x3() @ v.normal).normalized() for v in base.data.vertices]
bone_names = {b.name for b in rig.data.bones}
group_name = {g.index: g.name for g in base.vertex_groups}
weights = []
for v in base.data.vertices:
    w = {group_name[g.group]: g.weight for g in v.groups if group_name[g.group] in bone_names and g.weight > 0}
    total = sum(w.values()) or 1.0
    weights.append({k: x / total for k, x in w.items()})
dom = [max(w, key=w.get) if w else "Hips" for w in weights]
height = max(v.z for v in verts)


def bone_head(name):
    return rig.matrix_world @ rig.data.bones[name].head_local


def bone_tail(name):
    return rig.matrix_world @ rig.data.bones[name].tail_local


def share(i, *prefixes):
    return sum(x for k, x in weights[i].items() if any(p in k for p in prefixes))


# ---------------------------------------------------------------- materials
def fabric_normal(name, size, kind, strength):
    """Small tiling normal map: woven cloth, knit or leather grain."""
    img = bpy.data.images.new(name, size, size, alpha=True)
    img.colorspace_settings.name = "Non-Color"

    def h(x, y):
        if kind == "knit":
            return abs(math.sin(math.pi * (x / 8 + 0.5 * abs(((y / 6) % 1) - 0.5)))) * 1.4
        if kind == "curl":
            return noise.noise(Vector((x / 5.5, y / 5.5, 0.5))) * 0.9 + noise.noise(Vector((x / 2.2, y / 2.2, 3))) * 0.3
        if kind == "cord":
            return abs(math.sin(math.pi * x / 11)) * 1.9 + noise.noise(Vector((x / 3, y / 3, 1.1))) * 0.15
        if kind == "leather":
            return noise.noise(Vector((x / 7, y / 7, 0.3))) * 1.6 + noise.noise(Vector((x / 2.5, y / 2.5, 2))) * 0.4
        return noise.noise(Vector((x / 1.7, y / 1.7, 0.7))) + 0.35 * math.sin(x * 2.1) * math.sin(y * 2.1)

    hm = [[h(x, y) for x in range(size)] for y in range(size)]
    px = []
    for y in range(size):
        for x in range(size):
            dx = (hm[y][(x + 1) % size] - hm[y][x - 1]) * strength
            dy = (hm[(y + 1) % size][x] - hm[y - 1][x]) * strength
            n = Vector((-dx, -dy, 1)).normalized()
            px.extend((n.x * 0.5 + 0.5, n.y * 0.5 + 0.5, n.z * 0.5 + 0.5, 1))
    img.pixels = px
    img.pack()
    return img


NORMALS = {}
made_materials = {}


def material(name, colour, rough=0.8, kind=None, metal=0.0, sheen=0.0, sheen_colour="#ffffff", vertex_colour=False, colour_image=None):
    if name in made_materials:
        return made_materials[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    tree = m.node_tree
    b = next(n for n in tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = srgb(colour)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if sheen:
        b.inputs["Sheen Weight"].default_value = sheen
        b.inputs["Sheen Tint"].default_value = srgb(sheen_colour)
        b.inputs["Sheen Roughness"].default_value = 0.45
    if kind:
        if kind not in NORMALS:
            NORMALS[kind] = fabric_normal("n_" + kind, 128, kind, {"knit": 1.2, "leather": 0.9, "cord": 1.1, "curl": 1.0}.get(kind, 0.8))
        tex = tree.nodes.new("ShaderNodeTexImage")
        tex.image = NORMALS[kind]
        nm = tree.nodes.new("ShaderNodeNormalMap")
        nm.inputs["Strength"].default_value = 0.7
        tree.links.new(tex.outputs["Color"], nm.inputs["Color"])
        tree.links.new(nm.outputs["Normal"], b.inputs["Normal"])
    if colour_image is not None:
        ct = tree.nodes.new("ShaderNodeTexImage")
        ct.image = colour_image
        tree.links.new(ct.outputs["Color"], b.inputs["Base Color"])
    if vertex_colour:
        a = tree.nodes.new("ShaderNodeVertexColor")
        a.layer_name = "col"
        tree.links.new(a.outputs["Color"], b.inputs["Base Color"])
    made_materials[name] = m
    return m


# ---------------------------------------------------------------- mesh helpers
def make_object(name, positions, faces, mat, skin, uvs=None, colours=None, smooth=True):
    """skin: one {bone: weight} per vertex."""
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(p) for p in positions], [], faces)
    me.update()
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
    obj = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(obj)
    me.materials.append(mat)
    layer = me.uv_layers.new(name="UVMap")
    for poly in me.polygons:
        n = poly.normal
        for li in poly.loop_indices:
            vi = me.loops[li].vertex_index
            if uvs:
                layer.data[li].uv = uvs[vi]
            else:  # box projection in metres, one tile = 6 cm
                p = me.vertices[vi].co
                a = (p.x, p.z) if abs(n.y) >= max(abs(n.x), abs(n.z)) else ((p.y, p.z) if abs(n.x) >= abs(n.z) else (p.x, p.y))
                layer.data[li].uv = (a[0] / 0.06, a[1] / 0.06)
    if colours:
        c = me.color_attributes.new(name="col", type="FLOAT_COLOR", domain="POINT")
        for i, col in enumerate(colours):
            c.data[i].color = col
    groups = {}
    for i, w in enumerate(skin):
        for bone, x in w.items():
            if bone not in groups:
                groups[bone] = obj.vertex_groups.new(name=bone)
            groups[bone].add([i], x, "REPLACE")
    obj.parent = rig
    mod = obj.modifiers.new("Armature", "ARMATURE")
    mod.object = rig
    return obj


adjacency = [set() for _ in verts]
for e in base.data.edges:
    a, b = e.vertices
    adjacency[a].add(b)
    adjacency[b].add(a)


# cloth hangs from a softened body: no navel, chest or groin detail shows through a coat
soft = list(verts)
soft_ids = [i for i in range(len(verts)) if sum(x for k, x in weights[i].items() if any(p in k for p in ("Hips", "Spine", "UpLeg", "Shoulder"))) > 0.5]
for _ in range(40):
    step = {i: soft[i].lerp(sum((soft[j] for j in adjacency[i]), Vector()) / len(adjacency[i]), 0.6) for i in soft_ids}
    for i, q in step.items():
        out = (q - verts[i]).dot(normals[i])
        if out < -0.008:  # never sink far under the skin (the garment adds its own thickness)
            q += normals[i] * (-0.008 - out)
        soft[i] = q
for _ in range(12):
    step = {i: soft[i].lerp(sum((soft[j] for j in adjacency[i]), Vector()) / len(adjacency[i]), 0.5) for i in soft_ids}
    for i, q in step.items():
        soft[i] = q + normals[i] * 0.0006  # no clamp: this pass irons out the last small points
sn = list(normals)
for _ in range(14):
    step = {i: (sn[i] + sum((sn[j] for j in adjacency[i]), Vector())).normalized() for i in soft_ids}
    for i, q in step.items():
        sn[i] = q


def plain_front(obj, lo_z, hi_z):
    """Children's coats: the whole front is rebuilt as one even rounded wall, so no body detail can read through."""
    vs = obj.data.vertices
    span = hi_z - lo_z
    cy = sum(v.co.y for v in vs if lo_z < v.co.z < hi_z) / max(1, sum(1 for v in vs if lo_z < v.co.z < hi_z))
    def band(f0, f1):
        return [v.co for v in vs if lo_z + f0 * span <= v.co.z < lo_z + f1 * span]
    a = max(abs(p.x) for p in band(0.15, 0.4))
    d_low = max(cy - p.y for p in band(0.12, 0.35) if abs(p.x) < a * 0.3)
    d_high = max(cy - p.y for p in band(0.55, 0.72) if abs(p.x) < a * 0.3) + 0.002
    for v in vs:
        p = v.co
        h = (p.z - lo_z) / span
        x = abs(p.x) / a
        if p.y >= cy or x >= 1.12 or h < 0 or h > 0.96:
            continue
        b = d_low + (d_high - d_low) * min(1.0, max(0.0, (h - 0.25) / 0.38))
        want = b * (1 - min(0.95, x) ** 2.6) ** (1 / 2.6)
        fade = min(1.0, max(0.0, (1.12 - x) / 0.25)) * min(1.0, max(0.0, (0.96 - h) / 0.16)) * min(1.0, h / 0.08)
        arm = sum(g.weight for g in v.groups if "Arm" in obj.vertex_groups[g.group].name)  # sleeves keep their shape
        fade *= max(0.0, 1.0 - arm * 2.2)
        depth = cy - p.y
        p.y = cy - (depth + (want - depth) * fade)
    obj.data.update()


def relax_front(obj, lo_z, hi_z, passes=30):
    """Even out what is left on the chest and belly of a child's top (front only, sleeves and openings kept)."""
    me = obj.data
    near = [[] for _ in me.vertices]
    for e in me.edges:
        a_, b_ = e.vertices
        near[a_].append(b_)
        near[b_].append(a_)
    span = hi_z - lo_z
    cy = sum(v.co.y for v in me.vertices) / len(me.vertices)
    move = [i for i, v in enumerate(me.vertices) if v.co.y < cy and 0.08 < (v.co.z - lo_z) / span < 0.92 and len(near[i]) > 3
            and sum(g.weight for g in v.groups if "Arm" in obj.vertex_groups[g.group].name) < 0.3]
    for _ in range(passes):
        new = {i: me.vertices[i].co.lerp(sum((me.vertices[j].co for j in near[i]), Vector()) / len(near[i]), 0.55) for i in move}
        for i, q in new.items():
            q.y = min(q.y, me.vertices[i].co.y + 0.0006)  # never sink toward the body
            me.vertices[i].co = q
    me.update()


def garment(name, keep, mat, thickness, smooth=4, extra=None):
    """A piece of clothing shaped from the body surface: faces where keep(i) holds, pushed out and relaxed."""
    inside = [keep(i) for i in range(len(verts))]
    faces = [list(p.vertices) for p in base.data.polygons if all(inside[i] for i in p.vertices)]
    used = sorted({i for f in faces for i in f})
    if not used:
        raise SystemExit("empty garment " + name)
    pos = {i: soft[i] + sn[i] * (thickness + (extra(i) if extra else 0)) for i in used}
    edge_count = {}
    for f in faces:
        for k in range(len(f)):
            e = tuple(sorted((f[k], f[(k + 1) % len(f)])))
            edge_count[e] = edge_count.get(e, 0) + 1
    rim = {i for e, c in edge_count.items() if c == 1 for i in e}
    for _ in range(smooth):
        new = {}
        for i in used:
            if i in rim:
                continue
            near = [pos[j] for j in adjacency[i] if j in pos]
            avg = sum(near, Vector()) / len(near)
            q = pos[i].lerp(avg, 0.6)
            out = (q - soft[i]).dot(sn[i])
            if out < thickness * 0.75:  # relaxing must not sink the cloth into the body
                q += sn[i] * (thickness * 0.75 - out)
            new[i] = q
        pos.update(new)
    index = {i: k for k, i in enumerate(used)}
    obj = make_object(name, [pos[i] for i in used], [[index[i] for i in f] for f in faces], mat,
                      [weights[i] for i in used])
    loops = boundary_loops([[index[i] for i in f] for f in faces])
    return obj, [[(pos[used[k]], weights[used[k]]) for k in loop] for loop in loops], set(used) - rim


def boundary_loops(faces):
    count, direct = {}, {}
    for f in faces:
        for k in range(len(f)):
            a, b = f[k], f[(k + 1) % len(f)]
            count[tuple(sorted((a, b)))] = count.get(tuple(sorted((a, b))), 0) + 1
            direct[(a, b)] = True
    nxt = {a: b for (a, b) in direct if count[tuple(sorted((a, b)))] == 1}
    loops, seen = [], set()
    for start in list(nxt):
        if start in seen:
            continue
        loop, v = [], start
        while v is not None and v not in seen:
            seen.add(v)
            loop.append(v)
            v = nxt.get(v)
        if len(loop) > 5:
            loops.append(loop)
    return loops


def smooth_path(pts, closed, n):
    for _ in range(n):
        out = []
        for i, p in enumerate(pts):
            if not closed and i in (0, len(pts) - 1):
                out.append(p)
                continue
            out.append(p * 0.5 + (pts[i - 1] + pts[(i + 1) % len(pts)]) * 0.25)
        pts = out
    return pts


def tube(name, path, skin, radius, mat, closed=True, sides=8, fluff=0.0):
    """A trim along a path: fur (fluff > 0), piping, strap or belt."""
    pts = smooth_path([p.copy() for p in path], closed, 6)
    pos, wt, faces = [], [], []
    n = len(pts)
    for i, p in enumerate(pts):
        t = (pts[(i + 1) % n if closed else min(i + 1, n - 1)] - pts[i - 1 if (closed or i) else 0]).normalized()
        u = t.orthogonal().normalized()
        if i:
            prev = pos[-sides] - pts[i - 1]
            u = (prev - t * prev.dot(t)).normalized()
        v = t.cross(u)
        for s in range(sides):
            a = 2 * math.pi * s / sides
            pos.append(p + (u * math.cos(a) + v * math.sin(a)) * radius)
            wt.append(skin[i])
    for i in range(n if closed else n - 1):
        for s in range(sides):
            a, b = i * sides + s, i * sides + (s + 1) % sides
            c, d = ((i + 1) % n) * sides + (s + 1) % sides, ((i + 1) % n) * sides + s
            faces.append([a, b, c, d])
    obj = make_object(name, pos, faces, mat, wt)
    if fluff:  # fur: thousands of short tufts over the core
        tufts(name + "_fur", obj, fluff, mat_fur_strand)
    return obj


mat_fur_strand = material("fur_strand", spec.get("fur", "#eeece6"), rough=0.95, sheen=0.5)


def tufts(name, source, length, mat, density=5200):
    me = source.data
    me.calc_loop_triangles()
    tris = me.loop_triangles
    areas = [t.area for t in tris]
    total = sum(areas)
    count = int(min(5200, total * density * 20))
    pos, faces, wt = [], [], []
    names = {g.index: g.name for g in source.vertex_groups}
    for t in rnd.choices(range(len(tris)), weights=areas, k=count):
        tri = tris[t]
        a, b = rnd.random(), rnd.random()
        if a + b > 1:
            a, b = 1 - a, 1 - b
        p0, p1, p2 = (me.vertices[i].co for i in tri.vertices)
        p = p0 + (p1 - p0) * a + (p2 - p0) * b
        n = tri.normal.copy()
        side = n.orthogonal().normalized() * length * 0.22
        tip = p + (n + Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1.3, 0.6))) * 0.6).normalized() * length * rnd.uniform(0.6, 1.3)
        k = len(pos)
        pos += [p - side, p + side, tip]
        faces.append([k, k + 1, k + 2])
        w = {names[g.group]: g.weight for g in me.vertices[tri.vertices[0]].groups}
        wt += [w, w, w]
    obj = make_object(name, pos, faces, mat, wt, smooth=False)
    obj.data.materials[0].use_backface_culling = False
    return obj


# ---------------------------------------------------------------- strand hair and beard
keys = base.data.shape_keys.key_blocks if base.data.shape_keys else []


def key_delta(name, i):
    return M.to_3x3() @ (keys[name].data[i].co - keys[0].data[i].co)


# mouth and eye landmarks from what the face shapes move
def moved_centre(name, minimum=0.35):
    d = [key_delta(name, i).length for i in range(len(verts))]
    top = max(d)
    sel = [i for i in range(len(verts)) if d[i] > top * minimum]
    return sum((verts[i] for i in sel), Vector()) / len(sel)


mouth = moved_centre("mouthPucker")
mouth_corner = moved_centre("mouthSmileLeft", 0.7)
eye_l = moved_centre("eyeBlinkLeft", 0.5)
head_verts = [i for i in range(len(verts)) if share(i, "Head", "Neck") > 0.55]
face_tree = KDTree(len(head_verts))
for i in head_verts:
    face_tree.insert(verts[i], i)
face_tree.balance()
mouth_w = abs(mouth_corner.x) or 0.03
head_centre = Vector((0, sum(verts[i].y for i in head_verts if abs(verts[i].z - eye_l.z) < 0.03) /
                      max(1, sum(1 for i in head_verts if abs(verts[i].z - eye_l.z) < 0.03)), eye_l.z))


def sample_region(predicate, count):
    polys = [p for p in base.data.polygons if all(i in head_set for i in p.vertices)]
    cand, areas = [], []
    for p in polys:
        c = sum((verts[i] for i in p.vertices), Vector()) / len(p.vertices)
        n = sum((normals[i] for i in p.vertices), Vector()).normalized()
        if predicate(c, n, True):
            cand.append(p)
            areas.append(p.area)
    out, guard = [], 0
    while cand and len(out) < count and guard < count * 8:
        guard += 1
        p = rnd.choices(cand, weights=areas)[0]
        ids = list(p.vertices)
        w = [rnd.random() ** 1.5 + 0.02 for _ in ids]
        s = sum(w)
        q = sum((verts[i] * (x / s) for i, x in zip(ids, w)), Vector())
        n = sum((normals[i] * (x / s) for i, x in zip(ids, w)), Vector()).normalized()
        if predicate(q, n, False):
            out.append((q, n, ids[max(range(len(w)), key=w.__getitem__)]))
    return out


head_set = set(head_verts)


def strands(name, roots, flow, length, width, colours, segments=6, lift=0.5, curl=0.006, follow=True):
    """Flat tapered ribbons grown from the skin. follow: copy the face shapes so a beard moves with the mouth."""
    pos, faces, wt, col, source = [], [], [], [], []
    for k, (p, n, vi) in enumerate(roots):
        ln = length(p) * rnd.uniform(0.75, 1.2)
        d = (n * lift + flow(p, n)).normalized()
        q = p - n * 0.0015
        phase = rnd.random() * 7
        base_col = colours[rnd.randrange(len(colours))]
        c = srgb(base_col)
        first = len(pos)
        for s in range(segments + 1):
            f = s / segments
            side = d.cross(n)
            side = side.normalized() if side.length > 1e-4 else d.orthogonal().normalized()
            half = width * (1 - f * 0.85) * 0.5
            wave = side * math.sin(phase + f * 9) * curl * f + n * math.cos(phase + f * 8) * curl * 0.6 * f
            pos += [q + wave - side * half, q + wave + side * half]
            col += [c, c]
            wt += [{"Head": 1.0}] * 2 if p.z > mouth.z - 0.05 else [{"Head": 0.75, "Neck": 0.25}] * 2
            source += [(vi, 1.0 - 0.45 * f)] * 2
            d = (d + flow(q, n) * 0.55).normalized()
            q = q + d * (ln / segments)
        for s in range(segments):
            a = first + s * 2
            faces.append([a, a + 1, a + 3, a + 2])
    mat = material(name + "_mat", colours[0], rough=0.62, vertex_colour=True)
    mat.use_backface_culling = False
    obj = make_object(name, pos, faces, mat, wt, colours=col, smooth=True)
    if follow and keys:
        obj.shape_key_add(name="Basis")
        for key in keys[1:]:
            moved = {}
            for vi, _ in source:
                if vi not in moved:
                    moved[vi] = key_delta(key.name, vi)
            if max((d.length for d in moved.values()), default=0) < 0.0015:
                continue
            new = obj.shape_key_add(name=key.name, from_mix=False)
            new.value = 0.0  # a new key must start off, or the export switches every face shape on
            for i, (vi, f) in enumerate(source):
                new.data[i].co = obj.data.shape_keys.key_blocks[0].data[i].co + moved[vi] * f
    return obj


def soft_clumps(name, balls, mat, follow, voxel=0.0055, fluff=0.0028, shapes=True):
    """Rounded locks: spheres fused into one soft form (the same way the horse is built). balls: (centre, radius).
    follow(p) says how much a vertex moves with the face shape under it, so the mouth stays free to sing."""
    from mathutils import noise
    from mathutils.kdtree import KDTree
    bm = bmesh.new()
    for c, r in balls:
        tmp = bmesh.new()
        bmesh.ops.create_icosphere(tmp, subdivisions=3, radius=r)
        bmesh.ops.translate(tmp, verts=tmp.verts, vec=c)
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
    bpy.context.view_layer.objects.active = o
    for kind, opts in (("REMESH", {"mode": "VOXEL", "voxel_size": voxel}), ("SMOOTH", {"factor": 0.6, "iterations": 5}), ("DECIMATE", {"ratio": 0.45})):
        m = o.modifiers.new(kind.lower(), kind)
        for k, v in opts.items():
            setattr(m, k, v)
        bpy.ops.object.modifier_apply(modifier=m.name)
    me = o.data
    me.update()
    normals_ = [v.normal.copy() for v in me.vertices]
    pos = [v.co.copy() + n * (noise.noise(v.co * 170) * fluff) for v, n in zip(me.vertices, normals_)]
    faces = [list(p.vertices) for p in me.polygons]
    bpy.data.objects.remove(o, do_unlink=True)
    tree = KDTree(len(head_verts))
    for i in head_verts:
        tree.insert(verts[i], i)
    tree.balance()
    near = [tree.find(p)[1] for p in pos]
    wt = [{"Head": 1.0} if p.z > mouth.z - 0.07 else {"Head": 0.7, "Neck": 0.3} for p in pos]
    obj = make_object(name, pos, faces, mat, wt, smooth=True)
    if keys and shapes:
        obj.shape_key_add(name="Basis")
        for key in keys[1:]:
            moved = {i: key_delta(key.name, i) for i in set(near)}
            if max((d.length for d in moved.values()), default=0) < 0.0015:
                continue
            new = obj.shape_key_add(name=key.name, from_mix=False)
            new.value = 0.0
            for n_, i in enumerate(near):
                new.data[n_].co = pos[n_] + moved[i] * follow(pos[n_])
    return obj, pos, normals_, near


def soft_beard(cfg):
    white = material("beard_soft_mat", cfg.get("colour", "#F4F2EC"), rough=0.9, sheen=0.3)
    tree = BVHTree.FromPolygons(verts, [list(p.vertices) for p in base.data.polygons])
    chin = tree.ray_cast(Vector((0, -2, mouth.z - 0.032)), Vector((0, 1, 0)))[0]

    def front(x, z, out):
        hit = tree.ray_cast(Vector((x, -2, z)), Vector((0, 1, 0)))[0]
        y = hit.y if hit is not None and hit.y < head_centre.y else chin.y + abs(x) * 0.5
        return Vector((x, y - out, z))

    mz = mouth.z
    balls = []
    for s in (1, -1):
        chain = [(Vector((s * 0.076, head_centre.y - 0.012, mz + 0.040)), 0.010), (Vector((s * 0.074, head_centre.y - 0.024, mz + 0.016)), 0.014),
                 (front(s * 0.062, mz - 0.006, -0.007), 0.018), (front(s * 0.050, mz - 0.022, 0.001), 0.023), (front(s * 0.040, mz - 0.034, 0.006), 0.024),
                 (front(s * 0.056, mz - 0.036, -0.006), 0.024)]
        for (p0, r0), (p1, r1) in zip(chain, chain[1:]):
            balls += [(p0.lerp(p1, k / 4), r0 + (r1 - r0) * k / 4) for k in range(5)]
    for x, dz, r, y in ((0.0, -0.040, 0.021, 0.004), (0.028, -0.044, 0.024, 0.004), (-0.028, -0.044, 0.024, 0.004),
                        (0.050, -0.062, 0.029, 0.000), (-0.050, -0.062, 0.029, 0.000), (0.016, -0.070, 0.033, -0.014), (-0.016, -0.070, 0.033, -0.014),
                        (0.040, -0.096, 0.029, -0.014), (-0.040, -0.096, 0.029, -0.014), (0.0, -0.104, 0.036, -0.026),
                        (0.019, -0.128, 0.027, -0.028), (-0.019, -0.128, 0.027, -0.028), (0.0, -0.152, 0.024, -0.030)):
        balls.append((Vector((x, chin.y - y - 0.002 if y > 0 else chin.y + y, mz + dz)), r))
    follow = lambda p: max(0.15, min(0.9, 1.0 - (mz - p.z) / 0.14))
    obj, pos, nrm, near = soft_clumps("beard_soft", balls, white, follow)
    # a short fuzz over the form, so it reads as hair and not as clay
    pick = rnd.sample(range(len(pos)), min(1500, len(pos)))
    strands("beard_fuzz", [(pos[i], nrm[i], near[i]) for i in pick], lambda p, n: Vector((p.x * 0.8, -0.05, -1.0)).normalized(),
            lambda p: 0.011, 0.0022, cfg.get("colours", ["#F7F5F0", "#ECE9E1"]), segments=3, lift=0.35, curl=0.002)

    tache = []
    for s in (1, -1):
        path = [(0.003, 0.018, 0.0098), (0.016, 0.015, 0.0112), (0.030, 0.012, 0.0100), (0.043, 0.012, 0.0080), (0.052, 0.018, 0.0060), (0.056, 0.026, 0.0045)]
        for (x0, z0, r0), (x1, z1, r1) in zip(path, path[1:]):
            for k in range(5):
                f = k / 5
                x, z, r = x0 + (x1 - x0) * f, z0 + (z1 - z0) * f, r0 + (r1 - r0) * f
                tache.append((front(s * x, mz + z, r * 0.7), r))
    soft_clumps("moustache_soft", tache, white, lambda p: 0.55, voxel=0.004, fluff=0.0018)


def soft_brows(cfg):
    white = material("brow_soft_mat", "#F4F2EC", rough=0.9, sheen=0.5)
    tree = BVHTree.FromPolygons(verts, [list(p.vertices) for p in base.data.polygons])
    balls = []
    for s in (1, -1):
        for k in range(15):
            f = k / 14
            x = s * (0.014 + 0.044 * f)
            z = eye_l.z + 0.024 + 0.006 * math.sin(f * math.pi) - 0.004 * f
            r = 0.0045 + 0.0028 * math.sin(f * math.pi)
            hit = tree.ray_cast(Vector((x, -2, z)), Vector((0, 1, 0)))[0]
            balls.append((Vector((x, hit.y - r * 0.45, z)), r))
    soft_clumps("white_brows", balls, white, lambda p: 1.0, voxel=0.003, fluff=0.0016)


def beard(cfg):
    colours = cfg.get("colours", ["#f4f2ee", "#e7e4dd", "#dcd8d0", "#fbfaf7"])
    L = cfg.get("length", 0.16)
    ear_y = head_centre.y + 0.005
    chin_z = mouth.z - 0.045

    def lips(p):
        return ((p.x / (mouth_w * 1.75)) ** 2 + ((p.z - mouth.z - 0.001) / 0.021) ** 2) < 1

    def region(p, n, coarse):
        if p.y > ear_y or n.z > 0.75 or lips(p):
            return False
        side = min(1.0, abs(p.x) / 0.07)
        top = mouth.z - 0.012 + (eye_l.z - 0.024 - (mouth.z - 0.012)) * max(0.0, (side - 0.45) / 0.55)
        if abs(p.x) < mouth_w * 1.5 and p.z > mouth.z - 0.019:
            return False
        return chin_z - 0.065 < p.z < top

    def flow(p, n):
        return Vector((p.x * 1.2, -0.12, -1.0)).normalized()

    def length(p):
        centre = max(0.0, 1 - abs(p.x) / 0.075)
        low = max(0.0, min(1.0, (mouth.z - p.z) / 0.055))
        return 0.014 + L * centre * low ** 1.8 + 0.045 * low

    strands("beard_main", sample_region(region, cfg.get("count", 2600)), flow, length, 0.0042, colours, segments=7, lift=0.55, curl=0.007)
    strands("beard_under", sample_region(region, 1600), flow, lambda p: length(p) * 0.42, 0.007, colours[1:], segments=4, lift=0.25)

    def stache(p, n, coarse):
        return abs(p.x) < mouth_w * 0.95 and mouth.z + 0.014 < p.z < mouth.z + 0.026 and n.y < -0.35

    strands("moustache", sample_region(stache, 340), lambda p, n: Vector((1.0 if p.x > 0 else -1.0, 0.1, -0.2 - abs(p.x) * 9)).normalized(),
            lambda p: 0.032 + abs(p.x) * 0.7, 0.0026, colours, segments=6, lift=0.2, curl=0.003)


def head_hair(cfg):
    colours = cfg.get("colours", ["#f4f2ee", "#e4e0d8"])
    brow_z = eye_l.z + 0.045

    def region(p, n, coarse):
        if p.z < mouth.z - 0.01:
            return False
        front = p.y < head_centre.y - 0.03
        if front and p.z < brow_z + cfg.get("hairline", 0.03):
            return False
        if p.y < head_centre.y + 0.012 and p.z < brow_z + 0.02:
            return False
        return p.y > head_centre.y - 0.09 and (p.z > eye_l.z - 0.07)

    def flow(p, n):
        return Vector((n.x * 0.25, 0.35 if p.y > head_centre.y - 0.04 else 0.1, -1.0)).normalized()

    strands("head_hair", sample_region(region, cfg.get("count", 1700)), flow, lambda p: cfg.get("length", 0.11), 0.005, colours,
            segments=6, lift=0.4, curl=cfg.get("curl", 0.006), follow=False)


def brows(cfg):
    def region(p, n, coarse):
        a = abs(p.x)
        arch = eye_l.z + 0.021 + 0.004 * math.sin(max(0.0, min(1.0, (a - 0.012) / 0.045)) * math.pi)
        return 0.012 < a < 0.057 and abs(p.z - arch) < 0.0045 and n.y < -0.3

    strands("white_brows", sample_region(region, 260), lambda p, n: Vector((1.0 if p.x > 0 else -1.0, 0, 0.15)).normalized(),
            lambda p: 0.014, 0.0022, cfg.get("colours", ["#f1efe9"]), segments=3, lift=0.45, curl=0.001)


# ---------------------------------------------------------------- Santa's wardrobe
def ring_around(z, count, grow, filt):
    """Outline of the body at height z, as a smooth loop (for hems and belts)."""
    sel = [i for i in range(len(verts)) if abs(verts[i].z - z) < 0.035 and filt(i)]
    c = sum((verts[i] for i in sel), Vector()) / len(sel)
    radii = []
    for k in range(count):
        a = 2 * math.pi * k / count
        d = Vector((math.cos(a), math.sin(a), 0))
        radii.append(max(0.02, max(((verts[i] - c).x * d.x + (verts[i] - c).y * d.y) for i in sel)) + grow)
    radii = [(radii[k - 1] + 2 * radii[k] + radii[(k + 1) % count]) / 4 for k in range(count)]
    return Vector((c.x, c.y, z)), radii


def santa(cfg):
    red = material("velvet_red", cfg.get("red", "#9E1B2C"), rough=0.86, kind="weave", sheen=0.7, sheen_colour="#ff8a86")
    trousers = material("charcoal_wool", cfg.get("trousers", "#2b2d33"), rough=0.92, kind="weave", sheen=0.35, sheen_colour="#8a90a0")
    fur = material("fur", spec.get("fur", "#eeece6"), rough=0.97, sheen=0.6)
    black = material("leather_black", "#17120f", rough=0.42, kind="leather")
    brass = material("iron", "#8d8a84", rough=0.4, metal=1.0)
    gauntlet = material("leather_brown", "#5a3a22", rough=0.55, kind="leather")
    hips, neck_z = bone_head("Hips").z, bone_head("Neck").z
    knee = bone_head("LeftLeg").z
    wrist = abs(bone_head("LeftHand").x)
    torso = ("Hips", "Spine", "Shoulder", "Arm")
    belly = lambda i: cfg.get("belly", 0.15) * math.exp(-((verts[i].z - hips - 0.11) / 0.14) ** 2) * max(0.0, -normals[i].y * 0.8 + 0.2) + 0.014 * math.exp(-((verts[i].z - hips - 0.12) / 0.2) ** 2) + 0.008 * (share(i, "Arm") > 0.5) + cfg.get("round", 0.0) * math.exp(-((verts[i].z - hips - 0.1) / 0.17) ** 2) * (1.0 - min(1.0, share(i, "Arm") * 2.0)) + cfg.get("puff", 0.0) * min(1.0, share(i, "Arm", "ForeArm", "Shoulder") * 1.4) * max(0.0, min(1.0, (wrist - abs(verts[i].x)) / 0.05)) + cfg.get("chest", 0.0) * math.exp(-((verts[i].z - hips - 0.3) / 0.15) ** 2) * (1.0 - min(1.0, share(i, "Arm") * 2.0))

    coat, coat_loops, covered = garment("coat", lambda i: share(i, *torso, "Neck") > 0.5 and share(i, "Hand", "UpLeg") < 0.5
                                        and hips - 0.05 < verts[i].z < neck_z + 0.015 and abs(verts[i].x) < wrist + 0.012,
                                        red, 0.026, smooth=int(cfg.get("coatSmooth", 26)), extra=belly)
    bm = bmesh.new()
    bm.from_mesh(coat.data)
    flat = [v for v in bm.verts if hips + 0.17 < v.co.z < neck_z - 0.06 and v.co.y < 0 and abs(v.co.x) < 0.2]
    for _ in range(int(cfg.get("iron", 0))):
        bmesh.ops.smooth_vert(bm, verts=flat, factor=0.6, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    # nothing on the chest may stand proud of one round curve taken from the middle of the coat
    if cfg.get("iron", 0):
        mid = [v.co for v in bm.verts if abs(v.co.x) < 0.012 and v.co.y < 0]
        for v in flat:
            level = [p.y for p in mid if abs(p.z - v.co.z) < 0.025]
            if level:
                v.co.y = max(v.co.y, min(level) + 1.7 * v.co.x * v.co.x)
        for _ in range(8):
            bmesh.ops.smooth_vert(bm, verts=flat, factor=0.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    bm.to_mesh(coat.data)
    bm.free()
    coat.data.update()
    pants, _, c2 = garment("trousers", lambda i: share(i, "Hips", "UpLeg", "Leg", "Spine") > 0.5 and knee * 0.62 < verts[i].z < hips + 0.05,
                           trousers, 0.030, smooth=10, extra=lambda i: cfg.get("legs", 0.0))
    boots, boot_loops, c3 = garment("boots", lambda i: share(i, "Leg", "Foot", "Toe") > 0.5 and verts[i].z < knee * 0.78, black, 0.022, smooth=14, extra=lambda i: cfg.get("legs", 0.0) * 0.55)
    gloves, glove_loops, c4 = garment("gloves", lambda i: share(i, "Hand") > 0.5 or (share(i, "ForeArm") > 0.5 and abs(verts[i].x) > wrist - 0.025),
                                      gauntlet, 0.0045, smooth=1)
    covered |= c2 | c3 | c4

    # coat skirt: its own flared ring, so the legs do not turn it into trousers
    top_z, hem_z = hips + 0.03, knee + (hips - knee) * 0.36
    rows, around = 9, 56
    pos, wt, faces = [], [], []
    c_top, r_top = ring_around(top_z, around, 0.055 + cfg.get("round", 0.0) * cfg.get("skirtFit", 0.9), lambda i: share(i, "Hips", "Spine", "UpLeg") > 0.5)
    c_low, r_low = ring_around(hem_z + 0.05, around, 0.072 + cfg.get("round", 0.0) * cfg.get("skirtFit", 0.9) * 0.66, lambda i: share(i, "UpLeg", "Hips") > 0.5)
    for row in range(rows):
        f = row / (rows - 1)
        z = top_z + (hem_z - top_z) * f
        c = c_top.lerp(c_low, f)
        for k in range(around):
            a = 2 * math.pi * k / around
            r = r_top[k] * (1 - f) + max(r_low[k], r_top[k] * 1.04) * f
            r *= 1 + 0.025 * f * math.sin(a * 9) + cfg.get("bell", 0.0) * math.sin(f * math.pi * 0.8)
            pos.append(Vector((c.x + math.cos(a) * r, c.y + math.sin(a) * r, z)))
            leg = "LeftUpLeg" if math.cos(a) > 0 else "RightUpLeg"
            follow = 0.62 * f * min(1.0, abs(math.cos(a)) * 1.8 + 0.25)
            wt.append({"Hips": 1 - follow, leg: follow} if f > 0 else {"Hips": 1.0})
    for row in range(rows - 1):
        for k in range(around):
            a, b = row * around + k, row * around + (k + 1) % around
            faces.append([a, a + around, b + around, b])
    skirt = make_object("coat_skirt", pos, faces, red, wt)
    skirt.data.materials[0].use_backface_culling = False
    tube("hem_fur", pos[-around:], wt[-around:], 0.030, fur, fluff=0.022)

    # cuffs, boot tops and collar follow the real openings of the garments
    for loop in coat_loops:
        pts = [p for p, _ in loop]
        centre = sum(pts, Vector()) / len(pts)
        if abs(centre.x) > wrist * 0.6:
            tube("cuff_fur", pts, [w for _, w in loop], 0.022, fur, fluff=0.018)
        elif centre.z > neck_z - 0.08:
            tube("collar_fur", pts, [w for _, w in loop], 0.024, fur, fluff=0.018)
    for loop in boot_loops:
        pts = [p for p, _ in loop]
        if sum(pts, Vector()).z / len(pts) > knee * 0.4:
            tube("boot_fur", pts, [w for _, w in loop], 0.020, fur, fluff=0.017)

    for s in ("Left", "Right"):
        foot = [i for i in range(len(verts)) if share(i, s + "Foot", s + "Toe") > 0.5 and verts[i].z < bone_head(s + "Foot").z + 0.03]
        bm = bmesh.new()
        for i in foot:
            bm.verts.new(verts[i] + normals[i] * 0.028)
        hull = bmesh.ops.convex_hull(bm, input=list(bm.verts))
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context="VERTS")
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
        bm.verts.index_update()
        pts = [v.co.copy() for v in bm.verts]
        fcs = [[v.index for v in fc.verts] for fc in bm.faces]
        bm.free()
        make_object("boot_cap_" + s, pts, fcs, black, [{s + "Foot": 1.0}] * len(pts), smooth=False)
        c3 |= set(foot)
        covered |= set(foot)

    # soles
    for s, sign in (("Left", 1), ("Right", -1)):
        foot = [i for i in c3 if share(i, s + "Foot", s + "Toe") > 0.5 and verts[i].z < bone_head(s + "Foot").z]
        if foot:
            cx = sum(verts[i].x for i in foot) / len(foot)
            y0, y1 = min(verts[i].y for i in foot) - 0.03, max(verts[i].y for i in foot) + 0.025
            half = max(abs(verts[i].x - cx) for i in foot) + 0.026
            pts = [Vector((cx + math.cos(a) * half * 0.9, (y0 + y1) / 2 + math.sin(a) * (y1 - y0) / 2, 0.012))
                   for a in [2 * math.pi * k / 24 for k in range(24)]]
            tube("sole_" + s, pts, [{s + "Foot": 1.0}] * 24, 0.018, black)

    # front fur strip, belt and buckle, laid on the built coat
    tree = BVHTree.FromObject(coat, bpy.context.evaluated_depsgraph_get())
    front, fw = [], []
    for k in range(24):
        z = hips + 0.0 + (neck_z - 0.025 - hips) * k / 23
        hit = tree.ray_cast(Vector((0, -2, z)), Vector((0, 1, 0)))
        if hit[0] is None:
            continue
        front.append(hit[0] + Vector((0, -0.006, 0)))
        near = min(range(len(coat.data.vertices)), key=lambda i: (coat.data.vertices[i].co - hit[0]).length)
        fw.append({coat.vertex_groups[g.group].name: g.weight for g in coat.data.vertices[near].groups})
    tube("front_fur", front, fw, 0.022, fur, closed=False, fluff=0.015)

    belt_z = hips + 0.075
    belt_pts, belt_w = [], []
    for k in range(48):
        a = 2 * math.pi * k / 48
        d = Vector((math.cos(a), math.sin(a), 0))
        hit = tree.ray_cast(Vector((0, 0, belt_z)), d)
        p = hit[0] if hit[0] is not None else Vector((d.x * 0.2, d.y * 0.2, belt_z))
        belt_pts.append(p + d * 0.014)
        near = min(range(len(coat.data.vertices)), key=lambda i: (coat.data.vertices[i].co - p).length)
        belt_w.append({coat.vertex_groups[g.group].name: g.weight for g in coat.data.vertices[near].groups})
    for dz in (-0.022, 0.0, 0.022):
        tube(f"belt{dz}", [p + Vector((0, 0, dz)) for p in belt_pts], belt_w, 0.016, black, sides=6)
    fy = min(p.y for p in belt_pts)
    sq = [Vector((x, fy - 0.022, belt_z + z)) for x, z in ((-.05, -.04), (0, -.04), (.05, -.04), (.05, 0), (.05, .04), (0, .04), (-.05, .04), (-.05, 0))]
    tube("buckle", sq, [{"Spine": 0.8, "Hips": 0.2}] * 8, 0.0095, brass)

    # hat: soft cone that flops to one side, fur band and pom
    crown_z = eye_l.z + 0.080
    c, radii = ring_around(crown_z, 40, 0.016, lambda i: share(i, "Head") > 0.5)
    pos, faces, wt = [], [], []
    rows = 12
    top = max(verts[i].z for i in head_verts)
    for row in range(rows):
        f = row / (rows - 1)
        centre = Vector((c.x - 0.17 * f * f, c.y + 0.04 * f, crown_z + 0.19 * math.sin(f * 2.2) + max(0, top - crown_z) * min(1, f * 2.2) * 0.35 - 0.02 * f))
        for k in range(40):
            a = 2 * math.pi * k / 40
            r = radii[k] * (1 - f) ** 0.75 + 0.012
            pos.append(centre + Vector((math.cos(a) * r, math.sin(a) * r, 0)))
            wt.append({"Head": 1.0})
    for row in range(rows - 1):
        for k in range(40):
            a, b = row * 40 + k, row * 40 + (k + 1) % 40
            faces.append([a, b, b + 40, a + 40])
    make_object("hat", pos, faces, red, wt)
    tube("hat_fur", pos[:40], wt[:40], 0.026, fur, fluff=0.017)
    tip = sum(pos[-40:], Vector()) / 40
    pom = [tip + Vector((math.cos(a) * 0.018, 0, math.sin(a) * 0.018)) for a in [2 * math.pi * k / 12 for k in range(12)]]
    tube("pom", pom, [{"Head": 1.0}] * 12, 0.024 * cfg.get("pomScale", 1.0), fur, fluff=0.022 * cfg.get("pomScale", 1.0))

    if cfg.get("glasses", True):
        gold = material("gold_wire", "#c9a45c", rough=0.3, metal=1.0)
        nose_y = min(verts[i].y for i in head_verts if abs(verts[i].x) < 0.015 and abs(verts[i].z - (eye_l.z - 0.022)) < 0.012)
        gz, gy = eye_l.z - 0.016, nose_y - 0.002
        ex = abs(eye_l.x)
        for sign in (-1, 1):
            ring = [Vector((sign * ex + math.cos(a) * 0.022, gy, gz + math.sin(a) * 0.014)) for a in [2 * math.pi * k / 24 for k in range(24)]]
            tube(f"lens{sign}", ring, [{"Head": 1.0}] * 24, 0.0016, gold, sides=6)
            arm = [Vector((sign * (ex + 0.022), gy, gz)), Vector((sign * (ex + 0.045), gy + 0.035, gz + 0.006)), Vector((sign * (ex + 0.052), head_centre.y + 0.01, eye_l.z))]
            tube(f"temple{sign}", arm, [{"Head": 1.0}] * 3, 0.0013, gold, closed=False, sides=5)
        tube("bridge", [Vector((-ex + 0.022, gy, gz + 0.006)), Vector((0, gy - 0.006, gz + 0.011)), Vector((ex - 0.022, gy, gz + 0.006))],
             [{"Head": 1.0}] * 3, 0.0013, gold, closed=False, sides=5)
    return covered


# ---------------------------------------------------------------- children's wardrobe (each piece is a spec choice)
def hull_part(name, ids, mat, bone, grow):
    bm = bmesh.new()
    for i in ids:
        bm.verts.new(verts[i] + normals[i] * grow)
    bmesh.ops.convex_hull(bm, input=list(bm.verts))
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context="VERTS")
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.verts.index_update()
    pts = [v.co.copy() for v in bm.verts]
    fcs = [[v.index for v in fc.verts] for fc in bm.faces]
    bm.free()
    return make_object(name, pts, fcs, mat, [{bone: 1.0}] * len(pts), smooth=False)


def flared_skirt(name, mat, top_z, hem_z, grow_top, grow_low, follow_max, folds=0.02):
    rows, around = 8, 56
    pos, wt, faces = [], [], []
    c_top, r_top = ring_around(top_z, around, grow_top, lambda i: share(i, "Hips", "Spine", "UpLeg") > 0.5)
    c_low, r_low = ring_around(hem_z + 0.03, around, grow_low, lambda i: share(i, "Leg", "Hips") > 0.5)
    for row in range(rows):
        f = row / (rows - 1)
        c = c_top.lerp(c_low, f)
        for k in range(around):
            a = 2 * math.pi * k / around
            r = (r_top[k] * (1 - f) + max(r_low[k], r_top[k] * 1.03) * f) * (1 + folds * f * math.sin(a * 9))
            pos.append(Vector((c.x + math.cos(a) * r, c.y + math.sin(a) * r, top_z + (hem_z - top_z) * f)))
            leg = "LeftUpLeg" if math.cos(a) > 0 else "RightUpLeg"
            follow = follow_max * f * min(1.0, abs(math.cos(a)) * 1.8 + 0.25)
            z_here = top_z + (hem_z - top_z) * f
            knee_z = bone_head("LeftLeg").z
            if hem_z < knee_z - 0.08:  # a long robe: the cloth goes with both thighs, and with the shins below the knee, so it drapes when seated
                left = max(0.0, min(1.0, 0.5 + math.cos(a) * 1.1))
                hold = max(0.0, 1.0 - f * 4.0)
                shin = max(0.0, min(1.0, (knee_z + 0.05 - z_here) / 0.14))
                w = {"Hips": hold, "LeftUpLeg": (1 - hold) * (1 - shin) * left, "RightUpLeg": (1 - hold) * (1 - shin) * (1 - left),
                     "LeftLeg": (1 - hold) * shin * left, "RightLeg": (1 - hold) * shin * (1 - left)}
                wt.append({k_: v_ for k_, v_ in w.items() if v_ > 0.001})
            else:
                # short coats and skirts: the front goes with the thighs from high up, so a bent or kneeling leg never comes through
                left = max(0.0, min(1.0, 0.5 + math.cos(a) * 1.2))
                front = max(0.0, -math.sin(a)) if bone_head("LeftLeg").y > -9 else 0.0
                follow = min(0.96, (0.25 + f * 1.1) * (0.45 + 0.55 * max(front, min(1.0, abs(math.cos(a)) * 1.5))))
                wt.append({"Hips": 1 - follow, "LeftUpLeg": follow * left, "RightUpLeg": follow * (1 - left)})
    for row in range(rows - 1):
        for k in range(around):
            a, b = row * around + k, row * around + (k + 1) % around
            faces.append([a, a + around, b + around, b])
    obj = make_object(name, pos, faces, mat, wt)
    obj.data.materials[0].use_backface_culling = False
    return pos[-around:], wt[-around:]


def surface_ring(tree, z, grow, count=44):
    pts = []
    for k in range(count):
        a = 2 * math.pi * k / count
        d = Vector((math.cos(a), math.sin(a), 0))
        hit = tree.ray_cast(Vector((0, 0.0, z)) + d * 2, -d)
        p = hit[0] if hit[0] is not None else Vector((d.x * 0.1, d.y * 0.1, z))
        pts.append(p + d * grow)
    return pts


def front_hit(tree, x, z, grow):
    hit = tree.ray_cast(Vector((x, -2, z)), Vector((0, 1, 0)))
    return (hit[0] if hit[0] is not None else Vector((x, -0.1, z))) + Vector((0, -grow, 0))


def stud(name, p, mat, r, skin, length=0.0):
    pts = [p + Vector((math.cos(a) * r + (length if math.cos(a) > 0 else -length), 0, math.sin(a) * r)) for a in [2 * math.pi * k / 10 for k in range(10)]]
    tube(name, pts, [skin] * 10, r * 0.8, mat, sides=6)


def blob(name, centre, radius, mat, bone):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=3, radius=radius)
    bm.verts.index_update()
    pts = [v.co + centre for v in bm.verts]
    fcs = [[v.index for v in fc.verts] for fc in bm.faces]
    bm.free()
    return make_object(name, pts, fcs, mat, [{bone: 1.0}] * len(pts))


def wardrobe(cfg):
    size = height / 1.36
    hips, neck_z = bone_head("Hips").z, bone_head("Neck").z
    knee, ankle = bone_head("LeftLeg").z, bone_head("LeftFoot").z
    wrist = abs(bone_head("LeftHand").x)
    covered = set()

    def mat_of(key, fallback):
        c = cfg.get(key, fallback)
        return material(key + "_" + c.get("colour", "#888888"), c.get("colour", "#888888"), rough=c.get("rough", 0.9),
                        kind=c.get("kind"), sheen=c.get("sheen", 0.4), sheen_colour=c.get("sheenColour", "#ffffff"),
                        metal=c.get("metal", 0.0))

    coat_mat = mat_of("coat", {"colour": "#4D6A8A", "kind": "weave"})
    puff = cfg.get("puff", 0.0)
    suit = cfg.get("suit", False)

    def quilt(i):
        return puff * abs(math.sin(verts[i].z * 62 / size)) ** 0.4 if puff else 0.0

    coat, coat_loops, c = garment("coat", lambda i: share(i, "Hips", "Spine", "Shoulder", "Arm", "Neck", *(("UpLeg", "Leg") if suit else ())) > 0.5 and share(i, "Hand") < 0.5
                                  and verts[i].z < neck_z + 0.012 * size and verts[i].z > ((ankle + 0.02) if suit else hips - 0.04 * size)
                                  and abs(verts[i].x) < wrist + 0.008,
                                  coat_mat, 0.016 * size + puff * 0.6, smooth=45 if suit else 22, extra=quilt)
    plain_front(coat, hips - 0.03 * size, neck_z - 0.01 * size)
    covered |= c
    leg_mat = coat_mat if suit else mat_of("trousers", {"colour": "#2b2d33", "kind": "weave"})
    c = set()
    if not suit:
        _, leg_loops, c = garment("legs", lambda i: share(i, "Hips", "UpLeg", "Leg", "Spine") > 0.5 and ankle + 0.02 < verts[i].z < hips + 0.05 * size,
                                  leg_mat, 0.013 * size, smooth=10)
    covered |= c
    boot_mat = mat_of("boots", {"colour": "#4a2e1c", "kind": "leather", "rough": 0.5, "sheen": 0.0})
    top = knee * cfg.get("bootTop", 0.62)
    _, boot_loops, c = garment("boots", lambda i: share(i, "Leg", "Foot", "Toe") > 0.5 and verts[i].z < top, boot_mat, 0.014 * size + puff * 0.5, smooth=10)
    covered |= c
    for side in ("Left", "Right"):
        foot = [i for i in range(len(verts)) if share(i, side + "Foot", side + "Toe") > 0.5 and verts[i].z < ankle + 0.02]
        hull_part("boot_cap_" + side, foot, boot_mat, side + "Foot", 0.016 * size)
        covered |= set(foot)
    if cfg.get("bootCuff"):
        cuff = mat_of("bootCuff", cfg["bootCuff"])
        for loop in boot_loops:
            tube("boot_cuff", [p for p, _ in loop], [w for _, w in loop], 0.016 * size, cuff)

    # mittens: a rounded hull over the fingers plus a thumb
    mitt = mat_of("mittens", {"colour": "#8b8f95", "kind": "knit"})
    for side in ("Left", "Right"):
        hand = [i for i in range(len(verts)) if share(i, side + "Hand") > 0.5]
        thumb = [i for i in hand if share(i, "Thumb") > 0.5]
        palm = [i for i in hand if i not in set(thumb)]
        hull_part("mitt_" + side, palm, mitt, side + "Hand", 0.006 * size)
        if thumb:
            hull_part("thumb_" + side, thumb, mitt, side + "Hand", 0.006 * size)
        covered |= set(hand)
    cuff_mat = mat_of("cuffs", cfg.get("mittens", {"colour": "#8b8f95", "kind": "knit"}))
    for loop in coat_loops:
        pts = [p for p, _ in loop]
        centre = sum(pts, Vector()) / len(pts)
        if abs(centre.x) > wrist * 0.6:
            tube("cuff", pts, [w for _, w in loop], 0.009 * size + puff * 0.12, cuff_mat if not suit else mat_of("mittens", {}))
        elif centre.z > neck_z - 0.08:
            tube("collar", pts, [w for _, w in loop], 0.012 * size + puff * 0.3, coat_mat)

    if cfg.get("skirt"):
        k = cfg["skirt"]
        hem_z = hips - (hips - knee) * k.get("drop", 0.55)
        pts, wt = flared_skirt("coat_skirt", coat_mat, hips + 0.03 * size, hem_z, 0.022 * size, k.get("flare", 0.045) * size, 0.62)
        tube("hem", pts, wt, 0.007 * size, coat_mat)

    tree = BVHTree.FromObject(coat, bpy.context.evaluated_depsgraph_get())
    spine = {"Spine1": 1.0}
    if cfg.get("belt"):
        belt_mat = mat_of("belt", cfg["belt"])
        z = hips + 0.075 * size
        c0, radii = ring_around(z, 44, 0.016 * size + 0.014 * size, lambda i: share(i, "Hips", "Spine") > 0.6)
        ring = [Vector((c0.x + math.cos(a) * r, c0.y + math.sin(a) * r, z)) for r, a in zip(radii, [2 * math.pi * k / 44 for k in range(44)])]
        for dz in (-0.011, 0.011):
            tube(f"belt{dz}", [p + Vector((0, 0, dz * size)) for p in ring], [{"Spine": 1.0}] * len(ring), 0.011 * size, belt_mat, sides=6)
    if cfg.get("buttons"):
        b = cfg["buttons"]
        m = mat_of("buttons", b)
        for column in b.get("columns", [0.0]):
            for k in range(b.get("count", 3)):
                z = hips + 0.12 * size + k * 0.075 * size
                stud(f"button{column}{k}", front_hit(tree, column * size, z, 0.008), m, 0.011 * size, spine, b.get("toggle", 0.0) * size)

    if cfg.get("scarf"):
        sc = mat_of("scarf", cfg["scarf"])
        for z, grow in ((neck_z - 0.005 * size, 0.028), (neck_z + 0.028 * size, 0.020)):
            hits = surface_ring(tree, neck_z - 0.04 * size, 0.0)
            centre = sum(hits, Vector()) / len(hits)
            rad = 0.062 * size
            ring = [Vector((math.cos(a) * (rad + grow), centre.y + math.sin(a) * (rad + grow) * 0.95, z)) for a in [2 * math.pi * k / 30 for k in range(30)]]
            tube(f"scarf{grow}", ring, [{"Neck": 0.5, "Spine2": 0.5}] * 30, 0.022 * size, sc)
        for x in (0.028, 0.062):
            path = [front_hit(tree, x * size, neck_z - (0.01 + k * 0.045) * size, 0.022 * size) for k in range(6)]
            tube(f"tail{x}", path, [{"Spine2": 1.0}] * 6, 0.017 * size, sc, closed=False)

    head = {"Head": 1.0}
    brow_z = eye_l.z + 0.028 * size
    skull_top = max(verts[i].z for i in head_verts)
    if cfg.get("headband"):
        m = mat_of("headband", cfg["headband"])
        c0, radii = ring_around(eye_l.z + 0.040 * size, 36, 0.016, lambda i: share(i, "Head") > 0.5)
        ring = [Vector((c0.x + math.cos(a) * r, c0.y + math.sin(a) * r, c0.z + 0.018 * math.sin(a))) for r, a in zip(radii, [2 * math.pi * k / 36 for k in range(36)])]
        for dz in (-0.012, 0.012):
            tube(f"band{dz}", [p + Vector((0, 0, dz * size)) for p in ring], [head] * 36, 0.014 * size, m)
    if cfg.get("hat"):
        hat = mat_of("hat", cfg["hat"])
        _, loops, c = garment("hat", lambda i: share(i, "Head") > 0.55 and (verts[i].z > brow_z + 0.012 * size or (verts[i].y > head_centre.y + 0.02 and verts[i].z > eye_l.z - 0.005)),
                              hat, 0.020 * size, smooth=10)
        trim = mat_of("hatTrim", cfg.get("hatTrim", {"colour": "#e9e2d2", "sheen": 0.6}))
        for loop in loops:
            tube("hat_trim", [p for p, _ in loop], [head] * len(loop), 0.016 * size, trim, fluff=0.010 * size)
        if cfg.get("flaps"):
            for sign in (-1, 1):
                ex = max(abs(verts[i].x) for i in head_verts if abs(verts[i].z - eye_l.z) < 0.02)
                p0 = Vector((sign * (ex + 0.006), head_centre.y + 0.012, eye_l.z + 0.03))
                path = [p0, p0 + Vector((sign * 0.010, -0.002, -0.035 * size)), p0 + Vector((sign * 0.026, -0.006, -0.068 * size))]
                for dy in (-0.016, 0.0, 0.016):
                    tube(f"flap{sign}{dy}", [p + Vector((0, dy * size, 0)) for p in path], [head] * 3, 0.011 * size, hat, closed=False)
                blob(f"flap_end{sign}", path[-1], 0.020 * size, trim, "Head")
        if cfg.get("pom"):
            blob("pom", Vector((0, head_centre.y, skull_top + 0.045 * size)), 0.032 * size, trim, "Head")
    if cfg.get("hood"):
        # hood up: a shell round the head that leaves an oval for the face
        h = mat_of("hood", cfg["hood"])

        def face_open(i):
            v = verts[i]
            return v.y < head_centre.y - 0.005 and ((v.x / (0.066 * size + 0.012)) ** 2 + ((v.z - (eye_l.z - 0.016)) / (0.074 * size + 0.012)) ** 2) < 1

        _, loops, c = garment("hood", lambda i: share(i, "Head", "Neck") > 0.55 and not face_open(i), h, 0.030 * size, smooth=16)
        fur = material("hood_fur", spec.get("fur", "#eeece6"), rough=0.97, sheen=0.6)
        # only the big face opening gets fur: the eye and mouth openings of the body mesh are loops too
        wide = max(max(p.x for p, _ in l) - min(p.x for p, _ in l) for l in loops if sum(p.z for p, _ in l) / len(l) > neck_z + 0.03)
        for loop in loops:
            pts = [p for p, _ in loop]
            if sum(pts, Vector()).z / len(pts) > neck_z + 0.03 and max(p.x for p in pts) - min(p.x for p in pts) > wide * 0.8:
                tube("hood_fur", pts, [w for _, w in loop], 0.017 * size, fur, fluff=0.012 * size)
    return covered


# ======================================================================== v4 additions: wardrobe, hair, accessories
def hex8(c):
    return [int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)]


def m4(c, key):
    col = c.get("colour", "#888888")
    return material(key + "_" + col, col, rough=c.get("rough", 0.9), kind=c.get("kind"), sheen=c.get("sheen", 0.4),
                    sheen_colour=c.get("sheenColour", "#ffffff"), metal=c.get("metal", 0.0))


def fairisle_material(name, c):
    cols = c["colours"]
    W = 192
    U, V = np.meshgrid((np.arange(W) + 0.5) / W, (np.arange(W) + 0.5) / W)
    base_, red, cream = (np.array(hex8(cols[k])) for k in ("base", "red", "cream"))
    rgb = np.empty((W, W, 3), dtype=np.float32)
    rgb[:] = base_

    def band(a, b):
        return (V >= a) & (V < b)

    for a, b in ((0.04, 0.12), (0.62, 0.70)):
        tri = np.abs(((U * 10) % 1) - 0.5) * 2
        rgb[band(a, b) & (np.abs((V - a) / (b - a) - (0.2 + 0.6 * tri)) < 0.17)] = cream
    a, b = 0.16, 0.58
    d = np.abs(((U * 3) % 1) - 0.5) + np.abs((V - a) / (b - a) - 0.5)
    m = band(a, b)
    rgb[m & (d < 0.52)] = cream
    rgb[m & (d < 0.41)] = red
    rgb[m & (d < 0.15)] = cream
    du = ((U * 6) % 1) - 0.5
    dv = (V - 0.74) / 0.18 - 0.5
    rgb[band(0.74, 0.92) & (du * du + dv * dv < 0.085)] = cream
    out = np.ones((W, W, 4), dtype=np.float32)
    out[..., :3] = rgb
    img = bpy.data.images.new(name + "_tile", W, W, alpha=False)
    img.pixels.foreach_set(out.ravel())
    img.pack()
    return material(name, "#ffffff", rough=c.get("rough", 0.92), kind="knit", sheen=c.get("sheen", 0.5), sheen_colour=c.get("sheenColour", "#ffffff"), colour_image=img)


def fabric(c, key):
    return fairisle_material(key + "_fair", c) if c.get("pattern") == "fairisle" else m4(c, key)


def dye(obj, colour, lo=0.35, gain=1.5):
    """Re-colour a hair or brow asset: keep its strand shading (brightness) and replace the hue, so blond and ginger do not turn muddy."""
    for mat_ in obj.data.materials:
        tree = mat_.node_tree
        for node in [n for n in tree.nodes if n.type == "BSDF_PRINCIPLED"]:
            sock = node.inputs["Base Color"]
            if not sock.is_linked:
                sock.default_value = srgb(colour)
                continue
            src = sock.links[0].from_socket
            bw = tree.nodes.new("ShaderNodeRGBToBW")
            tree.links.new(src, bw.inputs["Color"])
            ma = tree.nodes.new("ShaderNodeMath")
            ma.operation = "MULTIPLY_ADD"
            ma.use_clamp = True
            tree.links.new(bw.outputs["Val"], ma.inputs[0])
            ma.inputs[1].default_value = gain
            ma.inputs[2].default_value = lo
            mix = tree.nodes.new("ShaderNodeMix")
            mix.data_type, mix.blend_type = "RGBA", "MULTIPLY"
            mix.inputs["Factor"].default_value = 1.0
            tree.links.new(ma.outputs["Value"], mix.inputs[6])
            mix.inputs[7].default_value = srgb(colour)
            tree.links.new(mix.outputs[2], sock)


def ellipsoid(name, centre, radii, mat, bone, subdiv=3):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=subdiv, radius=1.0)
    bm.verts.index_update()
    pts = [Vector((v.co.x * radii[0], v.co.y * radii[1], v.co.z * radii[2])) + centre for v in bm.verts]
    fcs = [[v.index for v in fc.verts] for fc in bm.faces]
    bm.free()
    return make_object(name, pts, fcs, mat, [{bone: 1.0}] * len(pts))


def trim_loops(loops, size, hem=None, cuff=None, collar=None, hem_r=0.009, cuff_r=0.009, collar_r=0.012, wrist=0.0, neck_z=0.0, fluff=None):
    """Tube trims on the open edges of a garment: hem (low, centred), cuffs (out at the wrists) and collar (high)."""
    for loop in loops:
        pts = [p for p, _ in loop]
        centre = sum(pts, Vector()) / len(pts)
        w = [w_ for _, w_ in loop]
        if abs(centre.x) > wrist * 0.6:
            if cuff:
                tube("cuff", pts, w, cuff_r * size, cuff["mat"], fluff=cuff.get("fluff", 0) * size)
        elif centre.z > neck_z - 0.08 * size:
            if collar:
                tube("collar", pts, w, collar_r * size, collar["mat"], fluff=collar.get("fluff", 0) * size)
        elif hem:
            tube("hem", pts, w, hem_r * size, hem["mat"], fluff=hem.get("fluff", 0) * size)


def wardrobe4(cfg):
    size = height / 1.36
    hips, neck_z = bone_head("Hips").z, bone_head("Neck").z
    spine_z = bone_head("Spine").z
    knee, ankle = bone_head("LeftLeg").z, bone_head("LeftFoot").z
    wrist = abs(bone_head("LeftHand").x)
    arm0 = abs(bone_head("LeftArm").x)
    covered = set()
    fur_mat = material("fur_cfg", cfg.get("fur", spec.get("fur", "#eeece6")), rough=0.97, sheen=0.6)
    made = {}

    def torso(name, c, z_lo, thick, smooth, plain=False, sleeve=1.0, up=0.012, extra=None):
        mat = fabric(c, name)
        sx = arm0 + (wrist - arm0) * sleeve + 0.008
        obj, loops, cov = garment(name, lambda i: share(i, "Hips", "Spine", "Shoulder", "Arm", "Neck") > 0.5 and share(i, "Hand") < 0.5
                                  and verts[i].z < neck_z + up * size and verts[i].z > z_lo and abs(verts[i].x) < sx,
                                  mat, thick * size, smooth=smooth, extra=extra)
        if plain:
            plain_front(obj, z_lo + 0.01 * size, neck_z - 0.01 * size)
            relax_front(obj, z_lo + 0.01 * size, neck_z - 0.01 * size)
        made[name] = obj
        return obj, loops, cov

    def boot_top_z():
        bt = cfg.get("boots") or cfg.get("shoes")
        if not bt:
            return ankle + 0.02
        return (knee * bt["bootTop"]) if "bootTop" in bt else (ankle + bt.get("up", 0.03) * size)

    def legs(name, c, z_hi, thick, smooth=12, z_lo=None):
        mat = fabric(c, name)
        if z_lo is None and c.get("overBoot") is not None:
            z_lo = boot_top_z() - c["overBoot"] * size
        loose = c.get("loose", 0.0) * size
        obj, loops, cov = garment(name, lambda i: share(i, "Hips", "UpLeg", "Leg", "Spine") > 0.5 and (z_lo if z_lo is not None else ankle + 0.02) < verts[i].z < z_hi,
                                  mat, thick * size, smooth=smooth,
                                  extra=(lambda i: loose * (0.6 + 0.5 * max(0.0, (knee - verts[i].z) / max(0.05, knee - ankle)))) if loose else None)
        made[name] = obj
        return obj, loops, cov

    def footwear(c, name="boots"):
        mat = m4(c, name)
        top = (knee * c["bootTop"]) if "bootTop" in c else (ankle + c.get("up", 0.03) * size)
        obj, loops, cov = garment(name, lambda i: share(i, "Leg", "Foot", "Toe") > 0.5 and verts[i].z < top, mat, c.get("thick", 0.015) * size, smooth=10)
        cc = set(cov)
        for side in ("Left", "Right"):
            foot = [i for i in range(len(verts)) if share(i, side + "Foot", side + "Toe") > 0.5 and verts[i].z < ankle + 0.02]
            hull_part(name + "_cap_" + side, foot, mat, side + "Foot", (c.get("thick", 0.015) + 0.001) * size)
            cc |= set(foot)
        if c.get("cuff"):
            cm = m4(c["cuff"], name + "_cuff")
            for loop in loops:
                if sum((p for p, _ in loop), Vector()).z / len(loop) > ankle:
                    tube(name + "_cuff", [p for p, _ in loop], [w for _, w in loop], 0.015 * size, cm, fluff=c["cuff"].get("fluff", 0) * size)
        if c.get("sole", True):
            sm = m4(c.get("soleMat", {"colour": "#2a211c", "rough": 0.7, "sheen": 0}), name + "_sole")
            for side in ("Left", "Right"):
                foot = [i for i in cc if share(i, side + "Foot", side + "Toe") > 0.5 and verts[i].z < bone_head(side + "Foot").z]
                if foot:
                    cx = sum(verts[i].x for i in foot) / len(foot)
                    sg_ = c.get("soleGrow", 0.024)
                    y0, y1 = min(verts[i].y for i in foot) - sg_ * 0.5, max(verts[i].y for i in foot) + sg_ * 0.5
                    half = max(abs(verts[i].x - cx) for i in foot) + sg_
                    pts = [Vector((cx + math.cos(a) * half * 0.9, (y0 + y1) / 2 + math.sin(a) * (y1 - y0) / 2, 0.011 * size))
                           for a in [2 * math.pi * k / 24 for k in range(24)]]
                    tube(name + "_sole_" + side, pts, [{side + "Foot": 1.0}] * 24, c.get("soleR", 0.015) * size, sm)
        if c.get("strap"):
            sm2 = m4(c["strap"], name + "_strap")
            for side, sg in (("Left", 1), ("Right", -1)):
                ak = bone_head(side + "Foot")
                pts = [Vector((sg * (abs(ak.x) + 0.038 * size), ak.y - 0.006, ak.z + 0.020 * size)),
                       Vector((sg * abs(ak.x), ak.y - 0.046 * size, ak.z + 0.034 * size)),
                       Vector((sg * (abs(ak.x) - 0.038 * size), ak.y - 0.006, ak.z + 0.020 * size))]
                tube(name + "_strap_" + side, pts, [{side + "Foot": 1.0}] * 3, 0.0065 * size, sm2, closed=False, sides=5)
                ex = Vector((sg * abs(ak.x), ak.y - 0.050 * size, ak.z + 0.034 * size))
                blob(name + "_buckle_" + side, ex, 0.0085 * size, m4(c["strap"].get("buckle", {"colour": "#d9b24c", "metal": 1.0, "rough": 0.3, "sheen": 0}), name + "_bk"), side + "Foot")
        return cov | cc

    # ---------------------------------------------------------------- pieces by spec
    if cfg.get("legs"):
        c = cfg["legs"]
        z_hi = hips + c.get("hi", 0.05) * size
        _, loops, cov = legs("legs", c, z_hi, c.get("thick", 0.013), z_lo=(knee if c.get("short") else None))
        covered |= cov
        if c.get("turnup"):
            tm = m4(c["turnup"], "turnup")
            for loop in loops:
                if sum((p for p, _ in loop), Vector()).z / len(loop) < knee:
                    tube("turnup", [p for p, _ in loop], [w for _, w in loop], 0.011 * size, tm)
        if c.get("belt"):
            bm_ = m4(c["belt"], "belt_t")
            z = hips + 0.052 * size
            c0, radii = ring_around(z, 44, 0.0145 * size, lambda i: share(i, "Hips", "Spine") > 0.6)
            ring = [Vector((c0.x + math.cos(a) * r, c0.y + math.sin(a) * r, z)) for r, a in zip(radii, [2 * math.pi * k / 44 for k in range(44)])]
            tube("belt_trousers", ring, [{"Hips": 1.0}] * 44, 0.0075 * size, bm_, sides=6)
            fy = min(p.y for p in ring)
            sq = [Vector((x, fy - 0.006 * size, z + zz)) for x, zz in ((-0.014, -0.010), (0.014, -0.010), (0.014, 0.010), (-0.014, 0.010))]
            tube("belt_buckle", sq, [{"Hips": 1.0}] * 4, 0.0045 * size, m4({"colour": "#d9b24c", "metal": 1.0, "rough": 0.3, "sheen": 0}, "bk2"), sides=4)

    if cfg.get("tights"):
        c = cfg["tights"]
        _, _, cov = legs("tights", c, hips + 0.05 * size, c.get("thick", 0.0065), smooth=10)
        covered |= cov

    top_obj = None
    if cfg.get("top"):
        c = cfg["top"]
        z_lo = hips - c.get("lo", 0.03) * size
        top_obj, loops, cov = torso("top", c, z_lo, c.get("thick", 0.011), c.get("smooth", 22), plain=c.get("plain", False), sleeve=c.get("sleeve", 1.0),
                                    up=c.get("up", 0.012), extra=(lambda i, p=c.get("puff", 0.0): p * min(1.0, share(i, "Arm", "ForeArm", "Shoulder") * 1.4)))
        covered |= cov
        trim_loops(loops, size, hem=({"mat": m4(c["hem"], "tophem"), "fluff": c["hem"].get("fluff", 0)} if c.get("hem") else None),
                   cuff=({"mat": m4(c["cuff"], "topcuff"), "fluff": c["cuff"].get("fluff", 0)} if c.get("cuff") else None),
                   collar=({"mat": m4(c["collar"], "topcollar"), "fluff": c["collar"].get("fluff", 0)} if c.get("collar") else None),
                   hem_r=c.get("hemR", 0.009), cuff_r=c.get("cuffR", 0.008), collar_r=c.get("collarR", 0.011), wrist=wrist, neck_z=neck_z)

    if cfg.get("skirt"):
        k = cfg["skirt"]
        sm = m4(k, "skirt")
        hem_z = hips - (hips - knee) * k.get("drop", 0.55)
        pts, wt = flared_skirt("skirt", sm, hips + 0.03 * size, hem_z, k.get("grow", 0.026) * size, k.get("flare", 0.05) * size, 0.62, folds=k.get("folds", 0.02))
        if k.get("hemTrim"):
            tube("skirt_hem", pts, wt, k["hemTrim"].get("r", 0.012) * size, m4(k["hemTrim"], "skirthem"), fluff=k["hemTrim"].get("fluff", 0) * size)

    if cfg.get("dungarees"):
        c = cfg["dungarees"]
        mat = fabric(c, "dung")
        z_waist = hips + c.get("waist", 0.05) * size
        dl, dloops, cov = legs("dung_legs", c, z_waist + 0.012 * size, c.get("thick", 0.0145), smooth=c.get("legSmooth", 14))
        covered |= cov
        if c.get("turnup"):
            tm = m4(c["turnup"], "dturn")
            for loop in dloops:
                if sum((p for p, _ in loop), Vector()).z / len(loop) < hips:
                    tube("dung_turnup", [p for p, _ in loop], [w for _, w in loop], 0.011 * size, tm)
        bib_w = c.get("bibW", 0.07) * size
        bib_top = z_waist + c.get("bibH", 0.17) * size
        ymid = sum(verts[i].y for i in range(len(verts)) if share(i, "Spine") > 0.5 and abs(verts[i].z - z_waist) < 0.1 * size) / max(1, sum(1 for i in range(len(verts)) if share(i, "Spine") > 0.5 and abs(verts[i].z - z_waist) < 0.1 * size))
        bib, bloops, bcov = garment("bib", lambda i: share(i, "Hips", "Spine") > 0.5 and share(i, "Arm", "Shoulder") < 0.3 and z_waist - 0.012 * size < verts[i].z < bib_top
                                    and abs(verts[i].x) < bib_w and normals[i].y < -0.12 and verts[i].y < ymid, mat, c.get("bibThick", 0.0175) * size, smooth=c.get("bibSmooth", 24))
        plain_front(bib, z_waist, bib_top + 0.01 * size) if c.get("plain") else None
        covered |= bcov
        pm = m4({"colour": c.get("pipe", c["colour"]), "kind": c.get("kind"), "rough": 0.85, "sheen": 0.3}, "dpipe")
        for loop in bloops:
            tube("bib_edge", [p for p, _ in loop], [w for _, w in loop], 0.0042 * size, pm, sides=6)
        # waistband across the front and round
        for loop in dloops:
            if sum((p for p, _ in loop), Vector()).z / len(loop) > hips:
                tube("dung_waist", [p for p, _ in loop], [w for _, w in loop], 0.0075 * size, pm, sides=6)
        btree = BVHTree.FromObject(bib, bpy.context.evaluated_depsgraph_get())
        ttree = BVHTree.FromObject(top_obj, bpy.context.evaluated_depsgraph_get()) if top_obj else BVHTree.FromPolygons(verts, [list(p.vertices) for p in base.data.polygons])
        # straps over the shoulders to the back of the waistband
        sm_ = m4({"colour": c.get("strap", c["colour"]), "kind": c.get("kind"), "rough": 0.85, "sheen": 0.3}, "dstrap")
        gold = m4({"colour": "#d9b24c", "metal": 1.0, "rough": 0.3, "sheen": 0}, "dbutton")
        for s in (1, -1):
            xs = s * c.get("strapX", 0.045) * size
            ztop = bib_top - 0.004 * size
            front = ttree.ray_cast(Vector((xs, -2, ztop)), Vector((0, 1, 0)))[0]
            sh_hit = ttree.ray_cast(Vector((xs, ymid, neck_z + 0.2)), Vector((0, 0, -1)))[0]
            zc = (sh_hit.z if sh_hit is not None else neck_z) - 0.03 * size
            C = Vector((xs, ymid, zc))
            v0 = (front - C) if front is not None else Vector((0, -0.08, ztop - zc))
            v1 = Vector((0, 0.07, z_waist + 0.004 * size - zc))
            phi0 = math.atan2(v0.z, -v0.y)
            phi1 = math.pi + 0.45
            path, wts = [], []
            R = 0.35 * size
            for k in range(26):
                phi = phi0 + (phi1 - phi0) * k / 25
                d = Vector((0, -math.cos(phi), math.sin(phi)))
                hit = ttree.ray_cast(C + d * R, -d)
                if hit[0] is None:
                    continue
                path.append(hit[0] + hit[1] * (0.0075 * size))
                wts.append({"Spine2": 1.0})
            if len(path) > 3:
                zw = z_waist + 0.004 * size
                z0_ = path[-1].z
                for kk in range(1, 9):
                    zz = z0_ + (zw - z0_) * kk / 8
                    hb = ttree.ray_cast(Vector((xs, 2, zz)), Vector((0, -1, 0)))
                    if hb[0] is not None:
                        path.append(hb[0] + hb[1] * (0.0075 * size))
                        wts.append({"Spine2": 1.0} if kk < 5 else {"Spine1": 0.5, "Spine": 0.5})
                tube(f"strap{s}", path, wts, 0.0075 * size, sm_, closed=False, sides=6)
                stud(f"sbutton{s}", path[0] + Vector((0, -0.002, 0)), gold, 0.0075 * size, {"Spine1": 1.0})
        if c.get("pocket"):
            pk = c["pocket"]
            x0, x1 = pk.get("w", 0.03) * size, pk.get("w", 0.03) * size
            zc_ = z_waist + pk.get("z", 0.07) * size
            hh = pk.get("h", 0.026) * size
            pts = [front_hit(btree, x, z, 0.0035 * size) for x, z in ((-x0, zc_ - hh), (x1, zc_ - hh), (x1, zc_ + hh), (-x0, zc_ + hh))]
            tube("bib_pocket", pts, [{"Spine": 1.0}] * 4, 0.0034 * size, pm, sides=5)
        if c.get("buttons"):
            for s in (1, -1):
                stud(f"dbtn{s}", front_hit(btree, s * (c.get("strapX", 0.045) * size), bib_top - 0.018 * size, 0.0085 * size), gold, 0.0085 * size, {"Spine1": 1.0})

    if cfg.get("coat"):
        c = cfg["coat"]
        top_c = dict(c)
        co, loops, cov = torso("coat", top_c, hips - 0.04 * size, c.get("thick", 0.0165), c.get("smooth", 24), plain=True, up=0.012,
                               extra=(lambda i, p=c.get("puff", 0.0): p * min(1.0, share(i, "Arm", "ForeArm", "Shoulder") * 1.4)))
        covered |= cov
        trim_loops(loops, size, hem=None,
                   cuff=({"mat": m4(c["cuff"], "coatcuff"), "fluff": c["cuff"].get("fluff", 0)} if c.get("cuff") else None),
                   collar=({"mat": m4(c["collar"], "coatcollar"), "fluff": c["collar"].get("fluff", 0)} if c.get("collar") else None),
                   cuff_r=c.get("cuffR", 0.011), collar_r=c.get("collarR", 0.016), wrist=wrist, neck_z=neck_z)
        sk = c.get("skirt")
        if sk:
            cm = fabric(c, "coat")
            hem_z = hips - (hips - knee) * sk.get("drop", 0.5)
            pts, wt = flared_skirt("coat_skirt", cm, hips + 0.03 * size, hem_z, 0.026 * size, sk.get("flare", 0.05) * size, 0.62)
            tube("coat_hem", pts, wt, 0.007 * size, cm)
        tree = BVHTree.FromObject(co, bpy.context.evaluated_depsgraph_get())
        if c.get("buttons"):
            b = c["buttons"]
            bm_ = m4(b, "cbtn")
            for k in range(b.get("count", 4)):
                z = hips + (0.02 + k * b.get("gap", 0.07)) * size
                stud(f"cbutton{k}", front_hit(tree, 0.0, z, 0.008 * size), bm_, 0.0105 * size, {"Spine1": 1.0})
        if c.get("belt"):
            bm_ = m4(c["belt"], "cbelt")
            z = hips + 0.075 * size
            c0, radii = ring_around(z, 44, 0.0165 * size + 0.014 * size, lambda i: share(i, "Hips", "Spine") > 0.6)
            ring = [Vector((c0.x + math.cos(a) * r, c0.y + math.sin(a) * r, z)) for r, a in zip(radii, [2 * math.pi * k / 44 for k in range(44)])]
            for dz in (-0.009, 0.009):
                tube(f"cbelt{dz}", [p + Vector((0, 0, dz * size)) for p in ring], [{"Spine": 1.0}] * len(ring), 0.009 * size, bm_, sides=6)

    if cfg.get("dress"):
        c = cfg["dress"]
        mat_ = fabric(c, "dress")
        do, loops, cov = torso("dress", c, hips - 0.01 * size, c.get("thick", 0.0125), c.get("smooth", 24), plain=True, sleeve=c.get("sleeve", 1.0),
                               extra=(lambda i, p=c.get("puff", 0.0): p * min(1.0, share(i, "Arm", "ForeArm", "Shoulder") * 1.4)))
        covered |= cov
        fur_trim = c.get("trim", {})
        fm = m4(fur_trim, "dresstrim") if fur_trim else None
        trim_loops(loops, size, hem=None, cuff=({"mat": fm, "fluff": fur_trim.get("fluff", 0)} if fm else None),
                   collar=({"mat": fm, "fluff": fur_trim.get("fluff", 0)} if fm else None), cuff_r=0.012, collar_r=0.014, wrist=wrist, neck_z=neck_z)
        hem_z = hips - (hips - knee) * c.get("drop", 0.7)
        pts, wt = flared_skirt("dress_skirt", mat_, hips + 0.035 * size, hem_z, 0.02 * size, c.get("flare", 0.06) * size, 0.62, folds=c.get("folds", 0.028))
        if fm:
            tube("dress_hem", pts, wt, 0.0125 * size, fm, fluff=fur_trim.get("fluff", 0) * size)
        if c.get("belt"):
            bm_ = m4(c["belt"], "dbelt")
            z = hips + c.get("beltZ", 0.078) * size
            c0, radii = ring_around(z, 44, 0.0125 * size + 0.008 * size, lambda i: share(i, "Hips", "Spine") > 0.6)
            ring = [Vector((c0.x + math.cos(a) * r, c0.y + math.sin(a) * r, z)) for r, a in zip(radii, [2 * math.pi * k / 44 for k in range(44)])]
            for dz in (-0.006, 0.006):
                tube(f"dbelt{dz}", [p + Vector((0, 0, dz * size)) for p in ring], [{"Spine": 1.0}] * len(ring), 0.007 * size, bm_, sides=6)
            fy = min(p.y for p in ring)
            sq = [Vector((x, fy - 0.010 * size, z + zz)) for x, zz in ((-0.022, -0.016), (0.022, -0.016), (0.022, 0.016), (-0.022, 0.016))]
            tube("dbuckle", sq, [{"Spine": 1.0}] * 4, 0.0065 * size, m4({"colour": "#d9b24c", "metal": 1.0, "rough": 0.3, "sheen": 0}, "dbk"), sides=5)

    if cfg.get("boots"):
        covered |= footwear(cfg["boots"], "boots")
    if cfg.get("shoes"):
        covered |= footwear(cfg["shoes"], "shoes")

    # ---------------------------------------------------------------- hair finishing, hat, accessories
    hair_objs = added.get("hair", [])
    skull_top = max(verts[i].z for i in head_verts)

    def head_tree():
        pts = []
        for o in [base] + hair_objs:
            pass
        return None

    if cfg.get("hat"):
        c = cfg["hat"]
        hat_m = m4(c, "hat")
        trim_m = m4(c.get("trim", {"colour": "#eee6d4", "kind": "knit", "sheen": 0.6}), "hattrim")
        brim0 = eye_l.z + c.get("brim", 0.036) * size
        back_drop = c.get("backDrop", 0.014) * size

        def brim_at(i):
            v = verts[i]
            return brim0 - back_drop * max(0.0, min(1.0, (v.y - head_centre.y) / 0.07))

        rise = c.get("crown", 0.016) * size
        hat_obj, loops, cov = garment("hat", lambda i: share(i, "Head") > 0.55 and verts[i].z > brim_at(i), hat_m, c.get("thick", 0.021) * size, smooth=12,
                                      extra=lambda i: rise * max(0.0, min(1.0, (verts[i].z - brim0) / max(0.02, skull_top - brim0))) ** 1.5)
        covered |= cov
        for loop in loops:
            pts = [p for p, _ in loop]
            if len(pts) > 12:
                tube("hat_brim", pts, [{"Head": 1.0}] * len(pts), 0.0125 * size, trim_m)
                tube("hat_brim2", [p + Vector((0, 0, 0.011 * size)) for p in pts], [{"Head": 1.0}] * len(pts), 0.0115 * size, trim_m)
        top_c = Vector((0, head_centre.y, skull_top + c.get("thick", 0.021) * size + rise * 0.45))
        if c.get("pom"):
            pm_ = m4(c["pom"], "pom")
            pom = ellipsoid("pom", top_c + Vector((0, 0.002, 0.012 * size)), (c["pom"].get("r", 0.038) * size,) * 3, pm_, "Head", subdiv=3)
            tufts("pom_fur", pom, 0.014 * size, pm_, density=9000)
        # hair under the hat: cut away above the brim line so nothing pokes through
        for o in hair_objs:
            bm = bmesh.new()
            bm.from_mesh(o.data)
            doomed = [v for v in bm.verts if v.co.z > brim0 - 0.004 * size - back_drop * max(0.0, min(1.0, (v.co.y - head_centre.y) / 0.07))]
            bmesh.ops.delete(bm, geom=doomed, context="VERTS")
            bm.to_mesh(o.data)
            bm.free()


    def curl_hair(c):
        """A natural curly cap or afro: many small curls fused into one soft form (the way the Santa beard is made)."""
        mat = m4(c, "curls")
        rng = random.Random(c.get("seed", 4))
        hx = max(abs(verts[i].x) for i in head_verts if abs(verts[i].z - eye_l.z) < 0.02)
        top = max(verts[i].z for i in head_verts)
        back = max(verts[i].y for i in head_verts)
        front = min(verts[i].y for i in head_verts if abs(verts[i].z - (eye_l.z + 0.03)) < 0.02)
        off, rb = c.get("off", 0.04), c.get("r", 0.018)
        Rx = hx + off
        Ry = (back - front) / 2 + off
        Rz = Rx * c.get("tall", 1.0)
        C = Vector((0, (back + front) / 2 + c.get("shiftY", 0.0), top + off * 0.8 - Rz))
        smin = (hx + rb * 0.5) / Rx
        hairline = eye_l.z + c.get("hairline", 0.056) * size
        z_side = eye_l.z + c.get("sideLow", 0.03) * size
        z_back = mouth.z + c.get("napeLow", 0.06) * size
        balls = []
        M = int(c.get("count", 360) * 2.6)
        gold = math.pi * (3 - math.sqrt(5))
        for i in range(M):
            dz = 1 - 2 * (i + 0.5) / M
            r_ = math.sqrt(max(0.0, 1 - dz * dz))
            dx, dy = r_ * math.cos(gold * i), r_ * math.sin(gold * i)
            p0 = Vector((C.x + dx * Rx, C.y + dy * Ry, C.z + dz * Rz))
            t_ = max(0.0, min(1.0, (dy + 0.2) / 0.8))
            zcut = z_side + (z_back - z_side) * t_
            if p0.z < zcut - 0.012 * size:
                continue
            if dy < -0.25 and p0.z < hairline:
                continue
            if c.get("zmax") is not None and p0.z > eye_l.z + c["zmax"] * size:
                continue
            lowf = max(0.0, min(1.0, (p0.z - zcut) / (0.05 * size)))
            p = C + (p0 - C) * ((smin + (1 - smin) * lowf ** 0.6) * rng.uniform(0.96, 1.02))
            balls.append((p, rb * rng.uniform(0.8, 1.25)))
        print("CURLS balls", len(balls))
        soft_clumps("curl_hair", balls, mat, lambda p: 0.0, voxel=c.get("voxel", 0.0055), fluff=c.get("fluff", 0.0035), shapes=False)

    if cfg.get("curls"):
        curl_hair(cfg["curls"])
    # hair colour
    for part, colour in cfg.get("dyes", {}).items():
        for o in added.get(part, []):
            dye(o, colour, lo=cfg.get("dyeLo", 0.35), gain=cfg.get("dyeGain", 1.5))

    # accessories
    hair_polys = []
    for o in hair_objs:
        if o.data.polygons:
            hair_polys.append(o)

    def surf_hit(origin, direction):
        best = None
        objs_ = [base] + hair_polys
        for o in objs_:
            tr = BVHTree.FromObject(o, bpy.context.evaluated_depsgraph_get())
            h = tr.ray_cast(origin, direction)
            if h[0] is not None and (best is None or (h[0] - origin).length < (best[0] - origin).length):
                best = h
        return best

    ac = cfg.get("accessories", {})
    gold_m = m4({"colour": "#e0b44a", "metal": 1.0, "rough": 0.28, "sheen": 0}, "gold_hoop")
    if ac.get("hoops"):
        r_ = ac["hoops"].get("r", 0.018) * size
        for s in (1, -1):
            zl = (eye_l.z + mouth.z) / 2 - 0.004 * size
            h = BVHTree.FromPolygons(verts, [list(p.vertices) for p in base.data.polygons]).ray_cast(Vector((s * 0.5, head_centre.y + 0.006, zl)), Vector((-s, 0, 0)))
            if h[0] is None:
                continue
            c0 = h[0] + Vector((s * 0.004 * size, 0, -r_ * 0.92))
            e_ = Vector((s * 0.5, -0.85, 0)).normalized()
            ring = [c0 + e_ * (math.sin(a) * r_) + Vector((0, 0, math.cos(a) * r_)) for a in [2 * math.pi * k / 28 for k in range(28)]]
            tube(f"hoop{s}", ring, [{"Head": 1.0}] * 28, ac["hoops"].get("t", 0.0022) * size, gold_m, sides=6)
    if ac.get("studs"):
        for s in (1, -1):
            zl = (eye_l.z + mouth.z) / 2 - 0.004 * size
            h = BVHTree.FromPolygons(verts, [list(p.vertices) for p in base.data.polygons]).ray_cast(Vector((s * 0.5, head_centre.y + 0.006, zl)), Vector((-s, 0, 0)))
            if h[0] is not None:
                blob(f"stud{s}", h[0] + Vector((s * 0.003, 0, 0)), 0.0042 * size, gold_m, "Head")
    if ac.get("scrunchie") and hair_objs:
        c = ac["scrunchie"]
        hv = [o.matrix_world @ v.co for o in hair_objs for v in o.data.vertices]
        back = max(verts[i].y for i in head_verts)
        tail = [p for p in hv if p.y > back + c.get("gap", 0.012)]
        if tail:
            root = Vector((sum(p.x for p in tail) / len(tail), min(p.y for p in tail), sum(p.z for p in tail) / len(tail)))
            near = [p for p in tail if p.y < root.y + 0.02]
            root = sum(near, Vector()) / len(near)
            far = sorted(tail, key=lambda p: -(p - root).length)[:max(6, len(tail) // 20)]
            axis = ((sum(far, Vector()) / len(far)) - root).normalized()
            slab = [p for p in tail if abs((p - root).dot(axis)) < 0.012]
            rad = (sum(((p - root) - axis * (p - root).dot(axis)).length for p in slab) / len(slab)) if slab else 0.02
            cm_ = m4(c, "scrunchie")
            u = axis.orthogonal().normalized()
            v_ = axis.cross(u)
            for off, rr in ((-0.007, 1.0), (0.007, 1.0)):
                ring = []
                for k in range(36):
                    a = 2 * math.pi * k / 36
                    r = (rad + 0.011 * size) * (1 + 0.16 * math.sin(a * 9 + off * 80))
                    ring.append(root + axis * (off * size) + (u * math.cos(a) + v_ * math.sin(a)) * r)
                tube("scrunchie", ring, [{"Head": 1.0}] * 36, 0.0125 * size, cm_, sides=8)
        else:
            print("WARN no ponytail found for the scrunchie")
    if ac.get("flower"):
        c = ac["flower"]
        s = c.get("side", 1)
        z = eye_l.z + c.get("z", 0.058) * size
        y = head_centre.y + c.get("y", -0.012) * size
        h = surf_hit(Vector((s * 0.6, y, z)), Vector((-s, 0, 0)))
        if h is not None:
            p0 = h[0] + Vector((s * 0.006 * size, 0, 0))
            pm_ = m4(c.get("petal", {"colour": "#fbf8f0", "sheen": 0.3, "rough": 0.7}), "petal")
            cm_ = m4(c.get("centre", {"colour": "#f2c230", "rough": 0.6, "sheen": 0}), "fcentre")
            clip = m4(c.get("clip", {"colour": "#d9d4c8", "rough": 0.4, "sheen": 0}), "clip")
            tube("clip", [p0 + Vector((s * 0.0, -0.026 * size, 0.0)), p0, p0 + Vector((s * 0.0, 0.026 * size, 0.0))], [{"Head": 1.0}] * 3, 0.0042 * size, clip, closed=False, sides=5)
            for k in range(5):
                a = 2 * math.pi * k / 5 + 0.3
                ellipsoid(f"petal{k}", p0 + Vector((s * 0.004 * size, math.cos(a) * 0.013 * size, math.sin(a) * 0.013 * size)), (0.0045 * size, 0.0105 * size, 0.0105 * size), pm_, "Head", subdiv=2)
            ellipsoid("fcentre", p0 + Vector((s * 0.008 * size, 0, 0)), (0.0055 * size,) * 3, cm_, "Head", subdiv=2)
    return covered


def wisps(cfg):
    def region(p, n, coarse):
        return p.y < head_centre.y - 0.035 and eye_l.z + 0.040 < p.z < eye_l.z + 0.062 and abs(p.x) < 0.05

    strands("wisps", sample_region(region, cfg.get("count", 120)), lambda p, n: Vector((0.5, -0.2, -0.5)).normalized(),
            lambda p: cfg.get("length", 0.03), 0.0018, cfg.get("colours", ["#c98a52", "#dba069"]), segments=4, lift=0.5, curl=0.003, follow=False)



# rosy cheeks (and nose): a soft vertex colour multiplied into the skin, white everywhere else
if spec.get("blush") or spec.get("freckles"):
    k = spec.get("blush") or {"colour": "#ffffff", "amount": 0.0}
    rose = srgb(k["colour"])
    size = eye_l.z / 1.25 if spec.get("santa") is None else 1.0
    spots = [(Vector((s * eye_l.x * 1.45, eye_l.y + 0.004, eye_l.z - (eye_l.z - mouth.z) * 0.55)), 0.026 * size) for s in (1, -1)]
    if k.get("nose"):
        spots.append((Vector((0, eye_l.y - 0.03, eye_l.z - (eye_l.z - mouth.z) * 0.48)), 0.017 * size))
    freck, fcol = [], [1, 1, 1]
    if spec.get("freckles"):
        fk = spec["freckles"]
        fcol = srgb(fk.get("colour", "#b0663a"))
        fr_rnd = random.Random(fk.get("seed", 3))
        while len(freck) < fk.get("count", 45):
            fx = fr_rnd.uniform(-1, 1) * abs(eye_l.x) * 1.9
            fz = fr_rnd.uniform(eye_l.z - (eye_l.z - mouth.z) * 0.55, eye_l.z - 0.004)
            if abs(fx) < abs(eye_l.x) * 0.35 and fz < eye_l.z - (eye_l.z - mouth.z) * 0.3:
                continue
            if (abs(fx) / (abs(eye_l.x) * 1.9)) ** 2 + ((fz - (eye_l.z - 0.02)) / 0.05) ** 2 > 1.2:
                continue
            freck.append((Vector((fx, eye_l.y + 0.004, fz)), fk.get("radius", 0.0032) * (0.7 + 0.6 * fr_rnd.random()), fk.get("amount", 0.6) * (0.6 + 0.4 * fr_rnd.random())))
    attr = base.data.color_attributes.new(name="blush", type="FLOAT_COLOR", domain="POINT")
    M2 = base.matrix_world
    for i, v in enumerate(base.data.vertices):
        p = M2 @ v.co
        w = 0.0
        for c, r in spots:
            d = math.sqrt((p.x - c.x) ** 2 + (p.z - c.z) ** 2)
            if p.y < c.y + 0.045 * size:
                w = max(w, math.exp(-(d / r) ** 2))
        w *= k.get("amount", 0.4)
        col_ = [1 + (rose[j] - 1) * w for j in range(3)]
        for fc, fr, famt in freck:
            dd = math.sqrt((p.x - fc.x) ** 2 + (p.z - fc.z) ** 2)
            if p.y < fc.y + 0.02 and dd < fr * 2.5:
                f_ = math.exp(-(dd / fr) ** 2) * famt
                col_ = [col_[j] * (1 + (fcol[j] - 1) * f_) for j in range(3)]
        attr.data[i].color = col_ + [1.0]
    base.data.color_attributes.active_color = attr
    for mat_ in base.data.materials:
        tree = mat_.node_tree
        for node in [n for n in tree.nodes if n.type == "BSDF_PRINCIPLED"]:
            socket = node.inputs["Base Color"]
            if socket.is_linked:
                source = socket.links[0].from_socket
                col = tree.nodes.new("ShaderNodeVertexColor")
                col.layer_name = "blush"
                mix = tree.nodes.new("ShaderNodeMix")
                mix.data_type, mix.blend_type = "RGBA", "MULTIPLY"
                mix.inputs["Factor"].default_value = 1.0
                tree.links.new(source, mix.inputs[6])
                tree.links.new(col.outputs["Color"], mix.inputs[7])
                tree.links.new(mix.outputs[2], socket)

covered = set()
if spec.get("wardrobe"):
    covered |= wardrobe(spec["wardrobe"])
if spec.get("w4"):
    covered |= wardrobe4(spec["w4"])
if spec.get("wisps"):
    wisps(spec["wisps"])
if spec.get("santa") is not None:
    covered |= santa(spec["santa"])
if spec.get("beard"):
    (soft_beard if spec["beard"].get("soft") else beard)(spec["beard"])
if spec.get("headHair"):
    head_hair(spec["headHair"])
if spec.get("whiteBrows") is not None:
    (soft_brows if spec["whiteBrows"].get("soft") else brows)(spec["whiteBrows"])

# ---------------------------------------------------------------- ep 56 v2 pieces: veil, glasses, neck scarf
def head_dims():
    near = [verts[i] for i in head_verts if abs(verts[i].z - eye_l.z) < 0.02]
    hx = max(abs(v.x) for v in near)
    top = max(verts[i].z for i in head_verts)
    back = max(verts[i].y for i in head_verts)
    front = min(verts[i].y for i in head_verts if abs(verts[i].z - (eye_l.z + 0.03)) < 0.02)
    return hx, top, front, back


def veil(c):
    mat = material("veil_cloth", c["colour"], rough=0.9, kind="weave", sheen=0.5, sheen_colour="#ffffff")
    mat.use_backface_culling = False
    hx, top, front, back = head_dims()
    neck_z = bone_head("Neck").z
    cy = (front + back) / 2 + 0.006
    off = c.get("off", 0.02)
    Rx, Ry = hx + off, (back - front) / 2 + off
    brow = eye_l.z + c.get("hairline", 0.055)
    zc = brow - 0.012
    Rz = top + off - zc
    low = neck_z - c.get("drop", 0.16)
    cols, rows = 64, 22
    pos, wt, faces = [], [], []
    for j in range(rows):
        f = j / (rows - 1)
        for k in range(cols + 1):
            u = k / cols
            phi = math.radians(c.get("open", 62) + (360 - 2 * c.get("open", 62)) * u)  # 0 = straight ahead
            front_k = max(0.0, math.cos(phi))
            if f < 0.45:  # over the crown and down to brow height
                th = math.radians(90) * f / 0.45
                r = math.sin(th)
                z = zc + Rz * math.cos(th)
                flare = 1.0
            else:  # the drape
                g = (f - 0.45) / 0.55
                z = zc + (low - zc) * g
                r = 1.0
                flare = 1.0 + 0.55 * g ** 1.6 + 0.05 * g * math.sin(phi * 11)
            w = 1.0 if z > neck_z + 0.03 else max(0.0, (z - (neck_z - 0.09)) / 0.12)
            y = cy - math.cos(phi) * Ry * r * (1.0 if math.cos(phi) > 0 else flare) + (0.03 * max(0.0, (zc - z) / max(0.05, zc - low)))
            pos.append(Vector((math.sin(phi) * Rx * r * flare, y, z)))
            wt.append({"Head": w, "Spine2": 1.0 - w} if 0.0 < w < 1.0 else ({"Head": 1.0} if w >= 1.0 else {"Spine2": 1.0}))
    n = cols + 1
    for j in range(rows - 1):
        for k in range(cols):
            a = j * n + k
            faces.append([a, a + n, a + n + 1, a + 1])
    make_object("veil", pos, faces, mat, wt)
    # front cap: covers the gap between the two front edges above the forehead
    pos, wt, faces = [], [], []
    for j in range(10):
        f = j / 9
        for k in range(21):
            phi = math.radians(-c.get("open", 62) + 2 * c.get("open", 62) * k / 20)
            zmin = brow + 0.004 - 0.02 * abs(k - 10) / 10
            th = math.acos(max(-1.0, min(1.0, (zmin - zc) / Rz))) * f
            pos.append(Vector((math.sin(phi) * Rx * math.sin(th), cy - math.cos(phi) * Ry * math.sin(th), zc + Rz * math.cos(th))))
            wt.append({"Head": 1.0})
    for j in range(9):
        for k in range(20):
            a = j * 21 + k
            faces.append([a, a + 21, a + 22, a + 1])
    make_object("veil_front", pos, faces, mat, wt)
    edge = [Vector((math.sin(math.radians(a)) * Rx * 0.99, cy - math.cos(math.radians(a)) * Ry * 1.0, brow + 0.004 - 0.02 * abs(a) / c.get("open", 62)))
            for a in range(-c.get("open", 62), c.get("open", 62) + 1, 6)]
    edge = [e if abs(e.x) < 1e-3 else e for e in edge]
    for o in added.get("hair", []):  # no hair through the cloth
        bm = bmesh.new()
        bm.from_mesh(o.data)
        doomed = [v for v in bm.verts if ((v.co.x / (Rx * 0.97)) ** 2 + ((v.co.y - cy) / (Ry * 0.97)) ** 2 + (max(0.0, v.co.z - zc) / (Rz * 0.97)) ** 2 > 1.0 and v.co.y > cy - Ry * 0.55)]
        bmesh.ops.delete(bm, geom=doomed, context="VERTS")
        bm.to_mesh(o.data)
        bm.free()


def glasses(c):
    mat = material("glass_frame", c.get("colour", "#4a3a5a"), rough=0.35)
    r = c.get("r", 0.021)
    hx, top, front, back = head_dims()
    y = eye_l.y - c.get("forward", 0.022)
    for s in (1, -1):
        cx = s * abs(eye_l.x) * 1.04
        ring = [Vector((cx + math.cos(a) * r, y, eye_l.z + math.sin(a) * r * 0.86)) for a in [2 * math.pi * k / 30 for k in range(30)]]
        tube(f"glass_rim{s}", ring, [{"Head": 1.0}] * 30, 0.0018, mat, sides=6)
        arm = [Vector((cx + s * r, y, eye_l.z + 0.004)), Vector((s * (hx + 0.004), eye_l.y + 0.01, eye_l.z + 0.006)), Vector((s * (hx + 0.002), eye_l.y + 0.085, eye_l.z - 0.004))]
        tube(f"glass_arm{s}", arm, [{"Head": 1.0}] * 3, 0.0016, mat, closed=False, sides=5)
    br = [Vector((abs(eye_l.x) * 1.04 - r, y, eye_l.z + 0.004)), Vector((0, y - 0.004, eye_l.z + 0.009)), Vector((-abs(eye_l.x) * 1.04 + r, y, eye_l.z + 0.004))]
    tube("glass_bridge", br, [{"Head": 1.0}] * 3, 0.0016, mat, closed=False, sides=5)


def neck_scarf(c):
    mat = material("scarf_wool", c["colour"], rough=0.95, kind="knit", sheen=0.45, sheen_colour="#ffffff")
    size = height / 1.36
    z = bone_head("Neck").z + c.get("z", -0.012) * size
    c0, radii = ring_around(z, 36, c.get("grow", 0.02) * size, lambda i: share(i, "Neck", "Spine", "Shoulder") > 0.5 and abs(verts[i].x) < 0.075 * size)
    ring = [Vector((c0.x + math.cos(a) * r, c0.y + math.sin(a) * r, z + 0.008 * size * math.sin(a))) for r, a in zip(radii, [2 * math.pi * k / 36 for k in range(36)])]
    tube("scarf_ring", ring, [{"Spine2": 1.0}] * 36, c.get("r", 0.02) * size, mat, sides=10)
    fy = min(p.y for p in ring)
    for s, ln in ((0.028, 0.15), (0.05, 0.11)):
        pts = [Vector((s * size, fy - 0.004, z - 0.008 * size)), Vector((s * 1.1 * size, fy - 0.02 * size, z - ln * 0.5 * size)), Vector((s * 1.2 * size, fy - 0.018 * size, z - ln * size))]
        tube(f"scarf_tail{s}", pts, [{"Spine2": 1.0}] * 3, 0.014 * size, mat, closed=False, sides=7)


if spec.get("hairClear"):  # keep the fringe out of the eyes: a face that cannot be seen is no use in a children's film
    for o in added.get("hair", []):
        bm = bmesh.new()
        bm.from_mesh(o.data)
        doomed = [v for v in bm.verts if v.co.y < head_centre.y - 0.02 and v.co.z < eye_l.z + spec["hairClear"] and abs(v.co.x) < abs(eye_l.x) * 2.4]
        bmesh.ops.delete(bm, geom=doomed, context="VERTS")
        bm.to_mesh(o.data)
        bm.free()
if spec.get("veil"):
    veil(spec["veil"])
if spec.get("glasses"):
    glasses(spec["glasses"])
if spec.get("scarf"):
    neck_scarf(spec["scarf"])

# reference copy of the whole head skin (before covered skin is removed) for head.json
ref = bpy.data.objects.new("headref", base.data.copy())
bpy.context.scene.collection.objects.link(ref)
for g_ in base.vertex_groups:
    ref.vertex_groups.new(name=g_.name)
# hide the skin that clothing covers, so it can never poke through
if covered:
    inner = {i for i in covered if all(j in covered for j in adjacency[i])}
    bm = bmesh.new()
    bm.from_mesh(base.data)
    bm.verts.ensure_lookup_table()
    doomed = [bm.verts[i] for i in inner if all(j in inner for j in adjacency[i])]
    bmesh.ops.delete(bm, geom=doomed, context="VERTS")
    bm.to_mesh(base.data)
    bm.free()

# matte non-metal imported materials (an unset metallic value renders as chrome in three.js)
ours = set(made_materials.values())
for m in bpy.data.materials:
    if m.node_tree and m not in ours:
        for node in m.node_tree.nodes:
            if node.type == "BSDF_PRINCIPLED":
                node.inputs["Metallic"].default_value = 0.0
                if not node.inputs["Roughness"].is_linked:
                    node.inputs["Roughness"].default_value = max(0.55, node.inputs["Roughness"].default_value)

def toon_eyes(factor):
    """Version 3 storybook look: grow both eyes and the skin around them about their own centres.
    Every shape key is warped the same way, so blinks and smiles still close and fit."""
    balls = added.get("eyes", [])
    pts = [o.matrix_world @ v.co for o in balls for v in o.data.vertices]
    centres = []
    for side in (1, -1):
        group = [p for p in pts if p.x * side > 0]
        centres.append(sum(group, Vector()) / len(group))

    gap = (centres[0] - centres[1]).length
    inner, outer = 0.27 * gap, 0.74 * gap

    def warp(p):
        out = p.copy()
        for c in centres:
            d = (p - c).length
            if d < outer:
                t = min(1.0, max(0.0, (outer - d) / (outer - inner)))
                t = t * t * (3 - 2 * t)
                out += (p - c) * ((factor - 1) * t)
                out.y -= (factor - 1) * 0.08 * gap * t
        return out

    for o in [x for x in bpy.data.objects if x.type == "MESH" and ("Human" in x.name)]:
        m = o.matrix_world.copy()
        inv = m.inverted()
        keys = o.data.shape_keys
        if keys:
            for block in keys.key_blocks:
                for point in block.data:
                    point.co = inv @ warp(m @ point.co)
            for i, v in enumerate(o.data.vertices):
                v.co = keys.key_blocks[0].data[i].co
        else:
            for v in o.data.vertices:
                v.co = inv @ warp(m @ v.co)


if spec.get("toon", {}).get("eyes"):
    bpy.context.view_layer.update()
    toon_eyes(spec["toon"]["eyes"])

# ======================================================================== v4 finishing (after all geometry exists)
KEEP26 = ["Hips", "LeftUpLeg", "LeftLeg", "LeftFoot", "LeftToeBase", "RightUpLeg", "RightLeg", "RightFoot", "RightToeBase", "Spine", "Spine1", "Spine2",
          "LeftShoulder", "LeftArm", "LeftForeArm", "LeftHand", "LeftHandIndex1", "LeftHandThumb1", "RightShoulder", "RightArm", "RightForeArm", "RightHand",
          "RightHandIndex1", "RightHandThumb1", "Neck", "Head"]
WANT28 = ["browDownLeft", "browDownRight", "browInnerUp", "browOuterUpLeft", "browOuterUpRight", "cheekSquintLeft", "cheekSquintRight", "eyeBlinkLeft",
          "eyeBlinkRight", "eyeSquintLeft", "eyeSquintRight", "eyeWideLeft", "eyeWideRight", "jawOpen", "mouthFrownLeft", "mouthFrownRight",
          "mouthSmileLeft", "mouthSmileRight", "viseme_E", "viseme_FF", "viseme_I", "viseme_O", "viseme_PP", "viseme_TH", "viseme_U", "viseme_aa",
          "viseme_kk", "viseme_nn"]
STAGE = spec.get("stage", {})
HEAD_SCALE = STAGE.get("headScale", 1.0)


def merge_target(name):
    side = "Left" if name.startswith("Left") else "Right"
    for f in ("Index", "Thumb"):
        if name.startswith(f"{side}Hand{f}"):
            return f"{side}Hand{f}1"
    return f"{side}Hand"


if spec.get("fingers"):
    KEEP26 = [b.name for b in rig.data.bones]


def reduce_skeleton():
    removed = [b.name for b in rig.data.bones if b.name not in KEEP26]
    for o in meshes():
        names = {g.index: g.name for g in o.vertex_groups}
        todo = {}
        for v in o.data.vertices:
            for ge in v.groups:
                n = names.get(ge.group)
                if n in removed:
                    todo.setdefault(n, []).append((v.index, ge.weight))
        for n, items in todo.items():
            tgt = merge_target(n)
            grp = o.vertex_groups.get(tgt) or o.vertex_groups.new(name=tgt)
            for vi, w in items:
                grp.add([vi], w, "ADD")
        for g in list(o.vertex_groups):
            if g.name not in KEEP26:
                o.vertex_groups.remove(g)
    bpy.ops.object.select_all(action="DESELECT")
    bpy.context.view_layer.objects.active = rig
    rig.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    for n in removed:
        rig.data.edit_bones.remove(rig.data.edit_bones[n])
    bpy.ops.object.mode_set(mode="OBJECT")
    print("BONES now", len(rig.data.bones))


def prune_shapes():
    for o in meshes():
        ks = o.data.shape_keys
        if not ks:
            continue
        for kb in reversed(list(ks.key_blocks)[1:]):
            if kb.name not in WANT28:
                o.shape_key_remove(kb)


def weight_of(o, group):
    names = {g.index: g.name for g in o.vertex_groups}
    out = []
    for v in o.data.vertices:
        tot = hw = 0.0
        for ge in v.groups:
            if names.get(ge.group) in KEEP26:
                tot += ge.weight
                if names[ge.group] == group:
                    hw += ge.weight
        out.append(hw / tot if tot > 1e-6 else 0.0)
    return out


def transform_all(fn_by_mesh):
    """Apply f(point, vertex_index, mesh) to every vertex and every shape key of every mesh."""
    for o in meshes():
        f = fn_by_mesh(o)
        ks = o.data.shape_keys.key_blocks if o.data.shape_keys else None
        if ks:
            for kb in ks:
                for i, pt in enumerate(kb.data):
                    pt.co = f(pt.co.copy(), i)
            for i, v in enumerate(o.data.vertices):
                v.co = ks[0].data[i].co
        else:
            for i, v in enumerate(o.data.vertices):
                v.co = f(v.co.copy(), i)


def bake_head_scale(s):
    if abs(s - 1.0) < 1e-4:
        return
    pivot = rig.data.bones["Head"].head_local.copy()
    def per_mesh(o):
        hw = weight_of(o, "Head")
        return lambda p, i: pivot + (p - pivot) * (1 + (s - 1) * hw[i])
    transform_all(per_mesh)


def scale_stage(s):
    transform_all(lambda o: (lambda p, i: p * s))
    bpy.ops.object.select_all(action="DESELECT")
    bpy.context.view_layer.objects.active = rig
    rig.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    for eb in rig.data.edit_bones:
        eb.head = eb.head * s
        eb.tail = eb.tail * s
    bpy.ops.object.mode_set(mode="OBJECT")


def repaint_eyes(cfg):
    """Eye picture with a bigger iris, two catchlights and the person's own eye colour (baked from the Jingle Bells in-engine treatment)."""
    colour = cfg.get("colour")
    eye_objs = added.get("eyes", [])
    if not eye_objs:
        return
    mat_ = eye_objs[0].data.materials[0]
    node = mat_.node_tree.nodes["DiffuseTexture"]
    src = node.image
    if colour:
        folder = os.path.dirname(os.path.dirname(asset("high-poly/high-poly.mhclo", "eyes")))
        path = os.path.join(folder, "materials", colour + "_eye.png")
        src = bpy.data.images.load(path)
    W = src.size[0]
    arr = np.empty(W * W * 4, dtype=np.float32)
    src.pixels.foreach_get(arr)
    img = arr.reshape(W, W, 4)  # row 0 = bottom
    out = img.copy()
    k = W / 1024
    yy, xx = np.mgrid[0:W, 0:W]
    for cx, cy in ((724, 304), (297, 726)):
        cyb = W - 1 - cy * k
        cxk = cx * k
        r, R = 120 * k, cfg.get("irisR", 178) * k
        d = np.hypot(xx - cxk, yy - cyb)
        m = d < R
        sx = np.clip((cxk + (xx - cxk) * (r / R)).astype(int), 0, W - 1)
        sy = np.clip((cyb + (yy - cyb) * (r / R)).astype(int), 0, W - 1)
        out[m] = img[sy[m], sx[m]]
        if cfg.get("tint"):
            tm = d < 150 * k
            tc = np.array(srgb(cfg["tint"]), dtype=np.float32)
            out[tm, :3] = out[tm, :3] * tc[:3]
            pm = d < 62 * k
            out[pm] = (0.04, 0.045, 0.06, 1)
        for dx, dy, rr in ((-55, -58, 30), (52, 48, 13)):
            lm = np.hypot(xx - (cx + dx) * k, yy - (W - 1 - (cy + dy) * k)) < rr * k
            out[lm] = (1, 1, 1, 1)
    new = bpy.data.images.new("eye_v4", W, W, alpha=True)
    new.pixels.foreach_set(out.ravel())
    new.pack()
    node.image = new


def head_json(stage_h):
    bone_y = rig.data.bones["Head"].head_local.z
    hw_ = weight_of(ref, "Head")
    pts = [Vector((v.co.x, v.co.z, -v.co.y)) for i, v in enumerate(ref.data.vertices) if hw_[i] > 0.55]  # character frame
    top = max(p.y for p in pts)
    zmid = sum(p.z for p in pts) / len(pts)
    chin = min(p.y for p in pts if abs(p.x) < 0.03 and p.z > zmid)
    hx = max(abs(p.x) for p in pts)
    zf, zb = max(p.z for p in pts), min(p.z for p in pts)
    head_c = ((top + chin) / 2, (zf + zb) / 2)
    hy = (top - chin) / 2
    tree = BVHTree.FromPolygons([v.co.copy() for v in ref.data.vertices], [list(p.vertices) for p in ref.data.polygons])

    def surf(y):
        h = tree.ray_cast(Vector((0, -2, y)), Vector((0, 1, 0)))[0]
        return None if h is None else [round(y - bone_y, 4), round(-h.y, 4)]

    def width_at(y):
        return round(max((abs(p.x) for p in pts if abs(p.y - y) < 0.004 * stage_h), default=0.0), 4)

    eyes_ = [o.data for o in added.get("eyes", [])]
    eye_y = sum(v.co.z for o in added.get("eyes", []) for v in o.data.vertices) / max(1, sum(len(o.data.vertices) for o in added.get("eyes", [])))
    ear = [p for p in pts if eye_y - 0.035 * stage_h < p.y < eye_y + 0.05 * stage_h]
    ear_x = max(abs(p.x) for p in ear)
    ear_top = max(p.y for p in ear if abs(p.x) > ear_x * 0.93)
    out = {"name": name, "frame": "Head bone local, metres, rest pose: x = character left, y = up from the Head bone head, z = forward",
           "headBoneY": round(bone_y, 4), "modelHeight": stage_h, "chinY": round(chin - bone_y, 4), "headTopY": round(top - bone_y, 4),
           "headCentreY": round(head_c[0] - bone_y, 4), "headCentreZ": round(head_c[1], 4), "headHalfWidth": round(hx, 4),
           "headHalfDepth": round((zf - zb) / 2, 4), "headDepthCentreZ": round((zf + zb) / 2, 4), "headFrontZ": round(zf, 4), "headBackZ": round(zb, 4),
           "foreheadBrow": surf(head_c[0] + hy * 0.40), "foreheadHeadband": surf(head_c[0] + hy * 0.58), "foreheadHairline": surf(head_c[0] + hy * 0.75),
           "halfWidthAtHeadband": width_at(head_c[0] + hy * 0.58), "halfWidthAtBrow": width_at(head_c[0] + hy * 0.40),
           "earTopY": round(ear_top - bone_y, 4), "earX": round(ear_x, 4)}
    hair_objs_ = list(added.get("hair", [])) + [o for o in bpy.data.objects if o.name.startswith("curl_hair")]
    hair = [Vector((v.co.x, v.co.z, -v.co.y)) for o in hair_objs_ for v in o.data.vertices if v.co.z > head_c[0]]
    if hair:
        out["hairTopY"] = round(max(p.y for p in hair) - bone_y, 4)
        out["hairHalfWidth"] = round(max(abs(p.x) for p in hair), 4)
        out["hairBackZ"] = round(min(p.z for p in hair), 4)
    hat = [o for o in bpy.data.objects if o.type == "MESH" and o.name.startswith(("hat", "pom"))]
    if hat:
        hv = [Vector((v.co.x, v.co.z, -v.co.y)) for o in hat for v in o.data.vertices]
        out["hatTopY"] = round(max(p.y for p in hv) - bone_y, 4)
        out["hatHalfWidth"] = round(max(abs(p.x) for p in hv), 4)
        out["hatNote"] = "baked bobble hat: rim on the forehead above the brows and ears, hair showing below; the stage must NOT add another hat on top"
    return out


def shrink_images():
    for img in bpy.data.images:
        if img.size[0] <= 0 or img.name in ("Render Result", "Viewer Node"):
            continue
        lim = 256 if "teeth" in img.name else (1024 if img.size[0] > 1024 else 0)
        if lim and img.size[0] > lim:
            img.scale(lim, lim)
            img.pack()


def soften_skin(amount):
    """v4: a young face has even skin: blend the skin colour map toward a blurred copy (pores, creases and shadows fade)."""
    import numpy as np
    for material_ in base.data.materials:
        for node in [n for n in material_.node_tree.nodes if n.type == "TEX_IMAGE" and n.image]:
            src = node.image
            if any(k in src.name.lower() for k in ("normal", "rough", "bump")):
                continue
            W, H_ = src.size
            arr = np.empty(W * H_ * 4, dtype=np.float32); src.pixels.foreach_get(arr)
            img = arr.reshape(H_, W, 4)
            r = max(2, W // 170)
            blur = img[:, :, :3].copy()
            for _ in range(2):
                for axis in (0, 1):
                    pad = [(0, 0)] * 3; pad[axis] = (r + 1, r)
                    c = np.cumsum(np.pad(blur, pad, mode="edge"), axis=axis, dtype=np.float64)
                    n_ = blur.shape[axis]
                    blur = ((np.take(c, range(2 * r + 1, 2 * r + 1 + n_), axis=axis) - np.take(c, range(0, n_), axis=axis)) / (2 * r + 1)).astype(np.float32)
            out = img.copy(); out[:, :, :3] = img[:, :, :3] * (1 - amount) + blur * amount
            new = bpy.data.images.new(src.name + "_soft", W, H_, alpha=True)
            new.pixels.foreach_set(out.ravel()); new.pack(); node.image = new
            print("SOFTENED", src.name)


def soft_brow_shape(thin, lift):
    """v4: thinner, higher, flatter brows read young and open; every shape key moves the same so expressions still work."""
    for o in added.get("eyebrows", []):
        W_ = o.matrix_world; inv = W_.inverted()
        rest = [W_ @ v.co for v in o.data.vertices]
        mid = []
        for p in rest:
            near = [q.z for q in rest if q.x * p.x > 0 and abs(q.x - p.x) < 0.006]
            mid.append(sum(near) / len(near) if near else p.z)
        level = {sg: sum(q.z for q in rest if q.x * sg > 0) / max(1, sum(1 for q in rest if q.x * sg > 0)) for sg in (1, -1)}
        dz = []
        for p, m_ in zip(rest, mid):
            flat = (level[1 if p.x > 0 else -1] - m_) * 0.35
            dz.append((m_ - p.z) * (1 - thin) + flat + lift)
        blocks = o.data.shape_keys.key_blocks if o.data.shape_keys else None
        for block in (blocks or []):
            for i, point in enumerate(block.data):
                point.co = inv @ (W_ @ point.co + Vector((0, 0, dz[i])))
        for i, v in enumerate(o.data.vertices):
            v.co = blocks[0].data[i].co if blocks else inv @ (W_ @ v.co + Vector((0, 0, dz[i])))
        print("BROWS softened", o.name, len(rest))


if spec.get("browSoft"):
    soft_brow_shape(*spec["browSoft"])
def tuck_teeth(size, back):
    """v4: the short child chin left the teeth and gums poking through the lower lip: shrink them and set them back."""
    for o in added.get("teeth", []):
        W_ = o.matrix_world; inv = W_.inverted()
        c = sum((W_ @ v.co for v in o.data.vertices), Vector()) / len(o.data.vertices)
        move = lambda co: inv @ (c + (W_ @ co - c) * size + Vector((0, back, 0)))
        blocks = o.data.shape_keys.key_blocks if o.data.shape_keys else None
        if blocks:
            for block in blocks:
                for point in block.data:
                    point.co = move(point.co)
            for i, v in enumerate(o.data.vertices):
                v.co = blocks[0].data[i].co
        else:
            for v in o.data.vertices:
                v.co = move(v.co)
        print("TEETH tucked", o.name)


if spec.get("skinSoft"):
    tuck_teeth(0.84, 0.005)
if spec.get("skinSoft"):
    soften_skin(spec["skinSoft"])
name = spec["name"]
reduce_skeleton()
prune_shapes()
if spec.get("eyes4", {}).get("repaint", True):
    repaint_eyes(spec.get("eyes4", {}))
shrink_images()
bake_head_scale(HEAD_SCALE)
skull_top_scaled = max(v.co.z for v in ref.data.vertices)
STAGE_H = STAGE.get("height", skull_top_scaled)
SCALE = STAGE_H / skull_top_scaled
scale_stage(SCALE)
HEADJSON = head_json(STAGE_H)
bpy.data.objects.remove(ref, do_unlink=True)
with open(os.path.join(out_dir, name + ".head.json"), "w", encoding="utf-8") as fh:
    json.dump(HEADJSON, fh, indent=2)
height = STAGE_H
print("STAGE scale", round(SCALE, 4), "head scale", HEAD_SCALE)

name = spec["name"]
bpy.ops.file.pack_all()
glb = os.path.join(os.path.abspath(out_dir), name + ".glb")
bpy.ops.export_scene.gltf(filepath=glb, export_format="GLB", export_apply=False, export_skins=True,
                          export_morph=True, export_morph_normal=False, export_animations=False, export_yup=True)


def fix_alpha(path):
    with open(path, "rb") as fh:
        data = fh.read()
    json_len = struct.unpack_from("<I", data, 12)[0]
    gltf = json.loads(data[20:20 + json_len])

    def stem(v):
        return [x.split("/")[-1].replace(".mhclo", "").lower() for x in ([v] if isinstance(v, str) else v) if x]

    cut = stem(spec.get("hair", [])) + stem(spec.get("eyebrows", [])) + stem(spec.get("eyelashes", []))
    eyes = stem(spec.get("eyes", []))
    for m in gltf.get("materials", []):
        part = m["name"].split(".", 1)[-1].lower()
        if part in eyes or "eye" in part and not any(c == part for c in cut) and "brow" not in part and "lash" not in part:
            continue
        if part in cut:
            m["alphaMode"], m["alphaCutoff"] = "MASK", 0.35
        else:
            m.pop("alphaMode", None)
            m.pop("alphaCutoff", None)
    text = json.dumps(gltf, separators=(",", ":")).encode()
    text += b" " * (-len(text) % 4)
    rest = data[20 + json_len:]
    with open(path, "wb") as fh:
        fh.write(struct.pack("<4sII", b"glTF", 2, 20 + len(text) + len(rest)) + struct.pack("<I4s", len(text), b"JSON") + text + rest)


fix_alpha(glb)
info = {"name": name, "spec": spec, "missingTargets": missing, "bones": len(rig.data.bones),
        "tris": sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in meshes()),
        "heightM": round(height, 3), "eye": [round(abs(eye_l.x), 4), round(eye_l.z, 4)], "mouthZ": round(mouth.z, 4),
        "source": "MPFB 2.0.18 + MakeHuman CC0 assets; hair, beard and garments generated by us"}
with open(os.path.join(out_dir, name + ".json"), "w", encoding="utf-8") as fh:
    json.dump(info, fh, indent=1)
print("BUILT", json.dumps({k: info[k] for k in ("name", "heightM", "tris", "missingTargets", "eye", "mouthZ")}))
