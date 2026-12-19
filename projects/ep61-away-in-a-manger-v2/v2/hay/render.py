# v2e-hay: EEVEE stills of the hay-bale bed alone (white light), from PLYs written by bed-alone.mjs
import bpy, sys, os, math
argv = sys.argv[sys.argv.index('--') + 1:]; src = os.path.abspath(argv[0]); out = os.path.abspath(argv[1]); tag = argv[2] if len(argv) > 2 else 'v1'
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.render.engine = 'BLENDER_EEVEE' if 'BLENDER_EEVEE' in [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items] else 'BLENDER_EEVEE_NEXT'
sc.render.resolution_x, sc.render.resolution_y = 1280, 720; sc.view_settings.view_transform = 'Standard'
try: sc.eevee.use_shadows = True
except Exception: pass
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (0.82, 0.84, 0.88, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 0.55
def mat(name, rough=0.92, sss=False):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; a = nt.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Col'
    nt.links.new(a.outputs['Color'], b.inputs['Base Color']); b.inputs['Roughness'].default_value = rough; return m
for f in sorted(os.listdir(src)):
    if not f.endswith('.ply'): continue
    bpy.ops.wm.ply_import(filepath=os.path.join(src, f)); o = bpy.context.selected_objects[0]; o.name = f[:-4]
    if o.data.color_attributes: o.data.color_attributes[0].name = 'Col'
    o.data.materials.append(mat('m_' + o.name, 0.97 if 'blanket' not in o.name else 0.9))
# floor (stable straw-earth)
bpy.ops.mesh.primitive_plane_add(size=6, location=(0, 6.3, 0.004)); fl = bpy.context.object; fm = bpy.data.materials.new('floor'); fm.use_nodes = True; fm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.62, 0.55, 0.45, 1); fl.data.materials.append(fm)
bpy.ops.mesh.primitive_plane_add(size=6, location=(0, 8.6, 1.5), rotation=(math.pi / 2, 0, 0)); wl = bpy.context.object; wm = bpy.data.materials.new('wall'); wm.use_nodes = True; wm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.78, 0.74, 0.68, 1); wl.data.materials.append(wm)
# white light: key sun from the front-left, soft fill area
bpy.ops.object.light_add(type='SUN', location=(0, 0, 5), rotation=(math.radians(50), 0, math.radians(-30))); bpy.context.object.data.energy = 3.2; bpy.context.object.data.color = (1, 0.99, 0.97); bpy.context.object.data.angle = math.radians(8)
bpy.ops.object.light_add(type='AREA', location=(1.2, 4.6, 1.8)); a = bpy.context.object; a.data.energy = 120; a.data.size = 2; a.rotation_euler = (math.radians(60), 0, math.radians(150))
tgt = bpy.data.objects.new('tgt', None); sc.collection.objects.link(tgt)
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
tr = co.constraints.new('TRACK_TO'); tr.target = tgt; tr.track_axis = 'TRACK_NEGATIVE_Z'; tr.up_axis = 'UP_Y'
# three (x, y, z) -> blender (x, -z, y)
shots = { '34': ((1.25, 4.85, 1.35), (0.0, 6.3, 0.45), 38), 'front': ((0.05, 4.95, 0.95), (-0.05, 6.3, 0.52), 40), 'close': ((-0.05, 5.55, 1.18), (-0.12, 6.34, 0.68), 45), 'top': ((-0.1, 5.9, 1.9), (-0.12, 6.34, 0.68), 40) }
for k, (p, t, fov) in shots.items():
    co.location = p; tgt.location = t; cam.angle = math.radians(fov); sc.render.filepath = os.path.join(out, f'haybed_{tag}_{k}.png'); bpy.ops.render.render(write_still=True)
