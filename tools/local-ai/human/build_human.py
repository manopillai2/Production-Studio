"""Parametric human character from a JSON spec, using MPFB (CC0 assets) in headless Blender.

usage: blender --background --python tools/local-ai/human/build_human.py -- <spec.json> <out_dir>
Writes <name>.glb (Mixamo-named skeleton with fingers, ARKit face shapes + visemes), <name>.blend and <name>.json.
MPFB does the modelling, fitting, rigging, weights and face shapes. Custom here: reading the spec, the cartoon
head enlargement, flat colours and export.
"""
import importlib
import json
import os
import struct
import sys

import bpy
from mathutils import Vector

spec_path, out_dir = sys.argv[sys.argv.index("--") + 1:][:2]
with open(spec_path, encoding="utf-8") as fh:
    spec = json.load(fh)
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
macro.update(spec.get("macro", {}))
base = HumanService.create_human(macro_detail_dict=macro, scale=0.1)

# Detail targets (eye size, cheeks, nose ...) shipped with MPFB, e.g. "eyes/l-eye-scale-incr": 0.8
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
        raise SystemExit(f"asset not found: {subdir}/{fragment} (run tools/local-ai/install-mpfb.sh)")
    return path


HumanService.set_character_skin(asset(spec["skin"], "skins"), base, skin_type="GAMEENGINE", material_instances=False)
rig = HumanService.add_builtin_rig(base, "mixamo")

PARTS = [("eyes", "Eyes"), ("eyebrows", "Eyebrows"), ("eyelashes", "Eyelashes"), ("teeth", "Teeth"),
         ("tongue", "Tongue"), ("hair", "Hair"), ("clothes", "Clothes")]
for subdir, kind in PARTS:
    wanted = spec.get(subdir, [])
    for fragment in [wanted] if isinstance(wanted, str) else wanted:
        HumanService.add_mhclo_asset(asset(fragment, subdir), base, asset_type=kind, subdiv_levels=0,
                                     material_type="GAMEENGINE")

FaceService.load_targets(base, load_microsoft_visemes=False, load_meta_visemes=True, load_arkit_faceunits=True)
FaceService.interpolate_targets(base)


def meshes():
    return [o for o in bpy.data.objects if o.type == "MESH"]


# Bake the body shape (macro and detail targets) into the basis so only the face shapes remain as morphs.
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


def enlarge_head(factor):
    """Cartoon proportions: scale everything weighted to the head bones around the base of the head."""
    if abs(factor - 1) < 1e-3:
        return
    head = next(b for b in rig.data.bones if b.name.endswith("Head"))
    names = {head.name} | {b.name for b in head.children_recursive}
    pivot = rig.matrix_world @ head.head_local
    rig_names = {b.name.replace("mixamorig:", "") for b in rig.data.bones}
    for obj in meshes():
        groups = {g.index for g in obj.vertex_groups if g.name in names}
        # Share of the BONE weights, as the armature normalises them: eyes and teeth are stored with head = 0.2 of 0.2.
        bones = {g.index for g in obj.vertex_groups if g.name.replace("mixamorig:", "") in rig_names}
        total = [sum(g.weight for g in v.groups if g.group in bones) for v in obj.data.vertices]
        weights = [sum(g.weight for g in v.groups if g.group in groups) / t if t > 1e-6 else 0.0
                   for v, t in zip(obj.data.vertices, total)]
        local = obj.matrix_world.inverted() @ pivot
        blocks = [k.data for k in obj.data.shape_keys.key_blocks] if obj.data.shape_keys else [obj.data.vertices]
        for data in blocks:
            for i, point in enumerate(data):
                point.co = point.co + (point.co - local) * ((factor - 1) * weights[i])
        if obj.data.shape_keys:
            for i, vertex in enumerate(obj.data.vertices):
                vertex.co = obj.data.shape_keys.key_blocks[0].data[i].co
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode="EDIT")
    p = rig.matrix_world.inverted() @ pivot
    for bone in rig.data.edit_bones:
        if bone.name in names:
            bone.head = p + (bone.head - p) * factor
            bone.tail = p + (bone.tail - p) * factor
    bpy.ops.object.mode_set(mode="OBJECT")


enlarge_head(spec.get("headScale", 1.0))

# three.js drops the ":" of "mixamorig:LeftArm", so the engine's bone matching misses it. Plain names match.
# Blender renames the vertex groups of the skinned meshes together with the bones.
for bone in rig.data.bones:
    bone.name = bone.name.replace("mixamorig:", "")

