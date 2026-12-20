# outfit65.py: the ep 65 costumes (exec'd by build_cartoon.py after cloth57.py, lib57.py, lib55.py; shares their globals).
# Mama, Mira, Kai and Tobi: one painted cloth loft per garment (CAST-09) with never-level hems. Kings, Mary, Joseph: the approved
# ep 55 / ep 56 outfits (lib55.py) with the ep 65 face and hands.

def add_bone(name, h, t, parent):
    bpy.ops.object.select_all(action='DESELECT'); rig.select_set(True); bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode='EDIT'); bone(name, tuple(h), tuple(t), parent); bpy.ops.object.mode_set(mode='OBJECT')

def drop(*names):
    for n in names:
        o = OBJ(n)
        if o: bpy.data.objects.remove(o, do_unlink=True)

def kid_w(p):
    """short tunics: hips above, then the thighs only (never the shins), so a kneeling knee is covered, not dragged through"""
    if p.y >= hip_y + 0.05 * H: return body_w(p)
    s = sm01((hip_y + 0.05 * H - p.y) / (0.13 * H)) * 0.92
    wl = sm01(0.5 + p.x / (torso_rx * 1.0))
    return {'Hips': 1 - s, 'LeftUpLeg': s * wl, 'RightUpLeg': s * (1 - wl)}

def tri(x): return 1.0 - 4.0 * np.abs((x % 1.0) - 0.5)        # -1..1 triangle wave of period 1

def rope(name, material, g, y, r, lift=0.007, n=64, twist=9, sag=0.006):
    """a twisted rope or woven band once round garment g"""
    pts, rad = [], []
    for i in range(n):
        a = -math.pi + TAU * i / n
        pts.append(g.pos(a, y - sag * H * math.cos(a), lift * H))
        rad.append(r * H * (1 + 0.14 * math.sin(a * twist * 2)))
    return uv_tube(name, material, pts, rad, seg=10, tile=0.08, weights=g.weights, closed=True)

def hang(name, material, g, a, y0, y1, r0, r1, tip=None, tip_r=0.0, out=0.010):
    """a soft end hanging from a knot over garment g, with an optional tassel"""
    pts = [g.pos(a, y0, out * H)]
    for k in range(1, 6):
        y = y0 + (y1 - y0) * k / 5
        pts.append(g.pos(a * (1 + 0.05 * k), y, (out + 0.001 * k) * H))
    uv_tube(name, material, pts, [(r0 + (r1 - r0) * k / 5) * H for k in range(6)], seg=8, tile=0.08, weights=g.weights)
    if tip:
        p = pts[-1]
        for k in range(9):
            an = TAU * k / 9
            o = tube(f'{name}t{k}', tip, [p, p + Vector((math.cos(an) * tip_r * 0.6, -tip_r * 1.2, math.sin(an) * tip_r * 0.6)) * H,
                                          p + Vector((math.cos(an) * tip_r, -tip_r * 2.4, math.sin(an) * tip_r)) * H], [0.0035 * H, 0.0030 * H, 0.0015 * H], seg=5, bones=None)
            set_weights(o, g.weights)
        o = small_ball(name + 'knot', tip, tuple(p), (tip_r * 0.55 * H,) * 3, 'Hips', seg=10, rings=7); set_weights(o, g.weights)

def forehead_curls(q_of_a, mats, size=0.085, n=22, span=1.5, P=1.075, name='fcurl'):
    for i in range(n):
        a = -span + 2 * span * i / (n - 1)
        q = q_of_a(a) + 0.018 * math.sin(i * 2.3)
        r = hx * size * (1.0 + 0.22 * math.sin(i * 1.7))
        small_ball(f'{name}{i}', mats[i % len(mats)], tuple(hair_point(a, q, P)), (r, r, r), 'Head', seg=10, rings=7)

