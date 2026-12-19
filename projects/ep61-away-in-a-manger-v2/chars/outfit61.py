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

# ================================================================ AMA: marigold-saffron tunic dress, teal tassel sash, cream headscarf, braids out
def outfit_ama61():
    global COAT
    common_skin_parts(); bv = body_bvh()
    gold, saffron, teal, cream, rose, thread = '#F4AE1F', '#E4801C', '#22A39B', '#F7EDD6', '#D0607A', '#FFF3D0'
    hem = knee_y - 0.006 * H
    g = COAT = Loft('tunic', NT + 0.004 * H, hem, tunic_keys(hem), bvh=bv, na=84, folds=0.030, waves=(6, 9, 14), back_drop=0.010 * H,
                    top_fn=neck_fn(NT + 0.004 * H, 0.006), hem_fn=hem_never_level(hem), weights=robe_w, hang=WAIST)
    P = g.paint(1024, 768, gold); P.cotton(0.0050, 0.00035)
    cell = 0.0050
    hem_bands(P, g, [(0.020, 0.026, saffron), (0.062, 0.068, saffron), (0.026, 0.062, '#F7B93A')], [(DIAMOND5, 0.044, cell, rose, 22)])
    neck_trim(P, saffron, 0.018)
    for a_ in (1.55, -1.55): P.seam(np.abs(P.S - a_ * g.ref_r), P.T, '#E39A17', stitch=False)
    hem_stitch(P, thread, at=0.012)
    g.fold_shade(P)
    g.mesh(P.save(NAME + 'tunic', 0.92), neck=NECK_R, facing=0.0, thick=0.004)
    # teal woven sash, tassels at the left hip
    sk = [(WAIST + 0.034 * H, TRX * 0.96, TRX * 0.83), (WAIST - 0.034 * H, TRX * 0.98, TRX * 0.85)]
    sash = Loft('sash', WAIST + 0.034 * H, WAIST - 0.034 * H, sk, over=[g], lift=0.008, na=72, folds=0.004, waves=(5, 8, 11), rows=7, dil=1, weights=body_w)
    Q = sash.paint(768, 128, teal); Q.cotton(0.0045, 0.0004)
    Q.put(Q.cov(np.abs(Q.S % 0.040 - 0.020) - 0.0045), cream)
    Q.put(Q.cov(np.abs(Q.T - Q.T.mean()) - 0.0050 * H), '#F4AE1F')
    sash.fold_shade(Q)
    sash.mesh(Q.save(NAME + 'sash', 0.9), facing=0.012, thick=0.006)
    tm, tg = hmat('tasselTeal', teal, 0.8), hmat('tasselGold', '#F4AE1F', 0.8)
    a0 = -0.95
    knot = g.pos(a0, WAIST, 0.016 * H)
    o = small_ball('sashknot', tm, tuple(knot), (0.020 * H, 0.016 * H, 0.012 * H), 'Spine'); set_weights(o, body_w)
    for k, (da, dl) in enumerate(((-0.10, 0.100), (0.0, 0.126), (0.10, 0.092))):
        p0 = g.pos(a0 + da, WAIST - 0.006 * H, 0.016 * H)
        pts = [p0 + Vector((0.004 * H * k * 0.5, -0.032 * H * t * dl / 0.1, 0.004 * H * t)) for t in (0, 0.3, 0.6, 1.0)]
        o = tube(f'tassel{k}', tm, pts, [0.0048 * H, 0.0042 * H, 0.0040 * H, 0.0036 * H], seg=8, bones=None); set_weights(o, body_w)
        o = small_ball(f'tuft{k}', tg, tuple(pts[-1] + Vector((0, -0.006 * H, 0))), (0.0085 * H, 0.0120 * H, 0.0085 * H), 'Spine', seg=8, rings=6); set_weights(o, body_w)
    tunic_sleeves(gold, cream, '#E39A17', accent=saffron)
    stripe_legs(cream, rose)
    strip_under(); hands()
    sandals61(rose)
    # hair under a cream headscarf tied back; the braids come out below it
    hm, hl, hd = hair_cols('am')
    table = [(0.0, 0.66), (0.62, 0.48), (1.30, -0.10), (2.0, -0.45), (2.6, -0.64), (math.pi, -0.68)]
    hair_cap2('hair', hm, table, P=1.055)
    # scarf cloth: cream with a saffron and teal woven border along the front edge (u round the head, v crown 0 -> edge 1), soft radial folds
    Qs = tile_paint(1.0, 1.0, 512, 256, cream)
    Us, Vs = Qs.S, Qs.T
    Qs.shade(1.0 - 0.05 * (0.5 + 0.5 * np.sin(Us * TAU * 11 + 3 * Vs)) * np.clip(Vs * 1.4, 0, 1))
    Qs.put(Qs.cov(0.82 - Vs) * Qs.cov(Vs - 0.88), saffron)
    Qs.put(Qs.cov(0.88 - Vs) * Qs.cov(Vs - 0.97), teal)
    Qs.put(Qs.cov(np.abs((Us * 44) % 1 - 0.5) - 0.20) * Qs.cov(np.abs(Vs - 0.925) - 0.020), cream)
    sc = Qs.save(NAME + 'scarf', 0.9)
    tab_s = [(0.0, 0.58), (0.62, 0.50), (1.30, 0.20), (2.0, -0.02), (2.6, -0.22), (math.pi, -0.28)]
    hair_cap2('scarf', sc, tab_s, P=1.080, thick=0.008)
    sa = hmat('scarfTie', saffron, 0.8)
    kz = head_c[2] - hz * 1.02
    for sgn in (-1, 1):
        o = small_ball(f'scarfknot{sgn}', sc, (sgn * hx * 0.10, fy(-0.28), kz), (hx * 0.17, hy * 0.11, hz * 0.14), 'Head', tilt=sgn * 25)
        o = tube(f'scarftail{sgn}', sc, [Vector((sgn * hx * 0.10, fy(-0.30), kz)), Vector((sgn * hx * 0.22, fy(-0.55), kz - hz * 0.04)), Vector((sgn * hx * 0.30, fy(-0.82), kz + hz * 0.02))],
                 [hx * 0.075, hx * 0.085, hx * 0.060], seg=8, bones=('Head',))
    small_ball('scarftie', sa, (0, fy(-0.28), kz - hz * 0.02), (hx * 0.075, hy * 0.075, hz * 0.075), 'Head')
    bow = hmat('bowAm', saffron, 0.5)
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

