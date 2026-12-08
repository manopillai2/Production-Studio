"""Natural film characters for ep 45 v2 (copy of the ep 44 v2 builder plus spec["outfit"]): MPFB body (CC0) plus our own hair, beard, garments and trims.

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


for part, colour in spec.get("tints", {}).items():
    for o in added.get(part, []):
        tint(o, colour)

def recolour(obj, colour):
    """Hair cards in another colour (e.g. silver): keep the strand pattern and alpha, remap the brightness."""
    target = [int(colour[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    for m in obj.data.materials:
        for node in [n for n in m.node_tree.nodes if n.type == "TEX_IMAGE" and n.image]:
            img = node.image.copy()
            px = list(img.pixels)
            lum = [0.3 * px[i] + 0.6 * px[i + 1] + 0.1 * px[i + 2] for i in range(0, len(px), 4)]
            solid = [l for i, l in enumerate(lum) if px[i * 4 + 3] > 0.5]
            mean = (sum(solid) / len(solid)) if solid else 0.3
            for k, l in enumerate(lum):
                f = max(0.55, min(1.35, 0.35 + 0.65 * l / max(0.02, mean)))
                for j in range(3):
                    px[k * 4 + j] = min(1.0, target[j] * f)
            img.pixels = px
            img.pack()
            node.image = img


if spec.get("hairColour"):
    for o in added.get("hair", []):
        recolour(o, spec["hairColour"])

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


def garment(name, keep, mat, thickness, smooth=4, extra=None):
    """A piece of clothing shaped from the body surface: faces where keep(i) holds, pushed out and relaxed."""
    inside = [keep(i) for i in range(len(verts))]
    faces = [list(p.vertices) for p in base.data.polygons if all(inside[i] for i in p.vertices)]
    used = sorted({i for f in faces for i in f})
    if not used:
        raise SystemExit("empty garment " + name)
    pos = {i: verts[i] + normals[i] * (thickness + (extra(i) if extra else 0)) for i in used}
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
            out = (q - verts[i]).dot(normals[i])
            if out < thickness * 0.75:  # relaxing must not sink the cloth into the body
                q += normals[i] * (thickness * 0.75 - out)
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
            new.value = 0.0
            for i, (vi, f) in enumerate(source):
                new.data[i].co = obj.data.shape_keys.key_blocks[0].data[i].co + moved[vi] * f
    return obj


def beard(cfg):
    colours = cfg.get("colours", ["#f4f2ee", "#e7e4dd", "#dcd8d0", "#fbfaf7"])
    L = cfg.get("length", 0.16)
    ear_y = head_centre.y + 0.005
    chin_z = mouth.z - 0.045

    def lips(p):
        return ((p.x / (mouth_w * 1.35)) ** 2 + ((p.z - mouth.z + 0.003) / 0.025) ** 2) < 1

    def region(p, n, coarse):
        if p.y > ear_y or n.z > 0.75 or lips(p):
            return False
        side = min(1.0, abs(p.x) / 0.07)
        top = mouth.z - 0.024 + (eye_l.z - 0.024 - (mouth.z - 0.024)) * max(0.0, (side - 0.45) / 0.55)
        if abs(p.x) < mouth_w * 1.35 and p.z > mouth.z - 0.026:
            return False
        return chin_z - 0.055 < p.z < top

    def flow(p, n):
        return Vector((p.x * 1.2, -0.12, -1.0)).normalized()

    def length(p):
        centre = max(0.0, 1 - abs(p.x) / 0.075)
        low = max(0.0, min(1.0, (mouth.z - p.z) / 0.055))
        return 0.022 + L * centre * low ** 1.6 + 0.028 * low

    strands("beard_main", sample_region(region, cfg.get("count", 2600)), flow, length, 0.0034, colours, segments=7, lift=0.55, curl=0.007)
    strands("beard_under", sample_region(region, 700), flow, lambda p: length(p) * 0.45, 0.006, colours[1:], segments=4, lift=0.25)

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
    red = material("velvet_red", cfg.get("red", "#9e1420"), rough=0.86, kind="weave", sheen=0.7, sheen_colour="#ff8a86")
    trousers = material("velvet_deep", cfg.get("trousers", "#7d0f19"), rough=0.88, kind="weave", sheen=0.5, sheen_colour="#ff7a78")
    fur = material("fur", spec.get("fur", "#eeece6"), rough=0.97, sheen=0.6)
    black = material("leather_black", "#17120f", rough=0.42, kind="leather")
    brass = material("brass", "#caa04a", rough=0.28, metal=1.0)
    hips, neck_z = bone_head("Hips").z, bone_head("Neck").z
    knee = bone_head("LeftLeg").z
    wrist = abs(bone_head("LeftHand").x)
    torso = ("Hips", "Spine", "Shoulder", "Arm")
    belly = lambda i: cfg.get("belly", 0.095) * math.exp(-((verts[i].z - hips - 0.11) / 0.14) ** 2) * max(0.0, -normals[i].y) ** 0.7 + 0.014 * math.exp(-((verts[i].z - hips - 0.12) / 0.2) ** 2) + 0.008 * (share(i, "Arm") > 0.5)

    coat, coat_loops, covered = garment("coat", lambda i: share(i, *torso, "Neck") > 0.5 and share(i, "Hand", "UpLeg") < 0.5
                                        and hips - 0.05 < verts[i].z < neck_z + 0.015 and abs(verts[i].x) < wrist + 0.012,
                                        red, 0.026, smooth=26, extra=belly)
    pants, _, c2 = garment("trousers", lambda i: share(i, "Hips", "UpLeg", "Leg", "Spine") > 0.5 and knee * 0.62 < verts[i].z < hips + 0.05,
                           trousers, 0.030, smooth=10)
    boots, boot_loops, c3 = garment("boots", lambda i: share(i, "Leg", "Foot", "Toe") > 0.5 and verts[i].z < knee * 0.78, black, 0.022, smooth=14)
    gloves, glove_loops, c4 = garment("gloves", lambda i: share(i, "Hand") > 0.5 or (share(i, "ForeArm") > 0.5 and abs(verts[i].x) > wrist - 0.025),
                                      black, 0.0045, smooth=1)
    covered |= c2 | c3 | c4

    # coat skirt: its own flared ring, so the legs do not turn it into trousers
    top_z, hem_z = hips + 0.03, knee + (hips - knee) * 0.36
    rows, around = 9, 56
    pos, wt, faces = [], [], []
    c_top, r_top = ring_around(top_z, around, 0.055, lambda i: share(i, "Hips", "Spine", "UpLeg") > 0.5)
    c_low, r_low = ring_around(hem_z + 0.05, around, 0.072, lambda i: share(i, "UpLeg", "Hips") > 0.5)
    for row in range(rows):
        f = row / (rows - 1)
        z = top_z + (hem_z - top_z) * f
        c = c_top.lerp(c_low, f)
        for k in range(around):
            a = 2 * math.pi * k / around
            r = r_top[k] * (1 - f) + max(r_low[k], r_top[k] * 1.04) * f
            r *= 1 + 0.025 * f * math.sin(a * 9)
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
        hit = tree.ray_cast(Vector((0, 0, belt_z)) + d * 2, -d)
        p = hit[0] if hit[0] is not None else Vector((d.x * 0.2, d.y * 0.2, belt_z))
        belt_pts.append(p + d * 0.010)
        belt_w.append({"Spine": 0.8, "Hips": 0.2})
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
        centre = Vector((c.x + 0.17 * f * f, c.y + 0.04 * f, crown_z + 0.19 * math.sin(f * 2.2) + max(0, top - crown_z) * min(1, f * 2.2) * 0.35 - 0.02 * f))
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
    tube("pom", pom, [{"Head": 1.0}] * 12, 0.024, fur, fluff=0.022)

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


# ---------------------------------------------------------------- ep 45 v2 wardrobe: one generic dresser, driven by spec["outfit"]
def paint(obj, base_hex, band_hex, z_hi, z_lo, period=0.05):
    """Nordic yoke / cuff band: vertex colours on a knit garment."""
    me = obj.data
    c = me.color_attributes.new(name="col", type="FLOAT_COLOR", domain="POINT")
    a, b = srgb(base_hex), srgb(band_hex)
    for i, v in enumerate(me.vertices):
        p = obj.matrix_world @ v.co
        zig = abs(((p.x + p.y * 0.7) / period) % 1 - 0.5) * 0.05
        band = z_lo + zig < p.z < z_hi + zig and int((p.z - z_lo - zig) / 0.022) % 2 == 0
        c.data[i].color = b if band else a
    mat = me.materials[0].copy()
    mat.name = obj.name + "_painted"
    me.materials[0] = mat
    made_materials[mat.name] = mat
    tree = mat.node_tree
    bsdf = next(n for n in tree.nodes if n.type == "BSDF_PRINCIPLED")
    node = tree.nodes.new("ShaderNodeVertexColor")
    node.layer_name = "col"
    tree.links.new(node.outputs["Color"], bsdf.inputs["Base Color"])


def blob(name, centre, radius, mat, bone="Head", squash=(1, 1, 1)):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=3, radius=radius)
    for v in bm.verts:
        n = noise.noise(v.co * 55) * radius * 0.07
        v.co = Vector((v.co.x * squash[0], v.co.y * squash[1], v.co.z * squash[2])) * (1 + n / radius) + centre
    bm.verts.index_update()
    pos = [v.co.copy() for v in bm.verts]
    faces = [[v.index for v in f.verts] for f in bm.faces]
    bm.free()
    return make_object(name, pos, faces, mat, [{bone: 1.0}] * len(pos))


def skull_ring(z, grow, count=40):
    return ring_around(z, count, grow, lambda i: share(i, "Head") > 0.5)


def cap_shell(name, z0, grow, mat, height, drift=(0.0, 0.0), point=0.75, tip_r=0.012, rows=12):
    c, radii = skull_ring(z0, grow)
    top = max(verts[i].z for i in head_verts)
    pos, faces, wt = [], [], []
    for row in range(rows):
        f = row / (rows - 1)
        centre = Vector((c.x + drift[0] * f * f, c.y + drift[1] * f * f, z0 + (top - z0 + height) * math.sin(f * math.pi / 2)))
        for k in range(40):
            a = 2 * math.pi * k / 40
            r = radii[k] * math.cos(f * math.pi / 2) ** point + tip_r
            pos.append(centre + Vector((math.cos(a) * r, math.sin(a) * r, 0)))
            wt.append({"Head": 1.0})
    for row in range(rows - 1):
        for k in range(40):
            a, b = row * 40 + k, row * 40 + (k + 1) % 40
            faces.append([a, b, b + 40, a + 40])
    top_row = list(range((rows - 1) * 40, rows * 40))
    faces.append(top_row)
    obj = make_object(name, pos, faces, mat, wt)
    return obj, pos[:40], wt[:40]


def skirt_ring(name, mat, top_z, hem_z, grow_top, flare, follow_max, folds=11, rows=12, around=64):
    pos, wt, faces = [], [], []
    c_top, r_top = ring_around(top_z, around, grow_top, lambda i: share(i, "Hips", "Spine", "UpLeg") > 0.5)
    for row in range(rows):
        f = row / (rows - 1)
        z = top_z + (hem_z - top_z) * f
        for k in range(around):
            a = 2 * math.pi * k / around
            r = r_top[k] * (1 + flare * f ** 0.9) + 0.012 * f * math.sin(a * folds + f * 1.3)
            pos.append(Vector((c_top.x + math.cos(a) * r, c_top.y + math.sin(a) * r, z)))
            leg = "LeftUpLeg" if math.cos(a) > 0 else "RightUpLeg"
            follow = follow_max * f * min(1.0, abs(math.cos(a)) * 1.8 + 0.25)
            wt.append({"Hips": 1 - follow, leg: follow} if follow > 0 else {"Hips": 1.0})
    for row in range(rows - 1):
        for k in range(around):
            a, b = row * around + k, row * around + (k + 1) % around
            faces.append([a, a + around, b + around, b])
    obj = make_object(name, pos, faces, mat, wt)
    obj.data.materials[0].use_backface_culling = False
    return obj, pos[-around:], wt[-around:]


def outfit(cfg):
    hips, neck_z = bone_head("Hips").z, bone_head("Neck").z
    knee, ankle = bone_head("LeftLeg").z, bone_head("LeftFoot").z
    wrist = abs(bone_head("LeftHand").x)
    covered = set()
    fur = material("fur", spec.get("fur", "#e8dfcc"), rough=0.97, sheen=0.6)
    S = height / 1.75  # garment thickness follows the body's size

    def mat(key, colour, rough=0.86, kind="weave", sheen=0.5):
        return material(key, colour, rough=rough, kind=kind, sheen=sheen)

    top = cfg["top"]
    top_mat = mat("top", top["colour"], kind=top.get("kind", "knit"))
    chest = bone_head("Spine2").z + 0.02 * S
    belly = lambda i: top.get("belly", 0.0) * math.exp(-((verts[i].z - hips - 0.11 * S) / (0.14 * S)) ** 2) * max(0.0, -normals[i].y) ** 0.7 + top.get("chest", 0.0) * S * math.exp(-((verts[i].z - chest) / (0.085 * S)) ** 2) * max(0.0, -normals[i].y) ** 0.5 * max(0.0, 1 - abs(verts[i].x) / (0.16 * S))
    upper, loops, c = garment("top", lambda i: share(i, "Hips", "Spine", "Shoulder", "Arm", "Neck") > 0.5 and share(i, "Hand", "UpLeg") < 0.5
                              and hips - 0.05 * S < verts[i].z < neck_z + 0.015 * S and abs(verts[i].x) < wrist + 0.012 * S,
                              top_mat, top.get("thick", 0.016) * S, smooth=top.get("smooth", 18), extra=belly)
    covered |= c
    if top.get("band"):
        paint(upper, top["colour"], top["band"], neck_z - 0.05 * S, neck_z - 0.16 * S, 0.07 * S)
    for loop in loops:
        pts = [p for p, _ in loop]
        centre = sum(pts, Vector()) / len(pts)
        wts = [w for _, w in loop]
        sleeve = abs(centre.x) > wrist * 0.6
        if sleeve:
            tube("cuff", pts, wts, 0.017 * S, fur if top.get("trim") else top_mat, fluff=0.016 if top.get("trim") else 0.0)
        elif centre.z > neck_z - 0.08 * S:
            tube("collar", pts, wts, top.get("collar", 0.016) * S, fur if top.get("trim") else top_mat, fluff=0.016 if top.get("trim") else 0.0)

    if cfg.get("trousers"):
        t = cfg["trousers"]
        _, _, c2 = garment("trousers", lambda i: share(i, "Hips", "UpLeg", "Leg", "Spine") > 0.5 and ankle * 1.4 < verts[i].z < hips + 0.05 * S,
                           mat("trousers", t["colour"], kind=t.get("kind", "weave")), t.get("thick", 0.018) * S, smooth=10)
        covered |= c2

    if cfg.get("skirt"):
        sk = cfg["skirt"]
        sk_mat = mat("skirt", sk["colour"], kind=sk.get("kind", "weave"))
        hem = ankle + (hips - ankle) * sk["hem"]
        _, hem_pts, hem_w = skirt_ring("skirt", sk_mat, hips + 0.05 * S, hem, sk.get("grow", 0.03) * S, sk.get("flare", 0.3), sk.get("follow", 0.35))
        tube("skirt_hem", hem_pts, hem_w, sk.get("trimR", 0.007) * S, fur if sk.get("trim") else sk_mat, fluff=0.016 if sk.get("trim") else 0.0)

    b = cfg["boots"]
    boot_mat = material("boot", b["colour"], rough=b.get("rough", 0.5), kind=b.get("kind", "leather"))
    boot_top = ankle + (knee - ankle) * b.get("height", 0.4)
    _, boot_loops, c3 = garment("boots", lambda i: share(i, "Leg", "Foot", "Toe") > 0.5 and verts[i].z < boot_top, boot_mat, 0.016 * S, smooth=14)
    covered |= c3
    for loop in boot_loops:
        pts = [p for p, _ in loop]
        if sum(pts, Vector()).z / len(pts) > ankle:
            tube("boot_top", pts, [w for _, w in loop], 0.014 * S, fur if b.get("trim") else boot_mat, fluff=0.016 if b.get("trim") else 0.0)
    for s in ("Left", "Right"):
        foot = [i for i in range(len(verts)) if share(i, s + "Foot", s + "Toe") > 0.5 and verts[i].z < bone_head(s + "Foot").z + 0.03 * S]
        bm = bmesh.new()
        for i in foot:
            bm.verts.new(verts[i] + normals[i] * 0.019 * S)
        bmesh.ops.convex_hull(bm, input=list(bm.verts))
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context="VERTS")
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
        bm.verts.index_update()
        pts = [v.co.copy() for v in bm.verts]
        fcs = [[v.index for v in f.verts] for f in bm.faces]
        bm.free()
        make_object("boot_cap_" + s, pts, fcs, boot_mat, [{s + "Foot": 1.0}] * len(pts), smooth=False)
        covered |= set(foot)

    if cfg.get("gloves"):
        g = cfg["gloves"]
        _, _, c4 = garment("gloves", lambda i: share(i, "Hand") > 0.5 or (share(i, "ForeArm") > 0.5 and abs(verts[i].x) > wrist - 0.025 * S),
                           mat("gloves", g["colour"], kind=g.get("kind", "leather"), rough=0.6, sheen=0.2), g.get("thick", 0.0045) * S, smooth=1)
        covered |= c4

    tree = BVHTree.FromObject(upper, bpy.context.evaluated_depsgraph_get())

    def ring_on_top(z, grow, n=48):
        out = []
        for k in range(n):
            a = 2 * math.pi * k / n
            d = Vector((math.cos(a), math.sin(a), 0))
            hit = tree.ray_cast(Vector((0, 0, z)) + d * 2, -d)
            p = hit[0] if hit[0] is not None else Vector((d.x * 0.15 * S, d.y * 0.15 * S, z))
            out.append(p + d * grow)
        return out

    if cfg.get("frontTrim"):
        front, fw = [], []
        for k in range(22):
            z = hips + (neck_z - 0.025 * S - hips) * k / 21
            hit = tree.ray_cast(Vector((0, -2, z)), Vector((0, 1, 0)))
            if hit[0] is None:
                continue
            front.append(hit[0] + Vector((0, -0.006, 0)))
            near = min(range(len(upper.data.vertices)), key=lambda i: (upper.data.vertices[i].co - hit[0]).length)
            fw.append({upper.vertex_groups[g.group].name: g.weight for g in upper.data.vertices[near].groups})
        tube("front_fur", front, fw, 0.022 * S, fur, closed=False, fluff=0.015)

    if cfg.get("lapels"):
        for sign in (1, -1):
            pts, wts = [], []
            for k in range(10):
                f = k / 9
                z = neck_z - 0.02 * S - 0.27 * S * f
                x = sign * (0.105 * S * (1 - f) + 0.018)
                hit = tree.ray_cast(Vector((x, -2, z)), Vector((0, 1, 0)))
                if hit[0] is not None:
                    pts.append(hit[0] + Vector((0, -0.01, 0)))
                    wts.append({"Spine2": 1.0} if f < 0.55 else {"Spine1": 1.0})
            tube(f"lapel{sign}", pts, wts, 0.034 * S, fur, closed=False, fluff=0.016)

    if cfg.get("scarf"):
        sc = cfg["scarf"]
        mats = [material(f"scarf{i}", col, rough=0.95, kind="knit", sheen=0.4) for i, col in enumerate(sc["colours"])]
        ny = bone_head("Neck").y
        ring = [Vector((math.cos(a) * 0.075 * S, ny - 0.012 + math.sin(a) * 0.07 * S, neck_z + 0.012 * S - 0.018 * S * max(0.0, -math.sin(a)))) for a in [2 * math.pi * k / 24 for k in range(24)]]
        tube("scarf_ring", ring, [{"Spine2": 0.6, "Neck": 0.4}] * 24, 0.027 * S, mats[0])
        for sign, length in ((1, 0.36), (-1, 0.27)):
            seg = 7
            for k in range(seg):
                pts = []
                for e in (k, k + 1):
                    z = neck_z - 0.01 * S - length * S * e / seg
                    x = sign * (0.04 + 0.025 * e / seg) * S
                    hit = tree.ray_cast(Vector((x, -2, z)), Vector((0, 1, 0)))
                    y = (hit[0].y if hit[0] is not None else ny - 0.1) - 0.016
                    pts.append(Vector((x, y, z)))
                tube(f"scarf_end{sign}_{k}", pts, [{"Spine1": 1.0}] * 2, 0.022 * S, mats[k % 2], closed=False)

    if cfg.get("belt"):
        bt = cfg["belt"]
        black = material("belt", bt["colour"], rough=0.5, kind="leather")
        z = hips + 0.08 * S
        pts = ring_on_top(z, 0.010 * S)
        wts = [{"Spine": 0.8, "Hips": 0.2}] * len(pts)
        for dz in (-0.022, 0.0, 0.022):
            tube(f"belt{dz}", [p + Vector((0, 0, dz * S)) for p in pts], wts, 0.015 * S, black, sides=6)
        fy = min(p.y for p in pts)
        iron = material("iron", "#8d8a84", rough=0.35, metal=1.0)
        sq = [Vector((x * S, fy - 0.022 * S, z + w * S)) for x, w in ((-.045, -.04), (0, -.04), (.045, -.04), (.045, 0), (.045, .04), (0, .04), (-.045, .04), (-.045, 0))]
        tube("buckle", sq, [{"Spine": 0.8, "Hips": 0.2}] * 8, 0.009 * S, iron)
        brass = material("brass", "#c9a24e", rough=0.3, metal=1.0)
        if bt.get("bell"):
            blob("belt_bell", Vector((0.11 * S, fy - 0.01, z - 0.085 * S)), 0.036 * S, brass, bone="Spine", squash=(1, 1, 1.1))

    if cfg.get("hood"):
        h = cfg["hood"]
        pts = []
        for k in range(25):
            a = -0.12 * math.pi + 1.24 * math.pi * k / 24
            back = max(0.0, math.sin(a))
            pts.append(Vector((math.cos(a) * 0.165 * S, bone_head("Neck").y + 0.025 + math.sin(a) * 0.13 * S, neck_z - 0.075 * S - 0.04 * S * back)))
        tube("hood", pts, [{"Spine2": 1.0}] * 25, 0.052 * S, mat("hood", h["colour"]), closed=False)
        tube("hood_edge", [p + Vector((0, 0, 0.044 * S)) for p in pts], [{"Spine2": 1.0}] * 25, 0.018 * S, fur, closed=False, fluff=0.016)

    if cfg.get("shawl"):
        sh = cfg["shawl"]
        sh_mat = mat("shawl", sh["colour"], kind="knit")
        _, sloops, _ = garment("shawl", lambda i: share(i, "Spine", "Shoulder", "Arm", "Neck") > 0.5 and neck_z - 0.34 * S + (0.55 if verts[i].y < bone_head("Spine2").y else 0.25) * abs(verts[i].x) < verts[i].z < neck_z + 0.004 * S
                               and abs(verts[i].x) < wrist * 0.55 and not (verts[i].y < bone_head("Spine2").y and abs(verts[i].x) < 0.34 * (verts[i].z - (neck_z - 0.26 * S))), sh_mat, 0.034 * S, smooth=34)
        for loop in sloops:
            pts = [p for p, _ in loop]
            if sum(pts, Vector()).z / len(pts) < neck_z - 0.07 * S:
                tube("shawl_edge", pts, [w for _, w in loop], 0.012 * S, sh_mat)

    top_z = max(verts[i].z for i in head_verts)
    hat = cfg.get("hat")
    if hat:
        hm = mat("hat", hat["colour"], kind="knit")
        if hat["type"] == "softcap":
            _, rim, rw = cap_shell("hat", eye_l.z + 0.072 * S, 0.016 * S, hm, 0.075 * S, drift=(-0.02, 0.09 * S), point=0.9, tip_r=0.02)
            tube("hat_band", rim, rw, 0.024 * S, fur, fluff=0.016)
        else:  # earflap
            z0 = eye_l.z + 0.062 * S
            obj, rim, rw = cap_shell("hat", z0, 0.016 * S, hm, 0.016 * S, point=0.6)
            paint(obj, hat["colour"], hat.get("band", "#e9e6dd"), z0 + 0.05 * S, z0 + 0.008, 0.045 * S)
            tube("hat_rim", rim, rw, 0.011 * S, material("hat_band", hat.get("band", "#e9e6dd"), rough=0.95, kind="knit"))
            c0, radii = skull_ring(z0, 0.02 * S)
            for sign in (1, -1):
                ex = (radii[0] if sign > 0 else radii[20])
                blob(f"flap{sign}", Vector((sign * ex, head_centre.y + 0.012, z0 - 0.045 * S)), 0.045 * S, hm, squash=(0.28, 0.85, 1.35))
                tie = [Vector((sign * ex, head_centre.y + 0.012, z0 - 0.1 * S)), Vector((sign * ex * 0.95, head_centre.y - 0.01, z0 - 0.17 * S)), Vector((sign * ex * 0.85, head_centre.y - 0.02, z0 - 0.22 * S))]
                tube(f"tie{sign}", tie, [{"Head": 1.0}] * 3, 0.005 * S, hm, closed=False, sides=5)
                blob(f"tassel{sign}", tie[-1], 0.013 * S, hm)

    h = cfg.get("hair")
    if h:
        colours = h["colours"]
        hair_mat = material("hair_solid", colours[0], rough=0.92)
        brow_z = eye_l.z + 0.045 * S

        def scalp(p, n, coarse):
            if p.z < eye_l.z - 0.055 * S:
                return False
            front = p.y < head_centre.y - 0.03 * S
            if front and p.z < brow_z + h.get("hairline", 0.028):
                return False
            if p.y < head_centre.y + 0.012 and p.z < brow_z + 0.012:
                return False
            return p.z > eye_l.z - 0.055 * S and (p.y > head_centre.y - 0.02 or p.z > brow_z)

        shell_top = {i for i in range(len(verts)) if share(i, "Head") > 0.5 and (verts[i].y > head_centre.y + 0.012 or verts[i].z > brow_z + h.get("hairline", 0.028) + 0.004) and verts[i].z > eye_l.z - 0.045 * S
                     and not (abs(verts[i].x) > 0.055 * S and verts[i].y < head_centre.y + 0.012 and verts[i].z < brow_z + 0.03)}
        if h["type"] != "knot":
            garment("hair_shell", lambda i: i in shell_top, hair_mat, h.get("shell", 0.01) * S, smooth=h.get("shellSmooth", 1))
        if h["type"] in ("curls", "puffs"):
            strands("curly_hair", sample_region(scalp, h.get("count", 2200)), lambda p, n: Vector((n.x, n.y, -0.2)).normalized(),
                    lambda p: h.get("length", 0.035), 0.007 * S, colours, segments=7, lift=0.9, curl=0.011, follow=False)
        elif h["type"] == "bun":
            strands("bun_hair", sample_region(scalp, h.get("count", 1500)), lambda p, n: (Vector((0, 1.0, -0.5)) - n * n.dot(Vector((0, 1.0, -0.5)))).normalized(),
                    lambda p: 0.028 * S, 0.004, colours, segments=5, lift=0.03, curl=0.001, follow=False)
            back_y = max(verts[i].y for i in head_verts if abs(verts[i].z - eye_l.z + 0.03) < 0.02)
            blob("bun", Vector((0, back_y + 0.025, eye_l.z - 0.025 * S)), 0.052 * S, hair_mat, squash=(1.15, 0.85, 0.95))
        if h["type"] == "knot":
            back_y = max(verts[i].y for i in head_verts if abs(verts[i].z - eye_l.z + 0.03) < 0.02)
            blob("bun", Vector((0, back_y + 0.028, eye_l.z - 0.02 * S)), 0.055 * S, hair_mat, squash=(1.15, 0.85, 0.95))
        if h["type"] == "puffs":
            c0, radii = skull_ring(top_z - 0.055 * S, 0.0)
            for sign in (1, -1):
                centre = Vector((sign * radii[0] * 0.92, head_centre.y + 0.01, top_z + 0.004))
                blob(f"puff{sign}", centre, 0.062 * S, hair_mat)
                roots = []
                for _ in range(520):
                    d = Vector((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(0, 1))).normalized()
                    roots.append((centre + d * 0.056 * S, d, head_verts[0]))
                strands(f"puff_curls{sign}", roots, lambda p, n: Vector((0, 0, -0.1)), lambda p: 0.022 * S, 0.006 * S, colours, segments=5, lift=1.0, curl=0.009, follow=False)
                tube(f"tie_ribbon{sign}", [centre + Vector((-sign * 0.045 * S, math.cos(a) * 0.03 * S, math.sin(a) * 0.03 * S - 0.03 * S)) for a in [2 * math.pi * k / 12 for k in range(12)]],
                     [{"Head": 1.0}] * 12, 0.006 * S, material("ribbon", h.get("ribbon", "#c23b46"), rough=0.6))
    return covered


covered = set()
if spec.get("santa") is not None:
    covered |= santa(spec["santa"])
if spec.get("outfit"):
    covered |= outfit(spec["outfit"])
if spec.get("beard"):
    beard(spec["beard"])
if spec.get("headHair"):
    head_hair(spec["headHair"])
if spec.get("whiteBrows"):
    brows(spec["whiteBrows"])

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

    for o in meshes():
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
