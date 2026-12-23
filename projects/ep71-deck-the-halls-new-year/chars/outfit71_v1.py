# outfit71.py: ep 71 "Deck the Halls (New Year Edition)" costumes and hair (exec'd by build_cartoon.py after cloth57.py, shares its globals).
# Garment helpers: outfit58_base.py (copy). kid_w, tri and merge_small are copies from ep 65 / 66.
exec(open(os.path.join(HERE, 'outfit58_base.py'), encoding='utf-8').read())

def drop(*names):
    for n in names:
        o = OBJ(n)
        if o: bpy.data.objects.remove(o, do_unlink=True)

def kid_w(p):
    """short dresses and jumpers: hips above, then the thighs only (never the shins)"""
    if p.y >= hip_y + 0.05 * H: return body_w(p)
    s = sm01((hip_y + 0.05 * H - p.y) / (0.13 * H)) * 0.92
    wl = sm01(0.5 + p.x / (torso_rx * 1.0))
    return {'Hips': 1 - s, 'LeftUpLeg': s * wl, 'RightUpLeg': s * (1 - wl)}

def tri(x): return 1.0 - 4.0 * np.abs((x % 1.0) - 0.5)
def interp_lin(table, a):
    a = abs(a)
    for (a0, q0), (a1, q1) in zip(table, table[1:]):
        if a0 <= a <= a1 + 1e-6: return q0 + (q1 - q0) * sm01((a - a0) / max(1e-6, a1 - a0))
    return table[-1][1]

def under(*keep):
    for n in ('top', 'hips', 'Leftleg', 'Rightleg', 'Leftsleeve', 'Rightsleeve'):
        if n not in keep: drop(n)

def legs(col, kind, k=(1.12, 0.98, 0.84), turnup=None):
    for side in SIDES:
        def tt(Q):
            if kind == 'cord': Q.cord(0.0080, 0.0010)
            elif kind == 'rib': Q.rib(TAU * Q.r_ref / 30, 0.0009)
            else: Q.twill()
        leg57(side, col, tt, hip_y + 0.004 * H, radii_k=k, turnup=turnup)

def jumper(name, col, hem_y, flare, waist=1.05, folds=0.03, paint=None, sleeve_paint=None, over=(), lift=0.006, arange=None, hem_fn=None, weights=None, k=1.03, sleeves=True, top=None):
    bv = body_bvh(); top = NT if top is None else top
    keys = [(top, NECK_R * 1.08, NECK_R * 1.02), (shoulder_y - 0.020 * H, TRX * 0.97, TRX * 0.77), (chest_y, TRX * 1.05, TRX * 0.93),
            (WAIST, TRX * waist, TRX * waist * 0.92), (hip_y - 0.004 * H, TRX * (waist + (flare - 1) * 0.45), TRX * (waist * 0.92 + (flare - 1) * 0.40)), (hem_y, TRX * flare, TRX * flare * 0.92)]
    g = Loft(name, top, hem_y, keys, bvh=bv, over=list(over), lift=lift, na=80, folds=folds, waves=(6, 9, 13), back_drop=0.006 * H, top_fn=neck_fn(top), weights=weights or kid_w, hang=WAIST, drape=0.6, dil=3, arange=arange, hem_fn=hem_fn)
    P = g.paint(1024, 768, col); P.knit(TAU * g.ref_r / 104, 0.0098, 0.0013)
    if paint: paint(g, P)
    for a_ in (1.6, -1.6): P.seam(np.abs(P.S - a_ * g.ref_r), P.T, tint_hex(col, -0.22), stitch=False)
    g.fold_shade(P)
    g.mesh(P.save(NAME + name, 0.95), neck=NECK_R, facing=0.03, thick=0.005)
    if sleeves:
        for side in SIDES:
            def tex(Q):
                Q.knit(TAU * Q.r_ref / 24, 0.0098, 0.0013)
                if sleeve_paint: sleeve_paint(Q)
            sleeve57(side, col, tex, k=k, rough=0.95, wrist_k=1.18, snug=SNUG)
    return g

