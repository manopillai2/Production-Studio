# baby65 (ep 65, copy of ep61 chars/baby61c.py; the source is unchanged): AWAKE (lids rest open), round eyes without long lashes,
# gaze pivots EyeBallL/R, lower lids for happy eyes, brow pivots, mouth key 'suck', a wrist pivot for the wave, a stem grip socket,
# the hand resting on the chest, a warm woven border. Swaddle frame and underside unchanged.
# blender -b --python-exit-code 1 --python baby65.py -- <out dir>
# v2e-baby (17 Dec 2026): baby61c = a reworked swaddled newborn (user: "the baby and the crib do not look good: rework the baby").
# Built from baby61b.py (kept). New: a HOOD round the face (a shell with a turned-back fold and a pale-blue rolled rim; static in the
# baby frame, opening round the face's resting roll of 1.0 rad toward +z), two flaps that really CROSS over the chest (left shoulder ->
# right hip under, right shoulder -> left hip over) with rolled edges and a pale-blue border band that follows the edge, a folded
# triangle tucked up over the feet, a stronger body under the cloth (shoulders, chest wider than hips, round tummy, two leg bulges,
# feet); a new head: one sculpted mesh (chubby cheeks, soft forehead, small chin) with a painted skin texture (soft blush, no discs),
# a tiny button nose, sleepy lids with long curved lashes, a softer mouth (keys smile / open / yawn / coo / pout), a forehead curl.
# Underside of the swaddle unchanged (Mary's grips): the body and the wraps are upper side only; the hood is flattened above
# y = cy(x) (see HOOD in Manger61Baby.js) so the head grip window still sees the swaddle underside.
# blender -b --python-exit-code 1 --python baby61c.py -- <out dir>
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
HC = Vector((-0.265, 0.0704, 0.0))  # the head centre (baby frame, three coords)
def prof(u):
    base = SW_R * (0.74 + 0.26 * smooth(u / 0.22)) * (1 - 0.4 * smooth((u - 0.45) / 0.55))
    cap = math.sqrt(max(0.0025, 1 - ((u - 0.9) / 0.1) ** 2)) if u > 0.9 else 1
    return base * cap
wU = lambda u: math.exp(-(((u - 0.38) / 0.17) ** 2))
gTh = lambda th: ((1 + math.cos(th)) / 2) ** 1.5

# ---------------------------------------------------------------- textures
def img(name, arr, srgb=True):
    H, W = arr.shape[0], arr.shape[1]; im = bpy.data.images.new(name, W, H, alpha=False); im.pixels.foreach_set(arr.astype(np.float32).ravel()); im.pack()
    if not srgb: im.colorspace_settings.name = 'Non-Color'
    return im
