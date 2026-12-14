# Check stills of the v2 cast (Standard view transform, EEVEE). usage:
#   blender -b --python render_check.py -- <glb_dir> <out_dir> <what> [names...]     what: lineup, faces, hands, walk, kneel
import json
import math
import os
import sys

import bpy
from mathutils import Matrix, Quaternion, Vector

args = sys.argv[sys.argv.index("--") + 1:]
glb_dir, out_dir, what = args[0], args[1], args[2]
ALL = ["melchior", "caspar", "balthazar", "mary", "joseph", "tobi", "lila"]
names = args[3:] or ALL
os.makedirs(out_dir, exist_ok=True)
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o, do_unlink=True)

scene = bpy.context.scene
scene.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in [i.identifier for i in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items] else "BLENDER_EEVEE"
scene.view_settings.view_transform = "Standard"
world = bpy.data.worlds.new("w")
scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes["Background"]
bg.inputs["Color"].default_value = (0.55, 0.62, 0.72, 1)
bg.inputs["Strength"].default_value = 0.65


def sun(rx, rz, e, angle=0.2):
    light = bpy.data.lights.new("sun", "SUN")
    light.energy = e
    light.angle = angle
    o = bpy.data.objects.new("sun", light)
    scene.collection.objects.link(o)
    o.rotation_euler = (math.radians(rx), 0, math.radians(rz))


sun(52, 28, 2.4)
sun(68, -55, 0.9)
sun(-55, 180, 1.2)

cam_d = bpy.data.cameras.new("c")
cam = bpy.data.objects.new("c", cam_d)
scene.collection.objects.link(cam)
scene.camera = cam


def load(name, x=0.0):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(glb_dir, name + ".glb"))
    new = [o for o in bpy.data.objects if o not in before]
    rig = next(o for o in new if o.type == "ARMATURE")
    root = rig
    while root.parent:
        root = root.parent
    root.location.x += x
    return rig, new


def shoot(path, target, dist, az, el, w, h, lens=85):
    cam_d.lens = lens
    a, e = math.radians(az), math.radians(el)
    pos = Vector(target) + Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))) * dist
    cam.location = pos
    cam.rotation_euler = (Vector(target) - pos).to_track_quat("-Z", "Y").to_euler()
    scene.render.resolution_x, scene.render.resolution_y = w, h
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)


def fit(height_m, lens, w, h):
    """distance at which height_m fills the frame height"""
    sensor = 36.0
    vert = sensor * min(1.0, h / w)
    return height_m * lens / vert


def turn(rig, bone, axis, deg):
    pb = rig.pose.bones[bone]
    bpy.context.view_layer.update()
    head = rig.matrix_world @ pb.head
    T = Matrix.Translation(head) @ Quaternion(Vector(axis), math.radians(deg)).to_matrix().to_4x4() @ Matrix.Translation(-head)
    pb.matrix = rig.matrix_world.inverted() @ T @ rig.matrix_world @ pb.matrix
    bpy.context.view_layer.update()


def smile(objs, k=0.45):
    for o in objs:
        if o.type == "MESH" and o.data.shape_keys:
            for kb in o.data.shape_keys.key_blocks:
                if kb.name.startswith("mouthSmile"):
                    kb.value = k
                if kb.name.startswith("eyeWide"):
                    kb.value = 0.1
                if kb.name.startswith("cheekSquint"):
                    kb.value = 0.2


def head_info(name):
    j = json.load(open(os.path.join(glb_dir, name + ".head.json")))
    z = j["headBoneY"] + j["headCentreY"]
    return z, j["headTopY"] - j["chinY"], j


if what == "lineup":
    x = -2.25
    for n in names:
        rig, objs = load(n, x)
        smile(objs)
        x += 0.75
    shoot(os.path.join(out_dir, "lineup.png"), (0, 0, 0.9), fit(2.45, 85, 1920, 800), 0, 3, 1920, 800)
    shoot(os.path.join(out_dir, "lineup34.png"), (0, 0, 0.9), fit(2.3, 85, 1920, 800), 28, 6, 1920, 800)
else:
    for n in names:
        rig, objs = load(n)
        smile(objs)
        zc, hh, j = head_info(n)
        H = j["modelHeight"]
        if what == "faces":
            for tag, az in (("front", 0), ("34", 35)):
                shoot(os.path.join(out_dir, f"face_{n}_{tag}.png"), (0, 0, zc + hh * 0.10), fit(hh * 2.0, 85, 600, 700), az, 2, 600, 700)
        if what == "hands":
            p = rig.matrix_world @ rig.pose.bones["LeftHand"].head
            t = (p.x + H * 0.022, p.y - H * 0.012, p.z - H * 0.028)
            shoot(os.path.join(out_dir, f"hand_{n}_front.png"), t, fit(H * 0.16, 85, 500, 500), 10, 8, 500, 500)
            shoot(os.path.join(out_dir, f"hand_{n}_side.png"), t, fit(H * 0.16, 85, 500, 500), 75, 8, 500, 500)
        if what == "walk":
            turn(rig, "LeftUpLeg", (1, 0, 0), -26)
            turn(rig, "LeftLeg", (1, 0, 0), 10)
            turn(rig, "RightUpLeg", (1, 0, 0), 22)
            turn(rig, "RightLeg", (1, 0, 0), 20)
            turn(rig, "LeftArm", (1, 0, 0), 16)
            turn(rig, "RightArm", (1, 0, 0), -16)
            shoot(os.path.join(out_dir, f"walk_{n}.png"), (0, 0, H * 0.55), fit(H * 1.35, 85, 600, 800), 90, 4, 600, 800)
            shoot(os.path.join(out_dir, f"walk_{n}_34.png"), (0, 0, H * 0.55), fit(H * 1.35, 85, 600, 800), 35, 8, 600, 800)
        if what == "kneel":
            turn(rig, "LeftUpLeg", (1, 0, 0), -88)
            turn(rig, "LeftLeg", (1, 0, 0), 86)
            turn(rig, "RightUpLeg", (1, 0, 0), -4)
            turn(rig, "RightLeg", (1, 0, 0), 92)
            turn(rig, "Spine", (1, 0, 0), 8)
            bpy.context.view_layer.update()
            knee = rig.matrix_world @ rig.pose.bones["RightLeg"].head
            root = rig
            while root.parent:
                root = root.parent
            root.location.z -= knee.z - H * 0.045
            shoot(os.path.join(out_dir, f"kneel_{n}.png"), (0, -0.05, H * 0.42), fit(H * 1.05, 85, 700, 700), 90, 5, 700, 700)
            shoot(os.path.join(out_dir, f"kneel_{n}_34.png"), (0, -0.05, H * 0.42), fit(H * 1.05, 85, 700, 700), 35, 10, 700, 700)
        for o in list(objs):
            bpy.data.objects.remove(o, do_unlink=True)
