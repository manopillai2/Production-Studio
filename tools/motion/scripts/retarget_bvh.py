"""Retarget CMU BVH (31 joints, 120 fps, frame 1 = added T-pose) onto the studio's 26-bone rig.

Run with Blender's bundled Python (numpy only, no bpy operators are needed for the maths):
  blender -b --factory-startup --python tools/motion/scripts/retarget_bvh.py -- --ids 16_15,69_01 [--all] [--force]
It also runs under any Python 3 with numpy (same maths, same output).

Method (see tools/motion/FORMAT.md):
  1. Parse the BVH, low-pass the 120 fps local rotations (quaternion gaussian, sigma 1.5 frames) and decimate to 30 fps.
  2. Forward kinematics of the source in its own frame (Y up, +X = performer's left, +Z = front: same axes as the glb).
  3. For every target bone b driven by source joint s: world-space change D = Ws(f) * Ws(T)^-1, where T is the added T-pose
     frame. Target world rotation W(f) = D * C_b * Wbind_b. C_b is the rest-pose compensation: for the arm chain and legs the
     shortest-arc rotation taking the target bind bone direction (A-pose, arms 38 deg from vertical) onto the source T-pose
     bone direction; hand, fingers and thumb reuse the forearm's C (no wrist twist); spine, neck, head, feet and toes use
     C = identity (the T-pose spine/feet are the performer's neutral standing pose).
  4. Hips: the target hip joint line follows the scaled midpoint of the source hip joints (scale = target straight leg /
     source straight leg), floor fixed so planted ankles sit at their bind height.
  5. Legs: analytic two-bone IK of thigh+shin to the scaled source ankle path (relative to each hip joint). The knee is a
     pure hinge whose axis is fixed in the thigh frame (bends forward only, no knee twist); the plane comes from the
     direction retarget. This removes the sliding that the different thigh:shin ratio (cartoon 1.16, CMU 0.9) would cause.
  6. Foot roll: the cartoon foot is ~2x the scaled CMU foot; near the ground the foot is pitched so its ball follows the
     source ball height (no toe sinking at toe-off).
  7. Local deltas: delta_b = Lbind_b^-1 * (W(f)_parent^-1 * W(f)_b), written as x,y,z,w.
Output: tools/motion/build/retarget/<id>.json (fps 30, deltas, hips position in metres of the reference rig, scaled source
ankle/ball points for contact detection, target ankle/ball points).
"""
import sys, os, json, struct, math, argparse, time
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
RAW = os.path.join(ROOT, 'tools', 'motion', 'raw', 'cmu')
OUT = os.path.join(ROOT, 'tools', 'motion', 'build', 'retarget')
RIG_GLB = os.path.join(ROOT, 'storage', 'media', 'episode-58-cast', 'mary.glb')

BONES = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LeftShoulder', 'RightShoulder', 'LeftArm', 'RightArm',
         'LeftForeArm', 'RightForeArm', 'LeftHand', 'RightHand', 'LeftHandIndex1', 'RightHandIndex1', 'LeftHandThumb1',
         'RightHandThumb1', 'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg', 'LeftFoot', 'RightFoot', 'LeftToeBase',
         'RightToeBase']
# target bone -> (source joint giving the rotation, source joint giving the bone direction or None, compensation mode)
MAP = {'Hips': ('Hips', None, 'I'), 'Spine': ('LowerBack', None, 'I'), 'Spine1': ('Spine', None, 'I'),
       'Spine2': ('Spine1', None, 'I'), 'Neck': ('Neck1', None, 'I'), 'Head': ('Head', None, 'I')}
for S, s in (('Left', 'L'), ('Right', 'R')):
    MAP.update({
        S + 'Shoulder': (S + 'Shoulder', S + 'Arm', 'align'),
        S + 'Arm': (S + 'Arm', S + 'ForeArm', 'align'),
        S + 'ForeArm': (S + 'ForeArm', S + 'Hand', 'align'),
        S + 'Hand': (S + 'Hand', None, 'C:' + S + 'ForeArm'),
        S + 'HandIndex1': (S + 'HandIndex1', None, 'C:' + S + 'ForeArm'),
        S + 'HandThumb1': (s + 'Thumb', None, 'C:' + S + 'ForeArm'),
        S + 'UpLeg': (S + 'UpLeg', S + 'Leg', 'align'),
        S + 'Leg': (S + 'Leg', S + 'Foot', 'align'),
        S + 'Foot': (S + 'Foot', None, 'I'),
        S + 'ToeBase': (S + 'ToeBase', None, 'I')})

