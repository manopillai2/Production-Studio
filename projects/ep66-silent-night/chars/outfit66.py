# outfit66.py: ep 66 "Silent Night" costumes and hair (exec'd by build_cartoon.py after cloth57.py, shares its globals).
# outfit58_base.py = the shared helpers of the ep 58 costume file (copy). Helpers below named like ep 61 are copies of it.
exec(open(os.path.join(HERE, 'outfit58_base.py'), encoding='utf-8').read())

# ================================================================ helpers (ep 61 copies)
def tunic_keys(hem_y, wide=1.0, waist=0.96):
    return [(NT, NECK_R * 1.05, NECK_R), (shoulder_y - 0.020 * H, TRX * 0.95, TRX * 0.74), (chest_y, TRX * 1.04, TRX * 0.86), (WAIST, TRX * waist, TRX * waist * 0.86),
            (hip_y - 0.004 * H, TRX * 1.16 * wide, TRX * 1.04 * wide), (knee_y, TRX * 1.32 * wide, TRX * 1.20 * wide), (hem_y, TRX * 1.36 * wide, TRX * 1.24 * wide)]

def hem_wavy(hem, front=0.012, wave=0.008, ph=0.6):
    """never level: `front` metres*H higher at the front"""
    return lambda a: hem + front * H * (np.cos(a) + 1) / 2 + wave * H * np.sin(3 * a + ph)

def hem_bands(P, g, bands, cells=None):
    hh = P.T - P.g['HEM']
    for t0, t1, c in bands: P.put(P.cov(t0 * H - hh) * P.cov(hh - t1 * H), c)
    T0 = P.T; P.T = hh
    for bm, tc, cell, col, n in (cells or []):
        P.cross(bm, 0.0, tc * H, cell * H, col, rep=TAU * g.ref_r / n)
    P.T = T0
    return hh

def neck_trim(P, colour, w=0.016):
    P.put(P.cov((P.g['TOP'] - P.T) - w * H), colour)

def tunic_sleeves(base, cuffc, thread, accent=None, k=1.04, rough=0.95):
    for side in SIDES:
        def tex(Q, side=side):
            cuff = Q.cov(Q.T - (0.034 + SNUG[0]) * H)
            Q.cotton(0.0050, 0.00040)
            Q.put(cuff, cuffc); Q.cotton(0.0050, 0.00035)
            Q.seam(np.abs(Q.T - (0.036 + SNUG[0]) * H), Q.S, thread, stitch=False)
            if accent: Q.put(Q.cov(np.abs(Q.T - (0.052 + SNUG[0]) * H) - 0.0042 * H), accent)
        sleeve57(side, base, tex, k=k, rough=rough, snug=SNUG)

def interp_lin(table, a):
    a = abs(a)
    for (a0, q0), (a1, q1) in zip(table, table[1:]):
        if a0 <= a <= a1 + 1e-6: return q0 + (q1 - q0) * sm01((a - a0) / max(1e-6, a1 - a0))
    return table[-1][1]

def sm_np(x): x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)

def cute_hands(): hands()

def cord_belt(g, y, col, col2, a_knot, tails=((-0.05, 0.11), (0.09, 0.085)), r=0.0055, weights=None):
    """two twisted strands round the waist on garment g, a knot and hanging ends"""
    weights = weights or body_w
    for k, (c, ph) in enumerate(((col, 0.0), (col2, math.pi))):
        m_ = hmat('cord' + c, c, 0.85)
        pts = [(-math.pi + TAU * i / 72, y + 0.0042 * H * math.sin(TAU * i / 72 * 18 + ph)) for i in range(73)]
        cord57(f'belt{k}', m_, g, pts, r, lift=0.008, steps=2, weights=weights)
    rm = hmat('cordEnd' + col, col, 0.85)
    o = small_ball('beltknot', rm, tuple(g.pos(a_knot, y, 0.016 * H)), (0.020 * H, 0.016 * H, 0.012 * H), 'Spine'); set_weights(o, weights)
    for k, (da, dl) in enumerate(tails):
        p0 = g.pos(a_knot + da, y - 0.004 * H, 0.016 * H)
        pts = [p0 + Vector((0.003 * H * (k - 0.5), -0.034 * H * t * dl / 0.1, 0.005 * H * t)) for t in (0, 0.35, 0.7, 1.0)]
        o = tube(f'beltend{k}', rm, pts, [0.0058 * H, 0.0054 * H, 0.0050 * H, 0.0042 * H], seg=8, bones=None); set_weights(o, weights)
        o = small_ball(f'beltfray{k}', hmat('cordFray' + col2, col2, 0.9), tuple(pts[-1] + Vector((0, -0.007 * H, 0))), (0.0075 * H, 0.011 * H, 0.0075 * H), 'Spine', seg=8, rings=6); set_weights(o, weights)

# ================================================================ angel hair
def ringlet(name, material, a, q, length, R, turns, P=1.075, r_tube=None, flare=0.0):
    """one hanging golden ringlet: a helix that tapers, starting at head point (a, q), outside the head"""
    start = hair_point(a, q, P)
    out = Vector((math.sin(a), 0, math.cos(a)))
    side = Vector((math.cos(a), 0, -math.sin(a)))
    n = 34; pts = []; rad = []
    r_tube = r_tube or hx * 0.062
    ph = float(RNG.uniform(0, TAU)); sg = 1 if a >= 0 else -1
    for i in range(n):
        t = i / (n - 1); y = start.y - length * t
        base = hair_point(a, max(-0.98, min(0.98, uy_of(y))), P) if t > 0 else start
        base = Vector((base.x, y, base.z))
        # below the widest part of the head the curl hangs straight down, never tucking in toward the neck
        flat = Vector((base.x, 0, base.z - head_c[2])); want = Vector((start.x, 0, start.z - head_c[2])).length * (0.92 + flare * t)
        if flat.length < want and y < head_c[1]: base = Vector((out.x * want, y, head_c[2] + out.z * want))
        k = R * (0.35 + 0.65 * sm01(t * 4)) * (1 - 0.25 * t)
        w = sg * TAU * turns * t + ph
        pts.append(base + out * (k * (0.75 + math.cos(w))) + side * (k * math.sin(w)))
        rad.append(r_tube * (1.0 - 0.55 * t ** 2))
    return uv_tube(name, material, pts, rad, seg=7, tile=0.06, bone='Head')

