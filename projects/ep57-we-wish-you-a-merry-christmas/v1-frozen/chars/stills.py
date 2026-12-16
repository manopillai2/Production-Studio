# Front-on check stills of the cast (Cycles on the CPU, white light): blender -b --python stills.py -- <castDir> <outDir> [views] [names]
# views: face,body,hand,side,back,stride,kneel,sit (default face,body). Writes <outDir>/<name>-<view>.png
import bpy, sys, math, os
from mathutils import Vector, Matrix

a = sys.argv[sys.argv.index('--') + 1:]
src, out = a[0], a[1]
views = a[2].split(',') if len(a) > 2 else ['face', 'body']
names = a[3].split(',') if len(a) > 3 else ['pip', 'teo', 'ama', 'nico', 'granny', 'ono', 'bea', 'santa']
for name in names:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=os.path.join(src, name + '.glb'))
    sc = bpy.context.scene
    meshes = [o for o in bpy.data.objects if o.type == 'MESH']
    rig = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 24; sc.cycles.use_denoising = True
    sc.view_settings.view_transform = 'Standard'
    sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True
    bg = sc.world.node_tree.nodes['Background']; bg.inputs[0].default_value = (0.55, 0.62, 0.75, 1); bg.inputs[1].default_value = 0.85
    for rot, e in (((55, 0, 28), 1.9), ((65, 0, -50), 0.6), ((60, 0, 180), 0.6)):
        l = bpy.data.lights.new('s', 'SUN'); l.energy = e; l.angle = 0.3; o = bpy.data.objects.new('s', l)
        o.rotation_euler = [math.radians(x) for x in rot]; sc.collection.objects.link(o)
    bpy.context.view_layer.update()
    H = max((o.matrix_world @ v.co).z for o in meshes for v in o.data.vertices)
    cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co

    def shoot(view, target, dirv, height, w, h):
        cam.type = 'PERSP'; cam.lens = 85
        t = Vector(target); d = height / (36.0 / 85) * (1.0 if h >= w else w / h)
        co.location = t + Vector(dirv).normalized() * d
        co.rotation_euler = (t - co.location).to_track_quat('-Z', 'Y').to_euler()
        sc.render.resolution_x, sc.render.resolution_y = w, h
        sc.render.filepath = os.path.join(out, f'{name}-{view}.png'); bpy.ops.render.render(write_still=True)

    def pose(angles):   # turn bones about the side axis (negative = forward), for the stride and kneel checks
        for n, deg in angles:
            pb = rig.pose.bones[n]; h = pb.head.copy()
            pb.matrix = Matrix.Translation(h) @ Matrix.Rotation(math.radians(deg), 4, 'X') @ Matrix.Translation(-h) @ pb.matrix
            bpy.context.view_layer.update()
    for view, ang in (('stride', [('LeftUpLeg', -32), ('RightUpLeg', 22), ('RightLeg', 20)]), ('kneel', [('LeftUpLeg', -80), ('LeftLeg', 85), ('RightLeg', 90)]), ('sit', [('LeftUpLeg', -84), ('RightUpLeg', -84), ('LeftLeg', 82), ('RightLeg', 82)])):
        if view in views:
            pose(ang); shoot(view, (0, 0, H * 0.45), (0.75, -1, 0.10), H * 1.22, 500, 700)
            for pb in rig.pose.bones: pb.matrix_basis.identity()
            bpy.context.view_layer.update()
    hair = rig.matrix_world @ rig.data.bones['Head'].head_local
    if 'face' in views: shoot('face', (0, 0, (hair.z + H) / 2 - 0.01 * H), (0, -1, 0.04), (H - hair.z) * 1.45, 600, 600)
    if 'body' in views: shoot('body', (0, 0, H * 0.52), (0, -1, 0.10), H * 1.22, 500, 700)
    if 'side' in views: shoot('side', (0, 0, H * 0.52), (1, -0.25, 0.08), H * 1.22, 500, 700)
    if 'back' in views: shoot('back', (0, 0, H * 0.52), (0.45, 1, 0.12), H * 1.22, 500, 700)
    if 'hand' in views:
        w = rig.matrix_world @ rig.data.bones['LeftHand'].head_local
        shoot('hand', (w.x, w.y, w.z - 0.02 * H), (0.25, -1, 0.05), H * 0.22, 500, 500)
    print('SHOT', name)
