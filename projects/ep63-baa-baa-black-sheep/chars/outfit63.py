# outfit60.py: ep 60 spring costumes (copied from outfit57.py; helpers kept, outfits rewritten).
# was: outfit57.py (v2): the ep 57 costumes (exec'd by build_cartoon.py after cloth57.py; shares its globals).
# v1 is kept in ../v1-frozen/chars/. Character sheets: ../v2/PLAN-A-design.md section 5.

STAR7 = ["...#...", "...#...", "#######", ".#####.", "..###..", ".##.##.", ".#...#."]
HOLLY = ["#.#...#.#", "####.####", ".###.###.", "..#.#.#..", "...###...", "...###..."]

# ================================================================ shared
NECK_R = limb * 1.05 + 0.004 * H
NT = neck_y - 0.004 * H                 # neckline
WAIST = hip_y + 0.078 * H
TRX = torso_rx
# v4 cast (ep 57 joined hands, Granny and Mr Ono): sleeves end 1 % of height short of the wrist and narrow to 0.88 x limb there
SNUG = (0.010, 0.88)

def neck_fn(y=NT, d=0.009): return lambda a: y - d * H * np.cos(a)

def coat_keys(hem_y, waist, hip, hem, rzk=0.90, chest=1.04, top=None):
    return [(NT, NECK_R * 1.05, NECK_R), (shoulder_y - 0.020 * H, TRX * 0.95, TRX * 0.74), (chest_y, TRX * chest, TRX * chest * 0.84),
            (WAIST, TRX * waist, TRX * waist * rzk), (hip_y - 0.004 * H, TRX * hip, TRX * hip * rzk), (hem_y, TRX * hem, TRX * hem * rzk)]

def body_bvh(): return under_bvh('top', 'hips', 'Leftleg', 'Rightleg')

def strip_under():
    """everything below the neck is now clothed by the lofts: drop the hidden blobs (no clipping, fewer triangles)"""
    for n in ('top', 'hips', 'Leftleg', 'Rightleg', 'Leftsleeve', 'Rightsleeve'):
        o = OBJ(n)
        if o: bpy.data.objects.remove(o, do_unlink=True)

def hands(glove=None):
    for side, m in SIDES.items(): v2_hand(side, m, glove=glove)

def hem_stitch(P, thread, at=0.011, double=False):
    hh = P.T - P.g['HEM']
    P.col *= (1 - 0.07 * P.cov(hh - 0.006 * H))[..., None]
    P.stitches(hh - at * H, P.S, thread)
    if double: P.stitches(hh - (at + 0.008) * H, P.S, thread)
    return hh

def star_sdf(S, T, cx, cy, R, inner=0.5):
    x, y = S - cx, T - cy
    r = np.hypot(x, y) + 1e-9
    th = np.arctan2(x, y) % (TAU / 5); th = np.abs(th - TAU / 10)          # 0 at the middle between two points
    k = th / (TAU / 10)                                                   # 1 at a point, 0 in the notch
    rr = R * (inner + (1 - inner) * np.clip(k, 0, 1) ** 1.15)
    return r - rr

def rigid_fn(bone): return lambda p: {bone: 1.0}

def spine_w(p):
    k = sm01((p.y - (chest_y - 0.02 * H)) / (0.12 * H))
    return {'Spine1': 1 - k, 'Spine2': k}

# ---------------------------------------------------------------- boots
def boots57(col, high=0.13, fur=None, sole_c='#4a3022', lace=None, roll=None, tilt=0.020):
    """rounded ankle boot: leather shaft with a stitched top edge; a fur cuff, or laces"""
    P = tile_paint(0.32, 0.16, 512, 256, col); P.leather()
    for s0 in (0.0, 0.16, 0.32):
        P.stitches(np.abs(P.S - s0) - 0.004, P.T, tint_hex(col, 0.45), mask=1.0)
    bm_ = P.save(NAME + 'boot' + col[1:], 0.55, mirror=False)
    so = hmat('sole' + sole_c, sole_c, 0.8)
    for side, m in SIDES.items():
        an, kn = Vector(J[side + 'Foot']), Vector(J[side + 'Leg']); d = (kn - an).normalized()
        sh = shoe_blob(side, bm_); uv_part(sh, 0.16); v2_sole(side, so)
        # a welt line of stitches round the top of the sole
        welt = []
        for i in range(36):
            a = TAU * i / 36
            welt.append(Vector((an.x + limb * 1.33 * math.sin(a), 0.0125 * H, 0.016 * H + 0.0655 * H * math.cos(a))))
        uv_tube(side + 'welt', hmat('welt' + col, tint_hex(col, 0.40), 0.7), welt, 0.0022 * H, seg=5, bone=side + 'Foot', closed=True)
        base = an - d * 0.004 * H
        top_h = high * H - an.y
        n_u, n_v = 28, 5
        verts, faces, uvs, rim = [], [], [], []
        for j in range(n_v + 1):
            t = j / n_v
            for i in range(n_u):
                a = TAU * i / n_u - math.pi
                r = limb * (1.14 + 0.16 * t)
                y = base.y + t * (top_h - tilt * H * math.cos(a))
                verts.append(Vector((base.x + r * math.sin(a), y, base.z + r * math.cos(a))))
        for j in range(n_v):
            for i in range(n_u):
                i2 = (i + 1) % n_u
                faces.append([j * n_u + i, j * n_u + i2, (j + 1) * n_u + i2, (j + 1) * n_u + i])
                uvs.append([(i / n_u, j / n_v), ((i + 1) / n_u, j / n_v), ((i + 1) / n_u, (j + 1) / n_v), (i / n_u, (j + 1) / n_v)])
        o = mesh_obj(side + 'shaft', verts, faces, bm_, uvs)
        set_weights(o, lambda p, side=side: {side + 'Leg': sm01((p.y - ankle_y) / (0.05 * H)), side + 'Foot': 1 - sm01((p.y - ankle_y) / (0.05 * H))})
        rim = verts[n_v * n_u:]
        if fur:
            path = [v + Vector((0, 0.002 * H, 0)) for v in rim]
            fur57(side + 'bootfur', path, 0.0135 * H, fur, bone=side + 'Leg', closed=True, seg=10)
        else:
            uv_tube(side + 'bootroll', hmat('roll' + col, roll or tint_hex(col, 0.25), 0.6), rim, 0.0042 * H, seg=8, bone=side + 'Leg', closed=True)
        if lace:
            lace_up(side, bvh_of(sh), hmat('lace' + lace, lace, 0.6), n=3)

# ---------------------------------------------------------------- hats and scarves
def knit_tile(col, kind='knit', size=0.12, cw=0.012, ch=0.010, res=256, stripes=None):
    P = tile_paint(size, size, res, res, col)
    if stripes:
        for (t0, t1, c2) in stripes: P.put((((P.T / size) >= t0) & ((P.T / size) < t1)).astype(float), c2)
    if kind == 'knit': P.knit(cw, ch)
    else: P.rib(cw)
    return P.save(NAME + 'knit' + col[1:] + kind + str(len(stripes or [])), 0.95)

def hat57(col, table, P=1.14, brim=0.15, pom=None, pom_r=0.26, brim_col=None, crown_kind='rib'):
    """knitted crown, a turned-up ribbed brim as its own thick fold, optional pompom"""
    r = hx * 1.2
    A = tile_paint(TAU * r, 1.6 * hy, 768, 256, col)
    if crown_kind == 'rib': A.rib(snap(TAU * r, 0.001) / 44, 0.0018)
    else: A.knit(TAU * r / 56, 0.011)
    for k in range(22):      # decrease seams towards the top
        d = np.abs(A.S - (k + 0.5) * TAU * r / 22) + np.maximum(0, (0.72 * 1.6 * hy) - (1.6 * hy - A.T))
        A.col *= (1 - 0.12 * A.cov(d - 0.0016))[..., None]
    crown = A.save(NAME + 'hatcrown', 0.95)
    # hair_cap2 UV: u = angle, v = 0 at the top -> 1 at the hairline
    hair_cap2('hat', crown, table, P=P, thick=0.012)
    bc = brim_col or tint_hex(col, -0.09)
    B_ = tile_paint(TAU * r, 0.07, 768, 128, bc); B_.rib(TAU * r / 52, 0.0022)
    B_.col *= (1 - 0.10 * B_.cov(np.abs(B_.T - 0.035) - 0.0012))[..., None]
    bm_ = B_.save(NAME + 'hatbrim', 0.95)
    N, rows = 72, [(0.00, -0.004), (0.012, 0.014), (0.30, 0.040), (0.70, 0.043), (0.95, 0.030), (1.0, 0.008)]
    verts, faces, uvs = [], [], []
    for i in range(N):
        a = -math.pi + TAU * i / N; qe = interp_line(table, a)
        for f, dp in rows:
            verts.append(hair_point(a, qe + brim * f, P + dp - 0.002))
    n = len(rows)
    for i in range(N):
        i2 = (i + 1) % N
        for j in range(n - 1):
            faces.append([i * n + j, i2 * n + j, i2 * n + j + 1, i * n + j + 1])
            uvs.append([(i / N, rows[j][0]), ((i + 1) / N, rows[j][0]), ((i + 1) / N, rows[j + 1][0]), (i / N, rows[j + 1][0])])
    o = mesh_obj('hatbrim', verts, faces, bm_, uvs); rigid(o, 'Head')
    if pom:
        puff('pompom', (hmat('pom' + NAME, pom, 0.98),), (0, fy(P + 0.14), head_c[2] - hz * 0.04), hx * pom_r, n=54, bump=0.27, squash=1.0)

def puff(name, mats, c, R, n=70, bump=0.30, squash=0.92, seg=8, rings=6):
    """a soft round puff: a ball covered in small curls"""
    c = Vector(c)
    small_ball(name, mats[0], tuple(c), (R, R * squash, R), 'Head', seg=24, rings=14)
    for i in range(n):
        q = 1 - 2 * (i + 0.5) / n; a = i * 2.399963; r = math.sqrt(1 - q * q)
        p = c + Vector((R * r * math.sin(a), R * squash * q, R * r * math.cos(a))) * 0.90
        s = R * bump * (0.9 + 0.2 * RNG.random())
        small_ball(f'{name}_{i}', mats[i % len(mats)], tuple(p), (s, s, s), 'Head', seg=seg, rings=rings)

def neck_wrap(name, material, r_tube, rx=None, rz=None, y=None, wob=0.14, twist=0, tile=0.12, dip=0.012):
    """a knitted roll once round the neck, uneven and soft, dipping at the front"""
    rx = rx or NECK_R + r_tube * 0.55; rz = rz or NECK_R * 0.95 + r_tube * 0.55; y = y or (NT - 0.008 * H)
    N = 48; ph = RNG.uniform(0, TAU, 3)
    pts, rad = [], []
    for i in range(N):
        a = -math.pi + TAU * i / N
        pts.append(Vector((rx * math.sin(a), y - dip * H * math.cos(a) + 0.004 * H * math.sin(2 * a + ph[0]), 0.006 * H + rz * math.cos(a))))
        k = 1 + wob * math.sin(3 * a + ph[1]) + wob * 0.4 * math.sin(7 * a + ph[2]) + (0.16 * math.sin(14 * a) if twist else 0)
        rad.append(r_tube * k)
    return uv_tube(name, material, pts, rad, seg=14, tile=tile, weights=lambda p: {'Spine2': 0.7, 'Neck': 0.3}, closed=True)

def scarf_end(name, material, g, path_ay, width, thick, lift=0.010, fringe=None, tile=0.12):
    pts, nors = [], []
    for (a0, y0), (a1, y1) in zip(path_ay, path_ay[1:]):
        for i in range(8):
            t = i / 8; a = a0 + (a1 - a0) * t; y = y0 + (y1 - y0) * t
            pts.append(g.pos(a, y, lift * H)); nors.append(g.normal(a, y))
    a, y = path_ay[-1]; pts.append(g.pos(a, y, lift * H)); nors.append(g.normal(a, y))
    uv_tube(name, material, pts, width, seg=12, tile=tile, weights=g.weights, normals=nors, rt=thick)
    if fringe:
        fm = hmat('fringe' + fringe, fringe, 0.95)
        end = pts[-1]; n = nors[-1]; side = Vector((0, -1, 0)).cross(n).normalized()
        for k in range(8):
            x = (k / 7 - 0.5) * 1.8 * width
            p0 = end + side * x; p1 = p0 + Vector((x * 0.10, -0.030 * H, 0)) + n * 0.002 * H
            o = tube(f'{name}fr{k}', fm, [p0, p0.lerp(p1, 0.5) + n * 0.002 * H, p1], 0.0030 * H, seg=5, bones=None)
            set_weights(o, g.weights)

def buckle(g, a, y, w, h, col='#ffd23f', r=0.0042, lift=0.006, prong=True, weights=None):
    gm = hmat('buckle' + col, col, 0.3)
    R = g.radius(a, y)
    def P_(du, dv): return g.pos(a + du * w / R, y + dv * h, lift * H)
    loop = [P_(-1, 1), P_(0, 1.06), P_(1, 1), P_(1.04, 0), P_(1, -1), P_(0, -1.06), P_(-1, -1), P_(-1.04, 0)]
    uv_tube(f'buckle{a:.2f}{y:.2f}', gm, loop, r * H, seg=8, weights=weights or g.weights, closed=True)
    if prong:
        o = tube(f'prong{a:.2f}{y:.2f}', gm, [P_(-1, 0), P_(0.0, 0) + g.normal(a, y) * r * H, P_(0.8, 0)], r * 0.8 * H, seg=6, bones=None)
        set_weights(o, weights or g.weights)

def hood(out_col, lining, fabric='felt', fur=None):
    """a hood lying on the upper back, its rim turned over to show the lining"""
    bv = front_bvh('g_coat')
    def place(u, v, extra=0.0):
        aw = 1.25 * math.sqrt(max(0.0, 1 - 0.80 * v ** 2.4))
        a = math.pi + u * aw
        y = NT + 0.004 * H - v * 0.168 * H
        bulge = 0.068 * H * math.sin(math.pi * min(1.0, v * 0.86 + 0.07)) * max(0.0, 1 - u * u) ** 0.6
        base = COAT.pos(a, min(y, NT - 0.002 * H), 0.006 * H)
        out = Vector((math.sin(a), 0, math.cos(a)))
        p = base + out * (bulge + extra)
        p.y = y - bulge * 0.15
        return p
    nu, nv = 30, 16
    def grid(name, m_, v0, v1, extra, tex_w, tex_h):
        verts, faces, uvs = [], [], []
        for j in range(nv + 1):
            v = v0 + (v1 - v0) * j / nv
            for i in range(nu + 1):
                verts.append(place(i / nu * 2 - 1, v, extra))
        n = nu + 1
        for j in range(nv):
            for i in range(nu):
                faces.append([j * n + i, (j + 1) * n + i, (j + 1) * n + i + 1, j * n + i + 1])
                uvs.append([(i / nu, 1 - j / nv), (i / nu, 1 - (j + 1) / nv), ((i + 1) / nu, 1 - (j + 1) / nv), ((i + 1) / nu, 1 - j / nv)])
        o = mesh_obj(name, verts, faces, m_, uvs)
        set_weights(o, lambda p: {'Spine2': 1.0}); return o
    w_, h_ = 2.5 * TRX, 0.15 * H
    P = tile_paint(w_, h_, 512, 384, out_col); kind_paint(P, fabric)
    P.seam(np.abs(P.S - w_ / 2), P.T, tint_hex(out_col, 0.5))
    u_ = P.S / w_ * 2 - 1; v_ = 1 - P.T / h_
    P.stitches((0.94 - np.abs(u_)) * w_ / 2, P.T, tint_hex(out_col, 0.5))
    grid('g_hood', P.save(NAME + 'hood', 0.92), 0.0, 1.0, 0.0, w_, h_)
    Q = tile_paint(w_, 0.04 * H, 256, 64, lining); Q.rib(w_ / 40)
    grid('g_hoodlining', Q.save(NAME + 'hoodlining', 0.92), 0.0, 0.24, 0.0042 * H, w_, 0.04 * H)
    rim = [place(-1, v, 0.004 * H) for v in [1 - i / 12 for i in range(13)]] + [place(1, v, 0.004 * H) for v in [i / 12 for i in range(13)]]
    top = [place(u, 0.0, 0.006 * H) for u in [1 - i / 12 * 2 for i in range(1, 12)]]
    if fur:
        fur57('hoodfur', rim, 0.0165 * H, fur, weights=lambda p: {'Spine2': 1.0}, seg=12)
    else:
        uv_tube('hoodrim', hmat('hoodrim' + lining, lining, 0.9), rim + top, 0.0055 * H, seg=8, weights=lambda p: {'Spine2': 1.0}, closed=True)

def flap_pocket(g, a, y, w, h, col, thread, fabric='felt', name='flap', flapcol=None, button=None, tilt=0.0):
    def body_(P, S, T):
        kind_paint(P, fabric)
    def flap_(P, S, T):
        kind_paint(P, fabric)
        P.col *= (1 - 0.10 * P.cov(T + h * 0.12))[..., None]
    shp = None
    patch(f'{name}{a:.2f}', g, a, y - h * 0.10, w, h, body_, col, lift=0.0045, shape='pocket', edge=thread, res=192, rings=5, seg=32)
    patch(f'{name}flap{a:.2f}', g, a, y + h * 0.40, w * 1.10, h * 0.46, flap_, flapcol or col, lift=0.0095, shape='pocket', edge=thread, res=192, rings=5, seg=32, gate=False)
    if button: btn_on(f'{name}btn{a:.2f}', g, a, y + h * 0.36, 0.0068, button, thread, holes=2, lift=0.0125)

COAT = None

# ================================================================ ep 60 spring helpers
def thigh_w(p):
    """short skirts and tunics: body above the hips, the two thighs below, so a squat or a ground sit carries the hem"""
    if p.y >= hip_y + 0.05 * H: return body_w(p)
    s = sm01((hip_y + 0.05 * H - p.y) / (0.07 * H))
    wl = sm01(0.5 + p.x / (torso_rx * 0.9))
    return {'Hips': 1 - s, 'LeftUpLeg': s * wl, 'RightUpLeg': s * (1 - wl)}

def strip_under60(bare_legs=False):
    """the lofts clothe everything: drop the hidden blobs. bare_legs keeps the pelvis (garment colour) and the skin legs."""
    names = ['top', 'Leftsleeve', 'Rightsleeve', 'Leftshorts', 'Rightshorts']
    if not bare_legs: names += ['hips', 'Leftleg', 'Rightleg']
    for n in names:
        o = OBJ(n)
        if o: bpy.data.objects.remove(o, do_unlink=True)

def short_sleeve60(side, base, tex_fn, f=0.72, end_k=1.12, k=1.0, rough=0.92, end_in=None):
    """spring sleeve: from inside the shoulder to a snug, short hem. f <= 1: fraction of the upper arm; f > 1: below the elbow.
    tex_fn(Q, hemT) paints (Q.T = metres from the wrist joint, hemT = Q.T value at the hem; hem distance up = Q.T - hemT)"""
    sh, el, wr = Vector(J[side + 'Arm']), Vector(J[side + 'ForeArm']), Vector(J[side + 'Hand'])
    d = (wr - sh).normalized(); L = (wr - sh).length; se = (el - sh).length
    lk = limb * k
    end = f * se if f <= 1.0 else se + (f - 1.0) * (L - se)
    mid = max(0.034 * H, end - 0.040 * H)
    radii = [(-0.030 * H, lk * 0.92), (-0.012 * H, lk * 1.22), (0.020 * H, lk * 1.32), (mid, lk * (end_k + 0.12)), (end, limb * end_k)]
    def w(p):
        s = (p - sh).dot(d)
        a = sm01((s + 0.005 * H) / (0.045 * H))
        b = sm01((s - se + 0.04 * H) / (0.08 * H))
        return {side + 'Shoulder': 1 - a, side + 'Arm': a * (1 - b), side + 'ForeArm': a * b}
    hemT = L - end
    return limb_loft(side + 'sleeve60', sh, wr, radii, w, lambda Q: tex_fn(Q, hemT), base, rough, na=30,
                     end_in=end_in or limb * (end_k - 0.14), res=(384, 384))

