# Rig v3 upgrade for any humanoid made by build_cartoon.py (see RIG-V3.md). Keeps the 26 core bones untouched (names,
# parents, rest/bind orientations), adds finger chains, twist bones and secondary (cloth/veil/hair/beard/sash) chains,
# re-weights the skin, optionally raises long hems, and exports a new GLB. Never writes next to the input.
#   blender -b --python-exit-code 1 --python upgrade_rig_v3.py -- <in.glb|in.blend> <outDir> [--hem auto|<metres>|0] [--skin-legs]
# Input: the builder's GLB; its sibling .blend (same name) is used when present (exact, the builder's own scene);
# without it the GLB is imported (experimental: check the bind report of validate_rig.mjs).
import bpy, json, math, os, sys
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:]
SRC, OUT = os.path.abspath(argv[0]), os.path.abspath(argv[1])
OPT = {'hem': 'auto', 'skin_legs': False, 'wings': 0.0}
i = 2
while i < len(argv):
    if argv[i] == '--hem': OPT['hem'] = argv[i + 1]; i += 2
    elif argv[i] == '--wings': OPT['wings'] = float(argv[i + 1]); i += 2
    elif argv[i] == '--skin-legs': OPT['skin_legs'] = True; i += 1
    else: raise SystemExit('unknown option ' + argv[i])
NAME = os.path.splitext(os.path.basename(SRC))[0]
assert os.path.normcase(os.path.dirname(SRC)) != os.path.normcase(OUT), 'outDir must differ from the input folder (never overwrite a delivered cast)'
os.makedirs(OUT, exist_ok=True)

blend = os.path.splitext(SRC)[0] + '.blend'
if os.path.exists(blend):
    bpy.ops.wm.open_mainfile(filepath=blend); SOURCE = 'blend'
else:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=SRC, bone_heuristic='TEMPERANCE'); SOURCE = 'glb'

def sm01(x): x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)
def lerp(a, b, t): return a + (b - a) * t

rig = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
MW = rig.matrix_world.copy()
CORE = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LeftShoulder', 'RightShoulder', 'LeftArm', 'RightArm', 'LeftForeArm',
        'RightForeArm', 'LeftHand', 'RightHand', 'LeftHandIndex1', 'RightHandIndex1', 'LeftHandThumb1', 'RightHandThumb1', 'LeftUpLeg',
        'RightUpLeg', 'LeftLeg', 'RightLeg', 'LeftFoot', 'RightFoot', 'LeftToeBase', 'RightToeBase']
missing = [b for b in CORE if b not in rig.data.bones]
if missing: raise SystemExit('not a builder humanoid, missing bones: %s' % missing)
if any(b.name.startswith('RobeFront') or b.name.startswith('LeftHandMiddle') for b in rig.data.bones):
    raise SystemExit('already rig v3')

def BH(n): return MW @ rig.data.bones[n].head_local
def BT(n): return MW @ rig.data.bones[n].tail_local
SIDES = {'Left': 1, 'Right': -1}
FRONT = Vector((0, -1, 0))                      # Blender: the character faces -Y, up is +Z, its left is +X
H = max((o.matrix_world @ v.co).z for o in bpy.data.objects if o.type == 'MESH' for v in o.data.vertices)
hipZ, kneeZ, ankleZ = BH('Hips').z, BH('LeftLeg').z, BH('LeftFoot').z
neckZ = BH('Neck').z
TRX = abs(BH('LeftUpLeg').x) / 0.55             # builder: leg_x = torso_rx * 0.55
TOPZ = hipZ + 0.05 * H                          # where the skirt starts to hang (robe_w ramp start)
meshes = [o for o in bpy.data.objects if o.type == 'MESH' and any(m.type == 'ARMATURE' for m in o.modifiers)]

def wpos(o): mw = o.matrix_world; return [mw @ v.co for v in o.data.vertices]
def read_w(o):
    nm = {g.index: g.name for g in o.vertex_groups}; W = []
    for v in o.data.vertices:
        d = {}
        for g in v.groups:
            if g.weight > 0 and g.group in nm: d[nm[g.group]] = d.get(nm[g.group], 0.0) + g.weight
        W.append(d)
    return W
def write_w(o, W):
    o.vertex_groups.clear(); groups = {}
    for i_, ws in enumerate(W):
        tot = sum(ws.values()) or 1.0
        for b, w in ws.items():
            if w / tot > 0.003:
                if b not in groups: groups[b] = o.vertex_groups.new(name=b)
                groups[b].add([i_], w / tot, 'REPLACE')
def mix(a, b, t):
    out = {k: v * (1 - t) for k, v in a.items()}
    for k, v in b.items(): out[k] = out.get(k, 0.0) + v * t
    return out
def groups_of(o): return {g.name for g in o.vertex_groups}
def ang(p): return math.atan2(p.x, -p.y)       # 0 = front, +pi/2 = the character's left
def at_angle(a, r, z): return Vector((r * math.sin(a), -r * math.cos(a), z))

# ------------------------------------------------------------------ classify the parts
def kind(o):
    n, g = o.name.lower(), groups_of(o)
    zs = [p.z for p in wpos(o)]
    if 'sashtail' in n: return 'tail'
    if 'veil' in n: return 'veil'
    if 'beard' in n: return 'beard'
    if any(s + 'HandIndex1' in g for s in SIDES): return 'hand'
    if {'Hips', 'LeftUpLeg', 'LeftLeg'} <= g and (g & {'Spine', 'Spine1', 'Spine2'}) and min(zs) < kneeZ: return 'cloak' if 'cloak' in n else 'skirt'
    if g == {'Head'} and any(k in n for k in ('hair', 'lock', 'part', 'ponytail', 'tail', 'quiff')): return 'hair'
    return 'other'
KIND = {o.name: kind(o) for o in meshes}
skirts = [o for o in meshes if KIND[o.name] in ('skirt', 'cloak')]
veils = [o for o in meshes if KIND[o.name] == 'veil']

