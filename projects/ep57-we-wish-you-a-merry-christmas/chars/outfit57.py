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
def outfit_pip():
    global COAT
    common_skin_parts(); bv = body_bvh()
    red, rib, white, yellow = '#e03a3c', '#c02a30', '#fbf7ee', '#f6c31c'
    hem = hip_y - 0.075 * H
    g = COAT = Loft('coat', NT, hem, coat_keys(hem, 1.02, 1.18, 1.46, rzk=0.92), bvh=bv, na=72, folds=0.055, waves=(6, 9, 13), back_drop=0.010 * H, top_fn=neck_fn())
    P = g.paint(1024, 512, red)
    hh = P.T - g.yhem_arr(P) if False else P.T - P.g['HEM']
    # fair isle band knitted into the coat: two white stripes, snowflakes and yellow dots between them
    cell = 0.0048 * H
    band0 = 0.030 * H; bh = 9 * cell
    for t0, t1 in ((band0, band0 + 2 * cell * 0.9), (band0 + bh + 2.4 * cell, band0 + bh + 4.2 * cell)):
        P.put(P.cov(t0 - hh) * P.cov(hh - t1), white)
    rep = snap(TAU * P.g_ref, 0.001) / 16 if False else TAU * g.ref_r / 18
    T0 = P.T; P.T = hh
    P.cross(SNOW7, 0.0, band0 + 2 * cell + 4.2 * cell, cell, white, rep=rep)
    P.cross(["#"], rep / 2, band0 + 2 * cell + 4.2 * cell, cell * 1.35, yellow, rep=rep)
    P.T = T0
    # intarsia star on the chest, yellow running stitch inside its edge
    sy = chest_y - 0.040 * H
    d = star_sdf(P.S, P.T, 0.0, sy, 0.070 * H, inner=0.52)
    P.put(P.cov(d), white)
    P.stitches(d + 0.009 * H, np.arctan2(P.S, P.T - sy) * 0.045 * H, yellow, dash=0.007, gap=0.004, width=0.0014)
    P.knit(TAU * g.ref_r / 108, 0.0105, 0.0014)
    P.h += 0.0008 * P.cov(d)
    for a_ in (1.75, -1.75): P.seam(np.abs(P.S - a_ * g.ref_r), P.T, rib, stitch=False)
    g.fold_shade(P); hem_stitch(P, white, at=0.010)
    m = P.save(NAME + 'coat', 0.95)
    # pockets with a tiny white heart
    for sg in (-1, 1):
        def pk(Q, S, T):
            Q.cross(HEART7, 0.0, -0.002 * H, 0.0042 * H, white)
            Q.knit(0.0095, 0.009)
        patch(f'pocket{sg}', g, sg * 0.66, hip_y + 0.022 * H, 0.072 * H, 0.066 * H, pk, red, lift=0.005, shape='pocket', edge=white, res=192)
    g.mesh(m, neck=NECK_R, thick=0.005)
    # scalloped picot collar
    col = Loft('collar', NT, NT - 0.046 * H, [(NT, NECK_R, NECK_R), (NT - 0.05 * H, NECK_R, NECK_R)], over=[g], lift=0.006, na=96,
               top_fn=neck_fn(), hem_fn=lambda a: NT - 0.040 * H - 0.009 * H * np.cos(a) - 0.011 * H * np.abs(np.sin(6 * a)) + 0.022 * H * np.exp(-(a / 0.10) ** 2), rows=8, dil=1)
    Q = col.paint(768, 128, white); Q.rib(TAU * col.ref_r / 96, 0.0012)
    hh = Q.T - Q.g['HEM']; Q.stitches(hh - 0.008 * H, Q.S, red, width=0.0014)
    col.mesh(Q.save(NAME + 'collar', 0.95), neck=NECK_R, facing=0.008, thick=0.004)
    for k, y in enumerate((chest_y + 0.040 * H - 0.0 * H, hip_y + 0.075 * H)):
        btn_on(f'btn{k}', g, 0.0, y if k else WAIST + 0.0 * H, 0.0135, white, red, holes=2) if False else None
    for k, y in enumerate((WAIST + 0.006 * H, hip_y + 0.022 * H)):
        btn_on(f'btn{k}', g, 0.0, y, 0.0135, white, red, holes=2)
    for side in SIDES:
        def tex(Q):
            cuff = Q.cov(Q.T - 0.034 * H)
            Q.put(cuff, white)
            Q.knit(TAU * Q.r_ref / 24, 0.0105, mask=1 - cuff)
            Q.rib(TAU * Q.r_ref / 26, mask=cuff)
            Q.stitches(Q.T - 0.040 * H, Q.S, white)
            for t0 in (0.050, 0.064): Q.put(Q.cov(np.abs(Q.T - t0 * H) - 0.0030 * H), white)
        sleeve57(side, red, tex, k=1.0, rough=0.95, wrist_k=1.22)
        def tt(Q):
            Q.rib(TAU * Q.r_ref / 34, 0.0009)
            kn = np.exp(-(((Q.T - (knee_y - ankle_y)) / (0.030 * H)) ** 2)) * np.exp(-((Q.S / (limb * 0.9)) ** 2))
            Q.col = Q.col * (1 - 0.16 * kn[..., None]) + hexs('#e9d8d0') * 0.16 * kn[..., None]
        leg57(side, '#f7f5ef', tt, hip_y - 0.01 * H, radii_k=(1.18, 1.03, 0.92))
    strip_under(); hands()
    boots57(yellow, high=0.125, fur='#fff8ea', roll=None)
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

