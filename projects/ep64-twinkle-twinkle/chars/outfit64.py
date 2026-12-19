# outfit61.py: ep 61 costumes (exec by build_cartoon.py after cloth57.py). Helpers from outfit57/58, new outfits below.
# outfit57.py (v2): the ep 57 costumes (exec'd by build_cartoon.py after cloth57.py; shares its globals).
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

# ================================================================ PIP: hand-knitted Christmas swing coat
# ================================================================ ep 58: Mary and Joseph
def sandals58(strap_c, sole_c):
    st = hmat('strap' + strap_c, strap_c, 0.6); so = hmat('sole' + sole_c, sole_c, 0.8); sk = hmat('footSkin', COL['skin'], 0.62)
    for side, m in SIDES.items():
        sh = shoe_blob(side, sk); sb = bvh_of(sh); v2_sole(side, so)
        ax = J[side + 'Foot'][0]
        for k_, z in enumerate((0.000 * H, 0.038 * H)):
            pts = []
            for i in range(9):
                x = ax - limb * 1.2 + 2.4 * limb * i / 8
                h = hit(sb, Vector((x, H, z)), Vector((0, -1, 0)))
                if h: pts.append(h[0] + h[1] * 0.003 * H)
            if len(pts) > 3: tube(side + f'strap{k_}', st, pts, 0.008 * H, 0.0035 * H, seg=6, bones=(side + 'Foot',))

def robe_w(p):
    """long robes for a seated person: above the hips the body; lower down the front follows the thighs and shins, the back keeps to the hips"""
    if p.y >= hip_y + 0.05 * H: return body_w(p)
    s = sm01((hip_y + 0.05 * H - p.y) / (0.10 * H))
    front = sm01((p.z + 0.2 * TRX) / (0.7 * TRX))
    k = s * (0.30 + 0.62 * front)
    wl = sm01(0.5 + p.x / (TRX * 0.9))
    kn = sm01((knee_y + 0.06 * H - p.y) / (0.11 * H))
    return {'Hips': 1 - k, 'LeftUpLeg': k * wl * (1 - kn), 'LeftLeg': k * wl * kn, 'RightUpLeg': k * (1 - wl) * (1 - kn), 'RightLeg': k * (1 - wl) * kn}

def strip_cloth_bodies():
    """drop the bare torso, hips and arms (the lofts clothe them); the legs and feet stay (skin) for the sandals"""
    for n in ('top', 'hips', 'Leftsleeve', 'Rightsleeve'):
        o = OBJ(n)
        if o: bpy.data.objects.remove(o, do_unlink=True)

# ================================================================ ep 61 (Away in a Manger v2, "The Garden Children"): Bethlehem costumes
# Ama, Pip, Teo: one loft per garment, knee-length tunics (the gait stays readable: MOVE-15 point 7), sandals, no brown cloth (PLAN-C colour anchors).
def hem_never_level(hem, front=0.014, wave=0.010, ph=0.6):
    return lambda a: hem - front * H * np.cos(a) + wave * H * np.sin(3 * a + ph)

def tunic_keys(hem_y, wide=1.0, waist=0.96):
    return [(NT, NECK_R * 1.05, NECK_R), (shoulder_y - 0.020 * H, TRX * 0.95, TRX * 0.74), (chest_y, TRX * 1.04, TRX * 0.86), (WAIST, TRX * waist, TRX * waist * 0.86),
            (hip_y - 0.004 * H, TRX * 1.16 * wide, TRX * 1.04 * wide), (knee_y, TRX * 1.32 * wide, TRX * 1.20 * wide), (hem_y, TRX * 1.36 * wide, TRX * 1.24 * wide)]

def hem_bands(P, g, bands, cells=None):
    """bands: [(t0, t1, colour)] metres above the hem (in H); cells: [(bitmap, t_centre, cell, colour, per_circ)]"""
    hh = P.T - P.g['HEM']
    for t0, t1, c in bands: P.put(P.cov(t0 * H - hh) * P.cov(hh - t1 * H), c)
    T0 = P.T; P.T = hh
    for bm, tc, cell, col, n in (cells or []):
        P.cross(bm, 0.0, tc * H, cell * H, col, rep=TAU * g.ref_r / n)
    P.T = T0
    return hh

def neck_trim(P, colour, w=0.016):
    top_d = P.g['TOP'] - P.T
    P.put(P.cov(top_d - w * H), colour)