# ------------------------------------------------------------------ hem raise (one delta for all long garments, layers keep their order)
def hem_mean(o):
    zs = sorted(p.z for p in wpos(o)); lo = zs[0]
    ring = [z for z in zs if z < lo + 0.02 * H]
    return sum(ring) / len(ring)
HEM = {'delta': 0.0}
long_ = [o for o in skirts if KIND[o.name] == 'skirt']
if long_:
    lowest = min(hem_mean(o) for o in long_)
    if OPT['hem'] == 'auto': target = ankleZ + 0.30 * (kneeZ - ankleZ); delta = max(0.0, target - lowest)
    else: delta = float(OPT['hem'])
    HEM.update(lowestBefore=round(lowest, 4), delta=round(delta, 4))
    if delta > 1e-4:
        for o in skirts:
            hm = hem_mean(o); ztop = kneeZ + 0.06 * H; zb = hm + 0.05 * H   # the hem band moves up whole; knee to band compresses
            imw = o.matrix_world.inverted(); mw = o.matrix_world
            for v in o.data.vertices:
                p = mw @ v.co
                if p.z < ztop:
                    k = sm01((ztop - p.z) / max(1e-4, ztop - zb))
                    p.z += delta * k; v.co = imw @ p
        HEM['after'] = {o.name: round(hem_mean(o), 4) for o in skirts}

if OPT['skin_legs']:          # lower legs now show below the raised hem: skin-tone legs like the feet (only if they were cloth-coloured)
    skinmat = bpy.data.materials.get('footSkin') or bpy.data.materials.get('skin')
    for s in SIDES:
        o = bpy.data.objects.get('m_' + s + 'leg')
        if o and skinmat and o.data.materials and o.data.materials[0].name not in ('skinV', 'skin', 'footSkin'):
            o.data.materials[0] = skinmat

# hidden legs get slimmer (standoff under long garments): from the lowest hem up the leg surface is pulled 30 % toward
# its bone axis; the visible part below the hem keeps its shape (identity), so a flexing thigh or shin stays inside the cloth
LEGSLIM = {}
if long_:
    hem_lo = min(hem_mean(o) for o in long_)
    for s in SIDES:
        o = next((x for x in meshes if x.name.lower() == 'm_' + s.lower() + 'leg'), None)
        if not o: continue
        segs_ = [(BH(s + 'UpLeg'), BH(s + 'Leg')), (BH(s + 'Leg'), BH(s + 'Foot'))]
        imw = o.matrix_world.inverted(); mw = o.matrix_world; n_ = 0
        for v in o.data.vertices:
            p = mw @ v.co; k = 0.30 * sm01((p.z - hem_lo) / 0.02)
            if k <= 0: continue
            best = None
            for a0, a1 in segs_:
                ab = a1 - a0; t = max(0.0, min(1.0, (p - a0).dot(ab) / ab.length_squared)); q = a0 + ab * t
                if best is None or (p - q).length < (p - best).length: best = q
            v.co = imw @ (p + (best - p) * k); n_ += 1
        LEGSLIM[o.name] = n_
    HEM["legSlim"] = {"above": round(hem_lo, 3), 'k': 0.30, 'verts': LEGSLIM}

# cloak standoff (gate scan 4): over the thighs, hips and torso the cloak keeps >= 3 cm (+3 mm) clear of every layer under it
# (tunic, sash, sash tail, body, legs; arms excluded, they move on their own). Pushed out along the body's radial direction,
# the push field smoothed over the cloak so the shape stays smooth; only where it was closer than that.
from mathutils.bvhtree import BVHTree
CLOAK = {}
cloaks = [o for o in meshes if KIND[o.name] == 'cloak']
BODYB = {'Hips', 'Spine', 'Spine1', 'Spine2', 'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg'}
def body_tree(skip):
    iv, iff = [], []
    for o in meshes:
        if KIND[o.name] in skip: continue
        Wo = read_w(o); dom = [max(w, key=w.get) if w else None for w in Wo]; base = len(iv); iv += wpos(o)
        for f in o.data.polygons:
            if all(dom[i] in BODYB for i in f.vertices): iff.append([base + i for i in f.vertices])
    return BVHTree.FromPolygons(iv, iff)
# the sash tail hung along the cloak's open front edge, 0-1 cm behind it, so every stride carried it out past the edge (gate scan 4).
# It moves (whole, same shape) toward the centre until it is 3 cm inside the edge, and forward/back with the body's front curve
# so it keeps its standoff over the belt and tunic.
tails = [o for o in meshes if KIND[o.name] == 'tail']
if cloaks and tails:
    ptree = body_tree(('cloak', 'tail', 'hand', 'hair', 'veil', 'beard')); cyc = BH('Hips').y
    CP = [p for c in cloaks for p in wpos(c) if p.y < cyc]
    def front_y(x, z):
        hit = ptree.ray_cast(Vector((x, cyc - 1.0, z)), Vector((0, 1, 0)), 2.0)
        return hit[0].y if hit[0] is not None else None
    for o in tails:
        TP = wpos(o); side = 1 if sum(p.x for p in TP) > 0 else -1; need = 0.0
        for p in TP:
            xs = [side * c.x for c in CP if abs(c.z - p.z) < 0.01 and side * c.x > 0]
            if xs: need = max(need, side * p.x - (min(xs) - 0.03))
        if need > 1e-3:
            imw = o.matrix_world.inverted()
            for v, p in zip(o.data.vertices, TP):
                q = Vector((p.x - side * need, p.y, p.z)); f0, f1 = front_y(p.x, p.z), front_y(q.x, p.z)
                if f0 is not None and f1 is not None: q.y += f1 - f0
                v.co = imw @ q
        CLOAK['tailShift'] = round(-side * need, 4)