def swirl(name, material, a, q, R, P=1.085, turns=1.7, r_tube=None):
    """a small flat curl lying on the hair (forehead and crown curls)"""
    c = hair_point(a, q, P); nrm = hair_normal(a, q)
    e1 = Vector((1, 0, 0)) - nrm * nrm.x; e1.normalize(); e2 = nrm.cross(e1)
    n = 26; r_tube = r_tube or hx * 0.055; pts = []; rad = []
    sg = 1 if a >= 0 else -1
    for i in range(n):
        t = i / (n - 1); w = sg * TAU * turns * t; k = R * (1 - 0.72 * t)
        pts.append(c + (e1 * math.cos(w) + e2 * math.sin(w)) * k + nrm * (0.35 * R * t))
        rad.append(r_tube * (1.0 - 0.5 * t))
    return uv_tube(name, material, pts, rad, seg=7, tile=0.06, bone='Head')

def angel_hair(cfg):
    hm, hl, hd = hair_cols('an'); mats = (hm, hl, hm, hd)
    style = cfg.get('hair', 'ringlets')
    table = [(0.0, 0.62), (0.45, 0.54), (0.95, 0.16), (1.40, -0.34), (2.2, -0.62), (math.pi, -0.70)]
    hair_cap2('hair', hm, table, P=1.05, thick=0.012)
    if style == 'ringlets':
        total = cfg.get('curls', 60)
        rows = ((0.62, 0.36, 0.95), (0.30, 0.36, 1.10), (-0.04, 0.28, 0.95))     # (start q, share of the curls, smallest |a|)
        k = 0
        for ri, (q, share, amin) in enumerate(rows):
            n = int(round(total * share))
            for i in range(n):
                t = (i + 0.5) / n
                a = -math.pi + amin * 0 + TAU * t
                a = (amin + (TAU - 2 * amin) * t); a = (a + math.pi) % TAU - math.pi
                end_y = fy(-0.80 - 0.08 * float(RNG.uniform(0, 1)) + (0.10 if abs(a) > 2.3 else 0.0))
                y0 = hair_point(a, q, 1.075).y
                ringlet(f'lockring{k}', mats[(i + ri) % 4], a, q + float(RNG.uniform(-0.05, 0.05)), max(0.25 * hy, y0 - end_y), hx * (0.085 + 0.012 * ri), 2.4 - 0.35 * ri, P=1.07 + 0.02 * (2 - ri))
                k += 1
        for i in range(16):      # crown curls
            a = -math.pi + TAU * (i + 0.5) / 16; swirl(f'lockcrown{i}', mats[i % 4], a, 0.82 if i % 2 else 0.70, hx * 0.13, P=1.07)
        for i, (a, q) in enumerate(((-0.46, 0.66), (-0.12, 0.70), (0.34, 0.64))):     # three soft forehead curls, off centre, above the brows
            swirl(f'lockfore{i}', mats[i], a, q, hx * 0.14, P=1.075, turns=1.5)
    elif style == 'curls':
        n = 170
        for i in range(n):
            q = 1 - 1.75 * (i + 0.5) / n; a = ((i * 2.399963 + math.pi) % TAU) - math.pi
            if q < interp_lin(table, a) + 0.03: continue
            small_ball(f'curl{i}', mats[i % 4], tuple(hair_point(a, q, 1.095)), (hx * 0.135,) * 3, 'Head', seg=10, rings=7)
        for i, a in enumerate((-0.55, -0.28, -0.02, 0.25, 0.52)):
            swirl(f'lockfore{i}', mats[i % 4], a, 0.60 + 0.03 * (i % 2), hx * 0.11)
    else:      # a soft bob with a side-swept fringe
        hair_cap2('bob', hm, [(0.0, 0.66), (0.55, 0.50), (0.95, -0.20), (1.40, -0.66), (math.pi, -0.74)], P=1.12, thick=0.020)
        hair_locks([(0.0, 0.62), (0.55, 0.48), (0.95, -0.22), (1.40, -0.68), (math.pi, -0.76)], 30, hx * 0.16, (hm, hl, hd), P=1.135, bend_fn=lambda a: 0.18, qe_jit=0.01)
        for i, a in enumerate((-0.55, -0.30, -0.05, 0.20)):
            lock(f'lockfr{i}', mats[i], a, 0.92, 0.50, hx * 0.18, P=1.10, bend=0.45)

def star_circlet():
    """seven tiny five-petal white star-flowers set round the head (not a ring)"""
    pm = mat('starFlower', '#FFFDF6', 0.45); b = pm.node_tree.nodes['Principled BSDF']
    b.inputs['Emission Color'].default_value = srgb('#FFFDF6'); b.inputs['Emission Strength'].default_value = 0.20
    cm = mat('starHeart', '#F2CF6B', 0.5)
    R = 0.0125 * (H / 1.25)
    for i, a in enumerate((-2.55, -1.65, -0.85, 0.0, 0.85, 1.65, 2.55)):
        q = 0.70 - 0.16 * (1 - math.cos(a)) / 2
        c = hair_point(a, q, 1.20); nrm = hair_normal(a, q)
        e1 = Vector((1, 0, 0)) - nrm * nrm.x
        if e1.length < 0.2: e1 = Vector((0, 0, 1)) - nrm * nrm.z
        e1.normalize(); e2 = nrm.cross(e1)
        if e2.y < 0: e1, e2 = -e1, -e2
        verts = [c + nrm * R * 0.30]; faces = []
        seg = 8
        for p in range(5):
            th = TAU * p / 5 + math.pi / 2
            d = e1 * math.cos(th) + e2 * math.sin(th); s = nrm.cross(d)
            base = len(verts)
            outline = [(0.15, -0.14), (0.45, -0.34), (0.80, -0.34), (1.02, -0.10), (1.02, 0.10), (0.80, 0.34), (0.45, 0.34), (0.15, 0.14)]
            for u, v in outline: verts.append(c + d * (u * R) + s * (v * R) + nrm * (R * 0.22 * u))
            for j in range(seg - 1): faces.append([0, base + j, base + j + 1])
        o = mesh_obj(f'flower{i}', verts, faces, pm, smooth=True); rigid(o, 'Head')
        small_ball(f'flowerheart{i}', cm, tuple(c + nrm * R * 0.34), (R * 0.24,) * 3, 'Head', seg=10, rings=7)

def bare_feet():
    """soft round bare feet with five toe bumps (nothing to clip on rugs)"""
    sk = hmat('footSkin', COL['skin'], 0.62)
    for side, m in SIDES.items():
        shoe_blob(side, sk)
        ax = J[side + 'Foot'][0]
        for i in range(5):
            x = ax - m * limb * 0.78 + m * limb * 0.39 * i
            r = limb * (0.30 - 0.028 * i)
            z = 0.078 * H - limb * 0.045 * i * i * 0.5
            o = small_ball(f'{side}toe{i}', sk, (x, r * 0.95, z), (r, r * 0.95, r * 1.15), side + 'ToeBase', seg=10, rings=7)