# ================================================================ MAMA NIA
def outfit_mama65():
    common_skin_parts(); bv = body_bvh()
    teal, tealD, coral, cream, saffron, indigo, rose, shawlc = '#0f6670', '#0a4a52', '#ee7a62', '#fbf1d8', '#f3ad22', '#2e3f86', '#c98a8a', '#e8737a'
    hem = 0.062 * H
    keys = [(NT, NECK_R * 1.08, NECK_R * 1.02), (shoulder_y - 0.018 * H, TRX * 0.96, TRX * 0.74), (chest_y - 0.01 * H, TRX * 1.05, TRX * 0.90),
            (WAIST, TRX * 0.94, TRX * 0.80), (hip_y - 0.01 * H, TRX * 1.20, TRX * 0.98), (knee_y, TRX * 1.34, TRX * 1.14), (hem, TRX * 1.54, TRX * 1.32)]
    HEMS = (('HemFront', 0.0), ('HemLeft', math.pi / 2), ('HemBack', math.pi), ('HemRight', -math.pi / 2))     # four hem springs
    for bn, a in HEMS:
        add_bone(bn, (TRX * 1.34 * math.sin(a), knee_y, TRX * 1.14 * math.cos(a)), (TRX * 1.54 * math.sin(a), hem, TRX * 1.32 * math.cos(a)), 'Hips')
    def hem_w(p):
        w = skirt_w(p); k = 0.55 * sm01((knee_y - p.y) / max(1e-4, knee_y - hem))
        if k <= 0: return w
        a = math.atan2(p.x, p.z); c = {bn: max(0.0, math.cos(a - a0)) ** 2 for bn, a0 in HEMS}; s = sum(c.values())
        w = {n: v * (1 - k) for n, v in w.items()}
        for bn, v in c.items():
            if v > 1e-3: w[bn] = k * v / s
        return dict(sorted(w.items(), key=lambda i: -i[1])[:4])
    dress = Loft('dress', NT, hem, keys, bvh=bv, na=88, folds=0.062, waves=(7, 10, 14), back_drop=0.012 * H, top_fn=neck_fn(), weights=hem_w, hang=WAIST - 0.02 * H)
    P = dress.paint(1024, 1024, teal); P.twill(0.008, 0.0005)
    hh = P.T - P.g['HEM']
    per = TAU * dress.ref_r / 26
    zig = 0.0115 * H * tri(P.S / per)
    for c, w, col in ((0.052, 0.0075, coral), (0.071, 0.0052, cream), (0.089, 0.0068, saffron)):
        P.put(P.cov(np.abs(hh - c * H - zig) - w * H), col, 0.0004)
    P.put(P.cov(np.abs(hh - 0.026 * H) - 0.0048 * H), saffron, 0.0004)
    for c in (0.035, 0.108): P.stitches(np.abs(hh - c * H), P.S, cream)
    hem_stitch(P, '#f3d9a0', at=0.012)
    for a_ in (1.6, -1.6, math.pi): P.seam(np.abs(P.S - a_ * dress.ref_r), P.T, tealD, stitch=False)
    P.seam(np.abs(P.S), P.T, '#d9c48a', stitch=True, mask=P.cov(P.T - (chest_y + 0.02 * H)) * P.cov(WAIST - P.T))
    dress.fold_shade(P)
    dress.mesh(P.save(NAME + 'dress', 0.92), neck=NECK_R, facing=0.035, thick=0.005)
    # sleeves: teal wool to mid forearm, a cream linen under-sleeve showing below, ending above the wrist (no cuff rings)
    for side in SIDES:
        def tex(Q):
            under = Q.cov(Q.T - 0.082 * H)
            Q.put(under, cream)
            Q.twill(0.008, 0.0004)
            Q.cotton()
            Q.put(Q.cov(np.abs(Q.T - 0.090 * H) - 0.0050 * H), coral)
            Q.put(Q.cov(np.abs(Q.T - 0.100 * H) - 0.0024 * H), saffron)
        sleeve57(side, teal, tex, k=1.0, rough=0.9, wrist_k=1.14, snug=(0.020, 0.93))
    # coral-rose knitted shawl: a soft triangle, short over the shoulders, its point down the back
    def gap(y): return float(np.interp(y, [chest_y - 0.06 * H, chest_y + 0.02 * H, NT + 0.02 * H], [0.62, 0.34, 0.12]))
    def s_hem(a):
        c = np.cos(a)
        return chest_y + 0.030 * H - 0.040 * H * np.maximum(c, 0) ** 2 - 0.175 * H * np.maximum(-c, 0) ** 4
    add_bone('ShawlBack1', (0, chest_y + 0.02 * H, -TRX * 1.0), (0, chest_y - 0.06 * H, -TRX * 1.12), 'Spine2')
    add_bone('ShawlBack2', (0, chest_y - 0.06 * H, -TRX * 1.12), (0, chest_y - 0.15 * H, -TRX * 1.16), 'ShawlBack1')
    def shawl_w(p):
        if p.z > 0 or p.y > chest_y + 0.02 * H: return {'Spine2': 1.0} if p.y > chest_y - 0.03 * H else body_w(p)
        k = sm01((chest_y + 0.02 * H - p.y) / (0.08 * H)); k2 = sm01((chest_y - 0.05 * H - p.y) / (0.07 * H))
        back = sm01(-p.z / (TRX * 0.6))
        return {'Spine2': 1 - k * back, 'ShawlBack1': k * back * (1 - k2), 'ShawlBack2': k * back * k2}
    shawl = Loft('shawl', NT + 0.006 * H, chest_y - 0.04 * H,
                 [(NT + 0.006 * H, NECK_R * 1.15, NECK_R * 1.10), (shoulder_y - 0.008 * H, shoulder_x * 1.20, TRX * 0.90), (chest_y, shoulder_x * 1.24, TRX * 1.02), (hip_y, TRX * 1.2, TRX * 1.1)],
                 bvh=bv, over=[dress], lift=0.009, na=84, folds=0.020, waves=(6, 9, 12), top_fn=neck_fn(NT + 0.006 * H, 0.010), hem_fn=s_hem,
                 arange=lambda y: (gap(y), TAU - gap(y)), weights=shawl_w, hang=NT, dil=1)
    P = shawl.paint(1024, 768, shawlc); P.knit(TAU * shawl.ref_r / 130, 0.0100, 0.0015)
    hh = P.T - P.g['HEM']
    P.put(P.cov(np.abs(hh - 0.016 * H) - 0.0042 * H), cream)
    P.put(P.cov(np.abs(hh - 0.030 * H) - 0.0026 * H), saffron)
    shawl.fold_shade(P)
    shawl.mesh(P.save(NAME + 'shawl', 0.96), neck=NECK_R, facing=0.03, thick=0.005)
    fm = hmat('shawlFringe', '#f08c86', 0.95)
    for k in range(27):
        a = math.pi + (k - 13) * 0.085
        y = shawl.yhem(((a + math.pi) % TAU) - math.pi)
        p0 = shawl.pos(a, y + 0.003 * H, 0.001 * H); out = Vector((math.sin(a), 0, math.cos(a)))
        o = tube(f'sfr{k}', fm, [p0, p0 + Vector((0, -0.016 * H, 0)) + out * 0.003 * H, p0 + Vector((0, -0.032 * H, 0)) + out * 0.004 * H], [0.0038 * H, 0.0032 * H, 0.0018 * H], seg=5, bones=None)
        set_weights(o, shawl_w)
    # woven indigo / saffron belt with two tasselled ends
    B_ = tile_paint(0.08, 0.04, 256, 128, indigo)
    B_.put(B_.cov(np.abs((B_.S % 0.04) - 0.02) - 0.006), saffron); B_.put(B_.cov(np.abs(B_.T - 0.02) - 0.0022), cream)
    bm_ = B_.save(NAME + 'belt', 0.9)
    rope('belt', bm_, dress, WAIST, 0.0105, lift=0.005, twist=13)
    tm = hmat('tasselSaf', saffron, 0.85)
    for k, a in enumerate((-0.30, -0.16)):
        hang(f'beltend{k}', bm_, dress, a, WAIST - 0.006 * H, hip_y - (0.075 + 0.02 * k) * H, 0.0085, 0.0075, tip=tm, tip_r=0.012)
    # dusty-rose cross-body bag at her left hip, strap over the right shoulder
    lm = hmat('bagRose', rose, 0.7); lm2 = hmat('bagFlap', '#b9767a', 0.65)
    a0, y0 = 1.30, hip_y - 0.018 * H
    c = dress.pos(a0, y0, 0.030 * H)
    bag = [small_ball('bag', lm, tuple(c), (0.028 * H, 0.052 * H, 0.056 * H), 'Hips', seg=24, rings=16),
           small_ball('bagflap', lm2, (c.x + 0.012 * H, c.y + 0.020 * H, c.z), (0.022 * H, 0.032 * H, 0.059 * H), 'Hips', seg=20, rings=12),
           small_ball('bagbtn', hmat('bagBtn', saffron, 0.35), (c.x + 0.035 * H, c.y + 0.004 * H, c.z), (0.006 * H, 0.009 * H, 0.009 * H), 'Hips', seg=12, rings=8)]
    def top_pos(a, y, lift):
        r = dress.radius(a, y)
        if shawl.covers(a, y): r = max(r, shawl.radius(a, y))
        return Vector(((r + lift) * math.sin(a), y, dress.cz + (r + lift) * math.cos(a)))
    pts = [(-1.15, shoulder_y + 0.004 * H), (-0.75, chest_y + 0.052 * H), (-0.25, chest_y - 0.005 * H), (0.35, WAIST + 0.03 * H), (0.95, WAIST - 0.02 * H), (1.28, y0 + 0.048 * H)]
    back = [(-1.15, shoulder_y + 0.004 * H), (-2.0, chest_y + 0.055 * H), (-2.75, chest_y - 0.02 * H), (2.6, WAIST + 0.02 * H), (1.8, WAIST - 0.015 * H), (1.34, y0 + 0.048 * H)]
    sm_ = hmat('bagStrap', '#a96468', 0.75)
    for k, path in enumerate((pts, back)):
        line = []
        for (a1, y1), (a2, y2) in zip(path, path[1:]):
            d = (a2 - a1 + math.pi) % TAU - math.pi
            for i in range(9):
                t = i / 9; line.append(top_pos(a1 + d * t, y1 + (y2 - y1) * t, 0.006 * H))
        line.append(top_pos(path[-1][0], path[-1][1], 0.012 * H))
        o = tube(f'bagstrap{k}', sm_, line, 0.0090 * H, 0.0032 * H, seg=8, bones=None); set_weights(o, body_w)
    # legs: ankles and feet only (nothing inside the skirt to poke through it), sandals
    drop('top', 'hips', 'Leftleg', 'Rightleg', 'Leftsleeve', 'Rightsleeve')
    for side in SIDES:
        def st(Q): Q.cotton()
        leg57(side, COL['skin'], st, 0.17 * H, radii_k=(0.90, 0.88, 0.80))
    sandals('#8a4f2a', '#5a321c')
    hands()
    # hair and the sunflower-and-teal striped headwrap
    hm, hl, hd = hair_cols('ma')
    under = [(0.0, 0.66), (0.62, 0.55), (1.30, 0.04), (2.0, -0.36), (2.6, -0.56), (math.pi, -0.62)]
    hair_cap2('hair', hm, under, P=1.045)
    wrap_line = [(0.0, 0.66), (0.62, 0.58), (1.30, 0.24), (2.0, -0.06), (math.pi, -0.16)]
    W = tile_paint(TAU * hx * 1.14, 0.30, 768, 768, '#ffc928')
    W.put(W.cov(np.abs((W.T % 0.075) - 0.0375) - 0.0150), '#14857f')
    W.put(W.cov(np.abs((W.T % 0.075) - 0.0375) - 0.0022), cream)
    W.cotton(0.0058, 0.0004)
    for k in range(18):
        d = np.abs(W.S - (k + 0.5) * TAU * hx * 1.14 / 18 - 0.012 * np.sin(W.T * 40 + k))
        W.col *= (1 - 0.10 * W.cov(d - 0.0028))[..., None]
    wm_ = W.save(NAME + 'headwrap', 0.9)
    hair_cap2('headwrap', wm_, wrap_line, P=1.14, thick=0.014)
    edge = [hair_point(-math.pi + TAU * i / 64, interp_line(wrap_line, -math.pi + TAU * i / 64), 1.155) for i in range(64)]
    T_ = tile_paint(0.08, 0.04, 256, 128, '#14857f'); T_.put(T_.cov(np.abs(T_.T - 0.02) - 0.005), '#ffc928'); T_.cotton()
    roll_m = T_.save(NAME + 'wraproll', 0.9)
    uv_tube('wraproll', roll_m, edge, 0.0115 * H, seg=10, tile=0.08, bone='Head', closed=True)
    # soft crown volume and the knot, up and to her left
    small_ball('wrapcrown', wm_, (0.06 * hx, head_c[1] + hy * 0.80, head_c[2] - hz * 0.30), (hx * 0.76, hy * 0.50, hz * 0.74), 'Head', seg=28, rings=18)
    Y_ = hmat('knotYellow', '#ffc928', 0.85); T2 = hmat('knotTeal', '#14857f', 0.85)
    knot = Vector((hx * 0.55, head_c[1] + hy * 1.10, head_c[2] - hz * 0.40))
    small_ball('knotA', Y_, tuple(knot), (hx * 0.24, hy * 0.19, hz * 0.22), 'Head', seg=18, rings=12, tilt=28)
    small_ball('knotB', T2, tuple(knot + Vector((-hx * 0.19, hy * 0.06, hz * 0.05))), (hx * 0.20, hy * 0.15, hz * 0.19), 'Head', seg=18, rings=12, tilt=-32)
    small_ball('knotC', T2, tuple(knot + Vector((hx * 0.10, hy * 0.02, hz * 0.08))), (hx * 0.09, hy * 0.10, hz * 0.09), 'Head', seg=12, rings=8)
    for side, m, col in (('L', 1, T2), ('R', -1, Y_)):
        p0 = knot + Vector((m * hx * 0.10, -hy * 0.10, -hz * 0.08))
        p1 = Vector((knot.x + m * hx * 0.34, head_c[1] + hy * 0.34, head_c[2] - hz * 1.18))
        p2 = Vector((knot.x + m * hx * 0.46, head_c[1] - hy * 0.55, head_c[2] - hz * 1.22))
        add_bone(f'HeadTail{side}1', p0, p1, 'Head'); add_bone(f'HeadTail{side}2', p1, p2, f'HeadTail{side}1')
        pts = [p0, p0.lerp(p1, 0.5) + Vector((0, 0, -hz * 0.10)), p1, p1.lerp(p2, 0.5), p2]
        o = tube(f'headtail{side}', col, pts, [hx * 0.10, hx * 0.14, hx * 0.16, hx * 0.17, hx * 0.10], [hx * 0.05, hx * 0.045, hx * 0.04, hx * 0.035, hx * 0.02], seg=10, bones=None)
        def tw(p, p0=p0, p1=p1, p2=p2, side=side):
            k = sm01((p0.y - p.y) / max(1e-4, p0.y - p1.y) * 1.5); k2 = sm01((p1.y - p.y) / max(1e-4, p1.y - p2.y) * 1.6)
            return {'Head': 1 - k, f'HeadTail{side}1': k * (1 - k2), f'HeadTail{side}2': k * k2}
        set_weights(o, tw)
    # curls framing her forehead, a soft lock before each ear
    forehead_curls(lambda a: interp_line(wrap_line, a) - 0.085, (hm, hl, hd), size=0.082, n=24, span=1.25, P=1.07)
    for m in (-1, 1):
        for k in range(5):
            small_ball(f'side{m}{k}', (hm, hl, hd)[k % 3], tuple(hair_point(m * (1.30 + 0.04 * k), 0.14 - 0.14 * k, 1.075)), (hx * (0.095 - 0.008 * k),) * 3, 'Head', seg=10, rings=7)

