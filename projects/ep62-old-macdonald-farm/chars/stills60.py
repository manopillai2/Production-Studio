# Check stills of the cast (Cycles on the CPU, white light): blender -b --python stills.py -- <castDir> <outDir> [views] [names]
# views: face,body,side,back,hand,chest,stride,raise,crouch,sit,bald,expr   Writes <outDir>/<name>-<view>.png
import bpy, sys, math, os
from mathutils import Vector, Matrix

a = sys.argv[sys.argv.index('--') + 1:]
src, out = a[0], a[1]
views = a[2].split(',') if len(a) > 2 else ['face', 'body']
names = a[3].split(',') if len(a) > 3 else ['pip', 'teo', 'ama', 'nico', 'granny', 'bea']
EXPR = {'rest': {}, 'joy': {'mouthSmileLeft': .8, 'mouthSmileRight': .8, 'eyeSquintLeft': .4, 'eyeSquintRight': .4, 'cheekSquintLeft': .6, 'cheekSquintRight': .6},
        'laugh': {'mouthSmileLeft': .6, 'mouthSmileRight': .6, 'jawOpen': .5, 'eyeSquintLeft': .7, 'eyeSquintRight': .7, 'browInnerUp': .3},
        'wonder': {'eyeWideLeft': .6, 'eyeWideRight': .6, 'browInnerUp': .6, 'viseme_O': .5},
        'tender': {'eyeSquintLeft': .3, 'eyeSquintRight': .3, 'browInnerUp': .3, 'mouthSmileLeft': .3, 'mouthSmileRight': .3},
        'blink': {'eyeBlinkLeft': 1, 'eyeBlinkRight': 1}}
# PLAN-B 2.1.4 presets (view "preset")
def _p(**k):
    out = {}
    for n, v in k.items():
        for nn in ([n[:-1] + 'Left', n[:-1] + 'Right'] if n.endswith('_') else [n]): out[nn] = v
    return out
PRESETS = {'N': _p(mouthSmile_=.25, cheekSquint_=.15, browOuterUp_=.10), 'S': _p(mouthSmile_=.6, eyeSquint_=.2, cheekSquint_=.35, browOuterUp_=.15),
    'G': _p(mouthGrin=.7, mouthSmile_=.3, eyeSquint_=.35, cheekSquint_=.6, browOuterUp_=.3),
    'L': _p(mouthLaugh=.9, eyeBlink_=.8, cheekSquint_=.8, browOuterUp_=.4, browInnerUp=.2),
    'W': _p(eyeWide_=.7, browOuterUp_=.6, browInnerUp=.5, mouthWow=.35, mouthSmile_=.2), 'O': _p(eyeWide_=1.0, browOuterUp_=.9, browInnerUp=.7, mouthWow=.8, jawOpen=.2),
    'T': _p(eyeSquint_=.45, browInnerUp=.35, mouthSmile_=.55, cheekBlush=.5), 'P': _p(mouthSmile_=.7, mouthGrin=.2, browOuterUp_=.35, eyeSquint_=.2),
    'F': _p(browDown_=.35, mouthPress=.5, eyeLookDown=.6, eyeSquint_=.15, tongueOut=.25),
    'C': _p(mouthSmileLeft=.8, mouthSmileRight=.35, browOuterUpRight=.55, browDownLeft=.3, eyeSquint_=.3, eyeLookLeft=.5),
    'Y': _p(mouthPress=.45, mouthSmile_=.3, cheekBlush=.8, eyeLookDown=.5, browInnerUp=.3), 'Z': _p(eyeDroop_=.7, browInnerUp=.25, mouthFrown_=.15),
    'D': _p(mouthFrown_=.45, mouthPress=.3, browInnerUp=.7, eyeLookDown=.5, eyeDroop_=.2), 'B': _p(eyeBlink_=1.0, mouthSmile_=.9, cheekSquint_=.8, cheekBlush=.5),
    'H': _p(browOuterUp_=.8, mouthGrin=.6, eyeWide_=.3), 'K': _p(mouthSmile_=.3, browOuterUp_=.35, mouthGrin=.2, mouthLaugh=.0)}