# ================================================================ ANGELS (Glory and the four hosts)
def outfit_angel():
    global COAT
    cfg = SPEC['angel']
    common_skin_parts(); bv = body_bvh()
    ivory = cfg['robe']; gold, sash_c, lawn, thread = '#E2C27A', '#EBD49A', '#CFE3F5', '#D8CDB4'
    hem = ankle_y + 0.45 * (knee_y - ankle_y)
    keys = [(NT, NECK_R * 1.05, NECK_R), (shoulder_y - 0.020 * H, TRX * 0.95, TRX * 0.74), (chest_y, TRX * 1.02, TRX * 0.84), (WAIST, TRX * 0.92, TRX * 0.78),
            (hip_y - 0.004 * H, TRX * 1.08, TRX * 0.96), (knee_y, TRX * 1.20, TRX * 1.08), (hem, TRX * 1.34, TRX * 1.20)]
    robe = COAT = Loft('robe', NT + 0.002 * H, hem, keys, bvh=bv, na=88, folds=0.045, waves=(7, 10, 14), back_drop=0.0, top_fn=neck_fn(NT + 0.002 * H, 0.006),
                       hem_fn=hem_wavy(hem, 0.012, 0.007, 1.3), weights=robe_w, hang=WAIST)
    P = robe.paint(1024, 1024, ivory); P.cotton(0.0050, 0.00030)
    P.shade(1.0 + 0.030 * (vnoise(P.S * 3.0, P.T * 0.35, 0.012, 21) - 0.5))      # slub
    P.h += 0.0002 * vnoise(P.S * 3.0, P.T * 0.35, 0.012, 21)
    hh = P.T - P.g['HEM']
    sr = ((P.S + 0.020) % 0.040) - 0.020
    P.put(P.cov(star_sdf(sr, hh, 0.0, 0.034, 0.0072)), gold, 0.0007)            # gold-thread stars, 1.4 cm, 4 cm apart
    P.stitches(hh - 0.022, P.S, gold, width=0.0016)
    P.stitches(hh - 0.047, P.S, gold, width=0.0012)
    hem_stitch(P, thread, at=0.008)
    for a_ in (1.55, -1.55): P.seam(np.abs(P.S - a_ * robe.ref_r), P.T, tint_hex(ivory, -0.10), stitch=False)
    robe.fold_shade(P)
    robe.mesh(P.save(NAME + 'robe', 0.92), neck=NECK_R, facing=0.02, thick=0.005)
    # round collar of pale-blue lawn
    cy1 = NT - 0.050 * H
    col = Loft('collar', NT + 0.010 * H, cy1, [(NT + 0.01 * H, NECK_R * 1.04, NECK_R * 1.02), (NT - 0.02 * H, NECK_R * 1.35, NECK_R * 1.3), (cy1, TRX * 0.74, TRX * 0.66)],
               over=[robe], lift=0.0055, na=72, rows=8, dil=1, top_fn=neck_fn(NT + 0.010 * H),
               hem_fn=lambda a: cy1 + 0.010 * H * np.abs(np.sin(a)) - 0.012 * H * np.exp(-(a / 0.35) ** 2) + 0.022 * H * np.exp(-(a / 0.09) ** 2))
    Q = col.paint(768, 128, lawn); Q.cotton(0.0046, 0.0003)
    Q.stitches(np.abs((Q.T - Q.g['HEM']) - 0.006), Q.S, '#FFFDF6', width=0.0014)
    col.mesh(Q.save(NAME + 'collar', 0.93), neck=NECK_R, facing=0.006, thick=0.003)
    for side in SIDES:
        def tex(Q, side=side):
            Q.cotton(0.0050, 0.00030)
            d0 = Q.T - SNUG[0] * H
            cuff = Q.cov(d0 - 0.020)
            Q.put(cuff, tint_hex(ivory, -0.03))
            sr = ((Q.S + 0.018) % 0.036) - 0.018
            Q.put(Q.cov(star_sdf(sr, d0, 0.0, 0.034, 0.0062)), gold, 0.0007)
            Q.stitches(d0 - 0.012, Q.S, gold, width=0.0015)
        sleeve57(side, ivory, tex, k=1.10, rough=0.92, snug=SNUG)
    # pale-gold satin sash, bow and two tails at the BACK (kept inside the folded wings)
    yw = WAIST
    sash = Loft('sash', yw + 0.018, yw - 0.018, [(yw - 0.03, 0.02, 0.02), (yw + 0.03, 0.02, 0.02)], over=[robe], lift=0.006, na=80, dil=1, drape=0, rows=5, weights=body_w)
    Q = sash.paint(768, 64, sash_c)
    Q.shade(1.0 + 0.08 * np.cos((Q.T - yw) / 0.018 * 2.2) - 0.05)
    Q.stitches(np.abs(np.abs(Q.T - yw) - 0.012), Q.S, '#F8E9BC', width=0.0009)
    sash.mesh(Q.save(NAME + 'sash', 0.45), facing=0.0, thick=0.004)
    rib = hmat('ribbon', sash_c, 0.4)
    back = sash.pos(math.pi, yw, 0.012)
    k = H / 1.25
    for sg in (-1, 1):
        loop = []
        for i in range(24):
            t = TAU * i / 24
            loop.append(back + Vector((sg * (0.030 + 0.028 * math.cos(t)) * k, (0.016 * math.sin(t) + 0.008 * (1 + math.cos(t))) * k, -0.004 - 0.006 * (1 - math.cos(t)) / 2)))
        uv_tube(f'bowloop{sg}', rib, loop, 0.008 * k, seg=8, closed=True, rt=0.0032, normals=[Vector((0, 0, 1))] * 24, weights=body_w)
        pts, ns = [], []
        for i in range(14):
            t = i / 13; y = yw - 0.012 - t * 0.155 * k
            rr = robe.radius(math.pi - sg * 0.10, y) + 0.012
            pts.append(Vector((sg * (0.012 + 0.022 * t) * k, y, robe.cz - rr))); ns.append(Vector((0, 0, -1)))
        uv_tube(f'sashtail{sg}', hmat('ribbonTail', sash_c, 0.4), pts, 0.011 * k, seg=8, rt=0.0028, normals=ns, weights=body_w)
    small_ball('bowknot', rib, tuple(back + Vector((0, 0, -0.008))), (0.016 * k, 0.014 * k, 0.010 * k), 'Spine', seg=14, rings=9)
    strip_cloth_bodies(); cute_hands()
    for side in SIDES: tint_legs_skin(side)
    bare_feet()
    angel_hair(cfg)
    if cfg.get('circlet'): star_circlet()
    INFO_EXTRA['robeHemY'] = round(float(hem), 4)

