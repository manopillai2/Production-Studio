# folkoutfit.py: background people for ep 52 v2 (Mr Bun, Pip, Rose, Grandpa Tom, baby). exec'd at the end of v2outfit.py.
FOLK_DISPATCH = {}
hcx, hcy, hcz = head_c

def rbox(name, material, c, size, bev, bone=None, bones=None, tilt=None, power=4):
    """rounded box centred at c (char frame), size (x, y, z), bevel radius bev; skinned to bone(s)"""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts: v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bev, segments=4, profile=0.5, affect='EDGES')
    for v in bm.verts:
        x, y, z = v.co.x, v.co.y, v.co.z          # cube frame: x, y(depth in Blender) -> keep as character x, z, y
        v.co = B((c[0] + x, c[1] + z, c[2] + y))
    o = new_object(name, bm, material)
    if bones: skin(o, list(bones), power=power)
    else: rigid(o, bone or 'Spine2')
    return o

def mitten(side, m, material):
    wr, tip, d = Vector(J[side + 'Hand']), Vector(J[side + 'Tip']), Vector(J[side + 'Dir'])
    Lh = (tip - wr).length; zv = Vector((0, 0, 1))
    ta, tc = Vector(J[side + 'ThumbA']), Vector(J[side + 'ThumbB'])
    td = (tc - ta).normalized()
    shapes = [('e', tuple(wr + d * Lh * 0.40), (limb * 0.66, Lh * 0.46, limb * 0.80), 24, 14, m * ANGD),
              ('e', tuple(wr + d * Lh * 0.72), (limb * 0.60, Lh * 0.34, limb * 0.74), 24, 14, m * ANGD),
              ('c', tuple(wr + d * Lh * 0.12 + zv * limb * 0.5), tuple(ta + zv * limb * 0.25), limb * 0.40, limb * 0.36, 12),
              ('c', tuple(ta + zv * limb * 0.25), tuple(tc + td * Lh * 0.30 + zv * limb * 0.15), limb * 0.36, limb * 0.30, 12)]
    h = blob(side + 'mitten', material, shapes, limb * 0.11, keep=0.3, smooth_it=3)
    def wts(p):
        rel = p - wr; s = rel.dot(d) / Lh; f_ = sm01((s + 0.10) / 0.28); fing = sm01((s - 0.45) / 0.25)
        dthumb = (p - ta).length
        thumbw = sm01(1 - dthumb / (limb * 1.0)) * (1 - fing * 0.3) if rel.dot(zv) > limb * 0.3 else 0.0
        return {side + 'ForeArm': 1 - f_, side + 'Hand': f_ * (1 - fing) * (1 - thumbw), side + 'HandIndex1': f_ * fing * (1 - thumbw), side + 'HandThumb1': f_ * thumbw}
    set_weights(h, wts); return h

def tash(prefix, material, pts, scale=1.0, depth=0.016):
    """moustache from soft balls: pts = (x, y_in_head_units, rx, ry, tilt_deg) for the right side, mirrored"""
    for m_ in (-1, 1):
        for k_, (x_, y_, rx_, ry_, a_) in enumerate(pts):
            px, py = m_ * hx * x_, hcy + hy * y_
            small_ball(f'{prefix}{m_}_{k_}', material, (px, py, surface_z(px, py, depth * H * scale)), (hx * rx_ * scale, hy * ry_ * scale, hz * 0.09 * scale), 'Head', tilt=m_ * a_, seg=14, rings=8)

def bushy_brows(material, tufts=5, lift=1.50, size=1.0, droop=0.0):
    for side, m in SIDES.items():
        ex = m * eye_dx
        for k in range(tufts):
            u = -1 + 2 * k / (tufts - 1)
            px = ex + u * eye_rx * 0.95; py = eye_y + eye_ry * lift + hy * 0.045 * (1 - u * u) + droop * hy * (u * m * 0.5 + 0.5)
            small_ball(f'{side}bbrow{k}', material, (px, py, surface_z(px, py, 0.007 * H)), (eye_rx * 0.34 * size, hy * 0.034 * size, hz * 0.045), 'Head', tilt=m * (-u * 14 + 8), seg=12, rings=6)

def round_nose(skin_hex, rx, ry, rz, name='bulb'):
    ny = head_c[1] - hy * 0.30
    small_ball(name, hmat('noseBulb' + name, skin_hex, 0.55), (0, ny, surface_z(0, ny, -0.002 * H)), (hx * rx, hy * ry, rz * H), 'Head', seg=24, rings=14)

def side_tufts(material, rows, P=1.03, a0=1.15, a1=2.9, qs=(0.0, 0.20), r=0.15, n=9, jit=0.05):
    """horseshoe of hair tufts round the back and sides (bald crown): balls on the head surface"""
    for i in range(n):
        for j, q in enumerate(qs):
            for sgn in (-1, 1):
                a = sgn * (a0 + (a1 - a0) * i / (n - 1)) + float(RNG.normal(0, jit)); qq = q - 0.05 * j + float(RNG.normal(0, 0.03))
                Pq = hair_point(a, qq, P)
                small_ball(f'tuft{sgn}_{i}_{j}', material, tuple(Pq), (hx * r, hy * r * 0.9, hz * r), 'Head', seg=12, rings=8)

def uv_item(ob, mat_, tile=0.12):
    ob.data.materials[0] = mat_; uv_part(ob, tile)

def cord(U, V_, base, dark, n=26):
    return base * (0.88 + 0.12 * (np.sin(math.tau * U * n) * 0.5 + 0.5))[..., None] + 0 * dark

def hip_leg_fabric(mat_, tile_v=0.07, turns=4):
    hp = OBJ('hips'); hp.data.materials[0] = mat_; hy0, hy1 = yrange(hp); uv_cyl(hp, (0, 0, 0), (0, 1, 0), hy0, hy1, turns=turns, vrep=(hy1 - hy0) / tile_v)
    for side, m in SIDES.items():
        lg = OBJ(side + 'leg'); lg.data.materials[0] = mat_; ly0, ly1 = yrange(lg)
        uv_cyl(lg, (J[side + 'UpLeg'][0], 0, 0), (0, 1, 0), ly0, ly1, turns=turns * 0.75, vrep=(ly1 - ly0) / tile_v)

