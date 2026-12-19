# v2b-dogcat (17 Dec 2026): detailed pets for ep 61 draft-11. Blender headless:
#   blender -b -P pets_v2b.py -- <in.glb> <out.glb> dog|cat
# Keeps the cast GLB's rig (same bone names, rest pose, sizes), every existing mesh, shape key and material, and ADDS detail:
#   - fur: layered tufts (small 3-sided cones) scattered over body, head, neck, legs, tail, skinned from the nearest source vertex;
#     colour per tuft from the mesh it grows on (cat: tabby stripes followed, belly / bib lighter), +-6 % variation, tips lighter
#   - dog: paw pads + toe grooves, a nose highlight, inner-ear colour, a small red ribbon bow on the collar
#   - cat: (pads, toes, whiskers, nose glint, inner ears, stripes already in the cast GLB) fur tufts only
# Deterministic (seeded). No new bones (the engine's posePet drives the existing named rig unchanged).
import bpy, bmesh, sys, math, random
from mathutils import Vector, kdtree

argv = sys.argv[sys.argv.index('--') + 1:]
SRC, OUT, KIND = argv[0], argv[1], argv[2]
random.seed(61 if KIND == 'dog' else 62)
bpy.ops.wm.read_factory_settings(use_empty=True)
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
bpy.ops.import_scene.gltf(filepath=SRC, bone_heuristic='BLENDER')
for o in list(bpy.context.scene.objects):
    if o.type == 'MESH' and o.parent is None: bpy.data.objects.remove(o)  # environment stray (not in the GLB)
rig = next(o for o in bpy.context.scene.objects if o.type == 'ARMATURE')
BONES = [b.name for b in rig.data.bones]

def mat_color(o):
    m = o.data.materials[0] if o.data.materials else None
    if m and m.use_nodes:
        b = m.node_tree.nodes.get('Principled BSDF')
        if b: return Vector(b.inputs['Base Color'].default_value[:3])
    return Vector((0.8, 0.8, 0.8))

def make_mat(name, rgb, rough=0.85, vcol=False):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*rgb, 1); b.inputs['Roughness'].default_value = rough
    if vcol:
        a = m.node_tree.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Col'
        m.node_tree.links.new(a.outputs['Color'], b.inputs['Base Color'])
    return m

def weights_of(o, vi):
    names = {g.index: g.name for g in o.vertex_groups}
    return [(names[g.group], g.weight) for g in o.data.vertices[vi].groups if g.weight > 1e-4 and names[g.group] in BONES]

class Builder:
    """accumulates verts / faces / per-vertex weights / colours, then makes one skinned mesh object"""
    def __init__(s): s.v = []; s.f = []; s.w = []; s.c = []
    def add(s, verts, faces, w, col):
        b = len(s.v); s.v += verts; s.f += [tuple(i + b for i in f) for f in faces]; s.w += [w] * len(verts)
        s.c += col if isinstance(col, list) else [col] * len(verts)
    def build(s, name, mat, smooth=True):
        me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in s.v], [], s.f); me.update()
        for p in me.polygons: p.use_smooth = smooth
        if s.c:
            ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
            for i, c in enumerate(s.c): ca.data[i].color = (c[0], c[1], c[2], 1)
        o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); me.materials.append(mat)
        groups = {}
        for i, wl in enumerate(s.w):
            for n, wt in wl:
                if n not in groups: groups[n] = o.vertex_groups.new(name=n)
                groups[n].add([i], wt, 'REPLACE')
        o.parent = rig; md = o.modifiers.new('Armature', 'ARMATURE'); md.object = rig
        return o

def ellipsoid(B, c, r, w, col, seg=8, rings=5, rot=None):
    vs = []; fs = []
    for i in range(rings + 1):
        th = math.pi * i / rings
        for j in range(seg):
            ph = 2 * math.pi * j / seg; p = Vector((math.sin(th) * math.cos(ph) * r[0], math.sin(th) * math.sin(ph) * r[1], math.cos(th) * r[2]))
            if rot: p = rot @ p
            vs.append(c + p)
    for i in range(rings):
        for j in range(seg): a = i * seg + j; b = i * seg + (j + 1) % seg; fs.append((a, b, b + seg, a + seg))
    B.add(vs, fs, w, col)