def tartan(w, h, rw, rh, base='#B3262E', dark='#1F4A3C', line='#F0C64A', cell=0.04):
    P = tile_paint(w, h, rw, rh, base)
    for c in (P.S, P.T):
        P.col = P.col * (1 - 0.55 * P.cov(np.abs((c % cell) - cell * 0.5) - cell * 0.17)[..., None]) + hexs(dark) * 0.55 * P.cov(np.abs((c % cell) - cell * 0.5) - cell * 0.17)[..., None]
        P.put(P.cov(np.abs(((c + cell * 0.5) % cell) - cell * 0.5) - 0.0011), line)
    P.twill(0.005, 0.0003)
    return P

# ================================================================ WREN: berry-red cable dress to mid-thigh, cream tights, brown boots, mustard scarf, copper bob with a blunt fringe
def outfit_wren():
    common_skin_parts()
    red, cream, mustard = '#B3203A', '#F7EEDC', '#E0A526'
    def paint(g, P):
        hh = P.T - P.g['HEM']
        P.put(P.cov(np.abs(hh - 0.026 * H) - 0.011 * H), cream)
        per = TAU * g.ref_r / 22
        P.put(P.cov(np.abs(hh - 0.026 * H - 0.005 * H * tri(P.S / per)) - 0.0020 * H), red, 0.0004)
        for s in (-0.055 * H, 0.055 * H): P.cable(s, width=0.026, period=0.052, depth=0.003)
        hem_stitch(P, '#f6d7c8', at=0.008)
    def cuff(Q):
        Q.put(Q.cov(np.abs(Q.T - 0.022 * H) - 0.0065 * H), cream)
    g = jumper('dress', red, knee_y + 0.022 * H, 1.46, waist=1.0, folds=0.050, paint=paint, sleeve_paint=cuff)
    under(); legs(cream, 'rib')
    boots57('#8A5A36', high=0.094, sole_c='#4a3022', roll='#C9A070')
    hands()
    S = tile_paint(0.12, 0.06, 256, 128, mustard); S.knit(0.012, 0.010); sm_ = S.save(NAME + 'scarf', 0.95)
    neck_wrap('scarfring', sm_, 0.024 * H)
    for k, (a, y1) in enumerate(((0.62, 0.115), (0.86, 0.085))):
        scarf_end(f'scarfend{k}', sm_, g, [(a - 0.24, NT - 0.012 * H), (a - 0.06, chest_y - 0.004 * H), (a, NT - y1 * H - 0.02 * H)], 0.020 * H, 0.0062 * H, lift=0.015 + 0.004 * k, fringe='#f0c45c')
    hm, hl, hd = hair_cols('wr')
    table = [(0.0, 0.50), (0.55, 0.47), (0.86, 0.10), (1.10, -0.42), (1.45, -0.74), (math.pi, -0.80)]
    hair_cap2('hair', hm, [(0.0, 0.60), (0.55, 0.55), (0.95, 0.10), (1.40, -0.40), (2.2, -0.62), (math.pi, -0.68)], P=1.05, thick=0.012)
    hair_cap2('bob', hm, table, P=1.115, thick=0.022)
    hair_locks([(0.0, 0.62), (0.70, 0.40), (0.92, -0.10), (1.12, -0.52), (1.45, -0.80), (math.pi, -0.86)], 40, hx * 0.17, (hm, hl, hd), P=1.135, bend_fn=lambda a: 0.05 * math.sin(a * 3), qe_jit=0.012)
    for i in range(11):      # the blunt fringe: straight locks ending on one line above the brows
        a = -0.62 + 1.24 * i / 10
        lock(f'fringe{i}', (hm, hl, hd)[i % 3], a * 0.72, 0.93, 0.44 - 0.02 * abs(a), hx * 0.15, P=1.125, bend=a * 0.10, taper=0.35)