if cloaks:
    itree = body_tree(('cloak', 'hand', 'hair', 'veil', 'beard'))
    SO = 0.033; zlo = kneeZ; zhi = (BH('Spine2') + BT('Spine2')).z / 2; cy = BH('Hips').y
    for o in cloaks:
        mw = o.matrix_world; imw = mw.inverted(); P0 = wpos(o)
        nb = [[] for _ in o.data.vertices]
        for e in o.data.edges: a, b = e.vertices; nb[a].append(b); nb[b].append(a)
        disp = [0.0] * len(P0)
        rad = []
        for p in P0:
            r = Vector((p.x, p.y - cy, 0.0)); rad.append(r.normalized() if r.length > 1e-6 else Vector((0, -1, 0)))
        before = None
        for it in range(6):
            need = [0.0] * len(P0); worst = 9.0
            for i_, p in enumerate(P0):
                q = p + rad[i_] * disp[i_]
                fz = sm01((q.z - (zlo - 0.03 * H)) / (0.03 * H)) * sm01(((zhi + 0.03 * H) - q.z) / (0.03 * H))
                if fz <= 0: continue
                co, _n, _f, d = itree.find_nearest(q, 0.10)
                if co is None: continue
                cl = d if (q - co).dot(rad[i_]) > 0 else -d
                if fz > 0.99: worst = min(worst, cl)
                need[i_] = max(0.0, SO - cl) * fz
            if before is None: before = worst
            if max(need) < 5e-4: break
            for _ in range(3):        # spread each push over its neighbours (never lower than the vertex's own need)
                need = [max(need[i_], 0.5 * need[i_] + 0.5 * sum(need[j] for j in nb[i_]) / len(nb[i_])) if nb[i_] else need[i_] for i_ in range(len(need))]
            disp = [disp[i_] + need[i_] for i_ in range(len(disp))]
        for i_, v in enumerate(o.data.vertices): v.co = imw @ (P0[i_] + rad[i_] * disp[i_])
        CLOAK[o.name] = {'standoff': SO, 'minClearBefore': round(before, 4), 'minClearAfter': round(worst, 4), 'pushMax': round(max(disp), 4),
                         'pushed': sum(1 for x in disp if x > 0.002), 'verts': len(disp)}
    HEM['cloakStandoff'] = CLOAK

