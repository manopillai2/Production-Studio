# v2lib.py: helpers for the ep 52 v2 cast (exec'd by build_cartoon.py, shares its globals).
# Real geometry (lathes, tubes, projected appliques), generated stitch textures with normal maps, vertex-colour skin.
import numpy as np, tempfile
from mathutils.bvhtree import BVHTree

V2 = bool(SPEC.get('v2'))
RNG = np.random.default_rng(int(SPEC.get('seed', 11)))
TEXDIR = os.path.join(tempfile.gettempdir(), 'bm_tex_' + SPEC['name']); os.makedirs(TEXDIR, exist_ok=True)
ANGD = 38.0

def C(v): return (v.x, v.z, -v.y)                       # Blender -> character frame
def hex3(h): return np.array(srgb(h)[:3])               # linear rgb (vertex colours, material colours)
def hexs(h):
    h = h.lstrip('#'); return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])   # sRGB 0..1 (image pixels)
def mixc(a, b, t): return np.array(a) * (1 - t) + np.array(b) * t
def lighten(c, t): return mixc(c, np.ones(3), t)
def sm01(x): x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)

# ---------------------------------------------------------------- ep 57 v2: every person has their own head shape
HEAD = SPEC.get('head') or {}
_HW, _HD = HEAD.get('W', [1.0] * 5), HEAD.get('D', [1.0] * 5)
_ht, _hb = HEAD.get('top', 1.0), HEAD.get('bot', 1.0)
HTOP, HBOT = 2 * _ht / (_ht + _hb), 2 * _hb / (_ht + _hb)       # chin-to-crown height stays exactly headRatio * H

def _catmull(v, u):
    """width / depth multiplier at unit head height u, knots at -0.8, -0.4, 0, 0.4, 0.8 (flat beyond the ends)"""
    x = (max(-0.8, min(0.8, u)) + 0.8) / 0.4
    i = min(3, int(x)); t = x - i
    p0, p1, p2, p3 = v[max(0, i - 1)], v[i], v[i + 1], v[min(4, i + 2)]
    return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3)

head_c = (head_c[0], H - hy * HTOP, head_c[2])       # crown stays at H and chin where it was (chin-to-crown = headRatio * H)

def HW(u): return _catmull(_HW, u)
def HD(u): return _catmull(_HD, u)
def _vk(u): return HBOT + (HTOP - HBOT) * sm01((u + 0.35) / 0.7)
def fy(u): return head_c[1] + u * hy * _vk(u)                 # height of unit head height u
def uy_of(y):
    d = (y - head_c[1]) / hy; u = d
    for _ in range(6): u = d / _vk(u)
    return u
def hxw(y): return hx * HW(uy_of(y))                          # half width of the head at height y

