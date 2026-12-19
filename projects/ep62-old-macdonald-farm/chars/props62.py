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

# ---- red ball: radius 0.09 (diameter 0.18), origin at the centre, a cream stripe band and a darker pole patch
reset()
bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=24, radius=0.09)
me = bpy.data.meshes.new('ball'); bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new('m_ball', me); bpy.context.scene.collection.objects.link(ob)
for p in me.polygons: p.use_smooth = True
red = flat('ballRed', '#d6303a', 0.38); cream = flat('ballStripe', '#fbf3e0', 0.45); me.materials.append(red); me.materials.append(cream)
for p in me.polygons:
    z = sum(me.vertices[i].co.z for i in p.vertices) / len(p.vertices)
    if abs(z) < 0.014 or (abs(z) > 0.052 and abs(z) < 0.060): p.material_index = 1
export('ball62', {'radius': 0.09, 'origin': 'centre', 'rests_on_ground_at_y': 0.09})

# ---- grass tuft: tall blades in a clump, origin at the base centre, 0.30 m high, 0.14 m wide, green gradient by vertex colour
reset(); rng = random.Random(62)
bm = bmesh.new(); col = bm.loops.layers.color.new('Col')
def blade(x, y, h, w, lean, ang):
    pts = []
    for i in range(5):
        t = i / 4; r = (lean * t * t); cx = x + math.cos(ang) * r; cy = y + math.sin(ang) * r; ww = w * (1 - t * 0.92)
        dx, dy = -math.sin(ang), math.cos(ang)
        pts.append((Vector((cx - dx * ww, cy - dy * ww, h * t)), Vector((cx + dx * ww, cy + dy * ww, h * t)), t))
    vs = [(bm.verts.new(a), bm.verts.new(b), t) for a, b, t in pts]
    for i in range(4):
        f = bm.faces.new((vs[i][0], vs[i][1], vs[i + 1][1], vs[i + 1][0]))
        for l in f.loops:
            t = vs[i][2] if l.vert in (vs[i][0], vs[i][1]) else vs[i + 1][2]
            g = [0.20 + 0.20 * t, 0.50 + 0.18 * t, 0.17 + 0.05 * t]; l[col] = (g[0] ** 2.2, g[1] ** 2.2, g[2] ** 2.2, 1)
for k in range(46):
    a = rng.uniform(0, math.tau); r = rng.uniform(0.0, 0.05) ** 1.0
    blade(math.cos(a) * r, math.sin(a) * r, rng.uniform(0.20, 0.32), rng.uniform(0.006, 0.010), rng.uniform(0.03, 0.10), a + rng.uniform(-0.4, 0.4))
me = bpy.data.meshes.new('tuft'); bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new('m_tuft', me); bpy.context.scene.collection.objects.link(ob)
m = bpy.data.materials.new('tuftGreen'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
vc = nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'; nt.links.new(vc.outputs['Color'], b.inputs['Base Color']); b.inputs['Roughness'].default_value = 0.7
m.use_backface_culling = False
me.materials.append(m)
export('tuft62', {'height': 0.32, 'width': 0.14, 'origin': 'base centre (ground of the tall-grass clump TG)', 'note': 'scale y/z down on the bites (26.6 half, 28.2 gone); two-sided blades'})

# ---- straw hat: cut out of macdonald.glb (the same mesh he wears), origin at the centre of the brim plane under the crown
reset()
bpy.ops.import_scene.gltf(filepath=os.path.join(OUT, 'macdonald.glb'))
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
export('hat62', {'size_xyz_blender': [round(d, 3) for d in dims], 'origin': 'centre of the brim plane (the crown rises above it, the brim edge droops 2.5 cm below)', 'note': 'same mesh as m_hat on macdonald.glb; hold it by the brim edge'})