# ================================================================ TEO: corduroy dungarees over a striped jumper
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
    P.knit(TAU * j.ref_r / 84, 0.0095, 0.0013)
    for a_ in (1.6, -1.6): P.seam(np.abs(P.S - a_ * j.ref_r), P.T, cream, stitch=False)
    j.fold_shade(P); j.mesh(P.save(NAME + 'jumper', 0.95), neck=NECK_R)
    nb = Loft('crew', NT + 0.006 * H, NT - 0.022 * H, [(NT, NECK_R, NECK_R), (NT - 0.03 * H, NECK_R, NECK_R)], over=[j], lift=0.0048, na=72, top_fn=neck_fn(NT + 0.006 * H), hem_fn=lambda a: NT - 0.020 * H - 0.009 * H * np.cos(a), rows=5, dil=1)
    Q = nb.paint(512, 64, stripe); Q.rib(TAU * nb.ref_r / 54, 0.0016)
    nb.mesh(Q.save(NAME + 'crew', 0.95), neck=NECK_R, facing=0.006, thick=0.003)
    # trousers: seat and two legs in corduroy
    seat = Loft('seat', ytop_tr, hip_y - 0.035 * H, [(ytop_tr, TRX * 0.9, TRX * 0.7), (hip_y + 0.02 * H, TRX * 1.08, TRX * 0.86), (hip_y - 0.04 * H, TRX * 1.02, TRX * 0.74)],
                bvh=bv, over=[j], lift=0.007, na=60, folds=0.010, waves=(4, 7, 9), rows=14, drape=0.2,
                top_fn=lambda a: ytop_tr - 0.007 * H * np.cos(a), hem_fn=lambda a: hip_y - 0.035 * H - 0.008 * H * np.cos(a))
    P = seat.paint(1024, 256, green); P.cord(TAU * seat.ref_r / 72)
    hh = P.T - P.g['HEM']; P.seam(np.abs(P.S), P.T, thread); P.seam(np.abs(np.abs(P.S) - math.pi * seat.ref_r), P.T, thread)
    top_d = P.g['TOP'] - P.T
    P.seam(np.abs(top_d - 0.022 * H), P.S, thread)   # waistband
    P.stitches(top_d - 0.006 * H, P.S, thread)
    seat.fold_shade(P)
    seat.mesh(P.save(NAME + 'seat', 0.9), facing=0.012)
    for side, m in SIDES.items():
        def lt(Q, side=side):
            Q.cord(TAU * Q.r_ref / 30)
            Q.seam(np.abs(np.abs(Q.S) - math.pi * Q.r_ref * 0.5), Q.T, thread)
            ky = knee_y - (J[side + 'Foot'][1] + 0.012 * H)
            q = np.sqrt((Q.S / (0.040 * H)) ** 2 + ((Q.T - ky) / (0.034 * H)) ** 2)
            Q.put(Q.cov((q - 1) * 0.034 * H), lgreen, 0.0009)
            Q.stitches((q - 0.80) * 0.034 * H, np.arctan2(Q.S, Q.T - ky) * 0.036 * H, thread, dash=0.006, gap=0.004)
        def tu(Q):
            Q.cord(TAU * Q.r_ref / 34, 0.0008); Q.stitches(Q.T - 0.020 * H, Q.S, thread)
        leg57(side, green, lt, hip_y + 0.005 * H, radii_k=(1.46, 1.30, 1.18), bottom=ankle_y + 0.028 * H, turnup=(lgreen, tu))
    y_w = ytop_tr - 0.020 * H; y_t = chest_y + 0.012 * H
    half = lambda y: TRX * (0.72 + (0.54 - 0.72) * sm01((y - y_w) / (y_t - y_w)))
    bib = Loft('bib', y_t, y_w, [(y_w, 0.01, 0.01), (y_t, 0.01, 0.01)], over=[j, seat], lift=0.008, na=24,
               arange=lambda y: (-half(y) / (TRX * 0.92), half(y) / (TRX * 0.92)), rows=18, dil=3, drape=0)
    P = bib.paint(512, 384, green); P.cord(0.0095)
    top_d = P.g['TOP'] - P.T
    a0, a1 = -half(0) / (TRX * 0.92), 0
    hw = np.array([half(y) / (TRX * 0.92) for y in np.linspace(y_w, y_t, 64)])
    edge_d = (np.interp(P.T, np.linspace(y_w, y_t, 64), hw) - np.abs(P.g['A'])) * bib.ref_r
    for d_, along in ((top_d, P.S), (edge_d, P.T)):
        P.stitches(d_ - 0.007 * H, along, thread); P.stitches(d_ - 0.015 * H, along, thread)
    bib_m = P.save(NAME + 'bib', 0.9)
    pk_y = y_w + (y_t - y_w) * 0.52
    def cookie(Q, S, T):
        Q.cord(0.0085)
        Q.col *= (1 + 0.0 * S)[..., None]
        r = 0.026 * H
        q = np.hypot(S, T + 0.008 * H)
        Q.put(Q.cov(q - r), '#d89a55', 0.0016)
        Q.stitches(q - r, np.arctan2(S, T + 0.008 * H) * r, '#fbf3df', dash=0.0045, gap=0.0025, width=0.0012)
        for cx_, cy_ in ((-0.40, 0.25), (0.35, 0.38), (0.10, -0.35), (-0.30, -0.42), (0.48, -0.15)):
            Q.disc(cx_ * r, cy_ * r - 0.008 * H, r * 0.14, r * 0.13, '#5a3216', 0.0008)
        wav = T + 0.008 * H - 0.18 * r * np.sin(S / r * 7)
        Q.put(Q.cov(np.abs(wav) - 0.0024) * Q.cov(np.abs(S) - r * 0.72), '#ffffff', 0.0008)
        Q.put(Q.cov(np.abs(T - 0.030 * H) - 0.0050 * H), green, 0.0006)
        Q.stitches(np.abs(T - 0.022 * H), S, thread)
    patch('bibpocket', bib, 0.0, pk_y - 0.010 * H, 0.105 * H, 0.082 * H, cookie, lgreen, lift=0.005, shape='pocket', edge=thread, res=256)
    bib.mesh(bib_m, facing=0.01, thick=0.004)
    # straps: flat bands from the bib corners over the shoulders, crossing on the back
    Q = tile_paint(0.12, 0.05, 256, 128, green); Q.cord(0.0085)
    for t0 in (0.008, 0.042): Q.stitches(np.abs(Q.T - t0) , Q.S, thread)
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
        back0 = math.pi - math.atan2(sg * xs, abs(pts[-1].z) + 1e-3)
        a0 = math.pi - sg * 0.62; a1 = math.pi + sg * 0.55
        y0 = NT - 0.075 * H; y1 = ytop_tr - 0.012 * H
        for i in range(10):
            t = i / 9; a = a0 + (a1 - a0) * t; y = y0 + (y1 - y0) * t
            pts.append(j.pos(a, y, (0.008 + 0.004 * (sg > 0) * math.sin(math.pi * t)) * H)); nors.append(j.normal(a, y))
        uv_tube(f'g_strap{sg}', sm_, pts, 0.017 * H, seg=10, tile=0.12, normals=nors, rt=0.0038 * H)
        buckle(bib, a_top * 0.97, y_t - 0.020 * H, 0.015 * H, 0.012 * H, r=0.0040, lift=0.012)
        button57v2(f'bibbtn{sg}', bib.pos(a_top * 0.97, y_t - 0.040 * H, 0.008 * H), bib.normal(a_top, y_t - 0.040 * H), 0.010 * H, '#ffd23f', '#8a5a34', holes=2, weights=body_w)
    for side in SIDES:
        def tex(Q):
            cuff = Q.cov(Q.T - 0.034 * H)
            Q.put(Q.cov(np.abs((Q.T) % 0.050 - 0.025) - 0.010), stripe)
            Q.put(cuff, cream)
            Q.knit(TAU * Q.r_ref / 24, 0.0095, mask=1 - cuff)
            Q.rib(TAU * Q.r_ref / 24, mask=cuff)
            Q.stitches(Q.T - 0.040 * H, Q.S, stripe)
        sleeve57(side, yellow, tex, rough=0.95, wrist_k=1.22)
    strip_under(); hands()
    boots57('#8a5a34', high=0.115, lace='#fbf3df', roll='#a8744a')
    hm, hl, hd = hair_cols('te')
    under = [(0.0, 0.62), (0.62, 0.52), (1.30, 0.06), (2.0, -0.36), (2.6, -0.56), (math.pi, -0.62)]
    hat = [(0.0, 0.66), (0.62, 0.58), (1.30, 0.34), (2.0, 0.14), (math.pi, 0.02)]
    hair_cap2('hair', hm, under, P=1.045)
    n = 190
    for i in range(n):
        q = 1 - 1.75 * (i + 0.5) / n; a = ((i * 2.399963 + math.pi) % math.tau) - math.pi
        if q < interp_lin(under, a) + 0.02 or q > interp_lin(hat, a) - 0.02: continue
        small_ball(f'curl{i}', (hm, hl, hd)[i % 3], tuple(hair_point(a, q, 1.075)), (hx * 0.12,) * 3, 'Head', seg=8, rings=6)
    for i, (a, q, r) in enumerate(((-0.62, 0.55, 0.12), (-0.40, 0.50, 0.10), (-0.24, 0.57, 0.12), (-0.04, 0.52, 0.11), (0.15, 0.58, 0.12), (0.31, 0.49, 0.09), (0.45, 0.56, 0.11), (0.64, 0.53, 0.12))):
        small_ball(f'fringe{i}', (hm, hl, hd)[i % 3], tuple(hair_point(a, q, 1.07)), (hx * r * 0.85,) * 3, 'Head', seg=10, rings=7)
    hat57('#f5871f', hat, P=1.14, pom='#fff4e0', brim=0.16)