# ------------------------------------------------------------------ quaternion / matrix helpers (x,y,z,w)
def quat_to_mat(q):
    x, y, z, w = q[..., 0], q[..., 1], q[..., 2], q[..., 3]
    m = np.empty(q.shape[:-1] + (3, 3))
    m[..., 0, 0] = 1 - 2 * (y * y + z * z); m[..., 0, 1] = 2 * (x * y - z * w); m[..., 0, 2] = 2 * (x * z + y * w)
    m[..., 1, 0] = 2 * (x * y + z * w); m[..., 1, 1] = 1 - 2 * (x * x + z * z); m[..., 1, 2] = 2 * (y * z - x * w)
    m[..., 2, 0] = 2 * (x * z - y * w); m[..., 2, 1] = 2 * (y * z + x * w); m[..., 2, 2] = 1 - 2 * (x * x + y * y)
    return m

def mat_to_quat(m):
    m = np.asarray(m, float); sh = m.shape[:-2]; a = m.reshape(-1, 3, 3); n = a.shape[0]; q = np.empty((n, 4))
    tr = a[:, 0, 0] + a[:, 1, 1] + a[:, 2, 2]
    c0 = tr > 0; c1 = ~c0 & (a[:, 0, 0] > a[:, 1, 1]) & (a[:, 0, 0] > a[:, 2, 2]); c2 = ~c0 & ~c1 & (a[:, 1, 1] > a[:, 2, 2]); c3 = ~(c0 | c1 | c2)
    s = np.sqrt(np.maximum(tr[c0] + 1.0, 1e-12)) * 2; b = a[c0]
    q[c0] = np.stack([(b[:, 2, 1] - b[:, 1, 2]) / s, (b[:, 0, 2] - b[:, 2, 0]) / s, (b[:, 1, 0] - b[:, 0, 1]) / s, 0.25 * s], 1)
    b = a[c1]; s = np.sqrt(np.maximum(1.0 + b[:, 0, 0] - b[:, 1, 1] - b[:, 2, 2], 1e-12)) * 2
    q[c1] = np.stack([0.25 * s, (b[:, 0, 1] + b[:, 1, 0]) / s, (b[:, 0, 2] + b[:, 2, 0]) / s, (b[:, 2, 1] - b[:, 1, 2]) / s], 1)
    b = a[c2]; s = np.sqrt(np.maximum(1.0 + b[:, 1, 1] - b[:, 0, 0] - b[:, 2, 2], 1e-12)) * 2
    q[c2] = np.stack([(b[:, 0, 1] + b[:, 1, 0]) / s, 0.25 * s, (b[:, 1, 2] + b[:, 2, 1]) / s, (b[:, 0, 2] - b[:, 2, 0]) / s], 1)
    b = a[c3]; s = np.sqrt(np.maximum(1.0 + b[:, 2, 2] - b[:, 0, 0] - b[:, 1, 1], 1e-12)) * 2
    q[c3] = np.stack([(b[:, 0, 2] + b[:, 2, 0]) / s, (b[:, 1, 2] + b[:, 2, 1]) / s, 0.25 * s, (b[:, 1, 0] - b[:, 0, 1]) / s], 1)
    q /= np.linalg.norm(q, axis=1, keepdims=True)
    return q.reshape(sh + (4,))

def continuous(q):
    """Flip signs along axis 0 so consecutive quaternions are in the same hemisphere; first one has w >= 0."""
    q = q.copy()
    if q[0, 3] < 0: q[0] = -q[0]
    d = np.einsum('fi,fi->f', q[1:], q[:-1])
    sg = np.cumprod(np.where(d < 0, -1.0, 1.0)); q[1:] *= sg[:, None]
    return q

