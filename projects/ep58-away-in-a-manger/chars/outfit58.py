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

def veil58(name, material, parts, P=1.14, open_half=1.02, y_open=0.60, y_hem_front=None, y_hem_side=None, y_hem_back=None, lift=0.010, thick=0.006, nf=40, nu=56):
    """ONE continuous head covering: over the crown, round the face (open front), over the shoulders, longer down the back"""
    bv = bvh_of(*[OBJ(n) for n in parts if OBJ(n)])
    ytop = hair_point(0.0, 0.9985, P).y
    ylow = (y_hem_back - 0.04 * H)
    ga = -math.pi + TAU * np.arange(128) / 128
    gy = np.arange(ylow, ytop + 0.004 * H, 0.006 * H)
    y_chin = fy(-0.20)
    tab_y = [fy(-0.75), neck_y - 0.015 * H, neck_y - 0.075 * H, y_hem_side - 0.02 * H]
    tab_x = [hx * 1.00, shoulder_x * 0.98, shoulder_x * 1.22, torso_rx * 1.34]
    tab_z = [hz * 1.00, torso_rx * 1.06, torso_rx * 1.18, torso_rx * 1.22]
    def qy(y):
        q = (y - head_c[1]) / (hy * P)
        for _ in range(4): q = (y - head_c[1]) / (hy * P * _vk(max(-1, min(1, q))))
        return max(-1.0, min(1.0, q))
    def czf(y): return head_c[2] + (0.006 * H - head_c[2]) * sm01((fy(-0.2) - y) / (fy(-0.2) - (neck_y - 0.02 * H)))
    R = np.zeros((len(gy), len(ga)))
    sa, ca = np.sin(ga), np.cos(ga)
    for j, y in enumerate(gy):
        if y >= y_chin:
            q = qy(y); r = math.sqrt(max(0.0, 1 - q * q))
            rx, rz = hx * P * HW(q) * r, hz * P * HD(q) * r
        else:
            xs = [y_chin] + tab_y[::1]
            rx0, rz0 = hx * P * HW(-0.2) * math.sqrt(1 - 0.04), hz * P * HD(-0.2) * math.sqrt(1 - 0.04)
            rx = float(pchip([y_chin] + tab_y, [rx0] + tab_x, y)) if False else float(np.interp(y, [tab_y[-1]] + tab_y[::-1][1:] + [y_chin], [tab_x[-1]] + tab_x[::-1][1:] + [rx0]))
            rz = float(np.interp(y, [tab_y[-1]] + tab_y[::-1][1:] + [y_chin], [tab_z[-1]] + tab_z[::-1][1:] + [rz0]))
        R[j] = 1.0 / np.sqrt((sa / max(rx, 1e-4)) ** 2 + (ca / max(rz, 1e-4)) ** 2) if rx > 1e-4 else 0.0
        if y < y_chin and bv is not None:
            cz = czf(y)
            for i in range(len(ga)):
                far = 2.0 * H
                h = hit(bv, Vector((far * sa[i], y, cz + far * ca[i])), Vector((-sa[i], 0, -ca[i])), far)
                if h:
                    rr = math.hypot(h[0].x, h[0].z - cz) + lift * H
                    if rr > R[j, i]: R[j, i] = rr
    R = gauss1(gauss1(R, 1.6, 0), 1.4, 1, wrap=True)
    def rad(a, y):
        a = (a + math.pi) % TAU - math.pi
        fi = (a + math.pi) / TAU * 128; i = int(fi) % 128; k = fi - int(fi)
        fj = max(0.0, min(len(gy) - 1.001, (y - gy[0]) / (gy[1] - gy[0]))); j = int(fj); l = fj - j
        return (R[j, i] * (1 - k) + R[j, (i + 1) % 128] * k) * (1 - l) + (R[j + 1, i] * (1 - k) + R[j + 1, (i + 1) % 128] * k) * l
    def opn(y): return open_half * sm01((fy(y_open) - y) / (0.05 * H))
    def hem(a):
        aa = abs(a); s = sm01((aa - open_half) / (math.pi - open_half)) ** 1.25
        y = y_hem_front + (y_hem_back - y_hem_front) * s
        return y + 0.007 * H * math.sin(4 * a + 0.8) * s
    def at(f, u):
        a = math.pi
        y = ytop + (hem(a) - ytop) * f
        for _ in range(4):
            o_ = opn(y); a = o_ + (TAU - 2 * o_) * u
            aw = (a + math.pi) % TAU - math.pi
            y = ytop + (hem(aw) - ytop) * f
        r = rad(a, y)
        return Vector((r * math.sin(a), y, czf(y) + r * math.cos(a))), a
    verts, uvs = [], []
    for j in range(nf + 1):
        f = (j / nf) ** 0.9
        for i in range(nu + 1):
            p, a = at(f, i / nu)
            if j == 0: p = Vector((0.0, ytop + 0.004 * H, czf(ytop)))      # cap the loft: the crown ring collapses to one pole point (was an open hole)
            verts.append(p)
    n = nu + 1
    faces = [[j * n + i, (j + 1) * n + i, (j + 1) * n + i + 1, j * n + i + 1] for j in range(nf) for i in range(nu)]
    uvs = [[(i / nu, 1 - j / nf), (i / nu, 1 - (j + 1) / nf), ((i + 1) / nu, 1 - (j + 1) / nf), ((i + 1) / nu, 1 - j / nf)] for j in range(nf) for i in range(nu)]
    o = mesh_obj(name, verts, faces, material, uvs)
    bm = bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0004 * H)     # weld the closed crown seam (no crease)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free()
    bpy.context.view_layer.objects.active = o
    sol = o.modifiers.new('thick', 'SOLIDIFY'); sol.thickness = thick * H; sol.offset = 1.0
    bpy.ops.object.modifier_apply(modifier=sol.name)
    for p in o.data.polygons: p.use_smooth = True
    def vw(p):
        k = sm01((p.y - (neck_y - 0.02 * H)) / (0.12 * H))
        return {'Head': k, 'Spine2': 1 - k}
    set_weights(o, vw)
    # soft rolled edge round the open front and hem
    edge = []
    for sgn in (0, 1):
        pass
    return o, at, ytop