# ================================================================ AMA: a proper duffel coat
def outfit_ama():
    global COAT
    common_skin_parts(); bv = body_bvh()
    teal, dark, lilac, thread, plum = '#13908c', '#0d6f6d', '#b893e6', '#f4ead2', '#5c4a78'
    hem = hip_y - 0.105 * H
    g = COAT = Loft('coat', NT, hem, coat_keys(hem, 1.04, 1.16, 1.34), bvh=bv, na=72, folds=0.045, waves=(5, 8, 12), back_drop=0.012 * H, top_fn=neck_fn())
    P = g.paint(1024, 512, teal); P.felt()
    R = g.ref_r
    P.col *= (1 - 0.06 * P.cov(np.abs(P.S) - 0.020 * H))[..., None]
    for x_ in (-0.022 * H, 0.022 * H): P.seam(np.abs(P.S - x_), P.T, thread, off=0.0045)
    P.seam(np.abs(P.S + 0.022 * H), P.T, thread, stitch=False)
    for a_ in (1.55, -1.55, math.pi): P.seam(np.abs(P.S - a_ * R), P.T, thread)
    g.fold_shade(P); hem_stitch(P, thread, at=0.012, double=True)
    m = P.save(NAME + 'coat', 0.92)
    for sg in (-1, 1): flap_pocket(g, sg * 0.70, hip_y + 0.030 * H, 0.090 * H, 0.072 * H, dark, '#ffd23f', name='pk')
    wood, cord = hmat('toggle', '#e2b56a', 0.45), hmat('cord', thread, 0.8)
    for k, y in enumerate((chest_y - 0.030 * H, WAIST + 0.012 * H, hip_y + 0.018 * H)):
        R0 = g.radius(0, y)
        for sg in (-1, 1):
            cord57(f'loop{k}{sg}', cord, g, [(sg * 0.062 * H / R0, y + 0.008 * H), (sg * 0.026 * H / R0, y + 0.003 * H), (0.0, y)], 0.0040, lift=0.008)
            o = small_ball(f'loopend{k}{sg}', hmat('leatherAm', '#a8744a', 0.5), tuple(g.pos(sg * 0.064 * H / R0, y + 0.008 * H, 0.006 * H)), (0.012 * H, 0.012 * H, 0.005 * H), 'Spine', seg=12, rings=7); set_weights(o, body_w)
        p = g.pos(0.0, y, 0.017 * H)
        pts = [p + Vector((t * 0.027 * H, t * 0.004 * H, -abs(t) * 0.004 * H)) for t in (-1, -0.6, -0.2, 0.2, 0.6, 1)]
        o = tube(f'toggle{k}', wood, pts, [0.0040 * H, 0.0088 * H, 0.0078 * H, 0.0078 * H, 0.0088 * H, 0.0040 * H], seg=10, bones=None); set_weights(o, body_w)
        o = tube(f'toggletie{k}', cord, [p + Vector((0, -0.010 * H, 0.001 * H)), p + Vector((0, 0, 0.010 * H)), p + Vector((0, 0.010 * H, 0.001 * H))], 0.0028 * H, seg=6, bones=None); set_weights(o, body_w)
    g.mesh(m, neck=NECK_R, thick=0.0055)
    # the yoke: a second layer over the shoulders with a curved, topstitched edge
    yoke_hem = lambda a: chest_y + 0.022 * H - 0.026 * H * np.cos(a) ** 2 + 0.0 * a
    yk = Loft('yoke', NT + 0.002 * H, chest_y, [(NT, NECK_R, NECK_R), (chest_y - 0.05 * H, NECK_R, NECK_R)], over=[g], lift=0.0075, na=72, top_fn=neck_fn(NT + 0.002 * H), hem_fn=yoke_hem, dil=1)
    Q = yk.paint(768, 256, dark); Q.felt()
    hh = Q.T - Q.g['HEM']
    Q.col *= (1 - 0.12 * Q.cov(hh - 0.004 * H))[..., None]
    Q.stitches(hh - 0.010 * H, Q.S, thread); Q.stitches(hh - 0.019 * H, Q.S, thread)
    Q.vline(0.0, thread, stitch=False)
    yk.mesh(Q.save(NAME + 'yoke', 0.92), neck=NECK_R, facing=0.012, thick=0.004)
    for side in SIDES:
        def tex(Q):
            Q.felt()
            Q.seam(np.abs(np.abs(Q.S) - math.pi * Q.r_ref * 0.62), Q.T, thread)
            Q.stitches(Q.T - 0.048 * H, Q.S, thread)
        def cu(Q):
            Q.rib(TAU * Q.r_ref / 26, 0.0012); Q.stitches(Q.T - 0.010 * H, Q.S, thread)
        sleeve57(side, teal, tex, k=1.02, cuff=(lilac, cu))
        def tt(Q): Q.rib(TAU * Q.r_ref / 30, 0.0011)
        leg57(side, plum, tt, hip_y - 0.02 * H, radii_k=(1.18, 1.03, 0.92))
    hood(teal, lilac, 'felt')
    strip_under(); hands()
    boots57('#7a4a30', high=0.125, fur='#f1e3c8')
    # lilac scarf: wrapped once, one end over her left shoulder with a fringe
    sc = knit_tile(lilac, 'rib', cw=0.012)
    neck_wrap('scarfwrap', sc, 0.030 * H, y=NT - 0.012 * H)
    scarf_end('scarfend', sc, g, [(0.55, NT - 0.020 * H), (0.56, chest_y - 0.01 * H), (0.46, WAIST + 0.035 * H)], 0.030 * H, 0.0075 * H, lift=0.014, fringe=lilac)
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

# ================================================================ NICO: sky-blue parka with a fur-trimmed hood
def outfit_nico():
    global COAT
    common_skin_parts(); bv = body_bvh()
    sky, navy, thread = '#58b4ee', '#2f6fc4', '#eaf6ff'
    hem = hip_y - 0.070 * H
    g = COAT = Loft('coat', NT, hem, coat_keys(hem, 1.06, 1.15, 1.26), bvh=bv, na=72, folds=0.040, waves=(5, 7, 11), back_drop=0.008 * H, top_fn=neck_fn())
    P = g.paint(1024, 512, sky); P.cotton(0.0055, 0.00045); R = g.ref_r
    # quilted: soft puffed channels above the drawcord
    yd = WAIST + 0.006 * H
    q = np.where(P.T > yd + 0.02 * H, np.abs(((P.T - yd) / (0.052 * H)) % 1.0 - 0.5) * 2, 0.0)
    P.h += 0.0030 * np.where(P.T > yd + 0.02 * H, 1 - q ** 4, 0)
    ql = np.where(P.T > yd + 0.02 * H, (1 - np.abs(((P.T - yd) / (0.052 * H)) % 1.0 - 0.5) * 2) * 0.052 * H / 2, 9.0)
    P.seam(ql, P.S, thread, off=0.0042, depth=0.0009)
    for x_ in (-0.011 * H, 0.011 * H): P.stitches(np.abs(P.T - yd - x_), P.S, thread)
    P.col *= (1 - 0.08 * P.cov(np.abs(P.T - yd) - 0.010 * H))[..., None]
    for a_ in (1.55, -1.55, math.pi): P.seam(np.abs(P.S - a_ * R), P.T, thread)
    # zip: tape, two rows of silver teeth, stitched both sides
    tape = P.cov(np.abs(P.S) - 0.0105 * H); P.put(tape, '#2f6fc4')
    teeth = P.cov(np.abs(P.S) - 0.0042 * H) * (((P.T / 0.0052) % 1.0 < 0.55) ^ (P.S > 0))
    P.put(teeth.astype(float), '#dfe3ea', 0.0016)
    for x_ in (-0.0085 * H, 0.0085 * H): P.stitches(np.abs(P.S - x_), P.T, thread, width=0.001)
    # star patch on his left chest
    sx, sy = 0.62 * R, chest_y - 0.030 * H
    d = star_sdf(P.S, P.T, sx, sy, 0.040 * H, inner=0.55)
    P.put(P.cov(d), '#ffd23f', 0.0012)
    P.stitches(d + 0.0055 * H, np.arctan2(P.S - sx, P.T - sy) * 0.028 * H, '#f5871f', dash=0.006, gap=0.0035, width=0.0014)
    P.stitches(d - 0.0030 * H, np.arctan2(P.S - sx, P.T - sy) * 0.04 * H, '#ffffff', dash=0.005, gap=0.003, width=0.0012)
    g.fold_shade(P); hem_stitch(P, thread, at=0.012, double=True)
    m = P.save(NAME + 'coat', 0.82)
    # slanted welt pockets
    for sg in (-1, 1):
        def wp(Q, S, T):
            Q.cotton(0.0055, 0.00045)
            Q.seam(np.abs(T), S, thread, stitch=False)
        def shp(th, sg=sg):
            c, s = math.cos(th), math.sin(th)
            k = (abs(c) ** 6 + abs(s) ** 6) ** (-1 / 6)
            x, y = c * k, s * k * 0.40
            x, y = x * 0.93 - sg * y * 0.45 * 0.6, y + sg * x * 0.55
            return (x, y)
        patch(f'welt{sg}', g, sg * 0.66, hip_y + 0.006 * H, 0.088 * H, 0.088 * H, wp, '#3f9be0', lift=0.005, shape=shp, edge=thread, res=192)
        btn_on(f'weltbtn{sg}', g, sg * 0.66, hip_y + 0.008 * H, 0.0068, navy, thread, holes=2, lift=0.009)
        # drawcord ends with little toggles
        a_ = sg * 0.36
        cord57(f'draw{sg}', hmat('draw', '#f4f4f0', 0.8), g, [(sg * 0.14, yd), (a_, yd - 0.010 * H), (a_ * 1.06, yd - 0.055 * H)], 0.0034, lift=0.010)
        p = g.pos(a_ * 1.06, yd - 0.062 * H, 0.011 * H)
        o = small_ball(f'drawtog{sg}', hmat('drawtog', '#ffd23f', 0.45), tuple(p), (0.0080 * H, 0.014 * H, 0.0080 * H), 'Hips', seg=12, rings=8); set_weights(o, body_w)
    # zip pull
    y = chest_y + 0.030 * H; p = g.pos(0.0, y, 0.008 * H); n = g.normal(0.0, y)
    o = tube('zippull', hmat('zipmetal', '#c9ced6', 0.3), [p, p + n * 0.006 * H + Vector((0, -0.020 * H, 0))], [0.0045 * H, 0.0065 * H], [0.0022 * H, 0.0022 * H], seg=8, bones=None); set_weights(o, body_w)
    torus('zipring', hmat('zipmetal', '#c9ced6', 0.3), tuple(p + n * 0.006 * H + Vector((0, -0.028 * H, 0))), 0.008 * H, 0.0022 * H, tuple(n), n=14, m=6, bones=('Spine1',))
    g.mesh(m, neck=NECK_R, thick=0.0055)
    hood(sky, navy, 'cotton', fur='#f4efe4')
    for side in SIDES:
        def tex(Q):
            Q.cotton(0.0055, 0.00045)
            Q.seam(np.abs(np.abs(Q.S) - math.pi * Q.r_ref * 0.62), Q.T, thread)
            cuff = Q.cov(Q.T - 0.034 * H)
            Q.put(cuff, navy); Q.rib(TAU * Q.r_ref / 26, mask=cuff)
            Q.seam(np.abs(Q.T - 0.036 * H), Q.S, thread)
        sleeve57(side, sky, tex, k=1.03, gather=True, rough=0.82)
        def tt(Q):
            Q.twill()
            Q.seam(np.abs(np.abs(Q.S) - math.pi * Q.r_ref * 0.5), Q.T, '#8fa8d0')
        leg57(side, '#35456e', tt, hip_y - 0.01 * H, radii_k=(1.24, 1.10, 1.04))
    strip_under(); hands()
    boots57('#2f5aa8', high=0.13, lace='#f4f4f0', roll='#4a7ac8')
    hm, hl, hd = hair_cols('ni')
    table = [(0.0, 0.60), (0.62, 0.50), (1.30, -0.02), (2.0, -0.42), (2.6, -0.62), (math.pi, -0.66)]
    hair_cap2('hair', hm, table, P=1.045)
    hair_locks(table, 30, hx * 0.12, (hm, hl, hd), bend_fn=lambda a: 0.2, qe_jit=0.01, q0=(0.58, 0.66))
    for k, (a0, q0, qe, bend) in enumerate(((-0.95, 0.66, 0.30, 0.50), (-0.66, 0.69, 0.40, 0.62), (-0.42, 0.70, 0.44, 0.68), (-0.20, 0.70, 0.46, 0.66), (0.02, 0.69, 0.48, 0.62), (0.30, 0.68, 0.48, 0.55))):
        lock(f'sweep{k}', (hm, hl, hd)[k % 3], a0, q0, qe, hx * 0.17, P=1.085, bend=bend, K=10)
    hat57('#f6f5f1', [(0.0, 0.73), (0.62, 0.66), (1.30, 0.36), (2.0, 0.10), (math.pi, -0.04)], P=1.155, pom='#ffffff', brim=0.15, brim_col='#dfe9f4')
    v2_glasses(hmat('glasses', '#3d5a9e', 0.3))