# ================================================================ OTTO: teal jumper with one snowflake band, charcoal cords, red boots, orange-and-white scarf, high round coils
FLAKE = ["#..#..#", ".#.#.#.", "..###..", "#######", "..###..", ".#.#.#.", "#..#..#"]
def outfit_otto():
    common_skin_parts()
    teal, white = '#1F8C8A', '#F6F4EE'
    def paint(g, P):
        n = 12; T0 = P.T; mid = chest_y - 0.075 * H; bot = float(np.min(P.T)); del bot
        P.cross(FLAKE, 0.0, mid, 0.0066 * H, white, rep=TAU * g.ref_r / n)
        for d in (-0.036, 0.036): P.put(P.cov(np.abs(P.T - mid - d * H) - 0.0030 * H), white)
        hh = P.T - P.g['HEM']; P.rib(TAU * g.ref_r / 60, 0.0016, mask=P.cov(hh - 0.030 * H)); P.T = T0
    def cuff(Q): Q.rib(TAU * Q.r_ref / 20, 0.0014, mask=Q.cov(Q.T - 0.034 * H))
    g = jumper('jumper', teal, hip_y - 0.045 * H, 1.20, waist=1.13, folds=0.016, paint=paint, sleeve_paint=cuff, k=1.07)
    under('hips'); legs('#4A4E57', 'cord', k=(1.22, 1.06, 0.98))
    boots57('#C2303A', high=0.092, sole_c='#5b1d22', roll='#EFE6D6')
    hands()
    st = knit_tile('#EF8A2B', 'knit', size=0.08, cw=0.010, ch=0.010, stripes=[(0.0, 0.5, '#FBF6EA')])
    neck_wrap('scarfring', st, 0.027 * H, twist=1, tile=0.08)
    k0 = g.pos(0.42, NT - 0.030 * H, 0.020 * H)
    o = small_ball('scarfknot', st, tuple(k0), (0.026 * H, 0.022 * H, 0.018 * H), 'Spine2', tilt=-20, seg=16, rings=10)
    scarf_end('scarfend', st, g, [(0.42, NT - 0.030 * H), (0.52, NT - 0.060 * H), (0.56, NT - 0.085 * H)], 0.020 * H, 0.007 * H, lift=0.016, tile=0.08)
    hm, hl, hd = hair_cols('ot')
    table = [(0.0, 0.58), (0.62, 0.52), (1.25, 0.14), (1.7, -0.12), (2.4, -0.44), (math.pi, -0.52)]
    hair_cap2('hair', hm, table, P=1.07, thick=0.014)
    n = 300
    for i in range(n):
        q = 1 - 1.70 * (i + 0.5) / n; a = ((i * 2.399963 + math.pi) % TAU) - math.pi
        if q < interp_lin(table, a) + 0.03: continue
        P_ = 1.10 + 0.13 * max(0.0, q) ** 1.5
        small_ball(f'coil{i}', (hm, hl, hm, hd)[i % 4], tuple(hair_point(a, q, P_)), (hx * 0.115,) * 3, 'Head', seg=8, rings=6)