def short_leg60(side, base, tex_fn, y_top, y_bot, radii_k=(1.30, 1.24), rough=0.92, res=(256, 256)):
    """shorts leg from y_top down to y_bot (skin shows below). tex_fn(Q): Q.T = metres up from the hem"""
    hipj, knee, ankle = Vector(J[side + 'UpLeg']), Vector(J[side + 'Leg']), Vector(J[side + 'Foot'])
    p0 = Vector((hipj.x, y_top, 0.0)); pa = Vector((ankle.x, ankle.y, 0.002 * H))
    t = (y_top - y_bot) / (y_top - pa.y)
    p1 = p0 + (pa - p0) * t
    L = (p1 - p0).length
    radii = [(0.0, limb * radii_k[0] * 0.92), (L * 0.15, limb * radii_k[0]), (L, limb * radii_k[1])]
    def w(p):
        a = sm01((hip_y + 0.02 * H - p.y) / (0.06 * H))
        b = sm01((knee.y + 0.035 * H - p.y) / (0.07 * H))
        return {'Hips': 1 - a, side + 'UpLeg': a * (1 - b), side + 'Leg': a * b}
    return limb_loft(side + 'short60', p0, p1, radii, w, tex_fn, base, rough, na=28, step=0.014, start_cap=False, res=res, end_in=limb * 1.10)

def star_shape(th, inner=0.56, n=5):
    t = ((th - math.pi / 2) * n / TAU) % 1.0
    k = abs(t - 0.5) * 2
    r = inner + (1 - inner) * min(1.0, k) ** 1.5
    return (r * math.cos(th), r * math.sin(th))

def shoe60(col, sole_c='#f4f0e6', lace=None, rim=None, kind='canvas', toe=None, high=None, stripe=None):
    """low spring shoe: canvas (cotton weave) or leather, a short ankle collar, welt, optional toe bumper and laces"""
    high = high if high else (ankle_y / H + 0.030)
    P = tile_paint(0.32, 0.16, 512, 256, col)
    if kind == 'canvas': P.cotton(0.0045, 0.0003)
    else: P.leather()
    for s0 in (0.0, 0.16, 0.32):
        P.stitches(np.abs(P.S - s0) - 0.004, P.T, tint_hex(col, -0.22), mask=1.0)
    bm_ = P.save(NAME + 'shoe' + col[1:], 0.7, mirror=False)
    so = hmat('sole' + sole_c, sole_c, 0.7)
    for side, m in SIDES.items():
        an, kn = Vector(J[side + 'Foot']), Vector(J[side + 'Leg']); d = (kn - an).normalized()
        sh = shoe_blob(side, bm_); uv_part(sh, 0.16); v2_sole(side, so)
        welt = []
        for i in range(36):
            a = TAU * i / 36
            welt.append(Vector((an.x + limb * 1.33 * math.sin(a), 0.0125 * H, 0.016 * H + 0.0655 * H * math.cos(a))))
        uv_tube(side + 'welt', hmat('welt' + (stripe or sole_c), stripe or sole_c, 0.7), welt, 0.0026 * H, seg=5, bone=side + 'Foot', closed=True)
        base = an - d * 0.004 * H
        top_h = high * H - an.y
        n_u, n_v = 28, 4
        verts, faces, uvs = [], [], []
        for j in range(n_v + 1):
            t = j / n_v
            for i in range(n_u):
                a = TAU * i / n_u - math.pi
                r = limb * (1.14 + 0.10 * t)
                y = base.y + t * (top_h - 0.012 * H * math.cos(a))
                verts.append(Vector((base.x + r * math.sin(a), y, base.z + r * math.cos(a))))
        for j in range(n_v):
            for i in range(n_u):
                i2 = (i + 1) % n_u
                faces.append([j * n_u + i, j * n_u + i2, (j + 1) * n_u + i2, (j + 1) * n_u + i])
                uvs.append([(i / n_u, j / n_v), ((i + 1) / n_u, j / n_v), ((i + 1) / n_u, (j + 1) / n_v), (i / n_u, (j + 1) / n_v)])
        o = mesh_obj(side + 'shaft', verts, faces, bm_, uvs)
        set_weights(o, lambda p, side=side: {side + 'Leg': sm01((p.y - ankle_y) / (0.05 * H)), side + 'Foot': 1 - sm01((p.y - ankle_y) / (0.05 * H))})
        rim_v = verts[n_v * n_u:]
        uv_tube(side + 'shoeroll', hmat('roll' + (rim or col), rim or tint_hex(col, 0.25), 0.6), rim_v, 0.0040 * H, seg=8, bone=side + 'Leg', closed=True)
        if toe:
            ball(side + 'toecap', hmat('toe' + toe, toe, 0.55), (an.x, ankle_y * 0.50, 0.054 * H), (limb * 1.14, ankle_y * 0.46, 0.031 * H), side + 'Foot')
        if lace:
            lace_up(side, bvh_of(sh), hmat('lace' + lace, lace, 0.6), n=3)

def sandals60(col, strap_col, sole_c=None):
    """open sandal: bare foot (skin), thick coloured sole, two instep straps and an ankle strap"""
    so = hmat('sole' + (sole_c or col), sole_c or col, 0.7)
    sm = hmat('strap' + strap_col, strap_col, 0.6)
    for side, m in SIDES.items():
        an = Vector(J[side + 'Foot'])
        sh = shoe_blob(side, skin_m); v2_sole(side, so)
        bv_ = bvh_of(sh); ax = an.x
        for k, zc in enumerate((0.004 * H, 0.034 * H)):
            pts = []
            for i in range(9):
                t = i / 8; x = ax + limb * (1.0 - 2.0 * t)
                h = hit(bv_, Vector((x, H, zc)), Vector((0, -1, 0)))
                pts.append((h[0] + h[1] * 0.0030 * H) if h else Vector((x, 0.05 * H, zc)))
            tube(side + f'strap{k}', sm, pts, 0.0060 * H, seg=6, bones=(side + 'Foot',))
        torus(side + 'anklestrap', sm, (an.x, an.y + 0.020 * H, an.z), limb * 1.12, 0.0042 * H, (0, 1, 0), n=20, m=6, bones=(side + 'Leg',))
        small_ball(side + 'sandalbuckle', hmat('sbuckle', '#fff8dc', 0.4), (an.x + limb * 1.12, an.y + 0.020 * H, an.z), (0.006 * H, 0.006 * H, 0.005 * H), side + 'Leg', seg=10, rings=7)

def floral(P, base_cols, cellw, cellh, R, seed=0, leaf='#5aa55d', centre='#ffd23f'):
    """a small-flower print covering the whole paint (five round petals, a leaf pair, staggered rows); P.S, P.T in metres"""
    S, T = P.S, P.T
    row = np.floor(T / cellh); off = (row % 2) * cellw * 0.5
    cs = np.floor((S + off) / cellw)
    u = (S + off) - (cs + 0.5) * cellw; v = T - (row + 0.5) * cellh
    hsh = (np.floor(np.abs(np.sin(cs * 12.9898 + row * 78.233 + seed) * 43758.5453)) % len(base_cols)).astype(int)
    th = np.arctan2(v, u); r = np.hypot(u, v)
    lf = np.hypot(u - R * 1.25, (v + R * 0.55) * 1.8) - R * 0.55
    lf2 = np.hypot(u + R * 1.25, (v + R * 0.55) * 1.8) - R * 0.55
    P.put(P.cov(np.minimum(lf, lf2)), leaf, 0.0003)
    d = r - R * (0.58 + 0.42 * np.abs(np.cos(2.5 * th)) ** 0.7)
    for i, c in enumerate(base_cols):
        P.put(P.cov(d) * (hsh == i), c, 0.0006)
    P.put(P.cov(r - R * 0.26), centre, 0.0008)

# ================================================================ PIP: red pinafore with a white star pocket over a white tee, yellow sandals
def outfit_pip():
    global COAT
    common_skin_parts(); bv = body_bvh()
    red, dkred, white, yellow, thread = '#e03a3c', '#b82a30', '#fbf7ee', '#f6c31c', '#fbf3df'
    y_w = WAIST
    ysk = y_w + 0.030 * H                     # waist seam of the pinafore
    hem = hip_y - 0.60 * (hip_y - knee_y)     # mid thigh
    # ---- white tee
    tee = Loft('tee', NT, y_w - 0.02 * H, coat_keys(y_w - 0.02 * H, 1.0, 1.0, 1.0), bvh=bv, na=72, top_fn=neck_fn(), drape=0, folds=0.010, waves=(5, 8, 11))
    P = tee.paint(768, 512, white); P.cotton(0.0050, 0.0004)
    tee.fold_shade(P)
    tee.mesh(P.save(NAME + 'tee', 0.9), neck=NECK_R)
    nb = Loft('crew', NT + 0.006 * H, NT - 0.022 * H, [(NT, NECK_R, NECK_R), (NT - 0.03 * H, NECK_R, NECK_R)], over=[tee], lift=0.0048, na=72, top_fn=neck_fn(NT + 0.006 * H), hem_fn=lambda a: NT - 0.020 * H - 0.009 * H * np.cos(a), rows=5, dil=1)
    Q = nb.paint(512, 64, red); Q.rib(TAU * nb.ref_r / 54, 0.0016)
    nb.mesh(Q.save(NAME + 'crew', 0.95), neck=NECK_R, facing=0.006, thick=0.003)
    # ---- pinafore skirt, weighted to the thighs
    skirt = COAT = Loft('pina', ysk, hem, [(ysk, TRX * 0.98, TRX * 0.80), (hip_y + 0.02 * H, TRX * 1.14, TRX * 0.96), (hem, TRX * 1.34, TRX * 1.12)],
                        bvh=bv, over=[tee], lift=0.007, na=84, folds=0.040, waves=(6, 9, 13), back_drop=0.008 * H, weights=thigh_w, hang=ysk,
                        gathers=0.006, gather_n=26, top_fn=lambda a: ysk - 0.006 * H * np.cos(a))
    P = skirt.paint(1024, 512, red); P.cotton(0.0050, 0.00035)
    hh = P.T - P.g['HEM']
    P.put(P.cov(np.abs(hh - 0.030 * H) - 0.0050 * H), white)
    P.stitches(np.abs(hh - 0.030 * H) - 0.0060 * H, P.S, dkred, width=0.0012)
    P.stitches(hh - 0.010 * H, P.S, white)
    top_d = P.g['TOP'] - P.T
    P.seam(np.abs(top_d - 0.020 * H), P.S, dkred, stitch=False)
    P.stitches(top_d - 0.008 * H, P.S, white)
    for a_ in (1.6, -1.6, math.pi): P.seam(np.abs(P.S - a_ * skirt.ref_r), P.T, dkred, stitch=False)
    skirt.fold_shade(P)
    skirt.mesh(P.save(NAME + 'pina', 0.92), facing=0.02, thick=0.0050)
    # ---- bib and straps
    y_t = chest_y + 0.012 * H; y_wb = ysk - 0.015 * H
    half = lambda y: TRX * (0.74 + (0.58 - 0.74) * sm01((y - y_wb) / (y_t - y_wb)))
    bib = Loft('bib', y_t, y_wb, [(y_wb, 0.01, 0.01), (y_t, 0.01, 0.01)], over=[tee, skirt], lift=0.008, na=24,
               arange=lambda y: (-half(y) / (TRX * 0.92), half(y) / (TRX * 0.92)), rows=18, dil=3, drape=0)
    P = bib.paint(512, 384, red); P.cotton(0.0050, 0.00035)
    top_d = P.g['TOP'] - P.T
    hw = np.array([half(y) / (TRX * 0.92) for y in np.linspace(y_wb, y_t, 64)])
    edge_d = (np.interp(P.T, np.linspace(y_wb, y_t, 64), hw) - np.abs(P.g['A'])) * bib.ref_r
    for d_, along in ((top_d, P.S), (edge_d, P.T)):
        P.stitches(d_ - 0.007 * H, along, white); P.seam(np.abs(d_ - 0.0015 * H), along, dkred, stitch=False)
    bib_m = P.save(NAME + 'bib', 0.92)
    def star_p(Q, S, T):
        Q.cotton(0.0050, 0.00035)
        Q.stitches(np.hypot(S, T) - 0.020 * H, np.arctan2(S, T) * 0.020 * H, '#f2b8b8', dash=0.005, gap=0.004, width=0.0012)
    patch('starpocket', bib, 0.0, y_wb + (y_t - y_wb) * 0.50, 0.100 * H, 0.100 * H, star_p, white, lift=0.006, shape=star_shape, edge=red, res=256)
    bib.mesh(bib_m, facing=0.01, thick=0.004)
    Q = tile_paint(0.12, 0.05, 256, 128, red); Q.cotton(0.0050, 0.00035)
    for t0 in (0.008, 0.042): Q.stitches(np.abs(Q.T - t0), Q.S, white)
    sm_ = Q.save(NAME + 'strap', 0.9)
    surf = bvh_of(OBJ('g_tee'))
    xs = half(y_t) * 0.80
    for sg in (-1, 1):
        pts, nors = [], []
        a_top = sg * (half(y_t) * 0.78 / (TRX * 0.92))
        for i in range(5):
            y = y_t - 0.012 * H + (NT - 0.050 * H - y_t) * i / 4
            p = bib.pos(a_top, min(y, y_t - 0.004 * H), 0.004 * H) if i == 0 else tee.pos(a_top, y, 0.007 * H)
            pts.append(p); nors.append(tee.normal(a_top, y))
        for i in range(1, 8):    # over the top of the shoulder
            z = pts[4].z + (-0.55 * TRX - pts[4].z) * i / 7
            x = sg * xs * 1.06
            h_ = hit(surf, Vector((x, 2.5 * H, z)), Vector((0, -1, 0)))
            if h_: pts.append(h_[0] + h_[1] * 0.007 * H); nors.append(h_[1])
        a0 = math.pi - sg * 0.62; a1 = math.pi + sg * 0.55
        y0 = NT - 0.075 * H; y1 = ysk - 0.012 * H
        for i in range(10):
            t = i / 9; a = a0 + (a1 - a0) * t; y = y0 + (y1 - y0) * t
            pts.append(tee.pos(a, y, (0.008 + 0.004 * (sg > 0) * math.sin(math.pi * t)) * H)); nors.append(tee.normal(a, y))
        uv_tube(f'g_strap{sg}', sm_, pts, 0.017 * H, seg=10, tile=0.12, normals=nors, rt=0.0038 * H)
        button57v2(f'bibbtn{sg}', bib.pos(a_top * 0.97, y_t - 0.034 * H, 0.008 * H), bib.normal(a_top, y_t - 0.034 * H), 0.010 * H, yellow, '#8a5a34', holes=2, weights=body_w)
    # ---- short snug tee sleeves
    for side in SIDES:
        def tex(Q, hemT):
            Q.cotton(0.0050, 0.0004)
            hd = Q.T - hemT
            Q.stitches(hd - 0.010 * H, Q.S, '#d9d4c8'); Q.seam(np.abs(hd - 0.0035 * H), Q.S, '#e9e4d8', stitch=False)
        short_sleeve60(side, white, tex, f=0.72, end_k=1.10)
    strip_under60(bare_legs=True); hands()
    sandals60(yellow, '#f0a23a', sole_c=yellow)
    hm, hl, hd = hair_cols('pi')
    table = [(0.0, 0.66), (0.62, 0.52), (1.30, 0.02), (2.0, -0.40), (2.6, -0.62), (math.pi, -0.68)]
    hair_cap2('hair', hm, table, P=1.05)
    hair_locks([(0.0, 0.56), (0.62, 0.46), (1.30, 0.10), (math.pi, -0.3)], 22, hx * 0.14, (hm, hl, hd), bend_fn=lambda a: 0.30 if a >= 0 else -0.30, qe_jit=0.01)
    T_ = tile_paint(0.10, 0.05, 256, 128, red); T_.rib(0.010)
    tie = T_.save(NAME + 'tie', 0.9)
    for sg in (-1, 1):
        puff(f'bun{sg}', (hm, hl, hd), (sg * hx * 0.80, fy(1.04), head_c[2] - hz * 0.14), hx * 0.40, n=64)
        c = Vector((sg * hx * 0.62, fy(0.80), head_c[2] - hz * 0.11))
        a_, e1, e2 = axis_frame((sg * 0.62, 0.78, -0.05))
        ring = [c + (e1 * math.cos(TAU * i / 24) + e2 * math.sin(TAU * i / 24)) * hx * 0.25 for i in range(24)]
        uv_tube(f'bunTie{sg}', tie, ring, hx * 0.062, seg=10, tile=0.05, bone='Head', closed=True)