N = 512; yy, xx = np.mgrid[0:N, 0:N].astype(np.float32)
rs = np.random.default_rng(61)
slubx = np.repeat(rs.random((1, N)), N, 0); sluby = np.repeat(rs.random((N, 1)), N, 1)
warp = 0.5 + 0.5 * np.cos(2 * PI * xx / 4.0); weft = 0.5 + 0.5 * np.cos(2 * PI * yy / 4.0)
over = ((xx // 4 + yy // 4) % 2).astype(np.float32)
h = over * warp * (0.8 + 0.2 * slubx) + (1 - over) * weft * (0.8 + 0.2 * sluby)
# soft tile-periodic shading variation (two low harmonics), so the cloth is not one flat cream
lowf = 0.5 + 0.25 * np.sin(2 * PI * xx / N + 1.1) * np.cos(2 * PI * yy / N * 2 + 0.4) + 0.25 * np.sin(2 * PI * (xx + yy) / N * 3)
cream = np.array([0.95, 0.91, 0.83])
col = cream[None, None, :] * (0.87 + 0.13 * h[..., None]) * (0.95 + 0.05 * lowf[..., None]) * (0.97 + 0.03 * (slubx + sluby)[..., None] / 2)
linen_col = img('linenCol', np.dstack([col, np.ones((N, N, 1))]))
gy, gx = np.gradient(h * 1.2)
linen_nrm = img('linenNrm', np.clip(np.dstack([0.5 - gx * 0.5, 0.5 - gy * 0.5, np.ones_like(h), np.ones_like(h)]), 0, 1), srgb=False)
# the border band: pale blue with fine darker edges and a gold running stitch down the middle (v across the band 0..1)
blue = np.array([0.91, 0.52, 0.45]); gold = np.array([0.96, 0.76, 0.28])   # ep 65: coral with a saffron stitch
bnd = blue[None, None, :] * (0.88 + 0.12 * h[..., None])
v = yy / N; st = ((np.abs(v - 0.5) < 0.05) & ((xx % 32) < 18)).astype(np.float32)
edge = ((v < 0.10) | (v > 0.90)).astype(np.float32)
bnd = bnd * (1 - 0.22 * edge[..., None]) * (1 - st[..., None]) + st[..., None] * gold[None, None, :]
band_col = img('bandCol', np.dstack([bnd, np.ones((N, N, 1))]))
# the skin: lon / lat map of the head (u = lon -pi..pi with 0 at the face, v = lat -pi/2..pi/2), soft blush on the cheeks, a warm nose tip
SW_, SH_ = 512, 256
jj, ii = np.mgrid[0:SH_, 0:SW_].astype(np.float32)
lon = -PI + 2 * PI * (ii + 0.5) / SW_; lat = -PI / 2 + PI * (jj + 0.5) / SH_
D = np.dstack([np.cos(lat) * np.sin(lon), np.sin(lat), np.cos(lat) * np.cos(lon)])
skin_c = np.array([0.93, 0.70, 0.56]); rosy = np.array([0.96, 0.55, 0.52])
def gw(c, s): c = np.array(c) / np.linalg.norm(c); return np.exp(-np.sum((D - c[None, None, :]) ** 2, -1) / s)
wb = 0.62 * (gw((0.60, -0.30, 0.74), 0.030) + gw((-0.60, -0.30, 0.74), 0.030)) + 0.25 * gw((0, -0.16, 0.99), 0.006)
wb += 0.10 * gw((0, -0.52, 0.85), 0.02)  # a warm tint round the mouth
wb = np.clip(wb, 0, 0.75)[..., None]
sk = skin_c[None, None, :] * (1 - wb) + rosy[None, None, :] * wb
sk *= (1 - 0.05 * np.clip(-D[..., 2:3], 0, 1))  # the back of the head a little deeper
skin_tex = img('skinTex', np.dstack([sk, np.ones((SH_, SW_, 1))]))
# the mouth: rose lips at the edges (v 0 / 1), a deep warm inside in the middle (shows as a fine line shut, an oval open)
mv = (np.mgrid[0:64, 0:8][0].astype(np.float32) + 0.5) / 64; mw = np.clip(1 - np.abs(mv - 0.5) / 0.30, 0, 1); mw = (mw * mw * (3 - 2 * mw))[..., None]
mcol = np.array([0.86, 0.47, 0.47])[None, None, :] * (1 - mw) + np.array([0.48, 0.16, 0.17])[None, None, :] * mw
mouth_tex = img('mouthTex', np.dstack([mcol, np.ones((64, 8, 1))]))

def mat(name, rgb, rough=0.8, tex=None, ntex=None, scale=(1, 1), spec=0.25):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    rgb = tuple(c ** 2.2 for c in rgb)  # the colours are written as seen (sRGB); the factor is linear (glTF too)
    b.inputs['Base Color'].default_value = (*rgb, 1); b.inputs['Roughness'].default_value = rough
    if 'Specular IOR Level' in b.inputs: b.inputs['Specular IOR Level'].default_value = spec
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
M_LINF = mat('linenFlap', (1, 1, 1), 0.9, linen_col, linen_nrm, (8, 2))
M_BAND = mat('band', (1, 1, 1), 0.85, band_col, linen_nrm, (6, 1))
M_SKIN = mat('skin', (1, 1, 1), 0.55, skin_tex, None, (1, 1), 0.3)
M_SKINP = mat('skinPlain', (0.93, 0.70, 0.56), 0.55, spec=0.3)
M_NOSE = mat('nose', (0.94, 0.66, 0.54), 0.5, spec=0.3)
M_LID = mat('lid', (0.90, 0.63, 0.50), 0.6, spec=0.3)
M_LIP = mat('lip', (1, 1, 1), 0.45, mouth_tex)
M_DARK = mat('lash', (0.09, 0.045, 0.03), 0.5)
M_HAIR = mat('hair', (0.16, 0.085, 0.045), 0.75)
M_BROW = mat('brow', (0.48, 0.31, 0.21), 0.8)
M_WHITE = mat('eyeWhite', (0.96, 0.94, 0.92), 0.3)
M_IRIS = mat('iris', (0.34, 0.18, 0.08), 0.25)
M_PUP = mat('pupil', (0.01, 0.006, 0.004), 0.2)
M_GLINT = mat('glint', (1, 1, 1), 0.1); M_GLINT.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = (1, 1, 1, 1); M_GLINT.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 0.6
M_NAIL = mat('nail', (0.95, 0.72, 0.64), 0.4)

def obj(name, bm, material, parent=None, smooth_shade=True):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    if smooth_shade:
        for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.data.materials.append(material)
    if parent: o.parent = parent
    return o
def grid_mesh(nu, nv, fn, closed_v=False, uvs=None):
    bm = bmesh.new(); Vv = []
    nvv = nv if closed_v else nv + 1
    for i in range(nu + 1):
        Vv.append([bm.verts.new(fn(i / nu, j / nv)) for j in range(nvv)])
    uvl = bm.loops.layers.uv.new('UVMap')
    for i in range(nu):
        for j in range(nv):
            j2 = (j + 1) % nvv if closed_v else j + 1
            f = bm.faces.new((Vv[i][j], Vv[i + 1][j], Vv[i + 1][j2], Vv[i][j2]))
            for l, (a, b) in zip(f.loops, ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))):
                l[uvl].uv = (a / nu, b / nv) if uvs is None else uvs(a / nu, b / nv)
    bm.normal_update(); return bm
