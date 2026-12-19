# v2b-beasts: stills of the new glbs (import the glb, white light, 3/4 and side views). blender -b --python beasts61_stills.py -- <glb> <out prefix> [pose]
import bpy, sys, math
from mathutils import Vector
a = sys.argv[sys.argv.index('--') + 1:]; GLB, OUT = a[0], a[1]; POSE = a[2] if len(a) > 2 else ''
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=GLB)
objs = [o for o in bpy.context.scene.objects if o.type == 'MESH' and not o.name.startswith('Icosphere')]; arm = [o for o in bpy.context.scene.objects if o.type == 'ARMATURE'][0]
if POSE:  # a test pose: blink, breathe in, a walking leg, head turn
    for o in objs:
        if o.data.shape_keys:
            for kb in o.data.shape_keys.key_blocks:
                if kb.name in ('breathe',): kb.value = 1.0
                if kb.name == 'blinkL': kb.value = 1.0
    pb = arm.pose.bones
    pb['Neck'].rotation_mode = 'XYZ'; pb['Neck'].rotation_euler = (0, 0, 0.0)
    pb['Head'].rotation_mode = 'XYZ'; pb['Head'].rotation_euler = (0, 0.0, 0.5)
    for n, ang in (('FrontUpL', -0.4), ('FrontLoL', 0.9), ('FrontCanL', -0.6), ('RearShinR', -0.5), ('Tail2', 0.4)):
        pb[n].rotation_mode = 'XYZ'; pb[n].rotation_euler = (ang, 0, 0)
    bpy.context.view_layer.update()
bb = [o.matrix_world @ Vector(c) for o in objs for c in o.bound_box]
mn = Vector((min(v.x for v in bb), min(v.y for v in bb), min(v.z for v in bb))); mx = Vector((max(v.x for v in bb), max(v.y for v in bb), max(v.z for v in bb)))
c = (mn + mx) / 2; R = max(mx.x - mn.x, mx.y - mn.y, mx.z - mn.z) * 1.15
sc = bpy.context.scene; sc.render.engine = 'BLENDER_EEVEE'; sc.render.resolution_x = 900; sc.render.resolution_y = 700
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.8, 0.82, 0.85, 1); w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.9
L = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); L.data.energy = 3.2; L.data.color = (1, 1, 1); L.rotation_euler = (0.7, 0.2, 0.6); sc.collection.objects.link(L)
bpy.ops.mesh.primitive_plane_add(size=R * 6, location=(c.x, c.y, 0))
for o in bpy.context.scene.objects:
    if o.name.startswith('Icosphere'): o.hide_render = True
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.lens = 50
for name, (ax, el) in {'34': (-0.65, 0.22), 'side': (-1.5708, 0.08), 'face': (0.15, 0.12)}.items():
    # glTF +Z (front) = Blender -Y: azimuth measured from the front
    d = Vector((math.sin(ax) * math.cos(el), -math.cos(ax) * math.cos(el), math.sin(el)))
    dist = R * (1.6 if name != 'face' else 0.9); tgt = c if name != 'face' else Vector((c.x, mn.y + (mx.y - mn.y) * 0.08, mn.z + (mx.z - mn.z) * 0.8))
    cam.location = tgt + d * dist; cam.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
    sc.render.filepath = f'{OUT}_{name}.png'; bpy.ops.render.render(write_still=True)
print('STILLS', OUT)
