# blender -b --python render_pets.py -- <glbDir> <outDir> <tag> [names...]   (stills of the pets in a white-lit scene)
import bpy, sys, math, os
from mathutils import Vector
argv = sys.argv[sys.argv.index('--') + 1:]
gdir, out, tag0 = os.path.abspath(argv[0]), os.path.abspath(argv[1]), argv[2]
names = argv[3:] or ['biscuit', 'mitten']
os.makedirs(out, exist_ok=True)
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
sc = bpy.context.scene
ids = {e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items}
sc.render.engine = 'BLENDER_EEVEE' if 'BLENDER_EEVEE' in ids else 'BLENDER_EEVEE_NEXT'
sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True
bg = sc.world.node_tree.nodes['Background']; bg.inputs[0].default_value = (0.9, 0.91, 0.93, 1); bg.inputs[1].default_value = 1.0
def sun(rot, e):
    l = bpy.data.lights.new('s', 'SUN'); l.energy = e; o = bpy.data.objects.new('s', l); o.rotation_euler = [math.radians(a) for a in rot]; sc.collection.objects.link(o)
sun((50, 0, 25), 3.0); sun((70, 0, -60), 1.2); sun((60, 0, 160), 0.8)
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
def shoot(path, loc, tgt, lens=60, w=700, h=700):
    co.location = loc; d = Vector(tgt) - Vector(loc); co.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    cam.lens = lens; sc.render.resolution_x, sc.render.resolution_y = w, h; sc.render.filepath = path; bpy.ops.render.render(write_still=True)
POSE = os.environ.get('POSE', '')
for n in names:
    bpy.ops.import_scene.gltf(filepath=os.path.join(gdir, n + '.glb'))
    rig = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
    if POSE:
        import json
        pose = json.loads(open(POSE).read())
        for b, e in pose.get(n, pose.get('*', {})).items():
            pb = rig.pose.bones.get(b)
            if pb: pb.rotation_mode = 'XYZ'; pb.rotation_euler = [math.radians(a) for a in e]
        bpy.context.view_layer.update()
    # open mouth morph
    mouth = os.environ.get('MORPH', '')
    if mouth:
        for o in bpy.data.objects:
            if o.type == 'MESH' and o.data.shape_keys:
                for k in o.data.shape_keys.key_blocks:
                    if k.name in mouth.split(','): k.value = 1.0
    H = 0.5; hz = 0.33
    views = {'front': (0, 1.25), 'q34': (38, 1.25), 'side': (90, 1.3), 'back': (180, 1.25)}
    for t, (ang, dist) in views.items():
        a = math.radians(ang); shoot(os.path.join(out, f'{tag0}_{n}_{t}.png'), (math.sin(a) * dist, -math.cos(a) * dist, 0.27), (0, 0.02, 0.24), 55)
    for t, ang in (('face', 0), ('face34', 35)):
        a = math.radians(ang); shoot(os.path.join(out, f'{tag0}_{n}_{t}.png'), (math.sin(a) * 0.40, -0.14 - math.cos(a) * 0.40, 0.355), (0, -0.14, 0.345), 70, 700, 700)
    for o in list(bpy.data.objects):
        if o.type in ('MESH', 'ARMATURE', 'EMPTY'): bpy.data.objects.remove(o, do_unlink=True)
print('RENDERED')