# ---------------------------------------------------------------- materials
def vc_mat(name, rough=0.62):
    """Material whose base colour is the vertex colour layer 'Col' (skin, soft tints, matte)."""
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    vcn = nt.nodes.new('ShaderNodeVertexColor'); vcn.layer_name = 'Col'
    nt.links.new(vcn.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = 0.0
    MATS[name] = m; return m

def save_img(name, rgb, nonc=False):
    h, w = rgb.shape[:2]
    img = bpy.data.images.new(name, w, h, alpha=False)
    img.colorspace_settings.name = 'Non-Color' if nonc else 'sRGB'     # BEFORE the pixels: changing it reloads the buffer
    buf = np.ones((h, w, 4), np.float32); buf[..., :3] = np.clip(rgb[..., :3], 0, 1)
    img.pixels.foreach_set(buf.ravel())
    img.filepath_raw = os.path.join(TEXDIR, name + '.png'); img.file_format = 'PNG'; img.save()
    return img

def tex_mat(name, img, rough=0.9, nimg=None, nstr=1.0):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = img; t.extension = 'REPEAT'; t.interpolation = 'Linear'
    nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = 0.0
    if nimg is not None:
        n = nt.nodes.new('ShaderNodeTexImage'); n.image = nimg; n.extension = 'REPEAT'; n.interpolation = 'Linear'
        nm = nt.nodes.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = nstr
        nt.links.new(n.outputs['Color'], nm.inputs['Color']); nt.links.new(nm.outputs['Normal'], b.inputs['Normal'])
    MATS[name] = m; return m

def normal_from_height(h, k):
    gy, gx = np.gradient(h)
    nx, ny, nz = -gx * k, -gy * k, np.ones_like(h)
    L = np.sqrt(nx * nx + ny * ny + nz * nz)
    return np.stack([nx / L * 0.5 + 0.5, ny / L * 0.5 + 0.5, nz / L * 0.5 + 0.5], -1)

def cell_fabric(name, cols, rows, painter, px=8, rough=0.95, relief=1.0, stitch=0.30, kind='stitch'):
    """Knit: one coloured V-stitch per cell. painter(c, r) -> '#rrggbb' (r = 0 at the bottom). Returns a material."""
    Hh, Ww = rows * px, cols * px
    ys, xs = np.mgrid[0:Hh, 0:Ww]
    ci, ri = xs // px, ys // px
    lx, ly = ((xs % px) + 0.5) / px * 2 - 1, ((ys % px) + 0.5) / px * 2 - 1
    pal = np.array([[hexs(painter(c, r)) for c in range(cols)] for r in range(rows)])
    col = pal[ri, ci]
    d = np.abs(ly - (1.15 * np.abs(lx) - 0.65)); hgt = np.exp(-(d / 0.5) ** 2)
    if kind == 'rib': hgt = 0.5 + 0.5 * np.cos(math.pi * lx); stitch = 0.55
    col = col * (1.0 - stitch * 0.5 + stitch * hgt)[..., None]
    col = col * (1 + RNG.normal(0, 0.012, (Hh, Ww, 1)))
    img = save_img(name + '_c', col)
    nimg = save_img(name + '_n', normal_from_height(hgt * relief * 3.0, 1.0), nonc=True)
    return tex_mat(name, img, rough, nimg, 1.0)

def smooth_fabric(name, fn, res=256, sup=2, rough=0.85, nap=0.025, nrm=None):
    """fn(U, V) -> rgb array (n, n, 3) in sRGB for coordinates in [0,1) (tileable). Soft supersampled edges + fine nap noise."""
    n = res * sup
    V_, U_ = (np.mgrid[0:n, 0:n] + 0.5) / n
    col = fn(U_, V_)
    col = col.reshape(res, sup, res, sup, 3).mean((1, 3))
    col = col * (1 + RNG.normal(0, nap, (res, res, 1)))
    img = save_img(name + '_c', col)
    nimg = None
    if nrm is not None:
        hh = nrm(U_, V_).reshape(res, sup, res, sup).mean((1, 3))
        nimg = save_img(name + '_n', normal_from_height(hh, 6.0), nonc=True)
    return tex_mat(name, img, rough, nimg, 0.7)

def cover(d, edge):   # soft coverage from a signed distance (negative inside)
    return np.clip(0.5 - d / edge, 0, 1)

def lattice_dots(U, V, nx, ny, r, edge=0.012):
    """two interleaved lattices of dots; returns coverage"""
    out = np.zeros_like(U)
    for ox, oy in ((0.0, 0.0), (0.5, 0.5)):
        fx = (U * nx + ox) % 1.0 - 0.5; fy = (V * ny + oy) % 1.0 - 0.5
        d = np.sqrt(fx ** 2 * nx * nx + fy ** 2 * ny * ny)
        out = np.maximum(out, cover(d - r, edge))
    return out

def lattice_glyph(U, V, nx, ny, glyph, size, edge=0.01):
    """two interleaved lattices; glyph(lx, ly) -> signed distance (<0 inside), lx/ly in units where size=1 spans the glyph"""
    out = np.zeros_like(U)
    for ox, oy in ((0.0, 0.0), (0.5, 0.5)):
        fx = ((U * nx + ox) % 1.0 - 0.5) / nx; fy = ((V * ny + oy) % 1.0 - 0.5) / ny
        out = np.maximum(out, cover(glyph(fx / size, fy / size) * size, edge))
    return out

def g_snow(x, y):
    """snowflake signed distance (about): six arms with two branch pairs"""
    r = np.sqrt(x * x + y * y) + 1e-9; th = np.arctan2(y, x) % (math.pi / 3); th = np.abs(th - math.pi / 6)
    xs, ys = r * np.cos(math.pi / 6 - th), r * np.sin(math.pi / 6 - th)       # folded sector, arm along +x
    arm = np.maximum(np.abs(ys) - 0.07, np.abs(xs - 0.5) - 0.5)
    arm = np.where(xs < -0.0, 9, arm)
    bx, by = xs - 0.62, ys
    br = np.maximum(np.abs(np.cos(math.pi / 3) * by - np.sin(math.pi / 3) * bx) - 0.06, np.abs(np.sin(math.pi / 3) * by + np.cos(math.pi / 3) * bx - 0.18) - 0.18)
    br2 = np.maximum(np.abs(np.cos(math.pi / 3) * by - np.sin(math.pi / 3) * (xs - 0.35)) - 0.06, np.abs(np.sin(math.pi / 3) * by + np.cos(math.pi / 3) * (xs - 0.35) - 0.12) - 0.12)
    return np.minimum(np.minimum(arm, br), np.minimum(br2, r - 0.12))

def g_heart(x, y):
    x = x * 1.45; y = (y * 1.45) + 0.1
    f = (x * x + y * y - 1) ** 3 - x * x * y ** 3
    return np.clip(f, -1, 1) * 0.5

def g_star(x, y):
    r = np.sqrt(x * x + y * y) + 1e-9; th = np.arctan2(y, x)
    k = np.abs(((th + math.pi / 2) % (2 * math.pi / 5)) - math.pi / 5)
    rr = 0.5 * (0.45 + 0.55 * (k / (math.pi / 5)) ** 1.0)
    return r - rr * 1.0

# ---------------------------------------------------------------- geometry builders
def mesh_obj(name, verts, faces, material, uvs=None, colors=None, smooth=True):
    me = bpy.data.meshes.new('m_' + name)
    me.from_pydata([tuple(B(v)) for v in verts], [], faces); me.update()
    if uvs is not None:
        lay = me.uv_layers.new(name='UVMap'); k = 0
        for fu in uvs:
            for uv in fu: lay.data[k].uv = uv; k += 1
    if colors is not None:
        ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
        for i, c in enumerate(colors): ca.data[i].color = (float(c[0]), float(c[1]), float(c[2]), 1.0)
    for p in me.polygons: p.use_smooth = smooth
    me.materials.append(material)
    o = bpy.data.objects.new('m_' + name, me); bpy.context.collection.objects.link(o); return o

def axis_frame(axis):
    a = Vector(axis).normalized(); e1 = a.cross(Vector((0, 0, 1)))
    if e1.length < 1e-3: e1 = Vector((1, 0, 0))
    e1.normalize(); e2 = e1.cross(a).normalized(); return a, e1, e2

def lathe(name, material, p0, p1, rad, n_u=36, n_v=5, tile=(1, 1), bones=None, power=4, cap=True, off=None, fixed=None):
    """Sweep an elliptical ring from p0 to p1. rad(t, ang) -> (rx, rz) along e1/e2 (ang 0 = +e2, front for a vertical axis).
    UV: u = turns * tile[0], v = t * tile[1]. Skinned to `bones` (nearest, power) or rigid to `fixed`."""
    P0, P1 = Vector(p0), Vector(p1); a, e1, e2 = axis_frame(P1 - P0)
    verts = []
    for j in range(n_v + 1):
        t = j / n_v; c = P0.lerp(P1, t)
        if off: ox, oz = off(t); c = c + e1 * ox + e2 * oz
        for i in range(n_u):
            ang = math.tau * i / n_u; rx, rz = rad(t, ang)
            verts.append(c + e1 * (rx * math.sin(ang)) + e2 * (rz * math.cos(ang)))
    faces, uvs = [], []
    for j in range(n_v):
        for i in range(n_u):
            i2 = (i + 1) % n_u
            faces.append([j * n_u + i, j * n_u + i2, (j + 1) * n_u + i2, (j + 1) * n_u + i])
            u0, u1, v0, v1 = i / n_u * tile[0], (i + 1) / n_u * tile[0], j / n_v * tile[1], (j + 1) / n_v * tile[1]
            uvs.append([(u0, v0), (u1, v0), (u1, v1), (u0, v1)])
    if cap:
        for end, row in ((0, 0), (1, n_v)):
            ci = len(verts); verts.append(P0.lerp(P1, end) + (e1 * off(end)[0] + e2 * off(end)[1] if off else Vector()))
            for i in range(n_u):
                i2 = (i + 1) % n_u; fa = [ci, row * n_u + i2, row * n_u + i] if end == 0 else [ci, row * n_u + i, row * n_u + i2]
                faces.append(fa); uvs.append([(0.5, end), (0.5, end), (0.5, end)])
    o = mesh_obj(name, verts, faces, material, uvs)
    if fixed: rigid(o, fixed)
    elif bones: skin(o, list(bones), power=power)
    return o

def tube(name, material, pts, rw, rt=None, seg=8, bones=('Head',), normals=None, power=6, cap=True):
    """A tube along a polyline (char frame). rw/rt: half sizes (list per point, callable(t) or number); rt defaults to rw.
    `normals` (optional per point) sets the flat side of an oval section."""
    pts = [Vector(p) for p in pts]; n = len(pts)
    def val(r, i):
        if isinstance(r, (list, tuple)): return r[i]
        return r(i / (n - 1)) if callable(r) else r
    rt = rw if rt is None else rt
    verts = []; prevN = Vector((0, 0, 1)) if abs((pts[-1] - pts[0]).normalized().z) < 0.9 else Vector((1, 0, 0))
    for i in range(n):
        T = (pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]).normalized()
        N = Vector(normals[i]) if normals is not None else prevN
        N = N - T * N.dot(T)
        if N.length < 1e-6: N = Vector((0, 1, 0)) - T * T.y
        N.normalize(); prevN = N; Bn = T.cross(N)
        w, t = val(rw, i), val(rt, i)
        for s in range(seg):
            a = math.tau * s / seg
            verts.append(pts[i] + Bn * (w * math.cos(a)) + N * (t * math.sin(a)))
    faces = []
    for i in range(n - 1):
        for s in range(seg):
            s2 = (s + 1) % seg
            faces.append([i * seg + s, i * seg + s2, (i + 1) * seg + s2, (i + 1) * seg + s])
    if cap:
        for end, row in ((0, 0), (1, n - 1)):
            ci = len(verts); verts.append(pts[row])
            for s in range(seg):
                s2 = (s + 1) % seg; faces.append([ci, row * seg + s2, row * seg + s] if end == 0 else [ci, row * seg + s, row * seg + s2])
    o = mesh_obj(name, verts, faces, material)
    if bones is not None:
        if len(bones) == 1: rigid(o, bones[0])
        else: skin(o, list(bones), power=power)
    return o

