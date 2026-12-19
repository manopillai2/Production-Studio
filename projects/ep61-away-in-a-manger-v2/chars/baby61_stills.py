# v2b-baby: close stills of baby61.blend (white light). blender -b baby61.blend --python baby61_stills.py -- <out dir> [open]
import bpy, sys, math, os
from mathutils import Vector
OUT = sys.argv[sys.argv.index('--') + 1]; OPEN = 'open' in sys.argv
sc = bpy.context.scene
try: sc.render.engine = 'BLENDER_EEVEE'
except Exception: sc.render.engine = 'BLENDER_EEVEE_NEXT'
sc.render.resolution_x, sc.render.resolution_y = 900, 700
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.8, 0.8, 0.82, 1); w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.6
for rot, en in (((0.6, 0.2, 0.4), 3.0), ((1.0, -0.5, -2.0), 1.2)):
    l = bpy.data.lights.new('sun', 'SUN'); l.energy = en; l.color = (1, 1, 0.98); o = bpy.data.objects.new('sun', l); sc.collection.objects.link(o); o.rotation_euler = rot
# the roll of the head as on the stage (Manger58Baby neck.rotation.x = 1.0 about the body axis)
H = bpy.data.objects['Head']; H.rotation_euler = (1.0, 0, 0)
if OPEN:
    for n in ('EyelidL', 'EyelidR'): bpy.data.objects[n].rotation_euler = (math.radians(-80), 0, 0)
    m = bpy.data.objects['Mouth']; m.data.shape_keys.key_blocks['smile'].value = 1.0
h = bpy.data.objects['HandPeek']; th = 1.05; r = 0.088 * 0.86 + 0.04; h.location = (-0.065, -(math.sin(th) * r), 0.0818 + math.cos(th) * r * 0.93); h.rotation_euler = (th, 0, 0)
cam = bpy.data.cameras.new('c'); cam.lens = 70; co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
def shot(name, loc, tgt):
    co.location = loc; d = Vector(tgt) - Vector(loc); co.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    sc.render.filepath = os.path.join(OUT, name); bpy.ops.render.render(write_still=True)
tag = '_open' if OPEN else ''
shot('baby61_face%s.png' % tag, (-0.30, -0.32, 0.36), (-0.24, 0.0, 0.08))
shot('baby61_full%s.png' % tag, (0.25, -0.75, 0.65), (-0.03, 0.0, 0.07))
shot('baby61_top%s.png' % tag, (-0.05, -0.05, 0.95), (-0.05, 0.0, 0.07))
