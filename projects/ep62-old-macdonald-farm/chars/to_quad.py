# Older farm models (RearThigh/Shin/Can/Hoof rig) -> the Jingle Quad bone names, so they walk on the horse's leg cycle. Duck: yellow, smoothed.
# blender -b --python to_quad.py -- <media_dir> <out_dir>
import bpy, sys, os
media, out = sys.argv[sys.argv.index('--') + 1:][:2]
LIST = {'cow': 'episode-62-cast/cow61.glb', 'sheep': 'episode-63-cast/sheep63_white.glb', 'lamb': 'episode-62-cast/lamb62_v3.glb',
        'rosie': 'episode-62-cast/piglet_rosie62_v2.glb', 'dot': 'episode-62-cast/piglet_dot62_v2.glb'}
DUCK = {'duck_yellow_mama': 'episode-62-cast/duck62_mama_v2.glb', 'duck_yellow_duckling': 'episode-62-cast/duck62_duckling_v2.glb'}
def load(f):
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=os.path.join(media, f))
    return [o for o in bpy.context.scene.objects if o.type == 'MESH' and not o.name.lower().startswith('icosphere')]
def save(name):
    for o in list(bpy.context.scene.objects):
        if o.type == 'MESH' and o.name.lower().startswith('icosphere'): bpy.data.objects.remove(o)
    bpy.ops.export_scene.gltf(filepath=os.path.join(out, name + '.glb'), export_format='GLB', export_animations=False)
for name, f in LIST.items():
    meshes = load(f); arm = next(o for o in bpy.context.scene.objects if o.type == 'ARMATURE')
    have = set(arm.data.bones.keys()); merge = []; ren = {}
    for s in 'LR':
        for drop, keep in ((f'FrontLo{s}', f'FrontUp{s}'), (f'RearShin{s}', f'RearThigh{s}')):
            if drop in have and keep in have: merge.append((drop, keep))
        ren.update({f'FrontUp{s}': f'FrontLeg{s}', f'FrontCan{s}': f'FrontLwr{s}', f'FrontHoof{s}': f'FrontPaw{s}', f'RearThigh{s}': f'RearUpr{s}', f'RearCan{s}': f'RearLwr{s}', f'RearHoof{s}': f'RearPaw{s}'})
    for m in meshes:
        for drop, keep in merge:
            a, b = m.vertex_groups.get(drop), m.vertex_groups.get(keep)
            if not a: continue
            b = b or m.vertex_groups.new(name=keep)
            for v in m.data.vertices:
                for g in v.groups:
                    if g.group == a.index and g.weight > 0: b.add([v.index], g.weight, 'ADD')
            m.vertex_groups.remove(a)
    bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode='EDIT'); E = arm.data.edit_bones
    for drop, keep in merge:
        for c in list(E[drop].children): c.use_connect = False; c.parent = E[keep]
        E.remove(E[drop])
    bpy.ops.object.mode_set(mode='OBJECT')
    for old, new in ren.items():
        if old in arm.data.bones:
            arm.data.bones[old].name = new
            for m in meshes:
                g = m.vertex_groups.get(old)
                if g: g.name = new
    zs = [(m.matrix_world @ v.co).z for m in meshes for v in m.data.vertices]
    print('MODEL', name, 'height', round(max(zs) - min(zs), 3), sorted(arm.data.bones.keys())[:6])
    save(name)
def yellow(c):
    r, g, b = c[0], c[1], c[2]
    if min(r, g, b) > 0.35 and max(r, g, b) - min(r, g, b) < 0.25:
        k = max(r, g, b); return (min(1, k * 1.12), k * 0.74, k * 0.05)
    return (r, g, b)
for name, f in DUCK.items():
    meshes = load(f)
    for m in meshes:
        for attr in m.data.color_attributes:
            for d in attr.data:
                d.color = (*yellow(d.color), d.color[3])
        for mat in m.data.materials:
            if not mat or not mat.use_nodes: continue
            for n in mat.node_tree.nodes:
                if n.type == 'BSDF_PRINCIPLED' and not n.inputs['Base Color'].is_linked:
                    c = n.inputs['Base Color'].default_value; y = yellow(c); c[0], c[1], c[2] = y
                if n.type == 'TEX_IMAGE' and n.image:
                    px = list(n.image.pixels)
                    for i in range(0, len(px), 4): px[i], px[i + 1], px[i + 2] = yellow(px[i:i + 3])
                    n.image.pixels = px; n.image.pack()
        # smooth the scale bumps (the mesh has shape keys, so no modifier): move basis and every key by the same delta
        # weld by position while smoothing: the glTF mesh is split at its seams, and smoothing the halves apart opened dark cracks
        me = m.data; key = {}; gid = []
        for v in me.vertices: gid.append(key.setdefault((round(v.co.x, 4), round(v.co.y, 4), round(v.co.z, 4)), len(key)))
        co = [None] * len(key)
        for v in me.vertices: co[gid[v.index]] = v.co.copy()
        nb = [set() for _ in key]
        for e in me.edges:
            i, j = gid[e.vertices[0]], gid[e.vertices[1]]
            if i != j: nb[i].add(j); nb[j].add(i)
        new = [c.copy() for c in co]
        for it in range(6):
            new = [c.lerp(sum((new[j] for j in nb[i]), c * 0) / len(nb[i]), 0.5) if nb[i] else c for i, c in enumerate(new)]
        if me.shape_keys:
            for kb in me.shape_keys.key_blocks:
                for v in me.vertices: kb.data[v.index].co = kb.data[v.index].co + (new[gid[v.index]] - co[gid[v.index]])
        for v in me.vertices: v.co = new[gid[v.index]]
    save(name)
