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

