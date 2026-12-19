# ep 62 v2 pig mud layers: separate skinned shells on the piglet rig the stage fades in per pig.
# blender -b --python mud62_v2.py -- <cast dir> [piglet_rosie piglet_dot]
# Output piglet_<id>_mud62_v2.glb: armature + two skinned meshes (same bones/weights as the pig):
#   m_mud_legs  = muddy lower legs (all four, to the knee/hock), belly splash and hoof clods (always on after the first wallow touch; fade 0..1)
#   m_mud_roll  = coat of wet mud over the flanks, back, shoulders, ears and snout-sides (fade in over the roll 69.4-71.8 s for Rosie)
# Each shell is 4-5 mm outside the pig skin (the patchiness comes from noise-cut faces, so no alpha needed; a stage fade can scale opacity or reveal by 'reveal' vertex colour 0..1 on COLOR_0)
import bpy, bmesh, sys, os, json, math
import numpy as np
from mathutils import Vector, noise
a = sys.argv[sys.argv.index('--') + 1:]; OUT = a[0]; KINDS = a[1:] or ['piglet_rosie', 'piglet_dot']
def srgb(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]; return [x ** 2.2 for x in c]
for kind in KINDS:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=os.path.join(OUT, kind + '62_v2.glb'))
    for o in list(bpy.data.objects):
        if o.name.startswith('Icosphere'): bpy.data.objects.remove(o, do_unlink=True)
    body = next(o for o in bpy.data.objects if o.type == 'MESH'); rig = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
    me = body.data
    for k in list(me.shape_keys.key_blocks if me.shape_keys else []): pass
    bpy.context.view_layer.objects.active = body
    # eyes/lids are in the same mesh: keep only skin triangles (material 0 = coat) by dropping faces with other materials
    coat_idx = 0
    zs = [v.co.z for v in me.vertices]; zmax = max(zs)
    def make(name, keep_fn, col, reveal_fn, off):
        bm = bmesh.new(); bm.from_mesh(me)
        bm.verts.ensure_lookup_table()
        for f in list(bm.faces):
            c = f.calc_center_median()
            if f.material_index != coat_idx or not keep_fn(c): bm.faces.remove(f)
        for v in list(bm.verts):
            if not v.link_faces: bm.verts.remove(v)
        bm.normal_update()
        for v in bm.verts: v.co += v.normal * off
        # shape keys are dropped: build from the basis mesh
        me2 = bpy.data.meshes.new(name); bm.to_mesh(me2); bm.free()
        ob = bpy.data.objects.new(name, me2); bpy.context.scene.collection.objects.link(ob)
        # copy weights: nearest original vertex
        from mathutils.kdtree import KDTree
        kd = KDTree(len(me.vertices)); [kd.insert(v.co, i) for i, v in enumerate(me.vertices)]; kd.balance()
        names = [g.name for g in body.vertex_groups]
        for n in names: ob.vertex_groups.new(name=n)
        ca = me2.color_attributes.new('COLOR_0', 'FLOAT_COLOR', 'POINT')
        for v in me2.vertices:
            _, i, _ = kd.find(v.co)
            for g in me.vertices[i].groups:
                ob.vertex_groups[g.group].add([v.index], g.weight, 'REPLACE')
            r = reveal_fn(v.co); ca.data[v.index].color = (r, r, r, 1.0)
        for p in me2.polygons: p.use_smooth = True
        m = bpy.data.materials.new(name + 'Mat'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
        b.inputs['Base Color'].default_value = (*srgb(col), 1); b.inputs['Roughness'].default_value = 0.30; b.inputs['Metallic'].default_value = 0.0
        me2.materials.append(m)
        mod = ob.modifiers.new('Armature', 'ARMATURE'); mod.object = rig; ob.parent = rig
        return ob
    def nz(p, s, seed): return (noise.noise(Vector((p.x * s + seed, p.y * s, p.z * s))) + 1) / 2
    legs_h = 0.40 * zmax    # hock/knee height
    def legs_keep(c): return (c.z < legs_h * (0.80 + 0.5 * nz(c, 38, 3)) or (c.z < 0.55 * zmax and abs(c.x) < 0.045 and nz(c, 30, 9) > 0.55))
    def legs_rev(p): return float(np.clip(1 - p.z / (legs_h * 1.4), 0.25, 1.0))
    def roll_keep(c): return (c.z > legs_h * 0.55 and nz(c, 22, 5) > 0.30 + 0.25 * (c.z / zmax))
    def roll_rev(p): return float(np.clip(0.2 + 1.6 * (nz(p, 14, 2) - 0.4) + 0.4 * (1 - p.z / zmax), 0, 1))
    legs = make('m_mud_legs', legs_keep, '#5e4a3c', legs_rev, 0.004)
    roll = make('m_mud_roll', roll_keep, '#6f5d4c', roll_rev, 0.0055)
    bpy.data.objects.remove(body, do_unlink=True)
    bpy.ops.object.select_all(action='SELECT')
    glb = os.path.join(OUT, kind + '_mud62_v2.glb')
    bpy.ops.export_scene.gltf(filepath=glb, export_format='GLB', export_skins=True, export_animations=False, export_yup=True, export_image_format='JPEG', use_selection=True, export_vertex_color='ACTIVE' if False else 'MATERIAL')
    info = {'name': kind + '_mud62_v2', 'meshes': ['m_mud_legs', 'm_mud_roll'], 'triangles': {'legs': len(legs.data.polygons), 'roll': len(roll.data.polygons)}, 'bytes': os.path.getsize(glb), 'rig': 'same bones as ' + kind + '62_v2.glb (skinned copy, load as a second skinned mesh bound to the pig skeleton)', 'offset_mm': {'legs': 4, 'roll': 5.5}}
    json.dump(info, open(os.path.join(OUT, kind + '_mud62_v2.info.json'), 'w'), indent=1); print('BUILT', info)