# ================================================================ the children
def kid_tunic(name, col, band, hem_y, flare, folds=0.045, paint=None):
    """one smooth loose tunic (CAST-06 plain front) with sleeves; returns the loft"""
    bv = body_bvh()
    keys = [(NT, NECK_R * 1.08, NECK_R * 1.02), (shoulder_y - 0.020 * H, TRX * 0.96, TRX * 0.76), (chest_y, TRX * 1.04, TRX * 0.92),
            (WAIST, TRX * 1.05, TRX * 0.93), (hip_y - 0.004 * H, TRX * (1.06 + (flare - 1) * 0.45), TRX * (0.94 + (flare - 1) * 0.40)), (hem_y, TRX * flare, TRX * flare * 0.90)]
    g = Loft(name, NT, hem_y, keys, bvh=bv, na=76, folds=folds, waves=(6, 9, 13), back_drop=0.010 * H, top_fn=neck_fn(), weights=kid_w, hang=WAIST, drape=0.6, dil=3)
    P = g.paint(1024, 768, col); P.knit(TAU * g.ref_r / 110, 0.0095, 0.0012)
    hh = P.T - P.g['HEM']
    P.put(P.cov(np.abs(hh - 0.030 * H) - 0.012 * H), band)
    per = TAU * g.ref_r / 22
    P.put(P.cov(np.abs(hh - 0.030 * H - 0.0055 * H * tri(P.S / per)) - 0.0022 * H), '#fff4d8', 0.0004)
    hem_stitch(P, '#fff0c8', at=0.009)
    if paint: paint(g, P)
    for a_ in (1.6, -1.6): P.seam(np.abs(P.S - a_ * g.ref_r), P.T, tint_hex(col, -0.25), stitch=False)
    g.fold_shade(P)
    g.mesh(P.save(NAME + name, 0.95), neck=NECK_R, facing=0.03, thick=0.005)
    for side in SIDES:
        def tex(Q):
            Q.knit(TAU * Q.r_ref / 24, 0.0095, 0.0012)
            Q.put(Q.cov(np.abs(Q.T - 0.022 * H) - 0.0060 * H), band)
            Q.stitches(Q.T - 0.034 * H, Q.S, '#fff0c8')
        sleeve57(side, col, tex, k=1.02, rough=0.95, wrist_k=1.18)
    return g