def sandals61(strap, sole='#d9bf94'):
    sandals58(strap, sole)

def tunic_sleeves(base, cuffc, thread, accent=None, k=1.04, rough=0.95):
    for side in SIDES:
        def tex(Q, side=side):
            cuff = Q.cov(Q.T - (0.034 + SNUG[0]) * H)
            Q.cotton(0.0050, 0.00040)
            Q.put(cuff, cuffc); Q.cotton(0.0050, 0.00035)
            Q.seam(np.abs(Q.T - (0.036 + SNUG[0]) * H), Q.S, thread, stitch=False)
            if accent: Q.put(Q.cov(np.abs(Q.T - (0.052 + SNUG[0]) * H) - 0.0042 * H), accent)
        sleeve57(side, base, tex, k=k, rough=rough, snug=SNUG)

def stripe_legs(base, stripe, per=0.060, hw=0.016, k=(1.18, 1.03, 0.92)):
    for side in SIDES:
        def tt(Q):
            Q.rib(TAU * Q.r_ref / 34, 0.0009)
            Q.put(Q.cov(np.abs(Q.T % per - per / 2) - hw), stripe)
        leg57(side, base, tt, hip_y - 0.02 * H, radii_k=k, bottom=ankle_y + 0.004 * H)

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

# ================================================================ ep 64 (Twinkle Twinkle, "Goodnight, Meadow"): Teo's pyjamas, Granny's cardigan, shawl and house-dress
def sock64(col, sole_c, dots=None, cuff_c=None, kind='knit', cw=0.0065, tall=None):
    """knit slipper-sock (kind='knit') or sheepskin slipper (kind='fleece'): an ankle shaft with a rolled cuff round the foot blob"""
    high = tall if tall else (ankle_y / H + 0.026)
    P = tile_paint(0.32, 0.16, 512, 256, col)
    if kind == 'knit': P.knit(cw, cw * 0.9, 0.0010)
    else: P.leather(); P.fur()
    bm_ = P.save(NAME + 'sock' + col[1:], 0.95)
    so = hmat('sole' + sole_c, sole_c, 0.85)
    for side, m in SIDES.items():
        an, kn = Vector(J[side + 'Foot']), Vector(J[side + 'Leg']); d = (kn - an).normalized()
        sh = shoe_blob(side, bm_); uv_part(sh, 0.16); v2_sole(side, so)
        base = an - d * 0.004 * H
        top_h = high * H - an.y
        n_u, n_v = 28, 4
        verts, faces, uvs = [], [], []
        for j in range(n_v + 1):
            t = j / n_v
            for i in range(n_u):
                a = TAU * i / n_u - math.pi
                r = limb * (1.12 + 0.10 * t)
                y = base.y + t * (top_h - 0.008 * H * math.cos(a))
                verts.append(Vector((base.x + r * math.sin(a), y, base.z + r * math.cos(a))))
        for j in range(n_v):
            for i in range(n_u):
                i2 = (i + 1) % n_u
                faces.append([j * n_u + i, j * n_u + i2, (j + 1) * n_u + i2, (j + 1) * n_u + i])
                uvs.append([(i / n_u, j / n_v), ((i + 1) / n_u, j / n_v), ((i + 1) / n_u, (j + 1) / n_v), (i / n_u, (j + 1) / n_v)])
        o = mesh_obj(side + 'shaft', verts, faces, bm_, uvs)
        set_weights(o, lambda p, side=side: {side + 'Leg': sm01((p.y - ankle_y) / (0.05 * H)), side + 'Foot': 1 - sm01((p.y - ankle_y) / (0.05 * H))})
        rim_v = verts[n_v * n_u:]
        cc = cuff_c or col
        uv_tube(side + 'sockroll', hmat('roll' + cc, cc, 0.95), rim_v, 0.0036 * H if kind == 'knit' else 0.0090 * H, seg=8, bone=side + 'Leg', closed=True)
        if dots:   # little non-slip dots on the toe top (knit slipper-socks)
            for k, (dx, dz) in enumerate(((-0.35, 0.050), (0.0, 0.058), (0.35, 0.050), (-0.18, 0.036), (0.18, 0.036))):
                ball(side + f'dot{k}', hmat('sockdot' + dots, dots, 0.8), (an.x + dx * limb, ankle_y * 0.90, dz * H), (0.0050 * H, 0.0030 * H, 0.0050 * H), side + 'Foot')

