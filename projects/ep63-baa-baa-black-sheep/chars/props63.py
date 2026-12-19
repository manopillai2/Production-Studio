# ep 63 props (own geometry, 0 credits): six knitted bobble hats (red x1, blue x2, yellow x3 = 3 colours; the 2nd blue and the 3 yellows are instances of one GLB each),
# fit variants (teddy, sheep with ear holes, bunny loose with a hang loop), the white hat rail, and the black wool blanket (3-bone hinged flap).
# blender -b --python-exit-code 1 --python props63.py -- <cast dir>
import bpy, bmesh, sys, os, math, json, random
from mathutils import Vector, Matrix, noise
import numpy as np
OUT = sys.argv[sys.argv.index('--') + 1]
def reset(): bpy.ops.wm.read_factory_settings(use_empty=True)
def flat(name, hexcol, rough=0.6):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    c = [int(hexcol[i:i + 2], 16) / 255 for i in (1, 3, 5)]; b.inputs['Base Color'].default_value = (*[x ** 2.2 for x in c], 1)
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = 0.0; return m
def link(o): bpy.context.scene.collection.objects.link(o); return o
def export(name, info, armature=False):
    bpy.ops.object.select_all(action='SELECT')
    glb = os.path.join(OUT, name + '.glb')
    bpy.ops.export_scene.gltf(filepath=glb, export_format='GLB', export_animations=False, export_yup=True, export_skins=armature, export_morph=False, export_image_format='JPEG', use_selection=True)
    info.update(name=name, bytes=os.path.getsize(glb), licence='Own geometry made by this project; no third-party assets.', builder='projects/ep63-baa-baa-black-sheep/chars/props63.py')
    json.dump(info, open(os.path.join(OUT, name + '.info.json'), 'w'), indent=1); print('BUILT', name, json.dumps({k: v for k, v in info.items() if k in ('name', 'bytes', 'size_xyz_blender', 'radius_brim')}))
def smooth(o):
    for p in o.data.polygons: p.use_smooth = True

