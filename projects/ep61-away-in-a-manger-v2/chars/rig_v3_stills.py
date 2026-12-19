# Deformation test stills for a rig v3 glb (Workbench, fast): fist, open hand, cradle hand, wrist roll 90, deep knee bend,
# sitting (with and without the robe-panel rule), forward bend 60, arms overhead, walk mid-stride; plus a numeric
# foot-visibility probe (side view, walk pose). Poses are bone-local deltas (bind * delta), as the engine sets them.
#   blender -b --python rig_v3_stills.py -- <glb> <outDir> <label> [pose,pose,...]
# Writes <outDir>/<label>-<pose>.png, a contact sheet <outDir>/<label>-sheet.png (row order printed) and <label>-probe.json.
import bpy, sys, os, math, json
import numpy as np
from mathutils import Vector, Quaternion

a = sys.argv[sys.argv.index('--') + 1:]
GLB, OUT, LABEL = a[0], a[1], a[2]
ONLY = a[3].split(',') if len(a) > 3 else None
os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=GLB)
sc = bpy.context.scene
rig = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
meshes = [o for o in bpy.data.objects if o.type == 'MESH']
V3 = 'LeftHandMiddle1' in rig.data.bones
sc.render.engine = 'BLENDER_WORKBENCH'
sh = sc.display.shading
sh.light = 'STUDIO'; sh.color_type = 'TEXTURE'; sh.show_cavity = True; sh.cavity_type = 'WORLD'; sh.show_object_outline = True
sh.show_specular_highlight = False
sc.view_settings.view_transform = 'Standard'
sc.render.film_transparent = False
bpy.context.view_layer.update()
H = max((o.matrix_world @ v.co).z for o in meshes for v in o.data.vertices)
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
FRONT = Vector((0, -1, 0))

def rest_head(n): return rig.matrix_world @ rig.data.bones[n].head_local
def rest_tail(n): return rig.matrix_world @ rig.data.bones[n].tail_local
def rot(n, axis, deg):
    """rotate bone n by deg about a WORLD axis given in the bind pose (converted to the bone's own rest frame: a local delta)"""
    if n not in rig.pose.bones: return
    pb = rig.pose.bones[n]; pb.rotation_mode = 'QUATERNION'
    la = (rig.data.bones[n].matrix_local.to_3x3().inverted() @ (rig.matrix_world.to_3x3().inverted() @ Vector(axis))).normalized()
    pb.rotation_quaternion = Quaternion(la, math.radians(deg)) @ pb.rotation_quaternion
def unpose():
    for pb in rig.pose.bones: pb.rotation_mode = 'QUATERNION'; pb.rotation_quaternion = (1, 0, 0, 0); pb.location = (0, 0, 0)
    bpy.context.view_layer.update()

X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
SIDES = {'Left': 1, 'Right': -1}
def hand_axes(s):
    m = SIDES[s]; wr, tip = rest_head(s + 'Hand'), rest_tail(s + 'HandIndex1'); d = (tip - wr).normalized()
    n = (d.cross(FRONT) * m).normalized(); return d, n
def fingers(s, f1, f2, f3, spread=(0, 0, 0, 0), thumb=(0, 0, 0)):
    d, n = hand_axes(s); curl = d.cross(n)                      # rotating d toward the palm
    for i, f in enumerate(('Index', 'Middle', 'Ring', 'Pinky')):
        rot(f'{s}Hand{f}1', n, spread[i] * SIDES[s]); rot(f'{s}Hand{f}1', curl, f1); rot(f'{s}Hand{f}2', curl, f2); rot(f'{s}Hand{f}3', curl, f3)
    if not V3: rot(s + 'HandIndex1', curl, f1)                  # v1: the one mitten bone
    td = (rest_tail(s + 'HandThumb1') - rest_head(s + 'HandThumb1')).normalized(); tcurl = td.cross(n)
    rot(s + 'HandThumb1', tcurl, thumb[0]); rot(s + 'HandThumb2', tcurl, thumb[1]); rot(s + 'HandThumb3', tcurl, thumb[2])
def wrist_roll(s, deg, share=0.5):
    ax = (rest_tail(s + 'ForeArm') - rest_head(s + 'ForeArm')).normalized()
    rot(s + 'Hand', ax, deg)
    if share: rot(s + 'ForeArmTwist', ax, deg * share)          # engine rule: ForeArmTwist takes half the wrist roll