def kid_legs(col, kind='cotton'):
    drop('top', 'hips', 'Leftleg', 'Rightleg', 'Leftsleeve', 'Rightsleeve')
    for side in SIDES:
        def tt(Q):
            if kind == 'cotton': Q.cotton()
            else: Q.rib(TAU * Q.r_ref / 30, 0.0009)
        leg57(side, col, tt, hip_y + 0.004 * H, radii_k=(1.12, 0.98, 0.84))

def outfit_mira65():
    common_skin_parts()
    g = kid_tunic('tunic', '#ffcf35', '#1f9e94', knee_y - 0.012 * H, 1.52, folds=0.055)
    kid_legs('#f8efd8', 'rib')
    sandals('#d4202f', '#9c1822')
    hands()
    S = tile_paint(0.12, 0.06, 256, 128, '#1f9e94'); S.knit(0.012, 0.010)
    sm_ = S.save(NAME + 'scarf', 0.95)
    neck_wrap('scarfring', sm_, 0.024 * H)
    scarf_end('scarfend', sm_, g, [(0.20, NT - 0.012 * H), (0.34, chest_y - 0.005 * H), (0.40, chest_y - 0.070 * H)], 0.022 * H, 0.0065 * H, lift=0.016, fringe='#f3b22a')
    # two big curly puffs with spring bones (HairL, HairL2 / HairR, HairR2) and the sunflower-yellow bow on her left puff
    hm, hl, hd = hair_cols('mi')
    table = [(0.0, 0.60), (0.62, 0.52), (1.30, 0.04), (2.0, -0.40), (2.6, -0.62), (math.pi, -0.68)]
    hair_cap2('hair', hm, table, P=1.05)
    curls(table, 150, 0.125, (hm, hl, hd), P=1.06)
    forehead_curls(lambda a: interp_lin(table, a) + 0.03, (hm, hl, hd), size=0.085, n=18, span=1.2, P=1.08)
    for side, m, B in (('Left', 1, 'HairL'), ('Right', -1, 'HairR')):
        c = Vector((m * hx * 0.92, fy(0.74), head_c[2] - hz * 0.18))
        root = Vector((m * hx * 0.62, fy(0.56), head_c[2] - hz * 0.14))
        outer = c + (c - root).normalized() * hx * 0.46
        add_bone(B, root, c, 'Head'); add_bone(B + '2', c, outer, B)
        before = set(o.name for o in bpy.data.objects)
        puff(f'puff{side}', (hm, hl, hd), tuple(c), hx * 0.47, n=84, bump=0.27)
        if m > 0:
            bm_ = hmat('bowMi', '#ffd21f', 0.45)
            at = c + Vector((-hx * 0.22, hy * 0.30, hz * 0.40))
            for s in (-1, 1): small_ball(f'bow{s}', bm_, tuple(at + Vector((s * hx * 0.19, hy * 0.02 * s, 0))), (hx * 0.21, hy * 0.135, hz * 0.09), 'Head', seg=18, rings=12, tilt=s * 24)
            small_ball('bowknot', hmat('bowMiK', '#f4b400', 0.45), tuple(at + Vector((0, 0, hz * 0.05))), (hx * 0.085, hy * 0.085, hz * 0.085), 'Head', seg=14, rings=9)
        axis = (c - root).normalized()
        def pw(p, c=c, axis=axis, B=B):
            k = sm01(0.5 + (p - c).dot(axis) / (hx * 0.6))
            return {B: 1 - k, B + '2': k}
        for o in [o for o in bpy.data.objects if o.type == 'MESH' and o.name not in before]: set_weights(o, pw)