HATCOL = {'red': ('#d8323c', '#e8454d', '#b32630'), 'blue': ('#2f6fd0', '#4a85e0', '#2457ad'), 'yellow': ('#f6c21c', '#ffd23f', '#d9a40f')}
def build_hat(name, colour, R, holes=False, loop=False, pomk=0.27):
    """knitted bobble hat: ribbed crown, rolled brim, bumpy pom-pom. Origin = centre of the brim opening, z up (y up in glTF); brim radius R."""
    reset(); base, pomc, brimc = HATCOL[colour]
    prof = [(0.97, 0.0), (1.05, 0.03), (1.08, 0.10), (1.06, 0.19), (1.00, 0.23), (0.99, 0.28), (0.97, 0.45), (0.91, 0.62), (0.78, 0.76), (0.58, 0.86), (0.33, 0.93), (0.10, 0.96), (0.0, 0.965)]
    N = 72; bm = bmesh.new(); rows = []
    for (r, z) in prof:
        ring = []
        for i in range(N):
            th = math.tau * i / N
            rib = 1 + (0.020 * math.sin(36 * th) if z > 0.26 else 0.012 * math.sin(48 * th) * (1 if z > 0.0 else 0.3))
            if z <= 0.265 and z > 0.0: rib *= 1 + 0.010 * math.sin(th * 3)
            rr = r * R * rib
            ring.append(bm.verts.new((rr * math.cos(th), rr * math.sin(th), z * R)))
        rows.append(ring)
    for j in range(len(prof) - 1):
        for i in range(N):
            i2 = (i + 1) % N
            if prof[j + 1][0] == 0.0 and prof[j][0] < 0.05: continue
            bm.faces.new((rows[j][i], rows[j][i2], rows[j + 1][i2], rows[j + 1][i]))
    top = bm.verts.new((0, 0, prof[-1][1] * R + 0.002 * R))
    for i in range(N): bm.faces.new((rows[-1][i], rows[-1][(i + 1) % N], top))
    if holes:   # ear holes: delete the faces near (+-R, 0, 0.32 R)
        dead = [f for f in bm.faces if min((f.calc_center_median() - Vector((s * R * 1.0, 0, 0.34 * R))).length for s in (1, -1)) < 0.20 * R]
        bmesh.ops.delete(bm, geom=dead, context='FACES')
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new('m_hat'); bm.to_mesh(me); bm.free(); o = link(bpy.data.objects.new('m_hat', me))
    # colour: brim darker (faces below z 0.265 R) via material slots
    me.materials.append(flat('hat' + colour, base, 0.95)); me.materials.append(flat('hatbrim' + colour, brimc, 0.95))
    for p in me.polygons:
        zc = sum(me.vertices[v].co.z for v in p.vertices) / len(p.vertices)
        p.material_index = 1 if zc < 0.265 * R else 0
    sol = o.modifiers.new('thick', 'SOLIDIFY'); sol.thickness = 0.035 * R; sol.offset = 1.0
    bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier=sol.name); smooth(o)
    # pom-pom: a bumpy ball
    bp = bmesh.new(); bmesh.ops.create_icosphere(bp, subdivisions=4, radius=pomk * R)
    rng = random.Random(5)
    for v in bp.verts:
        n = noise.noise(v.co * (28.0 / R * 0.2)) * 0.5 + 0.5; v.co *= 1.0 + 0.16 * (n - 0.4) + 0.05 * math.sin(v.co.x * 90 / R + v.co.z * 70 / R)
        v.co.z += (prof[-1][1] + pomk * 0.55) * R
    mp = bpy.data.meshes.new('m_pom'); bp.to_mesh(mp); bp.free(); op = link(bpy.data.objects.new('m_pom', mp)); mp.materials.append(flat('pom' + colour, pomc, 0.98)); smooth(op)
    if loop:   # hang loop on the back rim (+y)
        bl = bmesh.new(); bmesh.ops.create_cone(bl, cap_ends=True, segments=10, radius1=0.018 * R, radius2=0.018 * R, depth=0.20 * R)
        ml = bpy.data.meshes.new('m_loop'); bl.to_mesh(ml); bl.free(); ol = link(bpy.data.objects.new('m_loop', ml)); ml.materials.append(flat('loop' + colour, brimc, 0.9))
        ol.rotation_euler = (math.pi / 2 * 0.0, 0, 0); ol.location = (0, 1.03 * R, 0.30 * R)
    zs = [v.co.z for v in o.data.vertices]; top_z = max(zs + [v.co.z for v in op.data.vertices])
    export(name, {'radius_brim': round(R * 1.08, 3), 'brim_diameter': round(R * 2.16, 3), 'height_to_pom_top': round(top_z, 3), 'crown_height': round(prof[-1][1] * R, 3), 'colour': colour, 'ear_holes': holes, 'hang_loop': loop,
                  'origin': 'centre of the brim opening, up = glTF +y', 'wear': 'seat the brim plane on the head at the forehead line; the pom-pom rises above'})

# ---- hats: child fit (the size of the on-head hats of teo63_hat 0.45 wide / ama63_hat 0.40 / nico63_hat 0.47)
build_hat('hat63_red', 'red', 0.215); build_hat('hat63_blue', 'blue', 0.215); build_hat('hat63_yellow', 'yellow', 0.215)
build_hat('hat63_yellow_teddy', 'yellow', 0.078); build_hat('hat63_yellow_sheep', 'yellow', 0.105, holes=True)
build_hat('hat63_yellow_bunny', 'yellow', 0.075, loop=True, pomk=0.30)

