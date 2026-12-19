# v2d-baby (17 Dec 2026): baby61b = baby61 + a real body bulge under the swaddle (upper side only: underside/grips unchanged) + expression keys yawn, coo, pout on Mouth.
# Ep 61 draft-11 (v2b-baby, 17 Dec 2026): the detailed swaddled newborn, built procedurally in Blender headless (no Meshy).
# blender -b --python-exit-code 1 --python baby61.py -- <out dir>
# Built in the BABY FRAME of Manger58Baby/Manger61Baby at unit size (x along the body, head at -x, y up, z across; origin = centre
# of the swaddle's underside); the stage scales the group (Manger61Baby BABY_K) so the analytic outline (sdf) stays exact.
# Blender is z-up: three (X, Y, Z) = blender (X, -Z, Y); the glTF exporter converts back.
# Named parts: Swaddle (shape keys ChestSwell, Kick), Wrap*, Hem*, Collar, Foot, Head (origin at the neck pivot, face up, unrolled),
# EyeL/R, EyelidL/R (origin at the eye centre: rotate about local x to open), Mouth (shape keys smile, open), HandPeek (+ Finger0-3, Thumb).
import bpy, bmesh, math, sys, os
import numpy as np
from mathutils import Vector, Matrix

OUT = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else '.'
bpy.ops.wm.read_factory_settings(use_empty=True)
PI = math.pi
def T(x, y, z): return Vector((x, -z, y))  # three -> blender
def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def smooth(x): k = clamp(x); return k * k * (3 - 2 * k)
SW_HALF, SW_R, HEAD_R = 0.19, 0.088, 0.066
SW_Y = SW_R * 0.93
def prof(u):
    base = SW_R * (0.74 + 0.26 * smooth(u / 0.22)) * (1 - 0.4 * smooth((u - 0.45) / 0.55))
    cap = math.sqrt(max(0.0025, 1 - ((u - 0.9) / 0.1) ** 2)) if u > 0.9 else 1
    return base * cap
wU = lambda u: math.exp(-(((u - 0.38) / 0.17) ** 2))
gTh = lambda th: ((1 + math.cos(th)) / 2) ** 1.5

# ---------------------------------------------------------------- textures (woven linen colour + normal, stitched border)
def img(name, arr):
    N = arr.shape[0]; im = bpy.data.images.new(name, N, N, alpha=False); im.pixels.foreach_set(arr.astype(np.float32).ravel()); im.pack(); return im