def moon_print(P, cellw, cellh, R, fg, seed=0.0):
    """crescent moons (a disc less an offset disc, each tilted by its cell) plus a tiny dot, in staggered rows; P.S, P.T metres"""
    S, T = P.S, P.T
    row = np.floor(T / cellh); off = (row % 2) * cellw * 0.5
    cs = np.floor((S + off) / cellw)
    u = (S + off) - (cs + 0.5) * cellw; v = T - (row + 0.5) * cellh
    ang = (np.sin(cs * 12.9898 + row * 78.233 + seed) * 0.9)
    ca, sa = np.cos(ang), np.sin(ang)
    x, y = u * ca + v * sa, -u * sa + v * ca
    d1 = np.hypot(x, y) - R
    d2 = np.hypot(x - R * 0.55, y - R * 0.18) - R * 0.86
    P.put(P.cov(np.maximum(d1, -d2)), fg, 0.0005)
    P.put(P.cov(np.hypot(u - cellw * 0.30, v + cellh * 0.30) - R * 0.16), fg, 0.0004)

def dot_print(P, cellw, cellh, R, fg, jit=0.0):
    S, T = P.S, P.T
    row = np.floor(T / cellh); off = (row % 2) * cellw * 0.5
    cs = np.floor((S + off) / cellw)
    u = (S + off) - (cs + 0.5) * cellw; v = T - (row + 0.5) * cellh
    P.put(P.cov(np.hypot(u, v) - R), fg, 0.0004)