def torus(name, material, c, R, r, normal, n=14, m=6, bones=('Head',)):
    c = Vector(c); a, e1, e2 = axis_frame(normal)
    verts = []
    for i in range(n):
        A = math.tau * i / n
        ctr = c + (e1 * math.cos(A) + e2 * math.sin(A)) * R; rad = (e1 * math.cos(A) + e2 * math.sin(A))
        for k in range(m):
            B_ = math.tau * k / m
            verts.append(ctr + rad * (r * math.cos(B_)) + a * (r * math.sin(B_)))
    faces = [[i * m + k, ((i + 1) % n) * m + k, ((i + 1) % n) * m + (k + 1) % m, i * m + (k + 1) % m] for i in range(n) for k in range(m)]
    o = mesh_obj(name, verts, faces, material); rigid(o, bones[0]); return o

def bvh_of(*objs):
    verts, polys = [], []
    for o in objs:
        base = len(verts); verts += [v.co.copy() for v in o.data.vertices]
        polys += [tuple(base + i for i in p.vertices) for p in o.data.polygons]
    return BVHTree.FromPolygons(verts, polys)

def hit(bvh, o, d, far=12.0):
    """ray in character frame -> (point, normal) in character frame, or None"""
    loc, nor, _, _ = bvh.ray_cast(B(o), B(d), far)
    if loc is None: return None
    return Vector(C(loc)), Vector(C(nor))

def front_ray(x, y):
    return Vector((x, y, H * 2.5)), Vector((0, 0, -1))