def outfit_mary():
    global COAT
    common_skin_parts(); bv = body_bvh()
    blue, cream, ivory = '#6c89ab', '#efe3c9', '#e9dfc9'
    thread_b, thread_c = '#9fb3cb', '#e0d3b6'
    hem_robe, hem_tun = 0.074 * H, 0.050 * H
    keys_t = [(NT, NECK_R * 1.05, NECK_R), (shoulder_y - 0.020 * H, TRX * 0.95, TRX * 0.74), (chest_y, TRX * 1.02, TRX * 0.84), (WAIST, TRX * 0.90, TRX * 0.78),
              (hip_y - 0.004 * H, TRX * 1.12, TRX * 1.00), (knee_y, TRX * 1.26, TRX * 1.14), (hem_tun, TRX * 1.38, TRX * 1.26)]
    tun = Loft('tunic', NT + 0.004 * H, hem_tun, keys_t, bvh=bv, na=84, folds=0.030, waves=(6, 9, 14), back_drop=0.012 * H, top_fn=neck_fn(NT + 0.004 * H, 0.006), weights=robe_w, hang=WAIST)
    keys_r = [(NT, NECK_R * 1.06, NECK_R * 1.02), (shoulder_y - 0.020 * H, TRX * 0.97, TRX * 0.77), (chest_y, TRX * 1.06, TRX * 0.88), (WAIST, TRX * 0.90, TRX * 0.79),
              (hip_y - 0.004 * H, TRX * 1.16, TRX * 1.04), (knee_y, TRX * 1.32, TRX * 1.20), (hem_robe, TRX * 1.50, TRX * 1.38)]
    robe = COAT = Loft('robe', NT - 0.002 * H, hem_robe, keys_r, bvh=bv, over=[tun], lift=0.007, na=88, folds=0.026, waves=(4, 7, 11), back_drop=0.022 * H,
                       top_fn=neck_fn(NT - 0.002 * H, 0.020), weights=robe_w, hang=WAIST)
    # ---- under-tunic: cream linen
    P = tun.paint(768, 768, cream); P.cotton(0.0050, 0.00035)
    hem_stitch(P, thread_c, at=0.020)
    tun.fold_shade(P)
    tun.mesh(P.save(NAME + 'tunic', 0.92), neck=NECK_R, facing=0.0, thick=0.004)
    # ---- robe: dusty-blue wool twill with a side seam and a stitched hem
    P = robe.paint(1024, 1024, blue); P.twill(0.0075, 0.0005)
    R = robe.ref_r
    for a_ in (1.55, -1.55): P.seam(np.abs(P.S - a_ * R), P.T, thread_b, stitch=False)
    P.seam(np.abs(P.S - math.pi * R), P.T, thread_b, stitch=False)
    hem_stitch(P, thread_b, at=0.034)
    robe.fold_shade(P)
    Rr_ = robe.ref_r; Yn = np.clip((P.T - P.T.min()) / max(1e-6, P.T.max() - P.T.min()), 0, 1)   # soft painted drape: long vertical folds widening toward the hem, a lighter chest, darker hem
    P.shade(1.0 - (0.025 + 0.07 * (1 - Yn)) * (0.5 + 0.5 * np.sin(P.S / Rr_ * 7.0 + 2.5 * Yn + 0.6)) + 0.02 * np.exp(-((Yn - 0.72) / 0.18) ** 2) - 0.05 * np.exp(-(Yn / 0.06) ** 2))
    robe.mesh(P.save(NAME + 'robe', 0.95), neck=NECK_R, facing=0.02, thick=0.006)
    # ---- sleeves: robe cloth; the cream tunic cuff shows at the wrist (painted)
    for side in SIDES:
        def tex(Q):
            cuff = Q.cov(Q.T - (0.040 + SNUG[0]) * H)
            Q.twill(0.0075, 0.0005)
            Q.put(cuff, cream); Q.cotton(0.0050, 0.00035)
            Q.seam(np.abs(Q.T - (0.042 + SNUG[0]) * H), Q.S, thread_c, stitch=False)
        sleeve57(side, blue, tex, k=1.04, rough=0.95, snug=SNUG)
    strip_cloth_bodies()
    hands()
    sandals58('#a8794a', '#7a5532')
    # ---- hair (dark brown, parted, under the veil) and the veil
    hm = hmat('hairMa', '#2e1b0e', 0.55); hl = hmat('hairMal', '#442813', 0.55)
    table = [(0.0, 0.62), (0.40, 0.56), (0.95, 0.20), (1.45, -0.30), (2.2, -0.62), (math.pi, -0.74)]
    hair_cap2('hair', hm, table, P=1.06, thick=0.015)
    for sg in (-1, 1):
        lock(f'part{sg}', hl, sg * 0.05, 0.80, 0.30, hx * 0.14, P=1.062, bend=sg * 1.0, K=10)
    ivm = None
    # veil texture is laid over the whole shell (u round, v crown=1 to hem=0): 1.0 x 0.6 m of warm ivory linen, fine weave, drape folds, darker hem
    ivory = '#e9dfc8'
    Q = tile_paint(1.0, 0.6, 1024, 640, ivory); Q.cotton(0.0042, 0.0003)
    U, V = Q.S / 1.0, 1 - Q.T / 0.6                      # V: 0 crown .. 1 hem
    ph = 0.9 * np.sin(2 * math.pi * 2.0 * U + 1.3) + 0.6 * np.sin(2 * math.pi * 5.0 * U + 0.4 + 2 * V) + 0.4 * np.sin(2 * math.pi * 9.0 * U + 3 * V)
    fold = 0.5 + 0.5 * np.tanh(ph) ; amp = 0.03 + 0.09 * V ** 1.3  # folds deepen toward the hem
    Q.shade(1.0 - amp * (1 - fold) + 0.015)
    Q.shade(1.0 - 0.05 * np.clip((V - 0.55) / 0.45, 0, 1) * (0.5 + 0.5 * np.sin(2 * math.pi * 14.0 * U + 5 * V)))   # fine soft pleats low down
    Q.shade(1.0 - 0.07 * np.exp(-((V - 0.0) / 0.12) ** 2))                    # crown a touch deeper
    hemd = (1 - V) * 0.6                                                       # metres up from the hem
    Q.put(Q.cov(hemd - 0.016), '#d3c4a3'); Q.cotton(0.0042, 0.0003) if False else None
    Q.shade(1.0 - 0.10 * np.exp(-(hemd / 0.020) ** 2) - 0.03 * np.exp(-(hemd / 0.08) ** 2))
    Q.stitches(hemd - 0.022, U * 1.0, '#bfae88', width=0.0012)
    edge_u = np.minimum(U, 1 - U) * 1.0                                        # face-opening edge: soft darker rolled edge below the forehead
    Q.shade(1.0 - 0.10 * np.exp(-(edge_u / 0.012) ** 2) * np.clip((V - 0.25) / 0.2, 0, 1))
    Q.col = np.minimum(Q.col, 0.93 * np.array([1, 1, 1]))                       # never overexposed albedo
    ivm = Q.save(NAME + 'veil', 0.92)
    o, at, ytop = veil58('veil', ivm, ['g_robe', 'g_tunic', 'Leftsleeve57', 'Rightsleeve57'], P=1.15, open_half=1.00, y_open=0.56,
                         y_hem_front=shoulder_y - 0.085 * H, y_hem_side=shoulder_y - 0.10 * H, y_hem_back=hip_y + 0.12 * H)
    # rolled edge round the face opening (a soft thick hem)
    pts = []
    for f in np.linspace(0.02, 0.60, 26):
        pass