def shoot(name, target, dirv, height, w, h, lens=85):
    cam.type = 'PERSP'; cam.lens = lens
    t = Vector(target); dist = height / (36.0 / lens) * (1.0 if h >= w else w / h)
    co.location = t + Vector(dirv).normalized() * dist
    co.rotation_euler = (t - co.location).to_track_quat('-Z', 'Y').to_euler()
    sc.render.resolution_x, sc.render.resolution_y = w, h
    sc.render.filepath = os.path.join(OUT, f'{LABEL}-{name}.png'); bpy.ops.render.render(write_still=True)
    return sc.render.filepath

def body(name, dirv=(1, -0.25, 0.08), zf=0.50, hk=1.20):
    return shoot(name, (0, 0, H * zf), dirv, H * hk, 360, 500)
def hand(name, s='Left', dirv=(0.25, -1, 0.05)):
    w = rest_head(s + 'Hand') if name not in ('cradle-arms',) else None
    wpose = rig.matrix_world @ rig.pose.bones[s + 'Hand'].head
    return shoot(name, (wpose.x, wpose.y, wpose.z - 0.02 * H), dirv, H * 0.17, 320, 320)

def foot_probe(tag):
    """share of the camera-facing foot/sandal/lower-leg vertices that are not hidden (ray test on the posed meshes)"""
    dg = bpy.context.evaluated_depsgraph_get(); camp = co.matrix_world.translation
    kneeZ = rest_head('LeftLeg').z; res = {}
    for o in meshes:
        n = o.name.lower()
        part = 'foot' if any(k in n for k in ('foot', 'sole', 'strap')) else ('shin' if n.endswith('leg') or 'leg' in n and 'sleeve' not in n else None)
        if not part: continue
        ev = o.evaluated_get(dg); me = ev.to_mesh(); mw = o.matrix_world
        tot = vis = 0
        for v in me.vertices:
            p = mw @ v.co
            if part == 'shin' and p.z > kneeZ * 0.85: continue
            nrm = (mw.to_3x3() @ v.normal).normalized()
            if nrm.dot(camp - p) <= 0: continue
            tot += 1
            d = (p - camp); dist = d.length
            hit, loc, _, _, ob, _ = sc.ray_cast(dg, camp, d.normalized(), distance=dist + 0.01)
            if hit and (ob.name == o.name or (loc - p).length < 0.004): vis += 1
        ev.to_mesh_clear()
        side = 'L' if 'left' in n else 'R'
        k = f'{part}{side}'; r = res.setdefault(k, [0, 0]); r[0] += vis; r[1] += tot
    return {tag: {k: round(v[0] / max(1, v[1]), 3) for k, v in res.items()}}

POSES = []
def pose(name):
    def deco(f): POSES.append((name, f)); return f
    return deco

@pose('rest-front')
def _(): return body('rest-front', (0, -1, 0.08))
@pose('rest-side')
def _(): return body('rest-side', (1, -0.25, 0.08))
@pose('fist')
def _():
    fingers('Left', 85, 95, 65, thumb=(20, 45, 40)); bpy.context.view_layer.update()
    return [hand('fist'), hand('fist-in', dirv=(-0.9, -0.5, -0.5))]
@pose('open')
def _():
    fingers('Left', -12, -6, -4, spread=(12, 3, -5, -13), thumb=(-20, -5, 0)); bpy.context.view_layer.update()
    return [hand('open'), hand('open-in', dirv=(-0.9, -0.5, -0.5))]
@pose('cradle')
def _():
    fingers('Left', 28, 32, 18, thumb=(10, 15, 10)); bpy.context.view_layer.update()
    return [hand('cradle'), hand('cradle-in', dirv=(-0.9, -0.5, -0.5))]
@pose('wristroll')
def _():
    wrist_roll('Left', 90, 0.5 if V3 else 0); bpy.context.view_layer.update()
    return [hand('wristroll', dirv=(0.6, -1, 0.3)), hand('wristroll-up', dirv=(0.4, -0.2, 1))]