# ================================================================ TEO: green cord dungaree shorts with knee patches, yellow striped tee, orange canvas shoes
def outfit_teo():
    global COAT
    common_skin_parts(); bv = body_bvh()
    yellow, stripe, cream = '#f9dc7a', '#f0a23a', '#fbf3df'
    green, lgreen, thread = '#3f9e4a', '#57b85c', '#fbf3df'
    ytop_tr = hip_y + 0.092 * H
    j = COAT = Loft('jumper', NT, hip_y + 0.035 * H, coat_keys(hip_y + 0.035 * H, 1.02, 1.02, 1.0), bvh=bv, na=60, folds=0.014, waves=(5, 8, 11), top_fn=neck_fn(), drape=0.3)
    P = j.paint(1024, 512, yellow)
    per = 0.050
    P.put(P.cov(np.abs((P.T - hip_y) % per - per / 2) - 0.010), stripe)
    P.cotton(0.0052, 0.0004)
    for a_ in (1.6, -1.6): P.seam(np.abs(P.S - a_ * j.ref_r), P.T, cream, stitch=False)
    j.fold_shade(P); j.mesh(P.save(NAME + 'jumper', 0.92), neck=NECK_R)
    nb = Loft('crew', NT + 0.006 * H, NT - 0.022 * H, [(NT, NECK_R, NECK_R), (NT - 0.03 * H, NECK_R, NECK_R)], over=[j], lift=0.0048, na=72, top_fn=neck_fn(NT + 0.006 * H), hem_fn=lambda a: NT - 0.020 * H - 0.009 * H * np.cos(a), rows=5, dil=1)
    Q = nb.paint(512, 64, stripe); Q.rib(TAU * nb.ref_r / 54, 0.0016)
    nb.mesh(Q.save(NAME + 'crew', 0.95), neck=NECK_R, facing=0.006, thick=0.003)
    seat = Loft('seat', ytop_tr, hip_y - 0.035 * H, [(ytop_tr, TRX * 0.9, TRX * 0.7), (hip_y + 0.02 * H, TRX * 1.08, TRX * 0.86), (hip_y - 0.04 * H, TRX * 1.02, TRX * 0.74)],
                bvh=bv, over=[j], lift=0.007, na=60, folds=0.010, waves=(4, 7, 9), rows=14, drape=0.2,
                top_fn=lambda a: ytop_tr - 0.007 * H * np.cos(a), hem_fn=lambda a: hip_y - 0.035 * H - 0.008 * H * np.cos(a))
    P = seat.paint(1024, 256, green); P.cord(TAU * seat.ref_r / 72)
    hh = P.T - P.g['HEM']; P.seam(np.abs(P.S), P.T, thread); P.seam(np.abs(np.abs(P.S) - math.pi * seat.ref_r), P.T, thread)
    top_d = P.g['TOP'] - P.T
    P.seam(np.abs(top_d - 0.022 * H), P.S, thread)
    P.stitches(top_d - 0.006 * H, P.S, thread)
    seat.fold_shade(P)
    seat.mesh(P.save(NAME + 'seat', 0.9), facing=0.012)
    y_bot = knee_y + 0.018 * H
    for side, m in SIDES.items():
        def lt(Q, side=side):
            Q.cord(TAU * Q.r_ref / 30)
            Q.seam(np.abs(np.abs(Q.S) - math.pi * Q.r_ref * 0.5), Q.T, thread)
            ky = 0.044 * H                       # the knee patch sits just above the hem, on the front of the leg
            q = np.sqrt((Q.S / (0.046 * H)) ** 2 + ((Q.T - ky) / (0.036 * H)) ** 2)
            Q.put(Q.cov((q - 1) * 0.036 * H), lgreen, 0.0009)
            Q.stitches((q - 0.80) * 0.036 * H, np.arctan2(Q.S, Q.T - ky) * 0.040 * H, thread, dash=0.006, gap=0.004)
            Q.stitches(Q.T - 0.014 * H, Q.S, thread)
        short_leg60(side, green, lt, hip_y + 0.005 * H, y_bot, radii_k=(1.46, 1.36), res=(384, 256))
    y_w = ytop_tr - 0.020 * H; y_t = chest_y + 0.012 * H
    half = lambda y: TRX * (0.72 + (0.54 - 0.72) * sm01((y - y_w) / (y_t - y_w)))
    bib = Loft('bib', y_t, y_w, [(y_w, 0.01, 0.01), (y_t, 0.01, 0.01)], over=[j, seat], lift=0.008, na=24,
               arange=lambda y: (-half(y) / (TRX * 0.92), half(y) / (TRX * 0.92)), rows=18, dil=3, drape=0)
    P = bib.paint(512, 384, green); P.cord(0.0095)
    top_d = P.g['TOP'] - P.T
    hw = np.array([half(y) / (TRX * 0.92) for y in np.linspace(y_w, y_t, 64)])
    edge_d = (np.interp(P.T, np.linspace(y_w, y_t, 64), hw) - np.abs(P.g['A'])) * bib.ref_r
    for d_, along in ((top_d, P.S), (edge_d, P.T)):
        P.stitches(d_ - 0.007 * H, along, thread); P.stitches(d_ - 0.015 * H, along, thread)
    bib_m = P.save(NAME + 'bib', 0.9)
    pk_y = y_w + (y_t - y_w) * 0.52
    def cookie(Q, S, T):
        Q.cord(0.0085)
        r = 0.026 * H
        q = np.hypot(S, T + 0.008 * H)
        Q.put(Q.cov(q - r), '#f5c35a', 0.0016)
        Q.stitches(q - r, np.arctan2(S, T + 0.008 * H) * r, '#fbf3df', dash=0.0045, gap=0.0025, width=0.0012)
        Q.put(Q.cov(np.abs(T - 0.030 * H) - 0.0050 * H), green, 0.0006)
        Q.stitches(np.abs(T - 0.022 * H), S, thread)
    patch('bibpocket', bib, 0.0, pk_y - 0.010 * H, 0.105 * H, 0.082 * H, cookie, lgreen, lift=0.005, shape='pocket', edge=thread, res=256)
    bib.mesh(bib_m, facing=0.01, thick=0.004)
    Q = tile_paint(0.12, 0.05, 256, 128, green); Q.cord(0.0085)
    for t0 in (0.008, 0.042): Q.stitches(np.abs(Q.T - t0), Q.S, thread)
    sm_ = Q.save(NAME + 'strap', 0.9)
    surf = bvh_of(OBJ('g_jumper'))
    xs = half(y_t) * 0.80
    for sg in (-1, 1):
        pts, nors = [], []
        a_top = sg * (half(y_t) * 0.78 / (TRX * 0.92))
        for i in range(5):
            y = y_t - 0.012 * H + (NT - 0.050 * H - y_t) * i / 4
            p = bib.pos(a_top, min(y, y_t - 0.004 * H), 0.004 * H) if i == 0 else j.pos(a_top, y, 0.007 * H)
            pts.append(p); nors.append(j.normal(a_top, y))
        for i in range(1, 8):    # over the top of the shoulder
            z = pts[4].z + (-0.55 * TRX - pts[4].z) * i / 7
            x = sg * xs * (1.06)
            h_ = hit(surf, Vector((x, 2.5 * H, z)), Vector((0, -1, 0)))
            if h_: pts.append(h_[0] + h_[1] * 0.007 * H); nors.append(h_[1])
        a0 = math.pi - sg * 0.62; a1 = math.pi + sg * 0.55
        y0 = NT - 0.075 * H; y1 = ytop_tr - 0.012 * H
        for i in range(10):
            t = i / 9; a = a0 + (a1 - a0) * t; y = y0 + (y1 - y0) * t
            pts.append(j.pos(a, y, (0.008 + 0.004 * (sg > 0) * math.sin(math.pi * t)) * H)); nors.append(j.normal(a, y))
        uv_tube(f'g_strap{sg}', sm_, pts, 0.017 * H, seg=10, tile=0.12, normals=nors, rt=0.0038 * H)
        buckle(bib, a_top * 0.97, y_t - 0.020 * H, 0.015 * H, 0.012 * H, r=0.0040, lift=0.012)
        button57v2(f'bibbtn{sg}', bib.pos(a_top * 0.97, y_t - 0.040 * H, 0.008 * H), bib.normal(a_top, y_t - 0.040 * H), 0.010 * H, '#ffd23f', '#8a5a34', holes=2, weights=body_w)
    for side in SIDES:
        def tex(Q, hemT):
            hd = Q.T - hemT
            Q.put(Q.cov(np.abs((Q.T) % 0.050 - 0.025) - 0.010), stripe)
            Q.cotton(0.0052, 0.0004)
            Q.stitches(hd - 0.010 * H, Q.S, '#d8a24a')
        short_sleeve60(side, yellow, tex, f=0.74, end_k=1.12)
    strip_under60(bare_legs=True); hands()
    shoe60('#f5871f', sole_c='#fbf3df', lace='#fbf3df', rim='#fbf3df', toe='#fbf3df', stripe='#fbf3df')
    hm, hl, hd = hair_cols('te')
    under = [(0.0, 0.62), (0.62, 0.52), (1.30, 0.06), (2.0, -0.36), (2.6, -0.56), (math.pi, -0.62)]
    hair_cap2('hair', hm, under, P=1.045)
    n = 230
    for i in range(n):
        q = 1 - 1.75 * (i + 0.5) / n; a = ((i * 2.399963 + math.pi) % math.tau) - math.pi
        if q < interp_lin(under, a) + 0.02: continue
        small_ball(f'curl{i}', (hm, hl, hd)[i % 3], tuple(hair_point(a, q, 1.075)), (hx * 0.12,) * 3, 'Head', seg=8, rings=6)
    for i, (a, q, r) in enumerate(((-0.62, 0.55, 0.12), (-0.40, 0.50, 0.10), (-0.24, 0.57, 0.12), (-0.04, 0.52, 0.11), (0.15, 0.58, 0.12), (0.31, 0.49, 0.09), (0.45, 0.56, 0.11), (0.64, 0.53, 0.12))):
        small_ball(f'fringe{i}', (hm, hl, hd)[i % 3], tuple(hair_point(a, q, 1.07)), (hx * r * 0.85,) * 3, 'Head', seg=10, rings=7)
# ================================================================ AMA: teal tunic dress with short snug sleeves over lilac leggings
def outfit_ama():
    global COAT
    common_skin_parts(); bv = body_bvh()
    teal, dark, lilac, thread, white, coral = '#13908c', '#0d6f6d', '#b893e6', '#f4ead2', '#fbf7ee', '#f2867c'
    hem = hip_y - 0.66 * (hip_y - knee_y)     # mid thigh
    g = COAT = Loft('tunic', NT, hem, coat_keys(hem, 1.00, 1.12, 1.24, rzk=0.80), bvh=bv, na=72, folds=0.038, waves=(5, 8, 12), back_drop=0.010 * H, top_fn=neck_fn(), weights=thigh_w_back, hang=WAIST)
    P = g.paint(1024, 512, teal); P.cotton(0.0052, 0.0004); R = g.ref_r
    hh = P.T - P.g['HEM']
    P.put(P.cov(np.abs(hh - 0.034 * H) - 0.0075 * H), lilac)               # hem band
    T0 = P.T; P.T = hh
    rep = TAU * R / 28
    P.cross(DIAMOND5, 0.0, 0.052 * H, 0.0042 * H, white, rep=rep)
    P.T = T0
    P.stitches(hh - 0.012 * H, P.S, thread); P.stitches(hh - 0.0225 * H, P.S, thread)
    P.seam(np.abs(P.S + 0.0), P.T, thread, stitch=False)
    for a_ in (1.55, -1.55, math.pi): P.seam(np.abs(P.S - a_ * R), P.T, thread, stitch=False)
    g.fold_shade(P)
    m = P.save(NAME + 'tunic', 0.9)
    def pk(Q, S, T):
        Q.cotton(0.0052, 0.0004)
        Q.put(Q.cov(np.abs(T - 0.026 * H) - 0.0055 * H), lilac)
        Q.disc(0.0, -0.006 * H, 0.0070 * H, 0.0070 * H, white, 0.0010)
        Q.disc(0.0, -0.006 * H, 0.0030 * H, 0.0030 * H, '#ffd23f', 0.0014)
    for sg in (-1, 1): patch(f'pocket{sg}', g, sg * 0.70, hip_y + 0.004 * H, 0.086 * H, 0.074 * H, pk, dark, lift=0.0055, shape='pocket', edge=thread, res=192)
    for k, y in enumerate((NT - 0.040 * H, NT - 0.075 * H, NT - 0.110 * H)):
        btn_on(f'btn{k}', g, 0.0, y, 0.0105, lilac, thread, holes=2, lift=0.0045)
    g.mesh(m, neck=NECK_R, thick=0.0052)
    yoke_hem = lambda a: NT - 0.050 * H - 0.034 * H * np.cos(a) ** 2
    yk = Loft('yoke', NT + 0.002 * H, NT - 0.09 * H, [(NT, NECK_R, NECK_R), (NT - 0.12 * H, NECK_R, NECK_R)], over=[g], lift=0.0075, na=72, top_fn=neck_fn(NT + 0.002 * H), hem_fn=yoke_hem, dil=1)
    Q = yk.paint(768, 256, lilac); Q.cotton(0.0052, 0.0004)
    hh = Q.T - Q.g['HEM']
    Q.col *= (1 - 0.10 * Q.cov(hh - 0.004 * H))[..., None]
    Q.stitches(hh - 0.010 * H, Q.S, thread)
    for i in range(7):      # a little white daisy dot row along the yoke edge
        pass
    Q.vline(0.0, thread, stitch=False)
    yk.mesh(Q.save(NAME + 'yoke', 0.9), neck=NECK_R, facing=0.012, thick=0.004)
    for side in SIDES:
        def tex(Q, hemT):
            Q.cotton(0.0052, 0.0004)
            hd = Q.T - hemT
            Q.put(Q.cov(hd - 0.022 * H), lilac); Q.stitches(hd - 0.010 * H, Q.S, thread)
        short_sleeve60(side, teal, tex, f=0.72, end_k=1.10)
        def tt(Q): Q.rib(TAU * Q.r_ref / 30, 0.0011)
        leg57(side, lilac, tt, hip_y - 0.02 * H, radii_k=(1.18, 1.03, 0.92))
    strip_under60(bare_legs=False); hands()
    shoe60(coral, sole_c='#fbf3df', lace='#fbf3df', rim='#fbf3df', toe='#fbf3df', stripe='#fbf3df')
    hm, hl, hd = hair_cols('am')
    table = [(0.0, 0.66), (0.62, 0.48), (1.30, -0.10), (2.0, -0.45), (2.6, -0.64), (math.pi, -0.68)]
    hair_cap2('hair', hm, table, P=1.055)
    for sg in (-1, 1):
        lock(f'part{sg}', hl, sg * 0.05, 0.80, 0.02, hx * 0.15, P=1.052, bend=sg * 1.15, K=10)
        lock(f'part2{sg}', hd, sg * 0.03, 0.92, 0.30, hx * 0.14, P=1.050, bend=sg * 1.30, K=10)
    bow = hmat('bowAm', '#ffd23f', 0.5)
    def w_(p):
        k = sm01((p.y - (neck_y - 0.03 * H)) / (0.12 * H))
        return {'Head': k, 'Spine2': 1 - k}
    for sg in (-1, 1):
        ye = neck_y - 0.130 * H
        end = g.pos(sg * 0.98, ye, 0.030 * H)
        way = [Vector((sg * hx * 0.90, fy(-0.22), head_c[2] - hz * 0.14)), Vector((sg * hx * 1.06, fy(-0.72), head_c[2] + hz * 0.02)),
               Vector((sg * shoulder_x * 1.10, neck_y - 0.030 * H, max(torso_rx * 0.80, end.z - 0.02 * H))), end]
        L = [(way[i + 1] - way[i]).length for i in range(3)]; total = sum(L); step = hx * 0.135; nb = max(8, int(total / step) + 1)
        for k in range(nb):
            s = total * k / (nb - 1); i = 0
            while i < 2 and s > L[i]: s -= L[i]; i += 1
            p = way[i].lerp(way[i + 1], min(1.0, s / L[i]))
            off_ = Vector((0.045 * hx * (1 if k % 2 else -1), 0, 0)); r = hx * (0.19 + (0.135 - 0.19) * k / (nb - 1))
            o = small_ball(f'braid{sg}_{k}', (hm, hl, hm, hd)[k % 4], tuple(p + off_), (r * 0.92, r * 0.78, r * 0.80), 'Head', seg=12, rings=8, tilt=30 if k % 2 else -30)
            set_weights(o, w_)
        tip = end + Vector((0, -hx * 0.19, 0.002 * H))
        for k in range(3):
            small_ball(f'tipt{sg}_{k}', hm, tuple(tip + Vector(((k - 1) * hx * 0.07, -hy * 0.10, 0))), (hx * 0.075, hy * 0.17, hz * 0.075), 'Spine2', seg=10, rings=7, tilt=(k - 1) * 18)
        make_bow(f'bow{sg}', bow, end.x, end.y - hx * 0.11, end.z + hx * 0.15, 0.72, bone='Spine2')
# ================================================================ NICO: sky-blue short-sleeve buttoned shirt, navy shorts, white canvas shoes
def outfit_nico():
    global COAT
    common_skin_parts(); bv = body_bvh()
    sky, sky2, navy, navy2, thread = '#5db4ee', '#8ccaf4', '#2c3f78', '#3b5294', '#eaf6ff'
    ytop_tr = hip_y + 0.060 * H
    seat = Loft('seat', ytop_tr, hip_y - 0.035 * H, [(ytop_tr, TRX * 0.96, TRX * 0.76), (hip_y + 0.02 * H, TRX * 1.10, TRX * 0.88), (hip_y - 0.04 * H, TRX * 1.04, TRX * 0.76)],
                bvh=bv, lift=0.007, na=60, folds=0.008, waves=(4, 7, 9), rows=14, drape=0.2,
                top_fn=lambda a: ytop_tr - 0.007 * H * np.cos(a), hem_fn=lambda a: hip_y - 0.035 * H - 0.008 * H * np.cos(a))
    P = seat.paint(1024, 256, navy); P.twill(0.0065, 0.0004)
    P.seam(np.abs(P.S), P.T, thread, stitch=False)
    seat.fold_shade(P); seat.mesh(P.save(NAME + 'seat', 0.88), facing=0.012)
    y_bot = knee_y + 0.075 * H
    for side, m in SIDES.items():
        def lt(Q, side=side):
            Q.twill(0.0065, 0.0004)
            Q.seam(np.abs(np.abs(Q.S) - math.pi * Q.r_ref * 0.5), Q.T, '#5c70b0')
            Q.stitches(Q.T - 0.014 * H, Q.S, '#9aaad8')
            Q.seam(np.abs(Q.T - 0.020 * H), Q.S, navy2, stitch=False)
        short_leg60(side, navy, lt, hip_y + 0.005 * H, y_bot, radii_k=(1.38, 1.30), res=(384, 256))
    hem = hip_y + 0.030 * H
    g = COAT = Loft('shirt', NT, hem, coat_keys(hem, 1.06, 1.10, 1.14, rzk=0.90), bvh=bv, over=[seat], lift=0.007, na=72, folds=0.030, waves=(5, 7, 11), back_drop=0.010 * H, top_fn=neck_fn())
    P = g.paint(1024, 512, sky); P.cotton(0.0050, 0.00040); R = g.ref_r
    P.put(P.cov(np.abs(P.S) - 0.0185 * H), sky2)                 # button placket
    for x_ in (-0.0185 * H, 0.0185 * H): P.stitches(np.abs(P.S - x_), P.T, thread, width=0.0011)
    for a_ in (1.55, -1.55, math.pi): P.seam(np.abs(P.S - a_ * R), P.T, thread, stitch=False)
    g.fold_shade(P); hem_stitch(P, thread, at=0.012)
    m = P.save(NAME + 'shirt', 0.9)
    def pocket(Q, S, T):
        Q.cotton(0.0050, 0.00040)
        Q.put(Q.cov(np.abs(T - 0.026 * H) - 0.0050 * H), sky2)
        Q.stitches(np.abs(T - 0.020 * H), S, thread)
        d = star_sdf(S, T, 0.0, -0.006 * H, 0.020 * H, inner=0.55)
        Q.put(Q.cov(d), '#ffd23f', 0.0010)
    patch('chestpocket', g, 0.56, chest_y - 0.026 * H, 0.074 * H, 0.074 * H, pocket, sky, lift=0.005, shape='pocket', edge=thread, res=192)
    for k, y in enumerate([NT - 0.034 * H - k_ * (NT - 0.034 * H - (hip_y + 0.0 * H)) / 4 for k_ in range(5)]):
        btn_on(f'btn{k}', g, 0.0, y, 0.0105, '#fbf7ee', '#9aaad8', holes=2, lift=0.0045)
    g.mesh(m, neck=NECK_R, thick=0.0050)
    # camp collar with two soft points
    col = Loft('collar', NT + 0.004 * H, NT - 0.050 * H, [(NT, NECK_R, NECK_R), (NT - 0.05 * H, NECK_R, NECK_R)], over=[g], lift=0.007, na=96, top_fn=neck_fn(NT + 0.004 * H),
               hem_fn=lambda a: NT - 0.030 * H - 0.009 * H * np.cos(a) - 0.020 * H * np.exp(-((np.abs(a) - 0.30) / 0.17) ** 2) + 0.030 * H * np.exp(-(a / 0.075) ** 2), rows=8, dil=1)
    Q = col.paint(768, 128, sky2); Q.cotton(0.0050, 0.0004)
    hh = Q.T - Q.g['HEM']; Q.stitches(hh - 0.007 * H, Q.S, thread, width=0.0012)
    col.mesh(Q.save(NAME + 'collar', 0.9), neck=NECK_R, facing=0.008, thick=0.004)
    for side in SIDES:
        def tex(Q, hemT):
            Q.cotton(0.0050, 0.00040)
            hd = Q.T - hemT
            Q.stitches(hd - 0.010 * H, Q.S, thread); Q.seam(np.abs(hd - 0.0035 * H), Q.S, sky2, stitch=False)
        short_sleeve60(side, sky, tex, f=0.72, end_k=1.10)
    strip_under60(bare_legs=True); hands()
    shoe60('#f7f5ef', sole_c='#fbfaf4', lace='#ffffff', rim='#e6edf7', toe='#ffffff', stripe='#2c3f78')
    hm, hl, hd = hair_cols('ni')
    table = [(0.0, 0.60), (0.62, 0.50), (1.30, -0.02), (2.0, -0.42), (2.6, -0.62), (math.pi, -0.66)]
    hair_cap2('hair', hm, table, P=1.045)
    hair_locks(table, 30, hx * 0.12, (hm, hl, hd), bend_fn=lambda a: 0.2, qe_jit=0.01, q0=(0.58, 0.66))
    for k, (a0, q0, qe, bend) in enumerate(((-0.95, 0.66, 0.30, 0.50), (-0.66, 0.69, 0.40, 0.62), (-0.42, 0.70, 0.44, 0.68), (-0.20, 0.70, 0.46, 0.66), (0.02, 0.69, 0.48, 0.62), (0.30, 0.68, 0.48, 0.55))):
        lock(f'sweep{k}', (hm, hl, hd)[k % 3], a0, q0, qe, hx * 0.17, P=1.085, bend=bend, K=10)
    v2_glasses(hmat('glasses', '#3d5a9e', 0.3))