objs = {o.name: o for o in bpy.context.scene.objects if o.type == 'MESH'}
def world_bounds(names):
    pts = [objs[n].matrix_world @ Vector(c) for n in names if n in objs for c in objs[n].bound_box]
    return Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts))), Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))

# ---------------------------------------------------------------- dog: extra bones (added as CHILDREN: every existing bone keeps its rest)
#   EarL2 / EarR2: the floppy ear's bend (child of EarL / EarR at 45 % of its length; the lower ear re-weighted onto it, smooth ramp)
#   Tail3: the tail tip (child of Tail2 at its tail, to the mesh tip; tip vertices beyond 80 % of Tail2 ramped onto it)
#   Done before the fur so the tufts inherit the new weights.
def add_child_bone(name, parent, head, tail):
    bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode='EDIT')
    eb = rig.data.edit_bones; b = eb.new(name); b.head = head; b.tail = tail; b.parent = eb[parent]; b.use_connect = False; b.roll = eb[parent].roll  # colinear with the parent and the same roll: the same local axes (a turn means the same as on the parent)
    bpy.ops.object.mode_set(mode='OBJECT'); BONES.append(name)
def split_weights(mesh_name, bone, new, h, t, u0, u1):
    o = objs[mesh_name]; A = rig.matrix_world.inverted() @ o.matrix_world; d = t - h; L2 = d.length_squared
    gi = o.vertex_groups.get(bone); gn = o.vertex_groups.get(new) or o.vertex_groups.new(name=new); moved = 0
    for v in o.data.vertices:
        w = next((g.weight for g in v.groups if g.group == gi.index), 0.0)
        if w <= 0: continue
        u = (A @ v.co - h).dot(d) / L2; k = max(0.0, min(1.0, (u - u0) / (u1 - u0))); k = k * k * (3 - 2 * k)
        if k > 0: gi.add([v.index], w * (1 - k), 'REPLACE'); gn.add([v.index], w * k, 'REPLACE'); moved += 1
    return moved
if KIND == 'dog':
    for s in ('L', 'R'):
        bb = rig.data.bones[f'Ear{s}']; h, t = bb.head_local.copy(), bb.tail_local.copy()
        add_child_bone(f'Ear{s}2', f'Ear{s}', h.lerp(t, 0.45), t.copy())
        for mn in (f'm_Ear{s}mesh',): print('BEND', mn, split_weights(mn, f'Ear{s}', f'Ear{s}2', h, t, 0.35, 0.6))
    bb = rig.data.bones['Tail2']; h, t = bb.head_local.copy(), bb.tail_local.copy(); d = (t - h).normalized()
    o = objs['m_tail']; A = rig.matrix_world.inverted() @ o.matrix_world; far = max(((A @ v.co) - h).dot(d) for v in o.data.vertices)
    add_child_bone('Tail3', 'Tail2', t.copy(), h + d * max(far, (t - h).length * 1.3))
    print('TAIL3', split_weights('m_tail', 'Tail2', 'Tail3', h, t, 0.75, 1.05), 'far', round(far, 4))

# ---------------------------------------------------------------- fur tufts
if KIND == 'dog':
    FUR = {'m_body': 1500, 'm_head': 650, 'm_neck': 260, 'm_belly': 260, 'm_tail': 300, 'm_muzzle': 80,
           'm_Leftfrontleg': 110, 'm_Rightfrontleg': 110, 'm_Leftrearleg': 110, 'm_Rightrearleg': 110, 'm_EarLmesh': 90, 'm_EarRmesh': 90}
    LEN = (0.006, 0.011); RAD = 0.0026; TIP = 1.10
    STRIPES = []
else:
    FUR = {'m_body': 1700, 'm_head': 600, 'm_neck': 240, 'm_belly': 300, 'm_bib': 120, 'm_neckbib': 80, 'm_tail': 360,
           'm_Leftfrontleg': 110, 'm_Rightfrontleg': 110, 'm_Leftrearleg': 110, 'm_Rightrearleg': 110}
    LEN = (0.0035, 0.0065); RAD = 0.0018; TIP = 1.06
    STRIPES = [n for n in objs if 'stripe' in n or n == 'm_crown']