def outward(bm, centre):
    s = sum((f.calc_center_median() - centre).dot(f.normal) for f in bm.faces)
    if s < 0: bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
    bm.normal_update(); return bm
def sphere(name, r, c, scale=(1, 1, 1), material=None, parent=None, seg=32, rings=20):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=r)
    for v in bm.verts: v.co = Vector((v.co.x * scale[0], v.co.y * scale[2], v.co.z * scale[1]))
    o = obj(name, bm, material, parent); o.location = c; return o
def tube(name, pts, r, material, parent=None, res=3):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
    for p_, q in zip(sp.points, pts): p_.co = (*q, 1)
    cu.bevel_depth = r; cu.bevel_resolution = res; cu.use_fill_caps = True
    o = bpy.data.objects.new(name, cu); bpy.context.collection.objects.link(o); o.data.materials.append(material)
    if parent: o.parent = parent
    bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.convert(target='MESH'); o.select_set(False); return o

# ---------------------------------------------------------------- the swaddle (baby frame, unit size)
def surf(u, th, extra=0.0):
    r = prof(u) + extra; x = -SW_HALF + 2 * SW_HALF * u
    return (x, SW_Y + r * math.cos(th) * 0.93, r * math.sin(th))
def body(u, th):
    # v2e-baby: the infant under the cloth (m of radius; upper side only: the underside on the hay / in Mary's palms is unchanged)
    c = math.cos(th); g = max(0.0, c) ** 0.7
    b = 0.012 * math.exp(-(((u - 0.26) / 0.12) ** 2)) + 0.015 * math.exp(-(((u - 0.44) / 0.10) ** 2))  # chest, round tummy
    b += 0.006 * math.exp(-(((u - 0.60) / 0.07) ** 2))  # hips
    sh = 0.010 * math.exp(-(((u - 0.10) / 0.06) ** 2)) * math.exp(-(((abs(th) - 1.05) / 0.45) ** 2))  # shoulders round the sides
    legs = 0.0095 * math.exp(-(((u - 0.76) / 0.11) ** 2)) * math.exp(-(((abs(th) - 0.42) / 0.30) ** 2))  # two legs, a groove between
    feet = 0.0075 * math.exp(-(((u - 0.92) / 0.035) ** 2)) * math.exp(-(((abs(th) - 0.35) / 0.35) ** 2))
    return g * (b + legs + feet) + sh * max(0.0, c + 0.5)
def folds(u, th):
    f = 0.0018 * math.sin(th * 7 + 1.3 * math.sin(u * 9)) * smooth((u - 0.55) / 0.35) + 0.0028 * math.sin(th * 11) * smooth((u - 0.86) / 0.1)
    f += 0.0012 * math.sin(u * 60 + th * 2) * math.exp(-(((u - 0.56) / 0.10) ** 2)) + 0.0007 * math.sin(u * 31) * math.sin(th * 3)
    return f + body(u, th)
def mk_swaddle():
    def fn(a, b):
        th = -PI + 2 * PI * b; x, y, z = surf(a, th, folds(a, th) * (1 if math.cos(th) > -0.6 else 0.3)); return T(x, y, z)
    return obj('Swaddle', grid_mesh(110, 72, fn, closed_v=True), M_LIN)