@pose('knee')
def _():
    for s in SIDES: rot(s + 'UpLeg', X, -95); rot(s + 'Leg', X, 125); rot(s + 'Foot', X, -25)
    return body('knee')
@pose('sit')
def _():
    for s in SIDES: rot(s + 'UpLeg', X, -84); rot(s + 'Leg', X, 82)
    return body('sit')
@pose('sit-panels')
def _():
    for s in SIDES: rot(s + 'UpLeg', X, -84); rot(s + 'Leg', X, 82)
    for pre in ('Robe', 'Cloak'):                               # engine rule (RIG-V3.md): the front panel lies along the thighs, then hangs from the knees
        rot(pre + 'Front1', X, -84 * 0.85); rot(pre + 'Front2', X, 84 * 0.85)
        for sd in ('L', 'R'): rot(pre + sd + '1', X, -84 * 0.45); rot(pre + sd + '2', X, 84 * 0.40)
    return [body('sit-panels'), body('sit-panels-front', (0.3, -1, 0.25))]
@pose('bend')
def _():
    for b in ('Spine', 'Spine1', 'Spine2'): rot(b, X, 20)
    return body('bend')
@pose('raise')
def _():
    rot('LeftArm', Y, -105); rot('RightArm', Y, 105)
    rot('LeftArmTwist', (rest_tail('LeftArm') - rest_head('LeftArm')).normalized(), 0)
    return [body('raise', (0.2, -1, 0.08), 0.55, 1.35), body('raise-back', (0.3, 1, 0.1), 0.55, 1.35)]
@pose('walk')
def _():
    rot('LeftUpLeg', X, -28); rot('LeftLeg', X, 8); rot('LeftFoot', X, 8)
    rot('RightUpLeg', X, 20); rot('RightLeg', X, 30); rot('RightFoot', X, -18)
    rot('LeftArm', X, 14); rot('RightArm', X, -14)
    out = body('walk', (1, 0, 0.04))
    PROBE.update(foot_probe('walk-side'))
    out2 = body('walk-front', (0.35, -1, 0.05))
    PROBE.update(foot_probe('walk-front'))
    return [out, out2]
PROBE = {}
@pose('probe-rest')
def _():
    body('probe-rest', (1, 0, 0.04)); PROBE.update(foot_probe('rest-side')); return []

files = []
for name, f in POSES:
    if ONLY and name not in ONLY: continue
    unpose(); r = f(); bpy.context.view_layer.update()
    files += r if isinstance(r, list) else [r]
unpose()
json.dump(PROBE, open(os.path.join(OUT, f'{LABEL}-probe.json'), 'w'), indent=1)
print('PROBE', json.dumps(PROBE))

# contact sheet: body stills on one row, hand stills on the next (all scaled to 360 px tall tiles)
def load(p):
    im = bpy.data.images.load(p); w, h = im.size; px = np.array(im.pixels[:], dtype=np.float32).reshape(h, w, 4); bpy.data.images.remove(im); return px
tiles = [(os.path.basename(p), load(p)) for p in files if p and os.path.exists(p)]
bodies = [t for t in tiles if t[1].shape[0] == 500]; hands = [t for t in tiles if t[1].shape[0] == 320]
def row(ts, h):
    if not ts: return None
    out = []
    for _, px in ts:
        ys = (np.arange(h) * px.shape[0] / h).astype(int); xs = (np.arange(int(px.shape[1] * h / px.shape[0])) * px.shape[0] / h).astype(int)
        out.append(px[ys][:, xs]); out.append(np.ones((h, 6, 4), np.float32))
    return np.concatenate(out, 1)
rows = [r for r in (row(bodies, 360), row(hands, 240)) if r is not None]
W = max(r.shape[1] for r in rows)
sheet = np.concatenate([np.pad(r, ((0, 6), (0, W - r.shape[1]), (0, 0)), constant_values=1.0) for r in rows[::-1]], 0)
img = bpy.data.images.new('sheet', W, sheet.shape[0], alpha=True); img.pixels = sheet.ravel().tolist()
img.filepath_raw = os.path.join(OUT, f'{LABEL}-sheet.png'); img.file_format = 'PNG'; img.save()
print('SHEET', img.filepath_raw, 'top row:', [t[0] for t in bodies], 'bottom row:', [t[0] for t in hands])