def disc_faces(rings, seg):
    faces = [(0, 1 + i, 1 + (i + 1) % seg) for i in range(seg)]
    for k in range(1, rings):
        a, b = 1 + (k - 1) * seg, 1 + k * seg
        faces += [(a + i, b + i, b + (i + 1) % seg, a + (i + 1) % seg) for i in range(seg)]
    return [list(f) for f in faces]

def proj_decal(name, material, bvh, shape, lift, rings=4, seg=28, dome=0.0, edge=0.0, ray=front_ray, bones=None, power=4, fixed=None):
    """A disc-topology patch whose points are ray-cast onto a surface and lifted along the normal.
    shape(u, v) -> (x, y) 2D for unit-disc coords; ray(x, y) -> (origin, dir)."""
    pts = [(0.0, 0.0)] + [(k / rings * math.cos(math.tau * i / seg), k / rings * math.sin(math.tau * i / seg)) for k in range(1, rings + 1) for i in range(seg)]
    verts = []; last = None
    for u, v in pts:
        x, y = shape(u, v); o, d = ray(x, y); h = hit(bvh, o, d)
        r2 = min(1.0, u * u + v * v)
        L = lift + dome * (1 - r2) - edge * (r2 ** 3)
        if h is None: verts.append(last if last is not None else Vector((x, y, 0))); continue
        last = h[0] + h[1] * L; verts.append(last)
    ob = mesh_obj(name, verts, disc_faces(rings, seg), material)
    if fixed: rigid(ob, fixed)
    elif bones: skin(ob, list(bones), power=power)
    return ob

def rrect(cx, cy, w, h, n=4.0):
    def f(u, v):
        r = math.hypot(u, v)
        if r < 1e-9: return (cx, cy)
        c, s = u / r, v / r
        k = (abs(c) ** n + abs(s) ** n) ** (-1.0 / n)
        return (cx + u * k * w / 2, cy + v * k * h / 2)
    return f

def ell(cx, cy, rx, ry): return lambda u, v: (cx + u * rx, cy + v * ry)

def star_shape(cx, cy, R, pts=5, inner=0.45):
    def f(u, v):
        r = math.hypot(u, v)
        if r < 1e-9: return (cx, cy)
        th = math.atan2(v, u); k = abs(((th + math.pi / 2) % (math.tau / pts)) - math.pi / pts) / (math.pi / pts)
        rr = inner + (1 - inner) * (1 - k) ** 1.2
        return (cx + u * R * rr * 1.0, cy + v * R * rr * 1.0)
    return f

def heart_shape(cx, cy, R):
    def f(u, v):
        r = math.hypot(u, v)
        if r < 1e-9: return (cx, cy + R * 0.1)
        th = math.atan2(v, u)
        x = 16 * math.sin(th) ** 3; y = 13 * math.cos(th) - 5 * math.cos(2 * th) - 2 * math.cos(3 * th) - math.cos(4 * th)
        return (cx + r * x / 17 * R, cy + R * 0.05 + r * y / 17 * R)
    return f

def stitch_dashes(name, material, bvh, poly, lift, dash, gap, width, ray=front_ray, bones=None, closed=True, fixed=None):
    """dashed thread along a 2D polyline, projected onto the surface (thin quads)"""
    pl = list(poly) + ([poly[0]] if closed else [])
    seglens = [math.hypot(pl[i + 1][0] - pl[i][0], pl[i + 1][1] - pl[i][1]) for i in range(len(pl) - 1)]
    total = sum(seglens); pos = 0.0; verts = []; faces = []
    def at(s):
        for i, L in enumerate(seglens):
            if s <= L or i == len(seglens) - 1:
                k = min(1.0, s / L) if L > 0 else 0
                return ((pl[i][0] + (pl[i + 1][0] - pl[i][0]) * k, pl[i][1] + (pl[i + 1][1] - pl[i][1]) * k), ((pl[i + 1][0] - pl[i][0]) / (L or 1), (pl[i + 1][1] - pl[i][1]) / (L or 1)))
            s -= L
    while pos + dash <= total:
        (xa, ya), (tx, ty) = at(pos); (xb, yb), _ = at(pos + dash)
        nx, ny = -ty * width / 2, tx * width / 2
        quad = []
        for (px, py) in ((xa + nx, ya + ny), (xb + nx, yb + ny), (xb - nx, yb - ny), (xa - nx, ya - ny)):
            o, d = ray(px, py); h = hit(bvh, o, d)
            quad.append(h[0] + h[1] * lift if h else Vector((px, py, 0)))
        base = len(verts); verts += quad; faces.append([base, base + 1, base + 2, base + 3]); pos += dash + gap
    ob = mesh_obj(name, verts, faces, material, smooth=False)
    if fixed: rigid(ob, fixed)
    elif bones: skin(ob, list(bones), power=4)
    return ob

def button(name, material, hole_material, bvh, x, y, r, lift, bones, ray=front_ray, holes=2):
    proj_decal(name, material, bvh, ell(x, y, r, r), lift, rings=3, seg=16, dome=r * 0.30, bones=bones, ray=ray)
    offs = [(-0.32, 0), (0.32, 0)] if holes == 2 else [(-0.3, -0.3), (0.3, -0.3), (-0.3, 0.3), (0.3, 0.3)]
    for k, (ox, oy) in enumerate(offs):
        proj_decal(name + 'h%d' % k, hole_material, bvh, ell(x + r * ox, y + r * oy, r * 0.13, r * 0.13), lift + r * 0.26, rings=1, seg=8, bones=bones, ray=ray)

