import bpy, sys, numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True)
a = sys.argv[sys.argv.index('--')+1:]; src, out = a[0], a[1]
bpy.ops.import_scene.gltf(filepath=src)
o = [o for o in bpy.data.objects if o.type == 'MESH'][0]; mw = o.matrix_world
np.save(out, np.array([mw @ v.co for v in o.data.vertices], dtype=np.float32))