def add_keys(o, fn_disp):
    me = o.data; o.shape_key_add(name='Basis', from_mix=False)
    for name, fn in fn_disp:
        k = o.shape_key_add(name=name, from_mix=False)
        for i, v in enumerate(me.vertices):
            X, Y, Z = v.co.x, v.co.z, -v.co.y
            d = fn(X, Y, Z); k.data[i].co = v.co + T(*d)
def breath_d(X, Y, Z, amp=0.0035):
    u = (X + SW_HALF) / (2 * SW_HALF); yy_ = (Y - SW_Y) / 0.93; r = math.hypot(yy_, Z)
    if r < 1e-5 or u < 0 or u > 1: return (0, 0, 0)
    th = math.atan2(Z, yy_); d = amp * wU(u) * gTh(th); return (0, yy_ / r * d * 0.93, Z / r * d)
def kick_d(X, Y, Z):
    u = (X + SW_HALF) / (2 * SW_HALF); yy_ = (Y - SW_Y) / 0.93; r = math.hypot(yy_, Z)
    if r < 1e-5: return (0, 0, 0)
    th = math.atan2(Z, yy_); d = 0.004 * math.exp(-(((u - 0.86) / 0.06) ** 2)) * max(0, math.cos(th - 0.7)) ** 2; return (0, yy_ / r * d * 0.93, Z / r * d)

def flap(name, u0, u1, th0, th1, w, lift, roll, s_lo=-1.0, s_hi=1.0, extra=0.0, material=M_LINF, n=70, nv=10, thick=0.0022):
    """a cloth flap lying across the swaddle from (u0, th0) to (u1, th1), half width w (m); s = +1 is its edge toward the feet:
    a rolled edge there (roll = tube radius); the edge s = -1 sinks into the swaddle (the cloth it comes out of); both ends taper in"""
    def ctr(k):
        return u0 + (u1 - u0) * k, th0 + (th1 - th0) * k + 0.05 * math.sin(k * 6)
    def fn(a, b):
        s = s_lo + (s_hi - s_lo) * b; u, th = ctr(a)
        u2, t2 = ctr(min(1, a + 0.02)); u1_, t1_ = ctr(max(0, a - 0.02))
        tu = (u2 - u1_) * 2 * SW_HALF; tt = (t2 - t1_) * prof(u)
        L = math.hypot(tu, tt) or 1; nu_, nt_ = -tt / L, tu / L
        if nu_ < 0: nu_, nt_ = -nu_, -nt_  # s + toward the feet
        ww = w * (0.75 + 0.25 * smooth(a / 0.15))
        uu = clamp(u + s * ww * nu_ / (2 * SW_HALF)); tth = th + s * ww * nt_ / max(0.03, prof(uu))
        endk = smooth(a / 0.07) * smooth((1 - a) / 0.16)  # tucked in at both ends
        rl = roll * math.sqrt(max(0.0, 1 - ((s - 0.82) / 0.18) ** 2)) if s > 0.64 else 0.0
        e = (lift * smooth((s + 1) / 0.7) + rl) * endk + 0.0011 * math.sin(a * 21 + s * 2) * endk + folds(uu, tth) * 0.85 + extra * endk
        x, y, z = surf(uu, tth, e); return T(x, y, z)
    bm = grid_mesh(n, nv, fn)
    bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=-thick)
    return obj(name, bm, material)

sw = mk_swaddle()
# the two flaps crossing over the chest (wraps end above the underside, |th| < 2.3: Mary's palms lie on the plain linen under him)
wA = flap('Cloth_WrapUnder', 0.04, 0.66, -1.35, 1.95, 0.046, 0.0045, 0.0035)
bA = flap('Cloth_WrapUnderBand', 0.04, 0.66, -1.35, 1.95, 0.046, 0.0045, 0.0035, s_lo=0.55, s_hi=1.0, extra=0.0008, material=M_BAND, nv=6, thick=0.0012)
wB = flap('Cloth_WrapOver', 0.05, 0.72, 1.40, -2.05, 0.050, 0.0095, 0.0048)
bB = flap('Cloth_WrapOverBand', 0.05, 0.72, 1.40, -2.05, 0.050, 0.0095, 0.0048, s_lo=0.55, s_hi=1.0, extra=0.0008, material=M_BAND, nv=6, thick=0.0012)
# the foot end: gathered linen, and the bottom corner folded up over the feet as a triangle (point toward the head), blue-edged
def foot():
    def fn(a, b):
        th = -PI + 2 * PI * b; u = 0.88 + 0.115 * a; r = prof(u) * (0.93 + (0.04 + 0.05 * a) * math.sin(th * 9 + a * 2)) + 0.0015 + body(u, th) * 0.8
        x, y, z = surf(u, th, r - prof(u)); return T(x, y, z)
    return obj('Foot', grid_mesh(18, 54, fn, closed_v=True), M_LIN)