def uv_cyl(obj, origin, axis, s0, s1, turns=1.0, vrep=1.0):
    """cylindrical UV around an axis: u = turns of angle, v = (distance along axis - s0) / (s1 - s0)"""
    a, e1, e2 = axis_frame(axis); O = Vector(origin); me = obj.data
    lay = me.uv_layers.get('UVMap') or me.uv_layers.new(name='UVMap')
    pos = [Vector(C(v.co)) - O for v in me.vertices]
    for poly in me.polygons:
        us = []
        for li in poly.loop_indices:
            p = pos[me.loops[li].vertex_index]
            us.append([math.atan2(p.dot(e1), p.dot(e2)) / math.tau, (p.dot(a) - s0) / (s1 - s0) * vrep])
        ref = us[0][0]
        for q in us:
            while q[0] - ref > 0.5: q[0] -= 1
            while q[0] - ref < -0.5: q[0] += 1
        for li, q in zip(poly.loop_indices, us): lay.data[li].uv = (q[0] * turns, q[1])

def set_vcol(obj, fn):
    """vertex colours from fn(p_char_frame) -> linear rgb"""
    me = obj.data
    ca = me.color_attributes.get('Col') or me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    for i, v in enumerate(me.vertices):
        c = fn(Vector(C(v.co))); ca.data[i].color = (float(c[0]), float(c[1]), float(c[2]), 1.0)

def set_weights(obj, fn):
    """fn(p) -> {bone: weight}; replaces any previous vertex groups"""
    obj.vertex_groups.clear()
    groups = {}
    for v in obj.data.vertices:
        ws = fn(Vector(C(v.co))); tot = sum(ws.values()) or 1.0
        for b_, w in ws.items():
            if w / tot > 0.01:
                if b_ not in groups: groups[b_] = obj.vertex_groups.new(name=b_)
                groups[b_].add([v.index], w / tot, 'REPLACE')
    if not any(m.type == 'ARMATURE' for m in obj.modifiers):
        obj.parent = rig; md = obj.modifiers.new('rig', 'ARMATURE'); md.object = rig

# ---------------------------------------------------------------- skin
SKIN = hex3(COL['skin']); CHEEK = hex3(COL.get('cheek', '#ff9d9d')); LIPS = hex3(COL.get('lips', '#b4534f')); NOSE = hex3(COL.get('noseSkin', COL['skin']))
V2 = bool(SPEC.get('v2'))
P2 = SPEC.get('v2') if isinstance(SPEC.get('v2'), dict) else {}
SKINDEEP = float(sum(SKIN)) < 0.55          # deep skin tone: palms/nails/lips are lighter than the back of the hand

def head_tint(p):
    ny = uy_of(p.y); nx, nz = p.x / (hx * HW(ny)), (p.z - head_c[2]) / (hz * HD(ny))
    c = SKIN.copy()
    front = sm01((nz - 0.05) / 0.4)
    c = mixc(c, lighten(SKIN, 0.10 if not SKINDEEP else 0.07), 0.5 * sm01((ny + 0.1) / 0.8) * front)       # forehead / cheekbone light
    for m in (-1, 1):
        w = math.exp(-(((nx - m * SPEC.get('cheekX', 0.60)) / (0.26 * SPEC.get('cheekK', 1.0))) ** 2 + ((ny - SPEC.get('cheekY', -0.38) + 0.02 * 0) / (0.17 * SPEC.get('cheekK', 1.0))) ** 2)) * front
        c = mixc(c, CHEEK, min(1.0, w * (0.50 if not SKINDEEP else 0.42) * SPEC.get('blush', 1.0)))                                  # blush halo round the cheek decal
        w = math.exp(-(((nx - m * SPEC.get('eyeGap', 0.36)) / 0.20) ** 2 + ((ny + SPEC.get('eyeLow', 0.04)) / 0.10) ** 2)) * front
        c = mixc(c, mixc(SKIN, CHEEK, 0.3), w * 0.22)     # warm round the eyes (v3: no darkening, it showed as a shadow round smiling and closed eyes)
        if abs(nx) > 0.80: c = mixc(c, mixc(SKIN, CHEEK, 0.6), 0.28 * sm01((abs(nx) - 0.8) / 0.15))      # ear side
    w = math.exp(-((nx / 0.14) ** 2 + ((ny - SPEC.get('noseY', -0.30)) / 0.13) ** 2)) * front
    c = mixc(c, NOSE, w * 0.55)                                                                             # nose tip
    w = math.exp(-((nx / 0.30) ** 2 + ((ny - SPEC.get('mouthY', -0.53) + 0.07) / 0.18) ** 2)) * front
    c = mixc(c, LIPS, w * 0.10)                                                                             # a little warmth round the mouth
    if P2.get('cheekbone'):
        for m in (-1, 1):
            w = math.exp(-(((nx - m * 0.55) / 0.16) ** 2 + ((ny + 0.25) / 0.07) ** 2)) * front
            c = mixc(c, lighten(c, 0.16), min(1.0, w))
    c = c * (1 - 0.10 * sm01((-ny - 0.55) / 0.45))                                                          # under the chin goes a touch darker
    for fx, fy, fr in P2.get('freckles', []):                                                               # freckles (list of x, y, radius)
        w = math.exp(-(((nx - fx) ** 2 + (ny - fy) ** 2) / (fr * fr))) * front
        c = mixc(c, SKIN * np.array([0.78, 0.62, 0.50]) if not SKINDEEP else SKIN * 0.8, min(1.0, w * P2.get('freckleK', 0.55)))
    return c