# ================================================================ PIP: pomegranate knee tunic with a woven hem band, sky-blue felt vest, striped leggings
def outfit_pip61():
    global COAT
    common_skin_parts(); bv = body_bvh()
    pom, indigo, sky, lemon, cream, thread = '#C62A3C', '#3E52A8', '#6DB5E6', '#F2D45C', '#F7EDD6', '#F6DDD5'
    hem = knee_y + 0.004 * H
    g = COAT = Loft('tunic', NT + 0.004 * H, hem, tunic_keys(hem, wide=1.04, waist=1.0), bvh=bv, na=84, folds=0.030, waves=(6, 9, 14), back_drop=0.010 * H,
                    top_fn=neck_fn(NT + 0.004 * H, 0.006), hem_fn=hem_never_level(hem, 0.012, 0.009, 1.9), weights=robe_w, hang=WAIST)
    P = g.paint(1024, 768, pom); P.cotton(0.0050, 0.00035)
    # woven hem band: lemon edges, indigo ground, cream zig-zag
    hem_bands(P, g, [(0.016, 0.062, indigo), (0.016, 0.021, lemon), (0.057, 0.062, lemon)], [(ZIG, 0.039, 0.0046, cream, 26), (["#"], 0.039, 0.0046, lemon, 52)])
    P.shade(1 - 0.05 * P.cov((P.T - P.g['HEM']) - 0.060 * H))
    for a_ in (1.55, -1.55): P.seam(np.abs(P.S - a_ * g.ref_r), P.T, '#E5606E', stitch=False)
    hem_stitch(P, thread, at=0.010)
    g.fold_shade(P)
    g.mesh(P.save(NAME + 'tunic', 0.92), neck=NECK_R, facing=0.0, thick=0.004)
    # sky-blue felt vest: armholes cut by the top edge, smooth loose front (CAST-06)
    yv = NT - 0.030 * H; yvh = hip_y + 0.010 * H
    vk = [(yv, NECK_R * 1.10, NECK_R * 1.06), (chest_y, TRX * 0.98, TRX * 0.86), (WAIST, TRX * 1.00, TRX * 0.88), (yvh, TRX * 1.10, TRX * 0.98)]
    vest = Loft('vest', yv, yvh, vk, over=[g], lift=0.012, na=72, folds=0.012, waves=(4, 7, 11), rows=22, dil=2,
                top_fn=lambda a: yv - 0.080 * H * np.sin(a) ** 2 * (1 - 0.35 * np.cos(a) ** 2) - 0.012 * H * np.cos(a),
                hem_fn=lambda a: yvh - 0.008 * H * np.cos(a), weights=body_w)
    Q = vest.paint(768, 384, sky); Q.felt(0.06)
    top_d = Q.g['TOP'] - Q.T; hh_ = Q.T - Q.g['HEM']
    Q.put(Q.cov(top_d - 0.010 * H), '#4E9AD6')
    Q.stitches(np.abs(top_d - 0.020 * H), Q.S, '#EAF5FF'); Q.stitches(np.abs(hh_ - 0.014 * H), Q.S, '#EAF5FF')
    for a_ in (1.5, -1.5): Q.seam(np.abs(Q.S - a_ * vest.ref_r), Q.T, '#4E9AD6', stitch=False)
    vest.fold_shade(Q)
    vest.mesh(Q.save(NAME + 'vest', 0.95), neck=None, facing=0.02, thick=0.006)
    tunic_sleeves(pom, cream, thread, accent=lemon)
    stripe_legs(cream, indigo)
    strip_under(); hands()
    sandals61(indigo)
    hm, hl, hd = hair_cols('pi')
    table = [(0.0, 0.66), (0.62, 0.52), (1.30, 0.02), (2.0, -0.40), (2.6, -0.62), (math.pi, -0.68)]
    hair_cap2('hair', hm, table, P=1.05)
    hair_locks([(0.0, 0.56), (0.62, 0.46), (1.30, 0.10), (math.pi, -0.3)], 22, hx * 0.14, (hm, hl, hd), bend_fn=lambda a: 0.30 if a >= 0 else -0.30, qe_jit=0.01)
    T_ = tile_paint(0.10, 0.05, 256, 128, pom); T_.rib(0.010)
    tie = T_.save(NAME + 'tie', 0.9)
    for sg in (-1, 1):
        puff(f'bun{sg}', (hm, hl, hd), (sg * hx * 0.80, fy(1.04), head_c[2] - hz * 0.14), hx * 0.40, n=64)
        c = Vector((sg * hx * 0.62, fy(0.80), head_c[2] - hz * 0.11))
        a_, e1, e2 = axis_frame((sg * 0.62, 0.78, -0.05))
        ring = [c + (e1 * math.cos(TAU * i / 24) + e2 * math.sin(TAU * i / 24)) * hx * 0.25 for i in range(24)]
        uv_tube(f'bunTie{sg}', tie, ring, hx * 0.062, seg=10, bone='Head', closed=True)