# ================================================================ GRANNY ROSE: blouse, cabled cardigan, gathered skirt, flour apron
def outfit_granny():
    global COAT
    common_skin_parts(); bv = body_bvh()
    lav, lrib, plum, white, red, green, thread = '#b9a0e0', '#9c80cc', '#7d4f78', '#fbfaf5', '#d8323c', '#3f9e4a', '#f4ead2'
    y_w = WAIST
    skirt = Loft('skirt', y_w + 0.012 * H, 0.150 * H,
                 [(y_w + 0.012 * H, TRX * 0.90, TRX * 0.74), (y_w - 0.05 * H, TRX * 1.10, TRX * 0.96), (hip_y - 0.02 * H, TRX * 1.24, TRX * 1.08), (0.150 * H, TRX * 1.54, TRX * 1.38)],
                 bvh=bv, na=84, folds=0.075, waves=(7, 10, 15), back_drop=0.014 * H, gathers=0.007, gather_n=30, weights=skirt_w, hang=y_w - 0.02 * H)
    blouse = Loft('blouse', NT, y_w - 0.02 * H, coat_keys(y_w - 0.02 * H, 1.0, 1.0, 1.0), bvh=bv, na=72, top_fn=neck_fn(), drape=0)
    def gap(y):
        keys = [(hip_y - 0.05 * H, 0.70), (y_w - 0.03 * H, 0.54), (chest_y, 0.44), (NT + 0.02 * H, 0.20)]
        g_ = float(np.interp(y, [k[0] for k in keys], [k[1] for k in keys]))
        return g_
    card = COAT = Loft('cardigan', NT, hip_y - 0.035 * H, coat_keys(hip_y - 0.035 * H, 1.10, 1.30, 1.36, rzk=0.88), bvh=bv, over=[skirt, blouse], lift=0.008, na=80,
                       folds=0.032, waves=(7, 10, 13), back_drop=0.022 * H, top_fn=neck_fn(), arange=lambda y: (gap(y), TAU - gap(y)), dila=2)
    # ---- skirt
    P = skirt.paint(1024, 1024, plum); P.twill(0.0075, 0.0005)
    hh = hem_stitch(P, '#c9a8c6', at=0.014, double=True)
    T0 = P.T; P.T = hh
    rep = TAU * skirt.ref_r / 22
    P.cross(["..#..", ".###.", "#####", ".###.", "..#.."], 0.0, 0.052 * H, 0.0046 * H, '#c9a0c8', rep=rep)
    P.cross(["#"], rep / 2, 0.052 * H, 0.0060 * H, '#e0c0de', rep=rep)
    P.T = T0
    for y_ in (0.034, 0.070): P.stitches(hh - y_ * H, P.S, '#c9a8c6')
    for a_ in (1.6, -1.6, math.pi): P.seam(np.abs(P.S - a_ * skirt.ref_r), P.T, '#a878a4', stitch=False)
    skirt.fold_shade(P)
    skirt.mesh(P.save(NAME + 'skirt', 0.9), facing=0.04, thick=0.005)
    # ---- blouse
    P = blouse.paint(512, 512, white); P.cotton()
    for y_ in np.arange(chest_y - 0.02 * H, NT - 0.03 * H, 0.028 * H):
        P.disc(0.0, float(y_), 0.0045 * H, 0.0045 * H, '#f2d8dc', 0.0012)
    P.vline(-0.010 * H, '#e8d8d0', stitch=False); P.vline(0.010 * H, '#e8d8d0', stitch=False)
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
    ab = 0.175 * H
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
    # ---- sleeves, legs, boots
    for side in SIDES:
        def tex(Q):
            cuff = Q.cov(Q.T - (0.040 + SNUG[0]) * H)     # v4: the rib band keeps its width on the shorter sleeve
            Q.put(cuff, lrib)
            Q.knit(TAU * Q.r_ref / 30, 0.0115, mask=1 - cuff)
            S0 = Q.S.copy()
            for x_ in (-1.45 * Q.r_ref,):
                pass
            Q.cable(0.0, width=0.024 * H, period=0.056 * H, depth=0.0028)
            Q.put(cuff, lrib); Q.rib(TAU * Q.r_ref / 24, mask=cuff)
            Q.seam(np.abs(Q.T - (0.042 + SNUG[0]) * H), Q.S, thread, stitch=False)
            for s_, t_, r_ in ((0.5, 0.09, 0.022), (-0.9, 0.16, 0.018), (0.2, 0.055, 0.016)):     # flour smudges
                q = np.hypot(Q.S - s_ * Q.r_ref, Q.T - t_ * H) / (r_ * H) + 0.6 * (vnoise(Q.S, Q.T, 0.006, 33) - 0.5)
                k = 0.30 * smx(1 - q)
                Q.col = Q.col * (1 - k[..., None]) + hexs('#ffffff') * k[..., None]
        sleeve57(side, lav, tex, k=1.05, rough=0.95, snug=SNUG)
        def tt(Q): Q.rib(TAU * Q.r_ref / 36, 0.0010)
        leg57(side, '#6e5a62', tt, hip_y - 0.03 * H, radii_k=(1.20, 1.02, 0.90), res=(256, 384))
    strip_under(); hands()
    boots57('#6a3d52', high=0.110, fur='#d9c3e6')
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