ft = foot()
def foot_flap(name, s_lo, s_hi, material, extra=0.0, nv=8):
    def fn(a, b):
        s = s_lo + (s_hi - s_lo) * b; u = 0.985 - 0.23 * a; hw = (0.058 * (1 - a) ** 0.9 + 0.003)
        th = s * hw / max(0.03, prof(u)); rl = 0.0032 * math.sqrt(max(0.0, 1 - ((abs(s) - 0.85) / 0.15) ** 2)) if abs(s) > 0.7 else 0
        e = 0.0055 + rl + extra + folds(u, th) * 0.9 + 0.0012 * math.sin(a * 13 + s); x, y, z = surf(u, th, e); return T(x, y, z)
    bm = grid_mesh(30, nv, fn); bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=-0.0018); return obj(name, bm, material)
ff = foot_flap('Cloth_FootFlap', -1, 1, M_LINF)
fbL = foot_flap('Cloth_FootBandL', 0.7, 1.0, M_BAND, 0.0007, 4)
fbR = foot_flap('Cloth_FootBandR', -1.0, -0.7, M_BAND, 0.0007, 4)
for o in (sw, wA, bA, wB, bB, ft, ff, fbL, fbR):
    add_keys(o, [('ChestSwell', breath_d), ('Kick', kick_d)])

# ---------------------------------------------------------------- the hood round the face (static; baby frame)
ROLL0 = 1.0
A_ = Vector((0, math.cos(ROLL0), math.sin(ROLL0))); E1 = Vector((-1, 0, 0)); E2 = A_.cross(E1)
HOOD_R = 0.080
def cy(x): return 0.006 + 0.018 * smooth((x + 0.255) / 0.04)  # the hood's flattened underside (Manger61Baby HOOD.cy)
def alpha0(ps):
    return math.radians(64 + 30 * ((1 - math.cos(ps)) / 2) ** 1.5 - 9 * math.exp(-(ps / 0.42) ** 2) + 5 * math.exp(-((abs(ps) - PI / 2) / 0.5) ** 2))
def hdir(al, ps): return A_ * math.cos(al) + (E1 * math.cos(ps) + E2 * math.sin(ps)) * math.sin(al)
def hpt(d, r):
    p = HC + d * r; p.y = max(p.y, cy(p.x)); return p
def hood():
    def fn(a, b):
        ps = -PI + 2 * PI * a; al = alpha0(ps) + (PI - alpha0(ps)) * b ** 1.15
        r = HOOD_R * (1 + 0.03 * math.sin(5 * ps + 3 * b) * smooth(b / 0.3) + 0.012 * math.sin(11 * ps) * (1 - b)) + 0.004 * math.exp(-((b - 0.12) / 0.1) ** 2)
        return T(*hpt(hdir(al, ps), r))
    bm = grid_mesh(96, 30, fn); outward(bm, T(*HC)); bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=0.003)
    return obj('Hood_Shell', bm, M_LIN)
def hood_rim():
    def fn(a, b):
        ps = -PI + 2 * PI * a; ph = 2 * PI * b; al = alpha0(ps); rr = 0.0058 * (1 + 0.1 * math.sin(ps * 7))
        c = HC + hdir(al + 0.012, ps) * (HOOD_R + 0.0035)
        n = hdir(al + 0.012, ps); t = (hdir(al + 0.3, ps) - hdir(al - 0.3, ps)).normalized()  # outward and across the edge
        p = c + n * (rr * math.cos(ph)) + t * (rr * math.sin(ph)); p.y = max(p.y, cy(p.x)); return T(*p)
    return obj('Hood_Rim', grid_mesh(120, 12, fn, closed_v=True, uvs=lambda a, b: (a * 8, b)), M_BAND)
def hood_fold():  # the turned-back fold just outside the rim (the folded triangle edge round the face)
    def fn(a, b):
        ps = -PI + 2 * PI * a; al = alpha0(ps) + 0.03 + 0.30 * b * (1 + 0.25 * math.cos(ps))
        r = HOOD_R + 0.0045 * (1 - b) ** 0.7 + 0.0015 * math.sin(9 * ps + b * 3)
        return T(*hpt(hdir(al, ps), r))
    bm = grid_mesh(96, 8, fn); outward(bm, T(*HC)); bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=0.0015)
    return obj('Hood_Fold', bm, M_LINF)