def outfit_granny():
    global COAT
    common_skin_parts(); bv = body_bvh()
    lav, lrib, plum, white, red, green, thread = '#b9a0e0', '#9c80cc', '#7d4f78', '#fbfaf5', '#d8323c', '#3f9e4a', '#f4ead2'
    y_w = WAIST
    hemy = knee_y - 0.45 * (knee_y - ankle_y)      # calf length
    cream, pink, gold, blue = '#fbf1dc', '#e8788c', '#f5c542', '#7ab0e4'
    skirt = Loft('skirt', y_w + 0.012 * H, hemy,
                 [(y_w + 0.012 * H, TRX * 0.90, TRX * 0.74), (y_w - 0.05 * H, TRX * 1.10, TRX * 0.96), (hip_y - 0.02 * H, TRX * 1.24, TRX * 1.08), (hemy, TRX * 1.42, TRX * 1.28)],
                 bvh=bv, na=84, folds=0.075, waves=(7, 10, 15), back_drop=0.014 * H, gathers=0.007, gather_n=30, weights=skirt_w, hang=y_w - 0.02 * H)
    blouse = Loft('blouse', NT, y_w - 0.02 * H, coat_keys(y_w - 0.02 * H, 1.0, 1.0, 1.0), bvh=bv, na=72, top_fn=neck_fn(), drape=0)
    def gap(y):
        keys = [(hip_y - 0.05 * H, 0.70), (y_w - 0.03 * H, 0.54), (chest_y, 0.44), (NT + 0.02 * H, 0.20)]
        g_ = float(np.interp(y, [k[0] for k in keys], [k[1] for k in keys]))
        return g_
    card = COAT = Loft('cardigan', NT, hip_y - 0.035 * H, coat_keys(hip_y - 0.035 * H, 1.10, 1.30, 1.36, rzk=0.88), bvh=bv, over=[skirt, blouse], lift=0.008, na=80,
                       folds=0.032, waves=(7, 10, 13), back_drop=0.022 * H, top_fn=neck_fn(), arange=lambda y: (gap(y), TAU - gap(y)), dila=2)
    # ---- skirt
    P = skirt.paint(1024, 1024, cream); P.cotton(0.0050, 0.0003)
    floral(P, (pink, gold, blue), 0.062 * H, 0.052 * H, 0.0155 * H, seed=1.3)
    hh = hem_stitch(P, '#e0c8a8', at=0.014, double=True)
    P.put(P.cov(np.abs(hh - 0.040 * H) - 0.0060 * H), '#e8c8d0')
    for a_ in (1.6, -1.6, math.pi): P.seam(np.abs(P.S - a_ * skirt.ref_r), P.T, '#e0c8a8', stitch=False)
    skirt.fold_shade(P)
    skirt.mesh(P.save(NAME + 'skirt', 0.9), facing=0.04, thick=0.005)
    # ---- blouse
    P = blouse.paint(512, 512, cream); P.cotton(0.0050, 0.0003)
    floral(P, (pink, gold, blue), 0.062 * H, 0.052 * H, 0.0155 * H, seed=1.3)
    blouse.mesh(P.save(NAME + 'blouse', 0.85), neck=NECK_R, facing=0)
    # ---- cardigan
    P = card.paint(1024, 1024, lav)
    A, Y = P.g['A'], P.T
    gy_ = np.linspace(Y.min(), Y.max(), 96); gv_ = np.array([gap(y) for y in gy_])
    G = np.interp(Y, gy_, gv_)
    R = card.ref_r
    edge = np.where(A < math.pi, (A - G), (TAU - G - A)) * R      # metres in from either front edge
    P.knit(TAU * R / 120, 0.0115, 0.0013)
    S0 = P.S; P.S = edge
    P.cable(0.068 * H, width=0.030 * H, period=0.062 * H)
    P.S = S0
    band = P.cov(edge - 0.030 * H)
    P.put(band, lrib)
    S0, T0 = P.S, P.T; P.S, P.T = P.T, edge
    P.rib(0.0095, mask=band)
    P.S, P.T = S0, T0
    P.seam(np.abs(edge - 0.031 * H), P.T, thread, stitch=False)
    hh = P.T - P.g['HEM']
    hb = P.cov(hh - 0.032 * H)
    P.put(hb, lrib); P.rib(TAU * R / 112, mask=hb)
    P.seam(np.abs(hh - 0.033 * H), P.S, thread, stitch=False)
    for a_ in (1.55, TAU - 1.55, math.pi): P.seam(np.abs(P.S - a_ * R), P.T, thread, stitch=False)
    card.fold_shade(P)
    card_m = P.save(NAME + 'cardigan', 0.95)
    btn_ys = [chest_y + 0.012 * H - k * (chest_y + 0.012 * H - (hip_y + 0.040 * H)) / 4 for k in range(5)]
    for k, y in enumerate(btn_ys):
        a = gap(y) + 0.016 * H / card.radius(gap(y), y)
        btn_on(f'btn{k}', card, a, y, 0.0105, '#fbf7ee', '#9c80cc', holes=4, lift=0.0035)
        o = tube(f'bhole{k}', hmat('bhole', '#7a5cb0', 0.8), [card.pos(TAU - a - 0.008 * H / card.radius(a, y), y, 0.0016 * H), card.pos(TAU - a, y, 0.0022 * H), card.pos(TAU - a + 0.008 * H / card.radius(a, y), y, 0.0016 * H)], 0.0026 * H, seg=6, bones=None)
        set_weights(o, body_w)
    card.mesh(card_m, neck=NECK_R, thick=0.0055)
    # ---- Peter Pan collar: two rounded lobes with red dots
    for sg in (-1, 1):
        def lobe(Q, S, T, sg=sg):
            Q.cotton()
            for dx, dy, r in ((-0.0042, 0.0012, 0.0050), (0.0042, 0.0012, 0.0050), (0.0, -0.0040, 0.0046)):
                Q.disc(dx * H - sg * 0.006 * H, dy * H - 0.004 * H, r * H, r * H, red, 0.0010)
            Q.stitches(np.abs(np.hypot(S / 0.033, T / 0.021) - 1.0) * 0.022 * H, np.arctan2(S, T) * 0.03 * H, '#e8c8c8')
        base = blouse
        def shp(th, sg=sg):
            x, y = math.cos(th), math.sin(th)
            return (x, y * (1.0 + 0.10 * x * sg) + 0.22 * x * sg)
        patch(f'lobe{sg}', blouse, sg * 0.40, NT - 0.030 * H, 0.086 * H, 0.056 * H, lobe, white, lift=0.020, shape=shp, edge=white, res=192, gate=False, weights=spine_w)
    # ---- apron: one smooth sheet over the cardigan edge
    ab = hemy + 0.070 * H
    aw = lambda y: 0.95 + (0.80 - 0.95) * sm01((y - ab) / (y_w - ab))
    def ahem(a):
        a = np.abs(a); k = np.clip((a - 0.66) / 0.29, 0, 1)
        return ab + 0.045 * H * (1 - np.sqrt(1 - k * k))
    apron = Loft('apron', y_w, ab, [(ab, 0.02, 0.02), (y_w, 0.02, 0.02)], over=[skirt, card, blouse], lift=0.011, na=60, folds=0.040, waves=(5, 9, 13), back_drop=0.0,
                 gathers=0.005, gather_n=22, arange=lambda y: (-aw(y), aw(y)), hem_fn=lambda a: ahem(a) - 0.010 * H * (0.5 + 0.5 * np.sin(9 * a + 1.2)), weights=skirt_w, dil=6, dila=4, drape=0.8)
    P = apron.paint(1024, 1024, white); P.cotton(0.0050, 0.00035)
    R = apron.ref_r; hh = P.T - P.g['HEM']
    for i in range(9):       # cross-stitch garland of hearts and cookie stars just above the hem
        a_ = -0.68 + 1.36 * i / 8
        T0 = P.T; P.T = hh
        P.cross(HEART7 if i % 2 == 0 else STAR7, a_ * R, 0.075 * H + 0.006 * H * math.sin(i * 1.7), 0.0047 * H, red if i % 2 == 0 else green)
        P.T = T0
    S0 = P.S; P.T = hh
    wav = hh - 0.050 * H - 0.006 * H * np.cos(P.S / R * 16 / 1.36 * math.pi)
    P.stitches(wav, P.S, green, dash=0.006, gap=0.003, width=0.0016)
    P.stitches(hh - 0.104 * H, P.S, red, width=0.0014)
    P.T = P.g['Y']
    for dx, dy, rr in ((-0.40, 0.55, 0.030), (0.52, 0.42, 0.022), (-0.55, 0.30, 0.016), (0.30, 0.72, 0.018)):     # flour
        q = np.hypot(P.S - dx * R, P.T - (ab + dy * (y_w - ab))) / (rr * H) + 0.5 * (vnoise(P.S, P.T, 0.008, 31) - 0.5)
        P.col = P.col * (1 - 0.5 * smx(1 - q)[..., None]) + hexs('#f0e6d4') * 0.5 * smx(1 - q)[..., None]
    for x_ in (-0.36, 0.36): P.vline(x_ * R, '#e4dccb', stitch=False)
    edge_d = (np.interp(P.T, np.linspace(ab, y_w, 64), [aw(y) for y in np.linspace(ab, y_w, 64)]) - np.abs(P.g['A'])) * R
    P.stitches(edge_d - 0.006 * H, P.T, red); P.stitches(hh - 0.006 * H, P.S, red)
    apron.fold_shade(P)
    apron_m = P.save(NAME + 'apron', 0.85)
    pk_y = y_w - 0.085 * H
    def pocket(Q, S, T):
        Q.cotton(0.0050, 0.00035)
        Q.cross(HEART7, 0.0, -0.008 * H, 0.0062 * H, red)
        Q.put(Q.cov(np.abs(T - 0.030 * H) - 0.0075 * H), '#f1ece0', 0.0008)
        Q.stitches(np.abs(T - 0.020 * H), S, red)
    patch('apronpocket', apron, 0.0, pk_y, 0.175 * H, 0.090 * H, pocket, white, lift=0.006, shape='pocket', edge=red, res=320)
    # wooden spoon peeking out of the pocket
    a_ = 0.24
    p0 = apron.pos(a_, pk_y + 0.020 * H, 0.012 * H); p1 = apron.pos(a_ + 0.12, pk_y + 0.080 * H, 0.014 * H)
    wm = hmat('spoonwood', '#c98a4a', 0.55)
    o = tube('spoon', wm, [p0, p1], 0.0058 * H, seg=10, bones=None); set_weights(o, rigid_fn('Hips'))
    o = small_ball('spoonbowl', wm, tuple(p1 + (p1 - p0).normalized() * 0.016 * H), (0.015 * H, 0.022 * H, 0.008 * H), 'Hips', seg=16, rings=10, tilt=-18); set_weights(o, rigid_fn('Hips'))
    apron.mesh(apron_m, facing=0.012, thick=0.0045)
    path = [(-aw(y) + 0.085, y) for y in (y_w - 0.030 * H, y_w - 0.14 * H, ab + 0.09 * H)]
    path += [(-0.66, ab + 0.030 * H), (0.0, ab + 0.028 * H), (0.66, ab + 0.030 * H)]
    path += [(aw(y) - 0.085, y) for y in (ab + 0.09 * H, y_w - 0.14 * H, y_w - 0.030 * H)]
    rickrack57('rickrack', red, apron, path, 0.0045, 0.015, 0.0028, lift=0.0045)
    # ---- bib, neck strap, waistband, bow
    y_bt = chest_y - 0.010 * H
    bw = lambda y: TRX * (0.45 + (0.37 - 0.45) * sm01((y - y_w) / (y_bt - y_w)))
    bib = Loft('bib', y_bt, y_w - 0.01 * H, [(y_w, 0.02, 0.02), (y_bt, 0.02, 0.02)], over=[blouse], lift=0.0058, na=30,
               arange=lambda y: (-bw(y) / (TRX * 0.92), bw(y) / (TRX * 0.92)), dil=3, drape=0, rows=20)
    P = bib.paint(512, 384, white); P.cotton(0.0050, 0.00035)
    top_d = P.g['TOP'] - P.T
    ed = (np.interp(P.T, np.linspace(y_w, y_bt, 48), [bw(y) / (TRX * 0.92) for y in np.linspace(y_w, y_bt, 48)]) - np.abs(P.g['A'])) * bib.ref_r
    P.stitches(ed - 0.006 * H, P.T, red); P.stitches(top_d - 0.007 * H, P.S, red)
    P.cross(HEART7, 0.0, y_bt - 0.050 * H, 0.0052 * H, red)
    for x_ in (-0.045, 0.045): P.cross(STAR7, x_ * H, y_bt - 0.060 * H, 0.0032 * H, green)
    bib.mesh(P.save(NAME + 'bib', 0.85), facing=0.008, thick=0.004)
    a1 = bw(y_bt) / (TRX * 0.92)
    rickrack57('bibrick', red, bib, [(-a1 + 0.02, y_bt - 0.016 * H), (0.0, y_bt - 0.016 * H), (a1 - 0.02, y_bt - 0.016 * H)], 0.0036, 0.013, 0.0026, lift=0.005)
    Q = tile_paint(0.12, 0.04, 256, 96, white); Q.cotton(); Q.stitches(np.abs(Q.T - 0.006), Q.S, red); Q.stitches(np.abs(Q.T - 0.034), Q.S, red)
    strapm = Q.save(NAME + 'bibstrap', 0.85)
    for sg in (-1, 1):
        a_ = sg * (a1 - 0.035)
        pts = [bib.pos(a_, y_bt - 0.006 * H, 0.004 * H), blouse.pos(a_ * 1.06, y_bt + 0.030 * H, 0.006 * H), blouse.pos(a_ * 1.55, NT - 0.012 * H, 0.008 * H), card.pos(sg * 1.55, NT + 0.004 * H, 0.006 * H), card.pos(sg * 2.4, NT + 0.004 * H, 0.006 * H), card.pos(sg * math.pi, NT - 0.004 * H, 0.006 * H)]
        nors = [bib.normal(a_, y_bt - 0.01 * H), blouse.normal(a_, y_bt + 0.03 * H), blouse.normal(a_ * 1.5, NT - 0.02 * H), card.normal(sg * 1.55, NT - 0.01 * H), card.normal(sg * 2.4, NT - 0.01 * H), card.normal(sg * math.pi, NT - 0.02 * H)]
        uv_tube(f'bibstrap{sg}', strapm, pts, 0.0125 * H, seg=10, tile=0.12, weights=spine_w, normals=nors, rt=0.0032 * H)
        o = small_ball(f'strapbtn{sg}', hmat('btnred', red, 0.4), tuple(bib.pos(a_, y_bt - 0.010 * H, 0.009 * H)), (0.009 * H, 0.009 * H, 0.005 * H), 'Spine2', seg=14, rings=9); set_weights(o, spine_w)
    wb = Loft('waistband', y_w + 0.016 * H, y_w - 0.010 * H, [(y_w - 0.02 * H, 0.02, 0.02), (y_w + 0.02 * H, 0.02, 0.02)], over=[card, apron, blouse, skirt], lift=0.0055, na=80, dil=1, drape=0, rows=4,
              top_fn=lambda a: y_w + 0.016 * H - 0.008 * H * np.cos(a), hem_fn=lambda a: y_w - 0.010 * H - 0.008 * H * np.cos(a))
    Q = wb.paint(768, 96, white); Q.cotton()
    hh = Q.T - Q.g['HEM']; Q.stitches(hh - 0.005 * H, Q.S, red); Q.stitches((Q.g['TOP'] - Q.T) - 0.005 * H, Q.S, red)
    wb.mesh(Q.save(NAME + 'waistband', 0.85), facing=0, thick=0.004)
    # soft bow tied at the back
    p = wb.pos(math.pi, y_w + 0.008 * H, 0.008 * H)
    bowm = hmat('bowGr', white, 0.8)
    before = set(bpy.data.objects)
    make_bow('apronbow', bowm, 0.0, p.y, 0.0, 1.0, bone='Hips', tails=False)
    for o in set(bpy.data.objects) - before:
        for v in o.data.vertices:
            x, y, z = C(v.co); v.co = B((-x, y, p.z - z))
    for sg in (-1, 1):
        pts = [p + Vector((0, 0, -0.004 * H)), wb.pos(math.pi + sg * 0.12, y_w - 0.045 * H, 0.012 * H) if False else card.pos(math.pi + sg * 0.14, y_w - 0.055 * H, 0.012 * H), card.pos(math.pi + sg * 0.24, y_w - 0.118 * H, 0.012 * H)]
        o = tube(f'bowtail{sg}', bowm, pts, [0.010 * H, 0.016 * H, 0.020 * H], [0.004 * H] * 3, seg=8, bones=None); set_weights(o, rigid_fn('Hips'))
    # ---- snug sleeves (below the elbow, no full cuff), bare shins, low shoes
    for side in SIDES:
        def tex(Q, hemT):
            hd = Q.T - hemT
            Q.knit(TAU * Q.r_ref / 30, 0.0115)
            Q.cable(0.0, width=0.024 * H, period=0.056 * H, depth=0.0028)
            cuff = Q.cov(hd - 0.026 * H)
            Q.put(1 - cuff, lrib); Q.rib(TAU * Q.r_ref / 24, mask=1 - cuff)
            Q.seam(np.abs(hd - 0.027 * H), Q.S, thread, stitch=False)
        short_sleeve60(side, lav, tex, f=1.28, end_k=1.00, k=1.05, rough=0.95, end_in=limb * 0.86)
    strip_under60(bare_legs=True); hands()
    shoe60('#7d4f78', sole_c='#d9c3e6', kind='leather', rim='#d9c3e6', stripe='#d9c3e6', high=ankle_y / H + 0.022)
    hm = hmat('hairGr', '#cfd2da', 0.6); hl = hmat('hairGrl', '#e4e6ee', 0.6); hd = hmat('hairGrd', '#b9bdca', 0.6)
    table = [(0.0, 0.64), (0.62, 0.48), (1.30, -0.06), (2.0, -0.42), (2.6, -0.62), (math.pi, -0.66)]
    hair_cap2('hair', hm, table, P=1.06, thick=0.014)
    for sg in (-1, 1):
        lock(f'part{sg}', hl, sg * 0.05, 0.82, 0.10, hx * 0.18, P=1.055, bend=sg * 1.20, K=10)
        lock(f'part2{sg}', hd, sg * 0.04, 0.93, 0.34, hx * 0.14, P=1.062, bend=sg * 1.35, K=10)
    bc = Vector((0, fy(1.06), head_c[2] - hz * 0.34))
    small_ball('bun', hm, tuple(bc), (hx * 0.44, hy * 0.36, hz * 0.44), 'Head', seg=32, rings=20)
    for k in range(9):      # coiled strands on the bun
        a0 = TAU * k / 9
        pts = []
        for i in range(12):
            t = i / 11; el = -0.5 + 1.9 * t; a = a0 + 1.6 * t
            pts.append(bc + Vector((hx * 0.445 * math.cos(el) * math.sin(a), hy * 0.362 * math.sin(el), hz * 0.445 * math.cos(el) * math.cos(a))))
        tube(f'coil{k}', (hl, hd, hm)[k % 3], pts, [hx * 0.035 + hx * 0.045 * math.sin(math.pi * i / 11) for i in range(12)], seg=8, bones=('Head',))
    pin = hmat('hairpin', '#8a5a34', 0.4)
    for sg in (-1, 1):
        p0 = bc + Vector((sg * hx * 0.72, hy * 0.40, hz * 0.06)); p1 = bc + Vector((-sg * hx * 0.40, -hy * 0.08, hz * 0.14))
        tube(f'pin{sg}', pin, [p0, p1], hx * 0.030, seg=8, bones=('Head',))
        small_ball(f'pinend{sg}', hmat('pinbead', red, 0.3), tuple(p0), (hx * 0.075,) * 3, 'Head', seg=12, rings=8)

