"""Build a rigged, animated GLB from a Local AI model, entirely in Blender (no cloud).
usage: blender -b -P build.py -- <model.glb> <name of a skeleton in skeletons.py> <outDir>
Writes <outDir>/<name>-rig.glb (mesh + skeleton, rest pose), <name>-walk.glb and <name>-run.glb (self-contained clips for the studio:
mesh + skeleton + one animation), and prints weight/pose diagnostics."""
import bpy, sys, math, numpy as np
from mathutils import Vector, Quaternion, Matrix
sys.path.insert(0, __import__('os').path.dirname(__file__))
from skeletons import SKELETONS

src, which, outdir = sys.argv[sys.argv.index('--')+1:][:3]
SK = SKELETONS[which]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
mesh = [o for o in bpy.data.objects if o.type == 'MESH'][0]
for o in list(bpy.data.objects):
    if o is not mesh: bpy.data.objects.remove(o, do_unlink=True)
mesh.parent = None
# bake the import transform into the vertices, then centre (x,y) and put the feet at z=0 (the plot space the joints are given in)
bpy.context.view_layer.objects.active = mesh; mesh.select_set(True)
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
if SK.get('yaw_deg'):                  # turn a model that was generated at an angle so that it faces -y
    mesh.data.transform(Matrix.Rotation(math.radians(SK['yaw_deg']), 4, 'Z'))
v = np.array([vv.co[:] for vv in mesh.data.vertices], dtype=np.float64)
off = np.array([(v[:,0].min()+v[:,0].max())/2, (v[:,1].min()+v[:,1].max())/2, v[:,2].min()]); H = v[:,2].max()-v[:,2].min()
v -= off
scale = SK['height_m'] / H
for vv, p in zip(mesh.data.vertices, v): vv.co = Vector(p * scale)
v *= scale; Hm = SK['height_m']
mesh.name = which.capitalize()
bpy.ops.object.shade_smooth()          # the AI mesh has no normals: smooth shading gives clean lighting in the studio
for p in mesh.data.polygons: p.use_smooth = True
# the AI texture states no metallic value and glTF then means 1 (full metal: dark, blotchy in the studio). Skin, cloth and fur are matte.
for m in bpy.data.materials:
    if m.use_nodes:
        for n in m.node_tree.nodes:
            if n.type == 'BSDF_PRINCIPLED' and not n.inputs['Metallic'].is_linked: n.inputs['Metallic'].default_value = 0.0

# ---- armature ----
arm_data = bpy.data.armatures.new(which + 'Rig'); arm = bpy.data.objects.new(which + 'Rig', arm_data)
bpy.context.collection.objects.link(arm); bpy.context.view_layer.objects.active = arm; arm.select_set(True)
bpy.ops.object.mode_set(mode='EDIT')
P = lambda t: Vector(np.array(t) * Hm)
eb = {}
for name, parent, head, tail in SK['bones']:
    b = arm_data.edit_bones.new(name); b.head = P(head); b.tail = P(tail); b.roll = 0
    if parent: b.parent = eb[parent]
    eb[name] = b
for name, parent, head, tail in SK['bones']:        # connect a child to its parent only when the head sits on the parent's tail
    if parent and (eb[name].head - eb[parent].tail).length < 0.02 * Hm: eb[name].use_connect = True
bpy.ops.object.mode_set(mode='OBJECT')

# ---- skin weights: distance to each bone segment, nearest few bones, smooth falloff (robust on messy AI meshes, unlike heat maps) ----
# Work on UNIQUE positions: the glTF import splits vertices along UV seams, and copies must share weights or cracks open when a limb moves.
key = np.round(v / (Hm * 2e-5)).astype(np.int64); upos, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.ravel()
U = v[first]; nu = len(U)
segs = [(n, np.array(P(h)), np.array(P(t))) for n, _, h, t in SK['bones']]
def seg_dist(pts, a, b):
    ab = b - a; t = np.clip(((pts - a) @ ab) / max(ab @ ab, 1e-9), 0, 1); return np.linalg.norm(pts - (a + t[:, None] * ab), axis=1)
D = np.stack([seg_dist(U, a, b) for _, a, b in segs], axis=1)                       # (unique verts, bones)
for gi, (n, _, _) in enumerate(segs):
    if n.lower().startswith('tail') and not SK.get('tail_weighted'): D[:, gi] = 1e9   # no visible tail: the bones exist only for the engine