hood(); hood_rim(); hood_fold()

# ---------------------------------------------------------------- the head (origin = neck pivot; face frame as Manger58Baby)
NECK = (-SW_HALF - 0.01, SW_R * 0.93 * 0.86, 0)
head = bpy.data.objects.new('Head', None); bpy.context.collection.objects.link(head); head.location = T(*NECK)
face = bpy.data.objects.new('Face', None); bpy.context.collection.objects.link(face); face.parent = head
Bm = Matrix(((0, -1, 0), (0, 0, 1), (-1, 0, 0)))
C = Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0)))
R = C @ Bm @ C.inverted()
face.matrix_parent_inverse = Matrix.Identity(4)
face.matrix_basis = Matrix.Translation(T(-0.065, 0, 0)) @ R.to_4x4()
def F(x, y, z): return T(x, y, z)
def nrm(v): v = Vector(v); return v.normalized()
CHEEKS = [nrm((s * 0.58, -0.34, 0.74)) for s in (1, -1)]
def headpt(d):
    d = nrm(d); p = Vector((d.x * HEAD_R * 1.0, d.y * HEAD_R * 0.97, d.z * HEAD_R * 1.02))
    bump = sum(0.0105 * math.exp(-(d - c).length_squared / 0.085) for c in CHEEKS)
    bump += 0.003 * math.exp(-(d - nrm((0, 0.55, 0.83))).length_squared / 0.15) + 0.0035 * math.exp(-(d - nrm((0, -0.62, 0.78))).length_squared / 0.10)
    bump += 0.0022 * math.exp(-(d - nrm((0, -0.80, 0.58))).length_squared / 0.025)
    return p + d * bump
def on_face(x, y, lift=0.0):
    d = nrm((x, y, math.sqrt(max(1e-6, HEAD_R ** 2 - x * x - y * y)))); p = headpt(d); return p + d * lift
def head_fn(a, b):
    lo = -PI + 2 * PI * a; la = -PI / 2 + PI * b
    return F(*headpt((math.cos(la) * math.sin(lo), math.sin(la), math.cos(la) * math.cos(lo))))
hb = grid_mesh(96, 64, head_fn); outward(hb, Vector((0, 0, 0)))
obj('HeadSkin', hb, M_SKIN, face)
# a tiny button nose
nd = nrm((0, -0.15, 0.99)); sphere('Nose', 0.0056, F(*(headpt(nd) - nd * 0.0016)), (1.35, 0.85, 0.6), M_NOSE, face, 16, 12)
# hair: a soft cap following the head over the crown (mostly under the hood) and a curl on the forehead
def cap_fn(a, b):
    lo = -PI + 2 * PI * a; la = 0.86 + (PI / 2 - 0.86) * b - 0.10 * max(0.0, math.cos(lo)) * (1 - b) + 0.04 * math.sin(lo * 9) * (1 - b)
    d = (math.cos(la) * math.sin(lo), math.sin(la), math.cos(la) * math.cos(lo)); return F(*(headpt(d) * 1.012))
cb = grid_mesh(64, 12, cap_fn); outward(cb, Vector((0, 0, 0))); obj('Hair', cb, M_HAIR, face)
def curl(x0, ang, k0=1.0, w=0.0022):
    pts = []
    for i in range(36):
        k = i / 35; a = ang + k * 2.2 * PI
        raw = Vector((x0 + 0.0055 * k * math.cos(a) * k0, 0.0 - 0.009 * k + 0.0045 * k * math.sin(a), 0.0)) + on_face(x0, 0.046)
        d = raw.normalized(); r = max(raw.length, headpt(d).length + 0.0024); pts.append(F(*(d * r)))
    return tube('HairWisp', pts, w, M_HAIR, face)