def outfit_kai65():
    common_skin_parts()
    g = kid_tunic('tunic', '#4cb24f', '#2f8a3c', knee_y - 0.002 * H, 1.36, folds=0.035)
    kid_legs('#2b4f9a', 'rib')
    slippers('#f7c21c', '#b9801a')
    hands()
    R = tile_paint(0.08, 0.04, 256, 128, '#d8941f'); R.put(R.cov(np.abs(((R.S + R.T) % 0.016) - 0.008) - 0.003), '#f2bd4a'); R.cotton()
    rm_ = R.save(NAME + 'rope', 0.92)
    rope('ropebelt', rm_, g, hip_y + 0.050 * H, 0.012, lift=0.006, twist=18)
    for k, a in enumerate((0.20, 0.36)):
        hang(f'ropeend{k}', rm_, g, a, hip_y + 0.046 * H, hip_y - (0.040 + 0.014 * k) * H, 0.009, 0.008)
        p = g.pos(a * 1.25, hip_y - (0.044 + 0.014 * k) * H, 0.014 * H)
        o = small_ball(f'ropeknot{k}', rm_, tuple(p), (0.013 * H,) * 3, 'Hips', seg=10, rings=7); set_weights(o, g.weights)
    hm, hl, hd = hair_cols('ka')
    table = [(0.0, 0.62), (0.62, 0.54), (1.30, 0.10), (2.0, -0.38), (2.6, -0.60), (math.pi, -0.66)]
    hair_cap2('hair', hm, table, P=1.045)
    curls(table, 130, 0.115, (hm, hl, hd), P=1.05)
    for o_ in [o for o in bpy.data.objects if o.name.startswith('m_curl') and max(v.co.z for v in o.data.vertices) > head_c[1] + hy * 0.52]:
        bpy.data.objects.remove(o_, do_unlink=True)
    forehead_curls(lambda a: 0.53 - 0.04 * a * a, (hm, hl, hd), size=0.095, n=15, span=1.05, P=1.075)
    F = tile_paint(TAU * hx * 1.15, 0.20, 768, 256, '#d8232f'); F.felt(0.07)
    cap = F.save(NAME + 'feltcap', 0.97)
    hair_cap2('cap', cap, [(0.0, 0.70), (0.62, 0.60), (1.30, 0.44), (2.0, 0.28), (math.pi, 0.20)], P=1.15, thick=0.016)
    small_ball('peak', cap, (0, fy(0.80), head_c[2] + hz * 1.02), (hx * 0.52, hy * 0.052, hz * 0.32), 'Head', seg=18, rings=10)
    small_ball('capbutton', hmat('capBtn', '#ffd23f', 0.6), (0, fy(1.18), head_c[2]), (hx * 0.11, hy * 0.08, hz * 0.11), 'Head', seg=12, rings=8)

