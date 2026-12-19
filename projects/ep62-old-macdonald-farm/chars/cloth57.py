# cloth57.py: real cloth for the ep 57 v2 cast (exec'd by build_cartoon.py before outfit57.py, shares its globals).
# One continuous surface per garment: rows round the body, radius = max(design profile, body clearance), folds and a
# hem that is never level. Each garment has its own painted atlas (colour + normal map), so stitches, seams, stripes
# and embroidery sit at exact places. Pockets, collars, aprons and buttons are placed on the garment's own surface.
exec(open(os.path.join(HERE, 'v2helpers.py'), encoding='utf-8').read())
TAU = math.tau

# ================================================================ small maths
def pchip(xs, ys, x):
    """monotone cubic through (xs ascending, ys), flat outside"""
    xs, ys = np.asarray(xs, float), np.asarray(ys, float)
    h = np.diff(xs); d = np.diff(ys) / h
    m = np.zeros_like(ys)
    for i in range(1, len(ys) - 1):
        if d[i - 1] * d[i] > 0:
            w1, w2 = 2 * h[i] + h[i - 1], h[i] + 2 * h[i - 1]; m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i])
    m[0], m[-1] = d[0], d[-1]
    x = np.clip(x, xs[0], xs[-1])
    i = np.clip(np.searchsorted(xs, x) - 1, 0, len(h) - 1)
    t = (x - xs[i]) / h[i]
    return ((2 * t ** 3 - 3 * t ** 2 + 1) * ys[i] + (t ** 3 - 2 * t ** 2 + t) * h[i] * m[i]
            + (-2 * t ** 3 + 3 * t ** 2) * ys[i + 1] + (t ** 3 - t ** 2) * h[i] * m[i + 1])

def gauss1(A, sigma, axis, wrap=False):
    r = max(1, int(sigma * 2.5)); k = np.exp(-0.5 * (np.arange(-r, r + 1) / sigma) ** 2); k /= k.sum()
    pad = [(0, 0)] * A.ndim; pad[axis] = (r, r)
    B_ = np.pad(A, pad, mode='wrap' if wrap else 'edge')
    out = 0
    for i, w in enumerate(k):
        sl = [slice(None)] * A.ndim; sl[axis] = slice(i, i + A.shape[axis]); out = out + w * B_[tuple(sl)]
    return out

def smax(a, b, eps): return 0.5 * (a + b + np.sqrt((a - b) ** 2 + eps * eps))
def smx(x): x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)

def under_bvh(*names):
    return bvh_of(*[OBJ(n) for n in names if OBJ(n)])

GARMENTS = []

def uv_part(obj, tile_m):
    ys = [C(v.co)[1] for v in obj.data.vertices]; xs = [C(v.co)[0] for v in obj.data.vertices]; zs = [C(v.co)[2] for v in obj.data.vertices]
    circ = math.tau * ((max(xs) - min(xs)) + (max(zs) - min(zs))) / 4
    uv_cyl(obj, ((max(xs) + min(xs)) / 2, 0, (max(zs) + min(zs)) / 2), (0, 1, 0), min(ys), max(ys), turns=max(1, round(circ / tile_m)), vrep=(max(ys) - min(ys)) / tile_m)

def front_bvh(*names): return bvh_of(*[OBJ(n) for n in names if OBJ(n)])

def on_front(bvh, x, y, lift):
    h = hit(bvh, Vector((x, y, 2.5 * H)), Vector((0, 0, -1)))
    return None if h is None else h[0] + h[1] * lift

def hair_cols(name):
    c = COL['hair']
    return (hmat('h' + name, c, 0.6), hmat('hl' + name, COL.get('hairL', c), 0.6), hmat('hd' + name, COL.get('hairD', c), 0.6))

# ================================================================ skin weights
def body_w(p):
    """anything that hangs from the body: spine above the waist, hips and both legs below"""
    y = p.y
    top = hip_y + 0.09 * H
    if y >= top:
        s1, s2 = hip_y + (neck_y - hip_y) * 0.30, hip_y + (neck_y - hip_y) * 0.68
        a = sm01((y - top) / max(1e-4, s1 - top)); b = sm01((y - s1) / (s2 - s1))
        return {'Hips': 1 - a, 'Spine': a * (1 - b), 'Spine2': a * b}
    s = sm01((hip_y + 0.05 * H - y) / (0.15 * H))
    wl = sm01(0.5 + p.x / (torso_rx * 1.1))
    k = sm01((knee_y + 0.06 * H - y) / (0.11 * H))
    return {'Hips': 1 - s, 'LeftUpLeg': s * wl * (1 - k), 'LeftLeg': s * wl * k, 'RightUpLeg': s * (1 - wl) * (1 - k), 'RightLeg': s * (1 - wl) * k}

def skirt_w(p):
    """long skirts and aprons: hips above, about half following the legs lower down, so boots never poke through"""
    if p.y >= hip_y + 0.05 * H: return body_w(p)
    k = 0.60 * sm01((hip_y + 0.05 * H - p.y) / (0.22 * H))
    wl = sm01(0.5 + p.x / (torso_rx * 1.4))
    s = sm01((knee_y - p.y) / (0.10 * H))
    return {'Hips': 1 - k, 'LeftUpLeg': k * wl * (1 - 0.4 * s), 'LeftLeg': k * wl * 0.4 * s, 'RightUpLeg': k * (1 - wl) * (1 - 0.4 * s), 'RightLeg': k * (1 - wl) * 0.4 * s}

