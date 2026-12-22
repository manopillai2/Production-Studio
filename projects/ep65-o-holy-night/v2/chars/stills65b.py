# Stills for the USER (Cycles on the CPU, white light). Nobody judges them by AI (PROC-14). Tiles in stills/tiles/, sheet65b.py lays them out.
#   blender -b --python stills65b.py
import bpy, math, os, json
from mathutils import Vector, Matrix
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.normpath(os.path.join(HERE, '../../../../storage/media/episode-65-cast'))
OUT = os.path.join(HERE, 'stills', 'tiles'); os.makedirs(OUT, exist_ok=True)
two = lambda k, v: {k + 'Left': v, k + 'Right': v}
REST = {**two('mouthSmile', 0.3), **two('cheekSquint', 0.15), **two('browOuterUp', 0.1)}
EXPR = [('1rest', REST),
        ('2joy', {**two('mouthSmile', 0.84), **two('eyeSquint', 0.35), **two('cheekSquint', 0.6), **two('browOuterUp', 0.2)}),
        ('3wonder', {**two('eyeWide', 0.45), **two('browOuterUp', 0.6), 'browInnerUp': 0.4, 'viseme_O': 0.45, 'eyeSparkle': 1.0}),
        ('4tender', {**two('eyeSquint', 0.3), 'browInnerUp': 0.35, **two('mouthSmile', 0.35), 'cheekBlush': 0.6}),
        ('5sing', {'viseme_aa': 0.8, 'jawOpen': 0.25, 'browInnerUp': 0.3, **two('mouthSmile', 0.2)}),
        ('6closed', {**two('eyeBlink', 1.0), **two('mouthSmile', 0.5), **two('cheekSquint', 0.4)}),
        ('7glance', {**REST, 'eyeLookLeft': 0.6, 'eyeLookUp': 0.3}),
        ('8look', {**REST, 'eyeLookRight': 0.6, 'eyeLookDown': 0.3})]

def studio(samples=24):
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = samples; sc.cycles.use_denoising = True
    sc.view_settings.view_transform = 'Standard'
    sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True
    bg = sc.world.node_tree.nodes['Background']; bg.inputs[0].default_value = (0.62, 0.68, 0.78, 1); bg.inputs[1].default_value = 0.9
    for rot, e in (((55, 0, 28), 1.9), ((65, 0, -50), 0.6), ((60, 0, 180), 0.6)):
        l = bpy.data.lights.new('s', 'SUN'); l.energy = e; l.angle = 0.3; o = bpy.data.objects.new('s', l)
        o.rotation_euler = [math.radians(x) for x in rot]; sc.collection.objects.link(o)
    cam = bpy.data.cameras.new('c'); cam.lens = 85; co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
    return sc, co

def shoot(sc, co, name, view, t, dirv, height, w, h, up=(0, 0, 1)):
    t = Vector(t); d = height / (36.0 / 85) * (1.0 if h >= w else w / h)
    co.location = t + Vector(dirv).normalized() * d
    f = (t - co.location).normalized(); r = f.cross(Vector(up)).normalized(); u = r.cross(f)
    co.rotation_euler = Matrix((r, u, -f)).transposed().to_euler()
    sc.render.resolution_x, sc.render.resolution_y = w, h
    sc.render.filepath = os.path.join(OUT, f'{name}-{view}.png'); bpy.ops.render.render(write_still=True)

def keys(vals):
    for o in bpy.data.objects:
        if o.type == 'MESH' and o.data.shape_keys:
            for kb in o.data.shape_keys.key_blocks[1:]: kb.value = vals.get(kb.name, 0.0)

# ---------------------------------------------------------------- Mary and Joseph
for name in ('mary65b', 'joseph65b'):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=os.path.join(SRC, name + '.glb'))
    for o in bpy.data.objects:
        if o.type == 'MESH' and o.name.startswith('Icosphere'): o.hide_render = True
    sc, co = studio(); bpy.context.view_layer.update()
    spec = json.load(open(os.path.join(HERE, 'specs', name + '.json'), encoding='utf-8'))
    meshes = [o for o in bpy.data.objects if o.type == 'MESH' and not o.name.startswith('Icosphere')]
    H = max((o.matrix_world @ v.co).z for o in meshes for v in o.data.vertices)
    for view, d in (('front', (0, -1, 0.10)), ('side', (1, -0.45, 0.08)), ('back', (0.35, 1, 0.12))):
        shoot(sc, co, name, view, (0, 0, H * 0.50), d, H * 1.14, 540, 810)
    hh = spec['height'] * spec['headRatio']
    for en, k in EXPR:
        keys(k)
        shoot(sc, co, name, 'x' + en, (0, 0, spec['height'] - hh * 0.60), (0, -1, 0.02), hh * 1.55, 320, 320)
    print('SHOT', name, flush=True)