# ================================================================ MARY: cream under-dress, cornflower over-robe, veil, heather-lilac cord
def chain_stitch(P, d, along, colour, r=0.0030, step=0.0062):
    """a row of little linked loops at distance d (0 = on the line)"""
    x = ((along + step / 2) % step) - step / 2
    q = np.sqrt((x / (step * 0.62)) ** 2 + (d / r) ** 2)
    P.put(P.cov((np.abs(q - 0.72) - 0.26) * r), colour, 0.0009)

def outfit_mary():
    global COAT
    common_skin_parts(); bv = body_bvh()
    blue, cream, silver, lilac, lilac2, sky = '#6F8FB2', '#F1E6CF', '#C9CED8', '#A89CC8', '#8F82B4', '#9CC3E6'
    thread_b, thread_c = '#9fb3cb', '#e0d3b6'
    hem_robe, hem_tun = 0.110 * H, 0.050 * H
    keys_t = [(NT, NECK_R * 1.05, NECK_R), (shoulder_y - 0.020 * H, TRX * 0.95, TRX * 0.74), (chest_y, TRX * 1.02, TRX * 0.84), (WAIST, TRX * 0.90, TRX * 0.78),
              (hip_y - 0.004 * H, TRX * 1.12, TRX * 1.00), (knee_y, TRX * 1.26, TRX * 1.14), (hem_tun, TRX * 1.38, TRX * 1.26)]
    tun = Loft('tunic', NT + 0.004 * H, hem_tun, keys_t, bvh=bv, na=84, folds=0.030, waves=(6, 9, 14), back_drop=0.012 * H, top_fn=neck_fn(NT + 0.004 * H, 0.006), weights=robe_w, hang=WAIST)
    keys_r = [(NT, NECK_R * 1.06, NECK_R * 1.02), (shoulder_y - 0.020 * H, TRX * 0.97, TRX * 0.77), (chest_y, TRX * 1.06, TRX * 0.88), (WAIST, TRX * 0.90, TRX * 0.79),
              (hip_y - 0.004 * H, TRX * 1.16, TRX * 1.04), (knee_y, TRX * 1.32, TRX * 1.20), (hem_robe, TRX * 1.46, TRX * 1.34)]
    robe = COAT = Loft('robe', NT - 0.002 * H, hem_robe, keys_r, bvh=bv, over=[tun], lift=0.007, na=88, folds=0.026, waves=(4, 7, 11), back_drop=0.0,
                       top_fn=neck_fn(NT - 0.002 * H, 0.020), hem_fn=hem_wavy(hem_robe, 0.010, 0.006, 2.2), weights=robe_w, hang=WAIST)
    P = tun.paint(768, 768, cream); P.cotton(0.0050, 0.00035)
    for a_ in (1.55, -1.55): P.seam(np.abs(P.S - a_ * tun.ref_r), P.T, '#d8cbae', stitch=False)
    hem_stitch(P, '#fbf3e0', at=0.020)
    tun.fold_shade(P)
    tun.mesh(P.save(NAME + 'tunic', 0.92), neck=NECK_R, facing=0.0, thick=0.004)
    P = robe.paint(1024, 1024, blue); P.twill(0.0075, 0.0005)
    R = robe.ref_r
    for a_ in (1.55, -1.55, math.pi): P.seam(np.abs(P.S - a_ * R), P.T, thread_b, stitch=False)
    hh = P.T - P.g['HEM']
    chain_stitch(P, hh - 0.030, P.S, silver, r=0.0055, step=0.011); P.stitches(hh - 0.046, P.S, silver, width=0.0012)
    hem_stitch(P, thread_b, at=0.010)
    robe.fold_shade(P)
    Yn = np.clip((P.T - P.T.min()) / max(1e-6, P.T.max() - P.T.min()), 0, 1)
    P.shade(1.0 - (0.02 + 0.05 * (1 - Yn)) * (0.5 + 0.5 * np.sin(P.S / R * 7.0 + 2.5 * Yn + 0.6)) + 0.02 * np.exp(-((Yn - 0.72) / 0.18) ** 2))
    robe.mesh(P.save(NAME + 'robe', 0.95), neck=NECK_R, facing=0.02, thick=0.006)
    for side in SIDES:
        def tex(Q):
            cuff = Q.cov(Q.T - (0.040 + SNUG[0]) * H)
            Q.twill(0.0075, 0.0005)
            chain_stitch(Q, Q.T - (0.054 + SNUG[0]) * H, Q.S, silver, r=0.0048, step=0.010)
            Q.put(cuff, cream); Q.cotton(0.0050, 0.00035)
            Q.seam(np.abs(Q.T - (0.042 + SNUG[0]) * H), Q.S, thread_c, stitch=False)
        sleeve57(side, blue, tex, k=1.02, rough=0.95, snug=SNUG)
    cord_belt(robe, WAIST, lilac, lilac2, 1.15, tails=((-0.06, 0.085), (0.07, 0.065)), r=0.0060)
    strip_cloth_bodies(); cute_hands()
    sandals58('#E3D3B0', '#c9b48c')
    hm = hmat('hairMa', '#2e1b0e', 0.55); hl = hmat('hairMal', '#442813', 0.55)
    table = [(0.0, 0.62), (0.40, 0.56), (0.95, 0.20), (1.45, -0.30), (2.2, -0.62), (math.pi, -0.74)]
    hair_cap2('hair', hm, table, P=1.06, thick=0.015)
    for sg in (-1, 1):
        lock(f'part{sg}', hl, sg * 0.05, 0.80, 0.30, hx * 0.14, P=1.062, bend=sg * 1.0, K=10)
    ivory = '#F7F2E6'
    Q = tile_paint(1.0, 0.6, 1024, 640, ivory); Q.cotton(0.0042, 0.0003)
    U, V_ = Q.S / 1.0, 1 - Q.T / 0.6
    ph = 0.9 * np.sin(2 * math.pi * 2.0 * U + 1.3) + 0.6 * np.sin(2 * math.pi * 5.0 * U + 0.4 + 2 * V_) + 0.4 * np.sin(2 * math.pi * 9.0 * U + 3 * V_)
    fold = 0.5 + 0.5 * np.tanh(ph); amp = 0.025 + 0.07 * V_ ** 1.3
    Q.shade(1.0 - amp * (1 - fold) + 0.01)
    hemd = (1 - V_) * 0.6
    edge_u = np.minimum(U, 1 - U) * 1.0
    Q.put(Q.cov(np.abs(hemd - 0.010) - 0.0045), sky)                       # sky-blue rolled edge thread
    Q.put(Q.cov(edge_u - 0.008) * np.clip((V_ - 0.20) / 0.1, 0, 1), sky)
    Q.stitches(hemd - 0.022, U * 1.0, sky, width=0.0012)
    Q.col = np.minimum(Q.col, 0.94 * np.array([1, 1, 1]))
    ivm = Q.save(NAME + 'veil', 0.92)
    veil58('veil', ivm, ['g_robe', 'g_tunic', 'Leftsleeve57', 'Rightsleeve57'], P=1.15, open_half=1.00, y_open=0.56,
           y_hem_front=shoulder_y - 0.085 * H, y_hem_side=shoulder_y - 0.10 * H, y_hem_back=hip_y + 0.12 * H)

