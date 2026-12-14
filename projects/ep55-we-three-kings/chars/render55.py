# Check stills (white light). blender -b --python render55.py -- <glbDir> <outDir> <what> [names...]
#   what (comma list): lineup | front | head | q34 | back | walk | kneel | face (mouth open + blink)
import bpy, sys, math, os, json
from mathutils import Vector, Matrix
argv = sys.argv[sys.argv.index('--') + 1:]
gdir, out, whats = argv[0], argv[1], argv[2].split(',')
names = argv[3:] or ['melchior', 'caspar', 'balthazar', 'tobi', 'lila', 'mary', 'joseph']
os.makedirs(out, exist_ok=True)
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
sc = bpy.context.scene
sc.render.engine = 'BLENDER_EEVEE' if 'BLENDER_EEVEE' in {e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items} else 'BLENDER_EEVEE_NEXT'
sc.view_settings.view_transform = 'Standard'
try: sc.eevee.taa_render_samples = 16
except AttributeError: pass
sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True
bg = sc.world.node_tree.nodes['Background']; bg.inputs[0].default_value = (0.55, 0.60, 0.70, 1); bg.inputs[1].default_value = 0.75
def sun(rot, e):
    l = bpy.data.lights.new('s', 'SUN'); l.energy = e; o = bpy.data.objects.new('s', l); o.rotation_euler = [math.radians(a) for a in rot]; sc.collection.objects.link(o)
sun((55, 0, 25), 2.0); sun((70, 0, -55), 0.8); sun((60, 0, 165), 0.8)
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co

def load(n, x=0.0):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(gdir, n + '.glb'))
    new = set(bpy.data.objects) - before
    for r in [o for o in new if o.parent is None]: r.location.x += x
    return new
def clear():
    for o in list(bpy.data.objects):
        if o.type in ('MESH', 'ARMATURE', 'EMPTY'): bpy.data.objects.remove(o, do_unlink=True)
def shoot(path, loc, tgt, lens=60, w=600, h=800, ortho=None):
    co.location = loc; d = Vector(tgt) - Vector(loc); co.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    if ortho: cam.type = 'ORTHO'; cam.ortho_scale = ortho
    else: cam.type = 'PERSP'; cam.lens = lens
    sc.render.resolution_x, sc.render.resolution_y = w, h; sc.render.filepath = os.path.join(out, path); bpy.ops.render.render(write_still=True)

def turn(rig, name, deg, axis='X'):
    """rotate a pose bone about a world axis through its head (+X: forward is -Y, so +deg swings a hanging limb back)"""
    pb = rig.pose.bones[name]; bpy.context.view_layer.update()
    M = rig.matrix_world @ pb.matrix; h = M.translation.copy()
    R = Matrix.Translation(h) @ Matrix.Rotation(math.radians(deg), 4, axis) @ Matrix.Translation(-h)
    pb.matrix = rig.matrix_world.inverted() @ R @ M; bpy.context.view_layer.update()

if 'lineup' in whats:
    order = [n for n in ['melchior', 'caspar', 'balthazar', 'tobi', 'lila', 'mary', 'joseph'] if n in names]
    for k, n in enumerate(order): load(n, (k - (len(order) - 1) / 2) * 0.90)
    shoot('lineup.png', (0, -10, 0.98), (0, 0, 0.98), w=1600, h=520, ortho=6.5)
    clear()
for n in names:
    info = json.load(open(os.path.join(gdir, n + '.info.json'), encoding='utf-8'))
    H = info['height']; hc = info['headCentre']; hz = hc[1]; hh = info['headRadii'][1]
    new = load(n)
    mid = (0, 0, H * 0.54); D = H * 2.5
    def body(tag, ang):
        a = math.radians(ang); shoot(f'{n}_{tag}.png', (math.sin(a) * D, -math.cos(a) * D, H * 0.62), mid, lens=60, w=520, h=720)
    if 'front' in whats: body('front', 0)
    if 'q34' in whats: body('q34', 38)
    if 'back' in whats: body('back', 180)
    if 'head' in whats:
        d = hh * 9.6
        shoot(f'{n}_head.png', (0, -d, hz + hh * 0.2), (0, 0, hz + hh * 0.08), lens=85, w=600, h=600)
        a = math.radians(38)
        shoot(f'{n}_head34.png', (math.sin(a) * d, -math.cos(a) * d, hz + hh * 0.3), (0, 0, hz + hh * 0.08), lens=85, w=600, h=600)
    meshes = [o for o in new if o.type == 'MESH']
    rig = next(o for o in new if o.type == 'ARMATURE')
    if 'face' in whats:
        def keys(vals):
            for o in meshes:
                if o.data.shape_keys:
                    for k in o.data.shape_keys.key_blocks[1:]: k.value = vals.get(k.name, 0.0)
        keys({'viseme_aa': 1.0, 'browInnerUp': 0.3}); shoot(f'{n}_talk.png', (0, -hh * 9.6, hz), (0, 0, hz), lens=85, w=600, h=600)
        keys({'eyeBlinkLeft': 1, 'eyeBlinkRight': 1, 'mouthSmileLeft': 1, 'mouthSmileRight': 1}); shoot(f'{n}_blink.png', (0, -hh * 9.6, hz), (0, 0, hz), lens=85, w=600, h=600)
        keys({})
    def rest():
        for pb in rig.pose.bones: pb.matrix_basis = Matrix()
        rig.location.z = 0; bpy.context.view_layer.update()
    if 'walk' in whats:
        rest()
        turn(rig, 'LeftUpLeg', -28); turn(rig, 'RightUpLeg', 26); turn(rig, 'RightLeg', 18)
        for s, m in (('Left', 1), ('Right', -1)): turn(rig, s + 'Arm', m * 25, 'Y'); turn(rig, s + 'ForeArm', -30)
        a = math.radians(55); shoot(f'{n}_walk.png', (math.sin(a) * D, -math.cos(a) * D, H * 0.62), mid, lens=60, w=520, h=720)
    if 'kneel' in whats:
        rest()
        kz = (rig.matrix_world @ rig.pose.bones['LeftLeg'].head).z
        rig.location.z = -(kz - 0.04 * H)
        for s, m in (('Left', 1), ('Right', -1)):
            turn(rig, s + 'Leg', 92); turn(rig, s + 'Arm', m * 28, 'Y'); turn(rig, s + 'Arm', -30); turn(rig, s + 'ForeArm', -60)
        bpy.ops.mesh.primitive_plane_add(size=3); g = bpy.context.object
        gm = bpy.data.materials.new('g'); gm.use_nodes = True; gm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.6, 0.55, 0.45, 1); g.data.materials.append(gm)
        a = math.radians(55); shoot(f'{n}_kneel.png', (math.sin(a) * D, -math.cos(a) * D, H * 0.55), (0, 0, H * 0.40), lens=60, w=520, h=720)
        bpy.data.objects.remove(g, do_unlink=True)
    clear()
print('RENDERED')
