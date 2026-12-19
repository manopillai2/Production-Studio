# ep 62 quality-gate stills (CAST-05): new assets BESIDE the best existing characters, true scale, white light.
# blender -b --python lineup62.py -- <cast dir> <ep60 cast dir> <out dir> [set names]
import bpy, sys, os, math
from mathutils import Vector
a = sys.argv[sys.argv.index('--') + 1:]; CAST, E60, OUT = a[0], a[1], a[2]; ONLY = a[3].split(',') if len(a) > 3 else None
P = lambda n: os.path.join(CAST, n + '.glb')
SETS = {
 # name: (items [(glb, x, yaw_deg)], target (x,y,z), cam distance, cam dir, lens, w, h)
 'people_front': ([(P('ama'), -1.1, 0), (P('pip'), -0.55, 0), (P('nico'), 0.0, 0), (P('teo62'), 0.55, 0), (P('macdonald'), 1.25, 0), (os.path.join(E60, 'bea.glb'), 2.0, 0)], (0.45, 0, 0.85), 5.3, (0, -1, 0.05), 50, 1400, 700),
 'macdonald_vs_bea_close': ([(P('macdonald'), -0.35, 0), (os.path.join(E60, 'bea.glb'), 0.35, 0)], (0, 0, 1.28), 1.5, (0, -1, 0.02), 85, 900, 600),
 'macdonald_kids_close': ([(P('macdonald'), -0.5, 20), (P('teo62'), 0.15, -20), (P('nico'), 0.65, -25)], (0.1, 0, 0.75), 2.6, (0, -1, 0.1), 60, 900, 700),
 'calf_cow_close': ([(P('cow61'), 0.0, 35), (P('calf62'), 1.25, 35)], (0.7, -0.2, 0.7), 4.4, (0, -1, 0.12), 50, 1000, 700),
 'piglets_biscuit_close': ([(P('biscuit'), -0.35, 35), (P('piglet_rosie62'), 0.15, 35), (P('piglet_dot62'), 0.6, 35)], (0.12, -0.1, 0.2), 1.9, (0, -1, 0.15), 50, 1000, 650),
 'foal_cow_close': ([(P('cow61'), -0.2, 35), (P('foal_ginger62'), 1.5, 35), (P('foal_pebble62'), 2.4, 35)], (1.1, -0.1, 0.7), 6.0, (0, -1, 0.1), 50, 1200, 700),
 'sheep_close': ([(P('lamb61'), -0.7, 35), (P('cloud62'), 0.0, 35), (P('ewe62'), 0.9, 35)], (0.1, 0, 0.35), 3.0, (0, -1, 0.12), 50, 1000, 650),
 'ducks_close': ([(P('biscuit'), -0.5, 25), (P('duck62_mama'), 0.05, 25), (P('duck62_duckling'), 0.4, 25), (P('duck62_duckling'), 0.62, 25), (P('duck62_duckling'), 0.84, 25)], (0.2, -0.05, 0.2), 2.0, (0, -1, 0.15), 50, 1100, 600),
 'patch_biscuit_face': ([(P('biscuit'), -0.2, 20), (P('patch'), 0.22, -20)], (0.0, -0.1, 0.33), 0.9, (0, -1, 0.05), 85, 900, 600),
 'all_animals': ([(P('cow61'), -2.2, 25), (P('calf62'), -0.7, 25), (P('foal_ginger62'), 0.8, 25), (P('foal_pebble62'), 1.9, 25), (P('ewe62'), 2.9, 25), (P('lamb61'), 3.7, 25), (P('cloud62'), 4.3, 25),
                 (P('piglet_rosie62'), 4.8, 25), (P('piglet_dot62'), 5.2, 25), (P('patch'), 5.65, 25), (P('biscuit'), 6.1, 25), (P('duck62_mama'), 6.5, 25), (P('duck62_duckling'), 6.8, 25)], (2.2, 0, 0.55), 11.5, (0, -1, 0.12), 50, 1600, 600),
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