# ---- hat rail: two end posts, a low top bar and five pegs on the NORTH face (-z in the world; here -y of the prop = glTF -z). Origin at the middle of the rail on the ground.
reset(); wood = flat('railwhite', '#f4f1e8', 0.55)
def box(name, c, s, mat):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts: v.co = Vector((v.co.x * s[0] + c[0], v.co.y * s[1] + c[1], v.co.z * s[2] + c[2]))
    for e in bm.edges: pass
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = link(bpy.data.objects.new(name, me)); me.materials.append(wood); smooth(o); return o
def cyl(name, c, r, d, axis, mat):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=16, radius1=r, radius2=r * 0.92, depth=d)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = link(bpy.data.objects.new(name, me)); me.materials.append(mat)
    o.rotation_euler = {'y': (math.pi / 2, 0, 0), 'x': (0, math.pi / 2, 0), 'z': (0, 0, 0)}[axis]; o.location = c; smooth(o); return o
# blender: x east, y = -north? here prop local: x along the rail, y toward the viewer (south = +y), z up. North face = -y.
box('m_post_w', (-0.75, 0, 0.30), (0.06, 0.06, 0.60), wood); box('m_post_e', (0.75, 0, 0.30), (0.06, 0.06, 0.60), wood)
box('m_topbar', (0, 0, 0.55), (1.56, 0.05, 0.06), wood)
for sx in (-1, 1): box('m_foot%d' % sx, (sx * 0.75, 0, 0.015), (0.06, 0.34, 0.03), wood)
PEG = {'B1': -0.60, 'B2': -0.32, 'Y1': 0.08, 'Y2': 0.36, 'Y3': 0.64}   # x offsets from the rail centre (world x -2.0, -1.72, -1.32, -1.04, -0.76 minus -1.4)
for k, x in PEG.items(): cyl('m_peg_' + k, (x, -0.075, 0.52), 0.017, 0.12, 'y', wood)
for k, x in PEG.items():
    e = bpy.data.objects.new('peg_' + k, None); e.empty_display_type = 'SPHERE'; e.empty_display_size = 0.01; e.location = (x, -0.135, 0.52); link(e)
export('hatrail63', {'size_xyz_blender': [1.62, 0.34, 0.60], 'origin': 'rail centre on the ground; north face = -y in the prop (glTF -z); pegs are empties peg_B1..peg_Y3 (peg tip, y 0.52); hats hang by the loop on the peg, centre about y 0.43 for the small hats',
              'pegs_x_from_centre': PEG, 'top_bar_y': 0.55, 'peg_y': 0.52})

# ---- blanket: 1.2 x 1.0 m black wool, cornflower + buttercup border. Armature Root, Fold1 (near third), Fold2 (middle third), Fold3 (far third): each hinges about x so it can be held spread, folded on Granny's lap, or laid over Teo.
reset()
NX, NY = 96, 80; W, Dd = 1.2, 1.0
bm = bmesh.new(); col = bm.loops.layers.color.new('Col'); uvl = bm.loops.layers.uv.new('UV')
vs = []
for j in range(NY + 1):
    row = []
    for i in range(NX + 1):
        x = -W / 2 + W * i / NX; y = -Dd / 2 + Dd * j / NY
        z = 0.004 * math.sin(x * 16 + y * 5) * math.cos(y * 11) + 0.005          # a little wool ripple, rests on y 0.005 (thickness added below)
        row.append(bm.verts.new((x, y, z)))
    vs.append(row)
def wcol(x, y):
    d = min(W / 2 - abs(x), Dd / 2 - abs(y))      # distance to the nearest edge
    base = np.array([0x2a, 0x2b, 0x32]) / 255.0
    if 0.030 < d < 0.052: c = np.array([0x6f, 0x8f, 0xd6]) / 255.0            # cornflower band
    elif 0.066 < d < 0.078: c = np.array([0xf2, 0xc9, 0x4c]) / 255.0          # buttercup thread
    elif d < 0.030: c = np.array([0x3a, 0x3c, 0x45]) / 255.0                   # darker rib edge
    else:
        n = (noise.noise(Vector((x * 55, y * 55, 1.0))) * 0.5 + 0.5) * 0.08 + (0.04 if int(x * 120) % 2 == int(y * 120) % 2 else 0.0)
        c = base + n                                                               # knitted look: fine two-tone check + noise
    return tuple(float(v) ** 2.2 for v in c) + (1.0,)