N = 512; yy, xx = np.mgrid[0:N, 0:N].astype(np.float32)
rs = np.random.default_rng(61)
slubx = np.repeat(rs.random((1, N)), N, 0); sluby = np.repeat(rs.random((N, 1)), N, 1)
warp = 0.5 + 0.5 * np.cos(2 * PI * xx / 4.0); weft = 0.5 + 0.5 * np.cos(2 * PI * yy / 4.0)
over = ((xx // 4 + yy // 4) % 2).astype(np.float32)  # plain weave: which thread is on top
h = over * warp * (0.8 + 0.2 * slubx) + (1 - over) * weft * (0.8 + 0.2 * sluby)  # thread height
cream = np.array([0.93, 0.89, 0.80])  # soft cream with a warm tint (linear-ish), no glow
col = cream[None, None, :] * (0.86 + 0.14 * h[..., None]) * (0.97 + 0.03 * (slubx + sluby)[..., None] / 2)
lin = np.dstack([col, np.ones((N, N, 1))])
gy, gx = np.gradient(h * 1.2)
nrm = np.dstack([0.5 - gx * 0.5, 0.5 - gy * 0.5, np.ones_like(h), np.ones_like(h)]); nrm[..., :3] /= 1
linen_col = img('linenCol', lin); linen_nrm = img('linenNrm', np.clip(nrm, 0, 1)); linen_nrm.colorspace_settings.name = 'Non-Color'
# the border band: a darker cream band with a running stitch down its middle (v across the band 0..1, u along it)
band = cream[None, None, :] * 0.86 * (0.9 + 0.1 * h[..., None])
st = ((np.abs(yy / N - 0.5) < 0.035) & ((xx % 32) < 18)).astype(np.float32)
edge = ((yy / N < 0.08) | (yy / N > 0.92)).astype(np.float32)
band = band * (1 - 0.12 * edge[..., None]) * (1 - st[..., None]) + st[..., None] * np.array([0.62, 0.50, 0.36])[None, None, :]
band_col = img('bandCol', np.dstack([band, np.ones((N, N, 1))]))

def mat(name, rgb, rough=0.8, tex=None, ntex=None, scale=(1, 1)):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*rgb, 1); b.inputs['Roughness'].default_value = rough
    if 'Specular IOR Level' in b.inputs: b.inputs['Specular IOR Level'].default_value = 0.25
    mp = None
    if tex or ntex:
        tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (scale[0], scale[1], 1); nt.links.new(tc.outputs['UV'], mp.inputs['Vector'])
    if tex:
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = tex; nt.links.new(mp.outputs['Vector'], t.inputs['Vector']); nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    if ntex:
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = ntex; nm = nt.nodes.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = 0.6
        nt.links.new(mp.outputs['Vector'], t.inputs['Vector']); nt.links.new(t.outputs['Color'], nm.inputs['Color']); nt.links.new(nm.outputs['Normal'], b.inputs['Normal'])
    return m
M_LIN = mat('linen', (1, 1, 1), 0.9, linen_col, linen_nrm, (10, 5))
M_BAND = mat('band', (1, 1, 1), 0.92, band_col, linen_nrm, (6, 1))
M_SKIN = mat('skin', (0.87, 0.56, 0.40), 0.6)
M_ROSY = mat('blush', (0.92, 0.42, 0.38), 0.75)
M_LIP = mat('lip', (0.62, 0.20, 0.18), 0.5)
M_DARK = mat('lash', (0.07, 0.035, 0.025), 0.5)
M_HAIR = mat('hair', (0.10, 0.055, 0.035), 0.8)
M_WHITE = mat('eyeWhite', (0.95, 0.93, 0.90), 0.3)
M_IRIS = mat('iris', (0.11, 0.05, 0.025), 0.25)
M_PUP = mat('pupil', (0.01, 0.006, 0.004), 0.2)
M_GLINT = mat('glint', (1, 1, 1), 0.1); M_GLINT.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = (1, 1, 1, 1); M_GLINT.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 0.6
M_NAIL = mat('nail', (0.93, 0.66, 0.56), 0.4)

def obj(name, bm, material, parent=None, smooth_shade=True):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    if smooth_shade:
        for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.data.materials.append(material)
    if parent: o.parent = parent
    return o

def grid_mesh(nu, nv, fn, closed_v=False, uvs=None):
    """a (nu+1) x (nv[+1]) quad grid; fn(i/nu, j/nv) -> blender Vector"""
    bm = bmesh.new(); V = []
    nvv = nv if closed_v else nv + 1
    for i in range(nu + 1):
        row = []
        for j in range(nvv): row.append(bm.verts.new(fn(i / nu, j / nv)))
        V.append(row)
    uvl = bm.loops.layers.uv.new('UVMap')
    for i in range(nu):
        for j in range(nv if closed_v else nv):
            j2 = (j + 1) % nvv if closed_v else j + 1
            f = bm.faces.new((V[i][j], V[i + 1][j], V[i + 1][j2], V[i][j2]))
            for l, (a, b) in zip(f.loops, ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))):
                l[uvl].uv = (a / nu, b / nv) if uvs is None else uvs(a / nu, b / nv)
    bm.normal_update(); return bm

def sphere(name, r, c, scale=(1, 1, 1), material=None, parent=None, seg=32, rings=20, frame=None):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=r)
    for v in bm.verts: v.co = Vector((v.co.x * scale[0], v.co.y * scale[2], v.co.z * scale[1]))  # scale given in three order (x, y up, z depth)
    o = obj(name, bm, material, parent); o.location = c; return o

