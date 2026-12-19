# measures rest-pose joints of the ep 64 v3 GLBs: blender -b --python measure64.py -- <castDir> <out.json> [names]
import bpy, sys, os, json
from mathutils import Vector
a = sys.argv[sys.argv.index('--') + 1:]
src, out = a[0], a[1]; names = a[2].split(',') if len(a) > 2 else ['teo64', 'granny64']
res = {}
for name in names:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=os.path.join(src, name + '.glb'))
    rig = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
    J = {b.name: rig.matrix_world @ b.head_local for b in rig.data.bones}
    meshes = [o for o in bpy.data.objects if o.type == 'MESH']
    zs = [(o.matrix_world @ v.co).z for o in meshes for v in o.data.vertices]
    top = max(zs); bot = min(zs)
    hair = max([(o.matrix_world @ v.co).z for o in meshes if 'hair' in o.name or 'curl' in o.name or 'fringe' in o.name for v in o.data.vertices] or [0])
    skin_top = max([(o.matrix_world @ v.co).z for o in meshes if o.name.startswith('m_head') for v in o.data.vertices] or [0])
    eyes = [o for o in meshes if o.name.endswith('Eye_white')]
    ey = sum(sum(((o.matrix_world @ v.co).z for v in o.data.vertices)) / len(o.data.vertices) for o in eyes) / max(1, len(eyes))
    ex = sorted(set(round(sum(((o.matrix_world @ v.co).x for v in o.data.vertices)) / len(o.data.vertices), 4) for o in eyes))
    g = lambda k: J[k]
    d = lambda p, q: (J[p] - J[q]).length
    r = dict(minZ=round(bot, 4), maxZ=round(top, 4), headSkinTop=round(skin_top, 4), hairTop=round(hair, 4), eyeY=round(ey, 4), eyeX=ex,
             hipsY=round(g('Hips').z, 4), kneeY=round(g('LeftLeg').z, 4), ankleY=round(g('LeftFoot').z, 4), shoulderY=round(g('LeftArm').z, 4), shoulderX=round(g('LeftArm').x, 4),
             neckY=round(g('Neck').z, 4), headY=round(g('Head').z, 4), elbowY=round(g('LeftForeArm').z, 4), wristY=round(g('LeftHand').z, 4),
             armLen=round(d('LeftArm', 'LeftForeArm') + d('LeftForeArm', 'LeftHand'), 4), upperArm=round(d('LeftArm', 'LeftForeArm'), 4), foreArm=round(d('LeftForeArm', 'LeftHand'), 4),
             thigh=round(d('LeftUpLeg', 'LeftLeg'), 4), shin=round(d('LeftLeg', 'LeftFoot'), 4), shoulderSpan=round(d('LeftArm', 'RightArm'), 4), hipSpan=round(d('LeftUpLeg', 'RightUpLeg'), 4),
             handLen=round(max(((o.matrix_world @ v.co) - J['LeftHand']).length for o in meshes if o.name == 'm_Lefthand' for v in o.data.vertices), 4))
    # head ratio: chin to crown over height
    r['headToHeight'] = round((skin_top - g('Neck').z) / top, 3)
    # seated: thighs horizontal, shins vertical, soles on floor -> hip joint height and thigh horizontal reach
    r['seatedHipY_thighsLevel'] = round(r['ankleY'] + r['shin'] * 0.97, 3)
    r['seatedKneeFwd'] = round(r['thigh'], 3)
    r['seatedEyeY_over_hip'] = round(r['eyeY'] - r['hipsY'], 3)
    res[name] = r
json.dump(res, open(out, 'w'), indent=1); print(json.dumps(res, indent=1))