# ================================================================ a garment that hangs round the body
class Loft:
    NA, NY_STEP = 128, 0.006
    def __init__(self, name, y_top, y_hem, keys, bvh=None, cz=None, ease=0.004, over=(), lift=0.006, na=72,
                 folds=0.0, waves=(6, 9, 13), back_drop=0.0, drape=1.0, hem_fn=None, top_fn=None, arange=None,
                 gathers=0.0, gather_n=28, weights=body_w, hang=None, clearance=True, rows=None, dil=2, dila=0):
        """keys: [(y, rx, rz)] design rings (metres). over: other lofts this one lies on (+lift).
        arange(y_array) -> (a0, a1) for an open front or a panel. top_fn(a)/hem_fn(a): curved edges."""
        self.name, self.y_top, self.y_hem, self.na, self.weights = name, y_top, y_hem, na, weights
        self.cz = 0.006 * H if cz is None else cz
        self.folds, self.waves, self.back_drop, self.drape = folds, waves, back_drop, drape
        self.hem_fn, self.top_fn, self.arange = hem_fn, top_fn, arange
        self.gathers, self.gather_n = gathers, gather_n
        self.hang = y_top if hang is None else hang
        self.gates = []                      # (a, y, ra, ry): folds flattened here (pockets, patches)
        self.phase = RNG.uniform(0, TAU, 3)
        self.nj = rows or max(4, int(round((y_top - y_hem) / (0.009 * H))))
        ylo = min(y_hem, y_top) - back_drop - 0.05 * H
        if hem_fn is not None:
            a_ = np.linspace(-math.pi, math.pi, 64); ylo = min(ylo, float(np.min(hem_fn(a_))) - 0.04 * H)
        yhi = y_top + 0.02 * H
        if top_fn is not None:
            a_ = np.linspace(-math.pi, math.pi, 64); yhi = max(yhi, float(np.max(top_fn(a_))) + 0.02 * H)
        ny = max(8, int((yhi - ylo) / (self.NY_STEP * H)) + 1)
        self.gy = np.linspace(ylo, yhi, ny)
        na_f = self.NA
        self.ga = -math.pi + TAU * np.arange(na_f) / na_f
        sa, ca = np.sin(self.ga), np.cos(self.ga)
        ks = sorted(keys)
        rx = pchip([k[0] for k in ks], [k[1] for k in ks], self.gy)[:, None]
        rz = pchip([k[0] for k in ks], [k[2] for k in ks], self.gy)[:, None]
        R = 1.0 / np.sqrt((sa[None, :] / rx) ** 2 + (ca[None, :] / rz) ** 2)
        clr = np.zeros_like(R)
        if bvh is not None and clearance:
            for j, y in enumerate(self.gy):
                for i in range(na_f):
                    far = 2.0 * H
                    o = Vector((far * sa[i], y, self.cz + far * ca[i])); d = Vector((-sa[i], 0, -ca[i]))
                    h = hit(bvh, o, d, far)
                    if h:
                        r = math.hypot(h[0].x, h[0].z - self.cz)
                        clr[j, i] = r + ease * H
        for g in over:
            for j, y in enumerate(self.gy):
                for i in range(na_f):
                    if g.covers(self.ga[i], y):
                        p = g.pos(self.ga[i], y)
                        # radius of the other garment about THIS axis
                        r = math.hypot(p.x, p.z - self.cz) + lift * H
                        clr[j, i] = max(clr[j, i], r)
        if np.any(clr > 0):
            d_ = clr.copy()
            for s in range(1, dil + 1):
                d_[s:] = np.maximum(d_[s:], clr[:-s]); d_[:-s] = np.maximum(d_[:-s], clr[s:])
            if dila:
                e_ = d_.copy()
                for s in range(1, dila + 1): d_ = np.maximum(d_, np.maximum(np.roll(e_, s, 1), np.roll(e_, -s, 1)))
            d_ = gauss1(gauss1(d_, 2.2 + 0.4 * (dil - 2), 0), 1.6 + 0.5 * dila, 1, wrap=True)
            R = smax(R, d_, 0.006 * H)
            R = np.maximum(R, gauss1(gauss1(clr, 0.8, 0), 0.8, 1, wrap=True))
        R = gauss1(R, 1.0, 0)
        self.R = R
        GARMENTS.append(self)

    # ---- sampling
    def base_r(self, a, y):
        a = (a + math.pi) % TAU - math.pi
        fi = (a + math.pi) / TAU * self.NA; i = int(fi) % self.NA; k = fi - int(fi)
        fj = (y - self.gy[0]) / (self.gy[1] - self.gy[0]); fj = max(0.0, min(len(self.gy) - 1.001, fj)); j = int(fj); l = fj - j
        R = self.R
        return ((R[j, i] * (1 - k) + R[j, (i + 1) % self.NA] * k) * (1 - l) + (R[j + 1, i] * (1 - k) + R[j + 1, (i + 1) % self.NA] * k) * l)

    def dfold(self, a, t):
        t = max(0.0, min(1.0, t))
        n1, n2, n3 = self.waves; p = self.phase
        return self.folds * t ** 1.4 * (0.55 * math.sin(n1 * a + p[0]) + 0.30 * math.sin(n2 * a + p[1]) + 0.15 * math.sin(n3 * a + p[2]))

    def ytop(self, a):
        return float(self.top_fn(a)) if self.top_fn else self.y_top

    def yhem(self, a):
        if self.hem_fn: y = float(self.hem_fn(a))
        else: y = self.y_hem - self.back_drop * (1 - math.cos(a)) / 2
        return y - 0.55 * self.drape * self.dfold(a, 1.0) * self.base_r(a, self.y_hem)

    def span(self, y):
        if self.arange is None: return -math.pi, math.pi
        a0, a1 = self.arange(y); return a0, a1

    def covers(self, a, y):
        if y > self.ytop(a) or y < self.yhem(a): return False
        if self.arange is None: return True
        a0, a1 = self.span(y); a = a % TAU if a0 >= 0 else (a + math.pi) % TAU - math.pi
        return a0 <= a <= a1

    def radius(self, a, y):
        t = (self.hang - y) / max(1e-4, self.hang - self.yhem(a))
        d = self.dfold(a, t)
        for (ga, gy, ra, ry) in self.gates:
            da = (a - ga + math.pi) % TAU - math.pi
            q = math.hypot(da / ra, (y - gy) / ry)
            if q < 1.6: d *= 0.2 + 0.8 * sm01((q - 1.0) / 0.6)
        r = self.base_r(a, y) * (1 + d)
        if self.gathers:
            tt = max(0.0, min(1.0, t))
            r += self.gathers * H * (1 - tt) ** 3 * sm01(tt / 0.05) * math.sin(self.gather_n * a)
        return r

    def pos(self, a, y, lift=0.0):
        r = self.radius(a, y) + lift
        return Vector((r * math.sin(a), y, self.cz + r * math.cos(a)))

    def normal(self, a, y):
        da, dy = 0.02, 0.006 * H
        t1 = self.pos(a + da, y) - self.pos(a - da, y)
        t2 = self.pos(a, y + dy) - self.pos(a, y - dy)
        n = t1.cross(t2)
        if n.dot(Vector((math.sin(a), 0, math.cos(a)))) < 0: n = -n
        return n.normalized()

    # ---- texel coordinates for painting: S = metres round (from the front), Y = height, A = angle
    def texels(self, w, h):
        U, V_ = np.meshgrid((np.arange(w) + 0.5) / w, (np.arange(h) + 0.5) / h)     # row 0 = bottom (v 0 = hem)
        ya = np.linspace(min(self.y_hem, self.y_top) - 0.0, self.y_top, 40)
        a_lut = np.linspace(-math.pi, math.pi, 721)
        hem = np.array([self.yhem(a) for a in a_lut]); top = np.array([self.ytop(a) for a in a_lut])
        ymid = (self.y_hem + self.y_top) / 2
        a0m, a1m = self.span(ymid)
        A = a0m + (a1m - a0m) * U
        for _ in range(3):
            aw = (A + math.pi) % TAU - math.pi
            hm, tp = np.interp(aw, a_lut, hem), np.interp(aw, a_lut, top)
            Y = hm + V_ * (tp - hm)
            if self.arange is not None:
                ys = np.linspace(Y.min(), Y.max(), 80)
                sp = np.array([self.span(y) for y in ys])
                a0, a1 = np.interp(Y, ys, sp[:, 0]), np.interp(Y, ys, sp[:, 1])
                A = a0 + (a1 - a0) * U
        aw = (A + math.pi) % TAU - math.pi
        self.ref_r = float(np.mean([self.base_r(a, ymid) for a in np.linspace(-3, 3, 24)]))
        S = A * self.ref_r
        HEM = np.interp(aw, a_lut, hem)
        D = np.zeros_like(A)
        n1, n2, n3 = self.waves; p = self.phase
        hang = self.hang
        T = np.clip((hang - Y) / np.maximum(1e-4, hang - HEM), 0, 1)
        D = self.folds * T ** 1.4 * (0.55 * np.sin(n1 * A + p[0]) + 0.30 * np.sin(n2 * A + p[1]) + 0.15 * np.sin(n3 * A + p[2]))
        return dict(U=U, V=V_, A=A, Y=Y, S=S, HEM=HEM, D=D, TOP=np.interp(aw, a_lut, top))

    def paint(self, w, h, base):
        g = self.texels(w, h)
        du = self.ref_r * (self.span((self.y_hem + self.y_top) / 2)[1] - self.span((self.y_hem + self.y_top) / 2)[0]) / w
        dv = max(1e-3, self.y_top - self.y_hem) / h
        P = Paint(g['S'], g['Y'], du, dv, base)
        P.g = g
        return P

    def fold_shade(self, P):
        if self.folds:
            k = P.g['D'] / self.folds
            P.col *= (1 - 0.14 * smx(-k * 1.6) + 0.05 * smx(k * 1.6))[..., None]
        if self.gathers:
            t = np.clip((self.hang - P.g['Y']) / np.maximum(1e-4, self.hang - P.g['HEM']), 0, 1)
            P.col *= (1 - 0.14 * (1 - t) ** 3 * smx(-np.sin(self.gather_n * P.g['A'])))[..., None]

    # ---- geometry
    def mesh(self, material, neck=None, roll=0.0016, facing=0.03, seam=0, gname=None, thick=0.0045):
        """rows from the top to the draped hem; hem rolled and turned inside; open edges turned inside too.
        neck = radius of a neckline ring closing the top."""
        closed = self.arange is None
        na = self.na; nj = self.nj
        rows = []          # each row: (v, list of positions)
        ncol = na if closed else na + 1
        def ring(frac, dr=0.0, dy=0.0, edge_in=0.0):
            out = []
            for i in range(ncol):
                u = i / na
                if closed:
                    a = -math.pi + TAU * u
                    yt, yb = self.ytop(a), self.yhem(a); y = yt + (yb - yt) * frac
                else:
                    a0, a1 = self.span((self.y_top + self.y_hem) / 2)
                    a = a0 + (a1 - a0) * u
                    for _ in range(3):
                        yt, yb = self.ytop(a), self.yhem(a); y = yt + (yb - yt) * frac
                        a0, a1 = self.span(y); a = a0 + (a1 - a0) * u
                p = self.pos(a, y + dy, dr)
                out.append(p)
            return out
        if neck is not None:
            def neckring(k, dy):
                out = []
                for i in range(ncol):
                    u = i / na
                    a0, a1 = self.span(self.y_top)
                    a = a0 + (a1 - a0) * u; y = self.ytop(a)
                    p = self.pos(a, y); r = math.hypot(p.x, p.z - self.cz)
                    rn = min(r, neck)
                    rr = r + (rn - r) * k
                    out.append(Vector((rr * math.sin(a), y + dy, self.cz + rr * math.cos(a))))
                return out
            rows.append((1.0, neckring(1.0, 0.006 * H)))
            rows.append((1.0, neckring(0.5, 0.004 * H)))
        for j in range(nj + 1):
            f = j / nj
            extra = roll * H * sm01((f - 0.93) / 0.07)
            rows.append((1 - f, ring(f, extra)))
        if facing:
            rows.append((0.02, ring(1.0, -thick * H * 0.15, -0.0022 * H)))
            rows.append((0.015, ring(1.0, -thick * H, -0.0008 * H)))
            rows.append((0.01, ring(max(0.0, 1.0 - facing * H / max(1e-4, self.y_top - self.y_hem)), -thick * H)))
        verts = []
        for _, r in rows: verts += r
        faces, uvs = [], []
        for j in range(len(rows) - 1):
            v0, v1 = rows[j][0], rows[j + 1][0]
            for i in range(na):
                i2 = (i + 1) % ncol
                faces.append([j * ncol + i, (j + 1) * ncol + i, (j + 1) * ncol + i2, j * ncol + i2])
                u0, u1 = i / na, (i + 1) / na
                uvs.append([(u0, v0), (u0, v1), (u1, v1), (u1, v0)])
        if not closed:       # turn the two front edges in
            for side, i, sg in ((0, 0, 1), (1, na, -1)):
                base_ids = [j * ncol + i for j in range(len(rows))]
                first = len(verts)
                for j in range(len(rows)):
                    p = verts[base_ids[j]]
                    a = math.atan2(p.x, p.z - self.cz); r = math.hypot(p.x, p.z - self.cz)
                    a2 = a + sg * 0.012 / max(0.05, r) * H; r2 = r - thick * H
                    verts.append(Vector((r2 * math.sin(a2), p.y, self.cz + r2 * math.cos(a2))))
                for j in range(len(rows) - 1):
                    q = [base_ids[j], base_ids[j + 1], first + j + 1, first + j]
                    faces.append(q if side == 1 else q[::-1])
                    u_ = 0.004 if side == 0 else 0.996
                    uvs.append([(u_, rows[j][0])] * 4)
        o = mesh_obj(gname or ('g_' + self.name), verts, faces, material, uvs)
        set_weights(o, self.weights)
        o['tex'] = self.name
        return o