def hand_tint(p, ctx):
    """ctx: dict with wr, d, n, Lh, kn (knuckle points), tips"""
    rel = p - ctx['wr']; s = rel.dot(ctx['d']) / ctx['Lh']; pn = rel.dot(ctx['n'])
    c = SKIN.copy()
    palm = sm01((pn - ctx['palm0']) / (ctx['thick'] * 0.5))
    palm_c = lighten(mixc(SKIN, CHEEK, 0.12), 0.20 if SKINDEEP else 0.05)
    c = mixc(c, palm_c, palm * 0.8)
    c = mixc(c, mixc(SKIN, CHEEK, 0.9), 0.30 * sm01((s - 0.85) / 0.15))                                      # rosy fingertips
    for kp in ctx['kn']:                                                                                    # knuckle dimples on the back of the hand
        dd = (p - kp).length / ctx['rf']
        if pn < ctx['palm0'] * 0.2: c = mixc(c, SKIN * 0.84, math.exp(-dd * dd * 1.6) * 0.55)
    c = c * (1 - 0.06 * sm01((0.12 - s) / 0.3))
    return c

def small_ball(name, material, c, r, bone_name='Head', tilt=0.0, seg=10, rings=6):
    bm = bmesh.new(); add_ellipsoid(bm, c, r, seg=seg, rings=rings, tilt=tilt)
    o = new_object(name, bm, material); rigid(o, bone_name); return o

# ---------------------------------------------------------------- hands
def v2_hand(side, m, glove=None):
    wr, tip, d = Vector(J[side + 'Hand']), Vector(J[side + 'Tip']), Vector(J[side + 'Dir'])
    Lh = (tip - wr).length; a = math.radians(ANGD)
    n = Vector((-m * math.cos(a), -math.sin(a), 0)); zv = Vector((0, 0, 1))
    chubby = P2.get('handChub', 1.0)
    rf = limb * 0.215 * chubby; pitch = 1.95 * rf; rp_w = pitch * 1.5 + rf; thick = limb * 0.58
    pk = wr + d * Lh * 0.50
    shapes = [('e', tuple(wr + d * Lh * 0.27), (thick, Lh * 0.30, rp_w), 24, 14, m * ANGD),
              ('c', tuple(wr - d * Lh * 0.18), tuple(wr + d * Lh * 0.10), limb * 0.62, thick * 1.02, 16)]
    kn, tips = [], []
    lens = (0.66, 0.72, 0.68, 0.56)
    for i in range(4):
        zi = (1.5 - i) * pitch; base = pk + zv * zi * 1.0
        Lf = Lh * 0.50 * lens[i]
        p1 = base + d * Lf * 0.55 + n * Lf * 0.05 + zv * zi * 0.06
        p2 = p1 + (d * 0.82 + n * 0.30).normalized() * Lf * 0.52 + zv * zi * 0.05
        shapes += [('c', tuple(base - d * rf * 0.4), tuple(p1), rf, rf * 0.97, 12), ('c', tuple(p1), tuple(p2), rf * 0.97, rf * 0.86, 12)]
        kn.append(base - n * thick * 0.55); tips.append((p2, i))
    tb, ta, tc = wr + d * Lh * 0.12 + zv * rp_w * 0.55 + n * thick * 0.25, Vector(J[side + 'ThumbA']), Vector(J[side + 'ThumbB'])
    td = (tc - ta).normalized(); te = tc + td * Lh * 0.18 + n * Lh * 0.06
    shapes += [('c', tuple(tb), tuple(ta), limb * 0.36 * chubby, limb * 0.33 * chubby, 12), ('c', tuple(ta), tuple(tc), limb * 0.33 * chubby, limb * 0.29 * chubby, 12), ('c', tuple(tc), tuple(te), limb * 0.29 * chubby, limb * 0.25 * chubby, 12)]
    material = glove or mat('skin', COL['skin'], 0.62)
    h = blob(side + 'hand', material, shapes, rf * 0.28, keep=0.21, smooth_it=2)
    ctx = dict(wr=wr, d=d, n=n, Lh=Lh, kn=kn, rf=rf, thick=thick, palm0=-thick * 0.1)
    pass  # v6: no knuckle tint
    # weights: wrist blends forearm -> hand, the fingers blend hand -> index bone, the thumb follows its bone
    def wts(p):
        rel = p - wr; s = rel.dot(d) / Lh; w = {}
        f_ = sm01((s + 0.10) / 0.28)
        fing = sm01((s - 0.40) / 0.22)
        dthumb = (p - Vector(J[side + 'ThumbA'])).length
        thumbw = sm01(1 - dthumb / (limb * 1.0)) * (1 - fing * 0.3) if rel.dot(zv) > rp_w * 0.35 else 0.0
        w[side + 'ForeArm'] = 1 - f_
        w[side + 'Hand'] = f_ * (1 - fing) * (1 - thumbw)
        w[side + 'HandIndex1'] = f_ * fing * (1 - thumbw)
        w[side + 'HandThumb1'] = f_ * thumbw
        return w
    set_weights(h, wts)
    # nails on the back of each fingertip and the thumb
    nail_m = mat('nail', '#f6dcd2' if not SKINDEEP else '#e3b49e', 0.35)
    for (p2, i) in []:  # v6: no nails
        small_ball(side + 'nail%d' % i, nail_m, tuple(p2 - n * rf * 0.80 + d * rf * 0.15), (rf * 0.20, rf * 0.60, rf * 0.50), side + 'HandIndex1', tilt=m * ANGD)
    if 0: small_ball(side + 'nailT', nail_m, tuple(te - n * limb * 0.17 + td * limb * 0.02), (limb * 0.10, limb * 0.17, limb * 0.17), side + 'HandThumb1', tilt=m * ANGD)
    return h