# Optional flat tint per part (hair colour, clothes colour): {"hair": "#5a3418"}
def srgb(hex_colour):
    values = [int(hex_colour[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in values] + [1.0]


for part, colour in spec.get("colours", {}).items():
    for obj in meshes():
        if part.lower() not in obj.name.lower():
            continue
        for material in obj.data.materials:
            tree = material.node_tree
            for node in [n for n in tree.nodes if n.type == "BSDF_PRINCIPLED"]:
                socket = node.inputs["Base Color"]
                if socket.is_linked:  # multiply the texture by the tint (exported as baseColorFactor)
                    source = socket.links[0].from_socket
                    mix = tree.nodes.new("ShaderNodeMix")
                    mix.data_type = "RGBA"
                    mix.blend_type = "MULTIPLY"
                    mix.inputs["Factor"].default_value = 1.0
                    tree.links.new(source, mix.inputs[6])
                    mix.inputs[7].default_value = srgb(colour)
                    tree.links.new(mix.outputs[2], socket)
                else:
                    socket.default_value = srgb(colour)

# Matte, non-metal materials (an unset metallic value renders as chrome in three.js)
for material in bpy.data.materials:
    if material.node_tree:
        for node in material.node_tree.nodes:
            if node.type == "BSDF_PRINCIPLED":
                node.inputs["Metallic"].default_value = 0.0
                if not node.inputs["Roughness"].is_linked:
                    node.inputs["Roughness"].default_value = max(0.6, node.inputs["Roughness"].default_value)

name = spec["name"]
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(os.path.abspath(out_dir), name + ".blend"))
glb = os.path.join(os.path.abspath(out_dir), name + ".glb")
bpy.ops.export_scene.gltf(filepath=glb, export_format="GLB", export_apply=False, export_skins=True,
                          export_morph=True, export_morph_normal=False, export_animations=False, export_yup=True)



def fix_alpha(path):
    """MPFB materials export as alpha BLEND, which makes teeth and eye sockets draw over the face in three.js.
    Skin, clothes, teeth and tongue become opaque; hair, brows and lashes become hard cut-outs; eyes stay blended."""
    with open(path, "rb") as fh:
        data = fh.read()
    json_len = struct.unpack_from("<I", data, 12)[0]
    gltf = json.loads(data[20:20 + json_len])
    cut = [w.lower() for w in (spec.get("hair", ""), spec.get("eyebrows", ""), spec.get("eyelashes", "")) if w]
    cut = [w.split("/")[-1].replace(".mhclo", "") for w in cut]
    for material in gltf.get("materials", []):
        part = material["name"].split(".", 1)[-1].lower()
        if part == spec.get("eyes", "").split("/")[-1].replace(".mhclo", ""):
            continue  # the iris sits under a transparent cornea: eyes must stay blended
        if part in cut:
            material["alphaMode"], material["alphaCutoff"] = "MASK", 0.35
        else:
            material.pop("alphaMode", None)
            material.pop("alphaCutoff", None)
            material["doubleSided"] = False
    text = json.dumps(gltf, separators=(",", ":")).encode()
    text += b" " * (-len(text) % 4)
    rest = data[20 + json_len:]
    with open(path, "wb") as fh:
        fh.write(struct.pack("<4sII", b"glTF", 2, 20 + len(text) + len(rest)) + struct.pack("<I4s", len(text), b"JSON") + text + rest)


fix_alpha(glb)

face = base.data.shape_keys.key_blocks if base.data.shape_keys else []
info = {
    "name": name, "spec": spec, "missingTargets": missing,
    "faceShapes": [k.name for k in face][1:],
    "bones": len(rig.data.bones),
    "meshes": {o.name: len(o.data.polygons) for o in meshes()},
    "heightM": round(max((o.matrix_world @ Vector(c)).z for o in meshes() for c in o.bound_box), 3),
    "source": "MPFB 2.0.18 + MakeHuman CC0 system assets, faceunits01, visemes02 (CC0)",
    "blender": bpy.app.version_string,
}
with open(os.path.join(out_dir, name + ".json"), "w", encoding="utf-8") as fh:
    json.dump(info, fh, indent=1)
print("BUILT", json.dumps({k: info[k] for k in ("name", "bones", "heightM", "meshes", "missingTargets")}), "faceShapes", len(info["faceShapes"]))