# ================================================================ painting
def vnoise(S, T, sc, seed):
    rng = np.random.default_rng(seed)
    g = rng.random((64, 64))
    x, y = S / sc, T / sc
    xi, yi = np.floor(x).astype(int), np.floor(y).astype(int)
    fx, fy_ = smx(x - xi), smx(y - yi)
    xi %= 64; yi %= 64; x1, y1 = (xi + 1) % 64, (yi + 1) % 64
    return (g[yi, xi] * (1 - fx) + g[yi, x1] * fx) * (1 - fy_) + (g[y1, xi] * (1 - fx) + g[y1, x1] * fx) * fy_

class Paint:
    """colour (sRGB) and height (metres) over texels with physical coordinates S (round) and T (up)"""
    def __init__(self, S, T, du, dv, base):
        self.S, self.T, self.du, self.dv = S, T, du, dv
        self.col = np.ones(S.shape + (3,)) * hexs(base)
        self.h = np.zeros(S.shape)
        self.px = max(du, dv)

    def cov(self, d):  # coverage from a signed distance in metres (negative inside)
        return np.clip(0.5 - d / self.px, 0, 1)

    def put(self, mask, colour, height=0.0):
        m = mask[..., None]
        self.col = self.col * (1 - m) + hexs(colour) * m
        if height: self.h = self.h + height * mask

    def shade(self, k): self.col = self.col * k[..., None]

    # ---- fabrics
    def knit(self, cw=0.011, ch=0.010, depth=0.0013, mask=None, k=1.0):
        lx = (self.S / cw % 1.0) * 2 - 1
        ly = self.T / ch % 1.0
        d = (ly - 0.55 * np.abs(lx)) % 1.0
        hgt = np.exp(-(((d - 0.5) / 0.27) ** 2)) * (1 - 0.6 * np.abs(lx) ** 6) * (1 - 0.35 * np.exp(-(lx / 0.14) ** 2))
        m = 1.0 if mask is None else mask
        self.col *= (1 + k * m * (-0.13 + 0.20 * hgt))[..., None]
        self.h += depth * hgt * m

    def rib(self, cw=0.012, depth=0.0016, mask=None, stitch=0.008):
        c = 0.5 + 0.5 * np.cos(TAU * self.S / cw)
        ly = 0.5 + 0.5 * np.cos(TAU * self.T / stitch)
        hgt = c * (0.85 + 0.15 * ly)
        m = 1.0 if mask is None else mask
        self.col *= (1 + m * (-0.17 + 0.24 * hgt))[..., None]
        self.h += depth * hgt * m

    def cable(self, sc, width=0.034, period=0.060, depth=0.0035):
        x = (self.S - sc) / width + 0.5
        inside = self.cov((np.abs(x - 0.5) - 0.62) * width)
        wob = 0.24 * np.sin(TAU * self.T / period)
        h1 = np.exp(-((np.abs(x - 0.5 - wob) / 0.19) ** 4)); h2 = np.exp(-((np.abs(x - 0.5 + wob) / 0.19) ** 4))
        up = smx(np.cos(TAU * self.T / period) * 3 + 0.5)
        h = np.maximum(h1 * (0.55 + 0.45 * up), h2 * (1.0 - 0.45 * up))
        twist = 0.5 + 0.5 * np.cos(TAU * (self.T + (x - 0.5) * width * 1.2) / 0.008)
        shade = 1 + inside * (-0.24 + 0.34 * h + 0.05 * twist * h)
        self.col *= shade[..., None]
        self.h = self.h * (1 - inside) + inside * depth * (h + 0.15 * twist * h)
        for e in (-0.72, 0.72):   # a purl groove either side
            g = self.cov(np.abs(self.S - sc - e * width) - 0.0028)
            self.col *= (1 - 0.14 * g)[..., None]; self.h -= 0.0012 * g

    def felt(self, amt=0.05):
        n = vnoise(self.S, self.T, 0.022, 3) * 0.6 + vnoise(self.S, self.T, 0.006, 4) * 0.4
        f = vnoise(self.S, self.T, 0.0028, 5)
        self.col *= (1 + amt * 2 * (n - 0.5) + 0.07 * (f - 0.5))[..., None]
        self.h += 0.00035 * f

    def cotton(self, weave=0.0048, depth=0.00030):
        w = np.cos(TAU * self.S / weave) * np.cos(TAU * self.T / weave)
        self.col *= (1 + 0.018 * w + 0.045 * (vnoise(self.S, self.T, 0.015, 7) - 0.5))[..., None]
        self.h += depth * w

    def twill(self, period=0.0065, depth=0.00045):
        w = np.cos(TAU * (self.S + self.T) / period)
        self.col *= (1 + 0.035 * w + 0.04 * (vnoise(self.S, self.T, 0.018, 8) - 0.5))[..., None]
        self.h += depth * w

    def cord(self, wale=0.0085, depth=0.0014):
        c = 0.5 + 0.5 * np.cos(TAU * self.S / wale)
        self.col *= (0.80 + 0.26 * c + 0.05 * (vnoise(self.S, self.T, 0.004, 9) - 0.5))[..., None]
        self.h += depth * np.sqrt(np.maximum(c, 0))

    def herring(self, colw=0.022, period=0.0085, depth=0.0007, light=None):
        k = np.floor(self.S / colw).astype(int) % 2 * 2 - 1
        w = np.cos(TAU * (self.T + k * self.S) / period)
        sh = smx(w * 2.0 + 0.5)
        if light: self.col = self.col * (1 - 0.75 * sh[..., None]) + hexs(light) * 0.75 * sh[..., None]
        self.col *= (1 + 0.10 * (vnoise(self.S, self.T, 0.0045, 10) - 0.5))[..., None]
        edge = self.cov(np.abs((self.S / colw) % 1.0 - 0.5) * -colw + colw * 0.5 - 0.0012)
        self.col *= (1 - 0.10 * edge)[..., None]
        self.h += depth * sh

    def velvet(self):
        n = vnoise(self.S, self.T, 0.05, 11)
        f = vnoise(self.S, self.T, 0.0032, 12)
        self.col *= (1 + 0.16 * (n - 0.5) + 0.09 * (f - 0.5))[..., None]
        self.h += 0.0003 * f

    def leather(self):
        n = vnoise(self.S, self.T, 0.012, 13); f = vnoise(self.S, self.T, 0.004, 14)
        self.col *= (1 + 0.10 * (n - 0.5) + 0.05 * (f - 0.5))[..., None]
        self.h += 0.0004 * f + 0.0005 * n

    def fur(self):
        n = vnoise(self.S * 3.5, self.T, 0.0075, 15); f = vnoise(self.S * 3.0, self.T, 0.004, 16)
        deep = smx((0.45 - (0.6 * n + 0.4 * f)) * 3)
        self.col *= (1 + 0.06 * (f - 0.5))[..., None]
        self.col = self.col * (1 - 0.22 * deep[..., None]) + np.array([0.78, 0.82, 0.92]) * 0.22 * deep[..., None]
        self.h += 0.0024 * (0.6 * n + 0.4 * f)

    # ---- sewing: d = distance from the line (metres), along = length along it
    def seam(self, d, along, thread='#f4ead2', stitch=True, off=0.0045, depth=0.0011, mask=1.0):
        g = self.cov(d - 0.0016) * mask
        self.col *= (1 - 0.30 * g)[..., None]; self.h -= depth * g
        ridge = np.exp(-(((d - 0.004) / 0.0022) ** 2)) * mask
        self.h += depth * 0.5 * ridge
        if stitch: self.stitches(d - off, along, thread, mask=mask)

    def stitches(self, d, along, thread='#f4ead2', dash=0.0075, gap=0.0045, width=0.0013, mask=1.0, height=0.0007):
        s = self.cov(np.abs(d) - width) * self.cov((np.abs((along % (dash + gap)) - dash / 2) - dash / 2)) * mask
        hole = self.cov(np.abs(d) - width * 2.0) * mask
        self.col *= (1 - 0.06 * hole)[..., None]
        self.put(s, thread, height)

    def vline(self, s0, thread='#f4ead2', stitch=True, mask=1.0):
        self.seam(np.abs(self.S - s0), self.T, thread, stitch, mask=mask)

    def cross(self, bitmap, s0, t0, cell, colour, rep=None, mask=1.0):
        """cross stitch: each '#' of the bitmap is an X of two strokes; (s0, t0) = centre; rep = repeat distance round"""
        rows, cols = len(bitmap), len(bitmap[0])
        S = self.S - s0
        if rep: S = (S + rep / 2) % rep - rep / 2
        gx = S / cell + cols / 2; gy = (self.T - t0) / cell + rows / 2
        ix = np.floor(gx).astype(int); iy = np.floor(gy).astype(int)
        inside = (ix >= 0) & (ix < cols) & (iy >= 0) & (iy < rows)
        bm = np.array([[c == '#' for c in r] for r in bitmap[::-1]])
        on = inside & bm[np.clip(iy, 0, rows - 1), np.clip(ix, 0, cols - 1)]
        lx = (gx - ix) * 2 - 1; ly = (gy - iy) * 2 - 1
        d = np.minimum(np.abs(lx - ly), np.abs(lx + ly)) / 1.414
        stroke = self.cov((d - 0.34) * cell / 2) * on * mask
        under = on * mask
        self.col = self.col * (1 - 0.55 * under[..., None]) + hexs(colour) * 0.55 * under[..., None]
        self.put(stroke, colour, 0.0009)

    def disc(self, s0, t0, rs, rt, colour, height=0.0008):
        q = np.sqrt(((self.S - s0) / rs) ** 2 + ((self.T - t0) / rt) ** 2)
        self.put(self.cov((q - 1) * min(rs, rt)), colour, height)

    def save(self, name, rough=0.92, nstr=1.0, mirror=False):
        dhx = np.gradient(self.h, axis=1) / max(1e-6, self.du)
        dhy = np.gradient(self.h, axis=0) / max(1e-6, self.dv)
        n = np.stack([-dhx * nstr, -dhy * nstr, np.ones_like(dhx)], -1)
        n /= np.linalg.norm(n, axis=-1, keepdims=True)
        img = save_img(name + '_c', self.col)
        nimg = save_img(name + '_n', n * 0.5 + 0.5, nonc=True)
        return tex_mat(name, img, rough, nimg, 1.0)

