"""Render contact sheets of library poses on the real mary.glb (Blender workbench, low resolution, front + side).
  node tools/motion/scripts/stills.mjs                      (pose data -> tools/motion/build/stills/*.json)
  blender -b --factory-startup --python tools/motion/scripts/render_stills.py -- [sheet ...] [--robe]
Output: tools/motion/library/stills/<sheet>.png  (top row front views, bottom row side views from the character's left).
The robe and tunic are hidden by default so legs and feet can be judged (--robe keeps them).
Poses are applied as world rotations from the node FK (glTF space), converted to Blender's Z-up armature space with a
per-bone rest correction, so the importer's own bone-axis choices do not matter.
"""
import bpy, sys, os, json, math
import numpy as np
from mathutils import Matrix, Quaternion, Vector

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
SRC = os.path.join(ROOT, 'tools', 'motion', 'build', 'stills'); OUT = os.path.join(ROOT, 'tools', 'motion', 'library', 'stills')
GLB = os.path.join(ROOT, 'storage', 'media', 'episode-58-cast', 'mary.glb')
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
ROBE = '--robe' in argv; want = [a for a in argv if not a.startswith('--')]
TW, TH = 300, 400

Cm = Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0)))  # glTF (x, y, z) -> Blender (x, -z, y)
def gq(q): return Quaternion((q[3], q[0], q[1], q[2])).to_matrix()  # x,y,z,w -> 3x3

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=GLB)
arm = [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]
for o in bpy.data.objects:
    if o.type == 'MESH' and (o.parent is None or (not ROBE and any(k in o.name for k in ('robe', 'tunic', 'Icosphere')))):
        o.hide_render = True
sc = bpy.context.scene
sc.render.engine = 'BLENDER_WORKBENCH'; sc.render.resolution_x = TW; sc.render.resolution_y = TH; sc.render.resolution_percentage = 100
sc.display.shading.light = 'STUDIO'; sc.display.shading.color_type = 'MATERIAL'; sc.display.shading.show_shadows = False
sc.display.shading.show_object_outline = True
sc.render.image_settings.file_format = 'PNG'
world = bpy.data.worlds.new('w'); sc.world = world; world.color = (0.92, 0.93, 0.95)
sc.display.shading.background_type = 'WORLD' if hasattr(sc.display.shading, 'background_type') else sc.display.shading.background_type
# floor + grid lines every 10 cm
bpy.ops.mesh.primitive_plane_add(size=6, location=(0, 0, -0.001)); floor = bpy.context.object
mf = bpy.data.materials.new('floor'); mf.diffuse_color = (0.75, 0.75, 0.72, 1); floor.data.materials.append(mf)
mg = bpy.data.materials.new('grid'); mg.diffuse_color = (0.35, 0.35, 0.35, 1)
for i in range(-10, 11):
    for axis in (0, 1):
        bpy.ops.mesh.primitive_cube_add(size=1, location=((i * 0.1, 0, 0) if axis == 0 else (0, i * 0.1, 0)))
        c = bpy.context.object; c.scale = ((0.002, 2, 0.0005) if axis == 0 else (2, 0.002, 0.0005)); c.data.materials.append(mg)
cam_data = bpy.data.cameras.new('cam'); cam_data.type = 'ORTHO'; cam_data.ortho_scale = 1.95
cam = bpy.data.objects.new('cam', cam_data); sc.collection.objects.link(cam); sc.camera = cam
mt = bpy.data.materials.new('txt'); mt.diffuse_color = (0.05, 0.05, 0.05, 1)

bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode='POSE')
amw = arm.matrix_world.copy(); amw_inv = amw.inverted()

def apply(tile, rest):
    for name in tile['bones']:
        pb = arm.pose.bones.get(name)
        if pb is None: continue
        bl_rest = pb.bone.matrix_local.to_3x3()
        corr = (Cm @ gq(rest[name]) @ Cm.transposed()).transposed() @ bl_rest
        rot = Cm @ gq(tile['bones'][name]['q']) @ Cm.transposed() @ corr
        pos = Cm @ Vector(tile['bones'][name]['p'])
        m = rot.to_4x4(); m.translation = pos
        pb.matrix = amw_inv @ m
        bpy.context.view_layer.update()

def text(label, view):
    cu = bpy.data.curves.new('t', 'FONT'); cu.body = label; cu.size = 0.042
    ob = bpy.data.objects.new('t', cu); sc.collection.objects.link(ob); ob.data.materials.append(mt)
    if view == 'front': ob.location = (-0.70, -1.0, 1.76); ob.rotation_euler = (math.pi / 2, 0, 0)
    else: ob.location = (1.0, -0.70, 1.76); ob.rotation_euler = (math.pi / 2, 0, math.pi / 2)
    return ob

def render(path, view, label):
    if view == 'front': cam.location = (0, -5, 0.86); cam.rotation_euler = (math.pi / 2, 0, 0)
    else: cam.location = (5, 0, 0.86); cam.rotation_euler = (math.pi / 2, 0, math.pi / 2)
    t = text(label, view); sc.render.filepath = path; bpy.ops.render.render(write_still=True)
    bpy.data.objects.remove(t, do_unlink=True)

def load_px(path):
    im = bpy.data.images.load(path); a = np.array(im.pixels[:], dtype=np.float32).reshape(im.size[1], im.size[0], 4)
    bpy.data.images.remove(im); return a

os.makedirs(OUT, exist_ok=True)
for fn in sorted(os.listdir(SRC)):
    name = fn[:-5]
    if not fn.endswith('.json') or (want and name not in want): continue
    data = json.load(open(os.path.join(SRC, fn))); tiles = data['tiles']; n = len(tiles)
    sheet = np.ones((2 * TH, n * TW, 4), dtype=np.float32)
    tmp = os.path.join(ROOT, 'tools', 'motion', 'build', 'stills', 'tmp'); os.makedirs(tmp, exist_ok=True)
    for i, tile in enumerate(tiles):
        apply(tile, data['rest'])
        for r, view in enumerate(('front', 'side')):
            p = os.path.join(tmp, '%s_%d_%s.png' % (name, i, view)); render(p, view, tile['label'] if r == 0 else view + ' (from her left)')
            px = load_px(p); y0 = (1 - r) * TH  # image rows start at the bottom
            sheet[y0:y0 + TH, i * TW:(i + 1) * TW] = px
            sheet[y0:y0 + TH, i * TW:i * TW + 1] = (0.3, 0.3, 0.3, 1)
    im = bpy.data.images.new(name, n * TW, 2 * TH, alpha=False); im.pixels = sheet.ravel()
    im.filepath_raw = os.path.join(OUT, name + '.png'); im.file_format = 'PNG'; im.save()
    print('SHEET', name, n, 'tiles ->', im.filepath_raw, flush=True)