# ================================================================ JOSEPH: sand tunic, sleeveless open wool coat (narrow), rope belt
def outfit_joseph():
    global COAT
    common_skin_parts(); bv = body_bvh()
    sand, coatc, ochre, cream, rope, rope2 = '#D8C196', '#7A5638', '#D9962B', '#EFE3C4', '#B08A55', '#9a7646'
    hem_t = 0.105 * H
    keys_t = [(NT, NECK_R * 1.05, NECK_R), (shoulder_y - 0.020 * H, TRX * 0.96, TRX * 0.76), (chest_y, TRX * 1.02, TRX * 0.86), (WAIST, TRX * 0.90, TRX * 0.82),
              (hip_y - 0.004 * H, TRX * 0.98, TRX * 0.90), (knee_y, TRX * 1.08, TRX * 0.98), (hem_t, TRX * 1.14, TRX * 1.04)]
    tun = Loft('tunic', NT + 0.002 * H, hem_t, keys_t, bvh=bv, na=84, folds=0.028, waves=(6, 9, 14), back_drop=0.012 * H, top_fn=neck_fn(NT + 0.002 * H, 0.012),
               hem_fn=hem_wavy(hem_t, 0.008, 0.006, 0.7), weights=robe_w, hang=WAIST)
    P = tun.paint(1024, 1024, sand); P.cotton(0.0052, 0.00045)
    P.shade(1.0 + 0.05 * (vnoise(P.S * 3.0, P.T * 0.4, 0.010, 23) - 0.5))
    for a_ in (1.55, -1.55): P.seam(np.abs(P.S - a_ * tun.ref_r), P.T, '#b99f72', stitch=False)
    hh = P.T - P.g['HEM']
    P.put(P.cov(np.abs(hh - 0.040) - 0.012), '#b8965f'); P.stitches(hh - 0.040, P.S, cream)
    hem_stitch(P, cream, at=0.012)
    tun.fold_shade(P)
    tun.mesh(P.save(NAME + 'tunic', 0.92), neck=NECK_R, facing=0.0, thick=0.005)
    hem_c = knee_y - 0.010 * H
    def gap(y):
        keys = [(hem_c, 0.50), (hip_y, 0.44), (chest_y, 0.38), (NT + 0.02 * H, 0.26)]
        return float(np.interp(y, [k[0] for k in keys], [k[1] for k in keys]))
    keys_c = [(NT, NECK_R * 1.10, NECK_R * 1.06), (shoulder_y - 0.020 * H, TRX * 0.98, TRX * 0.80), (chest_y, TRX * 1.05, TRX * 0.90), (WAIST, TRX * 0.96, TRX * 0.90),
              (hip_y - 0.004 * H, TRX * 1.04, TRX * 0.97), (knee_y, TRX * 1.13, TRX * 1.04), (hem_c, TRX * 1.15, TRX * 1.06)]
    coat = COAT = Loft('coat', NT + 0.004 * H, hem_c, keys_c, bvh=bv, over=[tun], lift=0.008, na=90, folds=0.022, waves=(5, 8, 12), back_drop=0.012 * H,
                       top_fn=neck_fn(NT + 0.004 * H, 0.006), arange=lambda y: (gap(y), TAU - gap(y)), weights=robe_w, hang=chest_y, dila=1)
    P = coat.paint(1024, 1024, coatc); P.twill(0.0085, 0.0007); P.felt(0.04)
    Rr = coat.ref_r; A, Y = P.g['A'], P.T
    ys_ = np.linspace(Y.min(), Y.max(), 96)
    G = np.interp(Y, ys_, [gap(y) for y in ys_])
    edge_d = np.where(A < math.pi, (A - G), (TAU - G - A)) * Rr
    P.put(P.cov(np.abs(edge_d - 0.022) - 0.014), ochre)                       # woven ochre stripe down each front edge
    P.put(P.cov(np.abs(edge_d - 0.043) - 0.0050), cream)
    P.put(P.cov(np.abs(edge_d - 0.022) - 0.0018), cream)
    P.twill(0.0085, 0.0004)
    P.seam(np.abs(P.S - math.pi * Rr), P.T, '#5a3c24', stitch=False)
    hem_stitch(P, '#c49a6a', at=0.014)
    coat.fold_shade(P)
    coat.mesh(P.save(NAME + 'coat', 0.96), neck=NECK_R, facing=0.02, thick=0.006)
    cord_belt(tun, WAIST, rope, rope2, 0.16, tails=((-0.04, 0.12), (0.07, 0.09)), r=0.0062)
    for side in SIDES:
        def tex(Q):
            cuff = Q.cov(Q.T - (0.034 + SNUG[0]) * H)
            Q.cotton(0.0052, 0.00045)
            Q.put(cuff, '#b8965f'); Q.twill(0.0065, 0.0004)
            Q.seam(np.abs(Q.T - (0.036 + SNUG[0]) * H), Q.S, cream, stitch=False)
        sleeve57(side, sand, tex, k=1.02, rough=0.93, snug=SNUG)
    strip_cloth_bodies(); cute_hands()
    for side in SIDES: tint_legs_skin(side)
    sandals58('#6a3d22', '#4c2c18')
    hm = hmat('hairJo', '#4a2a14', 0.65); hl = hmat('hairJol', '#5f3a1c', 0.65); hd = hmat('hairJod', '#391f0e', 0.65)
    table = [(0.0, 0.62), (0.62, 0.52), (1.30, 0.02), (2.0, -0.40), (2.6, -0.62), (math.pi, -0.68)]
    hair_cap2('hair', hm, table, P=1.06, thick=0.014)
    hair_locks(table, 40, hx * 0.15, (hm, hl, hd), bend_fn=lambda a: 0.45, flick_fn=lambda a: 0.02, curl_fn=lambda a: 0.002 * H, pref='lock')
    for i, a in enumerate((-0.50, -0.20, 0.10, 0.40)):
        lock(f'quiff{i}', [hm, hl, hd, hm][i], a, 0.92, 0.56, hx * 0.17, P=1.10, bend=0.40)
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

