# Check renders of a pet GLB: blender -b --python render_check.py -- <glb> <outPrefix> [pose]
# Writes <outPrefix>-front.png, -q34.png, -side.png, -head.png, -back.png (and -sit.png, -lie.png with pose)
import bpy, sys, math
from mathutils import Vector
args = sys.argv[sys.argv.index('--') + 1:]
glb, out = args[0], args[1]
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
bpy.ops.import_scene.gltf(filepath=glb)
meshes = [o for o in bpy.data.objects if o.type == 'MESH']
rig = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
sc = bpy.context.scene
engines = {e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items}
sc.render.engine = 'BLENDER_EEVEE' if 'BLENDER_EEVEE' in engines else 'BLENDER_EEVEE_NEXT'
sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True
bg = sc.world.node_tree.nodes['Background']; bg.inputs[0].default_value = (0.62, 0.66, 0.74, 1); bg.inputs[1].default_value = 1.0
for rot, e in (((50, 0, 35), 3.0), ((70, 0, -60), 1.4), ((60, 0, 180), 0.8)):
    l = bpy.data.lights.new('s', 'SUN'); l.energy = e; o = bpy.data.objects.new('s', l)
    o.rotation_euler = [math.radians(a) for a in rot]; sc.collection.objects.link(o)
# ground
bpy.ops.mesh.primitive_plane_add(size=6); g = bpy.context.object
gm = bpy.data.materials.new('g'); gm.use_nodes = True; gm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.85, 0.87, 0.9, 1)
g.data.materials.append(gm)
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
cam.lens = 70
bpy.context.view_layer.update()
pts = [o.matrix_world @ Vector(c) for o in meshes for c in o.bound_box]
top = max(p.z for p in pts); cx = sum(p.x for p in pts) / len(pts); cy = sum(p.y for p in pts) / len(pts)
H = top
def look(loc, target):
    co.location = loc; d = Vector(target) - Vector(loc)
    co.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
def shoot(name, loc, target, w=1000, h=800, lens=70):
    cam.lens = lens; look(loc, target)
    sc.render.resolution_x = w; sc.render.resolution_y = h; sc.render.filepath = f'{out}-{name}.png'
    bpy.ops.render.render(write_still=True)
c = Vector((cx, cy, H * 0.45)); D = 3.2
# model faces -Y in Blender (front = -Y)
shoot('front', (cx, -D, H * 0.5), c)
shoot('q34', (cx + D * 0.62, -D * 0.78, H * 0.75), c)
shoot('side', (cx + D, cy, H * 0.5), c)
shoot('back', (cx - D * 0.5, D * 0.9, H * 0.7), c)
tl = rig.matrix_world @ rig.pose.bones['Head'].tail
hc = Vector((tl.x, tl.y, tl.z - 0.225 * H)); print('HEAD', tuple(hc), 'H', H)
shoot('head', (hc.x, hc.y - 0.62, hc.z + 0.02), hc, 900, 800, 60)
shoot('head34', (hc.x + 0.40, hc.y - 0.50, hc.z + 0.08), hc, 900, 800, 60)
shoot('headside', (hc.x + 0.62, hc.y, hc.z), hc, 900, 800, 60)
if 'pose' in args:
    def pose(d):
        for pb in rig.pose.bones:
            pb.rotation_mode = 'XYZ'; pb.rotation_euler = (0, 0, 0)
        for n, r in d.items(): rig.pose.bones[n].rotation_euler = r
        bpy.context.view_layer.update()
    sit = {}
    for s in 'LR':
        sit[f'FrontLeg{s}'] = (0.42, 0, 0); sit[f'RearUpr{s}'] = (-0.85, 0, 0); sit[f'RearLwr{s}'] = (1.35, 0, 0); sit[f'RearPaw{s}'] = (-0.1, 0, 0)
    sit['Neck'] = (0.3, 0, 0); rig.rotation_mode = 'XYZ'
    pose(sit); rig.rotation_euler = (-0.42, 0, 0)
    shoot('sit', (cx + D * 0.62, -D * 0.78, H * 0.75), c)
    lie = {}
    for s in 'LR':
        lie[f'FrontLeg{s}'] = (-1.25, 0, 0); lie[f'FrontLwr{s}'] = (-0.25, 0, 0); lie[f'RearUpr{s}'] = (-1.3, 0, 0); lie[f'RearLwr{s}'] = (0.5, 0, 0); lie[f'RearPaw{s}'] = (-0.4, 0, 0)
    pose(lie); rig.rotation_euler = (0, 0, 0)
    shoot('lie', (cx + D * 0.62, -D * 0.78, H * 0.6), (cx, cy, H * 0.3))
