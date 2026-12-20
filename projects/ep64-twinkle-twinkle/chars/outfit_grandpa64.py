# outfit_grandpa64.py: grandpa64 (exec'd by build_grandpa64.py inside outfit64.py's globals, so every helper of outfit64.py / cloth57.py / v2lib.py is available).
# Sage knitted waistcoat over a cream shirt with a brick-brown bow tie, mustard-tan trousers with simple turn-ups, brown fleece slippers,
# short neat white hair and a soft white moustache. No hat, glasses, cane or hanging parts.
def outfit_grandpa64():
    global COAT
    common_skin_parts(); bv = body_bvh()
    sage, sage_rib, cream, cream2, tan, tan2, brick, thread = '#8FA37A', '#788D66', '#F4EBD6', '#E6DAC0', '#C69B55', '#B38944', '#8A4B3C', '#E9E2CC'
    wood = '#A9783F'
    hem = hip_y - 0.050 * H
    # ---- cream cotton shirt: one loft, hip-length hem, painted placket, long sleeves below
    j = COAT = Loft('shirt', NT, hem, tunic_keys(hem, wide=0.92, waist=1.04), bvh=bv, na=84, folds=0.014, waves=(4, 7, 10), back_drop=0.008 * H,
                    top_fn=neck_fn(NT + 0.004 * H, 0.006), hem_fn=lambda a: hem - 0.008 * H * np.cos(a) + 0.006 * H * np.sin(3 * a + 0.8), weights=body_w, hang=WAIST)
    P = j.paint(1024, 768, cream); P.cotton(0.0050, 0.00030); P.felt(0.03)
    hh = P.T - P.g['HEM']
    P.put(P.cov(np.abs(P.S) - 0.019 * H), tint_hex(cream, -0.05))
    P.seam(np.abs(np.abs(P.S) - 0.019 * H), P.T, thread, stitch=False)
    hem_stitch(P, '#cfc5a8', at=0.010)
    for a_ in (1.55, -1.55, math.pi): P.seam(np.abs(P.S - a_ * j.ref_r), P.T, tint_hex(cream, -0.10), stitch=False)
    j.fold_shade(P)
    j.mesh(P.save(NAME + 'shirt', 0.95), neck=NECK_R, facing=0.0, thick=0.004)
    # ---- shirt collar band (cream) under the bow tie
    nb = Loft('collar', NT + 0.012 * H, NT - 0.026 * H, [(NT + 0.012 * H, NECK_R * 1.05, NECK_R * 1.03), (NT - 0.03 * H, NECK_R * 1.10, NECK_R * 1.08)], over=[j], lift=0.0050, na=72,
              top_fn=neck_fn(NT + 0.012 * H), hem_fn=lambda a: NT - 0.024 * H - 0.008 * H * np.cos(a), rows=6, dil=1)
    Q = nb.paint(512, 64, cream); Q.cotton(0.0046, 0.0003)
    Q.seam(np.abs((Q.g['TOP'] - Q.T) - 0.005 * H), Q.S, '#d5cbb0', stitch=False)
    nb.mesh(Q.save(NAME + 'collar', 0.95), neck=NECK_R, facing=0.006, thick=0.003)
    # ---- knitted sage waistcoat: sleeveless, open V that narrows to five wooden buttons, rib bands, level hem a little below the hips
    wh = hip_y - 0.020 * H
    def gap(y):
        keys = [(wh, 0.10), (WAIST, 0.10), (chest_y, 0.30), (NT - 0.03 * H, 0.62), (NT + 0.02 * H, 0.80)]
        return float(np.interp(y, [k[0] for k in keys], [k[1] for k in keys]))
    wk = [(NT, NECK_R * 1.05, NECK_R), (shoulder_y - 0.020 * H, TRX * 0.90, TRX * 0.70), (chest_y, TRX * 1.04, TRX * 0.88), (WAIST, TRX * 1.00, TRX * 0.86), (wh, TRX * 1.08, TRX * 0.92)]
    w = Loft('waistcoat', NT, wh, wk, bvh=bv, over=[j], lift=0.010, na=80, folds=0.022, waves=(7, 10, 13), back_drop=0.0, top_fn=neck_fn(NT + 0.002 * H, 0.006),
             hem_fn=lambda a: wh - 0.008 * H * np.cos(a), arange=lambda y: (gap(y), TAU - gap(y)), dila=2)
    P = w.paint(1024, 768, sage); A, Y = P.g['A'], P.T
    gy_ = np.linspace(Y.min(), Y.max(), 96); gv_ = np.array([gap(y) for y in gy_]); G = np.interp(Y, gy_, gv_); R = w.ref_r
    edge = np.where(A < math.pi, (A - G), (TAU - G - A)) * R
    P.knit(TAU * R / 110, 0.0115, 0.0013)
    band = P.cov(edge - 0.022 * H)
    S0, T0 = P.S, P.T; P.S, P.T = P.T, edge; P.put(band, sage_rib); P.rib(0.0090, mask=band); P.S, P.T = S0, T0
    P.seam(np.abs(edge - 0.023 * H), P.T, thread, stitch=False)
    hh = P.T - P.g['HEM']; hb = P.cov(hh - 0.026 * H)
    P.put(hb, sage_rib); P.rib(TAU * R / 100, mask=hb)
    P.seam(np.abs(hh - 0.027 * H), P.S, thread, stitch=False)
    for a_ in (1.55, TAU - 1.55, math.pi): P.seam(np.abs(P.S - a_ * R), P.T, '#6f8460', stitch=False)
    w.fold_shade(P)
    wm = P.save(NAME + 'waistcoat', 0.95)
    for k in range(5):
        y = chest_y + 0.002 * H - k * (chest_y + 0.002 * H - (wh + 0.040 * H)) / 4
        a = gap(y) + 0.013 * H / w.radius(gap(y), y)
        btn_on(f'wbtn{k}', w, a, y, 0.0092, wood, '#5e3f1d', holes=2, lift=0.0036)
        o = tube(f'wbhole{k}', hmat('wbhole', '#6f8460', 0.8), [w.pos(TAU - a - 0.006 * H / w.radius(a, y), y, 0.0014 * H), w.pos(TAU - a, y, 0.0020 * H), w.pos(TAU - a + 0.006 * H / w.radius(a, y), y, 0.0014 * H)], 0.0022 * H, seg=6, bones=None)
        set_weights(o, body_w)
    w.mesh(wm, neck=NECK_R, thick=0.0050)
    # ---- bow tie: two soft wings and a knot at the collar (spine bones, so it rides the chest)
    bm_ = hmat('bowtie', brick, 0.8)
    c0 = j.pos(0.0, NT - 0.016 * H, 0.0)
    for sg in (-1, 1):
        ball(f'bow{sg}', bm_, (c0.x + sg * 0.0235 * H, c0.y, c0.z + 0.0070 * H), (0.0215 * H, 0.0150 * H, 0.0085 * H), 'Spine2', tilt=sg * -12)
    ball('bowknot', bm_, (c0.x, c0.y, c0.z + 0.0090 * H), (0.0080 * H, 0.0092 * H, 0.0075 * H), 'Spine2')
    # ---- long cream sleeves, cuff band
    for side in SIDES:
        def tex(Q, side=side):
            cuff = Q.cov(Q.T - (0.034 + SNUG[0]) * H)
            Q.cotton(0.0050, 0.00035)
            Q.put(cuff, cream2); Q.cotton(0.0048, 0.00032)
            Q.seam(np.abs(Q.T - (0.036 + SNUG[0]) * H), Q.S, thread, stitch=False)
            Q.seam(np.abs(Q.T - (0.052 + SNUG[0]) * H), Q.S, '#d5cbb0', stitch=False)
        sleeve57(side, cream, tex, k=1.06, rough=0.95, snug=SNUG)
    # ---- mustard-tan trousers: seat loft joined to two straight legs with simple turn-up cuffs
    ytop_tr = hip_y + 0.080 * H
    seat = Loft('trseat', ytop_tr, hip_y - 0.035 * H, [(ytop_tr, TRX * 0.82, TRX * 0.62), (hip_y + 0.02 * H, TRX * 0.96, TRX * 0.80), (hip_y - 0.04 * H, TRX * 0.98, TRX * 0.78)],
                bvh=bv, lift=0.003, na=64, folds=0.008, waves=(4, 7, 9), rows=14, drape=0.2,
                top_fn=lambda a: ytop_tr - 0.006 * H * np.cos(a), hem_fn=lambda a: hip_y - 0.035 * H - 0.006 * H * np.cos(a))
    P = seat.paint(1024, 256, tan); P.cotton(0.0048, 0.00030); P.felt(0.03)
    top_d = P.g['TOP'] - P.T
    P.put(P.cov(top_d - 0.020 * H), tint_hex(tan, -0.08)); P.seam(np.abs(top_d - 0.021 * H), P.S, '#e0c58a', stitch=False)
    P.seam(np.abs(P.S), P.T, '#e0c58a', stitch=False)
    seat.fold_shade(P)
    seat.mesh(P.save(NAME + 'trseat', 0.95), facing=0.010)
    def tcuff(Q): Q.cotton(0.0048, 0.00030); Q.felt(0.03)
    for side in SIDES:
        def lt(Q, side=side):
            Q.cotton(0.0048, 0.00030); Q.felt(0.03)
            Q.rib(TAU * Q.r_ref / 60, 0.0008)
            Q.seam(np.abs(Q.S - 0.0), Q.T, '#d9bb7c', stitch=False)
        leg57(side, tan, lt, hip_y - 0.025 * H, radii_k=(1.34, 1.16, 1.06), bottom=ankle_y + 0.014 * H, rough=0.95, turnup=(tan2, tcuff))
    strip_under(); hands()
    sock64('#7A5236', '#4a3022', cuff_c='#A67C52', kind='fleece', tall=ankle_y / H + 0.036)
    # ---- short neat white hair (high forehead line, ears clear), a few soft locks at the temples
    hm, hl, hd = hair_cols('gp')
    table = [(0.0, 0.70), (0.62, 0.52), (1.30, 0.26), (2.0, -0.12), (2.6, -0.40), (math.pi, -0.50)]
    hair_cap2('hair', hm, table, P=1.05, thick=0.012)
    for sg in (-1, 1):
        lock(f'lock{sg}', hl, sg * 0.30, 0.90, 0.60, hx * 0.16, P=1.06, bend=sg * 0.25, K=8)
        lock(f'lockb{sg}', hd, sg * 1.00, 0.55, -0.10, hx * 0.13, P=1.055, bend=sg * 0.20, K=8)
    # ---- soft white moustache: two overlapping ellipsoid wings above the lip, lifted a little at the centre, drooping to the sides
    mm = hmat('moustache', '#f2f3f6', 0.9); mm2 = hmat('moustacheD', '#dfe2ea', 0.9)
    rest = 0.62 * 0.12
    for sg in (-1, 1):
        for i in range(8):
            t = i / 7
            x = sg * (0.020 + 0.270 * t) * hy
            y = fy(-0.480 - 0.030 * t * t) + 0.0
            r = (hy * (0.085 - 0.030 * t), hy * (0.062 - 0.020 * t), 0.0115 * H * (1 - 0.30 * t))
            small_ball(f'moust{sg}_{i}', (mm, mm2)[i % 2], (x, y, surface_z(x, y, 0.0012 * H)), r, 'Head', seg=12, rings=8, tilt=sg * (-8 - 16 * t))