# ================================================================ POSY: sunflower pinafore over a lilac top, lilac tights, white soft boots, white knitted collar with pom-pom ties, two sprout pigtails
def outfit_posy():
    common_skin_parts()
    lilac, sun, white = '#C3A6DC', '#F6C02E', '#FBF9F3'
    def lil(g, P): pass
    def cuff(Q): Q.put(Q.cov(np.abs(Q.T - 0.022 * H) - 0.0060 * H), white)
    shirt = jumper('shirt', lilac, hip_y + 0.004 * H, 1.10, waist=1.06, folds=0.008, paint=lil, sleeve_paint=cuff, k=1.05)
    yt = chest_y + 0.030 * H; hem = knee_y + 0.012 * H
    keys = [(yt, TRX * 1.02, TRX * 0.90), (WAIST, TRX * 1.12, TRX * 1.02), (hip_y, TRX * 1.26, TRX * 1.14), (hem, TRX * 1.52, TRX * 1.38)]
    pin = Loft('pinafore', yt, hem, keys, bvh=body_bvh(), over=[shirt], lift=0.007, na=84, folds=0.045, waves=(6, 9, 13), top_fn=lambda a: yt - 0.018 * H * np.sin(a) ** 2, weights=kid_w, hang=WAIST, drape=0.6, dil=3)
    P = pin.paint(1024, 768, sun); P.cord(0.0085, 0.0010)
    hh = P.T - P.g['HEM']
    for s in range(9):       # little white daisies round the hem
        P.disc((s - 4) * TAU * pin.ref_r / 9, float(np.median(P.g['HEM'])) + 0.040 * H, 0.012 * H, 0.012 * H, white); P.disc((s - 4) * TAU * pin.ref_r / 9, float(np.median(P.g['HEM'])) + 0.040 * H, 0.0045 * H, 0.0045 * H, '#F08A2E')
    hem_stitch(P, '#fff3c4', at=0.009); del hh
    pin.fold_shade(P); pin.mesh(P.save(NAME + 'pinafore', 0.94), neck=None, facing=0.02, thick=0.005)
    stp = hmat('strap', sun, 0.9)
    for sg in (-1, 1):
        for back in (False, True):
            A0 = sg * 0.62 if not back else sg * (math.pi - 0.62)
            scarf_end(f'strap{sg}{int(back)}', stp, shirt, [(A0, yt - 0.012 * H), (A0 * (0.98 if not back else 1.0), shoulder_y - 0.010 * H), (sg * (1.10 if not back else 2.0), NT - 0.022 * H)], 0.014 * H, 0.0040 * H, lift=0.006)
        if True:
            b = shirt.pos(sg * 0.62, yt - 0.020 * H, 0.016 * H); o = small_ball(f'strapbtn{sg}', hmat('pinBtn', '#ffffff', 0.4), tuple(b), (0.011 * H, 0.011 * H, 0.006 * H), 'Spine2', seg=12, rings=8)
    under(); legs(lilac, 'rib')
    boots57('#F4F1EA', high=0.098, sole_c='#cfc6b8', fur='#FFFFFF')
    hands()
    C_ = knit_tile(white, 'knit', size=0.08, cw=0.010, ch=0.010)
    neck_wrap('collar', C_, 0.027 * H, tile=0.08)
    cm_ = hmat('collarCord', white, 0.9); knot = shirt.pos(0.0, NT - 0.030 * H, 0.024 * H)
    small_ball('collarknot', cm_, tuple(knot), (0.012 * H, 0.010 * H, 0.009 * H), 'Spine2')
    for sg in (-1, 1):
        end = shirt.pos(sg * 0.20, NT - (0.082 + 0.010 * (sg > 0)) * H, 0.032 * H)
        tube(f'collarcord{sg}', cm_, [knot, knot.lerp(end, 0.5) + Vector((sg * 0.006 * H, 0, 0.006 * H)), end], 0.0046 * H, seg=6, bones=('Spine2',))
        fur57(f'pom{sg}', [end + Vector((0, 0.004 * H, 0)), end + Vector((0, -0.012 * H, 0))], 0.0165 * H, white, bone='Spine2', seg=12)
    hm, hl, hd = hair_cols('po')
    table = [(0.0, 0.64), (0.62, 0.52), (1.25, 0.02), (1.9, -0.36), (2.6, -0.58), (math.pi, -0.62)]
    hair_cap2('hair', hm, table, P=1.045, thick=0.012)
    hair_locks([(0.0, 0.60), (0.62, 0.48), (1.25, -0.04), (1.9, -0.42), (2.6, -0.62), (math.pi, -0.66)], 34, hx * 0.17, (hm, hl, hd), P=1.065, bend_fn=lambda a: 0.10 * math.sin(a * 2), qe_jit=0.03)
    for i, a in enumerate((-0.30, -0.10, 0.12, 0.32)): lock(f'wisp{i}', (hm, hl, hd)[i % 3], a * 0.5, 0.90, 0.50 + 0.03 * (i % 2), hx * 0.13, P=1.085, bend=0.18 - 0.1 * i)
    for sg in (-1, 1):       # two tiny sprouts, wide enough apart for the party hat to sit between them
        base = hair_point(sg * 1.45, 0.62, 1.06); ax = Vector((sg * 0.80, 0.62, 0.05)).normalized()
        small_ball(f'band{sg}', hmat('sproutBand', '#EE6FA0', 0.6), tuple(base + ax * hx * 0.05), (hx * 0.115, hx * 0.085, hx * 0.115), 'Head', seg=14, rings=9)
        for k in range(9):
            an = TAU * k / 9; side_ = ax.cross(Vector((0, 0, 1))).normalized(); up_ = ax.cross(side_)
            f = (side_ * math.cos(an) + up_ * math.sin(an)) * (0.0 if k == 8 else 1.0)
            p0 = base + ax * hx * 0.06; p1 = p0 + ax * hx * 0.22 + f * hx * 0.10; p2 = p0 + ax * hx * 0.40 + f * hx * 0.21 + Vector((0, -hx * 0.05, 0))
            tube(f'sprout{sg}_{k}', (hm, hl, hd)[k % 3], [p0, p1, p2], [hx * 0.055, hx * 0.075, hx * 0.018], seg=8, bones=('Head',))