K = 4; sharp = 2.2
W = np.zeros_like(D)
for i in range(nu):
    idx = np.argsort(D[i])[:K]; d = D[i, idx]; w = 1.0 / (d + 0.012 * Hm) ** sharp
    W[i, idx] = w / w.sum()
# smooth across the mesh surface so neighbouring vertices move together (no tears where limbs meet the body)
e0 = np.array([e.vertices[:] for e in mesh.data.edges]); edges = np.unique(np.sort(inv[e0], axis=1), axis=0); edges = edges[edges[:, 0] != edges[:, 1]]
deg = np.bincount(np.concatenate([edges[:, 0], edges[:, 1]]), minlength=nu).astype(np.float64); deg[deg == 0] = 1
for _ in range(18):
    acc = np.zeros_like(W); np.add.at(acc, edges[:, 0], W[edges[:, 1]]); np.add.at(acc, edges[:, 1], W[edges[:, 0]])
    W = 0.45 * W + 0.55 * acc / deg[:, None]
W[W < 0.03] = 0; sums = W.sum(axis=1); sums[sums == 0] = 1; W /= sums[:, None]
for i in range(nu):                                  # at most 4 influences per vertex (glTF limit for most engines)
    if np.count_nonzero(W[i]) > 4:
        keep = np.argsort(W[i])[-4:]; m = np.zeros(W.shape[1]); m[keep] = W[i, keep]; W[i] = m / m.sum()
for bone, inside in SK.get('rigid', []):             # parts that move as one piece (e.g. a big head): all weight on one bone
    gi = [n for n, _, _ in segs].index(bone)
    m = np.array([inside(*(p / Hm)) for p in U]); W[m] = 0; W[m, gi] = 1
W = W[inv]                                           # back to every (duplicated) vertex
for gi, (n, _, _) in enumerate(segs): mesh.vertex_groups.new(name=n)
for vi in range(len(v)):
    for gi in np.nonzero(W[vi] > 0.02)[0]: mesh.vertex_groups[gi].add([vi], float(W[vi, gi]), 'REPLACE')
mod = mesh.modifiers.new('Armature', 'ARMATURE'); mod.object = arm; mesh.parent = arm
print('weights: unique positions', nu, 'vertices', len(v))

# ---- animation helpers ----
bones = {n: arm.pose.bones[n] for n, *_ in SK['bones']}
for pb in bones.values(): pb.rotation_mode = 'QUATERNION'
rest_dir = {n: (np.array(P(t)) - np.array(P(h))) for n, _, h, t in SK['bones']}
parent_of = {n: p for n, p, *_ in SK['bones']}
def sag_angle(vec):          # angle in the sagittal plane (y,z): 0 = straight down, + = pointing forward (-y)
    return math.degrees(math.atan2(-vec[1], -vec[2]))
REST = {n: sag_angle(rest_dir[n]) for n in rest_dir}
rest_q = {n: arm.data.bones[n].matrix_local.to_quaternion() for n in bones}
def set_local(n, deg_forward):            # rotate bone n by deg (+ = limb swings forward) about the character's lateral axis (world x)
    Q = Quaternion((1, 0, 0), math.radians(-deg_forward))          # rotating about +x by -d swings a downward limb toward -y (forward)
    q = rest_q[n].inverted() @ Q @ rest_q[n]
    bones[n].rotation_quaternion = q
def clear_pose():
    for pb in bones.values(): pb.rotation_quaternion = (1, 0, 0, 0); pb.location = (0, 0, 0)
def key_all(frame):
    for pb in bones.values():
        pb.keyframe_insert('rotation_quaternion', frame=frame)
        if pb.name == 'Hips': pb.keyframe_insert('location', frame=frame)

def make_action(name, frames, pose_fn):
    act = bpy.data.actions.new(name); arm.animation_data_create(); arm.animation_data.action = act
    for f in range(frames + 1):
        clear_pose(); pose_fn(f / frames)       # phase 0..1; frame `frames` repeats frame 0 so the loop is seamless
        key_all(f + 1)
    arm.animation_data.action = None; return act

def absolute(angles):                 # absolute sagittal angles for a chain (child angles are relative to the PARENT's absolute angle)
    done = {}
    def abs_of(n): return done[n]
    for n, a in angles.items():
        p = parent_of[n]; parent_abs = done.get(p, REST.get(p, 0)); 
    return done