# ---------------------------------------------------------------- the swaddle (baby frame, unit size)
def surf(u, th, extra=0.0):
    """point on the swaddle lathe: u 0 neck .. 1 feet, th round the body from straight up (+ toward +z); three frame"""
    r = prof(u) + extra; x = -SW_HALF + 2 * SW_HALF * u
    return (x, SW_Y + r * math.cos(th) * 0.93, r * math.sin(th))
def folds(u, th):
    # fine fold geometry: soft lengthwise creases toward the feet, gathered at the foot end, a few cross wrinkles over the tummy (mm)
    f = 0.0016 * math.sin(th * 7 + 1.3 * math.sin(u * 9)) * smooth((u - 0.5) / 0.4) + 0.0025 * math.sin(th * 11) * smooth((u - 0.86) / 0.1)
    f += 0.0010 * math.sin(u * 70 + th * 2) * math.exp(-(((u - 0.55) / 0.12) ** 2)) + 0.0006 * math.sin(u * 31) * math.sin(th * 3)
    return f + body(u, th)
def body(u, th):
    # v2d-baby: the infant under the cloth (m of radius, upper half only, so the underside on the hay / palms stays)
    g = max(0.0, math.cos(th)) ** 0.8
    bumps = [(0.10, 0.07, 0.010), (0.30, 0.10, 0.012), (0.48, 0.08, 0.009), (0.64, 0.06, 0.006), (0.80, 0.05, 0.006), (0.93, 0.04, 0.005)]
    b = sum(a * math.exp(-(((u - c) / w) ** 2)) for c, w, a in bumps)
    legs = 0.004 * math.exp(-(((u - 0.75) / 0.15) ** 2)) * max(0.0, math.cos(2 * th))  # two legs read as a soft groove down the middle
    return g * b + g * legs
def mk_swaddle():
    NU, NT = 96, 64
    def fn(a, b):
        th = -PI + 2 * PI * b; x, y, z = surf(a, th, folds(a, th) * (1 if math.cos(th) > -0.6 else 0.3)); return T(x, y, z)
    bm = grid_mesh(NU, NT, fn, closed_v=True)
    o = obj('Swaddle', bm, M_LIN); return o
def add_keys(o, fn_disp):
    """shape keys from a displacement fn(three point) -> three delta"""
    me = o.data; o.shape_key_add(name='Basis', from_mix=False)
    for name, fn in fn_disp:
        k = o.shape_key_add(name=name, from_mix=False)
        for i, v in enumerate(me.vertices):
            X, Y, Z = v.co.x, v.co.z, -v.co.y  # world = local (objects at origin)
            d = fn(X, Y, Z); k.data[i].co = v.co + T(*d)
def breath_d(X, Y, Z, amp=0.0035):
    u = (X + SW_HALF) / (2 * SW_HALF); yy = (Y - SW_Y) / 0.93; r = math.hypot(yy, Z)
    if r < 1e-5 or u < 0 or u > 1: return (0, 0, 0)
    th = math.atan2(Z, yy); d = amp * wU(u) * gTh(th); return (0, yy / r * d * 0.93, Z / r * d)
def kick_d(X, Y, Z):
    u = (X + SW_HALF) / (2 * SW_HALF); yy = (Y - SW_Y) / 0.93; r = math.hypot(yy, Z)
    if r < 1e-5: return (0, 0, 0)
    th = math.atan2(Z, yy); d = 0.004 * math.exp(-(((u - 0.86) / 0.06) ** 2)) * max(0, math.cos(th - 0.7)) ** 2; return (0, yy / r * d * 0.93, Z / r * d)
