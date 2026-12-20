# Renders each farm animal GLB to a transparent 3/4 portrait (for the on-screen name badges).
# blender -b --python render_badges.py -- <cast_dir> <out_dir>
import bpy, sys, math, os
from mathutils import Vector
cast, out = sys.argv[sys.argv.index('--') + 1:][:2]
LIST = {'cow': 'j/cow.glb', 'duck': 'duck62_mama_v2.glb', 'pig': 'j/pig.glb', 'sheep': 'j/ewe.glb', 'horse': 'j/foal_ginger.glb', 'puppy': 'j/biscuit.glb'}
for name, f in LIST.items():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=os.path.join(cast, f))
    sc = bpy.context.scene
    pts = [o.matrix_world @ Vector(c) for o in sc.objects if o.type == 'MESH' and not o.name.lower().startswith('icosphere') for c in o.bound_box]
    lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts))); hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    mid = (lo + hi) / 2; size = max(hi - lo)
    cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = size * 1.18
    co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
    d = Vector((math.sin(math.radians(40)), -math.cos(math.radians(40)), 0.22)).normalized()
    co.location = mid + d * size * 5; co.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
    for ang, e in ((-30, 3.2), (70, 1.4)):
        l = bpy.data.lights.new('s', 'SUN'); l.energy = e; o = bpy.data.objects.new('s', l); sc.collection.objects.link(o); o.rotation_euler = (math.radians(50), 0, math.radians(ang))
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (1, 1, 1, 1); bg.inputs[1].default_value = 0.55
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'
    sc.render.resolution_x = sc.render.resolution_y = 420; sc.render.filepath = os.path.join(out, 'raw_' + name + '.png'); bpy.ops.render.render(write_still=True)