def tile_paint(wm, hm, res_w, res_h, base):
    """a small tileable atlas wm x hm metres (periods of the pattern must divide it)"""
    S, T = np.meshgrid((np.arange(res_w) + 0.5) / res_w * wm, (np.arange(res_h) + 0.5) / res_h * hm)
    return Paint(S, T, wm / res_w, hm / res_h, base)

def kind_paint(P, kind, **kw):
    getattr(P, {'knit': 'knit', 'rib': 'rib', 'felt': 'felt', 'cotton': 'cotton', 'twill': 'twill', 'cord': 'cord', 'velvet': 'velvet', 'leather': 'leather', 'fur': 'fur'}[kind])(**kw)

def snap(v, step): return round(v / step) * step

# ================================================================ things sewn on a garment
def patch(name, g, ac, yc, w, h, painter, base, lift=0.004, shape='round', rough=0.92, res=256, edge=None, weights=None, gate=True, rings=7, seg=44, thick=0.004):
    """a soft piece sewn onto garment `g` centred at (angle ac, height yc), w x h metres.
    shape: 'round' rounded rectangle, 'oval', 'pocket' (straight top, round bottom) or f(theta) -> (x, y) in -1..1.
    painter(P, S, T) paints it (S, T metres from the centre); edge = stitch thread colour round the rim."""
    R = g.radius(ac, yc)
    if gate: g.gates.append((ac, yc, w / 2 / R * 1.2, h / 2 * 1.2))
    def outline(th):
        c, s = math.cos(th), math.sin(th)
        if callable(shape): return shape(th)
        n = {'round': 5.0, 'oval': 2.0, 'pocket': None}[shape]
        if shape == 'pocket': n = 8.0 if s > 0 else 2.6
        k = (abs(c) ** n + abs(s) ** n) ** (-1.0 / n)
        return (c * k, s * k)
    pts = [(0.0, 0.0)]
    for k in range(1, rings + 1):
        for i in range(seg):
            x, y = outline(TAU * i / seg)
            pts.append((x * k / rings, y * k / rings))
    def place(x, y, lf):
        yy = yc + y * h / 2; a = ac + x * w / 2 / g.radius(ac, yy)
        return g.pos(a, yy, lf)
    verts = [place(x, y, (lift + 0.0016 * max(0.0, 1 - x * x - y * y)) * H) for x, y in pts]
    faces = disc_faces(rings, seg)
    uvs = [[(pts[i][0] / 2 + 0.5, pts[i][1] / 2 + 0.5) for i in f] for f in faces]
    last = 1 + (rings - 1) * seg
    base_i = len(verts)
    for i in range(seg):
        x, y = pts[last + i]; verts.append(place(x * 0.99, y * 0.99, max(0.0, lift - thick) * H))
    for i in range(seg):
        j = (i + 1) % seg
        faces.append([last + i, base_i + i, base_i + j, last + j])
        x0, y0 = pts[last + i]; x1, y1 = pts[last + j]
        uvs.append([(x0 / 2 + .5, y0 / 2 + .5), (x0 * .48 + .5, y0 * .48 + .5), (x1 * .48 + .5, y1 * .48 + .5), (x1 / 2 + .5, y1 / 2 + .5)])
    S, T = np.meshgrid(((np.arange(res) + 0.5) / res - 0.5) * w, ((np.arange(res) + 0.5) / res - 0.5) * h)
    P = Paint(S, T, w / res, h / res, base)
    painter(P, S, T)
    if edge:   # stitching just inside the rim
        th = np.linspace(0, TAU, 361)
        ol = np.array([outline(t) for t in th]) * np.array([w / 2, h / 2])
        dmin = np.full(S.shape, 9.0); along = np.zeros(S.shape)
        acc = 0.0
        for i in range(360):
            ax, ay = ol[i]; bx, by = ol[i + 1]; ex, ey = bx - ax, by - ay; L2 = ex * ex + ey * ey + 1e-12
            k = np.clip(((S - ax) * ex + (T - ay) * ey) / L2, 0, 1)
            d = np.hypot(S - ax - k * ex, T - ay - k * ey)
            better = d < dmin
            along = np.where(better, acc + k * math.sqrt(L2), along); dmin = np.minimum(dmin, d); acc += math.sqrt(L2)
        P.col *= (1 - 0.10 * P.cov(dmin - 0.0022))[..., None]
        P.stitches(dmin - 0.006, along, edge, width=0.0014)
    m = P.save(NAME + name, rough)
    o = mesh_obj('g_' + name, verts, faces, m, uvs)
    set_weights(o, weights or g.weights)
    return o