def wrap(name, u0, u1, th0, th1, w, lift, material, n=60, thick=0.0025, roll=0.0):
    """a cloth flap lying on the swaddle: a band from (u0, th0) to (u1, th1), w half width (m), lift off the lathe; a rolled
    edge on its leading side (roll: tube radius), a thickness, soft cross-wise ripples"""
    def ctr(k):
        u = u0 + (u1 - u0) * k; th = th0 + (th1 - th0) * k + 0.06 * math.sin(k * 7)
        return u, th
    def fn(a, b):
        u, th = ctr(a); s = (b - 0.5) * 2  # across the band -1..1
        du = 0.02; u2, th2 = ctr(min(1, a + du)); u1_, th1_ = ctr(max(0, a - du))
        # across: perpendicular to the band's direction on the surface (u, th space, scaled to metres)
        tu = (u2 - u1_) * 2 * SW_HALF; tt = (th2 - th1_) * prof(u)
        L = math.hypot(tu, tt) or 1; nu_, nt_ = -tt / L, tu / L
        uu = u + s * w * nu_ / (2 * SW_HALF); tth = th + s * w * nt_ / max(0.03, prof(uu))
        e = lift + (roll * (1 - (s - 0.8) ** 2 / 0.04) if s > 0.8 else 0) + 0.0012 * math.sin(a * 23 + s * 2) + folds(clamp(uu), tth) * 0.6
        x, y, z = surf(clamp(uu), tth, e); return T(x, y, z)
    bm = grid_mesh(n, 8, fn)
    bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=-thick) if hasattr(bmesh.ops, 'solidify') else None
    return obj(name, bm, material)
def band(name, u0, u1, th0, th1, w, lift, n=60):
    return wrap(name, u0, u1, th0, th1, w, lift, M_BAND, n, thick=0.0015)

sw = mk_swaddle()
# (17 Dec: the wraps end above the underside, th < 2.45 rad: Mary's palms lie on the plain linen under him)
# the layered wraps crossing the chest: the under flap from the left shoulder to the right hip, the over flap the other way with a
# rolled leading edge; each edged with the stitched border band
wA = wrap('WrapUnder', 0.08, 0.70, -0.55, -2.15, 0.032, 0.0035, M_LIN, roll=0.0)
wB = wrap('WrapOver', 0.10, 0.74, 0.55, 2.25, 0.036, 0.0065, M_LIN, roll=0.0035)
hA = band('HemUnder', 0.08, 0.70, -0.55 + 0.0, -2.15, 0.006, 0.0062)
hB = band('HemOver', 0.11, 0.75, 0.80, 2.45, 0.0065, 0.0105)
hM = band('HemWaist', 0.47, 0.50, -1.5, 1.9, 0.010, 0.0042)
# the folded edge round the face: a soft rolled collar (torus lying round the neck end) with gentle folds
def collar():
    R0, r0 = 0.067, 0.0115
    def fn(a, b):
        ph = 2 * PI * a; ps = 2 * PI * b; rr = r0 * (1 + 0.12 * math.sin(ph * 6) + 0.05 * math.sin(ph * 13))
        R = R0 + 0.0015 * math.sin(ph * 5)
        x = -SW_HALF + 0.012 + rr * math.sin(ps); rad = R + rr * math.cos(ps)
        return T(x, SW_Y + rad * math.cos(ph) * 0.98, rad * math.sin(ph) * 0.92)
    return obj('Collar', grid_mesh(64, 16, fn, closed_v=True), M_LIN)
col_ = collar()
# the foot end: gathered linen with a soft knot of folds (the Kick shape key lifts the side over the foot)
def foot():
    def fn(a, b):
        th = -PI + 2 * PI * b; u = 0.88 + 0.11 * a; r = prof(u) * (0.92 + 0.06 * math.sin(th * 9)) + 0.0015
        x, y, z = surf(u, th, r - prof(u)); return T(x, y, z)
    return obj('Foot', grid_mesh(16, 48, fn, closed_v=True), M_LIN)
ft = foot()
for o in (sw, wA, wB, hA, hB, hM, ft):
    add_keys(o, [('ChestSwell', breath_d), ('Kick', kick_d)])