def outfit_tobi65():
    common_skin_parts()
    g = kid_tunic('tunic', '#dba01c', '#7b3f7a', knee_y + 0.012 * H, 1.34, folds=0.035)
    # plum woven vest, open at the front
    def gap(y): return float(np.interp(y, [hip_y, chest_y, NT], [0.52, 0.40, 0.20]))
    vest = Loft('vest', NT, hip_y + 0.010 * H, coat_keys(hip_y + 0.010 * H, 1.07, 1.16, 1.20, rzk=0.90, chest=1.06), bvh=body_bvh(), over=[g], lift=0.007, na=72,
                folds=0.012, waves=(5, 8, 11), top_fn=neck_fn(NT + 0.002 * H, 0.014), arange=lambda y: (gap(y), TAU - gap(y)), weights=kid_w, dila=2, dil=1)
    P = vest.paint(768, 512, '#70336f'); P.herring(0.022, 0.0085, 0.0007, light='#8e4a8c')
    hh = P.T - P.g['HEM']
    A = P.g['A']; gy_ = np.linspace(P.T.min(), P.T.max(), 64); G = np.interp(P.T, gy_, [gap(y) for y in gy_])
    edge = np.where(A < math.pi, (A - G), (TAU - G - A)) * vest.ref_r
    for d_, along in ((hh, P.S), (edge, P.T)):
        P.put(P.cov(d_ - 0.012 * H), '#f0b63a'); P.stitches(d_ - 0.006 * H, along, '#70336f')
    vest.fold_shade(P)
    vest.mesh(P.save(NAME + 'vest', 0.93), neck=NECK_R * 1.05, facing=0.02, thick=0.004)
    kid_legs(COL['skin'])
    sandals('#7a4324', '#5a321c')
    hands()
    hm, hl, hd = hair_cols('to')
    table = [(0.0, 0.60), (0.62, 0.52), (1.30, 0.04), (2.0, -0.40), (2.6, -0.62), (math.pi, -0.70)]
    hair_cap2('hair', hm, table, P=1.045)
    wrap = [(0.0, 0.64), (0.62, 0.60), (1.30, 0.30), (2.0, 0.08), (math.pi, -0.02)]
    for i in range(190):     # brown curls below the head-wrap line
        q = 1 - 1.75 * (i + 0.5) / 190; a = ((i * 2.399963 + math.pi) % math.tau) - math.pi
        if q < interp_lin(table, a) + 0.02 or q > interp_lin(wrap, a) - 0.02: continue
        small_ball(f'curl{i}', (hm, hl, hd)[i % 3], tuple(hair_point(a, q, 1.085)), (hx * 0.130,) * 3, 'Head', seg=10, rings=7)
    forehead_curls(lambda a: interp_line(wrap, a) - 0.075, (hm, hl, hd), size=0.115, n=13, span=1.15, P=1.09)
    W = tile_paint(TAU * hx * 1.13, 0.20, 768, 256, '#f7ecd2'); W.rib(TAU * hx * 1.13 / 70, 0.0010)
    for t0 in (0.030, 0.085, 0.140): W.put(W.cov(np.abs(W.T - t0) - 0.0050), '#e3c999')
    wm_ = W.save(NAME + 'wrap', 0.95)
    hair_cap2('headwrap', wm_, wrap, P=1.13, thick=0.014)
    edge_ = [hair_point(-math.pi + TAU * i / 64, interp_line(wrap, -math.pi + TAU * i / 64), 1.15) for i in range(64)]
    uv_tube('wraproll', wm_, edge_, [0.014 * H * (1 + 0.18 * math.sin(i * 1.7)) for i in range(64)], seg=10, tile=0.12, bone='Head', closed=True)
    k = hair_point(1.55, 0.22, 1.19)
    small_ball('wrapknot', wm_, tuple(k), (hx * 0.14, hy * 0.13, hz * 0.14), 'Head', seg=16, rings=10)
    tube('wrapend', wm_, [k, k + Vector((hx * 0.07, -hy * 0.22, -hz * 0.05)), k + Vector((hx * 0.08, -hy * 0.48, -hz * 0.08))], [hx * 0.08, hx * 0.09, hx * 0.03], [hx * 0.04, hx * 0.035, hx * 0.015], seg=8, bones=('Head',))

# ================================================================ dispatch
{'mama65': outfit_mama65, 'mira65': outfit_mira65, 'kai65': outfit_kai65, 'tobi65': outfit_tobi65, 'melchior65': outfit_melchior,
 'caspar65': outfit_caspar, 'balthazar65': outfit_balthazar, 'mary65': outfit_mary, 'joseph65': outfit_joseph}[NAME]()

INFO_EXTRA['handLeft'] = [round(x, 4) for x in J['LeftHand']]; INFO_EXTRA['footLeft'] = [round(x, 4) for x in J['LeftFoot']]
INFO_EXTRA['headCentre'] = [round(x, 4) for x in head_c]; INFO_EXTRA['headRadii'] = [round(x, 4) for x in head_r]
merge_small()