# ---------------------------------------------------------------- ears and head
def v2_ears():
    if ANIMAL: return
    for side, m in SIDES.items():
        ek, el, eo = SPEC.get('earK', 1.0), SPEC.get('earLong', 1.0), SPEC.get('earOut', 0.0)
        rx, ry, rz = hy * 0.055 * ek, hy * 0.20 * ek * el, hz * 0.115 * ek
        c = (m * (hx * HW(-0.08) * 0.985 + hy * 0.0016 * eo), fy(-0.08 - 0.05 * (el - 1) * 4), head_c[2] - hz * 0.03)
        bm = bmesh.new(); add_ellipsoid(bm, c, (rx, ry, rz), seg=18, rings=12, tilt=-m * (8 + eo * 0.3))
        o = new_object(side + 'ear', bm, vc_mat('skinV'))
        set_vcol(o, lambda p, c=c, m=m: mixc(SKIN, mixc(SKIN, CHEEK, 0.7) * 0.95, 0.55 * sm01(1 - abs(p.y - c[1]) / (ry * 1.1)) * sm01(((p.x - c[0]) * m) / (rx * 0.8) + 0.4)))
        rigid(o, 'Head')
        ci = (c[0] + m * rx * 0.62, c[1] - ry * 0.02, c[2] + rz * 0.12)
        ball(side + 'earin', mat('earIn', '#%02x%02x%02x' % tuple(int(255 * x) for x in (mixc(hexs(COL['skin']), hexs(COL.get('cheek', '#ff9d9d')), 0.55) * 0.93))), ci, (rx * 0.45, ry * 0.60, rz * 0.58), 'Head', tilt=-m * (8 + eo * 0.3))

def v2_head_skin():
    head.data.materials[0] = vc_mat('skinV')
    set_vcol(head, head_tint)
    n_obj.data.materials[0] = vc_mat('skinV')
    set_vcol(n_obj, lambda p: mixc(SKIN, SKIN * 0.88, 1 - sm01((p.y - (chin_y - 0.01 * H)) / (0.07 * H))))

# ---------------------------------------------------------------- hair
def hair_point(a, q, P):
    r = math.sqrt(max(0.0, 1 - q * q))
    return Vector((hx * P * HW(q) * r * math.sin(a), head_c[1] + hy * P * q * _vk(q), head_c[2] + hz * P * HD(q) * r * math.cos(a)))

def hair_normal(a, q):
    r = math.sqrt(max(0.0, 1 - q * q))
    return Vector((r * math.sin(a) / (hx * HW(q)), q / (hy * _vk(q)), r * math.cos(a) / (hz * HD(q)))).normalized()

def interp_line(table, a):
    """smooth periodic hairline height q(a), a in -pi..pi, table = [(|a|, q), ...] from the front to the back"""
    aa = abs(a)
    for (a0, h0), (a1, h1) in zip(table, table[1:]):
        if aa <= a1:
            k = (aa - a0) / (a1 - a0); k = k * k * (3 - 2 * k); return h0 + (h1 - h0) * k
    return table[-1][1]

def hair_cap2(name, material, table, P=1.05, thick=0.011, N=48, R=10, wave=0.0):
    verts = []
    for j in range(N):
        a = -math.pi + math.tau * j / N; qe = interp_line(table, a) + wave * math.sin(a * 7)
        for r_ in range(R + 1):
            q = 0.995 + (qe - 0.995) * r_ / R
            verts.append(hair_point(a, q, P))
    faces = [[j * (R + 1) + r_, ((j + 1) % N) * (R + 1) + r_, ((j + 1) % N) * (R + 1) + r_ + 1, j * (R + 1) + r_ + 1] for j in range(N) for r_ in range(R)]
    uvs = [[(j / N, r_ / R), ((j + 1) / N, r_ / R), ((j + 1) / N, (r_ + 1) / R), (j / N, (r_ + 1) / R)] for j in range(N) for r_ in range(R)]
    o = mesh_obj(name, verts, faces, material, uvs)
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free()
    sol = o.modifiers.new('thick', 'SOLIDIFY'); sol.thickness = thick * H; sol.offset = 0
    bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier=sol.name)
    for p in o.data.polygons: p.use_smooth = True
    rigid(o, 'Head'); return o

def lock(name, material, a0, q0, qe, w, thick=0.013, P=1.062, bend=0.0, flick=0.0, curl=0.0, K=8, tuck=0.0, taper=1.0):
    """one tapered hair clump from (a0, q0) down the head to height qe; bend swings it sideways, flick lifts the tip out"""
    pts, nors = [], []
    for k in range(K):
        t = k / (K - 1)
        a = a0 + bend * (t ** 1.6); q = q0 + (qe - q0) * t
        Pk = P + flick * (t ** 3) - tuck * (t ** 4)
        pts.append(hair_point(a, q, Pk) + hair_normal(a, q) * (curl * t * t)); nors.append(hair_normal(a, q))
    rr = math.sqrt(max(1e-4, 1 - q0 * q0));
    def wf(i):
        t = i / (K - 1); ring = math.sqrt(max(0.0, 1 - (q0 + (qe - q0) * t) ** 2))
        return max(0.003 * H, w * (0.35 + 0.65 * ring)) * (0.55 + 0.45 * math.sin(math.pi * min(1.0, t * 1.15 + 0.05))) * (1 - sm01((t - 0.70) / 0.30) * 0.86)
    wl = [wf(i) for i in range(K)]
    return tube(name, material, pts, wl, [x * 0.82 for x in wl], seg=8, bones=('Head',), normals=nors)