# ---------------------------------------------------------------- the baby (from its .blend, posed with poses65b.json)
POSES = json.load(open(os.path.join(HERE, 'poses65b.json'), encoding='utf-8'))
INFO = json.load(open(os.path.join(SRC, 'baby65b.info.json'), encoding='utf-8'))
bpy.ops.wm.open_mainfile(filepath=os.path.join(SRC, 'baby65b.blend'))
rig = bpy.data.objects['rig']
bl = lambda s: Vector((-s[1], s[0], s[2])).normalized()           # stand direction -> Blender
def turn(pb, q):
    h = pb.head.copy()
    pb.matrix = Matrix.Translation(h) @ q.to_matrix().to_4x4() @ Matrix.Translation(-h) @ pb.matrix
    bpy.context.view_layer.update()
def pose(name):
    for pb in rig.pose.bones: pb.matrix_basis = Matrix.Identity(4)
    bpy.context.view_layer.update()
    if name is None: return
    P = POSES[name]
    for side, m in (('Left', 1), ('Right', -1)):
        mir = lambda v: (v[0] * m, v[1], v[2])
        for seg in ('Arm', 'ForeArm', 'Hand'):
            pb = rig.pose.bones[side + seg]; turn(pb, (pb.tail - pb.head).normalized().rotation_difference(bl(mir(P[seg]))))
        pb = rig.pose.bones[side + 'Hand']; d = (pb.tail - pb.head).normalized()
        n = (pb.matrix.to_3x3() @ pb.bone.matrix_local.to_3x3().inverted() @ Vector((0, 0, 1)))
        have = (n - d * n.dot(d)).normalized(); w = bl(mir(P['palm'])); want = (w - d * w.dot(d)).normalized()
        turn(pb, Matrix.Rotation(math.atan2(have.cross(want).dot(d), have.dot(want)), 4, d).to_quaternion())
        palm = (pb.matrix.to_3x3() @ pb.bone.matrix_local.to_3x3().inverted() @ Vector((0, 0, 1))).normalized()
        axes = {}
        for f in ('Thumb', 'Index', 'Middle', 'Ring', 'Pinky'):
            for k in (1, 2):
                b = rig.pose.bones[f'{side}{f}{k}']
                axes[b.name] = (b.bone.matrix_local.to_3x3().inverted() @ (b.bone.tail_local - b.bone.head_local).normalized().cross(Vector((0, 0, 1)))).normalized()
        for f in ('Thumb', 'Index', 'Middle', 'Ring', 'Pinky'):
            for k in (1, 2):
                b = rig.pose.bones[f'{side}{f}{k}']; ang = P['fingers'][(2 if f == 'Thumb' else 0) + k - 1]
                b.rotation_mode = 'QUATERNION'
                b.matrix_basis = Matrix.Rotation(ang, 4, axes[b.name])
        bpy.context.view_layer.update()
sc, co = studio(32)
bpy.ops.mesh.primitive_plane_add(size=3, location=(0, 0, -0.006))
pm = bpy.data.materials.new('sheet'); pm.use_nodes = True
pm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.20, 0.27, 0.34, 1); pm.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 0.95
bpy.context.object.data.materials.append(pm)
head = Vector((INFO['headCentre'][0], -INFO['headCentre'][2], INFO['headCentre'][1]))
CROWN = (-1, 0, 0)
pose('rest'); keys({})
shoot(sc, co, 'baby65b', 'front', (0, 0, 0.07), (0.30, 0, 1), 0.66, 540, 810, up=CROWN)        # from above
shoot(sc, co, 'baby65b', 'side', (-0.04, 0, 0.09), (0.45, -1, 0.75), 0.36, 810, 810)          # three quarter from its right
pose('waveUp'); keys({'smile': 1.0})
shoot(sc, co, 'baby65b', 'back', (-0.09, 0, 0.11), (0.55, -0.45, 1), 0.34, 810, 810, up=CROWN)
for en, p, k in (('1awake', 'rest', {}), ('2smile', 'rest', {'smile': 1.0}), ('3laughwave', 'waveUp', {'openSmile': 1.0, 'happyArc': 1.0, 'browUp': 0.5}),
                 ('4coo', 'reach', {'coo': 1.0, 'browUp': 0.8}), ('5yawn', 'rest', {'yawn': 1.0, 'eyeBlinkL': 1.0, 'eyeBlinkR': 1.0, 'browUp': 0.4}),
                 ('6sleepy', 'rest', {'sleepyHalf': 1.0, 'suck': 0.6}), ('7asleep', 'sleep', {'eyeBlinkL': 1.0, 'eyeBlinkR': 1.0, 'smile': 0.35}),
                 ('8pout', 'grasp', {'pout': 1.0, 'eyeLookLeft': 0.8})):
    pose(p); keys(k)
    shoot(sc, co, 'baby65b', 'x' + en, head + Vector((0.006, 0, 0)), (0.32, -0.12, 1), 0.205, 480, 480, up=CROWN)
print('SHOT baby65b', flush=True)