skd = None; scol = None
if STRIPES:
    pts = []
    for n in STRIPES:
        o = objs[n]; mw = o.matrix_world
        for v in o.data.vertices: pts.append(mw @ v.co)
        scol = mat_color(o)
    skd = kdtree.KDTree(len(pts))
    for i, p in enumerate(pts): skd.insert(p, i)
    skd.balance()
fur = Builder(); count = 0
for name, n in FUR.items():
    if name not in objs: continue
    o = objs[name]; mw = o.matrix_world; nm = mw.to_3x3().inverted().transposed(); base = mat_color(o)
    me = o.data; me.calc_loop_triangles(); tris = me.loop_triangles; areas = [t.area for t in tris]; tot = sum(areas)
    cum = []; a = 0
    for x in areas: a += x; cum.append(a)
    import bisect
    for k in range(n):
        t = tris[min(len(tris) - 1, bisect.bisect_left(cum, random.random() * tot))]
        u, v = random.random(), random.random()
        if u + v > 1: u, v = 1 - u, 1 - v
        vi = t.vertices; co = me.vertices[vi[0]].co * (1 - u - v) + me.vertices[vi[1]].co * u + me.vertices[vi[2]].co * v
        p = mw @ co; nrm = (nm @ t.normal).normalized()
        if name in ('m_head', 'm_muzzle') and nrm.y < -0.35: continue  # keep the drawn face clear (forward is -Y)
        if name in ('m_head',) and KIND == 'cat' and nrm.y < -0.1: continue
        if nrm.z < -0.3 and 'leg' not in name: continue                   # no tufts on the underside: lying / curled contact with floor, straw, basket
        if 'leg' in name and (p.z < 0.045 or nrm.z < -0.3): continue      # lower legs / leg undersides: the paw meshes stay the contact
        # lie: the tuft leans back (toward the tail, +Y) and a little down, like a coat brushed backwards
        back = Vector((0, 1, -0.15)) if 'leg' not in name else Vector((0, 0.3, -0.6))
        if name == 'm_tail': back = Vector((0, 0.3, 1))
        d = (nrm * 0.55 + back.normalized() * 0.75); d = (d - nrm * min(0, d.dot(nrm))).normalized()
        L = random.uniform(*LEN) * (0.7 if 'leg' in name else 1); r = RAD * random.uniform(0.8, 1.2)
        side = nrm.cross(d).normalized(); up2 = d.cross(side).normalized()
        b0 = p - nrm * 0.0015
        ring = [b0 + (side * math.cos(a2) + up2 * math.sin(a2)) * r for a2 in (0, 2.094, 4.189)]
        tip = b0 + d * L
        w = weights_of(o, vi[0])
        col = base * random.uniform(0.94, 1.06)
        if skd:
            _, _, dist = skd.find(p)
            if dist < 0.006: col = scol * random.uniform(0.92, 1.05)
            elif dist < 0.010: col = base.lerp(scol, 0.5)
        tipc = Vector([min(1, c * TIP) for c in col])
        fur.add(ring + [tip], [(0, 1, 3), (1, 2, 3), (2, 0, 3), (2, 1, 0)], w, [col, col, col, tipc]); count += 1
fur_o = fur.build('m_fur', make_mat('fur', (1, 1, 1), 0.95, vcol=True))
print('TUFTS', count, 'verts', len(fur.v))