# ================================================================ GRANDPA GUS: cream shirt, open forest-green cardigan, grey trousers, brown shoes, tartan scarf, silver swept-back hair, bushy moustache
def outfit_gus():
    common_skin_parts()
    green, cream = '#2F6B4A', '#F6EDD8'
    bv = body_bvh()
    keys = [(NT, NECK_R * 1.06, NECK_R), (shoulder_y - 0.020 * H, TRX * 0.94, TRX * 0.74), (chest_y, TRX * 1.00, TRX * 0.90), (WAIST, TRX * 1.02, TRX * 1.02), (hip_y - 0.02 * H, TRX * 1.02, TRX * 0.98)]
    sh = Loft('shirt', NT + 0.002 * H, hip_y - 0.02 * H, keys, bvh=bv, na=76, folds=0.008, waves=(5, 8, 12), top_fn=neck_fn(NT + 0.002 * H, 0.010), weights=kid_w, hang=WAIST)
    P = sh.paint(768, 768, cream); P.cotton(); P.vline(0.0, '#d8c9a4', stitch=True)
    for k in range(6): P.disc(0.0, NT - (0.05 + 0.052 * k) * H, 0.0065 * H, 0.0065 * H, '#ffffff')
    sh.fold_shade(P); sh.mesh(P.save(NAME + 'shirt', 0.92), neck=NECK_R, facing=0.0, thick=0.003)
    hem = hip_y - 0.050 * H
    def gap(y): return float(np.interp(y, [hem, WAIST, chest_y, NT], [0.46, 0.40, 0.34, 0.24]))
    def paint(g, P):
        hh = P.T - P.g['HEM']; P.rib(TAU * g.ref_r / 64, 0.0016, mask=P.cov(hh - 0.030 * H))
        A = P.g['A']; gy_ = np.linspace(P.T.min(), P.T.max(), 64); G = np.interp(P.T, gy_, [gap(y) for y in gy_])
        edge = np.where(A < math.pi, (A - G), (TAU - G - A)) * g.ref_r
        P.put(P.cov(edge - 0.016 * H), tint_hex(green, -0.12)); P.rib(0.010, 0.0012, mask=P.cov(edge - 0.016 * H))
    def cuff(Q): Q.rib(TAU * Q.r_ref / 22, 0.0014, mask=Q.cov(Q.T - 0.030 * H))
    card = jumper('cardigan', green, hem, 1.16, waist=1.10, folds=0.012, paint=paint, sleeve_paint=cuff, over=[sh], lift=0.007, arange=lambda y: (gap(y), TAU - gap(y)), k=1.05, top=NT + 0.004 * H)
    bm_ = hmat('cardBtn', '#8A5A36', 0.5)
    for k in range(4):
        y = chest_y - (0.01 + 0.050 * k) * H; p = card.pos(gap(y) + 0.05, y, 0.007 * H)
        o = small_ball(f'cardbtn{k}', bm_, tuple(p), (0.0095 * H, 0.0095 * H, 0.005 * H), 'Spine1', seg=12, rings=8); set_weights(o, kid_w)
    under('hips'); legs('#7D838E', 'twill', k=(1.20, 1.04, 0.96))
    boots57('#6B4630', high=0.074, sole_c='#3a261a', roll='#7d5439')
    hands()
    sm_ = tartan(0.12, 0.12, 256, 256).save(NAME + 'tartan', 0.95)
    neck_wrap('scarfring', sm_, 0.024 * H)
    for k, (a, y1) in enumerate(((0.55, 0.20), (-0.50, 0.16))):
        scarf_end(f'scarfend{k}', sm_, card, [(a * 0.60, NT - 0.016 * H), (a, chest_y), (a * 1.02, NT - y1 * H)], 0.024 * H, 0.0055 * H, lift=0.013, fringe='#B3262E')
    hm, hl, hd = hair_cols('gu')
    table = [(0.0, 0.74), (0.62, 0.60), (1.10, 0.22), (1.45, -0.08), (2.0, -0.30), (2.6, -0.52), (math.pi, -0.58)]
    hair_cap2('hair', hm, table, P=1.055, thick=0.014)
    for i in range(26):      # swept back from the brow in soft waves
        a = -1.25 + 2.5 * i / 25
        lock(f'sweep{i}', (hm, hl, hd)[i % 3], math.pi - (math.pi - abs(a)) * 0.55 if False else a * 0.55, 0.985 - 0.03 * (i % 3), interp_lin(table, a) + 0.03, hx * 0.15, P=1.10 + 0.02 * (i % 2), bend=a * 0.28, thick=0.016)
    for sg in (-1, 1):
        for k in range(3): lock(f'side{sg}{k}', (hd, hm, hl)[k], sg * (1.30 + 0.17 * k), 0.55, -0.10 - 0.10 * k, hx * 0.14, P=1.075, bend=sg * 0.15, K=8)
    mm = hmat('moustache', '#f4f5f8', 0.9); mm2 = hmat('moustacheD', '#dde1e9', 0.9)
    for sg in (-1, 1):
        for i in range(9):
            t = i / 8; x = sg * (0.020 + 0.330 * t) * hy; y = fy(-0.470 - 0.045 * t * t)
            r = (hy * (0.098 - 0.034 * t), hy * (0.076 - 0.026 * t), 0.0135 * H * (1 - 0.30 * t))
            small_ball(f'moust{sg}_{i}', (mm, mm2)[i % 2], (x, y, surface_z(x, y, 0.0012 * H)), r, 'Head', seg=12, rings=8, tilt=sg * (-8 - 18 * t))

# ================================================================
INFO_EXTRA['handLeft'] = [round(x, 4) for x in J['LeftHand']]; INFO_EXTRA['footLeft'] = [round(x, 4) for x in J['LeftFoot']]
INFO_EXTRA['headCentre'] = [round(x, 4) for x in head_c]; INFO_EXTRA['headRadii'] = [round(x, 4) for x in head_r]
INFO_EXTRA['armLength'] = round((Vector(J['LeftForeArm']) - Vector(J['LeftArm'])).length + (Vector(J['LeftHand']) - Vector(J['LeftForeArm'])).length, 4)
{'wren': outfit_wren, 'otto': outfit_otto, 'posy': outfit_posy, 'gus': outfit_gus}[SPEC['outfit71']]()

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