# ================================================================ TEO: sky-blue brushed-cotton pyjamas, pale-yellow moon trousers, coral knit slipper-socks
def outfit_teo64():
    global COAT
    common_skin_parts(); bv = body_bvh()
    sky, navy, cream, star = '#7EC8F2', '#2E5AA8', '#FFF6DA', '#F7CF3A'
    pale, moon, thread = '#FBE79A', '#6FB4E6', '#FFF6DA'
    coral, coral2 = '#F4826F', '#FFE3C8'
    hem = hip_y - 0.050 * H
    # ---- top: ONE continuous loft, smooth loose front (no folds across the chest), hip-length hem, placket painted with cream piping
    j = COAT = Loft('pyjtop', NT, hem, tunic_keys(hem, wide=0.84, waist=1.10), bvh=bv, na=84, folds=0.010, waves=(4, 7, 10), back_drop=0.006 * H,
                    top_fn=neck_fn(NT + 0.004 * H, 0.006), hem_fn=lambda a: hem - 0.008 * H * np.cos(a) + 0.006 * H * np.sin(3 * a + 1.1), weights=body_w, hang=WAIST)
    P = j.paint(1024, 768, sky); P.cotton(0.0050, 0.00030); P.felt(0.035)
    R = j.ref_r
    hh = P.T - P.g['HEM']
    pk = P.cov(np.abs(P.S) - 0.021 * H)                       # button placket, a shade deeper
    P.put(pk, tint_hex(sky, -0.07))
    P.seam(np.abs(np.abs(P.S) - 0.021 * H), P.T, thread, stitch=False)
    P.put(P.cov(hh - 0.028 * H), tint_hex(sky, -0.04))      # hem band
    P.seam(np.abs(hh - 0.030 * H), P.S, thread, stitch=True)
    hem_stitch(P, thread, at=0.010)
    for a_ in (1.55, -1.55, math.pi): P.seam(np.abs(P.S - a_ * R), P.T, tint_hex(sky, -0.12), stitch=False)
    j.fold_shade(P)
    j.mesh(P.save(NAME + 'pyjtop', 0.95), neck=NECK_R, facing=0.0, thick=0.004)
    # ---- piped collar band
    nb = Loft('collar', NT + 0.010 * H, NT - 0.028 * H, [(NT + 0.01 * H, NECK_R * 1.04, NECK_R * 1.02), (NT - 0.03 * H, NECK_R * 1.08, NECK_R * 1.06)], over=[j], lift=0.0050, na=72,
              top_fn=neck_fn(NT + 0.010 * H), hem_fn=lambda a: NT - 0.026 * H - 0.010 * H * np.cos(a), rows=6, dil=1)
    Q = nb.paint(512, 64, navy); Q.cotton(0.0046, 0.0003)
    Q.seam(np.abs((Q.g['TOP'] - Q.T) - 0.005 * H), Q.S, cream, stitch=False)
    Q.seam(np.abs((Q.T - Q.g['HEM']) - 0.005 * H), Q.S, cream, stitch=False)
    nb.mesh(Q.save(NAME + 'collar', 0.95), neck=NECK_R, facing=0.006, thick=0.003)
    # piping tubes: along the collar edge on the placket, down both front edges
    pm = hmat('piping', cream, 0.9)
    for sg in (-1, 1):
        pts = [j.pos(sg * 0.021 * H / j.radius(0.0, y), y, 0.0035 * H) for y in np.linspace(NT - 0.028 * H, hem + 0.030 * H, 14)]
        o = tube(f'pipe{sg}', pm, pts, 0.0036 * H, seg=6, bones=None); set_weights(o, body_w)
    # ---- buttons: five on the placket, cream with navy thread
    y0, y1 = NT - 0.050 * H, hem + 0.050 * H
    for k in range(5):
        y = y0 + (y1 - y0) * k / 4
        btn_on(f'pbtn{k}', j, 0.0, y, 0.0095, '#FFF1CC', navy, holes=4, lift=0.0035)
    # ---- yellow star patch on the chest, left of the placket (wearer's left)
    def starp(Q, S, T):
        Q.cotton(0.0046, 0.0003)
    sgn = 1
    patch('starpatch', j, sgn * 0.40, chest_y - 0.008 * H, 0.100 * H, 0.100 * H, starp, star, lift=0.0045, shape=lambda th: star_shape(th, 0.50), edge='#E8A92A', res=256, gate=False, weights=spine_w)
    # ---- sleeves (long, ending before the wrist: SNUG), cuff band with navy piping
    for side in SIDES:
        def tex(Q, side=side):
            cuff = Q.cov(Q.T - (0.040 + SNUG[0]) * H)
            Q.cotton(0.0048, 0.00030); Q.felt(0.035)
            Q.put(cuff, navy); Q.rib(TAU * Q.r_ref / 22, mask=cuff)
            Q.seam(np.abs(Q.T - (0.041 + SNUG[0]) * H), Q.S, thread, stitch=False)
        sleeve57(side, sky, tex, k=1.06, rough=0.95, snug=SNUG)
    # ---- trousers: ONE seat loft joined at the hip to two long loose legs, moon print, elasticated ankles
    ytop_tr = hip_y + 0.080 * H
    seat = Loft('pyjseat', ytop_tr, hip_y - 0.035 * H, [(ytop_tr, TRX * 0.80, TRX * 0.60), (hip_y + 0.02 * H, TRX * 0.94, TRX * 0.78), (hip_y - 0.04 * H, TRX * 0.96, TRX * 0.76)],
                bvh=bv, lift=0.003, na=64, folds=0.008, waves=(4, 7, 9), rows=14, drape=0.2,
                top_fn=lambda a: ytop_tr - 0.006 * H * np.cos(a), hem_fn=lambda a: hip_y - 0.035 * H - 0.006 * H * np.cos(a))
    P = seat.paint(1024, 256, pale); P.cotton(0.0048, 0.00030); P.felt(0.03)
    moon_print(P, 0.052 * H, 0.050 * H, 0.0165 * H, moon, 0.3)
    top_d = P.g['TOP'] - P.T
    P.put(P.cov(top_d - 0.020 * H), tint_hex(pale, -0.08)); P.seam(np.abs(top_d - 0.021 * H), P.S, thread, stitch=False)
    P.seam(np.abs(P.S), P.T, thread, stitch=False)
    seat.fold_shade(P)
    seat.mesh(P.save(NAME + 'pyjseat', 0.95), facing=0.010)
    for side in SIDES:
        def lt(Q, side=side):
            Q.cotton(0.0048, 0.00030); Q.felt(0.03)
            moon_print(Q, 0.052 * H, 0.050 * H, 0.0165 * H, moon, 0.9 if side == 'Left' else 1.7)
            cuff = Q.cov(Q.T - 0.028 * H)
            Q.put(cuff, moon); Q.rib(TAU * Q.r_ref / 24, mask=cuff)
            Q.seam(np.abs(Q.T - 0.029 * H), Q.S, thread, stitch=False)
        leg57(side, pale, lt, hip_y - 0.025 * H, radii_k=(1.34, 1.18, 1.02), bottom=ankle_y + 0.010 * H, rough=0.95)
    strip_under(); hands()
    sock64(coral, coral2, dots=coral2, cuff_c='#FFC6A8', kind='knit', cw=0.0060)
    hm, hl, hd = hair_cols('te')
    under = [(0.0, 0.62), (0.62, 0.52), (1.30, 0.06), (2.0, -0.36), (2.6, -0.56), (math.pi, -0.62)]
    hair_cap2('hair', hm, under, P=1.045)
    n = 210
    for i in range(n):
        q = 1 - 1.80 * (i + 0.5) / n; a = ((i * 2.399963 + math.pi) % math.tau) - math.pi
        if q < interp_lin(under, a) + 0.02: continue
        small_ball(f'curl{i}', (hm, hl, hd)[i % 3], tuple(hair_point(a, q, 1.075)), (hx * 0.12,) * 3, 'Head', seg=8, rings=6)
    for i, (a, q, r) in enumerate(((-0.62, 0.55, 0.12), (-0.40, 0.50, 0.10), (-0.24, 0.57, 0.12), (-0.04, 0.52, 0.11), (0.15, 0.58, 0.12), (0.31, 0.49, 0.09), (0.45, 0.56, 0.11), (0.64, 0.53, 0.12))):
        small_ball(f'fringe{i}', (hm, hl, hd)[i % 3], tuple(hair_point(a, q, 1.07)), (hx * r * 0.85,) * 3, 'Head', seg=10, rings=7)

