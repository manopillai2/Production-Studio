# blender -b --python render_gl.py -- <glb> <outPrefix> then cam specs "name:lx,ly,lz:tx,ty,tz:lens" ...
import bpy, sys, math
from mathutils import Vector
argv = sys.argv[sys.argv.index('--') + 1:]
glb, prefix, cams = argv[0], argv[1], argv[2:]
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
bpy.ops.import_scene.gltf(filepath=glb)
sc = bpy.context.scene
sc.render.engine = 'BLENDER_EEVEE' if 'BLENDER_EEVEE' in {e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items} else 'BLENDER_EEVEE_NEXT'
sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True
bg = sc.world.node_tree.nodes['Background']; bg.inputs[0].default_value = (0.8, 0.82, 0.86, 1); bg.inputs[1].default_value = 1.0
def sun(rot, e):
    l = bpy.data.lights.new('s', 'SUN'); l.energy = e; o = bpy.data.objects.new('s', l); o.rotation_euler = [math.radians(a) for a in rot]; sc.collection.objects.link(o)
sun((50, 0, 25), 3.0); sun((70, 0, -60), 1.2); sun((60, 0, 160), 0.8)
# ground
bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, 0)); g = bpy.context.active_object
m = bpy.data.materials.new('g'); m.use_nodes = True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.9, 0.92, 0.95, 1); g.data.materials.append(m)
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
for spec in cams:
    name, loc, tgt, lens = spec.split(':')
    # three.js frame (x,y up,z) -> blender glb import (x, -z, y)
    def conv(s): x, y, z = [float(v) for v in s.split(',')]; return Vector((x, -z, y))
    L, T = conv(loc), conv(tgt)
    co.location = L; co.rotation_euler = (T - L).to_track_quat('-Z', 'Y').to_euler(); cam.lens = float(lens)
    sc.render.resolution_x, sc.render.resolution_y = 1100, 800; sc.render.filepath = prefix + name + '.png'; bpy.ops.render.render(write_still=True)
print('RENDERED')
