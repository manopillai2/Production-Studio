# Ep 55 v2: the baby's head, a static GLB from an MPFB infant (age 0), asleep. The swaddle stays code in Kings1Set.js.
# usage: blender --background --python build_baby.py -- <out_dir>
# Output frame after glTF: origin = centre of the head, +y top of the skull, +z the face; height (chin to top) 0.128 m.
import importlib
import json
import math
import os
import struct
import sys

import bmesh
import bpy
import numpy as np
from mathutils import Vector

out_dir = sys.argv[sys.argv.index("--") + 1]
os.makedirs(out_dir, exist_ok=True)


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
macro.update(dict(gender=0.5, age=0.0, weight=0.55, muscle=0.5, race=dict(caucasian=0.6, asian=0.2, african=0.2)))
base = HumanService.create_human(macro_detail_dict=macro, scale=0.1)
root_ = LocationService.get_mpfb_data("targets")
for frag, w in {"head/head-round": 0.7, "cheek/l-cheek-volume-incr": 0.6, "cheek/r-cheek-volume-incr": 0.6, "mouth/mouth-angles-up": 0.3, "nose/nose-point-up": 0.4}.items():
    TargetService.load_target(base, os.path.join(root_, frag + ".target.gz"), weight=w, name=os.path.basename(frag))


def asset(fragment, subdir):
    return AssetService.find_asset_absolute_path(fragment, asset_subdir=subdir)


HumanService.set_character_skin(asset("young_caucasian_female/young_caucasian_female.mhmat", "skins"), base, skin_type="GAMEENGINE", material_instances=False)
rig = HumanService.add_builtin_rig(base, "mixamo")
added = []
for frag, sub, kind in (("eyelashes01/eyelashes01.mhclo", "eyelashes", "Eyelashes"), ("eyebrow012/eyebrow012.mhclo", "eyebrows", "Eyebrows"), ("high-poly/high-poly.mhclo", "eyes", "Eyes")):
    before = set(bpy.data.objects)
    HumanService.add_mhclo_asset(asset(frag, sub), base, asset_type=kind, subdiv_levels=0, material_type="GAMEENGINE")
    added += [(kind, o) for o in set(bpy.data.objects) - before]
FaceService.load_targets(base, load_microsoft_visemes=False, load_meta_visemes=False, load_arkit_faceunits=True)
FaceService.interpolate_targets(base)

# bake: body shape, then the closed eyes and a small smile, into the rest mesh
for o in [x for x in bpy.data.objects if x.type == "MESH"]:
    keys = o.data.shape_keys
    if not keys:
        continue
    blocks = keys.key_blocks
    want = {"eyeBlinkLeft": 1.0, "eyeBlinkRight": 1.0, "mouthSmileLeft": 0.25, "mouthSmileRight": 0.25}
    co = [blocks[0].data[i].co.copy() for i in range(len(o.data.vertices))]
    for kb in blocks[1:]:
        value = want.get(kb.name, kb.value if (kb.name.startswith("$") or not kb.name[0].islower()) else (kb.value if "-" in kb.name else 0.0))
        if not value:
            continue
        for i in range(len(co)):
            co[i] += (kb.data[i].co - kb.relative_key.data[i].co) * value
    for kb in reversed(list(blocks)):
        o.shape_key_remove(kb)
    for i, v in enumerate(o.data.vertices):
        v.co = co[i]
ExportService.bake_modifiers_remove_helpers(base, bake_masks=True, bake_subdiv=False, remove_helpers=True)

for bone in rig.data.bones:
    bone.name = bone.name.replace("mixamorig:", "")
for g in base.vertex_groups:
    g.name = g.name.replace("mixamorig:", "")
neck_z = (rig.matrix_world @ rig.data.bones["Neck"].head_local).z
names = {g.index: g.name for g in base.vertex_groups}
head_w = []
for v in base.data.vertices:
    tot = sum(g.weight for g in v.groups if names[g.group] in rig.data.bones) or 1.0
    head_w.append(sum(g.weight for g in v.groups if names[g.group] in rig.data.bones and (names[g.group].startswith("Head") or names[g.group] == "Neck")) / tot)
eye_objs = [o for k, o in added if k == "Eyes"]
eye_z = sum((o.matrix_world @ v.co).z for o in eye_objs for v in o.data.vertices) / sum(len(o.data.vertices) for o in eye_objs)
M = base.matrix_world
head_pts = [M @ v.co for i, v in enumerate(base.data.vertices) if head_w[i] > 0.6 and (M @ v.co).z > neck_z - 0.02]
top = max(p.z for p in head_pts)
front = min(p.y for p in head_pts if abs(p.x) < 0.01)
chin = min(p.z for p in head_pts if abs(p.x) < 0.01 and p.y < front + 0.03)
back = max(p.y for p in head_pts)
centre = Vector((0, (front + back) / 2, (top + chin) / 2))
cut = chin - 0.012