# ================================================================ GRANNY: dusty-rose cardigan with wooden buttons, navy white-dotted house-dress, cream knit shawl, sheepskin slippers
def outfit_granny64():
    global COAT
    common_skin_parts(); bv = body_bvh()
    rose, rrib, navy, white, cream, wood, thread = '#C98B8F', '#B97A80', '#24366B', '#FBFAF5', '#F4E9D2', '#B9854E', '#E8D2D4'
    y_w = WAIST
    hemy = knee_y - 0.45 * (knee_y - ankle_y)      # calf length
    # ---- house-dress: ONE continuous loft (bodice, waist, full skirt), white dots, round white collar
    dress = Loft('housedress', NT, hemy,
                 [(NT, NECK_R * 1.05, NECK_R), (shoulder_y - 0.020 * H, TRX * 0.95, TRX * 0.74), (chest_y, TRX * 1.04, TRX * 0.88), (y_w, TRX * 0.92, TRX * 0.80),
                  (y_w - 0.05 * H, TRX * 1.10, TRX * 0.96), (hip_y - 0.02 * H, TRX * 1.24, TRX * 1.08), (hemy, TRX * 1.42, TRX * 1.28)],
                 bvh=bv, na=84, folds=0.060, waves=(7, 10, 15), back_drop=0.014 * H, gathers=0.006, gather_n=30, weights=skirt_w, hang=y_w - 0.02 * H,
                 top_fn=neck_fn(), drape=0.4)
    P = dress.paint(1024, 1024, navy); P.cotton(0.0050, 0.0003)
    dot_print(P, 0.050 * H, 0.046 * H, 0.0075 * H, white)
    hh = hem_stitch(P, '#9fb0d8', at=0.014, double=True)
    P.put(P.cov(np.abs(hh - 0.040 * H) - 0.0050 * H), '#33498C')
    for a_ in (1.6, -1.6, math.pi): P.seam(np.abs(P.S - a_ * dress.ref_r), P.T, '#6f82b4', stitch=False)
    dress.fold_shade(P)
    dress.mesh(P.save(NAME + 'housedress', 0.9), neck=NECK_R, facing=0.02, thick=0.005)
    # ---- cardigan: open front, cables, rib bands, five wooden buttons
    def gap(y):
        keys = [(hip_y - 0.05 * H, 0.70), (y_w - 0.03 * H, 0.54), (chest_y, 0.44), (NT + 0.02 * H, 0.20)]
        return float(np.interp(y, [k[0] for k in keys], [k[1] for k in keys]))
    card = COAT = Loft('cardigan', NT, hip_y - 0.035 * H, coat_keys(hip_y - 0.035 * H, 1.10, 1.30, 1.36, rzk=0.88), bvh=bv, over=[dress], lift=0.008, na=80,
                       folds=0.032, waves=(7, 10, 13), back_drop=0.022 * H, top_fn=neck_fn(), arange=lambda y: (gap(y), TAU - gap(y)), dila=2)
    P = card.paint(1024, 1024, rose)
    A, Y = P.g['A'], P.T
    gy_ = np.linspace(Y.min(), Y.max(), 96); gv_ = np.array([gap(y) for y in gy_])
    G = np.interp(Y, gy_, gv_)
    R = card.ref_r
    edge = np.where(A < math.pi, (A - G), (TAU - G - A)) * R
    P.knit(TAU * R / 120, 0.0115, 0.0013)
    S0 = P.S; P.S = edge
    P.cable(0.068 * H, width=0.030 * H, period=0.062 * H)
    P.S = S0
    band = P.cov(edge - 0.030 * H)
    P.put(band, rrib)
    S0, T0 = P.S, P.T; P.S, P.T = P.T, edge
    P.rib(0.0095, mask=band)
    P.S, P.T = S0, T0
    P.seam(np.abs(edge - 0.031 * H), P.T, thread, stitch=False)
    hh = P.T - P.g['HEM']
    hb = P.cov(hh - 0.032 * H)
    P.put(hb, rrib); P.rib(TAU * R / 112, mask=hb)
    P.seam(np.abs(hh - 0.033 * H), P.S, thread, stitch=False)
    for a_ in (1.55, TAU - 1.55, math.pi): P.seam(np.abs(P.S - a_ * R), P.T, thread, stitch=False)
    card.fold_shade(P)
    card_m = P.save(NAME + 'cardigan', 0.95)
    btn_ys = [chest_y + 0.012 * H - k * (chest_y + 0.012 * H - (hip_y + 0.040 * H)) / 4 for k in range(5)]
    for k, y in enumerate(btn_ys):
        a = gap(y) + 0.016 * H / card.radius(gap(y), y)
        btn_on(f'btn{k}', card, a, y, 0.0110, wood, '#6e4a26', holes=2, lift=0.0040)
        o = tube(f'bhole{k}', hmat('bhole', '#8f5a60', 0.8), [card.pos(TAU - a - 0.008 * H / card.radius(a, y), y, 0.0016 * H), card.pos(TAU - a, y, 0.0022 * H), card.pos(TAU - a + 0.008 * H / card.radius(a, y), y, 0.0016 * H)], 0.0026 * H, seg=6, bones=None)
        set_weights(o, body_w)
    card.mesh(card_m, neck=NECK_R, thick=0.0055)
    # ---- cream knit shawl over the shoulders: one loft, open V at the front, longer point at the back, garter-rib border
    sk = [(NT + 0.002 * H, NECK_R * 1.12, NECK_R * 1.10), (shoulder_y - 0.020 * H, TRX * 1.10, TRX * 0.86), (chest_y, TRX * 1.20, TRX * 1.02), (chest_y - 0.10 * H, TRX * 1.22, TRX * 1.04)]
    sh_hem = chest_y - 0.110 * H
    def sh_hem_fn(a):
        k = np.sin(np.abs(a) / 2) ** 2          # 0 front, 1 back
        return sh_hem - 0.050 * H * np.sin(np.abs(a)) ** 2 - 0.130 * H * k ** 3
    shawl = Loft('shawl', NT + 0.004 * H, chest_y - 0.20 * H, sk, bvh=bv, over=[card, dress], lift=0.0170, na=80, folds=0.020, waves=(5, 8, 12), back_drop=0.0,
                 top_fn=neck_fn(NT + 0.004 * H, 0.004), hem_fn=sh_hem_fn, arange=lambda y: (0.32 + 0.0 * np.asarray(y), TAU - 0.32 + 0.0 * np.asarray(y)), dila=1, drape=0.5, rows=22)
    P = shawl.paint(1024, 768, cream); P.knit(0.0095, 0.0085, 0.0012)
    hh = P.T - P.g['HEM']
    band = P.cov(hh - 0.030 * H)
    P.put(band, '#E6D6B6'); P.rib(0.0090, mask=band)
    P.seam(np.abs(hh - 0.031 * H), P.S, '#d8c7a4', stitch=False)
    P.put(P.cov(np.hypot(((P.S / (0.032 * H)) % 1.0 - 0.5) * 0.032 * H, hh - 0.052 * H) - 0.0030 * H), '#cdbb95', 0.0)   # eyelet row
    shawl.fold_shade(P)
    shawl.mesh(P.save(NAME + 'shawl', 0.97), neck=NECK_R, facing=0.0, thick=0.0075)
    # ---- round white collar lobes of the dress (two)
    for sg in (-1, 1):
        def lobe(Q, S, T, sg=sg):
            Q.cotton()
            Q.stitches(np.abs(np.hypot(S / 0.033, T / 0.021) - 1.0) * 0.022 * H, np.arctan2(S, T) * 0.03 * H, '#cfd6ea')
        def shp(th, sg=sg):
            x, y = math.cos(th), math.sin(th)
            return (x, y * (1.0 + 0.10 * x * sg) + 0.22 * x * sg)
        patch(f'lobe{sg}', dress, sg * 0.40, NT - 0.030 * H, 0.086 * H, 0.056 * H, lobe, white, lift=0.012, shape=shp, edge=white, res=192, gate=False, weights=spine_w)
    # ---- snug sleeves below the elbow (dusty-rose knit, rib cuff), bare shins, sheepskin slippers
    for side in SIDES:
        def tex(Q, hemT):
            hd = Q.T - hemT
            Q.knit(TAU * Q.r_ref / 30, 0.0115)
            Q.cable(0.0, width=0.024 * H, period=0.056 * H, depth=0.0028)
            cuff = Q.cov(hd - 0.026 * H)
            Q.put(cuff, rrib); Q.rib(TAU * Q.r_ref / 24, mask=cuff)
            Q.seam(np.abs(hd - 0.027 * H), Q.S, thread, stitch=False)
        short_sleeve60(side, rose, tex, f=1.28, end_k=1.00, k=1.05, rough=0.95, end_in=limb * 0.86)
    strip_under60(bare_legs=True); hands()
    sock64('#D9B48A', '#B89466', cuff_c='#F6EFE0', kind='fleece', tall=ankle_y / H + 0.040)
    hm = hmat('hairGr', '#cfd2da', 0.6); hl = hmat('hairGrl', '#e4e6ee', 0.6); hd = hmat('hairGrd', '#b9bdca', 0.6)
    table = [(0.0, 0.64), (0.62, 0.48), (1.30, -0.06), (2.0, -0.42), (2.6, -0.62), (math.pi, -0.66)]
    hair_cap2('hair', hm, table, P=1.06, thick=0.014)
    for sg in (-1, 1):
        lock(f'part{sg}', hl, sg * 0.05, 0.82, 0.10, hx * 0.18, P=1.055, bend=sg * 1.20, K=10)
        lock(f'part2{sg}', hd, sg * 0.04, 0.93, 0.34, hx * 0.14, P=1.062, bend=sg * 1.35, K=10)
    bc = Vector((0, fy(1.06), head_c[2] - hz * 0.34))
    small_ball('bun', hm, tuple(bc), (hx * 0.44, hy * 0.36, hz * 0.44), 'Head', seg=32, rings=20)
    for k in range(9):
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
        small_ball(f'pinend{sg}', hmat('pinbead', '#B9854E', 0.3), tuple(p0), (hx * 0.075,) * 3, 'Head', seg=12, rings=8)