# ================================================================ TEO: leaf-green knee tunic, ochre plaited rope belt, bare legs
def outfit_teo61():
    global COAT
    common_skin_parts(); bv = body_bvh()
    leaf, turq, lemon, ochre, ochre2, thread = '#52B043', '#2FA7A0', '#F2D45C', '#D9962B', '#EDBA52', '#E6F6D2'
    hem = knee_y + 0.010 * H
    g = COAT = Loft('tunic', NT + 0.004 * H, hem, tunic_keys(hem, wide=1.0, waist=1.06), bvh=bv, na=84, folds=0.034, waves=(5, 8, 12), back_drop=0.008 * H,
                    top_fn=neck_fn(NT + 0.004 * H, 0.006), hem_fn=hem_never_level(hem, 0.010, 0.010, 3.1), weights=robe_w, hang=WAIST)
    P = g.paint(1024, 768, leaf); P.cotton(0.0052, 0.00038)
    hem_bands(P, g, [(0.018, 0.034, turq)], [(["#"], 0.026, 0.0040, lemon, 40)])
    neck_trim(P, turq, 0.020)
    for a_ in (1.55, -1.55): P.seam(np.abs(P.S - a_ * g.ref_r), P.T, '#3E9631', stitch=False)
    hem_stitch(P, thread, at=0.008)
    g.fold_shade(P)
    g.mesh(P.save(NAME + 'tunic', 0.92), neck=NECK_R, facing=0.0, thick=0.004)
    # plaited rope belt: two twisted strands round the waist, knot and two hanging ends at the front-left
    for k, (col, ph) in enumerate(((ochre, 0.0), (ochre2, math.pi))):
        m_ = hmat('rope%d' % k, col, 0.85)
        pts = [(-math.pi + TAU * i / 72, WAIST + 0.0042 * H * math.sin(TAU * i / 72 * 18 + ph)) for i in range(73)]
        cord57(f'rope{k}', m_, g, pts, 0.0055, lift=0.008, steps=2, weights=body_w)
    rm = hmat('ropeEnd', ochre, 0.85)
    a0 = 0.28
    o = small_ball('ropeknot', rm, tuple(g.pos(a0, WAIST, 0.016 * H)), (0.022 * H, 0.018 * H, 0.014 * H), 'Spine'); set_weights(o, body_w)
    for k, (da, dl) in enumerate(((-0.06, 0.110), (0.09, 0.085))):
        p0 = g.pos(a0 + da, WAIST - 0.004 * H, 0.016 * H)
        pts = [p0 + Vector((0.003 * H * (k - 0.5), -0.034 * H * t * dl / 0.1, 0.005 * H * t)) for t in (0, 0.35, 0.7, 1.0)]
        o = tube(f'ropetail{k}', rm, pts, [0.0058 * H, 0.0054 * H, 0.0050 * H, 0.0042 * H], seg=8, bones=None); set_weights(o, body_w)
        o = small_ball(f'ropefray{k}', hmat('ropeFray', ochre2, 0.9), tuple(pts[-1] + Vector((0, -0.007 * H, 0))), (0.0075 * H, 0.011 * H, 0.0075 * H), 'Spine', seg=8, rings=6); set_weights(o, body_w)
    tunic_sleeves(leaf, turq, thread, accent=lemon, k=1.06)
    strip_cloth_bodies(); hands()
    for side in SIDES: tint_legs_skin(side)
    sandals61(turq)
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


INFO_EXTRA['headRadii'] = [round(x, 4) for x in head_r]
INFO_EXTRA['armLength'] = round((Vector(J['LeftForeArm']) - Vector(J['LeftArm'])).length + (Vector(J['LeftHand']) - Vector(J['LeftForeArm'])).length, 4)

def interp_lin(table, a):
    a = abs(a)
    for (a0, q0), (a1, q1) in zip(table, table[1:]):
        if a0 <= a <= a1 + 1e-6: return q0 + (q1 - q0) * sm01((a - a0) / max(1e-6, a1 - a0))
    return table[-1][1]

{'ama61': outfit_ama61, 'pip61': outfit_pip61, 'teo61': outfit_teo61}[NAME]()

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
