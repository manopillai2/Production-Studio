# Check render of the built cast: blender -b --python lineup.py -- <dir> <out.png> [faces]
import bpy, sys, math
from mathutils import Vector
d, out = sys.argv[sys.argv.index("--") + 1:][:2]
faces = "faces" in sys.argv
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o, do_unlink=True)
H = {"santa": 1.9, "mormor": 1.56, "aksel": 1.42, "mia": 1.04}
heads = {}
for k, (n, h) in enumerate(H.items()):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=f"{d}/{n}.glb")
    new = [o for o in set(bpy.data.objects) - before]
    roots = [o for o in new if o.parent is None]
    bpy.context.view_layer.update()
    top = max((o.matrix_world @ Vector(c)).z for o in new if o.type == "MESH" for c in o.bound_box)
    s = h / top
    x = (k - 1.5) * 1.05
    for r in roots:
        r.scale = (s, s, s); r.location.x += x
    heads[n] = (x, h)
sc = bpy.context.scene
sc.render.engine = "BLENDER_EEVEE" if "BLENDER_EEVEE" in {e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items} else "BLENDER_EEVEE_NEXT"
sc.world = bpy.data.worlds.new("w"); sc.world.use_nodes = True
bg = sc.world.node_tree.nodes["Background"]; bg.inputs[0].default_value = (0.35, 0.4, 0.5, 1); bg.inputs[1].default_value = 0.7
for rot, e in (((55, 0, 30), 2.8), ((65, 0, -50), 1.0)):
    l = bpy.data.lights.new("s", "SUN"); l.energy = e; o = bpy.data.objects.new("s", l); o.rotation_euler = [math.radians(a) for a in rot]; sc.collection.objects.link(o)
cam = bpy.data.cameras.new("c"); co = bpy.data.objects.new("c", cam); sc.collection.objects.link(co); sc.camera = co
co.rotation_euler = (math.radians(90), 0, 0); cam.type = "ORTHO"
def shoot(path, x, z, scale, w, h):
    co.location = (x, -6, z); cam.ortho_scale = scale; sc.render.resolution_x = w; sc.render.resolution_y = h; sc.render.filepath = path; bpy.ops.render.render(write_still=True)
shoot(out, 0, 1.0, 4.5, 1600, 900)
for n, (x, h) in heads.items():
    shoot(out.replace(".png", f"-{n}.png"), x, h - 0.17 if n != "mia" else h - 0.2, 0.55 if n != "mia" else 0.46, 500, 500)
