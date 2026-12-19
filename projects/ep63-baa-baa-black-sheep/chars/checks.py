# Acceptance checks of PLAN-A section 7, measured on the exported GLBs.
# blender -b --python checks.py -- <castDir> <out.json> [names]
import bpy, bmesh, sys, math, os, json, struct
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
import numpy as np
a = sys.argv[sys.argv.index('--') + 1:]
src, out = a[0], a[1]
names = a[2].split(',') if len(a) > 2 else ['pip', 'teo', 'ama', 'nico', 'granny', 'bea']
here = os.path.dirname(os.path.abspath(__file__))
RES = json.load(open(out)) if os.path.exists(out) else {}
MORPHS = None
def gltf_json(p):
    with open(p, 'rb') as f:
        f.read(12); n, _ = struct.unpack('<II', f.read(8)); return json.loads(f.read(n))
for name in names:
    spec = json.load(open(os.path.join(here, 'specs', name + '.json'))); H = spec['height']
    bpy.ops.wm.read_factory_settings(use_empty=True)
    path = os.path.join(src, name + '.glb')
    bpy.ops.import_scene.gltf(filepath=path)
    meshes = [o for o in bpy.data.objects if o.type == 'MESH' and not o.name.startswith('Icosphere')]
    rig = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
    bpy.context.view_layer.update()
    r = RES[name] = {}
    # ---- contract (A13)
    J = gltf_json(path)
    morphs = set()
    for m in J['meshes']: morphs.update(m.get('extras', {}).get('targetNames', []))
    old = gltf_json(os.path.join(os.environ.get('REF', src.replace('-v2', '')), name + '.glb'))   # REF = the ep 57 v4 cast: same bones and morphs
    omorphs = set()
    for m in old['meshes']: omorphs.update(m.get('extras', {}).get('targetNames', []))
    bones = lambda j: sorted(j['nodes'][i]['name'] for i in j['skins'][0]['joints'])
    r['bones_same'] = bones(J) == bones(old); r['bones'] = len(bones(J))
    r['morphs'] = len(morphs); r['morphs_missing'] = sorted(omorphs - morphs)
    if name == 'santa': r['bell_nodes'] = sorted(n['name'] for n in J['nodes'] if n.get('name', '').startswith('bell_belt'))
    r['glb_MB'] = round(os.path.getsize(path) / 1e6, 2)
    tris = 0
    for o in meshes: o.data.calc_loop_triangles(); tris += len(o.data.loop_triangles)
    r['triangles'] = tris; r['draw_meshes'] = len(meshes)
    r['metalness_max'] = max(m.get('pbrMetallicRoughness', {}).get('metallicFactor', 1.0) for m in J['materials'])
    def world(o, dg):
        ev = o.evaluated_get(dg); me = ev.to_mesh()
        v = [ev.matrix_world @ x.co for x in me.vertices]; p = [tuple(f.vertices) for f in me.polygons]
        nrm = [(ev.matrix_world.to_3x3() @ x.normal).normalized() for x in me.vertices]
        ev.to_mesh_clear(); return v, p, nrm
    dg = bpy.context.evaluated_depsgraph_get()
    base = {o.name: world(o, dg) for o in meshes}
    face_re = ('m_head', 'm_neck', 'ear', 'Eye', 'Lash', 'Brow', 'Cheek', 'nose', 'mouth', 'apple', 'dimple', 'mole', 'crinkle', 'freckle')
    r['height_head'] = round(max(v.z for v in base['m_head'][0]), 4)
    # ---- garments
    gar = [o for o in meshes if o.name.startswith('m_g_')]
    def bvh_names(ns, data):
        V, P = [], []
        for n in ns:
            v, p, _ = data[n]; b = len(V); V += v; P += [tuple(b + i for i in f) for f in p]
        return BVHTree.FromPolygons(V, P)
    # A6 textures on every garment
    bad = []
    for o in gar:
        for m in o.data.materials:
            b = m.node_tree.nodes.get('Principled BSDF')
            if not (b.inputs['Base Color'].is_linked and b.inputs['Normal'].is_linked): bad.append(o.name)
    r['garments'] = len(gar); r['garments_without_two_maps'] = bad
    # A1 profile: outermost cloth radius along rays toward the vertical axis
    sleeves = ('sleeve57', 'cuff57')
    LOFTS = ('m_g_coat', 'm_g_jumper', 'm_g_seat', 'm_g_skirt', 'm_g_cardigan', 'm_g_blouse', 'm_g_apron', 'm_g_bib')
    body_g = [n for n in LOFTS if n in base]      # the garment surfaces themselves; pockets, belts, fur, straps are sewn-on edges by design
    B_ = bvh_names(body_g, base)
    neck_y = (H - H * spec['headRatio']) - 0.005 * H
    y0, y1 = 0.08 * H, neck_y - 0.075 * H
    steps = []
    for ang in (0, 45, -45, 90, -90, 135, -135, 180):
        th = math.radians(ang); d = Vector((math.sin(th), -math.cos(th), 0))
        prof = []
        y = y0
        while y < y1:
            o_ = Vector((d.x * 2 * H, d.y * 2 * H - 0.006 * H, y))
            h = B_.ray_cast(o_, -d, 4 * H)
            prof.append((y, None if h[0] is None else math.hypot(h[0].x, h[0].y + 0.006 * H)))
            y += 0.0025 * H
        rr = [p[1] for p in prof]
        i = 6
        while i < len(rr):
            if rr[i] is not None and rr[i - 1] is not None:
                jump = rr[i] - rr[i - 1]
                prev = [rr[k] - rr[k - 1] for k in range(i - 5, i) if rr[k] is not None and rr[k - 1] is not None]
                trend = float(np.median(prev)) if prev else 0.0
                if abs(jump) > 0.004 * H and abs(jump - trend) > 0.003 * H:
                    steps.append((ang, round(prof[i][0] / H, 3), round(jump / H, 4))); i += 3
            i += 1
    r['profile_steps'] = len(steps)
    ys = sorted({round(s[1] / 0.02) * 0.02 for s in steps}); r['profile_step_heights_H'] = [round(v, 2) for v in ys]
    r['profile_steps_list'] = steps[:60]
    # A2 / A3: open boundary loops of the garment meshes
    hems, level = [], []
    for o in gar:
        v, p, _ = base[o.name]
        bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
        edges = {e for e in bm.edges if e.is_boundary}
        while edges:
            e = edges.pop(); stack = [e]; loop = {e.verts[0], e.verts[1]}
            while stack:
                e_ = stack.pop()
                for vt in e_.verts:
                    for f in vt.link_edges:
                        if f in edges: edges.remove(f); stack.append(f); loop.update(f.verts)
            z = np.array([(o.matrix_world @ x.co).z for x in loop])
            hidden = ('leg57' in o.name) or (o.name in ('m_g_jumper', 'm_g_blouse') and z.mean() < H * spec.get('hipRatio', 0.235) + 0.10 * H) or (o.name == 'm_g_skirt' and z.mean() > H * spec.get('hipRatio', 0.235) + 0.05 * H)
            if len(loop) > 12 and not hidden and z.std() < 0.002 * H: level.append((o.name, round(float(z.mean()) / H, 3), round(float(z.std()) / H, 4), len(loop)))
        bm.free()
    r['level_boundary_loops'] = level
    for tag in ('m_g_coat', 'm_g_skirt', 'm_g_apron', 'm_g_cardigan', 'm_g_tunic', 'm_g_pina', 'm_g_shirt', 'm_g_suit'):
        if tag not in base: continue
        # hem = lowest vertex per angle bin
        v = base[tag][0]; bins = [[] for _ in range(36)]
        for q in v:
            a_ = math.atan2(q.x, -(q.y + 0.006 * H)); bins[int((a_ + math.pi) / (2 * math.pi) * 36 + 0.5) % 36].append((q.z, math.hypot(q.x, q.y + 0.006 * H)))
        ok = [min(b) for b in bins if b]
        if tag == 'm_g_cardigan': ok = [min(b) for k, b in enumerate(bins) if b and not 13 <= k <= 23]   # open front
        if tag == 'm_g_apron': ok = [min(b) for b in bins if len(b) > 6]
        z = np.array([p[0] for p in ok]); rad = np.array([p[1] for p in ok])
        sp = np.abs(np.fft.rfft(rad - rad.mean()))[1:30]
        osc = z - np.convolve(np.r_[z[-4:], z, z[:4]], np.ones(9) / 9, 'valid')
        peaks = int(sum(1 for i in range(len(osc)) if osc[i] > osc[i - 1] and osc[i] >= osc[(i + 1) % len(osc)] and osc[i] > 0.0002))
        hems.append(dict(mesh=tag[4:], range_H=round(float(z.max() - z.min()) / H, 4), std_H=round(float(z.std()) / H, 4), crests=peaks,
                         top_harmonic_share=round(float(sp.max() / (sp.sum() + 1e-9)), 2)))
    r['hems'] = hems
    # A4 clipping: legs (the only body left under cloth) outside the outer garment, in poses
    def pose(angles, axis='X'):
        for n, deg in angles:
            pb = rig.pose.bones[n]; h = pb.head.copy()
            pb.matrix = Matrix.Translation(h) @ Matrix.Rotation(math.radians(deg), 4, axis) @ Matrix.Translation(-h) @ pb.matrix
            bpy.context.view_layer.update()
    def unpose():
        for pb in rig.pose.bones: pb.matrix_basis.identity()
        bpy.context.view_layer.update()
    poses = {'rest': ([], 'X'), 'stride': ([('LeftUpLeg', -32), ('RightUpLeg', 22), ('RightLeg', 20)], 'X'),
             'crouch': ([('LeftUpLeg', -22), ('RightUpLeg', -22), ('LeftLeg', 34), ('RightLeg', 34)], 'X'),
             'raise': ([('LeftArm', -105), ('RightArm', 105)], 'Y')}
    if name == 'santa': poses['sit'] = ([('LeftUpLeg', -84), ('RightUpLeg', -84), ('LeftLeg', 82), ('RightLeg', 82)], 'X')
    clip = {}
    legs = [o for o in gar if 'leg57' in o.name]
    covers = [o for o in gar if o.name in ('m_g_coat', 'm_g_skirt', 'm_g_seat', 'm_g_tunic', 'm_g_suit', 'm_g_shirt', 'm_g_pina')]
    hip_z = H * spec.get('hipRatio', 0.235)
    for pn, (ang, ax) in poses.items():
        unpose(); pose(ang, ax); dg = bpy.context.evaluated_depsgraph_get()
        cov = {o.name: world(o, dg) for o in covers}
        CB = bvh_names(list(cov), cov)
        nout = 0; tot = 0
        for o in legs:
            v, _, nr = world(o, dg)
            for i, q in enumerate(v):
                tot += 1
                # poked through = no cloth outside the vertex, but cloth between it and the body axis
                axis = Vector((0, -0.006 * H, q.z)); d = q - axis
                if d.length < 1e-4: continue
                dist = d.length; d.normalize()
                if CB.ray_cast(q - d * 0.001 * H, d, H)[0] is None and CB.ray_cast(q - d * 0.001 * H, -d, dist)[0] is not None: nout += 1
        clip[pn] = [nout, tot]
    unpose(); r['leg_vertices_outside_cloth'] = clip
    # A5 hands and cuffs
    hands_ = [n for n in base if n.startswith('m_') and n.endswith('hand')]
    limb = 0.036 * H * spec['build'] * spec.get('limbK', 1.0)
    pen = 0; cuffmax = 0.0; gap = []
    for side, m in (('Left', 1), ('Right', -1)):
        wr = rig.matrix_world @ rig.data.bones[side + 'Hand'].head_local; el = rig.matrix_world @ rig.data.bones[side + 'ForeArm'].head_local
        d = (wr - el).normalized()
        sv = base['m_g_%ssleeve60' % side][0]
        S = [((q - wr).dot(d), (q - wr - d * (q - wr).dot(d)).length) for q in sv]
        end = max(s for s, _ in S); gap.append(-end / H)
        cuffmax = max(cuffmax, max(rr for s, rr in S if s > end - 0.02 * H) / limb)
        for q in base['m_%shand' % side][0]:
            s = (q - wr).dot(d); rr = (q - wr - d * s).length
            if -0.03 * H < s < end:
                near = [x for t, x in S if abs(t - s) < 0.012 * H]
                if near and rr > max(near) - 0.002: pen += 1
    r['hand_vertices_through_sleeve'] = pen; r['cuff_outer_over_limb'] = round(cuffmax, 3); r['sleeve_end_before_wrist_H'] = round(min(gap), 4)
    # arm length
    bl = lambda n: rig.matrix_world @ rig.data.bones[n].head_local
    r['armLength'] = round((bl('LeftForeArm') - bl('LeftArm')).length + (bl('LeftHand') - bl('LeftForeArm')).length, 4)
    # silhouettes (A10): front projection rasterised, scaled to one height
    N = 256; img = np.zeros((N, N), bool)
    zmax = max(v.z for d_ in base.values() for v in d_[0])
    for n_, (v, p, _) in base.items():
        P2 = np.array([[q.x, q.z] for q in v])
        for f in p:
            for k in range(1, len(f) - 1):
                tri = P2[[f[0], f[k], f[k + 1]]] / zmax * (N - 2); tri[:, 0] += N / 2
                x0, x1 = int(max(0, tri[:, 0].min())), int(min(N - 1, tri[:, 0].max() + 1)); ya, yb = int(max(0, tri[:, 1].min())), int(min(N - 1, tri[:, 1].max() + 1))
                if x1 < x0 or yb < ya: continue
                X, Y = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(ya, yb + 1) + 0.5)
                A_, B2, C_ = tri
                den = (B2[1] - C_[1]) * (A_[0] - C_[0]) + (C_[0] - B2[0]) * (A_[1] - C_[1])
                if abs(den) < 1e-9: continue
                l1 = ((B2[1] - C_[1]) * (X - C_[0]) + (C_[0] - B2[0]) * (Y - C_[1])) / den
                l2 = ((C_[1] - A_[1]) * (X - C_[0]) + (A_[0] - C_[0]) * (Y - C_[1])) / den
                img[ya:yb + 1, x0:x1 + 1] |= (l1 >= -0.01) & (l2 >= -0.01) & (l1 + l2 <= 1.01)
    np.save(os.path.join(os.path.dirname(out), name + '_sil.npy'), img)
    # A8 face numbers from the built meshes
    hv = np.array([[q.x, q.z] for q in base['m_head'][0]])
    zlo, zhi = hv[:, 1].min(), hv[:, 1].max(); hh = (zhi - zlo) / 2; zc = (zhi + zlo) / 2
    W = hv[:, 0].max() - hv[:, 0].min()
    wat = lambda u: 2 * np.abs(hv[np.abs((hv[:, 1] - zc) / hh - u) < 0.07, 0]).max()
    def ext(n):
        v = np.array([[q.x, q.z] for q in base[n][0]]); return v[:, 0].max() - v[:, 0].min(), v[:, 1].max() - v[:, 1].min(), v.mean(0)
    ew = ext('m_LeftEye_white'); er = ext('m_RightEye_white'); br = ext('m_LeftBrow'); no = ext('m_nose'); lip = base['m_mouth_lips'][0]
    lx = np.array([[q.x, q.z] for q in lip]); mwid = lx[:, 0].max() - lx[:, 0].min()
    corner = (lx[np.abs(lx[:, 0]) > mwid * 0.47, 1].mean() - lx[np.abs(lx[:, 0]) < mwid * 0.05, 1].mean()) / hh
    bx = np.array([[q.x, q.z] for q in base['m_LeftBrow'][0]]); mid = bx[np.abs(bx[:, 0] - br[2][0]) < br[0] * 0.08, 1]
    ear = [n for n in base if n in ('m_Leftear', 'm_Leftear.001')]
    earh = ext(ear[0])[1] if ear else None
    r['face'] = dict(aspect=W / (zhi - zlo), jaw=wat(-0.6) / W, crown=wat(0.6) / W, eyeWH=ew[0] / ew[1], eyeW=ew[0] / W, eyeGap=abs(ew[2][0] - er[2][0]) / W,
                     brow=(mid.max() - mid.min()) / hh, nose=no[0] / W, mouth=mwid / W, lift=corner + 0.2, ear=(earh if earh else 0.2 * spec['earK'] * hh * 2) / (zhi - zlo))
    json.dump(RES, open(out, 'w'), indent=1)
    print('CHECKED', name)
# ---- pairs
ids = [n for n in RES if not n.startswith('_')]
K = ['aspect', 'jaw', 'crown', 'eyeWH', 'eyeW', 'eyeGap', 'brow', 'nose', 'mouth', 'lift', 'ear']
pairs = []; iou = []
for i, x in enumerate(ids):
    for y in ids[i + 1:]:
        fx, fy_ = RES[x]['face'], RES[y]['face']
        n = sum(1 for k in K if abs(fx[k] - fy_[k]) / max(1e-6, (abs(fx[k]) + abs(fy_[k])) / 2) >= 0.12)
        pairs.append((n, x, y))
        A_ = np.load(os.path.join(os.path.dirname(out), x + '_sil.npy')); B2 = np.load(os.path.join(os.path.dirname(out), y + '_sil.npy'))
        iou.append((round(float((A_ & B2).sum() / (A_ | B2).sum()), 3), x, y))
RES['_pairs'] = dict(face_min_differing_of_11=min(pairs), face_pairs_under_4=[p for p in pairs if p[0] < 4], silhouette_iou_max=max(iou), silhouette_pairs_over_088=[p for p in iou if p[0] >= 0.88])
json.dump(RES, open(out, 'w'), indent=1)