# ------------------------------------------------------------------ layout of the new bones
NEW = []        # (name, head, tail, parent, roll_ref) roll_ref: ('copy', bone) or ('align', bone)
def ring_r(pts, a, z, tol=0.025, da=0.35):
    rs = sorted(math.hypot(p.x, p.y) for p in pts if abs(p.z - z) < tol and abs((ang(p) - a + math.pi) % (2 * math.pi) - math.pi) < da)
    return rs[len(rs) // 2] if rs else None
def sector_hem(pts, a, da=0.35):
    zs = [p.z for p in pts if abs((ang(p) - a + math.pi) % (2 * math.pi) - math.pi) < da]
    return min(zs) if zs else None

CHAINS = {}     # prefix -> {'panels': [(name, angle, [z0..z3])], 'objs': [...]}
def panel_chains(prefix, objs, panels):
    pts = [p for o in objs for p in wpos(o)]
    out = []
    for pname, a in panels:
        hem = sector_hem(pts, a)
        if hem is None: continue
        zs = [TOPZ + (hem - TOPZ) * k / 3 for k in range(4)]
        ptsc = []
        for z in zs:
            r = ring_r(pts, a, z) or ring_r(pts, a, z, 0.06, 0.7) or TRX
            ptsc.append(at_angle(a, r * 0.97, z))
        for k in range(3):
            NEW.append((f'{prefix}{pname}{k + 1}', ptsc[k], ptsc[k + 1], 'Hips' if k == 0 else f'{prefix}{pname}{k}', None))
        out.append((f'{prefix}{pname}', a, zs))
    CHAINS[prefix] = out
robe_objs = [o for o in skirts if KIND[o.name] == 'skirt']
if robe_objs: panel_chains('Robe', robe_objs, [('Front', 0.0), ('L', math.pi / 2), ('Back', math.pi), ('R', -math.pi / 2)])
cloak_objs = [o for o in skirts if KIND[o.name] == 'cloak']
if cloak_objs: panel_chains('Cloak', cloak_objs, [('L', math.pi / 2), ('Back', math.pi), ('R', -math.pi / 2)])

# twist bones (children of their limb bone, same direction and roll, so an unposed twist bone = its parent exactly)
for s in SIDES:
    a0, a1 = BH(s + 'Arm'), BT(s + 'Arm'); f0, f1 = BH(s + 'ForeArm'), BT(s + 'ForeArm')
    NEW.append((s + 'ArmTwist', a0, a0.lerp(a1, 0.5), s + 'Arm', ('copy', s + 'Arm')))
    NEW.append((s + 'ForeArmTwist', f0.lerp(f1, 0.5), f1, s + 'ForeArm', ('copy', s + 'ForeArm')))

# fingers: measured from the hand mesh (four finger clusters across the knuckle line, thumb along its bone)
HANDS = {}
def kmeans1(xs, k=4, it=30):
    srt = sorted(xs); c = [srt[int((j + 0.5) / k * len(srt))] for j in range(k)]
    for _ in range(it):
        acc = [[] for _ in range(k)]
        for x in xs: acc[min(range(k), key=lambda j: abs(x - c[j]))].append(x)
        c = [sum(a) / len(a) if a else c[j] for j, a in enumerate(acc)]
    return sorted(c, reverse=True)
for s, m in SIDES.items():
    ho = next((o for o in meshes if KIND[o.name] == 'hand' and s + 'HandIndex1' in groups_of(o)), None)
    if ho is None: continue
    wr, tip = BH(s + 'Hand'), BT(s + 'HandIndex1'); d = (tip - wr).normalized(); Lh = (tip - wr).length
    n = (d.cross(FRONT) * m).normalized()            # palm normal (the palm faces the thigh in the A-pose)
    P, W = wpos(ho), read_w(ho)
    loc = lambda p: ((p - wr).dot(d) / Lh, (p - wr).dot(FRONT), (p - wr).dot(n))
    fv = [i_ for i_ in range(len(P)) if W[i_].get(s + 'HandIndex1', 0) >= 0.5 and W[i_].get(s + 'HandThumb1', 0) < 0.15]
    cz = kmeans1([loc(P[i_])[1] for i_ in fv])
    pitch = (cz[0] - cz[3]) / 3
    fingers = []
    for fi, fname in enumerate(('Index', 'Middle', 'Ring', 'Pinky')):
        mine = [i_ for i_ in fv if min(range(4), key=lambda j: abs(loc(P[i_])[1] - cz[j])) == fi]
        smax = max(loc(P[i_])[0] for i_ in mine); s0 = 0.50
        def cl(sv, mine=mine):
            sel = [P[i_] for i_ in mine if abs(loc(P[i_])[0] - sv) < 0.045]
            if not sel: sel = sorted((P[i_] for i_ in mine), key=lambda p: abs(loc(p)[0] - sv))[:12]
            return sum(sel, Vector()) / len(sel)
        js = [s0, s0 + 0.42 * (smax - s0), s0 + 0.72 * (smax - s0)]
        pts = [cl(js[0] + 0.03), cl(js[1]), cl(js[2])]
        pts[0] = wr + d * (Lh * s0) + FRONT * cz[fi] + n * (pts[0] - wr).dot(n)     # MCP on the knuckle line
        end = cl(smax - 0.05); tipp = end + (end - pts[2]).normalized() * ((smax - (smax - 0.05)) * Lh + 0.004)
        pts.append(tipp)
        fingers.append((fname, pts, cz[fi], js, smax))
        for k in range(3):
            bn = f'{s}Hand{fname}{k + 1}'
            if bn == s + 'HandIndex1': continue       # core bone stays as it is (it curls the index finger in v3)
            par = s + 'Hand' if k == 0 else f'{s}Hand{fname}{k}'
            NEW.append((bn, pts[k], pts[k + 1], par, ('align', s + 'HandIndex1')))
    ta, tc = BH(s + 'HandThumb1'), BT(s + 'HandThumb1'); td = (tc - ta).normalized(); Lt = (tc - ta).length
    tv = [i_ for i_ in range(len(P)) if W[i_].get(s + 'HandThumb1', 0) >= 0.5]
    far = max((P[i_] for i_ in tv), key=lambda p: (p - ta).dot(td)) if tv else tc + td * Lt
    tlen = max(0.01, (far - tc).dot(td))
    tdir = (far - tc).normalized() if (far - tc).length > 1e-4 else td
    t2 = tc + tdir * (tlen * 0.5); t3 = tc + tdir * (tlen * 1.02)
    NEW.append((s + 'HandThumb2', tc, t2, s + 'HandThumb1', ('align', s + 'HandThumb1')))
    NEW.append((s + 'HandThumb3', t2, t3, s + 'HandThumb2', ('align', s + 'HandThumb1')))
    HANDS[s] = dict(obj=ho.name, wr=wr, d=d, Lh=Lh, n=n, cz=cz, pitch=pitch, fingers=fingers, ta=ta, tc=tc, td=td, Lt=Lt, tlen=tlen)

# head landmarks
head_obj = bpy.data.objects.get('m_head')
if head_obj:
    hp = wpos(head_obj); hc = sum(hp, Vector()) / len(hp)
    hry = (max(p.z for p in hp) - min(p.z for p in hp)) / 2; hrz = (max(p.y for p in hp) - min(p.y for p in hp)) / 2
else:
    hc = BH('Head').lerp(BT('Head'), 0.45); hry = (BT('Head') - BH('Head')).length / 2; hrz = hry
hc = Vector((0, hc.y, hc.z))
# hair chain down the back of the head (crown-back to the nape), Head child
hb = [Vector((0, hc.y + hrz * 1.02 * math.sin(math.radians(a)), hc.z + hry * math.cos(math.radians(a)) * 1.02)) for a in (60, 95, 125, 150)]
for k in range(3): NEW.append((f'Hair{k + 1}', hb[k], hb[k + 1], 'Head' if k == 0 else f'Hair{k}', None))
beard = next((o for o in meshes if KIND[o.name] == 'beard'), None)
if beard:
    bp = wpos(beard); zt = max(p.z for p in bp if p.y < hc.y - hrz * 0.3) if any(p.y < hc.y - hrz * 0.3 for p in bp) else hc.z - hry * 0.4
    zb = min(p.z for p in bp)
    front = [p for p in bp if p.y < hc.y - hrz * 0.2] or bp
    ymin = sum(p.y for p in front) / len(front)
    m0 = Vector((0, ymin, hc.z - hry * 0.62)); m1 = Vector((0, ymin - 0.002, lerp(m0.z, zb, 0.5))); m2 = Vector((0, ymin - 0.004, zb))
    NEW.append(('Beard1', m0, m1, 'Head', None)); NEW.append(('Beard2', m1, m2, 'Beard1', None))
    BEARD = dict(z0=m0.z, z1=m1.z, z2=zb)
for o in veils:
    vp = wpos(o); z0 = neckZ - 0.03 * H
    for vn, a in (('VeilL', 2.35), ('VeilR', -2.35)):
        hem = sector_hem(vp, a, 0.3)
        zs = [z0 + (hem + 0.01 * H - z0) * k / 3 for k in range(4)]
        pts = [at_angle(a, (ring_r(vp, a, z) or TRX) * 0.98, z) for z in zs]
        for k in range(3): NEW.append((f'{vn}{k + 1}', pts[k], pts[k + 1], 'Spine2' if k == 0 else f'{vn}{k}', None))
        CHAINS.setdefault('Veil', []).append((vn, a, zs))
tail = next((o for o in meshes if KIND[o.name] == 'tail'), None)
if tail:
    tp = wpos(tail); zt, zb = max(p.z for p in tp), min(p.z for p in tp)
    def cen(z): sel = [p for p in tp if abs(p.z - z) < 0.02 * H] or tp; return sum(sel, Vector()) / len(sel)
    c0, c1, c2 = cen(zt - 0.01 * H), cen((zt + zb) / 2), cen(zb + 0.005 * H)
    NEW.append(('SashTail1', c0, c1, 'Hips', None)); NEW.append(('SashTail2', c1, c2, 'SashTail1', None))
    TAIL = dict(zt=zt, zb=zb, zm=c1.z)

# mirror-average every left/right pair (the measured cloth and hands are not exactly symmetric; the skeleton must be)
def mirror_name(n):
    for a, b in (('Left', 'Right'), ('Right', 'Left')):
        if n.startswith(a): return b + n[len(a):]
    import re
    m_ = re.match(r'^(Robe|Cloak|Veil)(L|R)(\d)$', n)
    return f"{m_.group(1)}{'R' if m_.group(2) == 'L' else 'L'}{m_.group(3)}" if m_ else None
def mir(v): return Vector((-v.x, v.y, v.z))
idx = {n: i_ for i_, (n, *_) in enumerate(NEW)}
for n, i_ in list(idx.items()):
    mn = mirror_name(n)
    if mn and mn in idx and n < mn:
        a_, b_ = NEW[i_], NEW[idx[mn]]
        h = (a_[1] + mir(b_[1])) / 2; t = (a_[2] + mir(b_[2])) / 2
        NEW[i_] = (a_[0], h, t, a_[3], a_[4]); NEW[idx[mn]] = (b_[0], mir(h), mir(t), b_[3], b_[4])
for pre, chain in CHAINS.items():           # the weight levels follow the symmetric bones
    byn = {c[0]: c for c in chain}
    for nl in [c[0] for c in chain if c[0].endswith('L')]:
        nr = nl[:-1] + 'R'
        if nr in byn:
            zs = [(a_ + b_) / 2 for a_, b_ in zip(byn[nl][2], byn[nr][2])]
            chain[[c[0] for c in chain].index(nl)] = (nl, byn[nl][1], zs); chain[[c[0] for c in chain].index(nr)] = (nr, byn[nr][1], zs)

# ------------------------------------------------------------------ create the bones (core bones are not touched)
bpy.context.view_layer.objects.active = rig
for o in bpy.context.selected_objects: o.select_set(False)
rig.select_set(True)
bpy.ops.object.mode_set(mode='EDIT')
eb = rig.data.edit_bones
core_before = {b: (eb[b].head.copy(), eb[b].tail.copy(), eb[b].roll) for b in CORE}
IMW = MW.inverted()
for name, h, t, par, roll in NEW:
    e = eb.new(name); e.head = IMW @ h; e.tail = IMW @ t
    e.parent = eb[par]; e.use_connect = False; e.use_deform = True
    if roll and roll[0] == 'copy': e.roll = eb[roll[1]].roll
    elif roll and roll[0] == 'align': e.align_roll(eb[roll[1]].z_axis)
    else: e.align_roll(Vector((0, -1, 0)) if abs(e.vector.normalized().y) < 0.9 else Vector((0, 0, 1)))
for b, (h, t, r) in core_before.items():
    assert (eb[b].head - h).length < 1e-7 and (eb[b].tail - t).length < 1e-7 and abs(eb[b].roll - r) < 1e-7, b
bpy.ops.object.mode_set(mode='OBJECT')

# ------------------------------------------------------------------ weights
bone_of = {b.name: b for b in rig.data.bones}
def mid(n): return (BH(n) + BT(n)) / 2
SPN = [('Hips', mid('Hips').z), ('Spine', mid('Spine').z), ('Spine1', mid('Spine1').z), ('Spine2', mid('Spine2').z)]
def spine(p, w):
    """spread the spine share over Hips/Spine/Spine1/Spine2 by height (smooth hats at the bone middles): three bending segments"""
    S = sum(w.get(b, 0.0) for b, _ in SPN)
    if S <= 0 or p.z <= SPN[0][1]: return w
    out = {k: v for k, v in w.items() if k not in dict(SPN)}
    if p.z >= SPN[-1][1]: out['Spine2'] = out.get('Spine2', 0) + S; return out
    for (b0, z0), (b1, z1) in zip(SPN, SPN[1:]):
        if z0 <= p.z <= z1:
            t = sm01((p.z - z0) / (z1 - z0)); out[b0] = out.get(b0, 0) + S * (1 - t); out[b1] = out.get(b1, 0) + S * t
    return out
RA = 0.045 * H
def shoulder(p, w, k_max=0.75):
    """shoulder caps of body garments follow the clavicle and a little of the upper arm"""
    for s, m in SIDES.items():
        a = BH(s + 'Arm'); dd = (p - a).length
        f = 1 - sm01((dd - 0.35 * RA) / (1.1 * RA))
        g = sm01((m * p.x - (m * a.x - 0.6 * RA)) / (0.6 * RA))
        k = k_max * f * g
        if k > 1e-3: w = mix(w, {s + 'Shoulder': 0.55, s + 'Arm': 0.45}, k)
    return w
def seg_t(p, n):
    h, t = BH(n), BT(n); v = t - h; return (p - h).dot(v) / v.length_squared
def twist(p, w):
    out = dict(w)
    for s in SIDES:
        wa = out.pop(s + 'Arm', 0.0)
        if wa:
            k = 1 - sm01((seg_t(p, s + 'Arm') - 0.10) / 0.65)      # shoulder half -> ArmTwist (counter-roll), elbow half -> Arm
            out[s + 'ArmTwist'] = wa * k; out[s + 'Arm'] = wa * (1 - k)
        wf = out.pop(s + 'ForeArm', 0.0)
        if wf:
            k = sm01(seg_t(p, s + 'ForeArm'))                       # elbow -> ForeArm, wrist -> ForeArmTwist (shares the wrist roll)
            out[s + 'ForeArmTwist'] = wf * k; out[s + 'ForeArm'] = wf * (1 - k)
    return out
def segs(z, zs):
    """weights of the 3 chain segments at height z for chain levels zs[0] (top) .. zs[3] (bottom), smooth at the joints"""
    hgt = abs(zs[0] - zs[3]) / 3 * 0.28
    c1 = sm01((zs[1] + hgt - z) / (2 * hgt)); c2 = sm01((zs[2] + hgt - z) / (2 * hgt))
    return [1 - c1, c1 * (1 - c2), c2]
def panels_w(p, chain, clamp=False):
    """angular blend between the two nearest panels (clamped to the end panels for an open-front cloak)"""
    a = ang(p); out = {}
    angs = [(c[0], c[1], c[2]) for c in chain]
    if clamp:
        if abs(a) < angs[0][1] and a >= 0: a = angs[0][1]
        if abs(a) < -angs[-1][1] and a < 0: a = angs[-1][1]
    best = None
    order = sorted(angs, key=lambda c: c[1] % (2 * math.pi))
    for i_ in range(len(order)):
        c0, c1 = order[i_], order[(i_ + 1) % len(order)]
        a0, a1 = c0[1] % (2 * math.pi), c1[1] % (2 * math.pi)
        span = (a1 - a0) % (2 * math.pi) or 2 * math.pi
        if span > math.pi * 0.75 * 2 and clamp: continue
        da = (a % (2 * math.pi) - a0) % (2 * math.pi)
        if da <= span: best = (c0, c1, da / span); break
    if best is None: best = (order[0], order[0], 0.0)
    c0, c1, t = best; t = sm01(t)
    for c, wc in ((c0, 1 - t), (c1, t)):
        if wc <= 0: continue
        for k, ws in enumerate(segs(p.z, c[2])):
            if ws > 0: out[f'{c[0]}{k + 1}'] = out.get(f'{c[0]}{k + 1}', 0) + wc * ws
    return out
def skirt(p, w, prefix, Lf0=0.88, Lb=0.25, clamp=False):
    """below the waist: the legs carry 25-60 % round the knees (more at the front), the panel chains carry the rest"""
    # waist-to-thigh blend over 0.16 H (was 0.10 H): a steeper blend folded the front of the tunic and cloak inside out at the hip
    # crease in a 40-degree stride (the rim of Joseph's open cloak flipped: gate scan 4, 'left thigh / m_g_cloak' 4.4-4.6 cm)
    if p.z >= TOPZ + 0.03 * H: return w
    s = sm01((TOPZ + 0.03 * H - p.z) / (0.16 * H))
    chain = CHAINS[prefix]
    hem = min(c[2][3] for c in chain)
    a_ = ang(p); ca, sa = math.cos(a_), math.sin(a_)          # by ANGLE, not position: every layer (tunic, robe, cloak) gets the same field
    fr = sm01((1.2 * ca + 0.2) / 0.7)
    kt = sm01((kneeZ + 0.05 * H - p.z) / (0.11 * H))
    Lf = Lf0 - 0.08 * kt - 0.06 * sm01((kneeZ - p.z) / max(1e-3, kneeZ - hem))
    Lbk = Lb * (0.45 + 0.55 * sm01((hipZ - p.z) / max(1e-3, hipZ - kneeZ)))   # under the seat the back follows the thighs less (no fold when sitting)
    L = Lbk + (Lf - Lbk) * max(fr, 0.85 * abs(sa))     # the sides follow the legs too (an outward knee or shin must not poke out)
    # midline seam (front and back centre, between the legs): the panel carries the most, so the seam belongs to neither leg
    # (a 50/50 left/right tie there made the seam 'left thigh' on one layer and 'right thigh' on the next: gate scan 4, Mary)
    L *= 1 - 0.40 * (1 - sm01(abs(sa) / 0.18))
    wl = sm01(0.5 + 1.2 * sa / 0.9)
    kt = kt * (0.65 + 0.35 * sm01((1.2 * ca + 0.5) / 0.8))   # the back follows the shins a little less (no fold in a deep knee bend) but enough that a bent knee's calf stays inside      # 
    sk = {'LeftUpLeg': L * wl * (1 - kt), 'LeftLeg': L * wl * kt, 'RightUpLeg': L * (1 - wl) * (1 - kt), 'RightLeg': L * (1 - wl) * kt}
    for b, v in panels_w(p, chain, clamp).items(): sk[b] = sk.get(b, 0) + v * (1 - L)
    base = {k: v for k, v in w.items()}
    return mix(base, sk, s)
def veil(p, w):
    chain = CHAINS.get('Veil')
    if not chain or p.z >= chain[0][2][0]: return w
    a = abs(ang(p)); back = sm01((a - 1.35) / 0.85)
    c = 0.55 * back * sm01((chain[0][2][0] - p.z) / (0.08 * H))
    if c <= 1e-3: return w
    wl = sm01(0.5 + p.x / (0.16 * H))
    cw = {}
    for (vn, a_, zs), wc in ((chain[0], wl), (chain[1], 1 - wl)):
        for k, ws in enumerate(segs(p.z, zs)): cw[f'{vn}{k + 1}'] = cw.get(f'{vn}{k + 1}', 0) + wc * ws
    return mix(w, cw, c)
COVERED = bool(veils) or any('hat' in o.name.lower() or 'hood' in o.name.lower() for o in meshes)
def hair(p, w):
    if COVERED: return w
    back = sm01((p.y - (hc.y + hrz * 0.15)) / (hrz * 0.5))
    low = sm01((hb[1].z + 0.01 - p.z) / (hb[1].z - hb[3].z + 1e-4))
    c = 0.40 * back * low
    if c <= 1e-3: return w
    zs = [hb[0].z, hb[1].z, hb[2].z, hb[3].z]
    return mix(w, {f'Hair{k + 1}': v for k, v in enumerate(segs(p.z, zs))}, c)
def beard_w(p, w):
    c = 0.65 * sm01((BEARD['z0'] - p.z) / max(1e-4, BEARD['z0'] - BEARD['z2']))
    if c <= 1e-3: return w
    t = sm01((BEARD['z1'] + 0.01 - p.z) / 0.02)
    return mix(w, {'Beard1': 1 - t, 'Beard2': t}, c)
def tail_w(p, w):
    c = 0.85 * sm01((TAIL['zt'] - 0.01 * H - p.z) / max(1e-4, TAIL['zt'] - TAIL['zb'] - 0.01 * H))
    t = sm01((TAIL['zm'] + 0.02 * H - p.z) / (0.04 * H))
    return mix(w, {'SashTail1': 1 - t, 'SashTail2': t}, c)
def hand_w(p, w, s):
    hd = HANDS[s]; out = dict(w)
    wi = out.pop(s + 'HandIndex1', 0.0)
    if wi:
        rel = p - hd['wr']; sv = rel.dot(hd['d']) / hd['Lh']; zc = rel.dot(FRONT)
        sig = hd['pitch'] * 0.38
        fw = [math.exp(-((zc - c) / sig) ** 2) for c in hd['cz']]
        tot = sum(fw) or 1.0
        if tot < 1e-9: fw = [1.0 if j == min(range(4), key=lambda j: abs(zc - hd['cz'][j])) else 0.0 for j in range(4)]; tot = 1.0
        for (fname, pts, cz, js, smax), f in zip(hd['fingers'], fw):
            f /= tot
            if f < 0.01: continue
            hw = 0.07      # soft cartoon joints: a wide blend at each knuckle
            c1 = sm01((sv - js[1] + hw) / (2 * hw)); c2 = sm01((sv - js[2] + hw) / (2 * hw))
            for k, ws in enumerate((1 - c1, c1 * (1 - c2), c2)):
                if ws > 0: out[f'{s}Hand{fname}{k + 1}'] = out.get(f'{s}Hand{fname}{k + 1}', 0) + wi * f * ws
    wt = out.pop(s + 'HandThumb1', 0.0)
    if wt:
        u = (p - hd['tc']).dot(hd['td'])                         # past the Thumb1 tail -> Thumb2, then Thumb3
        hw = 0.12 * hd['tlen'] + 0.002
        c1 = sm01((u + hw) / (2 * hw)); c2 = sm01((u - hd['tlen'] * 0.5 + hw) / (2 * hw))
        for k, ws in enumerate((1 - c1, c1 * (1 - c2), c2)):
            if ws > 0: out[f'{s}HandThumb{k + 1}'] = out.get(f'{s}HandThumb{k + 1}', 0) + wt * ws
    return out

PARENT = {b.name: (b.parent.name if b.parent else None) for b in rig.data.bones}
LIM = {'moved': 0.0, 'verts': 0}
def chain_of(b):
    out = []
    while b: out.append(b); b = PARENT.get(b)
    return out
ANC = {b: chain_of(b) for b in PARENT}
def tree_dist(a, b):
    A, Bc = ANC[a], ANC[b]; sb = set(Bc)
    for i_, x in enumerate(A):
        if x in sb: return i_ + Bc.index(x)
    return 99
def limit4(w):
    """keep 4 influences; a dropped weight goes to its nearest kept ancestor (child panels -> parent panel -> Hips), never lost (nearest bone in the tree)"""
    w = {k: v for k, v in w.items() if v > 1e-5}
    while len(w) > 4:
        LIM['verts'] += 1
        k = min(w, key=w.get); v = w.pop(k); LIM['moved'] = max(LIM['moved'], v)
        a = min(w, key=lambda b: (tree_dist(k, b), -w[b]))     # nearest kept bone in the skeleton (LeftLeg -> LeftUpLeg -> RightUpLeg ...)
        w[a] += v
    tot = sum(w.values()) or 1.0
    return {k: v / tot for k, v in w.items() if v / tot > 0.003}

def smooth_w(o, W, it, mask=None):
    nb = [[] for _ in o.data.vertices]
    for e in o.data.edges:
        a, b = e.vertices; nb[a].append(b); nb[b].append(a)
    for _ in range(it):
        nw = []
        for i_, w in enumerate(W):
            if not nb[i_] or not w or (mask is not None and mask[i_] <= 0): nw.append(w); continue
            m_ = 1.0 if mask is None else mask[i_]
            acc = {k: v * (1 - 0.5 * m_) for k, v in w.items()}; f = 0.5 * m_ / len(nb[i_])
            for j in nb[i_]:
                for k, v in W[j].items(): acc[k] = acc.get(k, 0.0) + v * f
            nw.append(acc)
        W = nw
    return W

STATS = {}; FINALW = {}
def tunic_weights_at(src, tree, p, Ws):
    """weights of the inner garment at its surface point nearest p (inverse-distance blend of that face's corners)"""
    co, _n, fi, d = tree.find_nearest(p, 0.12)
    if co is None: return None, None
    f = src.data.polygons[fi]; mw = src.matrix_world; acc = {}; tot = 0.0
    for vi in f.vertices:
        g = 1.0 / max(1e-4, (mw @ src.data.vertices[vi].co - co).length); tot += g
        for k, v in Ws[vi].items(): acc[k] = acc.get(k, 0.0) + v * g
    return {k: v / tot for k, v in acc.items()}, d
def under_cloak(o): return KIND[o.name] == 'tail' or (KIND[o.name] == 'other' and o.name.lower().startswith('m_g_'))
for o in sorted(meshes, key=lambda x: 1 if KIND[x.name] == 'cloak' else 2 if under_cloak(x) else 0):      # cloak, then the garment pieces under it (sash, sash tail): they copy the layer under / over them
    kd = KIND[o.name]; P = wpos(o); W = read_w(o); out = []
    for p, w in zip(P, W):
        if not w: out.append(w); continue
        w = spine(p, w)
        if kd in ('skirt', 'cloak', 'other') and (set(w) & {'Spine', 'Spine1', 'Spine2'}) and kd != 'hand': w = shoulder(p, w)
        if kd == 'skirt': w = skirt(p, w, 'Robe')
        elif kd == 'cloak': w = skirt(p, w, 'Robe' if 'Robe' in CHAINS else 'Cloak')   # layer fix: the cloak moves with the tunic (same panels, same leg field)
        elif kd == 'veil': w = veil(p, w)
        elif kd == 'hair': w = hair(p, w)
        elif kd == 'beard' and beard: w = beard_w(p, w)
        elif kd == 'tail' and tail: w = tail_w(p, w)
        elif kd == 'hand':
            for s in SIDES:
                if s + 'HandIndex1' in w or s + 'Hand' in w: w = hand_w(p, w, s) if s in HANDS else w
        w = twist(p, w)
        out.append(w)
    if kd in ('skirt', 'cloak', 'veil', 'tail'):       # soften the panel seams over the surface (3 Laplacian passes)
        out = smooth_w(o, out, 3)
    if kd in ('skirt', 'cloak'):
        # hip crease: the garment front sits ~20 cm ahead of the hip joint, so each 0.1 of thigh weight moves it ~1.5 cm in a
        # 45-degree stride; the builder's waist-to-thigh drop (0.9 -> 0 over ~15 cm) folded the front inside out (gate scan 4:
        # the rim of Joseph's open cloak flipped). 24 extra Laplacian passes inside the crease band spread it over ~2x the height.
        band = [sm01((p.z - (hipZ - 0.12 * H)) / (0.03 * H)) * sm01((TOPZ + 0.01 * H - p.z) / (0.03 * H)) for p in P]   # not above the waist (the belt is rigid on Hips)
        out = smooth_w(o, out, 24, band)
    inner = [x for x in meshes if KIND[x.name] == 'skirt' and x.name in FINALW]
    if kd == 'cloak' and inner:
        # layer fix 2 (gate scan 4): below the waist the cloak takes the weights of the tunic under it (legs, hips, panels),
        # so the two layers move as one and a lifting thigh cannot carry the tunic out through the cloak
        src = next((x for x in inner if 'tunic' in x.name.lower()), inner[0])
        sp = wpos(src); tree = BVHTree.FromPolygons(sp, [f.vertices[:] for f in src.data.polygons]); n_ = 0
        for i_, p in enumerate(P):
            c = sm01((TOPZ + 0.08 * H - p.z) / (0.06 * H))
            if c <= 0 or not out[i_]: continue
            tw, d = tunic_weights_at(src, tree, p, FINALW[src.name])
            if tw is None: continue
            out[i_] = mix(out[i_], tw, c * (1 - sm01((d - 0.07) / 0.04))); n_ += 1
        CLOAK['weightsFrom'] = src.name; CLOAK['weightsCopied'] = n_
    if under_cloak(o) and cloaks and cloaks[0].name in FINALW:
        # the part of the sash tail hidden under the cloak does not swing on its own: it takes the cloak's weights at the nearest
        # cloak point, so the two move as one (it swung out past the cloak's front edge: gate scan 4, 'torso / m_g_cloak' 3.3-4.0 cm);
        # the part that shows keeps its swing
        src = cloaks[0]
        stree = BVHTree.FromPolygons(wpos(src), [f.vertices[:] for f in src.data.polygons])
        ctree = BVHTree.FromPolygons([v for c in cloaks for v in wpos(c)], [[i + sum(len(c2.data.vertices) for c2 in cloaks[:k]) for i in f.vertices] for k, c in enumerate(cloaks) for f in c.data.polygons])
        cov = []
        for p in P:       # under the cloak (a ray out from the body meets it), or within 2-3.5 cm of it (the strip behind its front edge)
            r = Vector((p.x, p.y - BH('Hips').y, 0.0)); r = r.normalized() if r.length > 1e-6 else Vector((0, -1, 0))
            under = 1.0 if ctree.ray_cast(p, r, 0.10)[0] is not None else 0.0
            co, _n, _f, d = ctree.find_nearest(p, 0.10)
            near = 0.0 if co is None else 1 - sm01((d - 0.02) / 0.015)
            if kd != 'tail':      # the belt: only its lower edge near the cloak's hip crease (within 4-7 cm)
                under = 0.0; near = 0.0 if co is None else (1 - sm01((d - 0.04) / 0.03)) * sm01((TOPZ + 0.06 * H - p.z) / (0.04 * H))
            cov.append(max(under, near))
        nb = [[] for _ in o.data.vertices]
        for e in o.data.edges: a, b = e.vertices; nb[a].append(b); nb[b].append(a)
        for _ in range(2): cov = [max(cov[i_], 0.5 * cov[i_] + 0.5 * sum(cov[j] for j in nb[i_]) / len(nb[i_])) if nb[i_] else cov[i_] for i_ in range(len(cov))]
        n_ = 0
        for i_, p in enumerate(P):
            if cov[i_] <= 0 or not out[i_]: continue
            tw, d = tunic_weights_at(src, stree, p, FINALW[src.name])
            if tw is None: continue
            out[i_] = mix(out[i_], tw, cov[i_]); n_ += 1   # (same corner blend as for the tunic -> cloak copy)
        CLOAK.setdefault('copiedFromCloak', {})[o.name] = f'{n_}/{len(P)}'
    FINALW[o.name] = out
    write_w(o, [limit4(w) for w in out])
    STATS[o.name] = kd

if OPT['wings']:     # ep 66: angel wings
    exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'wings66.py'), encoding='utf-8').read())