def axis_rot(axis, deg):
    a = np.radians(deg); c, s = np.cos(a), np.sin(a); m = np.zeros(a.shape + (3, 3))
    if axis == 'X': m[..., 0, 0] = 1; m[..., 1, 1] = c; m[..., 1, 2] = -s; m[..., 2, 1] = s; m[..., 2, 2] = c
    if axis == 'Y': m[..., 1, 1] = 1; m[..., 0, 0] = c; m[..., 0, 2] = s; m[..., 2, 0] = -s; m[..., 2, 2] = c
    if axis == 'Z': m[..., 2, 2] = 1; m[..., 0, 0] = c; m[..., 0, 1] = -s; m[..., 1, 0] = s; m[..., 1, 1] = c
    return m

def arc(u, v):
    """Shortest-arc rotation matrix taking unit vector u onto unit vector v (single vectors)."""
    u = u / np.linalg.norm(u); v = v / np.linalg.norm(v); c = float(np.dot(u, v)); ax = np.cross(u, v); s = np.linalg.norm(ax)
    if s < 1e-9:
        if c > 0: return np.eye(3)
        p = np.cross(u, [1, 0, 0]) if abs(u[0]) < 0.9 else np.cross(u, [0, 1, 0]); p /= np.linalg.norm(p)
        return 2 * np.outer(p, p) - np.eye(3)
    ax /= s; K = np.array([[0, -ax[2], ax[1]], [ax[2], 0, -ax[0]], [-ax[1], ax[0], 0]])
    return np.eye(3) + s * K + (1 - c) * (K @ K)

def arc_batch(u, v):
    """Per-frame shortest arc (F,3)->(F,3) as (F,3,3)."""
    u = u / np.linalg.norm(u, axis=1, keepdims=True); v = v / np.linalg.norm(v, axis=1, keepdims=True)
    c = np.einsum('ij,ij->i', u, v); ax = np.cross(u, v); s = np.linalg.norm(ax, axis=1)
    ax = ax / np.maximum(s, 1e-12)[:, None]
    K = np.zeros((len(u), 3, 3)); K[:, 0, 1] = -ax[:, 2]; K[:, 0, 2] = ax[:, 1]; K[:, 1, 0] = ax[:, 2]
    K[:, 1, 2] = -ax[:, 0]; K[:, 2, 0] = -ax[:, 1]; K[:, 2, 1] = ax[:, 0]
    R = np.eye(3)[None] + s[:, None, None] * K + (1 - c)[:, None, None] * (K @ K)
    R[s < 1e-9] = np.eye(3)
    return R

def frame_from(yl, nl, yw, nw):
    """Rotations (F,3,3) taking local axes (yl, nl) onto world axes (yw[f], nw[f]); yl perpendicular to nl, yw to nw."""
    cl = np.cross(yl, nl); Ml = np.stack([yl, nl, cl], 1)  # columns
    cw = np.cross(yw, nw); Mw = np.stack([yw, nw, cw], 2)
    return Mw @ Ml.T

def hinge_local(rig, S):
    """Knee hinge axis in the UpLeg and Leg local frames: at bind, cross(thigh direction, back)."""
    th = rig[S + 'Leg']['P'] - rig[S + 'UpLeg']['P']; th = th / np.linalg.norm(th)
    nw = np.cross(th, [0, 0, -1.0]); nw /= np.linalg.norm(nw)
    n_up = rig[S + 'UpLeg']['W'].T @ nw; n_up[1] = 0; n_up /= np.linalg.norm(n_up)
    n_lg = rig[S + 'Leg']['W'].T @ nw; n_lg[1] = 0; n_lg /= np.linalg.norm(n_lg)
    return n_up, n_lg

# ------------------------------------------------------------------ glb rig
def load_rig(path):
    b = open(path, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n])
    nodes = j['nodes']; idx = {nd.get('name'): i for i, nd in enumerate(nodes)}; parent = {}
    for i, nd in enumerate(nodes):
        for c in nd.get('children', []): parent[c] = i
    rig = {}
    for name in BONES:
        i = idx[name]; nd = nodes[i]; p = parent.get(i); pname = nodes[p]['name'] if p is not None else None
        rig[name] = {'parent': pname if pname in BONES else None, 't': np.array(nd.get('translation', [0, 0, 0]), float),
                     'q': np.array(nd.get('rotation', [0, 0, 0, 1]), float)}
    W = {}; P = {}
    def world(name):
        if name in W: return
        r = rig[name]; L = quat_to_mat(r['q'])
        if r['parent'] is None: W[name] = L; P[name] = r['t'].copy()
        else:
            world(r['parent']); W[name] = W[r['parent']] @ L; P[name] = P[r['parent']] + W[r['parent']] @ r['t']
    for name in BONES: world(name)
    for name in BONES: rig[name]['W'] = W[name]; rig[name]['P'] = P[name]; rig[name]['L'] = quat_to_mat(rig[name]['q'])
    return rig

