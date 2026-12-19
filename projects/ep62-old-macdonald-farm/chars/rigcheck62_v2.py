# Rig sanity of the new GLBs: vertices without weights, shape keys, and for EVERY bone: rotate it 30 degrees and measure how many vertices move > 2 mm (0 = unweighted bone).
# blender -b --python rigcheck62.py -- <cast dir> <out.json>
import bpy, sys, os, json, math
from mathutils import Vector
a = sys.argv[sys.argv.index('--') + 1:]; SRC, OUT = a[0], a[1]
NAMES = ['macdonald_v2','ama_v2','pip_v2','nico_v2','teo_v2','granny62_driver','duck62_mama_v2','duck62_duckling_v2','piglet_rosie62_v2','piglet_dot62_v2','foal_ginger62_v2','foal_pebble62_v2','calf62_v2','ewe62_v2','cloud62_v2']
res = {}
for name in NAMES:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=os.path.join(SRC, name + '.glb'))
    rig = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
    meshes = [o for o in bpy.data.objects if o.type == 'MESH' and not o.name.startswith('Icosphere') and any(m.type == 'ARMATURE' for m in o.modifiers)]
    nov = 0; tot = 0
    for o in meshes:
        for v in o.data.vertices:
            tot += 1
            if not [g for g in v.groups if g.weight > 1e-4]: nov += 1
    def positions():
        dg = bpy.context.evaluated_depsgraph_get(); out = []
        for o in meshes:
            e = o.evaluated_get(dg); me = e.to_mesh(); out += [e.matrix_world @ v.co for v in me.vertices]; e.to_mesh_clear()
        return out
    bpy.context.view_layer.update(); base = positions(); moved = {}
    for pb in rig.pose.bones:
        pb.rotation_mode = 'XYZ'; pb.rotation_euler = (math.radians(30), 0, 0); bpy.context.view_layer.update()
        cur = positions(); moved[pb.name] = sum(1 for p, q in zip(base, cur) if (p - q).length > 0.002)
        pb.rotation_euler = (0, 0, 0); bpy.context.view_layer.update()
    keys = sorted({k.name for o in meshes if o.data.shape_keys for k in o.data.shape_keys.key_blocks[1:]})
    res[name] = {'vertices': tot, 'unweighted_vertices': nov, 'shape_keys': keys, 'bones_moving_vertices': moved, 'dead_bones': [b for b, n in moved.items() if n == 0 and b != 'Root']}
    print('RIG', name, 'verts', tot, 'unweighted', nov, 'keys', keys, 'dead', res[name]['dead_bones'])
json.dump(res, open(OUT, 'w'), indent=1)