# ---------------------------------------------------------------- dog extras
if KIND == 'dog':
    det = Builder(); padmat = make_mat('pawpad', (1, 1, 1), 0.55, vcol=True)
    pad_c = Vector((0.36, 0.20, 0.20)); groove_c = Vector((0.62, 0.50, 0.38))
    for side in ('Left', 'Right'):
        for leg in ('front', 'rear'):
            if det.v: det.build(f'm_{prev}pad', padmat); det = Builder()   # one mesh per paw, named like the kitten's (m_<Side><leg>pad: the checks count it as the paw)
            prev = f'{side}{leg}'
            o = objs[f'm_{side}{leg}paw']; lo, hi = world_bounds([o.name]); c = (lo + hi) / 2
            paw_bone = f"{'Front' if leg == 'front' else 'Rear'}Paw{'L' if side == 'Left' else 'R'}"; w = [(paw_bone, 1.0)]
            sx = (hi.x - lo.x) / 2; sy = (hi.y - lo.y) / 2
            ellipsoid(det, Vector((c.x, c.y + sy * 0.15, lo.z + 0.0022)), (sx * 0.34, sy * 0.26, 0.0015), w, pad_c)       # main pad (sole)
            for i, dx in enumerate((-0.55, 0, 0.55)):
                ellipsoid(det, Vector((c.x + dx * 0.85 * sx, c.y - sy * 0.40, lo.z + 0.0021)), (sx * 0.14, sy * 0.12, 0.0013), w, pad_c, 6, 4)  # toe pads
            for dx in (-0.28, 0.28):  # toe grooves on top of the front of the paw (forward = -Y)
                ellipsoid(det, Vector((c.x + dx * sx, lo.y + sy * 0.35, c.z + (hi.z - c.z) * 0.55)), (0.0011, sy * 0.38, 0.0032), w, groove_c, 6, 4)
    det.build(f'm_{prev}pad', padmat); det = Builder()
    # nose highlight (top front of the nose)
    lo, hi = world_bounds(['m_nose']); c = (lo + hi) / 2
    ellipsoid(det, Vector((c.x - (hi.x - lo.x) * 0.15, lo.y + (hi.y - lo.y) * 0.35, hi.z - 0.0012)), (0.0045, 0.0028, 0.0012), [('Head', 1.0)], Vector((1, 1, 1)), 8, 4)
    det.build('m_noseglint', make_mat('noseglint', (1, 1, 1), 0.3, vcol=True))
    # inner ear: a slightly smaller copy of each floppy ear on its inner side, pink-tan
    for s, sg in (('L', 1), ('R', -1)):
        o = objs[f'm_Ear{s}mesh']; e = o.copy(); e.data = o.data.copy(); e.name = f'm_Ear{s}in'; bpy.context.scene.collection.objects.link(e)
        lo, hi = world_bounds([o.name]); c = (lo + hi) / 2
        bm = bmesh.new(); bm.from_mesh(e.data); mw = o.matrix_world; inv = mw.inverted()
        for v in bm.verts:
            p = mw @ v.co; q = c + (p - c) * Vector((0.6, 0.6, 0.78)); q.x -= sg * (hi.x - lo.x) * 0.22; q.y -= 0.004; v.co = inv @ q
        bm.to_mesh(e.data); bm.free(); e.data.materials.clear(); e.data.materials.append(make_mat('earInnerDog', (0.93, 0.66, 0.58), 0.8))
    # red ribbon bow at the front of the collar (forward -Y), skinned like the collar's front
    col_o = objs['m_collar']; mw = col_o.matrix_world
    vf = min(col_o.data.vertices, key=lambda v: (mw @ v.co).y); front = mw @ vf.co; w = weights_of(col_o, vf.index)
    bow = Builder(); red = Vector((0.80, 0.07, 0.08))
    import mathutils
    for sg in (1, -1):
        rot = mathutils.Matrix.Rotation(sg * 0.35, 3, 'Y')
        ellipsoid(bow, front + Vector((sg * 0.013, -0.004, 0.002)), (0.012, 0.0035, 0.008), w, red, 10, 6, rot)
        rot2 = mathutils.Matrix.Rotation(sg * 0.5, 3, 'Y')
        ellipsoid(bow, front + Vector((sg * 0.006, -0.004, -0.010)), (0.0035, 0.0025, 0.009), w, red * 0.9, 8, 5, rot2)  # tails
    ellipsoid(bow, front + Vector((0, -0.0055, 0.0015)), (0.0045, 0.0035, 0.0045), w, red * 0.8, 8, 5)  # knot
    bow.build('m_ribbon', make_mat('ribbon', (1, 1, 1), 0.5, vcol=True))

# ---------------------------------------------------------------- export
bpy.ops.object.select_all(action='SELECT')
kw = dict(filepath=OUT, export_format='GLB', use_selection=False, export_skins=True, export_morph=True, export_apply=False, export_animations=False)
try: bpy.ops.export_scene.gltf(**kw, export_vertex_color='ACTIVE')
except TypeError: bpy.ops.export_scene.gltf(**kw)
print('EXPORTED', OUT)
