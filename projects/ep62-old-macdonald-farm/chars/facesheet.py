# Face sheet cells (ep 57 v3): close face of each person in six expressions, with the engine's v3 preset weights.
#   blender -b --python facesheet.py -- <castDir> <outDir> [names]     writes <outDir>/<name>-<expr>.png (256 px)
# Keys a cast does not have (v1) fall back the way Xmas57Face.js does.
import bpy, sys, math, os, json
from mathutils import Vector

a = sys.argv[sys.argv.index('--') + 1:]
src, out = a[0], a[1]; os.makedirs(out, exist_ok=True)
names = a[2].split(',') if len(a) > 2 else ['pip', 'teo', 'ama', 'nico', 'granny', 'ono', 'bea', 'santa']
two = lambda k, v: {k + 'Left': v, k + 'Right': v}
N = {**two('mouthSmile', 0.3), **two('cheekSquint', 0.15), **two('browOuterUp', 0.1)}
EXPR = {   # v3 presets of client/src/engine/Xmas57Face.js
    'neutral': N,
    'smile': {**two('mouthSmile', 0.6), **two('eyeSquint', 0.25), **two('cheekSquint', 0.35), **two('browOuterUp', 0.15)},
    'laugh': {'mouthLaugh': 0.6, **two('eyeSquint', 0.4), **two('cheekSquint', 0.6), **two('browOuterUp', 0.35), 'browInnerUp': 0.15},
    'wonder': {**two('eyeWide', 0.4), **two('browOuterUp', 0.6), 'browInnerUp': 0.3, 'mouthWow': 0.55, **two('mouthSmile', 0.15)},
    'blink': {**N, **two('eyeBlink', 1.0)},
    'glance': {**N, 'eyeLookLeft': 0.6},
}
V2EXPR = {   # the same moments with the v2 table (for the v2 row): laugh blinked shut, wonder fully wide, glance at 1
    'neutral': {**two('mouthSmile', 0.25), **two('cheekSquint', 0.15), **two('browOuterUp', 0.1)},
    'smile': {**two('mouthSmile', 0.6), **two('eyeSquint', 0.2), **two('cheekSquint', 0.35), **two('browOuterUp', 0.15)},
    'laugh': {'mouthLaugh': 0.9, **two('eyeBlink', 1), **two('cheekSquint', 0.8), **two('browOuterUp', 0.4), 'browInnerUp': 0.2},
    'wonder': {**two('eyeWide', 1), **two('browOuterUp', 0.9), 'browInnerUp': 0.7, 'mouthWow': 0.8, 'jawOpen': 0.2},
    'blink': {**two('mouthSmile', 0.25), **two('eyeBlink', 1.0)},
    'glance': {**two('mouthSmile', 0.25), 'eyeLookLeft': 1.0},
}
FALLBACK = {'mouthGrin': lambda v: {'mouthSmileLeft': v * .6, 'mouthSmileRight': v * .6, 'jawOpen': v * .22},
            'mouthLaugh': lambda v: {'mouthSmileLeft': v * .7, 'mouthSmileRight': v * .7, 'jawOpen': v * .45},
            'mouthWow': lambda v: {'viseme_O': v * .8, 'jawOpen': v * .2}}
TABLE = V2EXPR if os.environ.get('SHEET_TABLE') == 'v2' else EXPR
for name in names:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=os.path.join(src, name + '.glb'))
    sc = bpy.context.scene
    meshes = [o for o in bpy.data.objects if o.type == 'MESH' and not o.name.startswith('Icosphere')]
    for o in bpy.data.objects:
        if o.type == 'MESH' and o.name.startswith('Icosphere'): o.hide_render = True
    rig = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 16; sc.cycles.use_denoising = True
    sc.view_settings.view_transform = 'Standard'
    sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True
    bg = sc.world.node_tree.nodes['Background']; bg.inputs[0].default_value = (0.62, 0.68, 0.78, 1); bg.inputs[1].default_value = 0.9
    for rot, e in (((55, 0, 28), 1.9), ((65, 0, -50), 0.6), ((60, 0, 180), 0.6)):
        l = bpy.data.lights.new('s', 'SUN'); l.energy = e; l.angle = 0.3; o = bpy.data.objects.new('s', l)
        o.rotation_euler = [math.radians(x) for x in rot]; sc.collection.objects.link(o)
    bpy.context.view_layer.update()
    have = {kb.name for o in meshes if o.data.shape_keys for kb in o.data.shape_keys.key_blocks}
    spec = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'specs', name + '.json'), encoding='utf-8'))
    hh = spec['height'] * spec['headRatio']     # chin to crown
    t = Vector((0, 0, spec['height'] - hh * 0.55)); d = hh * 1.45 / (36.0 / 85)
    cam = bpy.data.cameras.new('c'); cam.lens = 85; co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
    co.location = t + Vector((0, -1, 0.02)).normalized() * d
    co.rotation_euler = (t - co.location).to_track_quat('-Z', 'Y').to_euler()
    sc.render.resolution_x = sc.render.resolution_y = 256
    for en, keys in TABLE.items():
        w = dict(keys)
        for k, f in FALLBACK.items():
            if k in w and k not in have:
                for kk, vv in f(w.pop(k)).items(): w[kk] = w.get(kk, 0) + vv
        for o in meshes:
            if o.data.shape_keys:
                for kb in o.data.shape_keys.key_blocks[1:]: kb.value = min(1.0, w.get(kb.name, 0.0))
        sc.render.filepath = os.path.join(out, f'{name}-{en}.png'); bpy.ops.render.render(write_still=True)
    print('SHEET', name)