def on(g, a, y, lift=0.0): return g.pos(a, y, lift * H)

def cord57(name, mat_, g, pts_ay, r, lift=0.003, weights=None, seg=8, steps=8, rfn=None, rs=None):
    """a rounded cord lying on garment g through (angle, height) points"""
    pts = []
    for (a0, y0), (a1, y1) in zip(pts_ay, pts_ay[1:]):
        for i in range(steps):
            t = i / steps; pts.append(g.pos(a0 + (a1 - a0) * t, y0 + (y1 - y0) * t, lift * H))
    pts.append(g.pos(pts_ay[-1][0], pts_ay[-1][1], lift * H))
    o = tube(name, mat_, pts, rs if rs else r * H, seg=seg, bones=None)
    set_weights(o, weights or g.weights); return o

def uv_tube(name, material, pts, rad, seg=12, tile=0.12, weights=None, bone=None, closed=False, normals=None, rt=None):
    """a tube with UVs: u = length along / tile (metres), v = round the section"""
    pts = [Vector(p) for p in pts]; n = len(pts)
    L = [0.0]
    for i in range(1, n): L.append(L[-1] + (pts[i] - pts[i - 1]).length)
    def val(r, i): return r[i] if isinstance(r, (list, tuple)) else (r(i / (n - 1)) if callable(r) else r)
    verts = []; prevN = None
    for i in range(n):
        if closed: T = (pts[(i + 1) % n] - pts[(i - 1) % n]).normalized()
        else: T = (pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]).normalized()
        N = Vector(normals[i]) if normals is not None else (prevN if prevN is not None else Vector((0, 1, 0)) if abs(T.y) < 0.9 else Vector((0, 0, 1)))
        N = N - T * N.dot(T)
        if N.length < 1e-6: N = Vector((0, 0, 1)) - T * T.z
        N.normalize(); prevN = N; Bn = T.cross(N)
        r = val(rad, i); r2 = val(rt, i) if rt is not None else r
        for s in range(seg):
            a = TAU * s / seg
            k = 1.0
            verts.append(pts[i] + (Bn * (r * math.cos(a)) + N * (r2 * math.sin(a))) * k)
    faces, uvs = [], []
    total = L[-1] + ((pts[0] - pts[-1]).length if closed else 0)
    for i in range(n if closed else n - 1):
        j = (i + 1) % n
        u0 = L[i] / tile; u1 = (total if (closed and j == 0) else L[j]) / tile
        for s in range(seg):
            s2 = (s + 1) % seg
            faces.append([i * seg + s, i * seg + s2, j * seg + s2, j * seg + s])
            uvs.append([(u0, s / seg), (u0, (s + 1) / seg), (u1, (s + 1) / seg), (u1, s / seg)])
    if not closed:
        for end, row in ((0, 0), (1, n - 1)):
            ci = len(verts); verts.append(pts[row] + ((pts[row] - pts[1 if row == 0 else n - 2]).normalized() * val(rad, row) * 0.45))
            for s in range(seg):
                s2 = (s + 1) % seg
                faces.append([ci, row * seg + s2, row * seg + s] if end == 0 else [ci, row * seg + s, row * seg + s2])
                uvs.append([(0, 0), (0, 0), (0, 0)])
    o = mesh_obj(name, verts, faces, material, uvs)
    if bone: rigid(o, bone)
    else: set_weights(o, weights or body_w)
    return o