# ================================================================ MR ONO: a well-loved tweed car coat
def outfit_ono():
    global COAT
    common_skin_parts(); bv = body_bvh()
    navy, navy2, thread, mustard = '#2c4586', '#4a63a8', '#c9d0e8', '#dba21e'
    hem = hip_y - 0.135 * H
    g = COAT = Loft('coat', NT, hem, coat_keys(hem, 1.06, 1.14, 1.28), bvh=bv, na=72, folds=0.028, waves=(4, 7, 10), back_drop=0.012 * H, top_fn=neck_fn())
    P = g.paint(1024, 1024, navy); P.herring(TAU * g.ref_r / 64, 0.0105, light=navy2)
    R = g.ref_r
    P.seam(np.abs(P.S - 0.018 * H), P.T, thread)
    P.col *= (1 - 0.22 * P.cov(np.abs(P.S + 0.001) - 0.0022) * P.cov(P.T - chest_y))[..., None]
    for a_ in (1.55, -1.55): P.seam(np.abs(P.S - a_ * R), P.T, thread, stitch=False)
    back = np.abs(np.abs(P.S) - math.pi * R)
    P.seam(back, P.T, thread)
    vent = P.cov(back - 0.006 * H) * P.cov(P.T - (hem + 0.10 * H))
    P.put(vent, '#14224a'); P.h -= 0.002 * vent
    g.fold_shade(P); hem_stitch(P, thread, at=0.013)
    m = P.save(NAME + 'coat', 0.92)
    def wool(Q, S, T): Q.herring(0.022, 0.0105, light=navy2)
    for sg in (-1, 1):
        flap_pocket(g, sg * 0.72, hip_y - 0.004 * H, 0.085 * H, 0.062 * H, navy, thread, fabric='felt', name='pk', flapcol='#35549a')
    # breast pocket welt with a mustard pocket square
    bpy_ = chest_y - 0.020 * H; a_ = 0.66
    for k, dx in enumerate((-0.016, 0.010)):
        R0 = g.radius(a_, bpy_)
        pts = [g.pos(a_ + (dx - 0.016) * H / R0, bpy_, 0.006 * H), g.pos(a_ + dx * H / R0, bpy_ + 0.030 * H - 0.006 * H * k, 0.010 * H), g.pos(a_ + (dx + 0.016) * H / R0, bpy_, 0.006 * H)]
        o = mesh_obj(f'square{k}', pts, [[0, 2, 1]], hmat('square' + str(k), mustard if k == 0 else '#e8b840', 0.8), smooth=False)
        bpy.context.view_layer.objects.active = o
        sol = o.modifiers.new('t', 'SOLIDIFY'); sol.thickness = 0.003 * H; sol.offset = 0; bpy.ops.object.modifier_apply(modifier=sol.name)
        set_weights(o, body_w)
    patch('breast', g, a_, bpy_ - 0.008 * H, 0.062 * H, 0.020 * H, wool, navy, lift=0.0075, edge=thread, res=128, rings=4, seg=28)
    for k, y in enumerate((chest_y - 0.040 * H, WAIST + 0.020 * H, hip_y + 0.020 * H, hip_y - 0.050 * H)):
        btn_on(f'btn{k}', g, -0.010 * H / g.radius(0, y), y, 0.012, '#b08a60', '#3a2418', holes=4)
    g.mesh(m, neck=NECK_R, thick=0.0065)
    # notched lapels
    ly0, ly1 = chest_y - 0.045 * H, NT - 0.004 * H
    def lap_edge(y): t = max(0.0, min(1.0, (y - ly0) / (ly1 - ly0))); return t
    for sg in (-1, 1):
        nu, nv = 10, 22
        verts, faces, uvs = [], [], []
        for j in range(nv + 1):
            t = j / nv; y = ly0 + (ly1 - ly0) * t
            inner = sg * (0.02 + 0.30 * t)
            wid = 0.62 * min(1.0, t * 2.2) - (0.20 * math.exp(-((t - 0.66) / 0.07) ** 2))
            outer = inner + sg * max(0.02, wid)
            for i in range(nu + 1):
                u = i / nu; a = inner + (outer - inner) * u
                lift = 0.0050 + 0.0050 * sm01((u - 0.7) / 0.3) + 0.0025 * u
                verts.append(g.pos(a, y, lift * H))
        n = nu + 1
        for j in range(nv):
            for i in range(nu):
                q = [j * n + i, (j + 1) * n + i, (j + 1) * n + i + 1, j * n + i + 1]
                faces.append(q if sg > 0 else q[::-1])
                uv = [(i / nu, j / nv), (i / nu, (j + 1) / nv), ((i + 1) / nu, (j + 1) / nv), ((i + 1) / nu, j / nv)]
                uvs.append(uv if sg > 0 else uv[::-1])
        Q = tile_paint(0.085, ly1 - ly0, 192, 384, '#35549a'); Q.herring(0.02, 0.0105, light=navy2)
        Q.stitches(np.abs(Q.S - 0.074), Q.T, thread, dash=0.004, gap=0.004)
        Q.col *= (1 - 0.12 * Q.cov(0.081 - Q.S))[..., None]
        o = mesh_obj(f'g_lapel{sg}', verts, faces, Q.save(NAME + 'lapel', 0.92), uvs)
        set_weights(o, body_w)
        uv_tube(f'lapeledge{sg}', hmat('lapeledge', '#1f3266', 0.9), [verts[j * n + nu] for j in range(nv + 1)], 0.0036 * H, seg=6, weights=body_w)
    for side in SIDES:
        def tex(Q):
            Q.herring(TAU * Q.r_ref / 16, 0.0105, light=navy2)
            Q.seam(np.abs(np.abs(Q.S) - math.pi * Q.r_ref * 0.62), Q.T, thread, stitch=False)
            el = (Vector(J['LeftHand']) - Vector(J['LeftForeArm'])).length
            dS = np.abs(np.abs(Q.S) - math.pi * Q.r_ref)
            q = np.sqrt((dS / (0.030 * H)) ** 2 + ((Q.T - el) / (0.046 * H)) ** 2)
            mk = Q.cov((q - 1) * 0.03 * H)
            h0 = Q.h.copy(); col0 = Q.col.copy()
            Q.put(mk, '#9a7658', 0.0012); Q.col *= (1 + mk * 0.14 * (vnoise(Q.S, Q.T, 0.004, 21) - 0.5))[..., None]
            Q.stitches((q - 0.80) * 0.032 * H, np.arctan2(dS, Q.T - el) * 0.04 * H, '#f4ead2', dash=0.006, gap=0.004)
            Q.stitches(Q.T - (0.040 + SNUG[0]) * H, Q.S, thread)     # v4: hem stitch and buttons move up with the shorter sleeve
            for k in range(2):
                Q.disc(math.pi * Q.r_ref * 0.62, (0.015 + SNUG[0] + 0.018 * k) * H, 0.006 * H, 0.006 * H, '#b08a60', 0.0018)
        sleeve57(side, navy, tex, k=1.04, snug=SNUG)
        def tt(Q):
            Q.twill(0.0062, 0.0004)
            crease = np.exp(-((Q.S / 0.0035) ** 2))
            Q.h += 0.0030 * crease; Q.col *= (1 + 0.16 * crease - 0.10 * np.exp(-(((np.abs(Q.S) - 0.008) / 0.004) ** 2)))[..., None]
        def tu(Q): Q.twill(0.0062, 0.0004); Q.stitches(Q.T - 0.018 * H, Q.S, '#d8d4dc')
        leg57(side, '#77737f', tt, hip_y - 0.02 * H, radii_k=(1.24, 1.12, 1.08), bottom=ankle_y + 0.030 * H, turnup=('#85808e', tu))
    strip_under(); hands()
    boots57('#5a3e2c', high=0.110, lace='#e8d8b8', roll='#8a6a50')
    # long red scarf, both ends down the front inside the lapels
    sc = knit_tile('#d8303a', 'rib', cw=0.012)
    neck_wrap('scarfwrap', sc, 0.026 * H, y=NT - 0.006 * H)
    st = knit_tile('#d8303a', 'knit', size=0.12, stripes=[(0.0, 0.0, '#f4ead2')])
    for sg, drop, a_ in ((1, 0.0, 0.16), (-1, 0.07, -0.20)):
        yb = hip_y + (0.015 + drop) * H
        scarf_end(f'scarfend{sg}', sc, g, [(a_ * 0.8, NT - 0.030 * H), (a_, chest_y), (a_ * 1.15, yb + 0.05 * H)], 0.027 * H, 0.0065 * H, lift=0.014)
        for k, (y_, c_) in enumerate(((yb + 0.050 * H, '#f4ead2'), (yb + 0.040 * H, '#d8303a'), (yb + 0.030 * H, '#f4ead2'), (yb + 0.020 * H, '#d8303a'))):
            scarf_end(f'scarftip{sg}{k}', knit_tile(c_, 'knit'), g, [(a_ * 1.16, y_), (a_ * 1.17, y_ - 0.011 * H)], 0.0275 * H, 0.0068 * H, lift=0.0142, fringe='#d8303a' if k == 3 else None)
    hm = hmat('hairOn', '#c4c6cc', 0.6); hl = hmat('hairOnl', '#d8d9de', 0.6); hd = hmat('hairOnd', '#aeb1b9', 0.6)
    table = [(0.0, 0.74), (0.62, 0.58), (1.30, -0.06), (2.0, -0.42), (2.6, -0.58), (math.pi, -0.60)]
    hair_cap2('hair', hm, table, P=1.045)
    hair_locks(table, 30, hx * 0.11, (hm, hl, hd), bend_fn=lambda a: 0.15, qe_jit=0.01, q0=(0.60, 0.70))
    cap = [(0.0, 0.62), (0.62, 0.55), (1.30, 0.34), (2.0, 0.10), (math.pi, -0.04)]
    hat57(mustard, cap, P=1.11, brim=0.24, brim_col='#c8901a')
    qc = interp_line(cap, 0.42) + 0.12
    c = hair_point(0.42, qc, 1.158); n = hair_normal(0.42, qc)
    tg = [hair_point(a_, q_, 1.163) for a_, q_ in ((0.26, qc + 0.035), (0.58, qc + 0.035), (0.58, qc - 0.035), (0.26, qc - 0.035))]
    mesh_obj('hattag', tg, [[0, 3, 2, 1]], hmat('hattag', '#7a5236', 0.5), smooth=False); rigid(bpy.data.objects['m_hattag'], 'Head')
    tube('tagstitch', hmat('tagst', '#f4ead2', 0.8), [p_ + n * 0.0015 * H for p_ in (tg + [tg[0]])], 0.0016 * H, seg=4, bones=('Head',))
    v2_glasses(hmat('glasses', '#5a3a2a', 0.3))