def drive(angles_abs):
    """angles_abs: {bone: absolute sagittal angle in degrees}. Bones not listed keep their rest direction. Applies deltas down the chains."""
    delta_abs = {}                                   # accumulated rotation of each bone relative to its rest (world sagittal)
    for n, p, *_ in SK['bones']:
        inherited = delta_abs.get(p, 0.0) if p else 0.0
        target = angles_abs.get(n)
        total = (target - REST[n]) if target is not None else inherited          # keep the parent's rotation when not driven
        set_local(n, total - inherited); delta_abs[n] = total

def biped_pose(u, amp, bob, arm_amp):
    s = lambda off=0.0: math.sin(2 * math.pi * (u + off))
    c = lambda off=0.0: math.cos(2 * math.pi * (u + off))
    pose = {}
    for side, off in (('Left', 0.0), ('Right', 0.5)):
        hip = amp * s(off)                              # thigh swing (+ forward)
        knee_bend = max(0.0, -s(off + 0.12)) * amp * 1.5 + 6        # knees bend on the back-swing, soft when planted
        pose[f'{side}UpLeg'] = REST[f'{side}UpLeg'] + hip
        pose[f'{side}Leg'] = REST[f'{side}Leg'] + hip - knee_bend
        pose[f'{side}Foot'] = REST[f'{side}Foot'] + 8 * c(off)
    return pose
def pose_biped(u, amp=26, bob=0.012, arm_amp=14):
    drive({**biped_pose(u, amp, bob, arm_amp)})
    # arms keep their carried pose and counter-swing a little; torso/head stay on the rest direction
    for side, off in (('Left', 0.5), ('Right', 0.0)):
        sw = arm_amp * math.sin(2 * math.pi * (u + off))
        for bn in (f'{side}Arm',):
            q_extra = Quaternion((1, 0, 0), math.radians(-sw))
            bones[bn].rotation_quaternion = rest_q[bn].inverted() @ q_extra @ rest_q[bn] @ bones[bn].rotation_quaternion
    bones['Hips'].location = rest_q['Hips'].inverted() @ Vector((0, 0, bob * Hm * abs(math.sin(2 * math.pi * u))))

def pose_quad(u, amp=24, bob=0.01):
    s = lambda off=0.0: math.sin(2 * math.pi * (u + off))
    pose = {}
    for side, off in (('L', 0.0), ('R', 0.5)):
        front = amp * s(off); rear = -amp * 0.8 * s(off + 0.5)
        pose[f'FrontLeg{side}01'] = REST[f'FrontLeg{side}01'] + front
        pose[f'FrontLeg{side}02'] = REST[f'FrontLeg{side}02'] + front - max(0, s(off + 0.15)) * amp * 0.9
        pose[f'RearUpr{side}'] = REST[f'RearUpr{side}'] + rear
        pose[f'RearLwr{side}'] = REST[f'RearLwr{side}'] + rear + max(0, -s(off + 0.65)) * amp * 1.1
    drive(pose)
    bones['Head'].rotation_quaternion = Quaternion((1, 0, 0), math.radians(-3 * s(0.25)))
    bones['Hips'].location = rest_q['Hips'].inverted() @ Vector((0, 0, bob * Hm * abs(math.sin(2 * math.pi * u))))

acts = {}
if SK['kind'] == 'biped':
    w, r = SK.get('walk', (15, 0.01, 8)), SK.get('run', (25, 0.025, 16))
    acts['Walk'] = make_action('Walk', 24, lambda u: pose_biped(u, *w))
    acts['Run'] = make_action('Run', 16, lambda u: pose_biped(u, *r))
else:
    w, r = SK.get('walk', (24, 0.01)), SK.get('run', (38, 0.03))
    acts['Walk'] = make_action('Walk', 24, lambda u: pose_quad(u, *w))
    acts['Run'] = make_action('Run', 14, lambda u: pose_quad(u, *r))
clear_pose()

# ---- export ----
import os; os.makedirs(outdir, exist_ok=True)
def export(path, action=None):
    arm.animation_data_create(); arm.animation_data.action = action
    for o in bpy.data.objects: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_animations=action is not None,
                              export_animation_mode='ACTIVE_ACTIONS' if action else 'ACTIONS', export_yup=True, export_apply=False, export_image_format='JPEG', export_jpeg_quality=88)
export(os.path.join(outdir, f'{which}-rig.glb'))
for k, a in acts.items(): export(os.path.join(outdir, f'{which}-{k.lower()}.glb'), a)
print('DONE', outdir)
