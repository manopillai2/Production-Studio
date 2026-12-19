# ep 62 quality-gate stills (CAST-05): new assets BESIDE the best existing characters, true scale, white light.
# blender -b --python lineup62.py -- <cast dir> <ep60 cast dir> <out dir> [set names]
import bpy, sys, os, math
from mathutils import Vector
a = sys.argv[sys.argv.index('--') + 1:]; CAST, E60, OUT = a[0], a[1], a[2]; ONLY = a[3].split(',') if len(a) > 3 else None
P = lambda n: os.path.join(CAST, n + '.glb')
SETS = {
 'v3_calf_horses': ([(P('cow61'), 0.0, 35), (P('calf62_v3'), 1.3, 35), (P('foal_ginger62_v3'), 2.6, 35), (P('foal_pebble62_v3'), 3.8, 35)], (1.9, -0.2, 0.7), 7.0, (0, -1, 0.1), 50, 1400, 700),
 'v2_pigmud': ([(P('piglet_rosie_mud62_v2'), 0.0, 35), (P('piglet_dot62_v2'), 0.6, 35), (P('foal_ginger62_v2'), 1.8, 35)], (0.7, 0, 0.35), 3.2, (0, -1, 0.12), 50, 1200, 700),
 'v2_ducks': ([(P('duck62_mama_v2'), -0.15, 40), (P('duck62_duckling_v2'), 0.15, 40), (P('duck62_duckling_v2'), 0.32, 40), (P('duck62_mama_v2'), 0.6, 160)], (0.2, 0, 0.22), 1.5, (0.3, -1, 0.2), 50, 1200, 700),
 'v2_ducks_side': ([(P('duck62_mama_v2'), 0.0, 90)], (0, 0, 0.22), 1.3, (0, -1, 0.05), 55, 1000, 700),
 'v2_people_front': ([(P('ama_v2'), -1.1, 0), (P('pip_v2'), -0.55, 0), (P('nico_v2'), 0.0, 0), (P('teo_v2'), 0.55, 0), (P('macdonald_v2'), 1.25, 0)], (0.1, 0, 0.8), 4.6, (0, -1, 0.05), 50, 1400, 700),
 'v2_people_side': ([(P('ama_v2'), -1.1, 90), (P('pip_v2'), -0.55, 90), (P('nico_v2'), 0.0, 90), (P('teo_v2'), 0.55, 90), (P('macdonald_v2'), 1.25, 90)], (0.1, 0, 0.8), 4.6, (0, -1, 0.05), 50, 1400, 700),
 'v2_people_back': ([(P('ama_v2'), -1.1, 180), (P('pip_v2'), -0.55, 180), (P('nico_v2'), 0.0, 180), (P('teo_v2'), 0.55, 180), (P('macdonald_v2'), 1.25, 180)], (0.1, 0, 0.8), 4.6, (0, -1, 0.05), 50, 1400, 700),
 'v2_macd_head': ([(P('macdonald_v2'), 0.0, 25)], (0, 0, 1.42), 1.3, (0, -1, 0.05), 70, 900, 800),
 'v2_macd_legs': ([(P('macdonald_v2'), 0.0, 25)], (0, 0, 0.3), 1.4, (0, -1, 0.05), 60, 900, 700),
 'v2_kids_front_close': ([(P('ama_v2'), -0.6, 20), (P('pip_v2'), -0.2, 10), (P('nico_v2'), 0.2, -10), (P('teo_v2'), 0.6, -20)], (0, 0, 0.62), 2.4, (0, -1, 0.05), 60, 1400, 800),
}
for sname, (items, tgt, dist, cdir, lens, w, h) in SETS.items():
    if ONLY and sname not in ONLY: continue
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    for glb, x, yaw in items:
        before = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=glb)
        new = [o for o in bpy.data.objects if o not in before]
        for o in new:
            if o.name.startswith('Icosphere'): o.hide_render = True; o.hide_viewport = True
        for o in new:
            if o.parent is None and o.type == 'ARMATURE':
                o.location = (x, 0, 0); o.rotation_euler = (0, 0, math.radians(yaw))
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 24; sc.cycles.use_denoising = True
    sc.view_settings.view_transform = 'Standard'
    sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True
    bg = sc.world.node_tree.nodes['Background']; bg.inputs[0].default_value = (0.62, 0.68, 0.78, 1); bg.inputs[1].default_value = 0.9
    for rot, e in (((55, 0, 28), 2.0), ((65, 0, -50), 0.6), ((60, 0, 180), 0.5)):
        l = bpy.data.lights.new('s', 'SUN'); l.energy = e; l.angle = 0.3; o = bpy.data.objects.new('s', l); o.rotation_euler = [math.radians(v) for v in rot]; sc.collection.objects.link(o)
    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, -0.001))
    gm = bpy.data.materials.new('ground'); gm.use_nodes = True; gm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.40, 0.55, 0.30, 1); gm.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 1
    bpy.context.active_object.data.materials.append(gm)
    cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co; cam.lens = lens
    t = Vector(tgt); d = Vector(cdir).normalized()
    co.location = t + d * dist; co.rotation_euler = (t - co.location).to_track_quat('-Z', 'Y').to_euler()
    sc.render.resolution_x, sc.render.resolution_y = w, h
    sc.render.filepath = os.path.join(OUT, 'gate_' + sname + '.png'); bpy.ops.render.render(write_still=True)
    print('SET', sname)