# ================================================================ AUNTIE BEA: butter-yellow A-line coat and a print headwrap
def outfit_bea():
    global COAT
    common_skin_parts(); bv = body_bvh()
    butter, green, thread, teal = '#f7d354', '#2f9a58', '#fff4cf', '#2d6e68'
    hem = hip_y - 0.150 * H
    keys = coat_keys(hem, 1.02, 1.22, 1.46, rzk=0.90, chest=1.02)
    g = COAT = Loft('coat', NT, hem, keys, bvh=bv, na=72, folds=0.060, waves=(6, 9, 13), back_drop=0.012 * H, top_fn=neck_fn(), hang=WAIST + 0.04 * H)
    P = g.paint(1024, 1024, butter); P.felt(0.04); R = g.ref_r
    for a_ in (0.48, -0.48, 2.3, -2.3):     # princess seams, topstitched
        d = np.abs(P.g['A'] - a_) * R
        P.seam(d, P.T, '#c8901a', off=0.0055)
    P.seam(np.abs(P.S - 0.024 * H), P.T, '#c8901a'); P.seam(np.abs(np.abs(P.S) - math.pi * R), P.T, '#c8901a', stitch=False)
    g.fold_shade(P); hh = hem_stitch(P, '#c8901a', at=0.014, double=True)
    T0 = P.T; P.T = hh
    rep = TAU * R / 24
    P.cross(["..#..", ".#.#.", "#...#", ".#.#.", "..#.."], 0.0, 0.050 * H, 0.0045 * H, green, rep=rep)
    P.cross(["#"], rep / 2, 0.050 * H, 0.0058 * H, '#d8323c', rep=rep)
    P.T = T0
    m = P.save(NAME + 'coat', 0.9)
    for sg in (-1, 1):
        a_ = sg * 0.80; yk = hip_y + 0.000 * H
        def holly(Q, S, T):
            Q.felt(0.04)
            for dx, rot in ((-0.020, 0.6), (0.020, -0.6)):
                x, y = (S - dx * H), (T + 0.006 * H)
                xr, yr = x * math.cos(rot) + y * math.sin(rot), -x * math.sin(rot) + y * math.cos(rot)
                q = np.sqrt((xr / (0.022 * H)) ** 2 + (yr / (0.0115 * H)) ** 2) + 0.16 * np.cos(xr / (0.022 * H) * 9)
                Q.put(Q.cov((q - 1) * 0.011 * H), green, 0.0014)
                Q.put(Q.cov(np.abs(yr) - 0.0012) * Q.cov(np.abs(xr) - 0.017 * H), '#8fd0a0', 0.0004)
            for dx, dy in ((0.0, 0.006), (-0.007, -0.004), (0.007, -0.004)):
                Q.disc(dx * H, dy * H - 0.004 * H, 0.0055 * H, 0.0055 * H, '#d8323c', 0.0022)
        patch(f'pocket{sg}', g, a_, yk - 0.012 * H, 0.090 * H, 0.078 * H, holly, butter, lift=0.0085, shape='pocket', edge='#c8901a', res=256)
        p = g.pos(a_, yk + 0.036 * H, 0.010 * H); n = g.normal(a_, yk)
        mm = knit_tile(green, 'knit', size=0.06, cw=0.006, ch=0.0055, res=128)
        o = small_ball(f'mitten{sg}', hmat('mittBe', green, 0.95), tuple(p), (0.022 * H, 0.032 * H, 0.011 * H), 'Hips', seg=18, rings=12, tilt=-sg * 14); set_weights(o, body_w)
        o = small_ball(f'mittthumb{sg}', hmat('mittBe', green, 0.95), tuple(p + Vector((-sg * 0.022 * H, 0.0, 0))), (0.008 * H, 0.015 * H, 0.008 * H), 'Hips', seg=10, rings=7, tilt=sg * 35); set_weights(o, body_w)
        cord57(f'mittcuff{sg}', hmat('mittRib', '#e8f4ea', 0.9), g, [(a_ - 0.12, yk + 0.022 * H), (a_ + 0.12, yk + 0.022 * H)], 0.0045, lift=0.020, weights=body_w)
    for k, y in enumerate((chest_y - 0.025 * H, WAIST + 0.050 * H, hip_y + 0.015 * H, hip_y - 0.048 * H)):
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
    for side in SIDES:
        def tex(Q):
            Q.felt(0.04)
            Q.seam(np.abs(np.abs(Q.S) - math.pi * Q.r_ref * 0.62), Q.T, '#c8901a')
        def cu(Q):
            Q.felt(0.04); Q.stitches(Q.T - 0.030 * H, Q.S, '#c8901a'); Q.stitches(Q.T - 0.007 * H, Q.S, '#c8901a')
            Q.disc(math.pi * Q.r_ref * 0.55, 0.018 * H, 0.006 * H, 0.006 * H, green, 0.0018)
        sleeve57(side, butter, tex, k=1.02, cuff=(butter, cu))
        def tt(Q):
            Q.twill()
            Q.seam(np.abs(np.abs(Q.S) - math.pi * Q.r_ref * 0.5), Q.T, '#8fd0c8')
        leg57(side, teal, tt, hip_y - 0.04 * H, radii_k=(1.16, 1.00, 0.90), res=(256, 384))
    # chunky knitted cowl with two twists
    sc = knit_tile(green, 'knit', size=0.14, cw=0.014, ch=0.014)
    neck_wrap('cowl', sc, 0.034 * H, y=NT - 0.018 * H, wob=0.10, twist=1, tile=0.14)
    neck_wrap('cowl2', sc, 0.024 * H, y=NT + 0.012 * H, wob=0.18, tile=0.14, dip=0.004)
    strip_under(); hands()
    boots57('#8a4a2a', high=0.140, fur='#f4e2b8')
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

