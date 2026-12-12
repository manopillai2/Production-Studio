# Check renders of the built cast. blender -b --python render.py -- <glbDir> <outDir> <what> [names...]
#   what: lineup | body | head | hands | all   (per character: body 3/4 + back, head front + 3/4, hands front + 3/4)
import bpy, sys, math, os
from mathutils import Vector
argv = sys.argv[sys.argv.index('--') + 1:]
gdir, out, what = argv[0], argv[1], argv[2]
names = argv[3:] or ['mrbun', 'pip', 'rose', 'tom']
os.makedirs(out, exist_ok=True)
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
HEIGHT = {'mrbun': 1.45, 'pip': 1.40, 'rose': 1.40, 'tom': 1.42, 'baby': 0.52, 'posy': 0.86, 'mommy': 1.58, 'leo': 0.92, 'susy': 1.0, 'nelly': 1.12, 'johnny': 1.24, 'santa': 1.62, 'pepper': 0.58, 'snowdrop': 0.46}
HEADR = {'mrbun': 0.36, 'pip': 0.38, 'rose': 0.38, 'tom': 0.36, 'baby': 0.52, 'posy': 0.47, 'mommy': 0.36, 'leo': 0.46, 'susy': 0.44, 'nelly': 0.42, 'johnny': 0.40, 'santa': 0.35, 'pepper': 0.50, 'snowdrop': 0.51}
def load(n, x):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(gdir, n + '.glb'))
    new = set(bpy.data.objects) - before
    for r in [o for o in new if o.parent is None]: r.location.x += x
sc = bpy.context.scene
sc.render.engine = 'BLENDER_EEVEE' if 'BLENDER_EEVEE' in {e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items} else 'BLENDER_EEVEE_NEXT'
sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True
bg = sc.world.node_tree.nodes['Background']; bg.inputs[0].default_value = (0.72, 0.74, 0.78, 1); bg.inputs[1].default_value = 1.0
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
    xs = {}
    for k, n in enumerate(names): xs[n] = (k - (len(names) - 1) / 2) * 1.15; load(n, xs[n])
    shoot(os.path.join(out, 'lineup.png'), (0, -8, 0.9), (0, 0, 0.9), w=1800, h=900, ortho=5.6)
    shoot(os.path.join(out, 'lineup_q34.png'), (3.6, -6, 1.6), (0, 0, 0.85), lens=55, w=1800, h=900)
else:
    load(names[0], 0)
n = names[0]
if what in ('body', 'head', 'hands', 'feet', 'all'):
    for o in list(bpy.data.objects):
        if o.type in ('MESH', 'ARMATURE', 'EMPTY') : bpy.data.objects.remove(o, do_unlink=True)
    for n in names:
        load(n, 0)
        H = HEIGHT[n]; hz = H * (1 - HEADR[n] / 2)
        if what in ('body', 'all'):
            for tag, ang in (('q34', 35), ('back', 180), ('side', 90)):
                a = math.radians(ang); dist = H * 2.2
                shoot(os.path.join(out, f'{n}_{tag}.png'), (math.sin(a) * dist * 1.0, -math.cos(a) * dist, H * 0.5), (0, 0, H * 0.5), lens=50, w=700, h=1000)
        if what in ('head', 'all'):
            for tag, ang in (('front', 0), ('q34', 38), ('back', 160)):
                a = math.radians(ang); dist = H * 0.95
                shoot(os.path.join(out, f'{n}_head_{tag}.png'), (math.sin(a) * dist, -math.cos(a) * dist, hz + H * 0.03), (0, 0, hz), lens=70, w=900, h=900)
        import json
        info = json.load(open(os.path.join(gdir, n + '.info.json'), encoding='utf-8'))
        hp_ = info.get('handLeft'); fp_ = info.get('footLeft')
        if what in ('hands', 'all') and hp_:
            hand = Vector((hp_[0], -hp_[2], hp_[1])) + Vector((0.01 * H * 3, 0, -0.04 * H))
            hd = H * 0.22
            for tag, v in (('front', (0, -1, 0.1)), ('outer', (1, -0.2, 0.1)), ('palm', (-0.55, -0.8, -0.3)), ('back', (0.4, 0.9, 0.2)), ('top', (0.1, -0.3, 1))):
                loc = hand + Vector(v).normalized() * hd
                shoot(os.path.join(out, f'{n}_hand_{tag}.png'), tuple(loc), tuple(hand), lens=85, w=700, h=700)
        if what in ('feet', 'all') and fp_:
            ft = Vector((fp_[0], -fp_[2], 0.03 * H))
            for tag, ang in (('front', 0), ('q34', 40), ('side', 90)):
                a = math.radians(ang); dist = H * 0.5
                shoot(os.path.join(out, f'{n}_feet_{tag}.png'), (ft.x * 0.5 + math.sin(a) * dist, -math.cos(a) * dist, H * 0.10), (ft.x * 0.5, 0, H * 0.04), lens=60, w=800, h=600)
        for o in list(bpy.data.objects):
            if o.type in ('MESH', 'ARMATURE', 'EMPTY'): bpy.data.objects.remove(o, do_unlink=True)
print('RENDERED')