# ---------------------------------------------------------------- the head (origin = neck pivot; face up, unrolled)
NECK = (-SW_HALF - 0.01, SW_R * 0.93 * 0.86, 0)
head = bpy.data.objects.new('Head', None); bpy.context.collection.objects.link(head); head.location = T(*NECK)
# FACE frame (as Manger58Baby): face +z, top +y; three-frame basis x->(0,0,-1), y->(-1,0,0), z->(0,1,0); then -0.065 along x
face = bpy.data.objects.new('Face', None); bpy.context.collection.objects.link(face); face.parent = head
Bm = Matrix(((0, -1, 0), (0, 0, 1), (-1, 0, 0)))  # three basis matrix columns: fx=(0,0,-1) fy=(-1,0,0) fz=(0,1,0)
C = Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0)))  # three -> blender
R = C @ Bm @ C.inverted()  # the face frame's rotation in blender coords, for vectors written in face-local three coords
face.matrix_parent_inverse = Matrix.Identity(4)
face.matrix_basis = Matrix.Translation(T(-0.065, 0, 0)) @ R.to_4x4()
def F(x, y, z): return T(x, y, z)  # face-local three coords -> blender local of the Face empty (its matrix does the turn)
skin = sphere('HeadSkin', HEAD_R, F(0, 0.002, 0), (1, 0.97, 1.02), M_SKIN, face, 48, 32)
for s in (1, -1):
    cc = Vector((s * 0.032, -0.022, 0.031)); sphere('Cheek', 0.024, F(*cc), (1, 1, 0.9), M_SKIN, face, 24, 16)
    dv = cc.normalized(); bl = sphere('Blush', 0.0105, F(*(cc + dv * 0.0234)), (1.25, 0.18, 1.0), M_ROSY, face, 16, 10)
    bl.rotation_mode = 'QUATERNION'; bl.rotation_quaternion = F(*dv).to_track_quat('Z', 'Y')
    # ear: an outer rim and an inner bowl
    e = sphere('Ear', 0.0135, F(s * 0.066, 0.0, -0.002), (0.45, 0.85, 1.15), M_SKIN, face, 20, 14)
    sphere('EarIn', 0.0075, F(s * 0.0715, -0.001, -0.0005), (0.25, 0.75, 1.0), M_ROSY, face, 12, 8)
sphere('Chin', 0.02, F(0, -0.052, 0.04), (1.2, 0.85, 0.8), M_SKIN, face, 20, 14)
sphere('Nose', 0.0085, F(0, -0.012, 0.0665), (1.1, 0.9, 0.85), M_SKIN, face, 16, 12)
# hair: a soft cap tipped back and a wisp curl on the forehead
bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=20, radius=HEAD_R * 1.022)
for v in list(bm.verts):
    if v.co.z < HEAD_R * 0.25: bm.verts.remove(v)  # keep the top cap (blender z = three y)
cap = obj('Hair', bm, M_HAIR, face); cap.rotation_euler = (math.radians(-17), 0, 0); cap.location = F(0, 0.002, -0.006)
def wisp():
    pts = []
    for i in range(40):
        k = i / 39; a = k * 2.6 * PI
        pts.append(Vector((0.004 + 0.009 * k * math.cos(a), 0.06 - 0.006 * k + 0.008 * k * math.sin(a), 0.026 + 0.012 * k)))
    cu = bpy.data.curves.new('wisp', 'CURVE'); cu.dimensions = '3D'; sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
    for p, q in zip(sp.points, pts): p.co = (*F(*q), 1)
    cu.bevel_depth = 0.0026; cu.bevel_resolution = 3
    o = bpy.data.objects.new('HairWisp', cu); bpy.context.collection.objects.link(o); o.parent = face; o.data.materials.append(M_HAIR)
    bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.convert(target='MESH'); o.select_set(False)
    return o
wisp()
# eyes: eyeball (white, big iris, pupil, two highlights) under a skin eyelid with a dark lash line; EyelidL/R rotate about local x to open
def on_face(x, y):
    z = math.sqrt(max(0, HEAD_R ** 2 - x * x - (y / 1.02) ** 2)) * 0.97; return Vector((x, y, z))