# ================================================================ SANTA: a velvet suit that has done many Christmases
def santa_bell(k, top, out, anchor):
    """one hand bell (0.07 m across, 0.06 m handle) hanging from the belt: its own node, so the engine can hide it"""
    gold = hmat('bellGold', '#eeb92e', 0.28); wood = hmat('bellWood', '#8a4a26', 0.5); dark = hmat('bellDark', '#9a6a14', 0.5)
    top = Vector(top); before = set(bpy.data.objects)
    torus(f'bloop{k}', gold, tuple(top), 0.008, 0.0026, tuple(out), n=16, m=6, bones=('Hips',))
    h0 = top - Vector((0, 0.008, 0)); h1 = h0 - Vector((0, 0.052, 0))
    lathe(f'bhandle{k}', wood, tuple(h0), tuple(h1), lambda t, ang: (0.0095 + 0.003 * math.sin(math.pi * t),) * 2, n_u=16, n_v=6, fixed='Hips')
    prof = [(0.0, 0.009), (0.10, 0.018), (0.35, 0.023), (0.70, 0.027), (0.90, 0.033), (1.0, 0.036)]
    b0 = h1 + Vector((0, 0.002, 0)); b1 = b0 - Vector((0, 0.062, 0))
    lathe(f'bbody{k}', gold, tuple(b0), tuple(b1), lambda t, ang: (interp_lin(prof, t),) * 2, n_u=28, n_v=12, cap=False, fixed='Hips')
    lathe(f'brim{k}', gold, tuple(b1 + Vector((0, 0.005, 0))), tuple(b1 - Vector((0, 0.002, 0))), lambda t, ang: (0.0372, 0.0372), n_u=28, n_v=1, cap=False, fixed='Hips')
    small_ball(f'bclap{k}', dark, tuple(b1 + Vector((0, 0.002, 0))), (0.012, 0.012, 0.012), 'Hips', seg=12, rings=8)
    tube(f'bcord{k}', gold, [Vector(anchor), top], 0.0035, seg=6, bones=('Hips',))
    made = [o for o in bpy.data.objects if o not in before]
    bpy.ops.object.select_all(action='DESELECT')
    for o in made: o.select_set(True)
    bpy.context.view_layer.objects.active = made[0]; bpy.ops.object.join()
    j = bpy.context.view_layer.objects.active; j.name = f'bell_belt{k}'; j.data.name = f'bell_belt{k}'

