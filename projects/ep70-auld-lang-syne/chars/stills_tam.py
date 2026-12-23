# Stills for the user to look at (Cycles on the CPU, white light): front / side / back and a face sheet of each person and the baby.
# Nobody judges them by AI (PROC-14). Tiles go to stills/tiles/, sheet65.py lays them out.
#   blender -b --python stills65.py -- [names]
import bpy, sys, math, os, json
from mathutils import Vector
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.normpath(os.path.join(HERE, '../../../storage/media/episode-70-cast'))
OUT = os.path.join(HERE, 'stills', 'tiles'); os.makedirs(OUT, exist_ok=True)
a = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
names = a or ['isla70', 'rafi70', 'pip70', 'mae70', 'fern70']
two = lambda k, v: {k + 'Left': v, k + 'Right': v}
REST = {**two('mouthSmile', 0.3), **two('cheekSquint', 0.15), **two('browOuterUp', 0.1)}
EXPR = [('1rest', REST),
        ('2joy', {**two('mouthSmile', 0.84), **two('eyeSquint', 0.35), **two('cheekSquint', 0.6), **two('browOuterUp', 0.2)}),
        ('3wonder', {**two('eyeWide', 0.45), **two('browOuterUp', 0.6), 'browInnerUp': 0.4, 'viseme_O': 0.45, 'eyeSparkle': 1.0}),
        ('4tender', {**two('eyeSquint', 0.3), 'browInnerUp': 0.35, **two('mouthSmile', 0.35), 'cheekBlush': 0.6}),
        ('5pout', {'mouthPucker': 0.7, 'mouthPress': 0.3, 'browInnerUp': 0.7, 'cheekPuff': 0.3}),
        ('6sing', {'viseme_aa': 0.8, 'jawOpen': 0.25, 'browInnerUp': 0.3, **two('mouthSmile', 0.2)}),
        ('7closed', {**two('eyeBlink', 1.0), **two('mouthSmile', 0.5), **two('cheekSquint', 0.4)}),
        ('8glance', {**REST, 'eyeLookLeft': 0.6, 'eyeLookUp': 0.3})]

def stage(name):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=os.path.join(SRC, name + '.glb'))
    sc = bpy.context.scene
    for o in bpy.data.objects:
        if o.type == 'MESH' and o.name.startswith('Icosphere'): o.hide_render = True
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 16; sc.cycles.use_denoising = True
    sc.view_settings.view_transform = 'Standard'
    sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True
    bg = sc.world.node_tree.nodes['Background']; bg.inputs[0].default_value = (0.62, 0.68, 0.78, 1); bg.inputs[1].default_value = 0.9
    for rot, e in (((55, 0, 28), 1.9), ((65, 0, -50), 0.6), ((60, 0, 180), 0.6)):
        l = bpy.data.lights.new('s', 'SUN'); l.energy = e; l.angle = 0.3; o = bpy.data.objects.new('s', l)
        o.rotation_euler = [math.radians(x) for x in rot]; sc.collection.objects.link(o)
    cam = bpy.data.cameras.new('c'); cam.lens = 85; co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
    bpy.context.view_layer.update()
    return sc, co

def shoot(sc, co, name, view, t, dirv, height, w, h):
    t = Vector(t); d = height / (36.0 / 85) * (1.0 if h >= w else w / h)
    co.location = t + Vector(dirv).normalized() * d
    co.rotation_euler = (t - co.location).to_track_quat('-Z', 'Y').to_euler()
    sc.render.resolution_x, sc.render.resolution_y = w, h
    sc.render.filepath = os.path.join(OUT, f'{name}-{view}.png'); bpy.ops.render.render(write_still=True)

for name in ['tam70']:
    sc, co = stage(name)
    for view, d in (('front', (0.25, -1, 0.15)), ('side', (1, -0.15, 0.1)), ('back', (0.7, 1, 0.25))): shoot(sc, co, name, view, (0, 0, 0.26), d, 0.66, 520, 520)