# ---- fur
_FUR = {}
def fur_mat(col='#f8f8f4'):
    if col not in _FUR:
        P = tile_paint(0.10, 0.10, 256, 256, col); P.fur(); _FUR[col] = P.save(NAME + 'fur' + col[1:], 0.98)
    return _FUR[col]

def fur57(name, path, r, col='#f8f8f4', weights=None, bone=None, closed=False, seg=14, flat=1.0, normals=None, step=None):
    """a soft irregular fur trim along a path (metres)"""
    pts = [Vector(p) for p in path]
    step = step or r * 0.42
    out = []
    seq = pts + ([pts[0]] if closed else [])
    nrm = None if normals is None else [Vector(n) for n in normals] + ([Vector(normals[0])] if closed else [])
    nout = []
    for i, (a, b) in enumerate(zip(seq, seq[1:])):
        k = max(1, int((b - a).length / step))
        for j in range(k):
            out.append(a.lerp(b, j / k))
            if nrm: nout.append(nrm[i].lerp(nrm[i + 1], j / k))
    if not closed:
        out.append(seq[-1])
        if nrm: nout.append(nrm[-1])
    n = len(out)
    ph = RNG.uniform(0, TAU, 6)
    s_ = np.cumsum([0.0] + [(out[i] - out[i - 1]).length for i in range(1, n)])
    total = s_[-1] + ((out[0] - out[-1]).length if closed else 0)
    def wob(s, k, lam):
        f = max(1, round(total / lam)) * TAU / max(1e-6, total)
        return math.sin(f * s + ph[k])
    rad = [r * (1 + 0.13 * wob(s_[i], 0, r * 2.3) + 0.07 * wob(s_[i], 1, r * 0.95)) for i in range(n)]
    o = uv_tube(name, fur_mat(col), out, rad, seg=seg, tile=0.10, weights=weights, bone=bone, closed=closed,
                normals=nout or None, rt=[x * flat for x in rad])
    # tufts: push alternate vertices out so the outline is soft, not a smooth pipe
    nv = len(o.data.vertices)
    for i in range(n):
        for s in range(seg):
            idx = i * seg + s
            v = Vector(C(o.data.vertices[idx].co))
            d = v - out[i]
            k = 1 + 0.16 * math.sin(i * 2.7 + s * 1.9 + ph[2]) * math.sin(i * 1.3 - s * 3.1 + ph[3])
            o.data.vertices[idx].co = B(out[i] + d * k)
    return o