INFO_EXTRA['headRadii'] = [round(x, 4) for x in head_r]
INFO_EXTRA['armLength'] = round((Vector(J['LeftForeArm']) - Vector(J['LeftArm'])).length + (Vector(J['LeftHand']) - Vector(J['LeftForeArm'])).length, 4)

def interp_lin(table, a):
    a = abs(a)
    for (a0, q0), (a1, q1) in zip(table, table[1:]):
        if a0 <= a <= a1 + 1e-6: return q0 + (q1 - q0) * sm01((a - a0) / max(1e-6, a1 - a0))
    return table[-1][1]

{'teo64': outfit_teo64, 'granny64': outfit_granny64}[NAME]()

# fewer draw calls: merge the small pieces that share a material (no shape keys; garments and bells keep their names)
def merge_small():
    groups = {}
    for o in bpy.data.objects:
        if o.type != 'MESH' or o.data.shape_keys or o.name.startswith(('bell_', 'm_g_', 'm_head', 'm_neck', 'm_Left', 'm_Right', 'm_nose')): continue
        if len(o.data.materials) != 1 or any(md.type != 'ARMATURE' for md in o.modifiers): continue
        groups.setdefault((o.data.materials[0].name, bool(o.data.uv_layers), o.data.color_attributes.get('Col') is not None), []).append(o)
    for objs in groups.values():
        if len(objs) < 2: continue
        bpy.ops.object.select_all(action='DESELECT')
        for o in objs: o.select_set(True)
        bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join()
merge_small()
