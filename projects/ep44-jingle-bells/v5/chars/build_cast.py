"""Natural film characters for Jingle Bells v2: MPFB body (CC0) plus our own hair, beard, garments and trims.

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
        HumanService.add_mhclo_asset(asset(fragment, subdir), base, asset_type=kind, subdiv_levels=0,
                                     material_type="GAMEENGINE")
        for o in set(bpy.data.objects) - before:
            added.setdefault(subdir, []).append(o)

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


def material(name, colour, rough=0.8, kind=None, metal=0.0, sheen=0.0, sheen_colour="#ffffff", vertex_colour=False):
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
            NORMALS[kind] = fabric_normal("n_" + kind, 128, kind, {"knit": 1.2, "leather": 0.9}.get(kind, 0.8))
        tex = tree.nodes.new("ShaderNodeTexImage")
        tex.image = NORMALS[kind]
        nm = tree.nodes.new("ShaderNodeNormalMap")
        nm.inputs["Strength"].default_value = 0.7
        tree.links.new(tex.outputs["Color"], nm.inputs["Color"])
        tree.links.new(nm.outputs["Normal"], b.inputs["Normal"])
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


def soft_clumps(name, balls, mat, follow, voxel=0.0055, fluff=0.0028):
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
    if keys:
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
    white = material("beard_soft_mat", "#F4F2EC", rough=0.9, sheen=0.5)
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
            lambda p: 0.011, 0.0022, ["#F7F5F0", "#ECE9E1"], segments=3, lift=0.35, curl=0.002)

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
    c_low, r_low = ring_around(hem_z + 0.03, around, grow_low, lambda i: share(i, "UpLeg", "Hips") > 0.5)
    for row in range(rows):
        f = row / (rows - 1)
        c = c_top.lerp(c_low, f)
        for k in range(around):
            a = 2 * math.pi * k / around
            r = (r_top[k] * (1 - f) + max(r_low[k], r_top[k] * 1.03) * f) * (1 + folds * f * math.sin(a * 9))
            pos.append(Vector((c.x + math.cos(a) * r, c.y + math.sin(a) * r, top_z + (hem_z - top_z) * f)))
            leg = "LeftUpLeg" if math.cos(a) > 0 else "RightUpLeg"
            follow = follow_max * f * min(1.0, abs(math.cos(a)) * 1.8 + 0.25)
            wt.append({"Hips": 1 - follow, leg: follow} if follow > 0 else {"Hips": 1.0})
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


def wisps(cfg):
    def region(p, n, coarse):
        return p.y < head_centre.y - 0.035 and eye_l.z + 0.040 < p.z < eye_l.z + 0.062 and abs(p.x) < 0.05

    strands("wisps", sample_region(region, cfg.get("count", 120)), lambda p, n: Vector((0.5, -0.2, -0.5)).normalized(),
            lambda p: cfg.get("length", 0.03), 0.0018, cfg.get("colours", ["#c98a52", "#dba069"]), segments=4, lift=0.5, curl=0.003, follow=False)



# rosy cheeks (and nose): a soft vertex colour multiplied into the skin, white everywhere else
if spec.get("blush"):
    k = spec["blush"]
    rose = srgb(k["colour"])
    size = eye_l.z / 1.25 if spec.get("santa") is None else 1.0
    spots = [(Vector((s * eye_l.x * 1.45, eye_l.y + 0.004, eye_l.z - (eye_l.z - mouth.z) * 0.55)), 0.026 * size) for s in (1, -1)]
    if k.get("nose"):
        spots.append((Vector((0, eye_l.y - 0.03, eye_l.z - (eye_l.z - mouth.z) * 0.48)), 0.017 * size))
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
        attr.data[i].color = [1 + (rose[j] - 1) * w for j in range(3)] + [1.0]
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