for s, nm in ((1, 'L'), (-1, 'R')):
    p = on_face(s * 0.0268, 0.006); n = Vector((p.x, p.y, p.z)).normalized()
    ec = p - n * 0.006  # eye centre a little inside the face
    rot = Vector((0, 0, 1)).rotation_difference(n)
    eye = bpy.data.objects.new('Eye' + nm, None); bpy.context.collection.objects.link(eye); eye.parent = face
    eye.matrix_basis = Matrix.Translation(F(*ec)) @ (C @ rot.to_matrix() @ C.inverted()).to_4x4()
    sphere('EyeWhite' + nm, 0.0128, F(0, 0, 0), (1, 1, 1.08), M_WHITE, eye, 24, 16)
    sphere('Iris' + nm, 0.0098, F(-s * 0.0006, -0.0006, 0.0062), (1, 1.06, 0.45), M_IRIS, eye, 24, 16)
    sphere('Pupil' + nm, 0.005, F(-s * 0.0006, -0.0006, 0.0092), (1, 1, 0.4), M_PUP, eye, 16, 10)
    sphere('Glint' + nm, 0.0027, F(-s * 0.0042, 0.0045, 0.0118), (1, 1, 0.4), M_GLINT, eye, 10, 8)
    sphere('Glint2' + nm, 0.0013, F(s * 0.0034, -0.0034, 0.0122), (1, 1, 0.4), M_GLINT, eye, 8, 6)
    # the lid: a skin shell over the upper eye, closed (covers it down to below the centre); origin at the eye centre
    lid = bpy.data.objects.new('Eyelid' + nm, None); bpy.context.collection.objects.link(lid); lid.parent = eye
    rl = 0.0142
    def lidfn(a, b, rl=rl):
        ph = -PI * 0.62 + PI * 1.24 * a  # across (left-right)
        el = PI * 0.5 - b * PI * 0.80  # from the top (+y) down over the front to 54 deg below centre (closed: covers the eye)
        return F(rl * math.sin(ph) * math.cos(el) * 1.02, rl * math.sin(el), rl * math.cos(ph) * math.cos(el) * 1.1)
    ol = obj('EyelidSkin' + nm, grid_mesh(16, 10, lidfn), M_SKIN, lid)
    bm = bmesh.new(); pts = [lidfn(i / 20, 1.0, rl + 0.0006) for i in range(2, 19)]
    # the lash line: a dark tube along the lid's edge, the drawn sleeping arc
    cu = bpy.data.curves.new('lash' + nm, 'CURVE'); cu.dimensions = '3D'; sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
    for p_, q in zip(sp.points, pts): p_.co = (*q, 1)
    cu.bevel_depth = 0.0011; cu.bevel_resolution = 2
    lo = bpy.data.objects.new('Lash' + nm, cu); bpy.context.collection.objects.link(lo); lo.parent = lid; lo.data.materials.append(M_DARK)
    bpy.context.view_layer.objects.active = lo; lo.select_set(True); bpy.ops.object.convert(target='MESH'); lo.select_set(False)
    # brow: a faint soft arc
    bp = [on_face(s * (0.0268 + 0.012 * (i / 10 - 0.5) * 2), 0.024 + 0.003 * math.cos((i / 10 - 0.5) * PI)) * 1.004 for i in range(11)]
    cu = bpy.data.curves.new('brow' + nm, 'CURVE'); cu.dimensions = '3D'; sp = cu.splines.new('POLY'); sp.points.add(len(bp) - 1)
    for p_, q in zip(sp.points, bp): p_.co = (*F(*q), 1)
    cu.bevel_depth = 0.0007
    bo = bpy.data.objects.new('Brow' + nm, cu); bpy.context.collection.objects.link(bo); bo.parent = face; bo.data.materials.append(M_HAIR)
    bpy.context.view_layer.objects.active = bo; bo.select_set(True); bpy.ops.object.convert(target='MESH'); bo.select_set(False)
# mouth: a small lens of lip colour on the face, shape keys smile (corners up, wider) and open (a round little O)
mp = on_face(0, -0.0345); mn = mp.normalized(); mrot = Vector((0, 0, 1)).rotation_difference(mn)
mouth_e = bpy.data.objects.new('MouthPivot', None); bpy.context.collection.objects.link(mouth_e); mouth_e.parent = face
mouth_e.matrix_basis = Matrix.Translation(F(*(mp + mn * 0.0006))) @ (C @ mrot.to_matrix() @ C.inverted()).to_4x4()
def mouthfn(a, b):
    x = (a - 0.5) * 0.017; t = (b - 0.5) * 2; y = t * 0.0011 * (1 - (2 * a - 1) ** 2) - 0.0012 * (1 - (2 * a - 1) ** 2)
    return F(x, y, 0.0004 * (1 - (2 * a - 1) ** 2))
