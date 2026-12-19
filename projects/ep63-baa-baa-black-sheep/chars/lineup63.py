# ep 62 quality-gate stills (CAST-05): new assets BESIDE the best existing characters, true scale, white light.
# blender -b --python lineup62.py -- <cast dir> <ep60 cast dir> <out dir> [set names]
import bpy, sys, os, math
from mathutils import Vector
a = sys.argv[sys.argv.index('--') + 1:]; CAST, E60, OUT = a[0], a[1], a[2]; ONLY = a[3].split(',') if len(a) > 3 else None
P = lambda n: os.path.join(CAST, n + '.glb')
E62 = os.path.join(os.path.dirname(CAST), 'episode-62-cast'); E61 = os.path.join(os.path.dirname(CAST), 'episode-61-cast')
Q = lambda n: os.path.join(E62, n + '.glb')
SETS = {
 # name: (items [(glb, x, yaw_deg[, y, z, pitch_deg])], target (x,y,z), cam distance, cam dir, lens, w, h)
 'people_front': ([(P('teo63'), -1.35, 0), (P('teo63_hat'), -0.85, 0), (P('ama63'), -0.3, 0), (P('ama63_hat'), 0.3, 0), (P('nico63'), 0.85, 0), (P('nico63_hat'), 1.4, 0), (P('granny63'), 2.0, 0), (os.path.join(E60, 'bea.glb'), 2.7, 0)], (0.65, 0, 0.78), 5.8, (0, -1, 0.05), 50, 1600, 700),
 'granny_vs_bea_close': ([(P('granny63'), -0.3, 0), (os.path.join(E60, 'bea.glb'), 0.35, 0)], (0, 0, 1.05), 1.6, (0, -1, 0.02), 85, 900, 600),
 'kids_close': ([(P('teo63_hat'), -0.55, 18), (P('ama63_hat'), 0.0, 0), (P('nico63_hat'), 0.55, -18)], (0.0, 0, 0.78), 2.5, (0, -1, 0.1), 60, 1000, 700),
 'kids_bare_close': ([(P('teo63'), -0.55, 18), (P('ama63'), 0.0, 0), (P('nico63'), 0.55, -18)], (0.0, 0, 0.78), 2.5, (0, -1, 0.1), 60, 1000, 700),
 'sheep_close': ([(Q('lamb61') if False else os.path.join(E61, 'lamb61.glb'), -0.9, 35), (Q('ewe62'), -0.1, 35), (P('sheep63'), 0.8, 35), (P('sheep63_white'), 1.6, 35)], (0.35, 0, 0.35), 3.4, (0, -1, 0.12), 50, 1100, 650),
 'sheep_teo': ([(P('sheep63'), -0.45, 60), (P('teo63_hat'), 0.35, -60)], (0.0, 0, 0.45), 2.4, (0, -1, 0.1), 50, 1000, 650),
 'small_animals': ([(P('teo63'), -0.7, 20), (P('sheep63'), -0.05, 25), (P('bunny63'), 0.55, 25), (P('teddy63'), 0.9, 25), (os.path.join(E61, 'lamb61.glb'), 1.3, 25)], (0.3, 0, 0.3), 3.0, (0, -1, 0.12), 50, 1100, 600),
 'bunny_teddy_close': ([(P('bunny63'), -0.12, 25), (P('teddy63'), 0.15, -25)], (0.0, 0, 0.17), 0.95, (0, -1, 0.1), 60, 900, 600),
 'hats_fit': ([(P('teddy63'), -0.6, 0), (P('hat63_yellow_teddy'), -0.6, 0, 0.0, 0.245, 0), (P('sheep63'), 0.0, 0), (P('hat63_yellow_sheep'), 0.0, 0, -0.21, 0.55, -8),
               (P('bunny63'), 0.6, 0), (P('hat63_yellow_bunny'), 0.6, 0, -0.12, 0.155, -12)], (0.0, 0, 0.35), 2.6, (0, -1, 0.12), 50, 1200, 650),
 'props': ([(P('hat63_red'), -0.9, 0), (P('hat63_blue'), -0.4, 0), (P('hat63_yellow'), 0.1, 0), (P('hatrail63'), 1.3, 0), (P('blanket63'), -0.1, 0, 0.9, 0.0, 0), (P('teo63'), 2.4, 0)], (0.7, 0.3, 0.3), 4.4, (0, -1, 0.35), 50, 1300, 700),
 'hat_on_teo': ([(P('teo63'), 0.0, 0), (P('hat63_red'), 0.0, 0, 0.0, 0.735, 0)], (0.0, 0, 0.8), 1.6, (0, -1, 0.05), 70, 800, 700),
}
for sname, (items, tgt, dist, cdir, lens, w, h) in SETS.items():
    if ONLY and sname not in ONLY: continue
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    for it in items:
        glb, x, yaw = it[0], it[1], it[2]
        before = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=glb)
        new = [o for o in bpy.data.objects if o not in before]
        for o in new:
            if o.name.startswith('Icosphere'): o.hide_render = True; o.hide_viewport = True
        ex = it[3:] if len(it) > 3 else (0.0, 0.0, 0.0)
        for o in new:
            if o.parent is None and not o.name.startswith('Icosphere'):
                o.location = (x, ex[0], ex[1]); o.rotation_euler = (math.radians(ex[2]), 0, math.radians(yaw))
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