def rickrack57(name, col, g, path_ay, amp, period, r, lift=0.003, weights=None):
    """a zig-zag ribbon sewn along (angle, height) points of garment g"""
    fine = []
    for (a0, y0), (a1, y1) in zip(path_ay, path_ay[1:]):
        for i in range(40): t = i / 40; fine.append((a0 + (a1 - a0) * t, y0 + (y1 - y0) * t))
    fine.append(path_ay[-1])
    P_ = [g.pos(a, y, lift * H) for a, y in fine]
    s = [0.0]
    for i in range(1, len(P_)): s.append(s[-1] + (P_[i] - P_[i - 1]).length)
    n = max(4, int(s[-1] / (period * H / 2)))
    pts = []
    for k in range(n + 1):
        d = s[-1] * k / n
        i = min(len(s) - 2, max(0, int(np.searchsorted(s, d)) - 1))
        t = (d - s[i]) / max(1e-9, s[i + 1] - s[i])
        a = fine[i][0] + (fine[i + 1][0] - fine[i][0]) * t; y = fine[i][1] + (fine[i + 1][1] - fine[i][1]) * t
        da = fine[i + 1][0] - fine[i][0]; dy = fine[i + 1][1] - fine[i][1]
        R = g.radius(a, y)
        tx, ty = da * R, dy; L = math.hypot(tx, ty) or 1.0
        nx, ny = -ty / L, tx / L
        sg = 1 if k % 2 else -1
        pts.append(g.pos(a + sg * amp * H * nx / R, y + sg * amp * H * ny, lift * H))
    o = tube(name, hmat('rick' + col, col, 0.75), pts, r * H, seg=6, bones=None)
    set_weights(o, weights or g.weights); return o

def button57v2(name, at, normal, r, col, thread, holes=4, weights=None, bone=None):
    """a domed button with a rolled rim, holes and a thread cross"""
    n = Vector(normal).normalized(); c = Vector(at)
    t = Vector((0, 1, 0)) - n * n.y; t.normalize(); b = t.cross(n)
    prof = [(0.0, 0.34), (0.45, 0.30), (0.66, 0.26), (0.82, 0.46), (0.93, 0.40), (1.0, 0.18), (0.92, -0.10)]
    seg = 18; verts = [c + n * prof[0][1] * r]
    for rr, hh in prof[1:]:
        for i in range(seg):
            a = TAU * i / seg; verts.append(c + (b * math.cos(a) + t * math.sin(a)) * rr * r + n * hh * r)
    faces = disc_faces(len(prof) - 1, seg)
    faces = [f for f in faces]
    o = mesh_obj(name, verts, faces, hmat('btn' + col, col, 0.38))
    parts = [o]
    offs = [(-0.26, 0), (0.26, 0)] if holes == 2 else [(-0.24, -0.24), (0.24, -0.24), (-0.24, 0.24), (0.24, 0.24)]
    tm = hmat('thr' + thread, thread, 0.8); dm = hmat('hole', '#3a2418', 0.8)
    for k, (ox, oy) in enumerate(offs):
        p = c + b * ox * r + t * oy * r + n * r * 0.33
        parts.append(small_ball(f'{name}h{k}', dm, tuple(p), (r * 0.11,) * 3, bone or 'Spine', seg=8, rings=5))
    pairs = [(0, 1)] if holes == 2 else [(0, 3), (1, 2)]
    for k, (i, j) in enumerate(pairs):
        p0 = c + b * offs[i][0] * r + t * offs[i][1] * r + n * r * 0.40
        p1 = c + b * offs[j][0] * r + t * offs[j][1] * r + n * r * 0.40
        parts.append(tube(f'{name}x{k}', tm, [p0, p0.lerp(p1, 0.5) + n * r * 0.10, p1], r * 0.085, seg=5, bones=None))
    for q in parts:
        if bone: q.vertex_groups.clear(); rigid_re(q, bone)
        else: set_weights(q, weights or body_w)
    return o

def rigid_re(obj, bone):
    set_weights(obj, lambda p: {bone: 1.0})

def btn_on(name, g, a, y, r, col, thread, holes=4, lift=0.004):
    return button57v2(name, g.pos(a, y, lift * H), g.normal(a, y), r * H, col, thread, holes, weights=g.weights)