mo = obj('Mouth', grid_mesh(16, 4, mouthfn), M_LIP, mouth_e)
mo.shape_key_add(name='Basis', from_mix=False)
for name in ('smile', 'open', 'yawn', 'coo', 'pout'):
    k = mo.shape_key_add(name=name, from_mix=False)
    for i in range(17):
        for j in range(5):
            a, b = i / 16, j / 4; x = (a - 0.5) * 2; t = (b - 0.5) * 2
            if name == 'smile': X, Y = x * 0.0098, 0.0028 * x * x - 0.0016 * (1 - x * x) + t * 0.0012 * (1 - x * x)
            elif name == 'open': ang = PI * x / 2; X, Y = 0.0055 * math.sin(ang), -0.001 + t * 0.006 * math.cos(ang)
            elif name == 'yawn': ang = PI * x / 2; X, Y = 0.0075 * math.sin(ang), -0.003 + t * 0.0095 * math.cos(ang)
            elif name == 'coo': ang = PI * x / 2; X, Y = 0.0035 * math.sin(ang), 0.0006 * x * x + t * 0.0035 * math.cos(ang)
            else: X, Y = x * 0.006, -0.0018 * x * x + t * 0.0013 * (1 - x * x)
            k.data[i * 5 + j].co = F(X, Y, 0.0005)
# ---------------------------------------------------------------- the tiny hand (HandPeek: the old hand group's frame: palm at 0, fingers toward -x, across z)
hand = bpy.data.objects.new('HandPeek', None); bpy.context.collection.objects.link(hand)
sphere('Palm', 0.0155, T(0, 0, 0), (1.15, 0.62, 1.0), M_SKIN, hand, 24, 16)  # three scale (1.15, 0.62, 1.0) -> blender (x, z->y, y->z)
cuffbm = grid_mesh(24, 6, lambda a, b: T(0.022 + 0.04 * b, -0.002 + 0.0115 * math.cos(2 * PI * a) * 0.75, 0.0115 * math.sin(2 * PI * a)))
obj('Cuff', cuffbm, M_LIN, hand)  # the linen sleeve the wrist comes out of
sphere('Wrist', 0.0095, T(0.02, -0.002, 0), (1.6, 0.85, 1), M_SKIN, hand, 16, 12)
for i in range(4):
    fg = bpy.data.objects.new('Finger%d' % i, None); bpy.context.collection.objects.link(fg); fg.parent = hand; fg.location = T(-0.0125, 0, (i - 1.5) * 0.0064)
    L = 0.0095 - abs(i - 1.2) * 0.0012
    sphere('Phal%d' % i, 0.0033, T(-L / 2, 0, 0), (L / 0.0066 + 0.5, 1, 1), M_SKIN, fg, 12, 8)
    tip = bpy.data.objects.new('Tip%d' % i, None); bpy.context.collection.objects.link(tip); tip.parent = fg; tip.location = T(-L, 0, 0)
    sphere('TipS%d' % i, 0.003, T(-0.003, 0, 0), (1.5, 1, 1), M_SKIN, tip, 12, 8)
    sphere('Nail%d' % i, 0.0018, T(-0.0042, 0.0019, 0), (1.2, 0.35, 1), M_NAIL, tip, 8, 6)
th_ = bpy.data.objects.new('Thumb', None); bpy.context.collection.objects.link(th_); th_.parent = hand; th_.location = T(-0.004, 0, -0.0145)
sphere('ThumbS', 0.0036, T(-0.005, 0, 0), (2.0, 1, 1), M_SKIN, th_, 12, 8)

# ---------------------------------------------------------------- export
bpy.ops.object.select_all(action='DESELECT')
path = os.path.join(OUT, 'baby61b.glb')
bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', export_morph=True, export_apply=False, export_image_format='JPEG' if False else 'AUTO')
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'baby61b.blend'))
print('BUILT', path, os.path.getsize(path))