curl(0.002, 0.3); curl(-0.008, 2.6, 0.7, 0.0016)
# eyes: eyeball (white, iris, pupil, two glints) under a skin lid with a lash line and long curved lashes; EyelidL/R rotate to open
for s, nm in ((1, 'L'), (-1, 'R')):
    p = on_face(s * 0.0275, 0.004); n = p.normalized()
    ec = p - n * 0.0100
    rot = Vector((0, 0, 1)).rotation_difference(n)
    eye = bpy.data.objects.new('Eye' + nm, None); bpy.context.collection.objects.link(eye); eye.parent = face
    eye.matrix_basis = Matrix.Translation(F(*ec)) @ (C @ rot.to_matrix() @ C.inverted()).to_4x4()
    sphere('EyeWhite' + nm, 0.0136, F(0, 0, 0), (1, 1, 0.95), M_WHITE, eye, 24, 16)
    ball_ = bpy.data.objects.new('EyeBall' + nm, None); bpy.context.collection.objects.link(ball_); ball_.parent = eye   # gaze: rotate
    sphere('Iris' + nm, 0.0108, F(-s * 0.0006, -0.0006, 0.0090), (1, 1.04, 0.45), M_IRIS, ball_, 24, 16)
    sphere('Pupil' + nm, 0.0058, F(-s * 0.0006, -0.0006, 0.0134), (1, 1, 0.2), M_PUP, ball_, 16, 10)
    sphere('Glint' + nm, 0.0031, F(-s * 0.0042, 0.0038, 0.0142), (1, 1, 0.3), M_GLINT, ball_, 10, 8)
    sphere('Glint2' + nm, 0.0015, F(s * 0.0036, -0.0042, 0.0141), (1, 1, 0.3), M_GLINT, ball_, 8, 6)
    lid = bpy.data.objects.new('Eyelid' + nm, None); bpy.context.collection.objects.link(lid); lid.parent = eye
    rl = 0.0151
    def lidfn(a, b, rl=rl):
        ph = -PI * 0.62 + PI * 1.24 * a; el = PI * 0.5 - b * PI * 0.76
        return F(rl * math.sin(ph) * math.cos(el) * 1.02, rl * math.sin(el), rl * math.cos(ph) * math.cos(el) * 1.04)
    obj('EyelidSkin' + nm, outward(grid_mesh(18, 10, lidfn), Vector((0, 0, 0))), M_LID, lid)
    pts = [lidfn(i / 24, 1.0, rl + 0.0005) for i in range(2, 23)]
    tube('Lash' + nm, pts, 0.0014, M_DARK, lid)
    lid.rotation_euler = (-1.45, 0, 0)                      # AWAKE at rest; 0 = shut (same convention as Manger61Baby)
    low = bpy.data.objects.new('LowerLid' + nm, None); bpy.context.collection.objects.link(low); low.parent = eye
    def lowfn(a, b, rl=rl * 0.992):
        ph = -PI * 0.62 + PI * 1.24 * a; el = -PI * 0.5 + b * PI * 0.50
        return F(rl * math.sin(ph) * math.cos(el) * 1.02, rl * math.sin(el), rl * math.cos(ph) * math.cos(el) * 1.04)
    obj('LowerLidSkin' + nm, outward(grid_mesh(18, 8, lowfn), Vector((0, 0, 0))), M_LID, low)
    low.rotation_euler = (1.25, 0, 0)                       # hidden at rest; about 0.5 = happy eyes, 0 = lower half covered
    bp = [on_face(s * (0.0275 + 0.012 * (i / 10 - 0.5) * 2), 0.027 + 0.0035 * math.cos((i / 10 - 0.5) * PI), 0.0006) for i in range(11)]
    bc = F(*bp[5]); bro = bpy.data.objects.new('BrowPivot' + nm, None); bpy.context.collection.objects.link(bro); bro.parent = face; bro.location = bc
    tube('Brow' + nm, [F(*q) - bc for q in bp], 0.0008, M_BROW, bro)
# mouth: a soft small mouth; keys smile / open / yawn / coo / pout
mp = on_face(0, -0.0335); mn = mp.normalized(); mrot = Vector((0, 0, 1)).rotation_difference(mn)
mouth_e = bpy.data.objects.new('MouthPivot', None); bpy.context.collection.objects.link(mouth_e); mouth_e.parent = face
mouth_e.matrix_basis = Matrix.Translation(F(*(mp + mn * 0.0007))) @ (C @ mrot.to_matrix() @ C.inverted()).to_4x4()
MK = 1.25
def mouthfn(a, b):
    x = (a - 0.5) * 0.017 * MK; t = (b - 0.5) * 2; y = t * 0.0012 * (1 - (2 * a - 1) ** 2) - 0.0010 * (1 - (2 * a - 1) ** 2)
    return F(x, y, 0.0005 * (1 - (2 * a - 1) ** 2))