# ------------------------------------------------------------------ BVH
def parse_bvh(path):
    lines = open(path, 'r').read().split('\n'); joints = []; stack = []; i = 0; ch_total = 0
    while i < len(lines):
        t = lines[i].strip().split()
        if not t: i += 1; continue
        if t[0] in ('ROOT', 'JOINT'):
            joints.append({'name': t[1], 'parent': stack[-1] if stack else -1, 'offset': None, 'channels': [], 'ch0': 0, 'end': None})
            stack.append(len(joints) - 1)
        elif t[0] == 'End':
            off = lines[i + 2].strip().split(); joints[stack[-1]]['end'] = np.array([float(v) for v in off[1:4]]); i += 4; continue
        elif t[0] == 'OFFSET': joints[stack[-1]]['offset'] = np.array([float(v) for v in t[1:4]])
        elif t[0] == 'CHANNELS':
            jn = joints[stack[-1]]; jn['channels'] = t[2:2 + int(t[1])]; jn['ch0'] = ch_total; ch_total += int(t[1])
        elif t[0] == '}': stack.pop()
        elif t[0] == 'MOTION': i += 1; break
        i += 1
    nfr = int(lines[i].split(':')[1]); ft = float(lines[i + 1].split(':')[1]); i += 2
    data = np.loadtxt(lines[i:i + nfr], dtype=float)
    assert data.shape == (nfr, ch_total), (data.shape, ch_total)
    return joints, data, ft

def local_quats(joints, data):
    F = data.shape[0]; Q = np.zeros((F, len(joints), 4)); T = np.zeros((F, 3))
    for j, jn in enumerate(joints):
        R = np.broadcast_to(np.eye(3), (F, 3, 3)).copy()
        for k, c in enumerate(jn['channels']):
            v = data[:, jn['ch0'] + k]
            if c.endswith('rotation'): R = R @ axis_rot(c[0], v)
            elif c.endswith('position'): T[:, 'XYZ'.index(c[0])] = v
        Q[:, j] = continuous(mat_to_quat(R))
    return Q, T

def gauss_smooth(x, sigma):
    if sigma <= 0: return x
    r = int(math.ceil(3 * sigma)); k = np.exp(-0.5 * (np.arange(-r, r + 1) / sigma) ** 2); k /= k.sum()
    pad = np.concatenate([np.repeat(x[:1], r, 0), x, np.repeat(x[-1:], r, 0)], 0); out = np.zeros_like(x)
    for i, w in enumerate(k): out += w * pad[i:i + len(x)]
    return out

def fk(joints, Q, T):
    F = Q.shape[0]; J = len(joints); W = np.zeros((F, J, 3, 3)); P = np.zeros((F, J, 3)); R = quat_to_mat(Q)
    for j, jn in enumerate(joints):
        p = jn['parent']
        if p < 0: W[:, j] = R[:, j]; P[:, j] = jn['offset'] + T
        else: W[:, j] = W[:, p] @ R[:, j]; P[:, j] = P[:, p] + np.einsum('fij,j->fi', W[:, p], jn['offset'])
    return W, P