# ================================================================ AMA: coral felted tunic, sheepskin vest, sky-blue scarf, braids with yellow bows
def outfit_ama():
    global COAT
    common_skin_parts(); bv = body_bvh()
    coral, cream, teal, suede, fleece, sky, yellow, rose, sand = '#E9846B', '#F3EBDC', '#2FA7A0', '#E2CDAA', '#F6F1E6', '#7FB8E0', '#F2C14E', '#D0607A', '#C69A66'
    hem = knee_y - 0.006 * H
    g = COAT = Loft('tunic', NT + 0.004 * H, hem, tunic_keys(hem), bvh=bv, na=84, folds=0.030, waves=(6, 9, 14), back_drop=0.0,
                    top_fn=neck_fn(NT + 0.004 * H, 0.006), hem_fn=hem_wavy(hem, 0.012, 0.009, 0.6), weights=robe_w, hang=WAIST)
    P = g.paint(1024, 768, coral); P.felt(0.07); P.cotton(0.0048, 0.00025)
    hem_bands(P, g, [(0.016, 0.052, cream)], [(ZIG, 0.034, 0.0046, teal, 24)])
    neck_trim(P, cream, 0.016)
    for a_ in (1.55, -1.55): P.seam(np.abs(P.S - a_ * g.ref_r), P.T, '#cc6a53', stitch=False)
    hem_stitch(P, '#fbe3d8', at=0.008)
    g.fold_shade(P)
    g.mesh(P.save(NAME + 'tunic', 0.94), neck=NECK_R, facing=0.0, thick=0.004)
    # sheepskin vest: smooth suede outside, fleece rolls at every edge; short to the hip, loose smooth front
    yv = NT - 0.026 * H; yvh = hip_y + 0.004 * H
    vk = [(yv, NECK_R * 1.12, NECK_R * 1.08), (chest_y, TRX * 0.98, TRX * 0.86), (WAIST, TRX * 1.02, TRX * 0.88), (yvh, TRX * 1.14, TRX * 1.00)]
    def vgap(y): return float(np.interp(y, [yvh, chest_y, yv], [0.34, 0.30, 0.55]))
    vest = Loft('vest', yv, yvh, vk, over=[g], lift=0.008, na=72, folds=0.008, waves=(4, 7, 11), rows=22, dil=2,
                top_fn=lambda a: yv - 0.050 * H * np.sin(a) ** 2 * (1 - 0.35 * np.cos(a) ** 2) - 0.010 * H * np.cos(a),
                hem_fn=lambda a: yvh - 0.008 * H * np.cos(a), arange=lambda y: (vgap(y), TAU - vgap(y)), weights=body_w)
    Q = vest.paint(768, 384, suede); Q.leather()
    for a_ in (1.5, TAU - 1.5, math.pi): Q.seam(np.abs(Q.S - a_ * vest.ref_r), Q.T, '#f8ecd2', stitch=True)
    vest.fold_shade(Q)
    vest.mesh(Q.save(NAME + 'vest', 0.95), neck=None, facing=0.02, thick=0.006)
    def edge(fn, n=40): return [fn(i / n) for i in range(n + 1)]
    fr = 0.0085 * H
    fur57('vesthem', edge(lambda t: vest.pos(vgap(yvh) + (TAU - 2 * vgap(yvh)) * t, vest.yhem(vgap(yvh) + (TAU - 2 * vgap(yvh)) * t), 0.002), 90), fr, fleece, weights=body_w, seg=10)
    fur57('vesttop', edge(lambda t: vest.pos(vgap(yv) + (TAU - 2 * vgap(yv)) * t, vest.ytop(vgap(yv) + (TAU - 2 * vgap(yv)) * t), 0.002), 90), fr, fleece, weights=body_w, seg=10)
    for sg in (-1, 1):
        pts = []
        for i in range(31):
            t = i / 30; y = yvh + (yv - 0.012 * H - yvh) * t
            pts.append(vest.pos(sg * vgap(y), y, 0.002))
        fur57(f'vestfront{sg}', pts, fr, fleece, weights=body_w, seg=10)
    tunic_sleeves(coral, cream, '#cc6a53', accent=teal)
    def tt(Q):
        Q.rib(TAU * Q.r_ref / 34, 0.0009); Q.put(Q.cov(np.abs(Q.T % 0.052 - 0.026) - 0.009), rose)
    for side in SIDES: leg57(side, cream, tt, hip_y - 0.02 * H, radii_k=(1.18, 1.03, 0.92), bottom=ankle_y + 0.004 * H)
    strip_under(); cute_hands()
    sandals58(sand, '#d9bf94')
    hm, hl, hd = hair_cols('am')
    table = [(0.0, 0.66), (0.62, 0.48), (1.30, -0.10), (2.0, -0.45), (2.6, -0.64), (math.pi, -0.68)]
    hair_cap2('hair', hm, table, P=1.055)
    Qs = tile_paint(1.0, 1.0, 512, 256, sky)
    Us, Vs = Qs.S, Qs.T
    Qs.shade(1.0 - 0.05 * (0.5 + 0.5 * np.sin(Us * TAU * 11 + 3 * Vs)) * np.clip(Vs * 1.4, 0, 1))
    Qs.put(Qs.cov((np.abs((Us * 36) % 1 - 0.5) - 0.07) / 36), cream)          # cream pinstripes
    Qs.put(Qs.cov(np.abs(Vs - 0.93) - 0.030), cream)
    sc = Qs.save(NAME + 'scarf', 0.9)
    tab_s = [(0.0, 0.58), (0.62, 0.50), (1.30, 0.20), (2.0, -0.02), (2.6, -0.22), (math.pi, -0.28)]
    hair_cap2('scarf', sc, tab_s, P=1.080, thick=0.008)
    kz = head_c[2] - hz * 1.02
    for sgn in (-1, 1):
        small_ball(f'scarfknot{sgn}', sc, (sgn * hx * 0.10, fy(-0.28), kz), (hx * 0.17, hy * 0.11, hz * 0.14), 'Head', tilt=sgn * 25)
        tube(f'scarftail{sgn}', sc, [Vector((sgn * hx * 0.10, fy(-0.30), kz)), Vector((sgn * hx * 0.22, fy(-0.55), kz - hz * 0.04)), Vector((sgn * hx * 0.30, fy(-0.82), kz + hz * 0.02))],
             [hx * 0.075, hx * 0.085, hx * 0.060], seg=8, bones=('Head',))
    bow = hmat('bowAm', yellow, 0.5)
    def w_(p):
        k = sm01((p.y - (neck_y - 0.03 * H)) / (0.12 * H))
        return {'Head': k, 'Spine2': 1 - k}
    for sg in (-1, 1):
        ye = neck_y - 0.130 * H
        end = g.pos(sg * 0.98, ye, 0.034 * H)
        way = [Vector((sg * hx * 0.90, fy(-0.22), head_c[2] - hz * 0.14)), Vector((sg * hx * 1.06, fy(-0.72), head_c[2] + hz * 0.02)),
               Vector((sg * shoulder_x * 1.10, neck_y - 0.030 * H, max(torso_rx * 0.86, end.z - 0.02 * H))), end]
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
        make_bow(f'bow{sg}', bow, end.x, end.y - hx * 0.11, end.z + hx * 0.15, 0.80, bone='Spine2')