# rosy cheeks
attr = base.data.color_attributes.new(name="blush", type="FLOAT_COLOR", domain="POINT")
eye_x = (top - chin) * 0.2
spots = [Vector((s * eye_x * 1.55, front + 0.02, eye_z - (eye_z - chin) * 0.38)) for s in (1, -1)]
rose = [0.80, 0.30, 0.28]
for i, v in enumerate(base.data.vertices):
    p = M @ v.co
    w = max(math.exp(-(math.hypot(p.x - c.x, p.z - c.z) / 0.021) ** 2) if p.y < c.y + 0.035 else 0.0 for c in spots) * 0.5
    attr.data[i].color = [1 + (rose[j] - 1) * w for j in range(3)] + [1.0]
base.data.color_attributes.active_color = attr
for mat_ in base.data.materials:
    tree = mat_.node_tree
    for node in [n for n in tree.nodes if n.type == "BSDF_PRINCIPLED"]:
        sock = node.inputs["Base Color"]
        node.inputs["Metallic"].default_value = 0.0
        if sock.is_linked:
            src = sock.links[0].from_socket
            col = tree.nodes.new("ShaderNodeVertexColor")
            col.layer_name = "blush"
            mix = tree.nodes.new("ShaderNodeMix")
            mix.data_type, mix.blend_type = "RGBA", "MULTIPLY"
            mix.inputs["Factor"].default_value = 1.0
            tree.links.new(src, mix.inputs[6])
            tree.links.new(col.outputs["Color"], mix.inputs[7])
            tree.links.new(mix.outputs[2], sock)

# cut away everything below the chin
bm = bmesh.new()
bm.from_mesh(base.data)
bm.verts.ensure_lookup_table()
bmesh.ops.delete(bm, geom=[bm.verts[i] for i in range(len(bm.verts)) if (M @ bm.verts[i].co).z < cut or abs((M @ bm.verts[i].co).x) > (top - chin)], context="VERTS")
bm.to_mesh(base.data)
bm.free()

# brows soft and brown, lashes brown
for kind, o in added:
    if kind == "Eyes":
        continue
    tint = np.array([0x6e, 0x4a, 0x36] if kind == "Eyebrows" else [0x5a, 0x40, 0x38], dtype=np.float32) / 255
    for mat_ in o.data.materials:
        for node in [n for n in mat_.node_tree.nodes if n.type == "TEX_IMAGE" and n.image]:
            w_, h_ = node.image.size
            arr = np.empty(w_ * h_ * 4, dtype=np.float32)
            node.image.pixels.foreach_get(arr)
            arr = arr.reshape(h_, w_, 4)
            arr[..., :3] = tint
            new = bpy.data.images.new(kind + "_dyed", w_, h_, alpha=True)
            new.pixels.foreach_set(arr.ravel())
            new.pack()
            node.image = new

# the eyes are shut: drop the eyeballs, they can only poke through the lids
for kind, o in added:
    if kind == "Eyes":
        bpy.data.objects.remove(o, do_unlink=True)

SCALE = 0.128 / (top - chin)
for o in [x for x in bpy.data.objects if x.type == "MESH"]:
    mw = o.matrix_world.copy()
    pts = [(mw @ v.co - centre) * SCALE for v in o.data.vertices]
    o.parent = None
    o.matrix_world.identity()
    o.modifiers.clear()
    o.vertex_groups.clear()
    for v, p in zip(o.data.vertices, pts):
        v.co = p
    for p_ in o.data.polygons:
        p_.use_smooth = True
bpy.data.objects.remove(rig, do_unlink=True)
for img in bpy.data.images:
    if img.size[0] > 1024:
        img.scale(1024, 1024)
        img.pack()
bpy.ops.file.pack_all()
glb = os.path.join(os.path.abspath(out_dir), "baby.glb")
bpy.ops.export_scene.gltf(filepath=glb, export_format="GLB", export_apply=False, export_skins=False, export_morph=False, export_animations=False, export_yup=True)

with open(glb, "rb") as fh:
    data = fh.read()
n = struct.unpack_from("<I", data, 12)[0]
gltf = json.loads(data[20:20 + n])
for m in gltf.get("materials", []):
    low = m["name"].lower()
    if "brow" in low:
        m["alphaMode"] = "BLEND"
    elif "lash" in low:
        m["alphaMode"], m["alphaCutoff"] = "MASK", 0.3
    else:
        m.pop("alphaMode", None)
        m.pop("alphaCutoff", None)
text = json.dumps(gltf, separators=(",", ":")).encode()
text += b" " * (-len(text) % 4)
rest = data[20 + n:]
with open(glb, "wb") as fh:
    fh.write(struct.pack("<4sII", b"glTF", 2, 20 + len(text) + len(rest)) + struct.pack("<I4s", len(text), b"JSON") + text + rest)
print("BUILT baby", round(SCALE, 3), "height m", round(0.128, 3), os.path.getsize(glb))