def outfit_joseph():
    global COAT
    common_skin_parts(); bv = body_bvh()
    beige, brown, cloakc, thread = '#d9c398', '#6e4a2c', '#6a4a30', '#efe3c4'
    hem_t = 0.105 * H
    keys_t = [(NT, NECK_R * 1.05, NECK_R), (shoulder_y - 0.020 * H, TRX * 0.96, TRX * 0.76), (chest_y, TRX * 1.06, TRX * 0.90), (WAIST, TRX * 1.00, TRX * 0.90),
              (hip_y - 0.004 * H, TRX * 1.16, TRX * 1.04), (knee_y, TRX * 1.28, TRX * 1.16), (hem_t, TRX * 1.36, TRX * 1.24)]
    tun = Loft('tunic', NT + 0.002 * H, hem_t, keys_t, bvh=bv, na=84, folds=0.030, waves=(6, 9, 14), back_drop=0.012 * H, top_fn=neck_fn(NT + 0.002 * H, 0.012), weights=robe_w, hang=WAIST)
    P = tun.paint(1024, 1024, beige); P.cotton(0.0050, 0.00040)
    R = tun.ref_r
    for a_ in (1.55, -1.55): P.seam(np.abs(P.S - a_ * R), P.T, '#b99f72', stitch=False)
    # a darker woven band round the hem
    hh = P.T - P.g['HEM']
    P.put(P.cov(hh - 0.030 * H), '#a98a5a'); P.twill(0.0065, 0.0004)
    hem_stitch(P, thread, at=0.036)
    tun.fold_shade(P)
    tun.mesh(P.save(NAME + 'tunic', 0.92), neck=NECK_R, facing=0.0, thick=0.005)
    # sash: woven earthy-brown band with a short knotted tail
    y_s = WAIST
    sash = Loft('sash', y_s + 0.026 * H, y_s - 0.028 * H, [(y_s - 0.04 * H, 0.02, 0.02), (y_s + 0.04 * H, 0.02, 0.02)], over=[tun], lift=0.008, na=80, dil=1, drape=0, rows=6,
                top_fn=lambda a: y_s + 0.026 * H + 0.004 * H * (1 - np.cos(a)) / 2, hem_fn=lambda a: y_s - 0.028 * H + 0.004 * H * (1 - np.cos(a)) / 2, weights=body_w)
    Q = sash.paint(1024, 128, brown); Q.twill(0.0060, 0.0005)
    for y_ in (0.006, 0.020, 0.034):
        Q.put(Q.cov(np.abs(Q.T - Q.g['HEM'] * 0 - (Q.T.min() + y_ * H)) - 0.0022 * H), '#8d6a42')
    hh = Q.T - Q.g['HEM']; Q.stitches(hh - 0.005 * H, Q.S, '#9a7a50'); Q.stitches((Q.g['TOP'] - Q.T) - 0.005 * H, Q.S, '#9a7a50')
    sash.mesh(Q.save(NAME + 'sash', 0.9), facing=0.0, thick=0.005)
    tail = Loft('sashtail', y_s - 0.010 * H, y_s - 0.155 * H, [(y_s - 0.18 * H, 0.02, 0.02), (y_s, 0.02, 0.02)], over=[tun, sash], lift=0.011, na=16, dil=2, drape=0.6, rows=14, folds=0.012,
                arange=lambda y: (0.30, 0.62), weights=robe_w, hang=y_s)
    Q = tail.paint(256, 512, brown); Q.twill(0.0060, 0.0005)
    hh = Q.T - Q.g['HEM']; Q.stitches(hh - 0.005 * H, Q.S, '#9a7a50')
    for k_ in range(3): Q.put(Q.cov(np.abs(hh - (0.02 + 0.02 * k_) * H) - 0.003 * H), '#8d6a42')
    tail.mesh(Q.save(NAME + 'sashtail', 0.9), facing=0.012, thick=0.005)
    # cloak: brown wool, over the shoulders and back, open at the front
    hem_c = 0.150 * H
    def gap(y):
        keys = [(hem_c, 0.62), (hip_y, 0.52), (chest_y, 0.40), (NT + 0.02 * H, 0.22)]
        return float(np.interp(y, [k[0] for k in keys], [k[1] for k in keys]))
    keys_c = [(NT, NECK_R * 1.10, NECK_R * 1.06), (shoulder_y - 0.020 * H, TRX * 1.04, TRX * 0.84), (chest_y, TRX * 1.20, TRX * 1.02), (WAIST, TRX * 1.24, TRX * 1.10),
              (hip_y - 0.004 * H, TRX * 1.36, TRX * 1.22), (knee_y, TRX * 1.50, TRX * 1.36), (hem_c, TRX * 1.60, TRX * 1.46)]
    cloak = COAT = Loft('cloak', NT + 0.004 * H, hem_c, keys_c, bvh=bv, over=[tun, sash], lift=0.034, na=90, folds=0.052, waves=(5, 8, 12), back_drop=0.030 * H,
                        top_fn=neck_fn(NT + 0.004 * H, 0.006), arange=lambda y: (gap(y), TAU - gap(y)), weights=robe_w, hang=chest_y, dila=2)
    P = cloak.paint(1024, 1024, cloakc); P.twill(0.0085, 0.0007); P.felt(0.04)
    Rr = cloak.ref_r; A, Y = P.g['A'], P.T
    G = np.interp(Y, np.linspace(Y.min(), Y.max(), 96), [gap(y) for y in np.linspace(Y.min(), Y.max(), 96)])
    edge_d = np.where(A < math.pi, (A - G), (TAU - G - A)) * Rr
    band = P.cov(edge_d - 0.028 * H); P.put(band, '#5a3c24'); P.twill(0.0085, 0.0007, ) if False else None
    P.seam(np.abs(edge_d - 0.029 * H), P.T, '#9a7a50', stitch=False)
    P.seam(np.abs(P.S - math.pi * Rr), P.T, '#4a301c', stitch=False)
    hem_stitch(P, '#9a7a50', at=0.030)
    cloak.fold_shade(P)
    cloak.mesh(P.save(NAME + 'cloak', 0.96), neck=NECK_R, facing=0.02, thick=0.007)
    # sleeves (tunic cloth, snug)
    for side in SIDES:
        def tex(Q):
            cuff = Q.cov(Q.T - (0.034 + SNUG[0]) * H)
            Q.cotton(0.0050, 0.00040)
            Q.put(cuff, '#a98a5a'); Q.twill(0.0065, 0.0004)
            Q.seam(np.abs(Q.T - (0.036 + SNUG[0]) * H), Q.S, thread, stitch=False)
        sleeve57(side, beige, tex, k=1.06, rough=0.93, snug=SNUG)
    strip_cloth_bodies()
    hands()
    for side in SIDES: tint_legs_skin(side)
    sandals58('#6a3d22', '#4c2c18')
    # ---- hair: short brown, soft locks over the brow
    hm = hmat('hairJo', '#4a2a14', 0.65); hl = hmat('hairJol', '#5f3a1c', 0.65); hd = hmat('hairJod', '#391f0e', 0.65)
    table = [(0.0, 0.62), (0.62, 0.52), (1.30, 0.02), (2.0, -0.40), (2.6, -0.62), (math.pi, -0.68)]
    hair_cap2('hair', hm, table, P=1.06, thick=0.014)
    hair_locks(table, 40, hx * 0.15, (hm, hl, hd), bend_fn=lambda a: 0.45, flick_fn=lambda a: 0.02, curl_fn=lambda a: 0.002 * H, pref='lock')
    for i, a in enumerate((-0.50, -0.20, 0.10, 0.40)):
        lock(f'quiff{i}', [hm, hl, hd, hm][i], a, 0.92, 0.56, hx * 0.17, P=1.10, bend=0.40)
    # ---- neat solid beard: jaw and chin mass, short moustache, mouth clear (one smooth mass, no strands)
    bm_ = hmat('beardJo', '#4a2a14', 0.85)
    def hcz_(k): return head_c[2] + hz * k
    shapes = [('e', (0, fy(-1.00), hcz_(0.52)), (hx * 0.56, hy * 0.30, hz * 0.32)),
              ('e', (0, fy(-1.22), hcz_(0.46)), (hx * 0.40, hy * 0.24, hz * 0.28))]
    for m_ in (-1, 1):
        shapes += [('e', (m_ * hx * 0.44, fy(-0.90), hcz_(0.56)), (hx * 0.22, hy * 0.22, hz * 0.24)),
                   ('e', (m_ * hx * 0.72, fy(-0.68), hcz_(0.40)), (hx * 0.17, hy * 0.26, hz * 0.26)),
                   ('e', (m_ * hx * 0.90, fy(-0.42), hcz_(0.20)), (hx * 0.10, hy * 0.20, hz * 0.18))]
    rigid(blob('beard', bm_, shapes, V * 0.9, keep=0.35, smooth_it=8), 'Head')
    for m_ in (-1, 1):
        pts = []
        for x_, y_ in ((0.04, -0.435), (0.15, -0.470), (0.27, -0.475), (0.37, -0.450), (0.44, -0.410)):
            px, py = m_ * hx * x_, fy(y_); pts.append(Vector((px, py, surface_z(px, py, 0.014 * H))))
        tube(f'tash{m_}', bm_, pts, [hy * 0.050, hy * 0.066, hy * 0.060, hy * 0.044, hy * 0.022], [hz * 0.048, hz * 0.064, hz * 0.060, hz * 0.044, hz * 0.022], seg=12, bones=('Head',))

# ================================================================
INFO_EXTRA['handLeft'] = [round(x, 4) for x in J['LeftHand']]; INFO_EXTRA['footLeft'] = [round(x, 4) for x in J['LeftFoot']]; INFO_EXTRA['headCentre'] = [round(x, 4) for x in head_c]
INFO_EXTRA['headRadii'] = [round(x, 4) for x in head_r]
INFO_EXTRA['armLength'] = round((Vector(J['LeftForeArm']) - Vector(J['LeftArm'])).length + (Vector(J['LeftHand']) - Vector(J['LeftForeArm'])).length, 4)

def interp_lin(table, a):
    a = abs(a)
    for (a0, q0), (a1, q1) in zip(table, table[1:]):
        if a0 <= a <= a1 + 1e-6: return q0 + (q1 - q0) * sm01((a - a0) / max(1e-6, a1 - a0))
    return table[-1][1]

{'mary': outfit_mary, 'joseph': outfit_joseph}[NAME]()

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
