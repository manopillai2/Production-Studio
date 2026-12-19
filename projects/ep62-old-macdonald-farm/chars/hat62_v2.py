# ep 62 props: red ball, grass tuft, straw hat (the hat is cut out of macdonald.glb). Static meshes (no rig).
# blender -b --python-exit-code 1 --python props62.py -- <cast dir>
import bpy, bmesh, sys, os, math, json, random
from mathutils import Vector, Matrix
import numpy as np
OUT = sys.argv[sys.argv.index('--') + 1]
def reset(): bpy.ops.wm.read_factory_settings(use_empty=True)
def flat(name, hexcol, rough=0.5):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    c = [int(hexcol[i:i + 2], 16) / 255 for i in (1, 3, 5)]; b.inputs['Base Color'].default_value = (*[x ** 2.2 for x in c], 1)
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = 0.0; return m
def export(name, info):
    bpy.ops.object.select_all(action='SELECT')
    glb = os.path.join(OUT, name + '.glb')
    bpy.ops.export_scene.gltf(filepath=glb, export_format='GLB', export_animations=False, export_yup=True, export_image_format='JPEG', use_selection=True)
    info.update(name=name, bytes=os.path.getsize(glb), licence='Own geometry made by this project; no third-party assets.', builder='projects/ep62-old-macdonald-farm/chars/props62.py')
    json.dump(info, open(os.path.join(OUT, name + '.info.json'), 'w'), indent=1); print('BUILT', name, info)

# ---- straw hat: cut out of macdonald_v2.glb (the same mesh he wears), origin at the centre of the brim plane under the crown
reset()
bpy.ops.import_scene.gltf(filepath=os.path.join(OUT, 'macdonald_v2.glb'))
hat = next(o for o in bpy.data.objects if o.name.startswith('m_hat'))
mw = hat.matrix_world.copy()
for o in list(bpy.data.objects):
    if o is not hat: bpy.data.objects.remove(o, do_unlink=True)
hat.parent = None; hat.matrix_world = mw
for md in list(hat.modifiers): hat.modifiers.remove(md)
hat.vertex_groups.clear()
for v in hat.data.vertices: v.co = mw @ v.co
hat.matrix_world = Matrix.Identity(4)
z0 = min(v.co.z for v in hat.data.vertices)
cx = sum(v.co.x for v in hat.data.vertices) / len(hat.data.vertices); cy = sum(v.co.y for v in hat.data.vertices) / len(hat.data.vertices)
for v in hat.data.vertices: v.co = v.co - Vector((cx, cy, z0))
dims = [max(v.co[i] for v in hat.data.vertices) - min(v.co[i] for v in hat.data.vertices) for i in range(3)]
export('hat62_v2', {'size_xyz_blender': [round(d, 3) for d in dims], 'origin': 'centre of the brim plane (the crown rises above it, the brim edge droops 2.5 cm below)', 'note': 'same mesh as m_hat on macdonald_v2.glb; hold it by the brim edge'})