# ================================================================ TEO: mustard tunic, little fleece capelet with red cord and pom-poms, bare legs
def outfit_teo():
    global COAT
    common_skin_parts(); bv = body_bvh()
    mustard, cream, fleece, red, sand = '#F2C14E', '#FBF1DA', '#F3EBDC', '#C9393C', '#C69A66'
    hem = knee_y + 0.004 * H
    g = COAT = Loft('tunic', NT + 0.004 * H, hem, tunic_keys(hem, wide=1.0, waist=1.06), bvh=bv, na=84, folds=0.034, waves=(5, 8, 12), back_drop=0.0,
                    top_fn=neck_fn(NT + 0.004 * H, 0.006), hem_fn=hem_wavy(hem, 0.012, 0.010, 3.1), weights=robe_w, hang=WAIST)
    P = g.paint(1024, 768, mustard); P.felt(0.05); P.cotton(0.0052, 0.00038)
    neck_trim(P, cream, 0.022)
    for a_ in (1.55, -1.55): P.seam(np.abs(P.S - a_ * g.ref_r), P.T, '#d9a62f', stitch=False)
    hh = P.T - P.g['HEM']; P.stitches(hh - 0.016, P.S, cream, width=0.0016)
    hem_stitch(P, cream, at=0.008)
    g.fold_shade(P)
    g.mesh(P.save(NAME + 'tunic', 0.94), neck=NECK_R, facing=0.0, thick=0.004)
    # capelet: round, to mid-back, fleece
    yc0, yc1 = NT + 0.004 * H, chest_y - 0.055 * H
    ck = [(yc0, NECK_R * 1.12, NECK_R * 1.10), (shoulder_y - 0.015 * H, TRX * 1.20, TRX * 0.96), (chest_y, TRX * 1.36, TRX * 1.04), (yc1, TRX * 1.42, TRX * 1.10)]
    def cgap(y): return float(np.interp(y, [yc1, yc0], [0.52, 0.10]))
    cape = Loft('capelet', yc0, yc1, ck, over=[g], lift=0.012, na=72, folds=0.020, waves=(5, 8, 11), rows=14, dil=2, top_fn=neck_fn(yc0, 0.006),
                hem_fn=lambda a: yc1 + 0.030 * H * np.sin(a) ** 2 + 0.018 * H * np.cos(a), arange=lambda y: (cgap(y), TAU - cgap(y)), weights=body_w)
    Q = cape.paint(768, 384, fleece); Q.fur()
    cape.fold_shade(Q)
    cape.mesh(Q.save(NAME + 'capelet', 0.98), neck=NECK_R, facing=0.02, thick=0.007)
    rim = []
    for i in range(70):
        t = i / 69; a = 0.52 + (TAU - 1.04) * t
        rim.append(cape.pos(a, cape.yhem(a), 0.001))
    fur57('caperim', rim, 0.010 * H, fleece, weights=body_w, seg=10)
    # the hood lies flat behind, a soft rounded fold below the nape
    hr = []
    for i in range(25):
        t = i / 24; a = math.pi - 1.05 + 2.10 * t
        y = NT - 0.012 * H - 0.085 * H * math.sin(math.pi * t) ** 1.2
        hr.append(cape.pos(a, y, 0.010 * H))
    fur57('hoodfold', hr, 0.020 * H, fleece, weights=lambda p: {'Spine2': 1.0}, seg=12, flat=0.6)
    fur57('hoodneck', [cape.pos(math.pi - 1.05 + 2.10 * i / 20, NT - 0.006 * H, 0.006 * H) for i in range(21)], 0.014 * H, fleece, weights=lambda p: {'Spine2': 1.0}, seg=10, flat=0.7)
    # red cord tied at the throat, two pom-poms
    cm_ = hmat('capeCord', red, 0.8)
    knot = cape.pos(0.0, NT - 0.022 * H, 0.012 * H)
    o = small_ball('capeknot', cm_, tuple(knot), (0.012 * H, 0.010 * H, 0.009 * H), 'Spine2')
    for sg in (-1, 1):
        o = tube(f'capecordring{sg}', cm_, [cape.pos(sg * a, NT - 0.018 * H, 0.006 * H) for a in (0.02, 0.35, 0.75)], 0.0050 * H, seg=6, bones=('Spine2',))
        end = g.pos(sg * 0.22, NT - 0.085 * H - 0.012 * H * (sg > 0), 0.040 * H)
        tube(f'capecord{sg}', cm_, [knot, knot.lerp(end, 0.5) + Vector((sg * 0.006 * H, 0, 0.006 * H)), end], 0.0050 * H, seg=6, bones=('Spine2',))
        fur57(f'pom{sg}', [end + Vector((0, 0.004 * H, 0)), end + Vector((0, -0.012 * H, 0))], 0.0165 * H, red, bone='Spine2', seg=12)
    tunic_sleeves(mustard, cream, '#d9a62f', k=1.06)
    strip_cloth_bodies(); cute_hands()
    for side in SIDES: tint_legs_skin(side)
    sandals58(sand, '#d9bf94')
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