# ================================================================ sleeves and legs: one loft along the limb
def limb_loft(name, p0, p1, radii, weights, tex_fn, base, rough=0.92, na=28, step=0.008, wrinkle=None, ripple=None,
              end_in=None, start_cap=True, front=(0, 0, 1), res=(512, 512), tilt_end=0.0, rest=None):
    """radii: [(s metres along p0->p1, r)], tex_fn(P) paints (S = metres round from the front, T = metres from p1)"""
    P0, P1 = Vector(p0), Vector(p1); d = (P1 - P0); L = d.length; d.normalize()
    ef = Vector(front); ef = (ef - d * ef.dot(d)).normalized(); es = ef.cross(d).normalized()
    ss = [s for s, _ in radii]; rr = [r for _, r in radii]
    s0, s1 = ss[0], ss[-1]
    nj = max(4, int((s1 - s0) / (step * H)))
    r_ref = float(np.mean(rr))
    def point(s, ph, dr=0.0):
        r = float(pchip(ss, rr, s)) + dr
        if wrinkle:
            sc, amp, centre = wrinkle
            dph = (ph - centre + math.pi) % TAU - math.pi
            gate = sm01(1 - abs(dph) / 1.1)
            for k in (-1, 0, 1):
                r += amp * H * gate * math.exp(-(((s - sc - k * 0.014 * H) / (0.0042 * H)) ** 2)) - amp * 0.6 * H * gate * math.exp(-(((s - sc - (k + 0.5) * 0.014 * H) / (0.0045 * H)) ** 2))
        if ripple:
            from_s, amp, n = ripple
            r *= 1 + amp * sm01((s - from_s) / (0.012 * H)) * math.sin(n * ph)
        return P0 + d * s + (ef * math.cos(ph) + es * math.sin(ph)) * r
    rows = []
    if start_cap:
        rows.append((0.0, [P0 + d * (s0 - rr[0] * 0.35) for _ in range(na)]))
    for j in range(nj + 1):
        s = s0 + (s1 - s0) * j / nj
        ring = []
        for i in range(na):
            ph = -math.pi + TAU * i / na
            sj = s + (tilt_end * H * math.cos(ph) * (0.6 + 0.4 * j / nj if not start_cap else (j / nj) ** 4))
            ring.append(point(sj, ph))
        rows.append(((L - s), ring))
    if end_in is not None:      # the cuff turns in, so the sleeve has thickness
        r_end = rr[-1]
        rows.append((L - s1, [point(s1 + 0.0015 * H + tilt_end * H * math.cos(-math.pi + TAU * i / na), -math.pi + TAU * i / na, -0.0028 * H) for i in range(na)]))
        rows.append((L - s1 + 0.03 * H, [point(s1 - 0.022 * H, -math.pi + TAU * i / na, end_in - float(pchip(ss, rr, s1 - 0.022 * H))) for i in range(na)]))
    Tmax = L - (s0 - rr[0] * 0.35)
    verts = []
    for _, r_ in rows: verts += r_
    faces, uvs = [], []
    for j in range(len(rows) - 1):
        v0, v1 = max(0, min(1, rows[j][0] / Tmax)), max(0, min(1, rows[j + 1][0] / Tmax))
        for i in range(na):
            i2 = (i + 1) % na
            faces.append([j * na + i, (j + 1) * na + i, (j + 1) * na + i2, j * na + i2])
            u0, u1 = i / na, (i + 1) / na
            uvs.append([(u0, v0), (u0, v1), (u1, v1), (u1, v0)])
    w, h = res
    S, T = np.meshgrid(((np.arange(w) + 0.5) / w - 0.5) * TAU * r_ref, (np.arange(h) + 0.5) / h * Tmax)
    P = Paint(S, T, TAU * r_ref / w, Tmax / h, base)
    P.r_ref = r_ref; P.L = L
    tex_fn(P)
    m = P.save(NAME + name, rough)
    o = mesh_obj('g_' + name, verts, faces, m, uvs)
    set_weights(o, weights)
    return o

def sleeve57(side, base, tex_fn, k=1.0, cuff=None, gather=False, rough=0.92, wrist_k=1.13, snug=None):
    """one sleeve from inside the shoulder to 2 mm before the wrist joint; tex_fn paints (T = metres from the wrist joint)
    snug=(setback_H, end_k): v4 (ep 57 joined hands) the sleeve ends setback_H * H short of the wrist and narrows to limb * end_k there,
    so two people holding hands palm to palm do not push a cuff through the other's wrist (the hand's wrist stub is limb * 0.62)"""
    sh, el, wr = Vector(J[side + 'Arm']), Vector(J[side + 'ForeArm']), Vector(J[side + 'Hand'])
    d = (wr - sh).normalized(); L = (wr - sh).length; se = (el - sh).length
    lk = limb * k
    end = L - 0.0045 * H - 0.002 - (snug[0] * H if snug else 0.0)
    radii = [(-0.030 * H, lk * 0.92), (-0.012 * H, lk * 1.22), (0.02 * H, lk * 1.34), (se, lk * 1.27), (end - 0.03 * H, lk * min(1.18, wrist_k + 0.03)), (end, min(limb * 1.28, limb * wrist_k * max(1.0, k * 0.96)))]
    if snug:      # taper from mid forearm to a snug end (same cloth, same paint, same elbow and upper arm)
        radii[-2] = (end - 0.03 * H, lk * max(snug[1] + 0.10, 1.0))
        radii[-1] = (end, limb * snug[1])
    def w(p):
        s = (p - sh).dot(d)
        a = sm01((s + 0.005 * H) / (0.045 * H))
        b = sm01((s - se + 0.04 * H) / (0.08 * H))
        return {side + 'Shoulder': 1 - a, side + 'Arm': a * (1 - b), side + 'ForeArm': a * b}
    inner = -math.pi * 0.0 if True else 0
    o = limb_loft(side + 'sleeve57', sh, wr, radii, w, tex_fn, base, rough, na=30,
                  wrinkle=(se, 0.0024, inner), ripple=(end - 0.035 * H, 0.035, 11) if gather else None,
                  end_in=limb * 0.70, res=(384, 512))
    if cuff:      # a turned-back cuff in another cloth
        col, tex2 = cuff
        o2 = limb_loft(side + 'cuff57', sh, wr, [(end - 0.036 * H, radii[-2][1] + 0.0028 * H), (end - 0.018 * H, radii[-1][1] + 0.0040 * H), (end - 0.0005, radii[-1][1] + 0.0024 * H)],
                       w, tex2, col, rough, na=30, step=0.006, start_cap=False, end_in=radii[-1][1] - 0.001 * H, res=(256, 64))
    return o

def leg57(side, base, tex_fn, y_top, radii_k=(1.20, 1.04, 0.95), bottom=None, rough=0.92, turnup=None, res=(384, 512)):
    """trouser / tights leg from y_top to the ankle"""
    hipj, knee, ankle = Vector(J[side + 'UpLeg']), Vector(J[side + 'Leg']), Vector(J[side + 'Foot'])
    bot = ankle.y + 0.012 * H if bottom is None else bottom
    p0 = Vector((hipj.x, y_top, 0.0)); p1 = Vector((ankle.x, bot, 0.002 * H))
    L = (p1 - p0).length
    kf = (y_top - knee.y) / max(1e-4, y_top - bot)
    radii = [(0.0, limb * radii_k[0] * 0.90), (L * 0.12, limb * radii_k[0]), (L * kf, limb * radii_k[1]), (L, limb * radii_k[2])]
    def w(p):
        a = sm01((hip_y + 0.02 * H - p.y) / (0.06 * H))
        b = sm01((knee.y + 0.035 * H - p.y) / (0.07 * H))
        return {'Hips': 1 - a, side + 'UpLeg': a * (1 - b), side + 'Leg': a * b}
    o = limb_loft(side + 'leg57', p0, p1, radii, w, tex_fn, base, rough, na=28, step=0.014, start_cap=False, res=res, end_in=limb * 0.6)
    if turnup:
        col, tex2 = turnup
        limb_loft(side + 'turn57', p0, p1, [(L - 0.036 * H, radii[-1][1] + 0.0036 * H), (L - 0.018 * H, radii[-1][1] + 0.0050 * H), (L, radii[-1][1] + 0.0032 * H)],
                  w, tex2, col, rough, na=28, step=0.006, start_cap=False, end_in=radii[-1][1], res=(256, 64), tilt_end=0.022)
    return o
