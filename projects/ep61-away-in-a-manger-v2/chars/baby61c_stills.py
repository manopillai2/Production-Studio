# v2e-baby: stills of baby61c.blend in white light. blender -b baby61c.blend --python baby61c_stills.py -- <out dir> [quick]
import bpy, sys, math, os
from mathutils import Vector
OUT = sys.argv[sys.argv.index('--') + 1]; QUICK = 'quick' in sys.argv
sc = bpy.context.scene
try: sc.render.engine = 'BLENDER_EEVEE'
except Exception: sc.render.engine = 'BLENDER_EEVEE_NEXT'
sc.render.resolution_x, sc.render.resolution_y = (800, 600)
sc.view_settings.view_transform = 'Standard'
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.85, 0.85, 0.86, 1); w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.7
for rot, en in (((0.7, 0.15, 0.5), 3.2), ((1.1, -0.4, -2.2), 1.0)):
    l = bpy.data.lights.new('sun', 'SUN'); l.energy = en; l.color = (1, 1, 0.99); l.angle = 0.15; o = bpy.data.objects.new('sun', l); sc.collection.objects.link(o); o.rotation_euler = rot
# a hay-coloured ground under him
bpy.ops.mesh.primitive_plane_add(size=2, location=(0, 0, -0.002)); g = bpy.context.active_object
m = bpy.data.materials.new('g'); m.use_nodes = True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.72, 0.6, 0.38, 1); g.data.materials.append(m)
H = bpy.data.objects['Head']
h = bpy.data.objects['HandPeek']; th = 1.05; r = 0.088 * 0.86 + 0.035; h.location = (-0.065, -(math.sin(th) * r), 0.0818 + math.cos(th) * r * 0.93); h.rotation_euler = (th, 0, 0)
cam = bpy.data.cameras.new('c'); cam.lens = 70; co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
mo = bpy.data.objects['Mouth'].data.shape_keys.key_blocks
def expr(lids=0.0, roll=0.0, **keys):
    H.rotation_euler = (1.0 + roll, 0, 0)
    for n in ('EyelidL', 'EyelidR'): bpy.data.objects[n].rotation_euler = (-1.45 * lids, 0, 0)
    for k in ('smile', 'open', 'yawn', 'coo', 'pout'): mo[k].value = keys.get(k, 0.0)
def shot(name, loc, tgt, lens=70, up=None):
    cam.lens = lens; co.location = loc; d = Vector(tgt) - Vector(loc); co.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    if up:  # roll so that 'up' (world) points up in the picture
        from mathutils import Matrix
        f = d.normalized(); u = Vector(up); r_ = f.cross(u).normalized(); u = r_.cross(f)
        co.matrix_world = Matrix.Translation(Vector(loc)) @ Matrix((r_, u, -f)).transposed().to_4x4()
    sc.render.filepath = os.path.join(OUT, name); bpy.ops.render.render(write_still=True)
# blender frame: x along him (head at -x), -y = three +z (the side his face rolls to), z up
FACE_CAM = (-0.265, -0.40, 0.33); FACE_T = (-0.265, 0.0, 0.0704)
expr(0.0, smile=0.3); shot('c_34high.png', (0.45, -1.0, 0.95), (-0.05, 0.0, 0.07), 60)
shot('c_face_asleep.png', FACE_CAM, FACE_T, 85, (-1, 0, 0))
if not QUICK:
    expr(0.45, smile=1.0); shot('c_face_smile.png', FACE_CAM, FACE_T, 85, (-1, 0, 0))
    expr(0.0, yawn=0.85); shot('c_face_yawn.png', FACE_CAM, FACE_T, 85, (-1, 0, 0))
    expr(0.0, coo=0.7); shot('c_face_coo.png', FACE_CAM, FACE_T, 85, (-1, 0, 0))
    expr(0.0, smile=0.3); shot('c_side.png', (-0.02, -1.1, 0.12), (-0.05, 0.0, 0.07), 55)
    shot('c_top.png', (-0.05, -0.08, 1.0), (-0.05, 0.0, 0.07), 55)