for j in range(NY):
    for i in range(NX):
        f = bm.faces.new((vs[j][i], vs[j][i + 1], vs[j + 1][i + 1], vs[j + 1][i]))
        for l in f.loops:
            x, y = l.vert.co.x, l.vert.co.y; l[col] = wcol(x, y); l[uvl].uv = ((x + W / 2) / W, (y + Dd / 2) / Dd)
me = bpy.data.meshes.new('m_blanket'); bm.to_mesh(me); bm.free(); ob = link(bpy.data.objects.new('m_blanket', me)); smooth(ob)
mat = bpy.data.materials.new('blanketwool'); mat.use_nodes = True; nt = mat.node_tree; b = nt.nodes['Principled BSDF']
vc = nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'; nt.links.new(vc.outputs['Color'], b.inputs['Base Color']); b.inputs['Roughness'].default_value = 0.97
me.materials.append(mat); mat.use_backface_culling = False
sol = ob.modifiers.new('thick', 'SOLIDIFY'); sol.thickness = 0.012; sol.offset = -1.0
bpy.context.view_layer.objects.active = ob; bpy.ops.object.modifier_apply(modifier=sol.name)
zmin = min(v.co.z for v in ob.data.vertices)
for v in ob.data.vertices: v.co.z -= zmin      # rests exactly on y 0
TH = max(v.co.z for v in ob.data.vertices)
arm = bpy.data.armatures.new('blanket_rig'); ao = link(bpy.data.objects.new('blanket_rig', arm))
bpy.context.view_layer.objects.active = ao; bpy.ops.object.mode_set(mode='EDIT')
root = arm.edit_bones.new('Root'); root.head = (0, -Dd / 2, 0); root.tail = (0, -Dd / 2 + 0.05, 0)
parent = root
for k, (y0, y1) in enumerate(((-Dd / 2, -Dd / 6), (-Dd / 6, Dd / 6), (Dd / 6, Dd / 2))):
    bn = arm.edit_bones.new('Fold%d' % (k + 1)); bn.head = (0, y0, TH / 2); bn.tail = (0, y1, TH / 2); bn.parent = parent; parent = bn
bpy.ops.object.mode_set(mode='OBJECT')
for nm in ('Fold1', 'Fold2', 'Fold3'): ob.vertex_groups.new(name=nm)
ob.vertex_groups.new(name='Root')
for v in ob.data.vertices:
    y = v.co.y + Dd / 2      # 0..Dd
    t = y / Dd * 3.0          # 0..3
    w = [max(0.0, 1 - abs(t - (k + 0.5)) / 1.0) for k in range(3)]
    s_ = sum(w) or 1.0
    for k in range(3):
        if w[k] > 0.01: ob.vertex_groups['Fold%d' % (k + 1)].add([v.index], w[k] / s_, 'REPLACE')
mod = ob.modifiers.new('Armature', 'ARMATURE'); mod.object = ao; ob.parent = ao
export('blanket63', {'size_xyz_blender': [W, Dd, round(TH, 3)], 'bones': ['Root', 'Fold1', 'Fold2', 'Fold3'], 'origin': 'Root at the near (south, -y in the prop = glTF -z) edge centre; rest = spread flat, lying on y 0 .. thickness',
                     'states': 'spread (rest) / folded on the lap (Fold2 +/-170 deg about x, Fold3 back) / laid over Teo (draped by PERFORMANCE bending the three folds)', 'wool': 'charcoal #2a2b32, cornflower band, buttercup thread'}, armature=True)