def pinstripe_shirt(name, col, stripe, n=34):
    def fn(U, V_):
        s = (np.sin(math.tau * U * n) > 0.82).astype(float)[..., None] * 0.35
        return hexs(col) * (1 - s) + hexs(stripe) * s
    return smooth_fabric(name, fn, res=192, rough=0.92, nap=0.02)

def shirt_set(mat_):
    top = OBJ('top'); ty0, ty1 = yrange(top); top.data.materials[0] = mat_; uv_cyl(top, (0, 0, 0), (0, 1, 0), ty0, ty1, turns=3.0, vrep=(ty1 - ty0) / 0.35)
    for side, m in SIDES.items():
        sl = OBJ(side + 'sleeve'); sh, wr, d = Vector(J[side + 'Arm']), Vector(J[side + 'Hand']), Vector(J[side + 'Dir']); L = (wr - sh).length
        sl.data.materials[0] = mat_; uv_cyl(sl, tuple(sh), tuple(d), 0.0, L, turns=2.0, vrep=L / 0.35)

# ================================================================ GRANDPA TOM
def outfit_tom():
    common_skin_parts()
    top = OBJ('top'); tb = bvh_of(top); ty0, ty1 = yrange(top)
    shirt = pinstripe_shirt('tomShirt', '#f4efe2', '#9db6d6')
    shirt_set(shirt)
    for side, m in SIDES.items():
        cuf = hmat('tomCuff', '#e9e3d2', 0.9); arm_cuff(side, m, cuf, 0.040 * H, 0.0042 * H)
    # knitted Fair Isle vest: mustard, rust, cream, brown, with ribbed hem and a V of shirt at the neck
    mus, rust, cre, brn = '#d9a93c', '#b5532c', '#f1e6c8', '#6b4528'
    cols = 52; rows = int(round((ty1 - ty0) / 0.0145))
    DM = ["..#..", ".###.", "#####", ".###.", "..#.."]
    def vp(c, r):
        f = r / rows
        if 0.30 <= f < 0.34 or 0.62 <= f < 0.66: return brn
        if 0.34 <= f < 0.38 or 0.58 <= f < 0.62: return cre
        r0 = int(rows * 0.395)
        if r0 <= r < r0 + 5 and bitmap_on(c, r, r0, 0, DM, 8): return rust if (c // 8) % 2 == 0 else brn
        if 0.38 <= f < 0.58: return mus
        return mus if ((c + r // 2) % 13) else '#c99a30'
    vest_m = cell_fabric('tomVest', cols, rows, vp, px=8, relief=1.0)
    y1v = shoulder_y - 0.015 * H
    vest = garment_ring('vest', vest_m, tb, ty0 + 0.050 * H, y1v, 0.0058 * H, ['Hips', 'Spine', 'Spine1', 'Spine2'], n_v=7, n_u=52, grow=(0.0, 0.0), tile=(1.0, 1.0))
    ribh = cell_fabric('tomRib', 52, 8, rib_painter(brn, '#53341c'), px=8, relief=1.6, kind='rib')
    garment_ring('vesthem', ribh, tb, ty0 + 0.010 * H, ty0 + 0.052 * H, 0.0066 * H, ['Hips', 'Spine'], n_v=2)
    vb = bvh_of(vest)
    # shirt V and collar
    ny_ = neck_y - 0.012 * H
    proj_decal('vneck', hmat('shirtV', '#f4efe2', 0.9), vb, lambda u, v: (u * 0.040 * H * (0.5 - 0.5 * v) + 0.0, y1v - 0.060 * H * (1 - v) * 0.5 - 0.0 + 0.01 * H), 0.0016 * H, rings=3, seg=24, bones=['Spine1', 'Spine2'])
    lathe('collar', hmat('shirtC', '#f4efe2', 0.9), (0, ny_ - 0.022 * H, 0.004 * H), (0, ny_ + 0.020 * H, 0.004 * H), lambda t, ang: (limb * (1.70 + 0.20 * t), limb * (1.62 + 0.25 * t)), n_u=32, n_v=3, bones=['Spine2', 'Neck'])
    for k in range(4):
        by_ = y1v - 0.07 * H - k * 0.062 * H
        hh = hit(vb, Vector((0, by_, 2.5 * H)), Vector((0, 0, -1)))
        if hh: small_ball(f'vbtn{k}', hmat('buttonBrown', '#4a2e18', 0.5), tuple(hh[0] + hh[1] * 0.004 * H), (0.0085 * H, 0.0085 * H, 0.005 * H), 'Spine1', seg=12, rings=8)
    # braces under the vest? no. Corduroy trousers, high waist
    cm = smooth_fabric('tomCord', lambda U, V_: np.ones(U.shape + (3,)) * hexs('#7c6a4a') * (0.86 + 0.14 * (np.sin(math.tau * U * 30) * 0.5 + 0.5))[..., None], res=128, rough=0.95, nap=0.02)
    hip_leg_fabric(cm, turns=6)
    # big brown boots: chunky blob, thick sole, shaft, toe cap, laces
    boot = hmat('bootBrown', '#6b4630', 0.6); sole = hmat('soleDark', '#2c2420', 0.75); capm = hmat('bootCap', '#7d5439', 0.6); lacem = hmat('lacecream', '#efe6d0', 0.8)
    for side, m in SIDES.items():
        lg = OBJ(side + 'leg'); ly0, ly1 = yrange(lg); lb = bvh_of(lg)
        garment_ring(side + 'shaft', boot, lb, ly0 + 0.002 * H, ly0 + 0.095 * H, 0.0075 * H, [side + 'Leg', side + 'Foot'], n_v=3, n_u=36, grow=(0.002 * H, 0.0))
        an = J[side + 'Foot']
        sh = blob(side + 'foot', boot, [('e', (an[0], an[1] * 0.70, 0.026 * H), (limb * 1.52, an[1] * 0.78, 0.082 * H)), ('e', (an[0], an[1] * 0.95, -0.004 * H), (limb * 1.30, an[1] * 0.80, limb * 1.25))], V * 0.7, keep=0.4, smooth_it=3)
        skin(sh, [side + 'Foot', side + 'ToeBase'])
        an_ = Vector(an); t_ = 0.016 * H
        lathe(side + 'sole', sole, (an_.x, 0.0, 0.020 * H), (an_.x, t_, 0.020 * H), lambda tt, ang: (limb * 1.64, 0.094 * H), n_u=28, n_v=2, bones=[side + 'Foot', side + 'ToeBase'], power=4)
        ball(side + 'toecap', capm, (an[0], 0.034 * H, 0.080 * H), (limb * 1.25, 0.024 * H, 0.040 * H), side + 'ToeBase')
        sb = bvh_of(sh); lace_up(side, sb, lacem, n=3, bow=True)
    for side, m in SIDES.items(): v2_hand(side, m)
    # face: round rosy nose, big white moustache, bushy brows, tufts of white hair, flat tweed cap
    round_nose('#e8978a', 0.130, 0.095, 0.030)
    white = hmat('whiskerW', '#f6f5f0', 0.97); shade = hmat('whiskerS', '#dcdde6', 0.97)
    tash('tom', white, [(0.10, -0.40, 0.17, 0.085, -6), (0.28, -0.44, 0.17, 0.075, -12), (0.45, -0.45, 0.14, 0.06, 22), (0.58, -0.41, 0.09, 0.04, 50)], scale=1.12, depth=0.018)
    bushy_brows(white, tufts=5, lift=1.42, size=1.25)
    side_tufts(white, None, P=1.03, a0=1.55, a1=3.1, qs=(0.10, -0.15, -0.38), r=0.14, n=9)
    # flat cap (tweed, speckled by position)
    capm_ = vc_mat('tweed', 0.95)
    tab = [(0.0, 0.50), (0.9, 0.36), (1.9, 0.22), (math.pi, 0.14)]
    cap = hair_cap2('flatcap', capm_, tab, P=1.075, thick=0.016)
    def tw(p):
        h_ = (math.sin(p.x * 900 + p.z * 600) * math.sin(p.y * 800 + p.z * 700))
        return mixc(hex3('#9a9486'), hex3('#b3ad9f'), 0.5 + 0.5 * h_ * 0.9) * (0.92 + 0.08 * math.sin((p.x + p.y) * 400))
    set_vcol(cap, tw)
    top_c = (0, hcy + hy * 0.80, hcz + hz * 0.10)
    flat = small_ball('capflat', capm_, top_c, (hx * 1.08, hy * 0.17, hz * 1.10), 'Head', seg=32, rings=16)
    set_vcol(flat, tw)
    pk = lathe('cappeak', capm_, (0, hcy + hy * 0.52, hcz + hz * 0.98), (0.0, hcy + hy * 0.52 + 0.026 * H, hcz + hz * 1.00 + 0.016 * H), lambda t, ang: (hx * 0.62, hz * 0.40), n_u=32, n_v=2, fixed='Head',
               off=lambda t: (0, hz * 0.18))
    set_vcol(pk, lambda p: hex3('#7a7468'))
    ring_tube('capband', (0, hcy + hy * 0.50, hcz + hz * 0.04), hx * 1.04, hz * 1.04, 0.012 * H, hmat('capBand', '#4a463e', 0.9), ['Head'])
    small_ball('capbutton', hmat('capBtn', '#5e5a52', 0.9), (0, hcy + hy * 1.00, hcz + hz * 0.06), (0.014 * H, 0.009 * H, 0.014 * H), 'Head', seg=10, rings=6)
FOLK_DISPATCH['tom'] = outfit_tom

def front_pts(bvh, pts, lift=0.004, ray=front_ray):
    out = []
    for x, y in pts:
        o, d = ray(x, y); h = hit(bvh, o, d)
        if h: out.append(h[0] + h[1] * lift * H)
    return out

# ================================================================ MR BUN
def outfit_mrbun():
    common_skin_parts()
    top = OBJ('top'); tb = bvh_of(top); ty0, ty1 = yrange(top)
    hp = OBJ('hips'); body_b = bvh_of(top, hp)
    shirt_set(pinstripe_shirt('bunShirt', '#f3ecd9', '#8fb0cf', n=26))
    for side, m in SIDES.items(): arm_cuff(side, m, hmat('bunCuff', '#e6dcc4', 0.9), 0.055 * H, 0.0050 * H)     # rolled sleeves
    ny_ = neck_y - 0.012 * H
    lathe('collar', hmat('shirtC', '#f6f0e0', 0.9), (0, ny_ - 0.022 * H, 0.004 * H), (0, ny_ + 0.020 * H, 0.004 * H), lambda t, ang: (limb * (1.66 + 0.18 * t), limb * (1.58 + 0.22 * t)), n_u=32, n_v=3, bones=['Spine2', 'Neck'])
    # bow tie
    red = hmat('bowtieRed', '#c3302b', 0.7); by, bz = ny_ - 0.030 * H, limb * 1.70
    for sg in (-1, 1): small_ball(f'bt{sg}', red, (sg * 0.031 * H, by, bz), (0.031 * H, 0.021 * H, 0.013 * H), 'Spine2', tilt=-sg * 12, seg=14, rings=8)
    small_ball('btknot', hmat('bowtieKnot', '#a82622', 0.7), (0, by, bz + 0.003 * H), (0.0115 * H, 0.0125 * H, 0.011 * H), 'Spine2', seg=12, rings=8)
    # green canvas apron: bib, skirt panel, pocket, straps and a waist tie
    ap_m = smooth_fabric('bunApron', lambda U, V_: hexs('#4c8c5a') * (0.93 + 0.07 * (np.sin(math.tau * U * 44) * np.sin(math.tau * V_ * 44)))[..., None], res=160, rough=0.9, nap=0.03)
    y_top = chest_y + 0.012 * H; y_bot = hip_y - 0.030 * H; waist = hip_y + 0.13 * H
    def apron_shape(u, v):
        x, y = rrect(0, (y_top + y_bot) / 2, 1.0, y_top - y_bot, 3.4)(u, v)
        W = 0.34 * H - 0.20 * H * sm01((y - (waist - 0.01 * H)) / (y_top - waist))
        return (x * W, y)
    proj_decal('apron', ap_m, body_b, apron_shape, 0.0075 * H, rings=7, seg=44, bones=['Hips', 'Spine', 'Spine1', 'Spine2'], power=4)
    poly = []
    for k in range(60):
        t = k / 60
        poly.append(apron_shape(math.cos(math.tau * t) * 0.97, math.sin(math.tau * t) * 0.97))
    stitch_dashes('apronst', hmat('threadCream', '#f1e8cf', 0.8), body_b, poly, 0.0105 * H, 0.0060 * H, 0.0045 * H, 0.0016 * H, bones=['Hips', 'Spine', 'Spine1', 'Spine2'])
    py = waist - 0.01 * H
    proj_decal('pocketA', hmat('apronPocket', '#3d7a4c', 0.9), body_b, rrect(0, py, 0.17 * H, 0.085 * H, 3.2), 0.0100 * H, rings=3, seg=28, dome=0.0012 * H, bones=['Hips', 'Spine'])
    poly = [(0.075 * H * math.copysign(abs(math.cos(t)) ** 0.5, math.cos(t)), py + 0.036 * H * math.copysign(abs(math.sin(t)) ** 0.5, math.sin(t))) for t in [k * math.tau / 34 for k in range(34)]]
    stitch_dashes('pocketAst', hmat('threadCream', '#f1e8cf', 0.8), body_b, poly, 0.0122 * H, 0.005 * H, 0.0035 * H, 0.0015 * H, bones=['Hips', 'Spine'])
    hh = hit(body_b, Vector((0.02 * H, py + 0.05 * H, 2.5 * H)), Vector((0, 0, -1)))
    pz = (hh[0].z if hh else 0.14 * H)
    tube('pencil', hmat('pencilYellow', '#f0c43a', 0.6), [(-0.035 * H, py + 0.030 * H, pz + 0.004 * H), (-0.046 * H, py + 0.092 * H, pz + 0.006 * H)], 0.0052 * H, seg=8, bones=('Spine',))
    small_ball('pencilTip', hmat('pencilTip', '#3a2a20', 0.7), (-0.0475 * H, py + 0.098 * H, pz + 0.006 * H), (0.0035 * H, 0.0055 * H, 0.0035 * H), 'Spine', seg=8, rings=6)
    small_ball('toyTop', hmat('woodToy', '#d9a45a', 0.6), (0.030 * H, py + 0.042 * H, pz + 0.004 * H), (0.017 * H, 0.015 * H, 0.014 * H), 'Spine', seg=12, rings=8)
    small_ball('toyTopB', hmat('toyRed', '#d0453a', 0.6), (0.030 * H, py + 0.060 * H, pz + 0.004 * H), (0.007 * H, 0.010 * H, 0.007 * H), 'Spine', seg=8, rings=6)
    strap = hmat('apronStrap', '#3d7a4c', 0.9)
    for sg in (-1, 1):
        xs = sg * 0.060 * H
        pts = front_pts(body_b, [(xs, y_top - 0.004 * H)], 0.006)
        for z_ in (0.060 * H, 0.020 * H, -0.020 * H, -0.060 * H):
            h = hit(tb, Vector((sg * 0.085 * H, 2.5 * H, z_)), Vector((0, -1, 0)))
            if h: pts.append(h[0] + h[1] * 0.006 * H)
        for y_ in (shoulder_y - 0.06 * H, chest_y - 0.04 * H, waist + 0.03 * H):
            o, d = back_ray(sg * 0.085 * H, y_); h = hit(tb, o, d)
            if h: pts.append(h[0] + h[1] * 0.006 * H)
        if len(pts) > 3: tube(f'strap{sg}', strap, pts, 0.016 * H, 0.0045 * H, seg=8, bones=('Spine', 'Spine1', 'Spine2'), cap=True)
    ty = []
    for k in range(11):
        x_ = -0.16 * H + 0.32 * H * k / 10; o, d = back_ray(x_, waist); h = hit(body_b, o, d)
        if h: ty.append(h[0] + h[1] * 0.007 * H)
    if len(ty) > 4: tube('waistband', strap, ty, 0.014 * H, 0.004 * H, seg=8, bones=('Spine', 'Hips'))
    for sg in (-1, 1):
        small_ball(f'tieloop{sg}', strap, (sg * 0.030 * H, waist, -torso_rx * 0.86 - 0.014 * H), (0.032 * H, 0.020 * H, 0.010 * H), 'Spine', tilt=-sg * 14, seg=12, rings=8)
        small_ball(f'tietail{sg}', strap, (sg * 0.014 * H, waist - 0.04 * H, -torso_rx * 0.86 - 0.016 * H), (0.011 * H, 0.034 * H, 0.007 * H), 'Spine', tilt=sg * 10, seg=10, rings=6)
    # corduroy trousers and shiny brown shoes
    cm = smooth_fabric('bunCord', lambda U, V_: np.ones(U.shape + (3,)) * hexs('#6d4c36') * (0.86 + 0.14 * (np.sin(math.tau * U * 30) * 0.5 + 0.5))[..., None], res=128, rough=0.95, nap=0.02)
    hip_leg_fabric(cm, turns=6)
    garment_ring('waistcord', cm, tb, ty0 + 0.010 * H, ty0 + 0.095 * H, 0.0046 * H, ['Hips', 'Spine'], n_v=3, n_u=48, tile=(5, 1))
    shoe = hmat('shoeTan', '#8a5530', 0.4); sole = hmat('soleBrownD', '#3a2418', 0.7); lacem = hmat('lacecream', '#efe6d0', 0.8)
    for side, m in SIDES.items():
        sh = shoe_blob(side, shoe); v2_sole(side, sole); lace_up(side, bvh_of(sh), lacem, n=3, bow=True)
        ax = J[side + 'Foot'][0]; ball(side + 'toecapB', hmat('shoeTanCap', '#96603a', 0.4), (ax, 0.026 * H, 0.062 * H), (limb * 1.00, 0.020 * H, 0.030 * H), side + 'ToeBase')
    for side, m in SIDES.items(): v2_hand(side, m)
    # face: round spectacles, kind round nose, little brushy moustache, bald crown with soft tufts, pencil behind the ear
    v2_glasses(hmat('wireDark', '#6a5440', 0.4))
    round_nose('#e08f72', 0.115, 0.085, 0.026)
    hairm = hmat('bunHair', '#8d7a66', 0.9)
    tash('bun', hairm, [(0.09, -0.40, 0.13, 0.060, -4), (0.22, -0.43, 0.13, 0.055, -12), (0.35, -0.43, 0.10, 0.045, 24)], scale=0.9, depth=0.014)
    bushy_brows(hmat('bunBrow', '#8d7a66', 0.9), tufts=4, lift=1.44, size=0.95, droop=-0.01)
    side_tufts(hairm, None, P=1.03, a0=1.55, a1=3.1, qs=(0.10, -0.14, -0.38), r=0.17, n=8)
    pen = hmat('pencilYellow', '#f0c43a', 0.6)
    tube('earpencil', pen, [(-hx * 0.91, hcy + hy * 0.20, hcz - hz * 0.02), (-hx * 0.86, hcy + hy * 0.10, hcz + hz * 0.26), (-hx * 0.80, hcy + hy * 0.02, hcz + hz * 0.46)], 0.0058 * H, seg=8, bones=('Head',))
    small_ball('earpencilE', hmat('eraserPink', '#e58a8a', 0.7), (-hx * 0.915, hcy + hy * 0.205, hcz - hz * 0.03), (0.0058 * H, 0.0058 * H, 0.0058 * H), 'Head', seg=8, rings=6)
FOLK_DISPATCH['mrbun'] = outfit_mrbun

# ================================================================ PIP the post lady
def outfit_pip():
    common_skin_parts()
    top = OBJ('top'); tb = bvh_of(top); ty0, ty1 = yrange(top); hp = OBJ('hips')
    navy, navy2 = '#27456f', '#34578a'
    wool = smooth_fabric('pipWool', lambda U, V_: hexs(navy) * (0.90 + 0.10 * (np.sin(math.tau * U * 60) * np.sin(math.tau * V_ * 60)))[..., None], res=160, rough=0.95, nap=0.03)
    trs = smooth_fabric('pipTrouser', lambda U, V_: hexs('#2f3b57') * (0.90 + 0.10 * (np.sin(math.tau * U * 50) * np.sin(math.tau * V_ * 50)))[..., None], res=128, rough=0.95, nap=0.03)
    uv_item(top, wool, 0.12)
    for side, m in SIDES.items():
        sl = OBJ(side + 'sleeve'); sl.data.materials[0] = wool; sleeve_uv(sl, side, 0.12)
    hip_leg_fabric(trs, turns=5)
    red, cream = '#c9362f', '#f3ead8'
    rib = cell_fabric('pipRibRed', 44, 8, rib_painter(red, '#a52a24'), px=8, relief=1.6, kind='rib')
    garment_ring('hemrib', rib, tb, ty0 + 0.012 * H, ty0 + 0.056 * H, 0.0046 * H, ['Hips', 'Spine'], n_v=2)
    ribc = cell_fabric('pipRibCream', 16, 6, rib_painter(cream, '#e2d8cb'), px=8, relief=1.6, kind='rib')
    for side, m in SIDES.items(): arm_cuff(side, m, ribc, 0.060 * H, 0.0042 * H)
    # buttons (two rows), chest patch with a letter
    btn = hmat('buttonYellow', '#e8c35a', 0.4); hole = hmat('btnHoleD', '#6a4a14', 0.6)
    for k in range(3):
        for sg in (-1, 1):
            button(f'btn{k}{sg}', btn, hole, tb, sg * 0.040 * H, chest_y - 0.06 * H - k * 0.055 * H, 0.0105 * H, 0.0042 * H, ['Hips', 'Spine', 'Spine1', 'Spine2'], holes=4)
    px_, py_ = torso_rx * 0.50, chest_y - 0.025 * H
    proj_decal('patch', hmat('feltRedP', red, 0.9), tb, ell(px_, py_, 0.040 * H, 0.040 * H), 0.0034 * H, rings=4, seg=32, dome=0.0016 * H, bones=['Spine1', 'Spine2'])
    proj_decal('letter', hmat('feltCreamP', cream, 0.9), tb, rrect(px_, py_, 0.040 * H, 0.026 * H, 3.0), 0.0054 * H, rings=3, seg=24, dome=0.0008 * H, bones=['Spine1', 'Spine2'])
    stitch_dashes('letterV', hmat('threadRed', red, 0.8), tb, [(px_ - 0.018 * H, py_ + 0.010 * H), (px_, py_ - 0.004 * H), (px_ + 0.018 * H, py_ + 0.010 * H)], 0.0070 * H, 0.0050 * H, 0.002 * H, 0.0012 * H, closed=False, bones=['Spine1', 'Spine2'])
    # chunky striped scarf with a knot, two tails
    ny_ = neck_y - 0.015 * H
    sc_a, sc_b = hmat('scarfRed', red, 0.95), hmat('scarfCream', cream, 0.95)
    scarf_m = cell_fabric('knitScarfP', 24, 12, lambda c, r: red if (r // 2) % 2 == 0 else cream, px=8, relief=1.0)
    lathe('scarfring', scarf_m, (0, ny_ - 0.034 * H, 0.004 * H), (0, ny_ + 0.024 * H, 0.004 * H), lambda t, ang: (limb * (1.95 - 0.25 * (t - 0.5) ** 2 * 4), limb * (1.82 - 0.2 * (t - 0.5) ** 2 * 4)), n_u=32, n_v=4, bones=['Spine2', 'Neck'])
    ball('scarfknot', sc_a, (-limb * 0.9, ny_ - 0.016 * H, limb * 1.70), (limb * 0.60, limb * 0.60, limb * 0.46), 'Spine2')
    for k, (x0, x1, y1_, zz) in enumerate(((-limb * 0.9, -limb * 1.1, ny_ - 0.20 * H, limb * 1.82), (-limb * 0.35, -limb * 0.2, ny_ - 0.15 * H, limb * 1.88))):
        S = [Vector((x0 + (x1 - x0) * t, ny_ - 0.025 * H + (y1_ - ny_ + 0.025 * H) * t, zz + 0.012 * H * t * (1 - t) * 2)) for t in [i / 8 for i in range(9)]]
        for i in range(8):
            tube(f'scarftail{k}_{i}', sc_a if i % 2 == 0 else sc_b, S[i:i + 2], 0.028 * H, 0.0095 * H, seg=8, bones=('Spine1', 'Spine2'), normals=[Vector((0, 0.15, 1))] * 2, cap=False)
        for q in range(6):
            fx = x1 + (q - 2.5) * 0.0095 * H
            tube(f'fringe{k}_{q}', sc_b if q % 2 else sc_a, [Vector((fx, y1_ + 0.004 * H, S[-1].z)), Vector((fx, y1_ - 0.020 * H, S[-1].z + 0.002 * H))], 0.0026 * H, seg=4, bones=('Spine1',))
    # leather post satchel across the body, hanging at the left hip, letters peeking out
    lea = hmat('leatherRed', '#a8472a', 0.65); lea2 = hmat('leatherDark', '#7d3320', 0.7); clasp = hmat('claspYellow', '#e8c35a', 0.4)
    bc = (0.150 * H, hip_y - 0.005 * H, 0.0)
    rbox('bag', lea, bc, (0.070 * H, 0.150 * H, 0.190 * H), 0.020 * H, bones=['Hips', 'Spine'])
    rbox('bagflap', lea2, (bc[0] + 0.004 * H, bc[1] + 0.052 * H, bc[2]), (0.076 * H, 0.062 * H, 0.196 * H), 0.020 * H, bones=['Hips', 'Spine'])
    small_ball('bagclasp', clasp, (bc[0] + 0.044 * H, bc[1] + 0.030 * H, bc[2] + 0.020 * H), (0.008 * H, 0.014 * H, 0.014 * H), 'Spine', seg=10, rings=6)
    for k in range(3):
        rbox(f'letter{k}', hmat('paperW', '#f6f1e4', 0.9), (bc[0] - 0.006 * H + k * 0.004 * H, bc[1] + 0.090 * H + k * 0.003 * H, bc[2] - 0.045 * H + k * 0.045 * H), (0.040 * H, 0.050 * H, 0.002 * H + 0.030 * H), 0.004 * H, bones=['Spine'])
    spts = front_pts(tb, [(-0.085 * H + 0.17 * H * t, shoulder_y - 0.005 * H - (shoulder_y - hip_y - 0.08 * H) * t) for t in [i / 6 for i in range(7)]], 0.007)
    spts.append(Vector((bc[0] - 0.001 * H, bc[1] + 0.082 * H, 0.0)))
    bk = front_pts(tb, [(0.085 * H - 0.17 * H * t, hip_y + 0.08 * H + (shoulder_y - hip_y - 0.08 * H) * t) for t in [i / 6 for i in range(7)]], 0.007, ray=back_ray)
    top_pts = []
    h = hit(tb, Vector((-0.085 * H, 2.5 * H, 0.0)), Vector((0, -1, 0)))
    if h: top_pts.append(h[0] + h[1] * 0.007 * H)
    allp = spts + bk + top_pts + spts[:1]
    tube('bagstrap', lea2, allp, 0.011 * H, 0.0042 * H, seg=8, bones=('Spine', 'Spine1', 'Spine2', 'Hips'), cap=True)
    # trousers: a red stripe on each side, red wellies with cream knit tops
    well = hmat('welly', '#c9362f', 0.45); wsole = hmat('wellySole', '#efe6d0', 0.6); wtop = cell_fabric('pipSock', 36, 6, rib_painter(cream, '#e2d8cb'), px=8, relief=1.6, kind='rib')
    for side, m in SIDES.items():
        lg = OBJ(side + 'leg'); ly0, ly1 = yrange(lg); lb = bvh_of(lg)
        pts = []
        for i in range(8):
            y = ly1 - 0.02 * H - (ly1 - ly0 - 0.16 * H) * i / 7
            h = hit(lb, Vector((m * 2 * H, y, 0.0)), Vector((-m, 0, 0)))
            if h: pts.append(h[0] + h[1] * 0.0030 * H)
        if len(pts) > 3: tube(side + 'legstripe', hmat('stripeRed', red, 0.8), pts, 0.0070 * H, 0.0022 * H, seg=6, bones=[side + 'UpLeg', side + 'Leg'])
        garment_ring(side + 'shaft', well, lb, ly0 + 0.002 * H, ly0 + 0.125 * H, 0.0050 * H, [side + 'Leg', side + 'Foot'], n_v=3, n_u=36, grow=(0.002 * H, 0.0))
        garment_ring(side + 'sockt', wtop, lb, ly0 + 0.115 * H, ly0 + 0.160 * H, 0.0060 * H, [side + 'Leg'], n_v=2, n_u=36, grow=(0.0, 0.004 * H), tile=(1, 1))
        shoe_blob(side, well); v2_sole(side, wsole)
    # mittens
    mit = hmat('mittenRed', red, 0.95)
    for side, m in SIDES.items(): mitten(side, m, mit)
    # curly hair in puffs round and under a navy post cap with a yellow badge
    black = hmat('pipHair', '#1b1311', 0.8)
    side_tufts(black, None, P=1.03, a0=1.12, a1=3.1, qs=(0.22, 0.0, -0.22, -0.44), r=0.16, n=10, jit=0.04)
    capm_ = vc_mat('postCap', 0.9)
    tab = [(0.0, 0.46), (1.0, 0.36), (2.0, 0.28), (math.pi, 0.18)]
    cap = hair_cap2('postcap', capm_, tab, P=1.075, thick=0.016)
    set_vcol(cap, lambda p: hex3(navy) * (0.92 + 0.08 * math.sin((p.x + p.z) * 500)))
    crown = small_ball('capcrown', capm_, (0, hcy + hy * 0.80, hcz + hz * 0.10), (hx * 1.06, hy * 0.16, hz * 1.07), 'Head', seg=32, rings=16)
    set_vcol(crown, lambda p: hex3(navy) * (0.92 + 0.08 * math.sin((p.x + p.z) * 500)))
    pk = lathe('cappeak', capm_, (0, hcy + hy * 0.50, hcz + hz * 0.98), (0.0, hcy + hy * 0.50 + 0.024 * H, hcz + hz * 1.00 + 0.014 * H), lambda t, ang: (hx * 0.58, hz * 0.38), n_u=32, n_v=2, fixed='Head', off=lambda t: (0, hz * 0.16))
    set_vcol(pk, lambda p: hex3('#1d3454'))
    ring_tube('capband', (0, hcy + hy * 0.49, hcz + hz * 0.04), hx * 1.035, hz * 1.02, 0.014 * H, hmat('capBandRed', red, 0.7), ['Head'])
    badge = small_ball('badge', hmat('badgeYellow', '#e8c35a', 0.4), (0, hcy + hy * 0.66, hcz + hz * 1.03), (hx * 0.12, hy * 0.11, 0.008 * H), 'Head', seg=18, rings=8)
    small_ball('badgeHorn', hmat('badgeRed', red, 0.6), (0, hcy + hy * 0.66, hcz + hz * 1.03 + 0.007 * H), (hx * 0.06, hy * 0.05, 0.004 * H), 'Head', seg=12, rings=6)
FOLK_DISPATCH['pip'] = outfit_pip

# ================================================================ ROSE the neighbour mum
def outfit_rose():
    common_skin_parts()
    top = OBJ('top'); tb = bvh_of(top); ty0, ty1 = yrange(top)
    sage, sage2, cable, cream = '#7ea87f', '#6f9a71', '#9dc29c', '#f4ecdc'
    cols = 46; rows = int(round((ty1 - ty0) / 0.0135))
    def cp(c, r):
        k = c % 8
        if k in (3, 4): return cable
        return sage if ((c + r // 2) % 9) else sage2
    top.data.materials[0] = cell_fabric('knitRose', cols, rows, cp, px=8); uv_cyl(top, (0, 0, 0), (0, 1, 0), ty0, ty1, turns=1.0)
    for side, m in SIDES.items():
        sl = OBJ(side + 'sleeve'); sh, wr, d = Vector(J[side + 'Arm']), Vector(J[side + 'Hand']), Vector(J[side + 'Dir']); L = (wr - sh).length; rs = int(round(L / 0.0135))
        sl.data.materials[0] = cell_fabric('knitRoseS', 16, rs, lambda c, r: cable if c % 8 in (3, 4) else (sage if ((c + r // 2) % 9) else sage2), px=8); uv_cyl(sl, tuple(sh), tuple(d), 0.0, L, turns=1.0)
        arm_cuff(side, m, cell_fabric('ribCreamR', 16, 6, rib_painter(cream, '#e2d8cb'), px=8, relief=1.6, kind='rib'), 0.055 * H, 0.0042 * H)
    garment_ring('hemrib', cell_fabric('ribHemR', 46, 8, rib_painter(cream, '#e2d8cb'), px=8, relief=1.6, kind='rib'), tb, ty0 - 0.003 * H, ty0 + 0.048 * H, 0.0040 * H, ['Hips', 'Spine'], n_v=2, grow=(0.004 * H, 0.0))
    ny_ = neck_y - 0.012 * H
    lathe('collar', hmat('blouseC', '#fbf6ec', 0.9), (0, ny_ - 0.024 * H, 0.004 * H), (0, ny_ + 0.020 * H, 0.004 * H), lambda t, ang: (limb * (1.68 + 0.12 * t), limb * (1.58 + 0.15 * t)), n_u=32, n_v=3, bones=['Spine2', 'Neck'])
    # open front: cream knit placket, cream buttons, patch pockets, a flower brooch
    yb0, yb1 = chest_y + 0.00 * H, ty0 + 0.04 * H
    proj_decal('placket', cell_fabric('ribPlk', 6, 20, rib_painter(cream, '#e2d8cb'), px=8, relief=1.6, kind='rib'), tb, rrect(0, (yb0 + yb1) / 2, 0.036 * H, yb0 - yb1, 3.0), 0.0040 * H, rings=3, seg=24, bones=['Hips', 'Spine', 'Spine1', 'Spine2'])
    bcm = hmat('buttonCream', '#fff7e8', 0.4); bhole = hmat('btnHoleC', '#b9a98e', 0.6)
    for k in range(5):
        button(f'rb{k}', bcm, bhole, tb, 0, yb0 - 0.016 * H - k * (yb0 - yb1 - 0.03 * H) / 4, 0.0095 * H, 0.0056 * H, ['Hips', 'Spine', 'Spine1', 'Spine2'], holes=4)
    thc = hmat('threadSage', '#c8e0c6', 0.8)
    for sg in (-1, 1):
        py = ty0 + 0.12 * H; cx = sg * torso_rx * 0.62
        proj_decal(f'rpocket{sg}', hmat('pocketSage', '#6f9a71', 0.95), tb, rrect(cx, py, 0.085 * H, 0.062 * H, 3.2), 0.0034 * H, rings=3, seg=28, dome=0.0012 * H, bones=['Hips', 'Spine'])
        poly = [(cx + 0.036 * H * math.copysign(abs(math.cos(t)) ** 0.5, math.cos(t)), py + 0.026 * H * math.copysign(abs(math.sin(t)) ** 0.5, math.sin(t))) for t in [k * math.tau / 30 for k in range(30)]]
        stitch_dashes(f'rpst{sg}', thc, tb, poly, 0.0052 * H, 0.0050 * H, 0.0035 * H, 0.0015 * H, bones=['Hips', 'Spine'])
    bx_, by_ = torso_rx * 0.52, chest_y - 0.012 * H
    h = hit(tb, Vector((bx_, by_, 2.5 * H)), Vector((0, 0, -1))); bzz = (h[0].z + 0.007 * H) if h else torso_rx * 0.8
    for k in range(5):
        a_ = k * math.tau / 5
        small_ball(f'brp{k}', hmat('broochPink', '#e8727e', 0.5), (bx_ + 0.015 * H * math.cos(a_), by_ + 0.015 * H * math.sin(a_), bzz), (0.011 * H, 0.011 * H, 0.006 * H), 'Spine2', seg=10, rings=6)
    small_ball('brc', hmat('broochCentre', '#f3d36a', 0.5), (bx_, by_, bzz + 0.003 * H), (0.008 * H, 0.008 * H, 0.006 * H), 'Spine2', seg=10, rings=6)
    # burp cloth over the right shoulder
    cloth = hmat('clothBlue', '#dbe8f4', 0.95)
    small_ball('burpcloth', cloth, (-shoulder_x * 0.80, shoulder_y + limb * 1.05, -0.002 * H), (0.058 * H, 0.012 * H, 0.060 * H), 'Spine2', tilt=-18, seg=18, rings=10)
    small_ball('burpcloth2', hmat('clothBlueStripe', '#9cbfe0', 0.95), (-shoulder_x * 0.82, shoulder_y + limb * 1.12, 0.0), (0.056 * H, 0.0075 * H, 0.012 * H), 'Spine2', tilt=-18, seg=14, rings=8)
    # plum trousers, fluffy slippers
    trm = smooth_fabric('roseTr', lambda U, V_: hexs('#5f4a7a') * (0.92 + 0.08 * (np.sin(math.tau * U * 50) * np.sin(math.tau * V_ * 50)))[..., None], res=128, rough=0.95, nap=0.03)
    hip_leg_fabric(trm, turns=5)
    slip = hmat('slipperR', '#f1e6d4', 0.95); sole = hmat('soleRose', '#d3bfa3', 0.85)
    for side, m in SIDES.items(): shoe_blob(side, slip); v2_sole(side, sole)
    for side, m in SIDES.items(): v2_hand(side, m)
    # hair: strawberry blonde, centre parting, shoulder length waves, messy bun with a red scrunchie
    hm = hmat('hairR', '#d8964e', 0.5); hl = hmat('hairRl', '#e8ab62', 0.5); hd = hmat('hairRd', '#bd7d3a', 0.5)
    table = [(0.0, 0.62), (0.9, 0.40), (1.6, -0.40), (2.4, -0.66), (math.pi, -0.72)]
    hair_cap2('hair', hm, table, P=1.05, thick=0.013, wave=0.015)
    hair_locks(table, 38, hx * 0.17, (hm, hl, hd), P=1.068, q0=(0.80, 0.95), qe_jit=0.06, tuck=0.015, K=9, bend_fn=lambda a: (0.30 * math.sin(a * 5)) + 0.2 * (1 if a >= 0 else -1) * (1 if abs(a) < 1.6 else 0.0), flick_fn=lambda a: 0.016 * H if abs(a) > 1.4 else 0.0, curl_fn=lambda a: 0.004 * H)
    for i in range(7):
        a = RNG.uniform(-1.0, 1.0); wisp(f'wisp{i}', hm, a, RNG.uniform(0.6, 0.9), RNG.uniform(0.04, 0.07) * H, (RNG.normal(0, 1), 0.7, 0.3), curl=RNG.choice([-1, 1]))
    bc = (0, hcy + hy * 1.08, hcz - hz * 0.28)
    for k, (dx, dy, dz, r) in enumerate(((0, 0, 0, 0.26), (0.18, -0.05, 0.02, 0.18), (-0.16, -0.02, 0.0, 0.19), (0.04, 0.12, -0.05, 0.16), (-0.05, -0.08, -0.10, 0.17))):
        small_ball(f'bun{k}', hm if k % 2 == 0 else hl, (bc[0] + dx * hx, bc[1] + dy * hy, bc[2] + dz * hz), (hx * r, hy * r * 0.9, hz * r), 'Head', seg=16, rings=10)
    torus('scrunchie', hmat('scrunchieRed', '#cf4a4a', 0.7), (bc[0], bc[1] - hy * 0.10, bc[2]), hx * 0.20, 0.014 * H, (0, 1, 0), n=20, m=8)
FOLK_DISPATCH['rose'] = outfit_rose

# ================================================================ BABY (swaddled; Rose's baby)
def outfit_baby():
    common_skin_parts()
    for nm in ('Leftsleeve', 'Rightsleeve', 'hips', 'Leftleg', 'Rightleg', 'top'):
        o = OBJ(nm)
        if o is not None: bpy.data.objects.remove(o, do_unlink=True)
    ny_ = neck_y - 0.012 * H
    shapes = [('e', (0, chest_y - 0.01 * H, 0.004 * H), (torso_rx * 1.10, 0.150 * H, torso_rx * 0.98), 24, 14, 0),
              ('c', (0, hip_y + 0.12 * H, 0.0), (0, 0.020 * H, 0.060 * H), torso_rx * 1.02, torso_rx * 0.52, 20),
              ('e', (0, hip_y + 0.02 * H, 0.020 * H), (torso_rx * 0.90, 0.17 * H, torso_rx * 0.80), 24, 14, 0)]
    sw_m = smooth_fabric('babyFlannel', lambda U, V_: (hexs('#f6f0e2')[None, None, :] * (1 - lattice_glyph(U, V_, 8, 8, g_star, 0.075, edge=0.006)[..., None]) + hexs('#9bbde0')[None, None, :] * lattice_glyph(U, V_, 8, 8, g_star, 0.075, edge=0.006)[..., None]), res=192, rough=0.97, nap=0.03)
    sw = blob('swaddle', sw_m, shapes, V * 0.8, keep=0.5, smooth_it=8)
    skin(sw, ['Hips', 'Spine', 'Spine1', 'Spine2', 'LeftUpLeg', 'RightUpLeg'], power=3)
    sy0, sy1 = yrange(sw); uv_cyl(sw, (0, 0, 0), (0, 1, 0), sy0, sy1, turns=2.0, vrep=(sy1 - sy0) / 0.16)
    sb = bvh_of(sw)
    fold = hmat('swaddleFold', '#efe7d4', 0.97)
    for k, (xa, xb) in enumerate(((-0.8, 0.6), (-0.7, 0.8))):
        pts = front_pts(sb, [(torso_rx * (xa + (xb - xa) * t), chest_y + 0.07 * H - (0.17 + 0.04 * k) * H * t) for t in [i / 7 for i in range(8)]], 0.008)
        if len(pts) > 3: tube(f'fold{k}', fold, pts, 0.030 * H, 0.0075 * H, seg=8, bones=('Spine', 'Spine1', 'Spine2'), cap=True)
    lathe('wrapcollar', fold, (0, ny_ - 0.040 * H, 0.0), (0, ny_ + 0.010 * H, 0.0), lambda t, ang: (limb * (1.55 + 0.35 * (1 - t)), limb * (1.45 + 0.35 * (1 - t))), n_u=30, n_v=4, bones=['Spine2', 'Neck'])
    # soft knitted hat with a pompom; a few wisps of hair at the sides
    capm_ = vc_mat('babyHat', 0.97)
    cap = hair_cap2('babyhat', capm_, [(0.0, 0.34), (1.2, 0.18), (2.2, 0.10), (math.pi, 0.06)], P=1.065, thick=0.014)
    set_vcol(cap, lambda p: hex3('#f4efe3') * (0.94 + 0.06 * math.sin(p.x * 900) * math.sin(p.y * 900)))
    ring_tube('hatrib', (0, hcy + hy * 0.22, hcz), hx * 1.00, hz * 0.99, 0.018 * H, hmat('hatRibB', '#a9c8e6', 0.95), ['Head'])
    small_ball('pompom', hmat('pomB', '#f7f3ea', 0.97), (0, hcy + hy * 1.04, hcz), (0.050 * H, 0.050 * H, 0.050 * H), 'Head', seg=14, rings=9)
FOLK_DISPATCH['baby'] = outfit_baby