# ------------------------------------------------------------------ retarget
def retarget(cid, rig, args):
    t0 = time.time(); joints, data, ft = parse_bvh(os.path.join(RAW, cid + '.bvh'))
    jidx = {jn['name']: i for i, jn in enumerate(joints)}
    Q, T = local_quats(joints, data)
    step = int(round((1 / 30) / ft))  # 4
    # T-pose frame alone; motion frames low-passed then decimated to 30 fps
    Qm = gauss_smooth(Q[1:], 1.5); Qm /= np.linalg.norm(Qm, axis=-1, keepdims=True); Tm = gauss_smooth(T[1:], 1.5)
    Qm = Qm[::step]; Tm = Tm[::step]; F = Qm.shape[0]
    Ws0, Ps0 = fk(joints, Q[:1], T[:1]); Ws, Ps = fk(joints, Qm, Tm)
    def spos(name): return Ps[:, jidx[name]]
    # ---- scale: straight leg lengths
    def seglen(a, b): return float(np.linalg.norm(Ps0[0, jidx[b]] - Ps0[0, jidx[a]]))
    src_leg = 0.5 * (seglen('LeftUpLeg', 'LeftLeg') + seglen('LeftLeg', 'LeftFoot') + seglen('RightUpLeg', 'RightLeg') + seglen('RightLeg', 'RightFoot'))
    tgt_thigh = float(np.linalg.norm(rig['LeftLeg']['t'])); tgt_shin = float(np.linalg.norm(rig['LeftFoot']['t']))
    s = (tgt_thigh + tgt_shin) / src_leg
    # ---- rest-pose compensation per bone
    C = {}
    for b in BONES:
        src, tip, mode = MAP[b]
        if mode == 'align':
            sdir = Ps0[0, jidx[tip]] - Ps0[0, jidx[src]]
            tdir = rig[b]['W'] @ np.array([0, 1, 0])
            C[b] = arc(tdir, sdir)
        elif mode == 'I': C[b] = np.eye(3)
    for b in BONES:
        mode = MAP[b][2]
        if mode.startswith('C:'): C[b] = C[mode[2:]]
    # ---- world rotations
    Wt = {}
    for b in BONES:
        j = jidx[MAP[b][0]]; D = Ws[:, j] @ Ws0[0, j].T
        Wt[b] = D @ (C[b] @ rig[b]['W'])
    # ---- hips position (target hip line follows the scaled source hip-joint midpoint)
    hips = 0.5 * (spos('LeftUpLeg') + spos('RightUpLeg')) * s
    # ---- standing-knee bias: CMU skeletons stand with 15-25 deg of knee flexion (marker/skeleton fit); on a short-legged
    # cartoon that reads as a crouch. Remove the clip's own standing bias (10th percentile of the support-leg flexion minus
    # 4 deg, at most 18 deg) from flexions below 30 deg, fading out by 70 deg (sits, squats, kneels untouched), by raising
    # the hips over the support leg. Ankle goals stay where the source put them.
    a, bb = tgt_thigh, tgt_shin
    goals = {}; dd = {}
    for S in ('Left', 'Right'):
        H = hips + np.einsum('fij,j->fi', Wt['Hips'], rig[S + 'UpLeg']['t'])
        goals[S] = H + (spos(S + 'Foot') - spos(S + 'UpLeg')) * s
        th = spos(S + 'Leg') - spos(S + 'UpLeg'); sh = spos(S + 'Foot') - spos(S + 'Leg')
        c = np.einsum('fi,fi->f', th, sh) / np.linalg.norm(th, axis=1) / np.linalg.norm(sh, axis=1)
        dd[S] = {'flex': np.degrees(np.arccos(np.clip(c, -1, 1))), 'H': H}
    low = np.minimum(goals['Left'][:, 1], goals['Right'][:, 1])
    sup = {S: goals[S][:, 1] <= low + 0.01 for S in goals}
    sflex = np.concatenate([dd[S]['flex'][sup[S]] for S in goals])
    bias = float(np.clip(np.percentile(sflex, 10) - 4.0, 0, 18)) if len(sflex) else 0.0
    if args.no_knee_bias: bias = 0.0
    raise_ = np.full(F, np.inf)
    for S in goals:
        fl = dd[S]['flex']; w = np.clip((70 - fl) / 40, 0, 1)
        ft_ = np.maximum(fl - bias * w, np.minimum(fl, 6.0))
        d_new = np.sqrt(a * a + bb * bb + 2 * a * bb * np.cos(np.radians(ft_)))
        vec = goals[S] - dd[S]['H']; d_old = np.linalg.norm(vec, axis=1)
        d_new = np.maximum(d_new, d_old)
        vy = -vec[:, 1] / np.maximum(d_old, 1e-9)  # how vertical the leg is
        r = (d_new - d_old) * np.clip(vy, 0, 1)
        raise_ = np.where(sup[S], np.minimum(raise_, r), raise_)
    raise_[~np.isfinite(raise_)] = 0
    raise_ = gauss_smooth(raise_[:, None], 2.0)[:, 0]
    hips[:, 1] += raise_
    # ---- legs: two-bone IK to the scaled source ankle path
    for S in ('Left', 'Right'):
        up, lg = S + 'UpLeg', S + 'Leg'
        H = hips + np.einsum('fij,j->fi', Wt['Hips'], rig[up]['t'])
        A = goals[S]
        d_vec = A - H; d = np.linalg.norm(d_vec, axis=1); u = d_vec / d[:, None]
        dcl = np.clip(d, abs(a - bb) + 1e-4, (a + bb) * 0.99995)
        ca = np.clip((a * a + dcl * dcl - bb * bb) / (2 * a * dcl), -1, 1); sa = np.sqrt(1 - ca * ca)
        # knee plane from the thigh's hinge axis (fixed in the thigh frame): the knee bends forward only, thigh + shin
        # are rebuilt as a pure hinge (no knee twist / varus); the foot keeps its world rotation (twist goes to the ankle)
        n_up, n_lg = hinge_local(rig, S)
        n = np.einsum('fij,j->fi', Wt[up], n_up); n = n - np.einsum('fi,fi->f', n, u)[:, None] * u
        n /= np.linalg.norm(n, axis=1, keepdims=True)
        v = np.cross(u, n)
        K = H + a * (ca[:, None] * u + sa[:, None] * v)
        Aeff = H + dcl[:, None] * u
        Wt[up] = frame_from(np.array([0, 1.0, 0]), n_up, (K - H) / a, n)
        shin = Aeff - K; shin /= np.linalg.norm(shin, axis=1, keepdims=True)
        Wt[lg] = frame_from(np.array([0, 1.0, 0]), n_lg, shin, n)
    # ---- floor: planted ankles at their bind height
    def tgt_points(hipsP):
        out = {}
        for S in ('Left', 'Right'):
            H = hipsP + np.einsum('fij,j->fi', Wt['Hips'], rig[S + 'UpLeg']['t'])
            K = H + np.einsum('fij,j->fi', Wt[S + 'UpLeg'], rig[S + 'Leg']['t'])
            A = K + np.einsum('fij,j->fi', Wt[S + 'Leg'], rig[S + 'Foot']['t'])
            Tt = A + np.einsum('fij,j->fi', Wt[S + 'Foot'], rig[S + 'ToeBase']['t'])
            out[S] = (H, K, A, Tt)
        return out
    pts = tgt_points(hips)
    ank_bind = rig['LeftFoot']['P'][1]; toe_bind = rig['LeftToeBase']['P'][1]
    low = np.minimum(np.minimum(pts['Left'][2][:, 1] - ank_bind, pts['Right'][2][:, 1] - ank_bind),
                     np.minimum(pts['Left'][3][:, 1] - toe_bind, pts['Right'][3][:, 1] - toe_bind))
    slow_y = []; slow_ball = {}
    for S in ('Left', 'Right'):
        A = pts[S][2]; sp = np.zeros(F); sp[1:] = np.linalg.norm(np.diff(A, axis=0), axis=1) * 30
        sl = (sp < 0.08) & (A[:, 1] - ank_bind < np.percentile(A[:, 1] - ank_bind, 50))
        slow_y.append(A[sl, 1] - ank_bind); slow_ball[S] = sl
    sy = np.concatenate(slow_y)
    floor = float(np.median(sy)) if len(sy) >= 10 else float(np.percentile(low, 30))
    if args.floor is not None: floor = args.floor
    hips[:, 1] -= floor
    pts = tgt_points(hips)
    # ---- foot roll: pitch the target foot so its ball (ToeBase joint) follows the source ball height above its flat
    # level (the cartoon foot is ~2x longer than the scaled CMU foot, so copying the pitch alone sinks the toes at
    # toe-off). Full weight near the ground, fading out 4-8 cm above it (swing, sitting, kneeling stay untouched).
    foot_len = float(np.linalg.norm(rig['LeftToeBase']['t']))
    for S in ('Left', 'Right'):
        ball_y = spos(S + 'ToeBase')[:, 1] * s - floor
        sl = slow_ball[S]; flat = float(np.median(ball_y[sl])) if sl.sum() >= 5 else float(np.percentile(ball_y, 10))
        rel = ball_y - flat; A = pts[S][2]
        goal = toe_bind + np.maximum(rel, -0.01)
        v = np.einsum('fij,j->fi', Wt[S + 'Foot'], rig[S + 'ToeBase']['t'])
        vy = np.clip(goal - A[:, 1], -0.97 * foot_len, 0.97 * foot_len)
        hv = v.copy(); hv[:, 1] = 0; hn = np.linalg.norm(hv, axis=1); hn[hn < 1e-9] = 1e-9
        nh = np.sqrt(np.maximum(foot_len ** 2 - vy ** 2, 0))
        v2 = hv / hn[:, None] * nh[:, None]; v2[:, 1] = vy
        w = np.clip((0.08 - np.maximum(rel, A[:, 1] - ank_bind)) / 0.04, 0, 1)
        qfix = mat_to_quat(arc_batch(v, v2)); qfix[qfix[:, 3] < 0] *= -1
        qw = qfix * w[:, None]; qw[:, 3] += (1 - w); qw /= np.linalg.norm(qw, axis=1, keepdims=True)
        Wt[S + 'Foot'] = quat_to_mat(qw) @ Wt[S + 'Foot']
    pts = tgt_points(hips)
    # ---- local deltas
    q = np.zeros((F, len(BONES), 4))
    for bi, b in enumerate(BONES):
        p = rig[b]['parent']; Wl = Wt[b] if p is None else np.einsum('fji,fjk->fik', Wt[p], Wt[b])
        dl = np.einsum('ji,fjk->fik', rig[b]['L'], Wl); q[:, bi] = continuous(mat_to_quat(dl))
    # ---- scaled source points for contact detection (same floor)
    def sc(name): v = spos(name) * s; v[:, 1] -= floor; return v
    src_pts = {S: {'ankle': sc(S + 'Foot'), 'toe': sc(S + 'ToeBase')} for S in ('Left', 'Right')}
    res = {'id': cid, 'fps': 30, 'frames': F, 'bones': BONES, 'scale': s, 'floor': floor, 'kneeBias': bias, 'srcLeg': src_leg,
           'rig': 'storage/media/episode-58-cast/mary.glb', 'legLen': float(rig['Hips']['P'][1]),
           'q': np.round(q.reshape(-1), 5).tolist(), 'hipsPos': np.round(hips, 5).tolist(),
           'src': {S: {k: np.round(v, 5).tolist() for k, v in src_pts[S].items()} for S in src_pts},
           'tgtAnkle': {S: np.round(pts[S][2], 5).tolist() for S in pts}, 'tgtToe': {S: np.round(pts[S][3], 5).tolist() for S in pts}}
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, cid + '.json'), 'w') as fh: json.dump(res, fh, separators=(',', ':'))
    print('RETARGET', cid, 'frames', F, 'scale %.5f floor %.4f kneeBias %.1f' % (s, floor, bias), '%.1fs' % (time.time() - t0), flush=True)

def main():
    argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
    ap = argparse.ArgumentParser(); ap.add_argument('--ids', default=''); ap.add_argument('--all', action='store_true')
    ap.add_argument('--force', action='store_true'); ap.add_argument('--rig', default=RIG_GLB)
    ap.add_argument('--no-knee-bias', dest='no_knee_bias', action='store_true')
    ap.add_argument('--floor', type=float, default=None, help='override the detected floor offset (metres, one id only)')
    a = ap.parse_args(argv); rig = load_rig(a.rig)
    ids = sorted(f[:-4] for f in os.listdir(RAW) if f.endswith('.bvh')) if a.all else [x for x in a.ids.split(',') if x]
    for cid in ids:
        dst = os.path.join(OUT, cid + '.json')
        if not a.force and os.path.exists(dst) and os.path.getmtime(dst) > os.path.getmtime(__file__): continue
        retarget(cid, rig, a)

if __name__ == '__main__':
    main()