for name in names:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=os.path.join(src, name + '.glb'))
    sc = bpy.context.scene
    meshes = [o for o in bpy.data.objects if o.type == 'MESH' and not o.name.startswith('Icosphere')]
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

    def pose(angles, axis='X'):
        for n, deg in angles:
            pb = rig.pose.bones[n]; h = pb.head.copy()
            pb.matrix = Matrix.Translation(h) @ Matrix.Rotation(math.radians(deg), 4, axis) @ Matrix.Translation(-h) @ pb.matrix
            bpy.context.view_layer.update()
    def unpose():
        for pb in rig.pose.bones: pb.matrix_basis.identity()
        bpy.context.view_layer.update()
    head0 = rig.matrix_world @ rig.data.bones['Head'].head_local
    face_t = (0, 0, (head0.z + H) / 2 - 0.01 * H); face_h = (H - head0.z) * 1.45
    for view, ang, ax in (('stride', [('LeftUpLeg', -32), ('RightUpLeg', 22), ('RightLeg', 20)], 'X'),
                          ('crouch', [('LeftUpLeg', -30), ('RightUpLeg', -30), ('LeftLeg', 45), ('RightLeg', 45)], 'X'),
                          ('sit', [('LeftUpLeg', -84), ('RightUpLeg', -84), ('LeftLeg', 82), ('RightLeg', 82)], 'X'),
                          ('raise', [('LeftArm', -105), ('RightArm', 105)], 'Y')):
        if view in views:
            pose(ang, ax)
            shoot(view, (0, 0, H * 0.48), (0.75, -1, 0.10) if view != 'raise' else (0.2, -1, 0.08), H * 1.30, 500, 700)
            unpose()
    # ---- ep 60 poses: squat, palms on the ground, ground sit, joined hands (two arms forward), arms overhead (raise, above)
    ARMK = float(os.environ.get('ARMK', '-50'))
    def shift(bone, v):
        pb = rig.pose.bones[bone]; pb.matrix = Matrix.Translation(Vector(v)) @ pb.matrix; bpy.context.view_layer.update()
    hipy = rig.matrix_world @ rig.data.bones['Hips'].head_local
    HIPZ = hipy.z
    LEGS = lambda up, kn: [('LeftUpLeg', up), ('RightUpLeg', up), ('LeftLeg', kn), ('RightLeg', kn)]
    for view, drop, back, ang, ax2 in (
            ('squat', 0.45, 0.05, LEGS(-100, 118) + [('Spine', -12)], None),
            ('palms', 0.50, 0.05, LEGS(-105, 125) + [('Spine', 35), ('Spine1', 25), ('Spine2', 10)], 'arms_down'),
            ('gsit', 0.88, 0.0, LEGS(-90, 8) + [('Spine', 6)], None),
            ('join', 0.0, 0.0, [], 'join')):
        if view not in views: continue
        if drop: shift('Hips', (0, back * H, -drop * HIPZ))
        if ang: pose(ang, 'X')
        if ax2 == 'arms_down': pose([('LeftArm', ARMK), ('RightArm', ARMK), ('LeftForeArm', 0), ('RightForeArm', 0)], 'X')
        if ax2 == 'join': pose([('LeftArm', -70), ('RightArm', -70), ('LeftForeArm', -35), ('RightForeArm', -35)], 'X')
        for tag, dv in (('', (0.75, -1, 0.10)), ('S', (1, -0.15, 0.08))):
            shoot(view + tag, (0, 0, H * 0.40), dv, H * 1.05, 600, 600)
        unpose()
    if 'face' in views: shoot('face', face_t, (0, -1, 0.04), face_h, 600, 600)
    if 'body' in views: shoot('body', (0, 0, H * 0.52), (0, -1, 0.10), H * 1.22, 500, 700)
    if 'side' in views: shoot('side', (0, 0, H * 0.52), (1, -0.25, 0.08), H * 1.22, 500, 700)
    if 'back' in views: shoot('back', (0, 0, H * 0.52), (0.45, 1, 0.12), H * 1.22, 500, 700)
    if 'chest' in views: shoot('chest', (0, 0, head0.z - 0.20 * H), (0.12, -1, 0.10), H * 0.44, 600, 600)
    if 'hand' in views:
        w = rig.matrix_world @ rig.data.bones['LeftHand'].head_local
        shoot('hand', (w.x, w.y, w.z - 0.02 * H), (0.25, -1, 0.05), H * 0.22, 500, 500)
    if 'expr' in views:
        for en, keys in EXPR.items():
            for o in meshes:
                if o.data.shape_keys:
                    for kb in o.data.shape_keys.key_blocks[1:]: kb.value = keys.get(kb.name, 0.0)
            shoot('x_' + en, (0, 0, face_t[2] - face_h * 0.08), (0, -1, 0.02), face_h * 0.68, 360, 360)
        for o in meshes:
            if o.data.shape_keys:
                for kb in o.data.shape_keys.key_blocks[1:]: kb.value = 0.0
    if 'preset' in views:     # 16 presets, 512 px
        for en, keys in PRESETS.items():
            for o in meshes:
                if o.data.shape_keys:
                    for kb in o.data.shape_keys.key_blocks[1:]: kb.value = keys.get(kb.name, 0.0)
            shoot('p_' + en, (0, 0, face_t[2] - face_h * 0.08), (0, -1, 0.02), face_h * 0.68, 512, 512)
        for o in meshes:
            if o.data.shape_keys:
                for kb in o.data.shape_keys.key_blocks[1:]: kb.value = 0.0
    if 'bald' in views:      # face only, grey, no hair / hats / glasses
        import re
        keep = re.compile(r'^m_(head|neck|.*ear|.*earin|.*Eye_.*|.*Lash|.*Brow|.*Cheek|nose|mouth_.*|.*apple|dimple.*|mole|.*crinkle.*|freckle.*)(\.\d+)?$')
        grey = {}
        def g(m):
            if m.name not in grey:
                b = m.node_tree.nodes.get('Principled BSDF'); inp = b.inputs['Base Color']
                c = list(inp.default_value) if not inp.is_linked else None
                n = bpy.data.materials.new('g' + m.name); n.use_nodes = True; nb = n.node_tree.nodes['Principled BSDF']
                nb.inputs['Roughness'].default_value = 0.7
                lum = 0.42 if c is None else 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
                if c is None: lum = 0.45
                nb.inputs['Base Color'].default_value = (lum, lum, lum, 1); grey[m.name] = n
            return grey[m.name]
        for o in meshes:
            if not keep.match(o.name): o.hide_render = True
            else:
                for i, sl in enumerate(o.data.materials): o.data.materials[i] = g(sl)
        sc.world.node_tree.nodes['Background'].inputs[0].default_value = (0.02, 0.02, 0.02, 1)
        shoot('bald', face_t, (0, -1, 0.0), face_h * 0.86, 256, 256)
    print('SHOT', name)
