# blender -b --python pose_test.py -- <glbDir> <outDir> : checks sit, lie, walk and nose-to-nose by posing the bones like Toy5Stage.pet() does (rotation about the side axis)
import bpy, sys, math, os
from mathutils import Vector, Matrix, Euler
argv = sys.argv[sys.argv.index('--') + 1:]
gdir, out = os.path.abspath(argv[0]), os.path.abspath(argv[1]); os.makedirs(out, exist_ok=True)
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
sc = bpy.context.scene
ids = {e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items}
sc.render.engine = 'BLENDER_EEVEE' if 'BLENDER_EEVEE' in ids else 'BLENDER_EEVEE_NEXT'
sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True
bg = sc.world.node_tree.nodes['Background']; bg.inputs[0].default_value = (0.9, 0.91, 0.93, 1)
for rot, e in (((50, 0, 25), 3.0), ((70, 0, -60), 1.2), ((60, 0, 160), 0.8)):
    l = bpy.data.lights.new('s', 'SUN'); l.energy = e; o = bpy.data.objects.new('s', l); o.rotation_euler = [math.radians(a) for a in rot]; sc.collection.objects.link(o)
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
def shoot(path, loc, tgt, lens=50, w=800, h=600):
    co.location = loc; co.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    cam.lens = lens; sc.render.resolution_x, sc.render.resolution_y = w, h; sc.render.filepath = path; bpy.ops.render.render(write_still=True)
def load(n):
    before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=os.path.join(gdir, n + '.glb'))
    new = set(bpy.data.objects) - before
    return next(o for o in new if o.type == 'ARMATURE'), [o for o in new if o.parent is None]
def turn(rig, bone, rx):
    pb = rig.pose.bones.get(bone)
    if pb is None: return
    rest = pb.bone.matrix_local.to_3x3()
    d = rest.inverted() @ Matrix.Rotation(rx, 3, 'X') @ rest
    pb.rotation_mode = 'QUATERNION'; pb.rotation_quaternion = d.to_quaternion()
def pose(rig, lie=0, sit=0, ph=None, neck=0, headx=0):
    for side, m in (('L', 0), ('R', math.pi)):
        f = math.sin(ph + m) if ph is not None else 0; r = math.sin(ph + m + math.pi) if ph is not None else 0; k = 1 if ph is not None else 0
        turn(rig, f'FrontLeg{side}', -f * 0.45 - lie * 1.25 + sit * 0.42)
        turn(rig, f'FrontLwr{side}', max(0, math.cos((ph or 0) + m)) * 0.5 * k - lie * 0.25)
        turn(rig, f'RearUpr{side}', -r * 0.42 - lie * 1.3 - sit * 0.85)
        turn(rig, f'RearLwr{side}', max(0, math.cos((ph or 0) + m + math.pi)) * 0.5 * k + lie * 0.5 + sit * 1.35)
        turn(rig, f'RearPaw{side}', -sit * 0.1 - lie * 0.4)
    turn(rig, 'Neck', sit * 0.3 + neck); turn(rig, 'Head', headx)
    for i in (1, 2, 3): turn(rig, f'Tail{i}', 0)
def clear():
    for o in list(bpy.data.objects):
        if o.type in ('MESH', 'ARMATURE', 'EMPTY'): bpy.data.objects.remove(o, do_unlink=True)
def open_mouth(k=1.0):
    for o in bpy.data.objects:
        if o.type == 'MESH' and o.data.shape_keys:
            for kb in o.data.shape_keys.key_blocks:
                if kb.name in ('jawOpen', 'mouthSmileLeft', 'mouthSmileRight'): kb.value = k if kb.name == 'jawOpen' else 0.6
for n in ('biscuit', 'mitten'):
    for tag, kw, drop, pitch in (('sit', dict(sit=1), 0.04 * 0.5 * -1 + 0.0, -0.42), ('lie', dict(lie=1), -0.2 * 0.5, 0), ('walk', dict(ph=1.1), 0, 0)):
        rig, roots = load(n); pose(rig, **kw)
        rig.location.z = (0.04 * 0.5 if tag == 'sit' else (-0.2 * 0.5 if tag == 'lie' else 0)); rig.rotation_euler.x = -pitch * 0 + (0.42 if tag == 'sit' else 0)
        bpy.context.view_layer.update()
        if tag == 'sit': open_mouth(1.0)
        shoot(os.path.join(out, f'pose_{n}_{tag}_side.png'), (-1.4, -0.1, 0.3), (0, -0.05, 0.22), 60)
        shoot(os.path.join(out, f'pose_{n}_{tag}_q34.png'), (-0.9, -1.0, 0.45), (0, -0.05, 0.22), 55)
        clear()
# nose to nose: both standing 0.30 m apart, heads tilted toward each other
b, _ = load('biscuit'); m_, mroots = load('mitten')
for r in mroots: r.rotation_mode = 'XYZ'; r.rotation_euler = (0, 0, math.pi); r.location = Vector((0, -0.56, 0))
pose(b, headx=0.0, neck=-0.1); pose(m_, headx=0.0, neck=-0.1)
bpy.context.view_layer.update()
shoot(os.path.join(out, 'pose_nose2nose_side.png'), (-1.0, -0.30, 0.32), (0, -0.30, 0.31), 60, 900, 500)
shoot(os.path.join(out, 'pose_nose2nose_q34.png'), (-0.6, -0.9, 0.5), (0, -0.30, 0.31), 50, 900, 600)
print('POSED')