mo = obj('Mouth', grid_mesh(16, 4, mouthfn), M_LIP, mouth_e)
mo.shape_key_add(name='Basis', from_mix=False)
for name in ('smile', 'open', 'yawn', 'coo', 'pout', 'suck'):
    k = mo.shape_key_add(name=name, from_mix=False)
    for i in range(17):
        for j in range(5):
            a, b = i / 16, j / 4; x = (a - 0.5) * 2; t = (b - 0.5) * 2
            if name == 'smile': X, Y = x * 0.0102, 0.0034 * x * x - 0.0018 * (1 - x * x) + t * 0.0012 * (1 - x * x)
            elif name == 'open': ang = PI * x / 2; X, Y = 0.0055 * math.sin(ang), -0.001 + t * 0.006 * math.cos(ang)
            elif name == 'yawn': ang = PI * x / 2; X, Y = 0.0078 * math.sin(ang), -0.003 + t * 0.0098 * math.cos(ang)
            elif name == 'coo': ang = PI * x / 2; X, Y = 0.0036 * math.sin(ang), 0.0006 * x * x + t * 0.0036 * math.cos(ang)
            elif name == 'suck': ang = PI * x / 2; X, Y = 0.0030 * math.sin(ang), t * 0.0022 * math.cos(ang)
            else: X, Y = x * 0.0062, -0.0018 * x * x + t * 0.0015 * (1 - x * x)
            k.data[i * 5 + j].co = F(X * MK, Y * MK, 0.0006)
# ---------------------------------------------------------------- the tiny hand (as baby61b)
def empty(name, parent, loc):
    o = bpy.data.objects.new(name, None); bpy.context.collection.objects.link(o); o.parent = parent; o.location = loc; return o
WX = 0.018
def W(x, y, z): return T(x - WX, y, z)
def make_hand(sfx, m):
    """m = 1 the near hand (+z side), -1 the far hand (mirrored: thumb and place on the other side), for the two-handed wave"""
    hand = bpy.data.objects.new('HandPeek' + sfx, None); bpy.context.collection.objects.link(hand)
    wrist = empty('WristPivot' + sfx, hand, T(WX, 0, 0))                          # wave: rotate about y
    sphere('Palm' + sfx, 0.0155, W(0, 0, 0), (1.15, 0.62, 1.0), M_SKINP, wrist, 24, 16)
    obj('Cuff' + sfx, grid_mesh(24, 6, lambda a, b: T(0.022 + 0.04 * b, -0.002 + 0.0115 * math.cos(2 * PI * a) * 0.75, 0.0115 * math.sin(2 * PI * a))), M_LIN, hand)
    sphere('Wrist' + sfx, 0.0095, T(0.02, -0.002, 0), (1.6, 0.85, 1), M_SKINP, hand, 16, 12)
    for i in range(4):
        fg = empty('Finger%d%s' % (i, sfx), wrist, W(-0.0125, 0, m * (i - 1.5) * 0.0064))
        L = 0.0095 - abs(i - 1.2) * 0.0012
        sphere('Phal%d%s' % (i, sfx), 0.0033, T(-L / 2, 0, 0), (L / 0.0066 + 0.5, 1, 1), M_SKINP, fg, 12, 8)
        tip = empty('Tip%d%s' % (i, sfx), fg, T(-L, 0, 0))
        sphere('TipS%d%s' % (i, sfx), 0.003, T(-0.003, 0, 0), (1.5, 1, 1), M_SKINP, tip, 12, 8)
        sphere('Nail%d%s' % (i, sfx), 0.0016, T(-0.0040, 0.0019, 0), (1.2, 0.35, 1), M_SKINP, tip, 8, 6)
    th_ = empty('Thumb' + sfx, wrist, W(-0.004, 0, -m * 0.0145))
    sphere('ThumbS' + sfx, 0.0036, T(-0.005, 0, 0), (2.0, 1, 1), M_SKINP, th_, 12, 8)
    empty('GripStem' + sfx, wrist, W(-0.0140, -0.0068, 0.0))                      # a 4 mm stem held here runs along local z
    hand.location = T(*surf(0.36, m * 0.62, body(0.36, m * 0.62) + 0.022))        # resting on the chest
    hand.rotation_euler = (m * 0.62, 0.28, 0.0)                                   # palm down on the curve, the sleeve dips into the cloth
make_hand('', 1)
make_hand('_far', -1)

bpy.ops.object.select_all(action='DESELECT')
path = os.path.join(OUT, 'baby65.glb')
bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', export_morph=True, export_apply=False)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'baby65.blend'))
print('BUILT', path, os.path.getsize(path))