def wisp(name, material, a0, q0, length, dirv, curl=1.0, r=0.0012, K=6):
    """a thin flyaway hair: leaves the surface and curls"""
    base = hair_point(a0, q0, 1.06); nrm = hair_normal(a0, q0)
    d0 = (nrm * 0.6 + Vector(dirv)).normalized(); pts = [base]; p = base; dcur = d0
    side = nrm.cross(Vector(dirv)).normalized() * curl
    for k in range(1, K):
        dcur = (dcur + side * 0.35 - nrm * 0.12 * k / K).normalized(); p = p + dcur * length / (K - 1); pts.append(p)
    return tube(name, material, pts, [r * H * (1 - 0.8 * i / (K - 1)) for i in range(K)], seg=4, bones=('Head',))

# ---------------------------------------------------------------- shoes
def foot_frame(side):
    an, toe = Vector(J[side + 'Foot']), Vector(J[side + 'Toe'])
    return an, toe

def v2_sole(side, material, color_edge=None):
    an = Vector(J[side + 'Foot']); t = 0.011 * H
    rx, rz, cz = limb * 1.36, 0.066 * H, 0.016 * H
    return lathe(side + 'sole', material, (an.x, 0.0, cz), (an.x, t, cz), lambda tt, ang: (rx * (1 - 0.06 * tt), rz * (1 - 0.05 * tt)), n_u=28, n_v=2, fixed=None, bones=[side + 'Foot', side + 'ToeBase'], power=4)

def hair_locks(table, N, w, mats, P=1.062, q0=(0.80, 0.94), bend_fn=None, flick_fn=None, qe_jit=0.02, tuck=0.0, K=7, pref='lock', curl_fn=None):
    for i in range(N):
        a = -math.pi + math.tau * (i + 0.5) / N + float(RNG.normal(0, 0.02))
        qe = interp_line(table, a) + float(RNG.normal(0.0, qe_jit))
        lock(f'{pref}{i}', mats[i % len(mats)], a, float(RNG.uniform(*q0)), qe, w, P=P, bend=bend_fn(a) if bend_fn else 0.0,
             flick=flick_fn(a) if flick_fn else 0.0, tuck=tuck, K=K, curl=curl_fn(a) if curl_fn else 0.0)

def make_bow(name, material, cx, cy, cz, scale, tails=True, spread=24, bone='Head'):
    L = hx * 0.40 * scale; wmax = hy * 0.14 * scale; th = hz * 0.075 * scale
    for m in (-1, 1):
        a = math.radians(spread * m * 0.0 + spread)
        ax = Vector((m * math.cos(a), math.sin(a), 0))
        def rad(t, ang, wmax=wmax, th=th):
            w = wmax * (0.18 + 0.82 * math.sin(0.5 * math.pi * min(1.0, t * 1.12)) ** 0.7)
            if t > 0.86: w *= math.sqrt(max(0.02, 1 - ((t - 0.86) / 0.14) ** 2))
            return (w, th * (0.55 + 0.45 * math.sin(math.pi * min(1.0, t * 0.9 + 0.1))))
        lathe(f'{name}loop{m}', material, (cx, cy, cz), (cx + ax.x * L, cy + ax.y * L, cz), rad, n_u=14, n_v=8, fixed=bone)
    small_ball(f'{name}knot', material, (cx, cy, cz + th * 0.2), (hx * 0.075 * scale, hy * 0.075 * scale, hz * 0.085 * scale), bone, seg=14, rings=8)
    if tails:
        for m in (-1, 1):
            p1 = (cx + m * hx * 0.10 * scale, cy - hy * 0.30 * scale, cz - th * 0.3)
            lathe(f'{name}tail{m}', material, (cx, cy - hy * 0.02 * scale, cz - th * 0.2), p1,
                  lambda t, ang: (hx * (0.045 + 0.04 * t) * scale, th * 0.5), n_u=10, n_v=3, fixed=bone)

def v2_glasses(material):
    for side, m in SIDES.items():
        cx, cy, rx_, ry_ = m * eye_dx, eye_y, eye_rx * 1.30, eye_ry * 1.22
        if SPEC.get('rimR'): rx_ = ry_ = SPEC['rimR'] * hy
        pts = [(cx + rx_ * math.cos(math.tau * i / 40), cy + ry_ * math.sin(math.tau * i / 40)) for i in range(41)]
        tube(side + 'rim', material, [(x, y, surface_z(x, y, 0.017 * H)) for x, y in pts], 0.0042 * H, seg=8, bones=('Head',), cap=False)
        ny = uy_of(cy); k = math.sqrt(max(0.05, 1 - ny * ny)) * 1.012
        hxk, hzk = hx * HW(ny) * k, hz * HD(ny) * k
        ph0 = math.asin(min(0.97, abs(cx + m * rx_) / hxk))
        tp = []
        for i in range(7):
            ph = ph0 + (math.radians(86) - ph0) * i / 6
            tp.append((m * hxk * math.sin(ph), cy + 0.004 * H * i / 6, head_c[2] + hzk * math.cos(ph) + 0.002 * H))
        tube(side + 'temple', material, tp, 0.0036 * H, seg=6, bones=('Head',))
    xr = SPEC['rimR'] * hy if SPEC.get('rimR') else eye_rx * 1.30
    x0, x1 = -eye_dx + xr, eye_dx - xr
    bp = [(x0 + (x1 - x0) * i / 6, eye_y + eye_ry * 0.20 * math.sin(math.pi * i / 6), surface_z(x0 + (x1 - x0) * i / 6, eye_y, 0.017 * H) + 0.003 * H) for i in range(7)]
    tube('bridge', material, bp, 0.0040 * H, seg=6, bones=('Head',))