def outfit_bea():
    global COAT
    common_skin_parts(); bv = body_bvh()
    butter, green, thread, teal = '#f7d354', '#2f9a58', '#fff4cf', '#2d6e68'
    hem = hip_y - 0.040 * H
    keys = coat_keys(hem, 1.00, 1.06, 1.06, rzk=0.90, chest=1.02)
    g = COAT = Loft('suit', NT, hem, keys, bvh=bv, na=72, folds=0.060, waves=(6, 9, 13), back_drop=0.012 * H, top_fn=neck_fn(), hang=WAIST + 0.04 * H)
    P = g.paint(1024, 1024, butter); P.felt(0.04); R = g.ref_r
    for a_ in (0.48, -0.48, 2.3, -2.3):     # princess seams, topstitched
        d = np.abs(P.g['A'] - a_) * R
        P.seam(d, P.T, '#c8901a', off=0.0055)
    P.seam(np.abs(P.S - 0.024 * H), P.T, '#c8901a'); P.seam(np.abs(np.abs(P.S) - math.pi * R), P.T, '#c8901a', stitch=False)
    g.fold_shade(P); hh = hem_stitch(P, '#c8901a', at=0.014, double=True)
    m = P.save(NAME + 'suit', 0.9)
    def pk(Q, S, T):
        Q.cotton(0.0050, 0.0004)
        Q.put(Q.cov(np.abs(T - 0.024 * H) - 0.0050 * H), green)
        Q.stitches(np.abs(T - 0.018 * H), S, '#c8901a')
    for sg in (-1, 1): patch(f'pocket{sg}', g, sg * 0.82, hip_y + 0.050 * H, 0.090 * H, 0.078 * H, pk, butter, lift=0.0075, shape='pocket', edge='#c8901a', res=256)
    for k, y in enumerate((chest_y - 0.025 * H, WAIST + 0.050 * H, hip_y + 0.015 * H)):
        btn_on(f'btn{k}', g, 0.0, y, 0.0135, green, '#f4ead2', holes=4)
    g.mesh(m, neck=NECK_R, thick=0.0055)
    # tie belt that follows the coat, knotted at her left hip with two tails
    ybelt = WAIST + 0.004 * H
    bfn_t = lambda a: ybelt + 0.015 * H - 0.012 * H * np.exp(-((a - 0.85) / 0.5) ** 2)
    belt = Loft('belt', ybelt + 0.02 * H, ybelt - 0.02 * H, [(ybelt - 0.03 * H, 0.02, 0.02), (ybelt + 0.03 * H, 0.02, 0.02)], over=[g], lift=0.0055, na=80, dil=1, drape=0, rows=5,
                top_fn=bfn_t, hem_fn=lambda a: bfn_t(a) - 0.030 * H)
    Q = belt.paint(768, 96, green); Q.twill(0.006)
    hh = Q.T - Q.g['HEM']; Q.stitches(hh - 0.006 * H, Q.S, thread); Q.stitches((Q.g['TOP'] - Q.T) - 0.006 * H, Q.S, thread)
    bm_ = Q.save(NAME + 'belt', 0.75)
    belt.mesh(bm_, facing=0, thick=0.004)
    yk = float(bfn_t(0.85)) - 0.015 * H
    kn = g.pos(0.85, yk, 0.016 * H)
    bt = hmat('beltBe', green, 0.75)
    o = small_ball('knot', bt, tuple(kn), (0.022 * H, 0.019 * H, 0.013 * H), 'Spine', seg=16, rings=10); set_weights(o, body_w)
    for k, (da, L) in enumerate(((-0.05, 0.100), (0.20, 0.085))):
        pts = [g.pos(0.85, yk, 0.014 * H), g.pos(0.85 + da * 0.6, yk - L * 0.45 * H, 0.016 * H), g.pos(0.85 + da, yk - L * H, 0.015 * H)]
        nors = [g.normal(0.85, yk)] * 3
        uv_tube(f'belttail{k}', bm_, pts, [0.013 * H, 0.015 * H, 0.017 * H], seg=8, tile=0.2, weights=body_w, normals=nors, rt=0.0035 * H)
    col = Loft('collar', NT + 0.004 * H, NT - 0.055 * H, [(NT, NECK_R, NECK_R), (NT - 0.05 * H, NECK_R, NECK_R)], over=[g], lift=0.007, na=96, top_fn=neck_fn(NT + 0.004 * H),
               hem_fn=lambda a: NT - 0.030 * H - 0.009 * H * np.cos(a) - 0.022 * H * np.exp(-((np.abs(a) - 0.32) / 0.19) ** 2) + 0.034 * H * np.exp(-(a / 0.085) ** 2), rows=8, dil=1)
    Q = col.paint(768, 128, butter); Q.cotton(0.0050, 0.0004)
    hh2 = Q.T - Q.g['HEM']; Q.stitches(hh2 - 0.007 * H, Q.S, '#c8901a', width=0.0012); Q.seam(np.abs(hh2 - 0.0015 * H), Q.S, green, stitch=False)
    col.mesh(Q.save(NAME + 'collar', 0.9), neck=NECK_R, facing=0.008, thick=0.004)
    for side in SIDES:
        def tex(Q, hemT):
            Q.cotton(0.0050, 0.0004)
            hd = Q.T - hemT
            Q.put(Q.cov(hd - 0.020 * H), green); Q.stitches(hd - 0.010 * H, Q.S, thread)
        short_sleeve60(side, butter, tex, f=0.76, end_k=1.10)
        def tt(Q):
            Q.twill(0.0065, 0.0004)
            Q.seam(np.abs(np.abs(Q.S) - math.pi * Q.r_ref * 0.5), Q.T, '#c8901a')
        leg57(side, butter, tt, hip_y - 0.010 * H, radii_k=(1.24, 1.42, 1.56), bottom=ankle_y + 0.030 * H, res=(256, 384))
    strip_under60(bare_legs=False); hands()
    shoe60('#2f9a58', sole_c='#fff4cf', kind='leather', rim='#fff4cf', stripe='#fff4cf', high=ankle_y / H + 0.022)
    hm, hl, hd = hair_cols('be')
    table = [(0.0, 0.68), (0.62, 0.56), (1.30, 0.04), (2.0, -0.38), (2.6, -0.58), (math.pi, -0.62)]
    hair_cap2('hair', hm, table, P=1.055)
    n = 150
    for i in range(n):
        q = 1 - 1.7 * (i + 0.5) / n; a = ((i * 2.399963 + math.pi) % math.tau) - math.pi
        if q < interp_lin(table, a) + 0.04 or 0.60 < q < 0.88: continue
        small_ball(f'curl{i}', (hm, hl, hd)[i % 3], tuple(hair_point(a, q, 1.06)), (hx * 0.11,) * 3, 'Head', seg=8, rings=6)
    puff('afro', (hm, hl, hd), (0, fy(1.22), head_c[2] - hz * 0.30), hx * 0.66, n=110, bump=0.24, squash=0.86, seg=8, rings=6)
    # print headwrap round the base of the puff, knotted at the front with two wing ends
    w_, h_ = TAU * hx * 1.05, 0.30 * hy
    Q = tile_paint(w_, h_, 1024, 192, '#fff4cf'); Q.cotton()
    rep = w_ / 12
    for i in range(12):
        x0 = (i + 0.5) * rep
        Q.disc(x0, h_ * 0.50, rep * 0.30, rep * 0.30, green if i % 2 == 0 else '#d8323c', 0.0004)
        Q.disc(x0, h_ * 0.50, rep * 0.14, rep * 0.14, '#f7d354')
        for dy in (0.16, 0.84):
            Q.disc(x0 + rep * 0.5, h_ * dy, rep * 0.20, h_ * 0.09, '#d8323c' if i % 2 == 0 else green)
    for t0 in (0.06, 0.94): Q.put(Q.cov(np.abs(Q.T - h_ * t0) - h_ * 0.035), '#f7d354')
    wm = Q.save(NAME + 'wrap', 0.8)
    N, rows = 64, [(0.60, 1.070), (0.63, 1.135), (0.72, 1.165), (0.81, 1.150), (0.88, 1.075)]
    verts, faces, uvs = [], [], []
    for i in range(N):
        a = -math.pi + TAU * i / N
        for q, P_ in rows:
            verts.append(hair_point(a, q - 0.10 * (1 - math.cos(a)) / 2, P_ + 0.012 * math.sin(a * 9 + q * 20)))
    nn = len(rows)
    for i in range(N):
        i2 = (i + 1) % N
        for j in range(nn - 1):
            faces.append([i * nn + j, i2 * nn + j, i2 * nn + j + 1, i * nn + j + 1])
            uvs.append([(i / N, j / (nn - 1)), ((i + 1) / N, j / (nn - 1)), ((i + 1) / N, (j + 1) / (nn - 1)), (i / N, (j + 1) / (nn - 1))])
    o = mesh_obj('wrap', verts, faces, wm, uvs); rigid(o, 'Head')
    kc = hair_point(0.0, 0.76, 1.19)
    uv_tube('wrapknot', wm, [kc + Vector((-hx * 0.10, 0, 0)), kc + Vector((0, hy * 0.03, hz * 0.04)), kc + Vector((hx * 0.10, 0, 0))], [hx * 0.07, hx * 0.12, hx * 0.07], seg=12, tile=hx * 0.9, bone='Head')
    for sg in (-1, 1):
        pts = [kc + Vector((sg * hx * 0.06, 0, 0)), kc + Vector((sg * hx * 0.24, hy * 0.14, hz * 0.0)), kc + Vector((sg * hx * 0.40, hy * 0.23, -hz * 0.08))]
        uv_tube(f'wing{sg}', wm, pts, [hx * 0.05, hx * 0.11, hx * 0.015], seg=10, tile=hx * 0.9, bone='Head', normals=[Vector((0, 0, 1))] * 3, rt=[hx * 0.035, hx * 0.035, hx * 0.008])
    gold = hmat('earGold', '#e8b93a', 0.3)
    for sg in (-1, 1):
        ex_ = sg * (hx * HW(-0.3) * 1.02 + hy * 0.02)
        torus(f'hoop{sg}', gold, (ex_, fy(-0.38), head_c[2] + hz * 0.02), hx * 0.11, hx * 0.017, (0.55 * sg, 0, 0.83), n=20, m=8, bones=('Head',))

# ================================================================
INFO_EXTRA['handLeft'] = [round(x, 4) for x in J['LeftHand']]; INFO_EXTRA['footLeft'] = [round(x, 4) for x in J['LeftFoot']]; INFO_EXTRA['headCentre'] = [round(x, 4) for x in head_c]
INFO_EXTRA['dims'] = {k: round(float(v), 4) for k, v in dict(H=H, hip_y=hip_y, knee_y=knee_y, ankle_y=ankle_y, chest_y=chest_y, shoulder_y=shoulder_y, neck_y=neck_y, shoulder_x=shoulder_x, torso_rx=torso_rx, limb=limb).items()}
INFO_EXTRA['headRadii'] = [round(x, 4) for x in head_r]
INFO_EXTRA['armLength'] = round((Vector(J['LeftForeArm']) - Vector(J['LeftArm'])).length + (Vector(J['LeftHand']) - Vector(J['LeftForeArm'])).length, 4)

def interp_lin(table, a):
    a = abs(a)
    for (a0, q0), (a1, q1) in zip(table, table[1:]):
        if a0 <= a <= a1 + 1e-6: return q0 + (q1 - q0) * sm01((a - a0) / max(1e-6, a1 - a0))
    return table[-1][1]

def outfit_teo62():
    global COAT
    common_skin_parts(); bv = body_bvh()
    yellow, stripe, cream = '#f9dc7a', '#f0a23a', '#fbf3df'
    green, lgreen, thread = '#3f9e4a', '#57b85c', '#fbf3df'
    ytop_tr = hip_y + 0.092 * H
    j = COAT = Loft('jumper', NT, hip_y + 0.035 * H, coat_keys(hip_y + 0.035 * H, 1.02, 1.02, 1.0), bvh=bv, na=60, folds=0.014, waves=(5, 8, 11), top_fn=neck_fn(), drape=0.3)
    P = j.paint(1024, 512, yellow)
    per = 0.050
    P.put(P.cov(np.abs((P.T - hip_y) % per - per / 2) - 0.010), stripe)
    P.cotton(0.0052, 0.0004)
    for a_ in (1.6, -1.6): P.seam(np.abs(P.S - a_ * j.ref_r), P.T, cream, stitch=False)
    j.fold_shade(P); j.mesh(P.save(NAME + 'jumper', 0.92), neck=NECK_R)
    nb = Loft('crew', NT + 0.006 * H, NT - 0.022 * H, [(NT, NECK_R, NECK_R), (NT - 0.03 * H, NECK_R, NECK_R)], over=[j], lift=0.0048, na=72, top_fn=neck_fn(NT + 0.006 * H), hem_fn=lambda a: NT - 0.020 * H - 0.009 * H * np.cos(a), rows=5, dil=1)
    Q = nb.paint(512, 64, stripe); Q.rib(TAU * nb.ref_r / 54, 0.0016)
    nb.mesh(Q.save(NAME + 'crew', 0.95), neck=NECK_R, facing=0.006, thick=0.003)
    seat = Loft('seat', ytop_tr, hip_y - 0.035 * H, [(ytop_tr, TRX * 0.9, TRX * 0.7), (hip_y + 0.02 * H, TRX * 1.08, TRX * 0.86), (hip_y - 0.04 * H, TRX * 1.02, TRX * 0.74)],
                bvh=bv, over=[j], lift=0.007, na=60, folds=0.010, waves=(4, 7, 9), rows=14, drape=0.2,
                top_fn=lambda a: ytop_tr - 0.007 * H * np.cos(a), hem_fn=lambda a: hip_y - 0.035 * H - 0.008 * H * np.cos(a))
    P = seat.paint(1024, 256, green); P.cord(TAU * seat.ref_r / 72)
    hh = P.T - P.g['HEM']; P.seam(np.abs(P.S), P.T, thread); P.seam(np.abs(np.abs(P.S) - math.pi * seat.ref_r), P.T, thread)
    top_d = P.g['TOP'] - P.T
    P.seam(np.abs(top_d - 0.022 * H), P.S, thread)
    P.stitches(top_d - 0.006 * H, P.S, thread)
    seat.fold_shade(P)
    seat.mesh(P.save(NAME + 'seat', 0.9), facing=0.012)
    y_bot = knee_y + 0.018 * H
    for side, m in SIDES.items():
        def lt(Q, side=side):
            Q.cord(TAU * Q.r_ref / 30)
            Q.seam(np.abs(np.abs(Q.S) - math.pi * Q.r_ref * 0.5), Q.T, thread)
            ky = 0.044 * H                       # the knee patch sits just above the hem, on the front of the leg
            q = np.sqrt((Q.S / (0.046 * H)) ** 2 + ((Q.T - ky) / (0.036 * H)) ** 2)
            Q.put(Q.cov((q - 1) * 0.036 * H), lgreen, 0.0009)
            Q.stitches((q - 0.80) * 0.036 * H, np.arctan2(Q.S, Q.T - ky) * 0.040 * H, thread, dash=0.006, gap=0.004)
            Q.stitches(Q.T - 0.014 * H, Q.S, thread)
        short_leg60(side, green, lt, hip_y + 0.005 * H, y_bot, radii_k=(1.46, 1.36), res=(384, 256))
    y_w = ytop_tr - 0.020 * H; y_t = chest_y + 0.012 * H
    half = lambda y: TRX * (0.72 + (0.54 - 0.72) * sm01((y - y_w) / (y_t - y_w)))
    bib = Loft('bib', y_t, y_w, [(y_w, 0.01, 0.01), (y_t, 0.01, 0.01)], over=[j, seat], lift=0.008, na=24,
               arange=lambda y: (-half(y) / (TRX * 0.92), half(y) / (TRX * 0.92)), rows=18, dil=3, drape=0)
    P = bib.paint(512, 384, green); P.cord(0.0095)
    top_d = P.g['TOP'] - P.T
    hw = np.array([half(y) / (TRX * 0.92) for y in np.linspace(y_w, y_t, 64)])
    edge_d = (np.interp(P.T, np.linspace(y_w, y_t, 64), hw) - np.abs(P.g['A'])) * bib.ref_r
    for d_, along in ((top_d, P.S), (edge_d, P.T)):
        P.stitches(d_ - 0.007 * H, along, thread); P.stitches(d_ - 0.015 * H, along, thread)
    bib_m = P.save(NAME + 'bib', 0.9)
    pk_y = y_w + (y_t - y_w) * 0.52
    def cookie(Q, S, T):
        Q.cord(0.0085)
        r = 0.026 * H
        q = np.hypot(S, T + 0.008 * H)
        Q.put(Q.cov(q - r), '#f5c35a', 0.0016)
        Q.stitches(q - r, np.arctan2(S, T + 0.008 * H) * r, '#fbf3df', dash=0.0045, gap=0.0025, width=0.0012)
        Q.put(Q.cov(np.abs(T - 0.030 * H) - 0.0050 * H), green, 0.0006)
        Q.stitches(np.abs(T - 0.022 * H), S, thread)
    patch('bibpocket', bib, 0.0, pk_y - 0.010 * H, 0.105 * H, 0.082 * H, cookie, lgreen, lift=0.005, shape='pocket', edge=thread, res=256)
    bib.mesh(bib_m, facing=0.01, thick=0.004)
    Q = tile_paint(0.12, 0.05, 256, 128, green); Q.cord(0.0085)
    for t0 in (0.008, 0.042): Q.stitches(np.abs(Q.T - t0), Q.S, thread)
    sm_ = Q.save(NAME + 'strap', 0.9)
    surf = bvh_of(OBJ('g_jumper'))
    xs = half(y_t) * 0.80
    for sg in (-1, 1):
        pts, nors = [], []
        a_top = sg * (half(y_t) * 0.78 / (TRX * 0.92))
        for i in range(5):
            y = y_t - 0.012 * H + (NT - 0.050 * H - y_t) * i / 4
            p = bib.pos(a_top, min(y, y_t - 0.004 * H), 0.004 * H) if i == 0 else j.pos(a_top, y, 0.007 * H)
            pts.append(p); nors.append(j.normal(a_top, y))
        for i in range(1, 8):    # over the top of the shoulder
            z = pts[4].z + (-0.55 * TRX - pts[4].z) * i / 7
            x = sg * xs * (1.06)
            h_ = hit(surf, Vector((x, 2.5 * H, z)), Vector((0, -1, 0)))
            if h_: pts.append(h_[0] + h_[1] * 0.007 * H); nors.append(h_[1])
        a0 = math.pi - sg * 0.62; a1 = math.pi + sg * 0.55
        y0 = NT - 0.075 * H; y1 = ytop_tr - 0.012 * H
        for i in range(10):
            t = i / 9; a = a0 + (a1 - a0) * t; y = y0 + (y1 - y0) * t
            pts.append(j.pos(a, y, (0.008 + 0.004 * (sg > 0) * math.sin(math.pi * t)) * H)); nors.append(j.normal(a, y))
        uv_tube(f'g_strap{sg}', sm_, pts, 0.017 * H, seg=10, tile=0.12, normals=nors, rt=0.0038 * H)
        buckle(bib, a_top * 0.97, y_t - 0.020 * H, 0.015 * H, 0.012 * H, r=0.0040, lift=0.012)
        button57v2(f'bibbtn{sg}', bib.pos(a_top * 0.97, y_t - 0.040 * H, 0.008 * H), bib.normal(a_top, y_t - 0.040 * H), 0.010 * H, '#ffd23f', '#8a5a34', holes=2, weights=body_w)
    for side in SIDES:
        def tex(Q, hemT):
            hd = Q.T - hemT
            Q.put(Q.cov(np.abs((Q.T) % 0.050 - 0.025) - 0.010), stripe)
            Q.cotton(0.0052, 0.0004)
            Q.stitches(hd - 0.010 * H, Q.S, '#d8a24a')
        short_sleeve60(side, yellow, tex, f=0.74, end_k=1.12)
    strip_under60(bare_legs=True); hands()
    boots62('#ffd21f', high=0.112, sole_c='#4a4a46', roll='#ffe36a', tilt=0.012)
    hm, hl, hd = hair_cols('te')
    under = [(0.0, 0.62), (0.62, 0.52), (1.30, 0.06), (2.0, -0.36), (2.6, -0.56), (math.pi, -0.62)]
    hair_cap2('hair', hm, under, P=1.045)
    n = 230
    for i in range(n):
        q = 1 - 1.75 * (i + 0.5) / n; a = ((i * 2.399963 + math.pi) % math.tau) - math.pi
        if q < interp_lin(under, a) + 0.02: continue
        small_ball(f'curl{i}', (hm, hl, hd)[i % 3], tuple(hair_point(a, q, 1.075)), (hx * 0.12,) * 3, 'Head', seg=8, rings=6)
    for i, (a, q, r) in enumerate(((-0.62, 0.55, 0.12), (-0.40, 0.50, 0.10), (-0.24, 0.57, 0.12), (-0.04, 0.52, 0.11), (0.15, 0.58, 0.12), (0.31, 0.49, 0.09), (0.45, 0.56, 0.11), (0.64, 0.53, 0.12))):
        small_ball(f'fringe{i}', (hm, hl, hd)[i % 3], tuple(hair_point(a, q, 1.07)), (hx * r * 0.85,) * 3, 'Head', seg=10, rings=7)

# ================================================================ ep 62 additions
def boots62(col, high=0.13, sole_c='#4a3022', roll=None, tilt=0.020, rough=0.38):
    """glossy rubber boot: smooth shaft (no leather grain), a thick moulded sole and a rolled top edge"""
    P = tile_paint(0.32, 0.16, 256, 128, col)
    P.shade(1 - 0.05 * vnoise(P.S, P.T, 0.05, 3))
    bm_ = P.save(NAME + 'rboot' + col[1:], rough, mirror=False)
    so = hmat('sole' + sole_c, sole_c, 0.8)
    for side, m in SIDES.items():
        an, kn = Vector(J[side + 'Foot']), Vector(J[side + 'Leg']); d = (kn - an).normalized()
        sh = shoe_blob(side, bm_); uv_part(sh, 0.16); v2_sole(side, so)
        base = an - d * 0.004 * H
        top_h = high * H - an.y
        n_u, n_v = 28, 6
        verts, faces, uvs = [], [], []
        for j in range(n_v + 1):
            t = j / n_v
            for i in range(n_u):
                a = TAU * i / n_u - math.pi
                r = limb * (1.14 + 0.18 * t)
                y = base.y + t * (top_h - tilt * H * math.cos(a))
                verts.append(Vector((base.x + r * math.sin(a), y, base.z + r * math.cos(a))))
        for j in range(n_v):
            for i in range(n_u):
                i2 = (i + 1) % n_u
                faces.append([j * n_u + i, j * n_u + i2, (j + 1) * n_u + i2, (j + 1) * n_u + i])
                uvs.append([(i / n_u, j / n_v), ((i + 1) / n_u, j / n_v), ((i + 1) / n_u, (j + 1) / n_v), (i / n_u, (j + 1) / n_v)])
        o = mesh_obj(side + 'shaft', verts, faces, bm_, uvs)
        set_weights(o, lambda p, side=side: {side + 'Leg': sm01((p.y - ankle_y) / (0.05 * H)), side + 'Foot': 1 - sm01((p.y - ankle_y) / (0.05 * H))})
        rim = verts[n_v * n_u:]
        uv_tube(side + 'bootroll', hmat('roll' + col, roll or tint_hex(col, 0.20), 0.4), rim, 0.0046 * H, seg=8, bone=side + 'Leg', closed=True)