# ================================================================ GRANDPA: oatmeal long tunic, striped open mantle, cream wrap cap, rope belt
def outfit_grandpa():
    global COAT
    common_skin_parts(); bv = body_bvh()
    oat, brown, cream, cap_c, stripe, rope, rope2 = '#DCCFB4', '#8A6446', '#EFE4CC', '#F2EAD8', '#5E7FA8', '#B08A55', '#97754a'
    hem = ankle_y + 0.50 * (knee_y - ankle_y)
    keys_t = [(NT, NECK_R * 1.05, NECK_R), (shoulder_y - 0.020 * H, TRX * 0.94, TRX * 0.74), (chest_y, TRX * 1.00, TRX * 0.88), (WAIST, TRX * 0.94, TRX * 0.90),
              (hip_y - 0.004 * H, TRX * 0.92, TRX * 0.90), (knee_y, TRX * 1.00, TRX * 0.96), (hem, TRX * 1.08, TRX * 1.02)]
    tun = Loft('tunic', NT + 0.002 * H, hem, keys_t, bvh=bv, na=84, folds=0.018, waves=(6, 9, 14), back_drop=0.0, top_fn=neck_fn(NT + 0.002 * H, 0.010),
               hem_fn=hem_wavy(hem, 0.010, 0.006, 1.9), weights=robe_w, hang=WAIST)
    P = tun.paint(1024, 1024, oat); P.cotton(0.0054, 0.00048)
    P.shade(1.0 + 0.07 * (vnoise(P.S * 3.0, P.T * 0.4, 0.010, 27) - 0.5))
    for a_ in (1.55, -1.55): P.seam(np.abs(P.S - a_ * tun.ref_r), P.T, '#b9a883', stitch=False)
    hh = P.T - P.g['HEM']; P.stitches(hh - 0.030, P.S, '#8A6446', width=0.0016)
    hem_stitch(P, '#a8946c', at=0.012)
    neck_trim(P, '#c4ae85', 0.016)
    tun.fold_shade(P)
    tun.mesh(P.save(NAME + 'tunic', 0.94), neck=NECK_R, facing=0.0, thick=0.005)
    hem_c = knee_y + 0.030 * H
    def gap(y):
        keys = [(hem_c, 0.62), (WAIST, 0.55), (chest_y, 0.45), (NT + 0.02 * H, 0.30)]
        return float(np.interp(y, [k[0] for k in keys], [k[1] for k in keys]))
    keys_c = [(NT, NECK_R * 1.12, NECK_R * 1.08), (shoulder_y - 0.020 * H, TRX * 1.02, TRX * 0.82), (chest_y, TRX * 1.08, TRX * 0.94), (WAIST, TRX * 1.02, TRX * 0.98),
              (hip_y - 0.004 * H, TRX * 0.94, TRX * 0.94), (hem_c, TRX * 1.04, TRX * 1.02)]
    man = COAT = Loft('abaya', NT + 0.004 * H, hem_c, keys_c, bvh=bv, over=[tun], lift=0.006, na=90, folds=0.014, waves=(5, 8, 12), back_drop=0.012 * H,
                      top_fn=neck_fn(NT + 0.004 * H, 0.006), arange=lambda y: (gap(y), TAU - gap(y)), weights=robe_w, hang=chest_y, dila=1)
    P = man.paint(1024, 1024, cream); P.twill(0.0085, 0.0007); P.felt(0.05)
    Rr = man.ref_r
    n_ = max(8, int(round(TAU * Rr / 0.180)))          # broad vertical stripes, about 9 cm each
    per = TAU * Rr / n_
    P.put((((P.S + per * 0.25) % per) < per * 0.5).astype(float), brown)
    P.put(P.cov(np.abs(((P.S + per * 0.25) % per) - per * 0.5) - 0.004), '#c9a66a')
    P.twill(0.0085, 0.0004)
    hem_stitch(P, '#5a3c24', at=0.012)
    man.fold_shade(P)
    man.mesh(P.save(NAME + 'abaya', 0.97), neck=NECK_R, facing=0.02, thick=0.006)
    cord_belt(tun, WAIST, rope, rope2, 0.14, tails=((-0.04, 0.12), (0.07, 0.09)), r=0.0062)
    for side in SIDES:
        def tex(Q, side=side):
            cuff = Q.cov(Q.T - (0.034 + SNUG[0]) * H)
            Q.cotton(0.0054, 0.00048)
            Q.put(cuff, '#c4ae85'); Q.cotton(0.0050, 0.00040)
            Q.seam(np.abs(Q.T - (0.036 + SNUG[0]) * H), Q.S, '#8a7650', stitch=False)
        sleeve57(side, oat, tex, k=1.04, rough=0.95, snug=SNUG)
    strip_cloth_bodies(); cute_hands()
    for side in SIDES: tint_legs_skin(side)
    sandals58('#7A5236', '#4a3022')
    hm, hl, hd = hair_cols('gp')
    table = [(0.0, 0.70), (0.62, 0.52), (1.30, 0.10), (2.0, -0.20), (2.6, -0.46), (math.pi, -0.54)]
    hair_cap2('hair', hm, table, P=1.045, thick=0.012)
    for sg in (-1, 1):
        lock(f'lockb{sg}', hd, sg * 1.20, 0.45, -0.18, hx * 0.13, P=1.06, bend=sg * 0.20, K=8)
    # soft cream wrap cap close to the skull, thin blue stripe, no hanging tails
    Qs = tile_paint(1.0, 1.0, 512, 256, cap_c)
    Us, Vs = Qs.S, Qs.T
    Qs.shade(1.0 - 0.07 * (0.5 + 0.5 * np.sin(TAU * (Vs * 7 + 0.6 * np.sin(TAU * Us * 2)))))
    Qs.put(Qs.cov(np.abs(Vs - 0.82) - 0.030), stripe)
    cm_ = Qs.save(NAME + 'cap', 0.95)
    ctab = [(0.0, 0.66), (0.62, 0.56), (1.30, 0.34), (2.0, 0.06), (2.6, -0.14), (math.pi, -0.20)]
    hair_cap2('cap', cm_, ctab, P=1.10, thick=0.012)
    roll = [hair_point(-math.pi + TAU * i / 60, interp_line(ctab, -math.pi + TAU * i / 60), 1.11) for i in range(60)]
    uv_tube('caproll', cm_, roll, hy * 0.055, seg=10, closed=True, bone='Head')
    mm = hmat('moustache', '#f2f3f6', 0.9); mm2 = hmat('moustacheD', '#dfe2ea', 0.9)
    for sg in (-1, 1):
        for i in range(8):
            t = i / 7
            x = sg * (0.020 + 0.270 * t) * hy
            y = fy(-0.480 - 0.030 * t * t)
            r = (hy * (0.085 - 0.030 * t), hy * (0.062 - 0.020 * t), 0.0115 * H * (1 - 0.30 * t))
            small_ball(f'moust{sg}_{i}', (mm, mm2)[i % 2], (x, y, surface_z(x, y, 0.0012 * H)), r, 'Head', seg=12, rings=8, tilt=sg * (-8 - 16 * t))

# ================================================================
INFO_EXTRA['handLeft'] = [round(x, 4) for x in J['LeftHand']]; INFO_EXTRA['footLeft'] = [round(x, 4) for x in J['LeftFoot']]; INFO_EXTRA['headCentre'] = [round(x, 4) for x in head_c]
INFO_EXTRA['headRadii'] = [round(x, 4) for x in head_r]
INFO_EXTRA['armLength'] = round((Vector(J['LeftForeArm']) - Vector(J['LeftArm'])).length + (Vector(J['LeftHand']) - Vector(J['LeftForeArm'])).length, 4)

{'angel': outfit_angel, 'mary': outfit_mary, 'joseph': outfit_joseph, 'ama': outfit_ama, 'teo': outfit_teo, 'grandpa': outfit_grandpa}[SPEC['outfit66']]()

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