# ------------------------------------------------------------------ save + export (same exporter settings as build_cartoon.py)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, NAME + '.blend'))
glb = os.path.join(OUT, NAME + '.glb')
bpy.ops.object.select_all(action='DESELECT')
bpy.ops.export_scene.gltf(filepath=glb, export_format='GLB', export_morph=True, export_morph_normal=False,
                          export_skins=True, export_animations=False, export_yup=True,
                          export_image_format='JPEG', export_image_quality=88)
src_info = os.path.splitext(SRC)[0] + '.info.json'
info = json.load(open(src_info, encoding='utf-8')) if os.path.exists(src_info) else {'name': NAME}
info.update({'rig': 'v3', 'bones': len(rig.data.bones), 'bonesAdded': [n for n, *_ in NEW], 'source': os.path.basename(SRC), 'sourceKind': SOURCE,
             'hem': HEM, 'skinLegs': OPT['skin_legs'], 'parts': STATS, 'bytes': os.path.getsize(glb),
             'upgrader': 'projects/ep66-silent-night/chars/upgrade_rig_v3.py'})
json.dump(info, open(os.path.join(OUT, NAME + '.info.json'), 'w', encoding='utf-8'), indent=1)
print('LIMIT', json.dumps(LIM)); print('UPGRADED', NAME, 'bones', len(rig.data.bones), 'added', len(NEW), 'hem', json.dumps(HEM), 'parts', json.dumps({k: v for k, v in STATS.items() if v != 'other'}))