def gingham(P, cell, red, white, alpha=0.62):
    """red-and-white gingham on a Paint: white base, red bands both ways (overlap = deeper red)"""
    P.put(np.ones(P.S.shape), white)
    ph = (P.S / cell) % 2.0; pv = (P.T / cell) % 2.0
    va = (ph < 1.0) * 1.0
    ha = (pv < 1.0) * 1.0
    P.put(va * alpha, red); P.put(ha * alpha, red)
    P.cotton(0.0046, 0.00030)

def denim(P, base='#2f5f9e', wash='#4d7fbb'):
    """blue denim: twill with a lighter wash; the thread weave stays visible"""
    n = vnoise(P.S, P.T, 0.04, 5)
    P.put(np.clip(n, 0, 1) * 0.35, wash)
    P.twill(0.0060, 0.00050)

# ================================================================ OLD MACDONALD: check shirt, denim dungarees, red neckerchief, straw hat, green boots
def outfit_macdonald():
    global COAT
    common_skin_parts(); bv = body_bvh()
    red, white, thread = '#c9323a', '#fbf7ee', '#f2c46a'
    dn, dn_l, dn_thread = '#2f5f9e', '#5a8ac6', '#e8b04a'
    ytop_tr = hip_y + 0.100 * H
    # shirt: long body, sleeves rolled to below the elbow
    j = COAT = Loft('shirt', NT, hip_y + 0.02 * H, coat_keys(hip_y + 0.02 * H, 1.10, 1.08, 1.04, chest=1.06), bvh=bv, na=72, folds=0.020, waves=(5, 8, 11), top_fn=neck_fn(), drape=0.4)
    P = j.paint(1024, 768, white); gingham(P, 0.026, red, white)
    for a_ in (1.7, -1.7): P.seam(np.abs(P.S - a_ * j.ref_r), P.T, '#f6e9e0', stitch=False)
    j.fold_shade(P); j.mesh(P.save(NAME + 'shirt', 0.9), neck=NECK_R)
    # shirt collar (open, red gingham)
    col = Loft('collar', NT + 0.006 * H, NT - 0.050 * H, [(NT, NECK_R, NECK_R), (NT - 0.05 * H, NECK_R, NECK_R)], over=[j], lift=0.007, na=96, top_fn=neck_fn(NT + 0.006 * H),
               hem_fn=lambda a: NT - 0.028 * H - 0.009 * H * np.cos(a) - 0.020 * H * np.exp(-((np.abs(a) - 0.34) / 0.20) ** 2), rows=8, dil=1)
    Q = col.paint(768, 128, white); gingham(Q, 0.026, red, white, 0.75)
    col.mesh(Q.save(NAME + 'shcollar', 0.9), neck=NECK_R, facing=0.008, thick=0.004)
    # dungaree seat and legs
    seat = Loft('seat', ytop_tr, hip_y - 0.075 * H, [(ytop_tr, TRX * 1.04, TRX * 0.88), (hip_y + 0.03 * H, TRX * 1.12, TRX * 0.96), (hip_y - 0.07 * H, TRX * 1.00, TRX * 0.84)],
                bvh=bv, over=[j], lift=0.007, na=72, folds=0.012, waves=(4, 7, 9), rows=14, drape=0.2,
                top_fn=lambda a: ytop_tr - 0.007 * H * np.cos(a), hem_fn=lambda a: hip_y - 0.075 * H - 0.006 * H * np.cos(a))
    P = seat.paint(1024, 384, dn); denim(P, dn, dn_l)
    P.seam(np.abs(P.S), P.T, dn_thread); P.seam(np.abs(np.abs(P.S) - math.pi * seat.ref_r), P.T, dn_thread)
    top_d = P.g['TOP'] - P.T
    P.seam(np.abs(top_d - 0.024 * H), P.S, dn_thread); seat.fold_shade(P)
    seat.mesh(P.save(NAME + 'seat', 0.88), facing=0.012)
    bottom = 0.112 * H
    for side, m in SIDES.items():
        def lt(Q, side=side):
            denim(Q, dn, dn_l)
            Q.seam(np.abs(np.abs(Q.S) - math.pi * Q.r_ref * 0.5), Q.T, dn_thread)
        def tt(Q): denim(Q, dn_l, '#8ab0dc')
        leg57(side, dn, lt, ytop_tr - 0.004 * H, radii_k=(1.55, 1.38, 1.58), bottom=bottom, turnup=(dn_l, tt), res=(256, 384))
    # bib and straps
    y_w = ytop_tr - 0.020 * H; y_t = chest_y + 0.020 * H
    half = lambda y: TRX * (0.80 + (0.60 - 0.80) * sm01((y - y_w) / (y_t - y_w)))
    bib = Loft('bib', y_t, y_w, [(y_w, 0.01, 0.01), (y_t, 0.01, 0.01)], over=[j, seat], lift=0.008, na=28,
               arange=lambda y: (-half(y) / (TRX * 1.00), half(y) / (TRX * 1.00)), rows=18, dil=3, drape=0)
    P = bib.paint(512, 384, dn); denim(P, dn, dn_l)
    top_d = P.g['TOP'] - P.T
    hw = np.array([half(y) / (TRX * 1.00) for y in np.linspace(y_w, y_t, 64)])
    edge_d = (np.interp(P.T, np.linspace(y_w, y_t, 64), hw) - np.abs(P.g['A'])) * bib.ref_r
    for d_, along in ((top_d, P.S), (edge_d, P.T)):
        P.stitches(d_ - 0.007 * H, along, dn_thread); P.stitches(d_ - 0.014 * H, along, dn_thread)
    bib_m = P.save(NAME + 'bib', 0.88)
    pk_y = y_w + (y_t - y_w) * 0.55
    def pkp(Q, S, T):
        denim(Q, dn_l, '#7aa2d6')
        Q.put(Q.cov(np.abs(T - 0.012 * H) - 0.0040 * H), dn_l)
        Q.stitches(np.abs(T - 0.020 * H), S, dn_thread)
        # a sewn patch on the pocket: lemon-yellow patch with a red stitched cross
        Q.put(Q.cov(np.maximum(np.abs(S + 0.006 * H) - 0.017 * H, np.abs(T + 0.010 * H) - 0.014 * H)), '#e8b848', 0.0012)
        Q.stitches(np.maximum(np.abs(S + 0.006 * H) - 0.013 * H, np.abs(T + 0.010 * H) - 0.010 * H), S, '#c9323a', dash=0.004, gap=0.003, width=0.0011)
    patch('bibpocket', bib, 0.0, pk_y - 0.008 * H, 0.100 * H, 0.080 * H, pkp, dn, lift=0.005, shape='pocket', edge=dn_thread, res=256)
    bib.mesh(bib_m, facing=0.01, thick=0.004)
    Q = tile_paint(0.12, 0.05, 256, 128, dn); denim(Q, dn, dn_l)
    for t0 in (0.008, 0.042): Q.stitches(np.abs(Q.T - t0), Q.S, dn_thread)
    sm_ = Q.save(NAME + 'strap', 0.88)
    surf = bvh_of(OBJ('g_shirt'))
    xs = half(y_t) * 0.80
    for sg in (-1, 1):
        pts, nors = [], []
        a_top = sg * (half(y_t) * 0.74 / (TRX * 1.00))
        for i in range(5):
            y = y_t - 0.012 * H + (NT - 0.050 * H - y_t) * i / 4
            p = bib.pos(a_top, min(y, y_t - 0.004 * H), 0.004 * H) if i == 0 else j.pos(a_top, y, 0.007 * H)
            pts.append(p); nors.append(j.normal(a_top, y))
        for i in range(1, 8):
            z = pts[4].z + (-0.55 * TRX - pts[4].z) * i / 7
            x = sg * xs * 1.06
            h_ = hit(surf, Vector((x, 2.5 * H, z)), Vector((0, -1, 0)))
            if h_: pts.append(h_[0] + h_[1] * 0.007 * H); nors.append(h_[1])
        a0 = math.pi - sg * 0.62; a1 = math.pi + sg * 0.55
        y0 = NT - 0.075 * H; y1 = ytop_tr - 0.012 * H
        for i in range(10):
            t = i / 9; a = a0 + (a1 - a0) * t; y = y0 + (y1 - y0) * t
            pts.append(j.pos(a, y, (0.008 + 0.004 * (sg > 0) * math.sin(math.pi * t)) * H)); nors.append(j.normal(a, y))
        uv_tube(f'g_strap{sg}', sm_, pts, 0.016 * H, seg=10, tile=0.12, normals=nors, rt=0.0036 * H)
        buckle(bib, a_top * 0.97, y_t - 0.020 * H, 0.014 * H, 0.011 * H, col='#d8b860', r=0.0040, lift=0.012)
        button57v2(f'bibbtn{sg}', bib.pos(a_top * 0.97, y_t - 0.040 * H, 0.008 * H), bib.normal(a_top, y_t - 0.040 * H), 0.009 * H, '#d8b860', dn_thread, holes=2, weights=body_w)
    # sleeves rolled to just below the elbow: gingham, folded cuff band
    for side in SIDES:
        def tex(Q, hemT):
            gingham(Q, 0.026, red, white)
            hd = Q.T - hemT
            Q.put(Q.cov(hd - 0.020 * H), '#f1d8d2'); Q.stitches(hd - 0.010 * H, Q.S, '#e6c8c0')
        short_sleeve60(side, white, tex, f=1.18, end_k=1.20, k=1.0)
    strip_under60(bare_legs=False); hands()
    boots62('#2f8a4a', high=0.135, sole_c='#35302c', roll='#4aa862', tilt=0.016)
    # red neckerchief with white dots: knot at the front, drop under the chin, two small tails
    kc = tile_paint(0.10, 0.10, 256, 256, '#d83c3c')
    for ix in range(4):
        for iy in range(4):
            kc.disc((ix + 0.5 + 0.5 * (iy % 2)) * 0.025 % 0.10, (iy + 0.5) * 0.025, 0.0045, 0.0045, '#fbf3df')
    kc.cotton(0.0050, 0.0003)
    km = kc.save(NAME + 'kerch', 0.85)
    neck_wrap('kerchief', km, 0.0135 * H, rx=NECK_R + 0.0125 * H, rz=NECK_R * 0.95 + 0.0125 * H, y=NT - 0.004 * H, wob=0.06, dip=0.020, tile=0.1)
    kn = j.pos(0.0, NT - 0.026 * H, 0.010 * H)
    o = small_ball('kknot', km, tuple(kn), (0.020 * H, 0.016 * H, 0.014 * H), 'Spine2', seg=14, rings=9); set_weights(o, body_w)
    for k, (da, L) in enumerate(((-0.22, 0.062), (0.22, 0.056))):
        pts = [j.pos(0.0, NT - 0.030 * H, 0.014 * H), j.pos(da * 0.5, NT - 0.030 * H - L * 0.5 * H, 0.016 * H), j.pos(da, NT - 0.030 * H - L * H, 0.015 * H)]
        uv_tube(f'kerchtail{k}', km, pts, [0.011 * H, 0.015 * H, 0.020 * H], seg=8, tile=0.1, weights=body_w, normals=[j.normal(0.0, NT - 0.03 * H)] * 3, rt=0.0030 * H)
    # hair: a thin white cap and soft white tufts above the ears (the hat covers the rest)
    hm, hl, hd = hair_cols('md')
    table = [(0.0, 0.50), (0.9, 0.40), (1.6, 0.05), (2.3, -0.12), (2.9, -0.24), (math.pi, -0.26)]
    hair_cap2('hair', hm, table, P=1.040)
    for sg in (-1, 1):
        for k, (a, q, r) in enumerate(((1.45, 0.05, 0.16), (1.30, 0.20, 0.14), (1.70, -0.12, 0.15), (1.55, 0.30, 0.12), (1.95, 0.0, 0.13))):
            small_ball(f'tuft{sg}_{k}', (hm, hl, hd)[k % 3], tuple(hair_point(sg * a, q, 1.075)), (hx * r,) * 3, 'Head', seg=10, rings=7)
    # straw hat: domed crown, a wide level brim with a slightly drooping edge, red band, woven straw
    straw = tile_paint(0.12, 0.12, 256, 256, '#dcc17a')
    for k in range(10):
        straw.put(((straw.T / 0.12 * 10 + k) % 2.0 < 1.0).astype(float) * 0.22 * (((np.floor(straw.S / 0.012) + k) % 2)), '#c4a45a')
    straw.cotton(0.0050, 0.0005); straw.put(np.clip(vnoise(straw.S, straw.T, 0.02, 9), 0, 1) * 0.18, '#f0dba0')
    sm_hat = straw.save(NAME + 'strawhat', 0.95)
    Nn = 72; QB = 0.60
    crown_rows = [(QB, 1.082), (0.70, 1.10), (0.84, 1.12), (0.95, 1.10), (0.995, 1.06)]
    brim_rows = [(1.0, 0.0), (1.25, -0.002), (1.52, -0.006), (1.72, -0.016)]
    verts, faces, uvs = [], [], []
    rows = [('c', q, P_) for q, P_ in crown_rows[::-1]] + [('b', k, dy) for k, dy in brim_rows]
    nrow = len(rows)
    for i in range(Nn):
        a = -math.pi + TAU * i / Nn
        for kind, u, v in rows:
            if kind == 'c':
                p_ = hair_point(a, u, v); p_.y += 0.050 * H * sm01((u - QB) / (0.995 - QB)) ** 0.7; verts.append(p_)
            else:
                p0 = hair_point(a, QB, 1.082); c0 = Vector((0, 0, head_c[2]))
                p1 = Vector((p0.x * u, p0.y + v * H, head_c[2] + (p0.z - head_c[2]) * u)); verts.append(p1)
    for i in range(Nn):
        i2 = (i + 1) % Nn
        for r_ in range(nrow - 1):
            faces.append([i * nrow + r_, i2 * nrow + r_, i2 * nrow + r_ + 1, i * nrow + r_ + 1])
            uu = lambda ii: ii / Nn * 7.0
            uvs.append([(uu(i), r_ * 0.5), (uu(i + 1), r_ * 0.5), (uu(i + 1), (r_ + 1) * 0.5), (uu(i), (r_ + 1) * 0.5)])
    hat = mesh_obj('hat', verts, faces, sm_hat, uvs)
    bm = bmesh.new(); bm.from_mesh(hat.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(hat.data); bm.free()
    sol = hat.modifiers.new('thick', 'SOLIDIFY'); sol.thickness = 0.0060 * H; sol.offset = 0
    bpy.context.view_layer.objects.active = hat; bpy.ops.object.modifier_apply(modifier=sol.name)
    for p in hat.data.polygons: p.use_smooth = True
    rigid(hat, 'Head')
    bandm = hmat('hatband', '#c9323a', 0.85)
    ringp = [hair_point(-math.pi + TAU * i / 48, QB + 0.06, 1.106) for i in range(48)]
    band = uv_tube('hatband', bandm, ringp, 0.0150 * H, seg=10, tile=0.12, bone='Head', closed=True)
    bpy.ops.object.select_all(action='DESELECT'); band.select_set(True); hat.select_set(True); bpy.context.view_layer.objects.active = hat; bpy.ops.object.join()
    hat.name = 'm_hat'

# ---- ep 63 outfits

# ---- ep 63 outfits (generated from the ep 60 functions by gen63.py; edit the generated text only for fixes)
HATC = {'red': '#d8323c', 'blue': '#2f6fd0', 'yellow': '#f6c21c'}
HATP = {'red': '#e8454d', 'blue': '#4a85e0', 'yellow': '#ffd23f'}
HATB = {'red': '#b32630', 'blue': '#2457ad', 'yellow': '#d9a40f'}
SHEEP7 = ['.##.##.', '#######', '#######', '#######', '.#####.', '.#...#.', '.#...#.']
def outfit_teo63(hat=None):
    global COAT
    common_skin_parts(); bv = body_bvh()
    yellow, stripe, cream = '#f6ecd2', '#c8323a', '#fbf3df'    # oatmeal knit, darker oatmeal rib
    green, lgreen, thread = '#8a5232', '#b0693c', '#fbf3df'    # teal cord
    ytop_tr = hip_y + 0.092 * H
    j = COAT = Loft('jumper', NT, hip_y + 0.035 * H, coat_keys(hip_y + 0.035 * H, 1.02, 1.02, 1.0), bvh=bv, na=60, folds=0.014, waves=(5, 8, 11), top_fn=neck_fn(), drape=0.3)
    P = j.paint(1024, 512, yellow)
    P.put(((P.T % (0.080 * H)) < 0.038 * H).astype(float), '#c8323a')   # cream and red stripes
    per = 0.050
    P.knit(TAU * j.ref_r / 64, 0.0105, 0.0012)
    for a_ in (1.6, -1.6): P.seam(np.abs(P.S - a_ * j.ref_r), P.T, cream, stitch=False)
    j.fold_shade(P); j.mesh(P.save(NAME + 'jumper', 0.92), neck=NECK_R)
    nb = Loft('crew', NT + 0.006 * H, NT - 0.022 * H, [(NT, NECK_R, NECK_R), (NT - 0.03 * H, NECK_R, NECK_R)], over=[j], lift=0.0048, na=72, top_fn=neck_fn(NT + 0.006 * H), hem_fn=lambda a: NT - 0.020 * H - 0.009 * H * np.cos(a), rows=5, dil=1)
    Q = nb.paint(512, 64, stripe); Q.rib(TAU * nb.ref_r / 54, 0.0016)
    nb.mesh(Q.save(NAME + 'crew', 0.95), neck=NECK_R, facing=0.006, thick=0.003)
    seat = Loft('seat', ytop_tr, hip_y - 0.035 * H, [(ytop_tr, TRX * 0.9, TRX * 0.7), (hip_y + 0.02 * H, TRX * 1.08, TRX * 0.86), (hip_y - 0.04 * H, TRX * 1.02, TRX * 0.74)],
                bvh=bv, over=[j], lift=0.007, na=60, folds=0.010, waves=(4, 7, 9), rows=14, drape=0.2,
                top_fn=lambda a: ytop_tr - 0.007 * H * np.cos(a), hem_fn=lambda a: hip_y - 0.035 * H - 0.008 * H * np.cos(a))
    P = seat.paint(1024, 256, green); P.cord(TAU * seat.ref_r / 72)
    hh = P.T - P.g['HEM']; P.seam(np.abs(P.S), P.T, thread); P.seam(np.abs(np.abs(P.S) - math.pi * seat.ref_r), P.T, thread)
    top_d = P.g['TOP'] - P.T
    P.seam(np.abs(top_d - 0.022 * H), P.S, thread)
    P.stitches(top_d - 0.006 * H, P.S, thread)
    seat.fold_shade(P)
    seat.mesh(P.save(NAME + 'seat', 0.9), facing=0.012)
    y_bot = knee_y + 0.018 * H
    for side, m in SIDES.items():
        def lt(Q, side=side):
            Q.cord(TAU * Q.r_ref / 30)
            Q.seam(np.abs(np.abs(Q.S) - math.pi * Q.r_ref * 0.5), Q.T, thread)
            ky = 0.044 * H                       # the knee patch sits just above the hem, on the front of the leg
            q = np.sqrt((Q.S / (0.046 * H)) ** 2 + ((Q.T - ky) / (0.036 * H)) ** 2)
            Q.put(Q.cov((q - 1) * 0.036 * H), lgreen, 0.0009)
            Q.stitches((q - 0.80) * 0.036 * H, np.arctan2(Q.S, Q.T - ky) * 0.040 * H, thread, dash=0.006, gap=0.004)
            Q.stitches(Q.T - 0.014 * H, Q.S, thread)
        short_leg60(side, green, lt, hip_y + 0.005 * H, y_bot, radii_k=(1.46, 1.36), res=(384, 256))
    y_w = ytop_tr - 0.020 * H; y_t = chest_y + 0.012 * H
    half = lambda y: TRX * (0.72 + (0.54 - 0.72) * sm01((y - y_w) / (y_t - y_w)))
    bib = Loft('bib', y_t, y_w, [(y_w, 0.01, 0.01), (y_t, 0.01, 0.01)], over=[j, seat], lift=0.008, na=24,
               arange=lambda y: (-half(y) / (TRX * 0.92), half(y) / (TRX * 0.92)), rows=18, dil=3, drape=0)
    P = bib.paint(512, 384, green); P.cord(0.0095)
    top_d = P.g['TOP'] - P.T
    hw = np.array([half(y) / (TRX * 0.92) for y in np.linspace(y_w, y_t, 64)])
    edge_d = (np.interp(P.T, np.linspace(y_w, y_t, 64), hw) - np.abs(P.g['A'])) * bib.ref_r
    for d_, along in ((top_d, P.S), (edge_d, P.T)):
        P.stitches(d_ - 0.007 * H, along, thread); P.stitches(d_ - 0.015 * H, along, thread)
    bib_m = P.save(NAME + 'bib', 0.9)
    pk_y = y_w + (y_t - y_w) * 0.52
    def cookie(Q, S, T):
        Q.cord(0.0085)
        ink, wool = '#2b2c33', '#3a3b44'
        Q.disc(0.0, -0.004 * H, 0.023 * H, 0.0165 * H, ink, 0.0016)                       # the black sheep: woolly body
        for dx, dy in ((-0.010, 0.008), (0.0, 0.011), (0.010, 0.008), (-0.014, -0.001), (0.014, -0.001)): Q.disc(dx * H, dy * H, 0.0075 * H, 0.0075 * H, wool, 0.0018)
        Q.disc(-0.026 * H, 0.0, 0.0085 * H, 0.0095 * H, '#4a4b55', 0.0017)               # head
        Q.disc(-0.0285 * H, 0.0015 * H, 0.0018 * H, 0.0018 * H, '#fbf3df', 0.0020)       # eye
        for dx in (-0.010, 0.010): Q.disc(dx * H, -0.0215 * H, 0.0033 * H, 0.0075 * H, ink, 0.0016)   # legs
        Q.stitches(np.abs(T - 0.030 * H), S, thread)
    patch('bibpocket', bib, 0.0, pk_y - 0.010 * H, 0.105 * H, 0.082 * H, cookie, lgreen, lift=0.005, shape='pocket', edge=thread, res=384)
    bib.mesh(bib_m, facing=0.01, thick=0.004)
    Q = tile_paint(0.12, 0.05, 256, 128, green); Q.cord(0.0085)
    for t0 in (0.008, 0.042): Q.stitches(np.abs(Q.T - t0), Q.S, thread)
    sm_ = Q.save(NAME + 'strap', 0.9)
    surf = bvh_of(OBJ('g_jumper'))
    xs = half(y_t) * 0.80
    for sg in (-1, 1):
        pts, nors = [], []
        a_top = sg * (half(y_t) * 0.78 / (TRX * 0.92))
        for i in range(5):
            y = y_t - 0.012 * H + (NT - 0.050 * H - y_t) * i / 4
            p = bib.pos(a_top, min(y, y_t - 0.004 * H), 0.004 * H) if i == 0 else j.pos(a_top, y, 0.007 * H)
            pts.append(p); nors.append(j.normal(a_top, y))
        for i in range(1, 8):    # over the top of the shoulder
            z = pts[4].z + (-0.55 * TRX - pts[4].z) * i / 7
            x = sg * xs * (1.06)
            h_ = hit(surf, Vector((x, 2.5 * H, z)), Vector((0, -1, 0)))
            if h_: pts.append(h_[0] + h_[1] * 0.007 * H); nors.append(h_[1])
        a0 = math.pi - sg * 0.62; a1 = math.pi + sg * 0.55
        y0 = NT - 0.075 * H; y1 = ytop_tr - 0.012 * H
        for i in range(10):
            t = i / 9; a = a0 + (a1 - a0) * t; y = y0 + (y1 - y0) * t
            pts.append(j.pos(a, y, (0.008 + 0.004 * (sg > 0) * math.sin(math.pi * t)) * H)); nors.append(j.normal(a, y))
        uv_tube(f'g_strap{sg}', sm_, pts, 0.017 * H, seg=10, tile=0.12, normals=nors, rt=0.0038 * H)
        buckle(bib, a_top * 0.97, y_t - 0.020 * H, 0.015 * H, 0.012 * H, r=0.0040, lift=0.012)
        button57v2(f'bibbtn{sg}', bib.pos(a_top * 0.97, y_t - 0.040 * H, 0.008 * H), bib.normal(a_top, y_t - 0.040 * H), 0.010 * H, '#f4ead2', '#8a7a5a', holes=2, weights=body_w)
    for side in SIDES:
        def tex(Q, hemT):
            hd = Q.T - hemT
            cuff = Q.cov(hd - 0.022 * H)
            Q.put(((Q.T % (0.080 * H)) < 0.038 * H).astype(float), '#c8323a'); Q.put(1 - cuff, stripe); Q.knit(TAU * Q.r_ref / 24, 0.0100, 0.0012, mask=cuff); Q.rib(TAU * Q.r_ref / 22, mask=1 - cuff)
            Q.stitches(hd - 0.010 * H, Q.S, '#b8a67a')
        short_sleeve60(side, yellow, tex, f=0.74, end_k=1.12)
    strip_under60(bare_legs=True); hands()
    shoe60('#f7f5ef', sole_c='#fbfaf4', lace='#c8323a', rim='#c8323a', toe='#ffffff', stripe='#c8323a')
    scm = knit_tile('#e3a82a', 'knit', stripes=[(0.0, 0.10, '#fbf3df'), (0.5, 0.60, '#fbf3df')])
    neck_wrap('scarf', scm, 0.026 * H, y=NT - 0.004 * H, dip=0.016, wob=0.10)
    scarf_end('scarfend', scm, j, [(0.35, NT - 0.015 * H), (0.30, NT - 0.080 * H), (0.34, NT - 0.150 * H)], 0.020 * H, 0.0045 * H, lift=0.016, fringe='#e3a82a')
    hm, hl, hd = hair_cols('te')
    under = [(0.0, 0.62), (0.62, 0.52), (1.30, 0.06), (2.0, -0.36), (2.6, -0.56), (math.pi, -0.62)]
    hair_cap2('hair', hm, under, P=1.045)
    n = 230
    hat_t = [(0.0, 0.66), (0.62, 0.58), (1.30, 0.34), (2.0, 0.14), (math.pi, 0.02)]
    for i in range(n):
        q = 1 - 1.75 * (i + 0.5) / n; a = ((i * 2.399963 + math.pi) % math.tau) - math.pi
        if q < interp_lin(under, a) + 0.02 or (hat and q > interp_lin(hat_t, a) - 0.02): continue
        small_ball(f'curl{i}', (hm, hl, hd)[i % 3], tuple(hair_point(a, q, 1.075)), (hx * 0.12,) * 3, 'Head', seg=8, rings=6)
    for i, (a, q, r) in enumerate(((-0.62, 0.55, 0.12), (-0.40, 0.50, 0.10), (-0.24, 0.57, 0.12), (-0.04, 0.52, 0.11), (0.15, 0.58, 0.12), (0.31, 0.49, 0.09), (0.45, 0.56, 0.11), (0.64, 0.53, 0.12))):
        small_ball(f'fringe{i}', (hm, hl, hd)[i % 3], tuple(hair_point(a, q, 1.07)), (hx * r * 0.85,) * 3, 'Head', seg=10, rings=7)
    if not hat:   # the little tuft on the crown
        for k, (a_, q_, tl) in enumerate(((-0.08, 0.96, -18), (0.04, 1.0, 0), (0.16, 0.96, 18))):
            small_ball(f'tuft{k}', (hm, hl, hd)[k % 3], tuple(hair_point(a_, q_, 1.10)), (hx * 0.075, hx * 0.17, hx * 0.075), 'Head', seg=8, rings=6, tilt=tl)
    if hat: hat57(HATC[hat], hat_t, P=1.14, pom=HATP[hat], brim=0.16, brim_col=HATB[hat])

def thigh_w_back(p):
    # v2: the rear panel of a pinafore follows the pelvis, not the thighs, so a deep bend does not swing it out behind as a balloon
    w = thigh_w(p)
    if p.y >= hip_y + 0.05 * H or p.z >= 0: return w
    k = 0.85 * sm01(-p.z / (torso_rx * 0.25))
    th = w.get('LeftUpLeg', 0) + w.get('RightUpLeg', 0)
    mv = th * k
    out = {'Hips': w.get('Hips', 0) + mv, 'LeftUpLeg': w.get('LeftUpLeg', 0) * (1 - k), 'RightUpLeg': w.get('RightUpLeg', 0) * (1 - k)}
    return out

def outfit_ama63(hat=None):
    global COAT
    common_skin_parts(); bv = body_bvh()
    teal, dark, lilac, thread, white, coral = '#e0a526', '#b9821a', '#fff1cf', '#fff1cf', '#f7f1e6', '#f2867c'   # teal -> coral-pink pinafore, lilac -> white tee
    mint = '#e8604c'
    plum = '#7b5cc4'
    hem = hip_y - 0.66 * (hip_y - knee_y)     # mid thigh
    g = COAT = Loft('tunic', NT, hem, coat_keys(hem, 1.00, 1.12, 1.24, rzk=0.80), bvh=bv, na=72, folds=0.038, waves=(5, 8, 12), back_drop=0.010 * H, top_fn=neck_fn(), weights=thigh_w_back, hang=WAIST)
    P = g.paint(1024, 512, teal); P.cotton(0.0052, 0.0004); R = g.ref_r
    hh = P.T - P.g['HEM']
    P.put(P.cov(np.abs(hh - 0.034 * H) - 0.0075 * H), lilac)               # hem band
    T0 = P.T; P.T = hh
    rep = TAU * R / 28
    P.cross(DIAMOND5, 0.0, 0.052 * H, 0.0042 * H, mint, rep=rep)
    P.T = T0
    P.stitches(hh - 0.012 * H, P.S, thread); P.stitches(hh - 0.0225 * H, P.S, thread)
    P.seam(np.abs(P.S + 0.0), P.T, thread, stitch=False)
    for a_ in (1.55, -1.55, math.pi): P.seam(np.abs(P.S - a_ * R), P.T, thread, stitch=False)
    g.fold_shade(P)
    m = P.save(NAME + 'tunic', 0.9)
    def pk(Q, S, T):
        Q.cotton(0.0052, 0.0004)
        Q.put(Q.cov(np.abs(T - 0.026 * H) - 0.0055 * H), lilac)
        Q.disc(0.0, -0.006 * H, 0.0070 * H, 0.0070 * H, white, 0.0010)
        Q.disc(0.0, -0.006 * H, 0.0030 * H, 0.0030 * H, mint, 0.0014)
    for sg in (-1, 1): patch(f'pocket{sg}', g, sg * 0.70, hip_y + 0.004 * H, 0.086 * H, 0.074 * H, pk, dark, lift=0.0055, shape='pocket', edge=thread, res=192)
    for k, y in enumerate((NT - 0.040 * H, NT - 0.075 * H, NT - 0.110 * H)):
        btn_on(f'btn{k}', g, 0.0, y, 0.0105, lilac, thread, holes=2, lift=0.0045)
    g.mesh(m, neck=NECK_R, thick=0.0052)
    yoke_hem = lambda a: NT - 0.050 * H - 0.034 * H * np.cos(a) ** 2
    yk = Loft('yoke', NT + 0.002 * H, NT - 0.09 * H, [(NT, NECK_R, NECK_R), (NT - 0.12 * H, NECK_R, NECK_R)], over=[g], lift=0.0075, na=72, top_fn=neck_fn(NT + 0.002 * H), hem_fn=yoke_hem, dil=1)
    Q = yk.paint(768, 256, '#f7f1e6'); Q.cotton(0.0052, 0.0004)
    Q.put(((Q.T % (0.040 * H)) < 0.016 * H).astype(float), plum)
    hh = Q.T - Q.g['HEM']
    Q.col *= (1 - 0.10 * Q.cov(hh - 0.004 * H))[..., None]
    Q.stitches(hh - 0.010 * H, Q.S, thread)
    for i in range(7):      # a little white daisy dot row along the yoke edge
        pass
    Q.vline(0.0, thread, stitch=False)
    yk.mesh(Q.save(NAME + 'yoke', 0.9), neck=NECK_R, facing=0.012, thick=0.004)
    for side in SIDES:
        def tex(Q, hemT):
            Q.cotton(0.0052, 0.0004)
            Q.put(((Q.T % (0.040 * H)) < 0.016 * H).astype(float), plum)   # patterned shirt
            hd = Q.T - hemT
            Q.stitches(hd - 0.010 * H, Q.S, '#e6dcc4'); Q.stitches(hd - 0.020 * H, Q.S, '#e6dcc4')
        short_sleeve60(side, white, tex, f=0.72, end_k=1.30, k=1.08)
        def tt(Q): Q.rib(TAU * Q.r_ref / 30, 0.0011)
        leg57(side, mint, tt, knee_y + 0.05 * H, radii_k=(1.06, 1.02, 0.94), res=(256, 384))   # mint knee socks
    strip_under60(bare_legs=False); hands()
    sandals60('#fbf7ee', '#fbf7ee', sole_c='#fbf7ee')
    hm, hl, hd = hair_cols('am')
    table = [(0.0, 0.66), (0.62, 0.48), (1.30, -0.10), (2.0, -0.45), (2.6, -0.64), (math.pi, -0.68)]
    hair_cap2('hair', hm, table, P=1.055)
    for sg in (-1, 1):
        lock(f'part{sg}', hl, sg * 0.05, 0.80, 0.02, hx * 0.15, P=1.052, bend=sg * 1.15, K=10)
        lock(f'part2{sg}', hd, sg * 0.03, 0.92, 0.30, hx * 0.14, P=1.050, bend=sg * 1.30, K=10)
    tie = hmat('tieAm', '#19b5c4', 0.5); clip = hmat('clipAm', '#ffd23f', 0.4)
    for sg in (-1, 1):   # two puffy low buns behind the ears, bright ties, a star clip at the fringe
        a_ = sg * 1.78
        c0 = Vector(hair_point(a_, -0.12, 1.20))
        for k, (dx, dy, dz, rr) in enumerate(((0, 0, 0, 0.30), (0.10, 0.10, 0.0, 0.20), (-0.10, 0.10, 0.04, 0.20), (0.06, -0.12, 0.0, 0.20), (-0.10, -0.10, -0.03, 0.19), (0.0, 0.0, -0.12, 0.20))):
            small_ball(f'bun{sg}_{k}', (hm, hl, hd)[k % 3], tuple(c0 + Vector((sg * dx * hx, dy * hx, dz * hx))), (hx * rr,) * 3, 'Head', seg=12, rings=8)
        small_ball(f'tie{sg}', tie, tuple(Vector(hair_point(a_, 0.10, 1.10))), (hx * 0.13, hx * 0.075, hx * 0.13), 'Head', seg=10, rings=7)
        small_ball(f'clip{sg}', clip, tuple(Vector(hair_point(sg * 0.62, 0.62, 1.07))), (hx * 0.09,) * 3, 'Head', seg=10, rings=7)
    if hat: hat57(HATC[hat], [(0.0, 0.74), (0.62, 0.64), (1.30, 0.30), (2.0, 0.06), (math.pi, -0.10)], P=1.155, pom=HATP[hat], brim=0.15, brim_col=HATB[hat])

def outfit_nico63(hat=None):
    global COAT
    common_skin_parts(); bv = body_bvh()
    sky, sky2, navy, navy2, thread = '#2f98a6', '#7ccfd0', '#9a5a38', '#b87048', '#f1ecfb'   # sky -> lilac tee
    ytop_tr = hip_y + 0.060 * H
    seat = Loft('seat', ytop_tr, hip_y - 0.035 * H, [(ytop_tr, TRX * 0.96, TRX * 0.76), (hip_y + 0.02 * H, TRX * 1.10, TRX * 0.88), (hip_y - 0.04 * H, TRX * 1.04, TRX * 0.76)],
                bvh=bv, lift=0.007, na=60, folds=0.008, waves=(4, 7, 9), rows=14, drape=0.2,
                top_fn=lambda a: ytop_tr - 0.007 * H * np.cos(a), hem_fn=lambda a: hip_y - 0.035 * H - 0.008 * H * np.cos(a))
    P = seat.paint(1024, 256, navy); P.twill(0.0065, 0.0004)
    P.seam(np.abs(P.S), P.T, thread, stitch=False)
    seat.fold_shade(P); seat.mesh(P.save(NAME + 'seat', 0.88), facing=0.012)
    y_bot = knee_y + 0.075 * H
    for side, m in SIDES.items():
        def lt(Q, side=side):
            Q.twill(0.0065, 0.0004)
            Q.seam(np.abs(np.abs(Q.S) - math.pi * Q.r_ref * 0.5), Q.T, '#5c70b0')
            Q.stitches(Q.T - 0.014 * H, Q.S, '#9aaad8')
            Q.seam(np.abs(Q.T - 0.020 * H), Q.S, navy2, stitch=False)
        short_leg60(side, navy, lt, hip_y + 0.005 * H, y_bot, radii_k=(1.38, 1.30), res=(384, 256))
    hem = hip_y + 0.030 * H
    g = COAT = Loft('shirt', NT, hem, coat_keys(hem, 1.06, 1.10, 1.14, rzk=0.90), bvh=bv, over=[seat], lift=0.007, na=72, folds=0.030, waves=(5, 7, 11), back_drop=0.010 * H, top_fn=neck_fn())
    P = g.paint(1024, 512, sky); P.cotton(0.0050, 0.00040); R = g.ref_r
    for a_ in (1.55, -1.55, math.pi): P.seam(np.abs(P.S - a_ * R), P.T, thread, stitch=False)
    P.seam(np.abs(P.S + 0.0), P.T, '#1f6f7a', stitch=False)   # cardigan front
    g.fold_shade(P); hem_stitch(P, thread, at=0.012)
    m = P.save(NAME + 'shirt', 0.9)
    def pkn(Q, S, T):
        Q.cotton(0.0050, 0.0004)
    patch('patchA', g, 0.50, chest_y - 0.030 * H, 0.080 * H, 0.070 * H, pkn, '#e0a526', lift=0.0055, shape='round', edge=thread, res=192)
    patch('patchB', g, -0.62, hip_y + 0.075 * H, 0.090 * H, 0.074 * H, pkn, '#e8604c', lift=0.0055, shape='pocket', edge=thread, res=192)
    for k_, y_ in enumerate((NT - 0.050 * H, NT - 0.095 * H, NT - 0.140 * H)):
        btn_on(f'btn{k_}', g, 0.0, y_, 0.0105, '#f1ecfb', thread, holes=2, lift=0.0045)
    g.mesh(m, neck=NECK_R, thick=0.0050)
    pts, nors = [], []
    for i_ in range(14):   # satchel strap across the chest to the back hip
        t_ = i_ / 13; a_ = 1.15 + (-1.9 - 1.15) * t_; y_ = (NT - 0.045 * H) + (hip_y + 0.010 * H - (NT - 0.045 * H)) * t_
        pts.append(g.pos(a_, y_, 0.011 * H)); nors.append(g.normal(a_, y_))
    uv_tube('satchelstrap', hmat('satchelstrap', '#e0a526', 0.7), pts, 0.013 * H, seg=8, tile=0.12, normals=nors, weights=body_w, rt=0.0035 * H)
    small_ball('satchel', hmat('satchelbag', '#c9871a', 0.75), tuple(g.pos(-2.55, hip_y + 0.010 * H, 0.030 * H)), (0.050 * H, 0.040 * H, 0.020 * H), 'Spine', seg=12, rings=8)
    nb = Loft('crew', NT + 0.006 * H, NT - 0.022 * H, [(NT, NECK_R, NECK_R), (NT - 0.03 * H, NECK_R, NECK_R)], over=[g], lift=0.0048, na=72, top_fn=neck_fn(NT + 0.006 * H), hem_fn=lambda a: NT - 0.020 * H - 0.009 * H * np.cos(a), rows=5, dil=1)
    Q = nb.paint(512, 64, sky2); Q.rib(TAU * nb.ref_r / 54, 0.0016)
    nb.mesh(Q.save(NAME + 'crew', 0.95), neck=NECK_R, facing=0.006, thick=0.003)
    for side in SIDES:
        def tex(Q, hemT):
            Q.cotton(0.0050, 0.00040)
            hd = Q.T - hemT
            Q.stitches(hd - 0.010 * H, Q.S, thread); Q.seam(np.abs(hd - 0.0035 * H), Q.S, sky2, stitch=False)
        short_sleeve60(side, sky, tex, f=0.72, end_k=1.10)
    strip_under60(bare_legs=True); hands()
    shoe60('#fbfaf6', sole_c='#fbfaf4', lace='#ffffff', rim='#e6edf7', toe='#ffffff', stripe='#fbfaf4')
    hm, hl, hd = hair_cols('ni')
    table = [(0.0, 0.60), (0.62, 0.50), (1.30, -0.02), (2.0, -0.42), (2.6, -0.62), (math.pi, -0.66)]
    hair_cap2('hair', hm, table, P=1.045)
    hair_locks(table, 30, hx * 0.12, (hm, hl, hd), bend_fn=lambda a: 0.2, qe_jit=0.01, q0=(0.58, 0.66))
    if not hat:   # one cowlick standing up at the crown
        for k, (a_, q_, tl) in enumerate(((0.32, 0.90, 22), (0.40, 0.84, 32))):
            small_ball(f'cowlick{k}', (hm, hl, hd)[k % 3], tuple(hair_point(a_, q_, 1.10)), (hx * 0.06, hx * 0.16, hx * 0.06), 'Head', seg=8, rings=6, tilt=tl)
    if not hat:
      for k, (a0, q0, qe, bend) in enumerate(((-0.95, 0.66, 0.30, 0.50), (-0.66, 0.69, 0.40, 0.62), (-0.42, 0.70, 0.44, 0.68), (-0.20, 0.70, 0.46, 0.66), (0.02, 0.69, 0.48, 0.62), (0.30, 0.68, 0.48, 0.55))):
          lock(f'sweep{k}', (hm, hl, hd)[k % 3], a0, q0, qe, hx * 0.17, P=1.085, bend=bend, K=10)
    v2_glasses(hmat('glasses', '#3d5a9e', 0.3))
    if hat: hat57(HATC[hat], [(0.0, 0.73), (0.62, 0.66), (1.30, 0.36), (2.0, 0.10), (math.pi, -0.04)], P=1.155, pom=HATP[hat], brim=0.15, brim_col=HATB[hat])

def outfit_granny63():
    global COAT
    common_skin_parts(); bv = body_bvh()
    lav, lrib, plum, white, red, green, thread = '#b9a0e0', '#9c80cc', '#7d4f78', '#fbf6e8', '#7d5ca8', '#6f9a6d', '#f4ead2'
    y_w = WAIST
    hemy = knee_y - 0.45 * (knee_y - ankle_y)      # calf length
    cream, pink, gold, blue = '#f6efdc', '#e8788c', '#f5c542', '#7ab0e4'
    sage, sage2 = '#a9bea0', '#8da587'
    red, green = '#7d5ca8', '#6f9a6d'     # embroidery: lavender and sage, no red
    skirt = Loft('skirt', y_w + 0.012 * H, hemy,
                 [(y_w + 0.012 * H, TRX * 0.90, TRX * 0.74), (y_w - 0.05 * H, TRX * 1.10, TRX * 0.96), (hip_y - 0.02 * H, TRX * 1.24, TRX * 1.08), (hemy, TRX * 1.42, TRX * 1.28)],
                 bvh=bv, na=84, folds=0.075, waves=(7, 10, 15), back_drop=0.014 * H, gathers=0.007, gather_n=30, weights=body_w, hang=y_w - 0.02 * H)
    blouse = Loft('blouse', NT, y_w - 0.02 * H, coat_keys(y_w - 0.02 * H, 1.0, 1.0, 1.0), bvh=bv, na=72, top_fn=neck_fn(), drape=0)
    def gap(y):
        keys = [(hip_y - 0.05 * H, 0.70), (y_w - 0.03 * H, 0.54), (chest_y, 0.44), (NT + 0.02 * H, 0.20)]
        g_ = float(np.interp(y, [k[0] for k in keys], [k[1] for k in keys]))
        return g_
    card = COAT = Loft('cardigan', NT, hip_y - 0.035 * H, coat_keys(hip_y - 0.035 * H, 1.10, 1.30, 1.36, rzk=0.88), bvh=bv, over=[skirt, blouse], lift=0.008, na=80,
                       folds=0.032, waves=(7, 10, 13), back_drop=0.022 * H, top_fn=neck_fn(), arange=lambda y: (gap(y), TAU - gap(y)), dila=2)
    # ---- skirt
    P = skirt.paint(1024, 1024, sage); P.cotton(0.0058, 0.0004)       # sage linen
    hh = hem_stitch(P, '#e0c8a8', at=0.014, double=True)
    P.put(P.cov(np.abs(hh - 0.040 * H) - 0.0060 * H), sage2)
    for a_ in (1.6, -1.6, math.pi): P.seam(np.abs(P.S - a_ * skirt.ref_r), P.T, '#e0c8a8', stitch=False)
    skirt.fold_shade(P)
    skirt.mesh(P.save(NAME + 'skirt', 0.9), facing=0.04, thick=0.005)
    # ---- blouse
    P = blouse.paint(512, 512, cream); P.cotton(0.0050, 0.0003)
    blouse.mesh(P.save(NAME + 'blouse', 0.85), neck=NECK_R, facing=0)
    # ---- cardigan
    P = card.paint(1024, 1024, lav)
    A, Y = P.g['A'], P.T
    gy_ = np.linspace(Y.min(), Y.max(), 96); gv_ = np.array([gap(y) for y in gy_])
    G = np.interp(Y, gy_, gv_)
    R = card.ref_r
    edge = np.where(A < math.pi, (A - G), (TAU - G - A)) * R      # metres in from either front edge
    P.knit(TAU * R / 120, 0.0115, 0.0013)
    S0 = P.S; P.S = edge
    P.cable(0.068 * H, width=0.030 * H, period=0.062 * H)
    P.S = S0
    band = P.cov(edge - 0.030 * H)
    P.put(band, lrib)
    S0, T0 = P.S, P.T; P.S, P.T = P.T, edge
    P.rib(0.0095, mask=band)
    P.S, P.T = S0, T0
    P.seam(np.abs(edge - 0.031 * H), P.T, thread, stitch=False)
    hh = P.T - P.g['HEM']
    hb = P.cov(hh - 0.032 * H)
    P.put(hb, lrib); P.rib(TAU * R / 112, mask=hb)
    P.seam(np.abs(hh - 0.033 * H), P.S, thread, stitch=False)
    for a_ in (1.55, TAU - 1.55, math.pi): P.seam(np.abs(P.S - a_ * R), P.T, thread, stitch=False)
    card.fold_shade(P)
    card_m = P.save(NAME + 'cardigan', 0.95)
    btn_ys = [chest_y + 0.012 * H - k * (chest_y + 0.012 * H - (hip_y + 0.040 * H)) / 4 for k in range(5)]
    for k, y in enumerate(btn_ys):
        a = gap(y) + 0.016 * H / card.radius(gap(y), y)
        btn_on(f'btn{k}', card, a, y, 0.0105, '#fbf7ee', '#9c80cc', holes=4, lift=0.0035)
        o = tube(f'bhole{k}', hmat('bhole', '#7a5cb0', 0.8), [card.pos(TAU - a - 0.008 * H / card.radius(a, y), y, 0.0016 * H), card.pos(TAU - a, y, 0.0022 * H), card.pos(TAU - a + 0.008 * H / card.radius(a, y), y, 0.0016 * H)], 0.0026 * H, seg=6, bones=None)
        set_weights(o, body_w)
    card.mesh(card_m, neck=NECK_R, thick=0.0055)
    # ---- Peter Pan collar: two rounded lobes with red dots
    for sg in (-1, 1):
        def lobe(Q, S, T, sg=sg):
            Q.cotton()
            for dx, dy, r in ((-0.0042, 0.0012, 0.0050), (0.0042, 0.0012, 0.0050), (0.0, -0.0040, 0.0046)):
                Q.disc(dx * H - sg * 0.006 * H, dy * H - 0.004 * H, r * H, r * H, red, 0.0010)
            Q.stitches(np.abs(np.hypot(S / 0.033, T / 0.021) - 1.0) * 0.022 * H, np.arctan2(S, T) * 0.03 * H, '#e8c8c8')
        base = blouse
        def shp(th, sg=sg):
            x, y = math.cos(th), math.sin(th)
            return (x, y * (1.0 + 0.10 * x * sg) + 0.22 * x * sg)
        patch(f'lobe{sg}', blouse, sg * 0.40, NT - 0.030 * H, 0.086 * H, 0.056 * H, lobe, white, lift=0.020, shape=shp, edge=white, res=192, gate=False, weights=spine_w)
    # ---- apron: one smooth sheet over the cardigan edge
    ab = hemy + 0.070 * H
    aw = lambda y: 0.95 + (0.80 - 0.95) * sm01((y - ab) / (y_w - ab))
    def ahem(a):
        a = np.abs(a); k = np.clip((a - 0.66) / 0.29, 0, 1)
        return ab + 0.045 * H * (1 - np.sqrt(1 - k * k))
    apron = Loft('apron', y_w, ab, [(ab, 0.02, 0.02), (y_w, 0.02, 0.02)], over=[skirt, card, blouse], lift=0.011, na=60, folds=0.040, waves=(5, 9, 13), back_drop=0.0,
                 gathers=0.005, gather_n=22, arange=lambda y: (-aw(y), aw(y)), hem_fn=lambda a: ahem(a) - 0.010 * H * (0.5 + 0.5 * np.sin(9 * a + 1.2)), weights=body_w, dil=6, dila=4, drape=0.8)
    P = apron.paint(1024, 1024, white); P.cotton(0.0050, 0.00035)
    R = apron.ref_r; hh = P.T - P.g['HEM']
    for i in range(9):       # cross-stitch garland of hearts and cookie stars just above the hem
        a_ = -0.68 + 1.36 * i / 8
        T0 = P.T; P.T = hh
        P.cross(SHEEP7 if i % 2 == 0 else STAR7, a_ * R, 0.075 * H + 0.006 * H * math.sin(i * 1.7), 0.0047 * H, '#33343c' if i % 2 == 0 else green)
        P.T = T0
    S0 = P.S; P.T = hh
    wav = hh - 0.050 * H - 0.006 * H * np.cos(P.S / R * 16 / 1.36 * math.pi)
    P.stitches(wav, P.S, green, dash=0.006, gap=0.003, width=0.0016)
    P.stitches(hh - 0.104 * H, P.S, red, width=0.0014)
    P.T = P.g['Y']
    for x_ in (-0.36, 0.36): P.vline(x_ * R, '#e4dccb', stitch=False)
    edge_d = (np.interp(P.T, np.linspace(ab, y_w, 64), [aw(y) for y in np.linspace(ab, y_w, 64)]) - np.abs(P.g['A'])) * R
    P.stitches(edge_d - 0.006 * H, P.T, red); P.stitches(hh - 0.006 * H, P.S, red)
    apron.fold_shade(P)
    apron_m = P.save(NAME + 'apron', 0.85)
    pk_y = y_w - 0.085 * H
    def pocket(Q, S, T):
        Q.cotton(0.0050, 0.00035)
        Q.cross(SHEEP7, 0.0, -0.008 * H, 0.0062 * H, '#33343c')
        Q.put(Q.cov(np.abs(T - 0.030 * H) - 0.0075 * H), '#f1ece0', 0.0008)
        Q.stitches(np.abs(T - 0.020 * H), S, red)
    patch('apronpocket', apron, 0.0, pk_y, 0.175 * H, 0.090 * H, pocket, white, lift=0.006, shape='pocket', edge=red, res=320)
    apron.mesh(apron_m, facing=0.012, thick=0.0045)
    path = [(-aw(y) + 0.085, y) for y in (y_w - 0.030 * H, y_w - 0.14 * H, ab + 0.09 * H)]
    path += [(-0.66, ab + 0.030 * H), (0.0, ab + 0.028 * H), (0.66, ab + 0.030 * H)]
    path += [(aw(y) - 0.085, y) for y in (ab + 0.09 * H, y_w - 0.14 * H, y_w - 0.030 * H)]
    rickrack57('rickrack', red, apron, path, 0.0045, 0.015, 0.0028, lift=0.0045)
    # ---- bib, neck strap, waistband, bow
    y_bt = chest_y - 0.010 * H
    bw = lambda y: TRX * (0.45 + (0.37 - 0.45) * sm01((y - y_w) / (y_bt - y_w)))
    bib = Loft('bib', y_bt, y_w - 0.01 * H, [(y_w, 0.02, 0.02), (y_bt, 0.02, 0.02)], over=[blouse], lift=0.0058, na=30,
               arange=lambda y: (-bw(y) / (TRX * 0.92), bw(y) / (TRX * 0.92)), dil=3, drape=0, rows=20)
    P = bib.paint(512, 384, white); P.cotton(0.0050, 0.00035)
    top_d = P.g['TOP'] - P.T
    ed = (np.interp(P.T, np.linspace(y_w, y_bt, 48), [bw(y) / (TRX * 0.92) for y in np.linspace(y_w, y_bt, 48)]) - np.abs(P.g['A'])) * bib.ref_r
    P.stitches(ed - 0.006 * H, P.T, red); P.stitches(top_d - 0.007 * H, P.S, red)
    P.cross(SHEEP7, 0.0, y_bt - 0.050 * H, 0.0052 * H, '#33343c')
    for x_ in (-0.045, 0.045): P.cross(STAR7, x_ * H, y_bt - 0.060 * H, 0.0032 * H, green)
    bib.mesh(P.save(NAME + 'bib', 0.85), facing=0.008, thick=0.004)
    a1 = bw(y_bt) / (TRX * 0.92)
    rickrack57('bibrick', red, bib, [(-a1 + 0.02, y_bt - 0.016 * H), (0.0, y_bt - 0.016 * H), (a1 - 0.02, y_bt - 0.016 * H)], 0.0036, 0.013, 0.0026, lift=0.005)
    Q = tile_paint(0.12, 0.04, 256, 96, white); Q.cotton(); Q.stitches(np.abs(Q.T - 0.006), Q.S, red); Q.stitches(np.abs(Q.T - 0.034), Q.S, red)
    strapm = Q.save(NAME + 'bibstrap', 0.85)
    for sg in (-1, 1):
        a_ = sg * (a1 - 0.035)
        pts = [bib.pos(a_, y_bt - 0.006 * H, 0.004 * H), blouse.pos(a_ * 1.06, y_bt + 0.030 * H, 0.006 * H), blouse.pos(a_ * 1.55, NT - 0.012 * H, 0.008 * H), card.pos(sg * 1.55, NT + 0.004 * H, 0.006 * H), card.pos(sg * 2.4, NT + 0.004 * H, 0.006 * H), card.pos(sg * math.pi, NT - 0.004 * H, 0.006 * H)]
        nors = [bib.normal(a_, y_bt - 0.01 * H), blouse.normal(a_, y_bt + 0.03 * H), blouse.normal(a_ * 1.5, NT - 0.02 * H), card.normal(sg * 1.55, NT - 0.01 * H), card.normal(sg * 2.4, NT - 0.01 * H), card.normal(sg * math.pi, NT - 0.02 * H)]
        uv_tube(f'bibstrap{sg}', strapm, pts, 0.0125 * H, seg=10, tile=0.12, weights=spine_w, normals=nors, rt=0.0032 * H)
        o = small_ball(f'strapbtn{sg}', hmat('btnred', red, 0.4), tuple(bib.pos(a_, y_bt - 0.010 * H, 0.009 * H)), (0.009 * H, 0.009 * H, 0.005 * H), 'Spine2', seg=14, rings=9); set_weights(o, spine_w)
    wb = Loft('waistband', y_w + 0.016 * H, y_w - 0.010 * H, [(y_w - 0.02 * H, 0.02, 0.02), (y_w + 0.02 * H, 0.02, 0.02)], over=[card, apron, blouse, skirt], lift=0.0055, na=80, dil=1, drape=0, rows=4,
              top_fn=lambda a: y_w + 0.016 * H - 0.008 * H * np.cos(a), hem_fn=lambda a: y_w - 0.010 * H - 0.008 * H * np.cos(a))
    Q = wb.paint(768, 96, white); Q.cotton()
    hh = Q.T - Q.g['HEM']; Q.stitches(hh - 0.005 * H, Q.S, red); Q.stitches((Q.g['TOP'] - Q.T) - 0.005 * H, Q.S, red)
    wb.mesh(Q.save(NAME + 'waistband', 0.85), facing=0, thick=0.004)
    # soft bow tied at the back
    p = wb.pos(math.pi, y_w + 0.008 * H, 0.008 * H)
    bowm = hmat('bowGr', white, 0.8)
    before = set(bpy.data.objects)
    make_bow('apronbow', bowm, 0.0, p.y, 0.0, 1.0, bone='Hips', tails=False)
    for o in set(bpy.data.objects) - before:
        for v in o.data.vertices:
            x, y, z = C(v.co); v.co = B((-x, y, p.z - z))
    for sg in (-1, 1):
        pts = [p + Vector((0, 0, -0.004 * H)), wb.pos(math.pi + sg * 0.12, y_w - 0.045 * H, 0.012 * H) if False else card.pos(math.pi + sg * 0.14, y_w - 0.055 * H, 0.012 * H), card.pos(math.pi + sg * 0.24, y_w - 0.118 * H, 0.012 * H)]
        o = tube(f'bowtail{sg}', bowm, pts, [0.010 * H, 0.016 * H, 0.020 * H], [0.004 * H] * 3, seg=8, bones=None); set_weights(o, rigid_fn('Hips'))
    # ---- snug sleeves (below the elbow, no full cuff), bare shins, low shoes
    for side in SIDES:
        def tex(Q, hemT):
            hd = Q.T - hemT
            Q.knit(TAU * Q.r_ref / 30, 0.0115)
            Q.cable(0.0, width=0.024 * H, period=0.056 * H, depth=0.0028)
            cuff = Q.cov(hd - 0.026 * H)
            Q.put(1 - cuff, lrib); Q.rib(TAU * Q.r_ref / 24, mask=1 - cuff)
            Q.seam(np.abs(hd - 0.027 * H), Q.S, thread, stitch=False)
        short_sleeve60(side, lav, tex, f=1.28, end_k=1.00, k=1.05, rough=0.95, end_in=limb * 0.86)
    strip_under60(bare_legs=True); hands()
    shoe60('#8a6f98', sole_c='#e8dcc8', kind='leather', rim='#e8dcc8', stripe='#e8dcc8', high=ankle_y / H + 0.022)   # felt slippers
    hm = hmat('hairGr', '#cfd2da', 0.6); hl = hmat('hairGrl', '#e4e6ee', 0.6); hd = hmat('hairGrd', '#b9bdca', 0.6)
    table = [(0.0, 0.64), (0.62, 0.48), (1.30, -0.06), (2.0, -0.42), (2.6, -0.62), (math.pi, -0.66)]
    hair_cap2('hair', hm, table, P=1.06, thick=0.014)
    for sg in (-1, 1):
        lock(f'part{sg}', hl, sg * 0.05, 0.82, 0.10, hx * 0.18, P=1.055, bend=sg * 1.20, K=10)
        lock(f'part2{sg}', hd, sg * 0.04, 0.93, 0.34, hx * 0.14, P=1.062, bend=sg * 1.35, K=10)
    bc = Vector((0, fy(1.06), head_c[2] - hz * 0.34))
    small_ball('bun', hm, tuple(bc), (hx * 0.44, hy * 0.36, hz * 0.44), 'Head', seg=32, rings=20)
    for k in range(9):      # coiled strands on the bun
        a0 = TAU * k / 9
        pts = []
        for i in range(12):
            t = i / 11; el = -0.5 + 1.9 * t; a = a0 + 1.6 * t
            pts.append(bc + Vector((hx * 0.445 * math.cos(el) * math.sin(a), hy * 0.362 * math.sin(el), hz * 0.445 * math.cos(el) * math.cos(a))))
        tube(f'coil{k}', (hl, hd, hm)[k % 3], pts, [hx * 0.035 + hx * 0.045 * math.sin(math.pi * i / 11) for i in range(12)], seg=8, bones=('Head',))
    pin = hmat('hairpin', '#8a5a34', 0.4)
    for sg in (-1, 1):
        p0 = bc + Vector((sg * hx * 0.72, hy * 0.40, hz * 0.06)); p1 = bc + Vector((-sg * hx * 0.40, -hy * 0.08, hz * 0.14))
        tube(f'pin{sg}', pin, [p0, p1], hx * 0.030, seg=8, bones=('Head',))
        small_ball(f'pinend{sg}', hmat('pinbead', red, 0.3), tuple(p0), (hx * 0.075,) * 3, 'Head', seg=12, rings=8)
    v2_glasses(hmat('glassesGr', '#8a6f98', 0.3))

{'teo63': lambda: outfit_teo63(), 'teo63_hat': lambda: outfit_teo63(SPEC['hat']), 'ama63': lambda: outfit_ama63(), 'ama63_hat': lambda: outfit_ama63(SPEC['hat']),
 'nico63': lambda: outfit_nico63(), 'nico63_hat': lambda: outfit_nico63(SPEC['hat']), 'granny63': outfit_granny63}[NAME]()




# fewer draw calls: merge the small pieces that share a material (no shape keys; garments and bells keep their names)
def merge_small():
    groups = {}
    for o in bpy.data.objects:
        if o.type != 'MESH' or o.data.shape_keys or o.name.startswith(('bell_', 'm_g_', 'm_hat', 'm_head', 'm_neck', 'm_Left', 'm_Right', 'm_nose')): continue
        if len(o.data.materials) != 1 or any(md.type != 'ARMATURE' for md in o.modifiers): continue
        groups.setdefault((o.data.materials[0].name, bool(o.data.uv_layers), o.data.color_attributes.get('Col') is not None), []).append(o)
    for objs in groups.values():
        if len(objs) < 2: continue
        bpy.ops.object.select_all(action='DESELECT')
        for o in objs: o.select_set(True)
        bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join()
merge_small()
