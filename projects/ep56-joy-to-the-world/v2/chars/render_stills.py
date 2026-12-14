# blender -b --python render_v4.py -- <glbDir> <outDir> <what: lineup|body|face|all> [names...]
# EEVEE stills with white light. Height is read from the glb itself.
import bpy, sys, math, os, json
from mathutils import Vector
argv = sys.argv[sys.argv.index('--') + 1:]
gdir, out, what = argv[0], argv[1], argv[2]
names = argv[3:] or ['auntie', 'teddy', 'pia', 'bo', 'noor']
out = os.path.abspath(out); gdir = os.path.abspath(gdir); os.makedirs(out, exist_ok=True)
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
def load(n, x):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(gdir, n + '.glb'))
    new = set(bpy.data.objects) - before
    for r in [o for o in new if o.parent is None]: r.location.x += x
    zs = []
    for o in new:
        if o.type == 'MESH':
            zs += [(o.matrix_world @ Vector(c)).z for c in o.bound_box]
    return max(zs)
sc = bpy.context.scene
ids = {e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items}
sc.render.engine = 'BLENDER_EEVEE' if 'BLENDER_EEVEE' in ids else 'BLENDER_EEVEE_NEXT'
sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True
bg = sc.world.node_tree.nodes['Background']; bg.inputs[0].default_value = (0.80, 0.82, 0.86, 1); bg.inputs[1].default_value = 1.0
def sun(rot, e):
    l = bpy.data.lights.new('s', 'SUN'); l.energy = e; o = bpy.data.objects.new('s', l); o.rotation_euler = [math.radians(a) for a in rot]; sc.collection.objects.link(o)
sun((50, 0, 25), 3.0); sun((70, 0, -60), 1.2); sun((60, 0, 160), 0.8)
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
def shoot(path, loc, tgt, lens=50, w=900, h=900, ortho=None):
    co.location = loc; d = Vector(tgt) - Vector(loc); co.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    if ortho: cam.type = 'ORTHO'; cam.ortho_scale = ortho
    else: cam.type = 'PERSP'; cam.lens = lens
    sc.render.resolution_x, sc.render.resolution_y = w, h; sc.render.filepath = path; bpy.ops.render.render(write_still=True)
if what in ('lineup', 'all'):
    for k, n in enumerate(names): load(n, (k - (len(names) - 1) / 2) * 1.35)
    shoot(os.path.join(out, 'lineup_front.png'), (0, -8, 0.8), (0, 0, 0.8), w=1800, h=700, ortho=6.9)
    shoot(os.path.join(out, 'lineup_side.png'), (-8, 0, 0.8), (0, 0, 0.8), w=1800, h=700, ortho=6.9)
for o in list(bpy.data.objects):
    if o.type in ('MESH', 'ARMATURE', 'EMPTY'): bpy.data.objects.remove(o, do_unlink=True)
if what in ('body', 'face', 'all', 'hand'):
    for n in names:
        H = load(n, 0); hz = H * 0.90; fd = H * 0.95
        try:
            hj = json.load(open(os.path.join(gdir, n + '.head.json')))
            hz = hj['headBoneY'] + hj['headCentreY']; fd = max(0.45, (hj['headTopY'] - hj['chinY']) * 3.6)
        except Exception:
            pass
        if what in ('body', 'all'):
            for tag, ang in (('front', 0), ('q34', 35), ('side', 90), ('back', 180)):
                a = math.radians(ang); dist = H * 2.3
                shoot(os.path.join(out, f'{n}_{tag}.png'), (math.sin(a) * dist, -math.cos(a) * dist, H * 0.5), (0, 0, H * 0.5), lens=50, w=600, h=900)
        if what == 'hand':
            rg = [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]
            hp = rg.matrix_world @ rg.data.bones['LeftHandIndex1'].head_local
            for tag, loc in (('hand_front', (0.0, -0.40, 0.05)), ('hand_side', (0.40, 0.0, 0.05)), ('hand_back', (0.0, 0.40, 0.05))):
                shoot(os.path.join(out, f'{n}_{tag}.png'), (hp.x + loc[0], hp.y + loc[1], hp.z + loc[2]), (hp.x, hp.y, hp.z), lens=85, w=700, h=700)
        if what in ('face', 'all'):
            for tag, ang in (('face', 0), ('face34', 38), ('faceside', 90), ('faceback', 170)):
                a = math.radians(ang); dist = fd
                shoot(os.path.join(out, f'{n}_{tag}.png'), (math.sin(a) * dist, -math.cos(a) * dist, hz), (0, 0, hz), lens=70, w=800, h=800)
        for o in list(bpy.data.objects):
            if o.type in ('MESH', 'ARMATURE', 'EMPTY'): bpy.data.objects.remove(o, do_unlink=True)
print('RENDERED')
