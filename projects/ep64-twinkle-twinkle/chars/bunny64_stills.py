# blender -b --python bunny64_stills.py -- <castDir> <outDir> : bunny64 stills (front, side, back, face, blink, yawn, loaf, beside Teo, pose test)
import bpy, sys, os, math
from mathutils import Vector, Matrix
a = sys.argv[sys.argv.index('--') + 1:]; src, out = a[0], a[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
def load(path):
    before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=path); new = [o for o in bpy.data.objects if o not in before]
    return new, next(o for o in new if o.type == 'ARMATURE')
bn, brig = load(os.path.join(src, 'babybunny64.glb'))
tn, trig = load(os.path.join(src, 'v3', 'teo64.glb'))
# glTF import: +Z front -> Blender -Y front. Put Teo 0.30 m to the bunny's left (+x), both facing the camera (-Y).
for o in tn:
    if o.parent is None: o.location.x = 0.30
sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 24; sc.cycles.use_denoising = True
sc.view_settings.view_transform = 'Standard'
sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True
bg = sc.world.node_tree.nodes['Background']; bg.inputs[0].default_value = (0.55, 0.62, 0.75, 1); bg.inputs[1].default_value = 0.85
for rot, e in (((55, 0, 28), 1.9), ((65, 0, -50), 0.6), ((60, 0, 180), 0.6)):
    l = bpy.data.lights.new('s', 'SUN'); l.energy = e; l.angle = 0.3; o = bpy.data.objects.new('s', l)
    o.rotation_euler = [math.radians(x) for x in rot]; sc.collection.objects.link(o)
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
def shoot(name, target, dirv, dist, w=600, h=600, lens=85):
    cam.lens = lens; t = Vector(target)
    co.location = t + Vector(dirv).normalized() * dist
    co.rotation_euler = (t - co.location).to_track_quat('-Z', 'Y').to_euler()
    sc.render.resolution_x, sc.render.resolution_y = w, h
    sc.render.filepath = os.path.join(out, f'bunny64-{name}.png'); bpy.ops.render.render(write_still=True)
def turn(rig, bone, deg, axis='X'):
    pb = rig.pose.bones[bone]; h = pb.head.copy()
    pb.matrix = Matrix.Translation(h) @ Matrix.Rotation(math.radians(deg), 4, axis) @ Matrix.Translation(-h) @ pb.matrix
    bpy.context.view_layer.update()
def reset():
    for pb in brig.pose.bones: pb.matrix_basis.identity()
    bpy.context.view_layer.update()
bpy.context.view_layer.update()
for o in tn: o.hide_render = True
FR = (0, -1, 0.05)
shoot('front', (0, 0, 0.17), FR, 1.9, 500, 600)
shoot('side', (0, 0, 0.17), (1, -0.15, 0.05), 1.9, 500, 600)
shoot('back', (0, 0, 0.17), (0.4, 1, 0.12), 1.9, 500, 600)
shoot('face', (0, -0.085, 0.19), (0.15, -1, 0.05), 0.9, 600, 600)
shoot('three', (0, 0, 0.17), (0.7, -1, 0.25), 1.9, 600, 600)
# blink / closed lid: try both signs, keep the pair for the check
for k, deg in (('blinkA', 170), ('blinkB', -170), ('half', -90)):
    for s in 'LR': turn(brig, 'Lid' + s, deg, 'X')
    shoot(k, (0, -0.085, 0.19), (0.15, -1, 0.05), 0.9, 500, 500); reset()
# yawn: jaw down, head up
turn(brig, 'Jaw', 28, 'X'); turn(brig, 'Head', -18, 'X')
shoot('yawn', (0, -0.085, 0.19), (0.5, -1, 0.05), 0.9, 500, 500); reset()
turn(brig, 'Jaw', -28, 'X'); turn(brig, 'Head', 18, 'X')
shoot('yawnB', (0, -0.085, 0.19), (0.5, -1, 0.05), 0.9, 500, 500); reset()
# pose tests (rotations about the bone's world X through its head; signs chosen by eye, written to CAST.md)
POSES = {'yawn2': [('Jaw', -50), ('Head', -22), ('Neck', -8)],
  'loaf': [('FrontLegL', 55), ('FrontLegR', 55), ('FrontLwrL', -95), ('FrontLwrR', -95), ('RearPawL', 0), ('Chest', 10), ('Head', 10)],
  'headpaws': [('Neck', 28), ('Head', 38), ('Chest', 14), ('Spine', 10)],
  'hop': [('Hips', -26), ('Spine', 14), ('Chest', 12), ('RearUprL', 60), ('RearUprR', 60), ('RearLwrL', -50), ('RearLwrR', -50), ('FrontLegL', -35), ('FrontLegR', -35)],
  'sniff': [('Head', -12), ('Nose', -18), ('Neck', -6)]}
for k, ang in POSES.items():
    for b, d in ang: turn(brig, b, d, 'X')
    shoot('pose-' + k, (0, -0.03, 0.17), (1, -0.35, 0.10), 1.7, 500, 500); reset()
# beside Teo: close-up, Teo 0.30 m to the side, same lens, front
for o in tn: o.hide_render = False
shoot('beside-teo', (0.17, -0.02, 0.42), (0, -1, 0.04), 2.7, 900, 600, 85)
shoot('beside-teo-close', (0.12, -0.05, 0.20), (0.1, -1, 0.06), 1.5, 800, 600, 85)
print('SHOT bunny')
