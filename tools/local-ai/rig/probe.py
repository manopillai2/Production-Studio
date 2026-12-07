import bpy, sys, numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True)
src = sys.argv[sys.argv.index('--')+1]
bpy.ops.import_scene.gltf(filepath=src)
objs = [o for o in bpy.data.objects if o.type == 'MESH']
print('meshes', [(o.name, len(o.data.vertices), len(o.data.polygons), [m.name for m in o.data.materials]) for o in objs])
o = objs[0]; mw = o.matrix_world
v = np.array([mw @ vv.co for vv in o.data.vertices])
mn, mx = v.min(0), v.max(0); print('bbox min', mn.round(3), 'max', mx.round(3), 'size', (mx-mn).round(3))
H = mx[2]-mn[2]
print('Z up. Slices (fraction of height: x-extent (lateral), y-extent (depth), count)')
for f in np.arange(0.0, 1.0, 0.05):
    m = (v[:,2] >= mn[2]+f*H) & (v[:,2] < mn[2]+(f+0.05)*H)
    if m.sum() == 0: continue
    s = v[m]
    # lateral clusters: gaps in x
    xs = np.sort(s[:,0]); gaps = np.where(np.diff(xs) > 0.02*H)[0]
    cl = np.split(xs, gaps+1)
    print(f'{f:.2f}', 'x', [(round(c.min(),3), round(c.max(),3)) for c in cl], 'y', (round(s[:,1].min(),3), round(s[:,1].max(),3)), len(s))