def outfit_santa():
    global COAT
    common_skin_parts(); bv = body_bvh()
    red, deep, thread, green, fur = '#d81f2c', '#b5121f', '#f0a0a0', '#2f9a58', '#f8f8f4'
    def lap_w(p):      # he sits on the bench: the front of the coat skirt lies over the thighs, the back stays on the seat
        if p.y >= hip_y + 0.045 * H: return body_w(p)
        front = sm01((p.z + 0.2 * torso_rx) / (0.7 * torso_rx))
        k = sm01((hip_y + 0.045 * H - p.y) / (0.075 * H)) * (0.30 + 0.22 * front)
        wl = sm01(0.5 + p.x / (torso_rx * 0.9))
        return {'Hips': 1 - k, 'LeftUpLeg': k * wl, 'RightUpLeg': k * (1 - wl)}
    hem = hip_y - 0.085 * H
    keys = [(NT, NECK_R * 1.05, NECK_R), (shoulder_y - 0.02 * H, TRX * 0.95, TRX * 0.76), (chest_y, TRX * 1.04, TRX * 0.90), (hip_y + 0.11 * H, TRX * 1.15, TRX * 1.08),
            (hip_y, TRX * 1.24, TRX * 1.02), (hem, TRX * 1.36, TRX * 1.20)]
    g = COAT = Loft('coat', NT, hem, keys, bvh=bv, na=80, folds=0.032, waves=(5, 8, 11), back_drop=0.010 * H, top_fn=neck_fn(), weights=lap_w, hang=hip_y + 0.08 * H)
    P = g.paint(1024, 1024, red); P.velvet(); R = g.ref_r
    for a_ in (1.55, -1.55, math.pi): P.seam(np.abs(P.S - a_ * R), P.T, thread)
    for a_ in (0.55, -0.55): P.seam(np.abs(P.S - a_ * R), P.T, thread, stitch=False)
    g.fold_shade(P)
    if g.folds: P.col = P.col * (1 - 0.35 * smx(-P.g['D'] / g.folds * 1.6)[..., None]) + hexs(deep) * 0.35 * smx(-P.g['D'] / g.folds * 1.6)[..., None]
    hem_stitch(P, thread, at=0.042)
    m = P.save(NAME + 'coat', 0.62)
    g.mesh(m, neck=NECK_R, thick=0.006)
    sw = g.weights
    # fur: front edge, hem, collar
    for k, (ya, yb) in enumerate(((NT - 0.012 * H, hip_y + 0.118 * H), (hip_y + 0.040 * H, hem + 0.012 * H))):     # it stops under the belt
        ys_ = np.linspace(ya, yb, 18)
        fur57(f'frontfur{k}', [g.pos(0.0, y, 0.004 * H) for y in ys_], 0.0200 * H, fur, weights=lap_w, seg=14, flat=0.62, normals=[g.normal(0.0, y) for y in ys_])
    hemp = [g.pos(a, g.yhem(a) + 0.012 * H, 0.004 * H) for a in np.linspace(-math.pi, math.pi, 64, endpoint=False)]
    fur57('hemfur', hemp, 0.0225 * H, fur, weights=lap_w, closed=True, seg=14)
    colp = [Vector((NECK_R * 1.22 * math.sin(a), NT - 0.010 * H - 0.012 * H * math.cos(a), 0.008 * H + NECK_R * 1.18 * math.cos(a))) for a in np.linspace(-math.pi, math.pi, 36, endpoint=False)]
    fur57('collarfur', colp, 0.024 * H, fur, weights=lambda p: {'Spine2': 0.7, 'Neck': 0.3}, closed=True)
    for k, y in enumerate((chest_y - 0.02 * H, chest_y - 0.085 * H)):
        for sg in (-1,):
            btn_on(f'btn{k}', g, 0.0, y, 0.012, '#eeb92e', '#9a6a14', holes=2, lift=0.020)
    # black leather belt with stitched edges and a gold buckle
    y_b = hip_y + 0.080 * H
    belt = Loft('belt', y_b + 0.028 * H, y_b - 0.026 * H, [(y_b - 0.04 * H, 0.02, 0.02), (y_b + 0.04 * H, 0.02, 0.02)], over=[g], lift=0.017, na=80, dil=1, dila=0, drape=0, rows=6,
                top_fn=lambda a: y_b + 0.028 * H + 0.006 * H * (1 - np.cos(a)) / 2, hem_fn=lambda a: y_b - 0.024 * H + 0.006 * H * (1 - np.cos(a)) / 2, weights=body_w)
    Q = belt.paint(1024, 128, '#26242c'); Q.leather()
    hh = Q.T - Q.g['HEM']; Q.stitches(hh - 0.006 * H, Q.S, '#8a8690'); Q.stitches((Q.g['TOP'] - Q.T) - 0.006 * H, Q.S, '#8a8690')
    for k in range(3): Q.disc((0.62 + 0.13 * k) * belt.ref_r, y_b + 0.004 * H, 0.0048 * H, 0.0048 * H, '#08080a', -0.0012)
    belt.mesh(Q.save(NAME + 'belt', 0.45), facing=0.0, thick=0.005)
    buckle(belt, 0.0, y_b + 0.002 * H, 0.040 * H, 0.030 * H, col='#eeb92e', r=0.0068, lift=0.012)
    y_top = y_b - 0.012 * H
    # v4 cast: the bells hang on the belt's sides (78 and 102 deg from front), where his short arms reach past the round belly
    # (v3 had them at +-34/+-68 deg in front of a 0.31 m belly: out of reach of 0.47 m arms while seated)
    for k, a in enumerate((-1.78, -1.36, 1.36, 1.78), 1):
        r_ = max(g.radius(a, y_top - 0.09), belt.radius(a, y_top)) + 0.052
        top = (r_ * math.sin(a), y_top, g.cz + r_ * math.cos(a))
        rb = belt.radius(a, y_b) + 0.002
        santa_bell(k, top, (math.sin(a), 0, math.cos(a)), (rb * math.sin(a), y_b - 0.004 * H, g.cz + rb * math.cos(a)))
    for side, mm in SIDES.items():
        def tex(Q, side=side):
            Q.velvet()
            Q.seam(np.abs(np.abs(Q.S) - math.pi * Q.r_ref * 0.62), Q.T, thread, stitch=False)
            if side == 'Left':      # a well-loved coat: a green patch on the elbow with big white cross stitches
                el = (Vector(J['LeftHand']) - Vector(J['LeftForeArm'])).length
                cs = 2.25 * Q.r_ref
                dx = np.abs(((Q.S - cs + math.pi * Q.r_ref) % (TAU * Q.r_ref)) - math.pi * Q.r_ref)
                dy = np.abs(Q.T - el)
                sq = np.maximum(dx - 0.034 * H, dy - 0.034 * H)
                mk = Q.cov(sq)
                Q.put(mk, green, 0.0016)
                for k in range(-3, 4):
                    for x_, y_ in ((k * 0.0105 * H, 0.031 * H), (k * 0.0105 * H, -0.031 * H), (0.031 * H, k * 0.0105 * H), (-0.031 * H, k * 0.0105 * H)):
                        u = ((Q.S - cs - x_ + math.pi * Q.r_ref) % (TAU * Q.r_ref)) - math.pi * Q.r_ref; v = Q.T - el - y_
                        d = np.minimum(np.abs(u - v), np.abs(u + v)) / 1.414
                        Q.put(Q.cov(d - 0.0016) * Q.cov(np.maximum(np.abs(u), np.abs(v)) - 0.0048 * H), '#ffffff', 0.0008)
        sleeve57(side, red, tex, k=1.10, rough=0.62, wrist_k=1.16)
        wr, d = Vector(J[side + 'Hand']), Vector(J[side + 'Dir'])
        c = wr - d * 0.022 * H
        _, e1, e2 = axis_frame(d)
        ring = [c + (e1 * math.cos(TAU * i / 24) + e2 * math.sin(TAU * i / 24)) * limb * 1.12 for i in range(24)]
        fur57(side + 'cufffur', ring, 0.020 * H, fur, bone=side + 'ForeArm', closed=True, seg=12)
        def tt(Q): Q.velvet(); Q.seam(np.abs(np.abs(Q.S) - math.pi * Q.r_ref * 0.5), Q.T, thread, stitch=False)
        leg57(side, deep, tt, hip_y - 0.02 * H, radii_k=(1.34, 1.22, 1.15), rough=0.62, res=(256, 256))
    strip_under()
    glove = hmat('gloveSa', '#f6f6f1', 0.85)
    hands(glove)
    boots57('#2b2930', high=0.130, fur=fur, sole_c='#17161b')
    for side, m in SIDES.items():    # rosy apple cheeks are part of the face (appleCheeks)
        pass
    # one soft round beard from ear to ear, scalloped edge, the mouth left clear (one smooth mass, no strands)
    felt = hmat('felt', fur, 0.95)
    def hy_(q): return fy(q)
    def hcz_(k): return head_c[2] + hz * k
    shapes = [('e', (0, hy_(-1.10), hcz_(0.50)), (hx * 0.64, hy * 0.33, hz * 0.34)),
              ('e', (0, hy_(-1.38), hcz_(0.48)), (hx * 0.44, hy * 0.28, hz * 0.28))]
    for m_ in (-1, 1):
        shapes += [('e', (m_ * hx * 0.50, hy_(-0.90), hcz_(0.56)), (hx * 0.28, hy * 0.27, hz * 0.28)),
                   ('e', (m_ * hx * 0.76, hy_(-0.63), hcz_(0.40)), (hx * 0.21, hy * 0.30, hz * 0.28)),
                   ('e', (m_ * hx * 0.93, hy_(-0.28), hcz_(0.20)), (hx * 0.13, hy * 0.28, hz * 0.22))]
    for cx_, cy_, cz_, r_ in ((0.0, -1.58, 0.48, 0.19), (0.30, -1.50, 0.52, 0.18), (0.55, -1.32, 0.55, 0.18), (0.76, -1.08, 0.53, 0.17), (0.89, -0.82, 0.45, 0.15), (0.98, -0.55, 0.32, 0.12)):
        for m_ in ((1,) if cx_ == 0.0 else (-1, 1)):
            shapes.append(('e', (m_ * hx * cx_, hy_(cy_), hcz_(cz_)), (hx * r_, hy * r_ * 0.90, hz * r_)))
    rigid(blob('beard', felt, shapes, V * 0.9, keep=0.35, smooth_it=8), 'Head')
    for m_ in (-1, 1):
        pts = []
        for x_, y_ in ((0.05, -0.415), (0.20, -0.465), (0.36, -0.465), (0.50, -0.425), (0.58, -0.355)):
            px, py = m_ * hx * x_, hy_(y_); pts.append(Vector((px, py, surface_z(px, py, 0.015 * H))))
        tube(f'tash{m_}', felt, pts, [hy * 0.062, hy * 0.085, hy * 0.072, hy * 0.048, hy * 0.022], [hz * 0.055, hz * 0.078, hz * 0.070, hz * 0.048, hz * 0.022], seg=12, bones=('Head',))
    hair_cap2('whitehair', felt, [(0.0, 0.84), (0.62, 0.66), (1.30, -0.12), (2.0, -0.40), (math.pi, -0.52)], P=1.05, thick=0.014)
    V_ = tile_paint(TAU * hx, 0.4, 768, 512, red); V_.velvet()
    V_.seam(np.abs(V_.S - math.pi * hx), V_.T, thread)
    vm = V_.save(NAME + 'hatvelvet', 0.62)
    hat = [(0.0, 0.66), (0.62, 0.58), (1.30, 0.40), (2.0, 0.24), (math.pi, 0.14)]
    hair_cap2('hatcap', vm, hat, P=1.12, thick=0.012)
    pts = [(0.0, 0.80, -0.05), (0.08, 1.20, -0.18), (0.38, 1.42, -0.34), (0.80, 1.36, -0.40), (1.10, 1.04, -0.36)]
    rad = [0.58, 0.40, 0.27, 0.17, 0.10]
    P_ = [(p[0] * hx, head_c[1] + p[1] * hy, head_c[2] + p[2] * hz) for p in pts]
    tail = blob('hattail', vm, [('c', P_[i], P_[i + 1], rad[i] * hx, rad[i + 1] * hx) for i in range(4)], V * 0.9, keep=0.3, smooth_it=4)
    uv_cyl(tail, (0, head_c[1], head_c[2]), (0, 1, 0), 0.0, 0.4, turns=1.0, vrep=1.0)
    rigid(tail, 'Head')
    puff('pom', (felt,), P_[-1], hx * 0.19, n=40, bump=0.28, squash=1.0)
    brim = [hair_point(a, interp_line(hat, a) + 0.02, 1.145) for a in np.linspace(-math.pi, math.pi, 56, endpoint=False)]
    fur57('hatfur', brim, hx * 0.115, fur, bone='Head', closed=True, seg=14)
    # a sprig of holly on the hat brim
    a_ = 0.62; q_ = interp_line(hat, a_) + 0.05
    c = hair_point(a_, q_, 1.27); n = hair_normal(a_, q_)
    leaf = hmat('holly', green, 0.6); berry = hmat('berry', '#e8252f', 0.3)
    for sg in (-1, 1):
        o = small_ball(f'leaf{sg}', leaf, tuple(c + Vector((sg * hx * 0.115, hy * 0.045, 0))), (hx * 0.13, hy * 0.058, hz * 0.035), 'Head', seg=16, rings=9, tilt=sg * 28)
    for k, (dx, dy) in enumerate(((0.0, 0.03), (-0.045, -0.035), (0.045, -0.035))):
        small_ball(f'berry{k}', berry, tuple(c + n * hz * 0.045 + Vector((hx * dx, hy * dy, 0))), (hx * 0.048,) * 3, 'Head', seg=12, rings=8)

# ================================================================
INFO_EXTRA['handLeft'] = [round(x, 4) for x in J['LeftHand']]; INFO_EXTRA['footLeft'] = [round(x, 4) for x in J['LeftFoot']]; INFO_EXTRA['headCentre'] = [round(x, 4) for x in head_c]
INFO_EXTRA['headRadii'] = [round(x, 4) for x in head_r]
INFO_EXTRA['armLength'] = round((Vector(J['LeftForeArm']) - Vector(J['LeftArm'])).length + (Vector(J['LeftHand']) - Vector(J['LeftForeArm'])).length, 4)

def interp_lin(table, a):
    a = abs(a)
    for (a0, q0), (a1, q1) in zip(table, table[1:]):
        if a0 <= a <= a1 + 1e-6: return q0 + (q1 - q0) * sm01((a - a0) / max(1e-6, a1 - a0))
    return table[-1][1]

{'pip': outfit_pip, 'teo': outfit_teo, 'ama': outfit_ama, 'nico': outfit_nico, 'granny': outfit_granny, 'ono': outfit_ono, 'bea': outfit_bea, 'santa': outfit_santa}[NAME]()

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
