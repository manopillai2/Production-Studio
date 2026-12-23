# outfit70.py: the ep 70 costumes and hair (exec'd by build_cartoon.py after cloth57, lib57, lib55, lib63; shares their globals). PLAN.md section 2.
def add_bone(name, h, t, parent):
    bpy.ops.object.select_all(action='DESELECT'); rig.select_set(True); bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode='EDIT'); bone(name, tuple(h), tuple(t), parent); bpy.ops.object.mode_set(mode='OBJECT')
def tartan(P, cell, red='#c62f36', dark='#7d1f2c', green='#2f5d48', cream='#f6e6c4', yellow='#eebb3c'):
    P.put(np.ones_like(P.S), red)
    for u in (P.S, P.T):
        k = (u / cell) % 1.0
        for c0, w, c in ((0.25, 0.13, dark), (0.70, 0.10, green), (0.48, 0.022, cream), (0.93, 0.020, yellow)):
            m = P.cov((np.abs(k - c0) - w) * cell)
            P.col = P.col * (1 - 0.62 * m[..., None]) + np.array(P_hex(c)) * (0.62 * m[..., None])
    P.twill(0.0065, 0.0004)
def P_hex(c):
    t = tile_paint(0.01, 0.01, 4, 4, c); return t.col.reshape(-1, 3)[0]
def loose(name, col, hem, flare, folds=0.04, hip=None, w=None, rz=0.90, over=(), lift=0.006, arange=None, chest=1.04, waist=1.05, top=None, wv=(6, 9, 13), **kw):
    hip = hip or (1.06 + (flare - 1) * 0.45)
    keys = [(NT, NECK_R * 1.08, NECK_R * 1.02), (shoulder_y - 0.020 * H, TRX * 0.96, TRX * 0.76), (chest_y, TRX * chest, TRX * chest * 0.88), (WAIST, TRX * waist, TRX * waist * 0.88), (hip_y - 0.004 * H, TRX * hip, TRX * hip * rz), (hem, TRX * flare, TRX * flare * rz)]
    ex = dict(arange=arange) if arange else {}
    return Loft(name, NT, hem, keys, bvh=body_bvh(), na=80, folds=folds, waves=wv, back_drop=0.010 * H, top_fn=top or neck_fn(), weights=w or kid_w, hang=WAIST, drape=0.6, dil=3, over=over, lift=lift, **ex, **kw)
def kid_w(p):
    if p.y >= hip_y + 0.05 * H: return body_w(p)
    s = sm01((hip_y + 0.05 * H - p.y) / (0.13 * H)) * 0.92; wl = sm01(0.5 + p.x / (torso_rx * 1.0))
    k = 0.6 * sm01(-p.z / (torso_rx * 0.25)) if p.z < 0 else 0.0       # the back panel follows the pelvis (no balloon in a squat)
    return {'Hips': 1 - s * (1 - k), 'LeftUpLeg': s * wl * (1 - k), 'RightUpLeg': s * (1 - wl) * (1 - k)}
def seams(P, g, col, al=(1.6, -1.6)):
    for a_ in al: P.seam(np.abs(P.S - a_ * g.ref_r), P.T, col, stitch=False)
def drop_under():
    for n in ('top', 'hips', 'Leftleg', 'Rightleg', 'Leftsleeve', 'Rightsleeve', 'Leftshorts', 'Rightshorts'):
        o = OBJ(n)
        if o: bpy.data.objects.remove(o, do_unlink=True)
def legs(col, kind, radii=(1.10, 0.98, 0.86), top=None, bottom=None):
    for side in SIDES:
        def tt(Q):
            if kind == 'rib': Q.rib(TAU * Q.r_ref / 30, 0.0009)
            elif kind == 'cord': Q.cord(0.0085, 0.0012)
            else: Q.cotton()
        leg57(side, col, tt, top or hip_y + 0.004 * H, radii_k=radii, bottom=bottom)
def round_collar(g, col, thread, over=(), drop=0.046):
    c = Loft('collar', NT + 0.004 * H, NT - 0.08 * H, [(NT, NECK_R, NECK_R), (NT - 0.08 * H, NECK_R, NECK_R)], over=[g, *over], lift=0.0135, na=96, top_fn=neck_fn(NT + 0.004 * H),
             hem_fn=lambda a: NT - drop * H - 0.010 * H * np.cos(a) + 0.036 * H * np.exp(-(a / 0.10) ** 2) + 0.030 * H * np.exp(-((np.abs(a) - math.pi) / 0.12) ** 2), rows=8, dil=1)
    Q = c.paint(768, 128, col); Q.cotton(0.0050, 0.0004); Q.stitches((Q.T - Q.g['HEM']) - 0.007 * H, Q.S, thread)
    c.mesh(Q.save(NAME + 'collar', 0.9), neck=NECK_R, facing=0.008, thick=0.004)
def band_arc(name, material, z0, r, P=1.10, span=1.75, flat=0.45):
    """a hairband over the crown from ear to ear"""
    pts, nor = [], []
    for i in range(29):
        u = -span + 2 * span * i / 28; n = Vector((math.sin(u) / hx, math.cos(u) / hy, 0.10)).normalized()
        pts.append(Vector((hx * P * math.sin(u), head_c[1] + hy * P * math.cos(u), head_c[2] + z0 * hz))); nor.append(Vector((math.sin(u), math.cos(u), 0)))
    uv_tube(name, material, pts, r, seg=12, tile=0.12, bone='Head', normals=nor, rt=r * flat)
    return pts
def bow(name, material, knot_m, at, k=1.0):
    for s in (-1, 1): small_ball(f'{name}{s}', material, tuple(at + Vector((s * hx * 0.17 * k, hy * 0.02, 0))), (hx * 0.18 * k, hy * 0.115 * k, hz * 0.08 * k), 'Head', seg=18, rings=12, tilt=s * 22)
    small_ball(name + 'knot', knot_m, tuple(at + Vector((0, 0, hz * 0.03 * k))), (hx * 0.07 * k, hy * 0.08 * k, hz * 0.08 * k), 'Head', seg=14, rings=9)

# ================================================================ ISLA: cornflower pinafore, white round collar, cream sleeves, mustard tights, red wellies, copper bob, tartan band
def outfit_isla70():
    common_skin_parts(); blue, thread = '#5b86d6', '#e9f0ff'
    g = loose('pinafore', blue, knee_y + 0.020 * H, 1.50, folds=0.055, hip=1.18)
    P = g.paint(1024, 1024, blue); P.cord(0.0075, 0.0010)
    hh = hem_stitch(P, thread, at=0.012, double=True); P.put(P.cov(np.abs(hh - 0.038 * H) - 0.0042 * H), '#f7f3e8')
    seams(P, g, '#3f66b0', (1.6, -1.6, math.pi)); P.put(P.cov(np.abs(P.T - WAIST) - 0.0055 * H), '#456fc2'); P.stitches(np.abs(P.T - WAIST) - 0.0075 * H, P.S, thread)
    g.fold_shade(P); m = P.save(NAME + 'pinafore', 0.92)
    def pk(Q, S, T):
        Q.cotton(0.0050, 0.0004); Q.put(Q.cov(np.abs(T - 0.024 * H) - 0.0045 * H), '#f7f3e8')
        for k in range(7):
            an = TAU * k / 7; Q.disc(0.0088 * H * math.cos(an), -0.006 * H + 0.0088 * H * math.sin(an), 0.0050 * H, 0.0050 * H, '#ffffff', 0.0004)
        Q.disc(0.0, -0.006 * H, 0.0052 * H, 0.0052 * H, '#f6c12e', 0.0006)
    for sg in (-1, 1): patch(f'pocket{sg}', g, sg * 0.62, hip_y + 0.030 * H, 0.080 * H, 0.072 * H, pk, blue, lift=0.0060, shape='pocket', edge=thread, res=192)
    for k, y in enumerate((chest_y + 0.004 * H, chest_y - 0.042 * H)): btn_on(f'btn{k}', g, 0.0, y, 0.0095, '#fbf7ee', '#3f66b0', holes=2, lift=0.0045)
    g.mesh(m, neck=NECK_R, facing=0.03, thick=0.005); round_collar(g, '#fffdf8', '#c9d4ea')
    for side in SIDES:
        def tex(Q):
            Q.cotton(); c = Q.cov(Q.T - 0.028 * H); Q.put(c, '#fffdf8'); Q.stitches(np.abs(Q.T - 0.028 * H), Q.S, '#d8cba6')
        sleeve57(side, '#f7ecd2', tex, k=1.06, rough=0.95, wrist_k=1.10)
    drop_under(); legs('#dda62e', 'rib', (1.04, 0.98, 0.90)); hands(); boots62('#d8343a', high=0.150, sole_c='#8e1f27', roll='#f4e9d8')
    hm, hl, hd = hair_cols('is'); mats = (hm, hl, hd)
    table = [(0.0, 0.60), (0.55, 0.50), (0.95, 0.10), (1.25, -0.40), (1.7, -0.66), (2.6, -0.74), (math.pi, -0.76)]
    hair_cap2('hair', hm, table, P=1.075, thick=0.016)
    for i in range(27):       # the bob: straight clumps to the chin, the ends just turning under
        a = 0.98 + (TAU - 1.96) * i / 26; a = a if a <= math.pi else a - TAU
        lock(f'bob{i}', mats[(i * 2) % 3], a, 0.62, -0.74 - 0.03 * math.cos(a), hx * 0.235, P=1.085, flick=0.17, tuck=0.05, K=11, taper=0.4)
    for i in range(9):        # the straight fringe
        a = -0.80 + 1.60 * i / 8; lock(f'fringe{i}', mats[(i + 1) % 3], a * 0.55, 0.90, 0.44 + 0.02 * abs(a), hx * 0.200, P=1.085, bend=a * 0.45, K=9)
    T = tile_paint(0.12, 0.06, 512, 256, '#c62f36'); tartan(T, 0.03); tm = T.save(NAME + 'tartan', 0.85)
    band_arc('hairband', tm, 0.10, 0.0165 * H, P=1.125); at = Vector((hx * 0.50, head_c[1] + hy * 1.05, head_c[2] + hz * 0.20)); bow('bow', tm, hmat('bowK', '#a8242c', 0.8), at)

# ================================================================ RAFI: cream and teal striped jumper, mustard cords, yellow wellies, teal bobble hat, coils
def outfit_rafi70():
    common_skin_parts(); cream, teal, thread = '#f4ead2', '#1f8f92', '#fff8e6'; hem = hip_y - 0.020 * H
    g = loose('jumper', cream, hem, 1.14, folds=0.028, hip=1.12, w=body_w)
    P = g.paint(1024, 768, cream); hh = P.T - P.g['HEM']; per = 0.072 * H
    P.put(P.cov((np.abs(((P.T - hem) % per) - per * 0.5) - per * 0.25)) * P.cov(0.036 * H - hh), teal); P.knit(TAU * g.ref_r / 104, 0.0100, 0.0013)
    hb = P.cov(hh - 0.030 * H); P.put(hb, teal); P.rib(TAU * g.ref_r / 70, mask=hb); seams(P, g, '#cdbf9c'); g.fold_shade(P)
    g.mesh(P.save(NAME + 'jumper', 0.96), neck=NECK_R, facing=0.02, thick=0.005)
    nb = Loft('crew', NT + 0.008 * H, NT - 0.022 * H, [(NT, NECK_R, NECK_R), (NT - 0.03 * H, NECK_R, NECK_R)], over=[g], lift=0.0105, na=72, top_fn=neck_fn(NT + 0.008 * H), hem_fn=lambda a: NT - 0.022 * H - 0.009 * H * np.cos(a), rows=5, dil=1)
    Q = nb.paint(512, 64, teal); Q.rib(TAU * nb.ref_r / 54, 0.0016); nb.mesh(Q.save(NAME + 'crew', 0.95), neck=NECK_R, facing=0.006, thick=0.0035)
    for side in SIDES:
        def tex(Q):
            Q.put(Q.cov(np.abs((Q.T % per) - per * 0.5) - per * 0.25), teal); Q.knit(TAU * Q.r_ref / 26, 0.0100, 0.0012)
            c = Q.cov(Q.T - 0.030 * H); Q.put(c, teal); Q.rib(TAU * Q.r_ref / 20, mask=c)
        sleeve57(side, cream, tex, k=1.08, rough=0.96, wrist_k=1.14)
    st = Loft('seat', hip_y + 0.05 * H, hip_y - 0.045 * H, [(hip_y + 0.05 * H, TRX * 1.0, TRX * 0.80), (hip_y, TRX * 1.08, TRX * 0.88), (hip_y - 0.045 * H, TRX * 1.00, TRX * 0.76)], bvh=body_bvh(), lift=0.004, na=60, folds=0.006, waves=(4, 7, 9), rows=12, drape=0.2, top_fn=lambda a: hip_y + 0.05 * H + 0 * a, hem_fn=lambda a: hip_y - 0.045 * H + 0 * a)
    P = st.paint(512, 256, '#d79e2c'); P.cord(0.0085, 0.0012); st.mesh(P.save(NAME + 'seat', 0.95), facing=0.01)
    drop_under(); legs('#d79e2c', 'cord', (1.26, 1.14, 1.02)); hands(); boots62('#f6c62e', high=0.150, sole_c='#a8781a', roll='#fff3c4')
    mats = hair_cols('ra'); table = [(0.0, 0.62), (0.62, 0.54), (1.30, 0.06), (2.0, -0.38), (2.6, -0.58), (math.pi, -0.64)]
    hair_cap2('hair', mats[0], table, P=1.045); curls(table, 170, 0.100, mats, P=1.055)
    hat = [(0.0, 0.70), (0.62, 0.62), (1.30, 0.36), (2.0, 0.14), (math.pi, 0.04)]
    for o_ in [o for o in bpy.data.objects if o.name.startswith('m_curl') and max(v.co.z for v in o.data.vertices) > head_c[1] + hy * 0.46]: bpy.data.objects.remove(o_, do_unlink=True)
    for i in range(17):
        a = -1.12 + 2.24 * i / 16; r = hx * 0.088 * (1 + 0.2 * math.sin(i * 2.1)); small_ball(f'fcurl{i}', mats[i % 3], tuple(hair_point(a, 0.61 - 0.10 * a * a, 1.075)), (r, r, r), 'Head', seg=10, rings=7)
    hat57('#1f9296', hat, P=1.145, pom='#f8c832', pom_r=0.27, brim=0.15, brim_col='#187a7e')

# ================================================================ PIP: lilac quilted waistcoat, white top, grey leggings, green wellies, black hair with one top sprout
def outfit_pip70():
    common_skin_parts(); white, lil, lil2 = '#fbf8f1', '#b99ade', '#9a78c6'
    g = loose('top70', white, knee_y + 0.075 * H, 1.26, folds=0.040, hip=1.16)
    P = g.paint(768, 512, white); P.cotton(); hh = hem_stitch(P, '#cbbfe0', at=0.010); P.put(P.cov(np.abs(hh - 0.024 * H) - 0.0036 * H), '#c9b2e6'); seams(P, g, '#d9d2c4'); g.fold_shade(P); g.mesh(P.save(NAME + 'top', 0.95), neck=NECK_R, facing=0.025, thick=0.005)
    def gap(y): return float(np.interp(y, [hip_y, chest_y, NT], [0.30, 0.20, 0.16]))
    v = Loft('gilet', NT, hip_y - 0.022 * H, coat_keys(hip_y - 0.022 * H, 1.12, 1.20, 1.22, rzk=0.92, chest=1.10), bvh=body_bvh(), over=[g], lift=0.012, na=76, folds=0.014, waves=(5, 8, 11), top_fn=neck_fn(NT + 0.002 * H, 0.012), arange=lambda y: (gap(y), TAU - gap(y)), weights=body_w, dila=2, dil=1)
    P = v.paint(1024, 768, lil); q = 0.052 * H
    for d in ((P.S + P.T) / 1.4142, (P.S - P.T) / 1.4142):
        k = np.abs((d % q) - q * 0.5); P.shade(1 - 0.10 * np.exp(-((q * 0.5 - k) / (0.006 * H)) ** 2)); P.stitches(np.abs(q * 0.5 - k), P.S, '#e4d5f6')
    hh = P.T - P.g['HEM']; A = P.g['A']; gy_ = np.linspace(P.T.min(), P.T.max(), 64); G = np.interp(P.T, gy_, [gap(y) for y in gy_]); edge = np.where(A < math.pi, A - G, TAU - G - A) * v.ref_r
    for d_ in (hh, edge): P.put(P.cov(d_ - 0.011 * H), lil2)
    v.fold_shade(P); v.mesh(P.save(NAME + 'gilet', 0.9), neck=NECK_R * 1.05, facing=0.02, thick=0.012)
    for k, y in enumerate((chest_y, WAIST + 0.01 * H)):
        a = gap(y) + 0.05; btn_on(f'btn{k}', v, a, y, 0.012, '#f6c84a', '#8a6a1c', holes=2, lift=0.010)
    for side in SIDES:
        def tex(Q): Q.cotton(); Q.put(Q.cov(np.abs(Q.T - 0.020 * H) - 0.0040 * H), '#c9b2e6')
        sleeve57(side, white, tex, k=1.08, rough=0.95, wrist_k=1.12)
    drop_under(); legs('#a9adb6', 'rib', (1.10, 1.02, 0.92)); hands(); boots62('#55a65a', high=0.155, sole_c='#2f6d36', roll='#e6f4dc')
    mats = hm, hl, hd = hair_cols('pi'); table = [(0.0, 0.58), (0.62, 0.46), (1.30, -0.06), (2.0, -0.44), (2.6, -0.62), (math.pi, -0.68)]
    hair_cap2('hair', hm, table, P=1.058, thick=0.013)
    for i in range(7):
        a = -0.75 + 1.5 * i / 6; lock(f'fr{i}', mats[(i + 1) % 3], a * 0.6, 0.86, 0.46 + 0.05 * abs(a), hx * 0.17, P=1.070, bend=a * 0.4, K=9)
    for i in range(14):
        a = 1.25 + (TAU - 2.5) * i / 13; a = a if a <= math.pi else a - TAU; lock(f'bk{i}', mats[i % 3], a, 0.55, -0.60, hx * 0.21, P=1.066, flick=0.05, K=9)
    base = Vector((0, fy(1.05), head_c[2] - hz * 0.05))
    torus('scrunchie', hmat('scrGreen', '#7cc04a', 0.8), tuple(base + Vector((0, hy * 0.05, 0))), hx * 0.135, hx * 0.062, (0, 1, 0), n=26, m=10, bones=('Head',))
    add_bone('Sprout1', base, base + Vector((0, hy * 0.30, 0)), 'Head'); add_bone('Sprout2', base + Vector((0, hy * 0.30, 0)), base + Vector((0, hy * 0.55, 0)), 'Sprout1')
    def sw(p):
        k = sm01((p.y - base.y - hy * 0.08) / (hy * 0.18)); k2 = sm01((p.y - base.y - hy * 0.26) / (hy * 0.16)); return {'Head': 1 - k, 'Sprout1': k * (1 - k2), 'Sprout2': k * k2}
    for i in range(10):
        an = TAU * i / 10; o_ = Vector((math.sin(an), 0, math.cos(an))); r1 = 0.20 + 0.05 * (i % 2)
        pts = [base + o_ * hx * 0.05, base + o_ * hx * 0.09 + Vector((0, hy * 0.16, 0)), base + o_ * hx * r1 + Vector((0, hy * 0.36, 0)), base + o_ * hx * (r1 + 0.16) + Vector((0, hy * (0.34 + 0.05 * (i % 3)), 0))]
        o = tube(f'sprout{i}', mats[i % 3], pts, [hx * 0.07, hx * 0.085, hx * 0.075, hx * 0.015], seg=8, bones=None); set_weights(o, sw)

# ================================================================ GRANNY MAE: cream blouse, heather ankle skirt, long sage cardigan, tartan shawl, low bun
def outfit_mae70():
    common_skin_parts(); bv = body_bvh(); cream, plum, sage = '#fbf4e2', '#80608f', '#93b18f'; hemy = 0.085 * H
    d = Loft('dress', NT, hemy, [(NT, NECK_R * 1.05, NECK_R), (shoulder_y - 0.020 * H, TRX * 0.95, TRX * 0.74), (chest_y, TRX * 1.04, TRX * 0.90), (WAIST, TRX * 0.96, TRX * 0.84), (hip_y - 0.02 * H, TRX * 1.20, TRX * 1.02), (knee_y, TRX * 1.32, TRX * 1.14), (hemy, TRX * 1.46, TRX * 1.28)],
             bvh=bv, na=88, folds=0.060, waves=(7, 10, 15), back_drop=0.012 * H, weights=skirt_w, hang=WAIST - 0.02 * H, top_fn=neck_fn(), drape=0.4)
    P = d.paint(1024, 1024, plum); P.herring(0.020, 0.0085, 0.0005, light='#91719f'); up = P.cov((WAIST - 0.004 * H) - P.T); P.put(up, cream); hem_stitch(P, '#cbb2d6', at=0.014, double=True)
    P.put(P.cov(np.abs(P.T - WAIST) - 0.010 * H), '#6a4d79'); P.seam(np.abs(P.S), P.T, '#d8caa4', mask=up); seams(P, d, '#6a4d79', (1.6, -1.6, math.pi)); d.fold_shade(P); d.mesh(P.save(NAME + 'dress', 0.93), neck=NECK_R, facing=0.02, thick=0.005)
    for k in range(3): btn_on(f'blb{k}', d, 0.0, chest_y + (0.035 - 0.035 * k) * H, 0.0062, '#ffffff', '#cbbf9c', holes=2, lift=0.003)
    def gap(y): return float(np.interp(y, [knee_y, hip_y, WAIST, chest_y, NT + 0.02 * H], [0.86, 0.66, 0.50, 0.42, 0.20]))
    hc = knee_y + 0.085 * H
    c = Loft('cardigan', NT, hc, coat_keys(hc, 1.12, 1.32, 1.46, rzk=0.90), bvh=bv, over=[d], lift=0.008, na=84, folds=0.034, waves=(7, 10, 13), back_drop=0.014 * H, top_fn=neck_fn(), arange=lambda y: (gap(y), TAU - gap(y)), weights=skirt_w, dila=2)
    P = c.paint(1024, 1024, sage); A = P.g['A']; gy_ = np.linspace(P.T.min(), P.T.max(), 96); G = np.interp(P.T, gy_, [gap(y) for y in gy_]); edge = np.where(A < math.pi, A - G, TAU - G - A) * c.ref_r
    P.knit(TAU * c.ref_r / 120, 0.0115, 0.0013); S0 = P.S; P.S = edge; P.cable(0.070 * H, width=0.030 * H, period=0.062 * H); P.S = S0; hh = P.T - P.g['HEM']
    b1 = P.cov(edge - 0.022 * H); b2 = P.cov(hh - 0.028 * H); P.put(b1, '#7f9f7c'); P.put(b2, '#7f9f7c'); P.rib(TAU * c.ref_r / 112, mask=b2); seams(P, c, '#dbe6d2', (1.55, TAU - 1.55)); c.fold_shade(P)
    c.mesh(P.save(NAME + 'cardigan', 0.96), neck=NECK_R, thick=0.0055)
    for k in range(4):
        y = WAIST + 0.045 * H - k * 0.045 * H; a = gap(y) + 0.011 * H / c.radius(gap(y), y); btn_on(f'cb{k}', c, a, y, 0.0085, '#a9713f', '#6e4a26', holes=2, lift=0.004)
    # user, 22 Dec 2026: the red tartan shawl looked like a Christmas sweater and did not fit; now her own cardigan with a soft cream round collar and a small daisy brooch
    round_collar(c, '#fff8ea', '#d9b7c6', over=[d], drop=0.050)
    bp = d.pos(0.0, NT - 0.055 * H, 0.020 * H)
    for k in range(8): small_ball(f'brp{k}', hmat('brpetal', '#ffffff', 0.6), tuple(Vector(bp) + Vector((math.sin(k * TAU / 8) * 0.0105 * H, -0.001 * H, math.cos(k * TAU / 8) * 0.0105 * H))), (0.0058 * H, 0.0030 * H, 0.0058 * H), 'Spine2', seg=10, rings=7)
    small_ball('brooch', hmat('brooch', '#f2c24a', 0.4), tuple(Vector(bp) + Vector((0, -0.003 * H, 0))), (0.0060 * H, 0.0042 * H, 0.0060 * H), 'Spine2', seg=14, rings=9)
    for side in SIDES:
        def tex(Q):
            Q.knit(TAU * Q.r_ref / 30, 0.0115); k = Q.cov(Q.T - 0.026 * H); Q.put(k, '#7f9f7c'); Q.rib(TAU * Q.r_ref / 24, mask=k)
        sleeve57(side, sage, tex, k=1.08, rough=0.96, wrist_k=1.12)
    drop_under()
    for side in SIDES:
        def st(Q): Q.rib(TAU * Q.r_ref / 30, 0.0008)
        leg57(side, '#d8c3a4', st, 0.17 * H, radii_k=(0.92, 0.90, 0.86))
    hands(); shoe60('#6b4428', sole_c='#3f281a', lace='#e8d6b4', kind='leather', rim='#8a5c3a')
    mats = hm, hl, hd = hair_cols('ma'); table = [(0.0, 0.64), (0.62, 0.48), (1.30, -0.06), (2.0, -0.42), (2.6, -0.62), (math.pi, -0.66)]
    hair_cap2('hair', hm, table, P=1.06, thick=0.014)
    for sg in (-1, 1):
        for k, (a0, q0, qe, b, mt) in enumerate(((0.05, 0.90, 0.16, 1.45, hl), (0.04, 0.95, 0.42, 1.50, hd), (0.40, 0.90, -0.10, 1.10, hm), (0.7, 0.80, -0.28, 1.0, hl))): lock(f'part{sg}{k}', mt, sg * a0, q0, qe, hx * 0.19, P=1.062, bend=sg * b, K=10)
    bc = Vector((0, fy(-0.28), head_c[2] - hz * 1.13)); small_ball('bun', hm, tuple(bc), (hx * 0.42, hy * 0.36, hz * 0.32), 'Head', seg=28, rings=18)
    for k in range(8):
        pts = []
        for i in range(12):
            t = i / 11; r = 0.42 * math.sin(0.3 + 1.25 * t); an = TAU * k / 8 + 1.7 * t; pts.append(bc + Vector((hx * r * math.cos(an), hy * 0.86 * r * math.sin(an), -hz * 0.33 * math.cos(0.3 + 1.25 * t))))
        tube(f'coil{k}', mats[k % 3], pts, [hx * (0.03 + 0.045 * math.sin(math.pi * i / 11)) for i in range(12)], seg=8, bones=('Head',))

# ================================================================ NANA FERN: marigold knee coat over a teal dress, cream stockings, navy shoes, straw hat with a blue ribbon, white curls
def outfit_fern70():
    common_skin_parts(); bv = body_bvh(); teal, gold = '#1f8283', '#eab336'; hemd = knee_y - 0.42 * (knee_y - ankle_y)
    d = Loft('dress', NT, hemd, [(NT, NECK_R * 1.05, NECK_R), (shoulder_y - 0.020 * H, TRX * 0.95, TRX * 0.74), (chest_y, TRX * 1.04, TRX * 0.88), (WAIST, TRX * 0.96, TRX * 0.84), (hip_y - 0.02 * H, TRX * 1.18, TRX * 1.0), (hemd, TRX * 1.50, TRX * 1.32)], bvh=bv, na=84, folds=0.055, waves=(7, 10, 14), back_drop=0.010 * H, weights=skirt_w, hang=WAIST, top_fn=neck_fn(), drape=0.4)
    P = d.paint(1024, 1024, teal); P.cotton(); hh = hem_stitch(P, '#bfe6df', at=0.012, double=True); P.put(P.cov(np.abs(hh - 0.032 * H) - 0.004 * H), '#f4e6b8'); d.fold_shade(P); d.mesh(P.save(NAME + 'dress', 0.93), neck=NECK_R, facing=0.02, thick=0.005)
    hc = knee_y + 0.010 * H
    def gap(y): return float(np.interp(y, [hc, WAIST, chest_y, NT], [0.26, 0.05, 0.12, 0.36]))
    c = Loft('coat', NT, hc, coat_keys(hc, 1.08, 1.28, 1.56, rzk=0.90), bvh=bv, over=[d], lift=0.009, na=88, folds=0.040, waves=(6, 9, 13), back_drop=0.012 * H, top_fn=neck_fn(), arange=lambda y: (gap(y), TAU - gap(y)), weights=skirt_w, dila=2)
    P = c.paint(1024, 1024, gold); P.felt(0.045); A = P.g['A']; gy_ = np.linspace(P.T.min(), P.T.max(), 96); G = np.interp(P.T, gy_, [gap(y) for y in gy_]); edge = np.where(A < math.pi, A - G, TAU - G - A) * c.ref_r
    hh = P.T - P.g['HEM']; P.stitches(edge - 0.010 * H, P.T, '#b9831a'); P.stitches(hh - 0.012 * H, P.S, '#b9831a')
    for a_ in (0.75, TAU - 0.75, 2.4, TAU - 2.4): P.seam(np.abs((A - a_) * c.ref_r), P.T, '#b9831a')
    c.fold_shade(P); c.mesh(P.save(NAME + 'coat', 0.95), neck=NECK_R, thick=0.0065)
    for k in range(4):
        y = chest_y - 0.005 * H - k * 0.052 * H; btn_on(f'cb{k}', c, gap(y) + 0.013 * H / c.radius(gap(y), y), y, 0.0110, '#1f8283', '#f4e6b8', holes=4, lift=0.005)
    def pk(Q, S, T): Q.felt(0.045); Q.stitches(np.abs(T - 0.018 * H), S, '#b9831a')
    for sg in (-1, 1): patch(f'pocket{sg}', c, sg * 0.90, hip_y - 0.004 * H, 0.072 * H, 0.062 * H, pk, gold, lift=0.0065, shape='pocket', edge='#b9831a', res=192, weights=skirt_w)
    round_collar(c, '#f3c75c', '#b9831a', over=[d], drop=0.040)
    for side in SIDES:
        def tex(Q): Q.felt(0.045); Q.put(Q.cov(Q.T - 0.024 * H), '#d99f28'); Q.stitches(np.abs(Q.T - 0.026 * H), Q.S, '#b9831a')
        sleeve57(side, gold, tex, k=1.12, rough=0.95, wrist_k=1.22)
    drop_under()
    for side in SIDES:
        def st(Q): Q.rib(TAU * Q.r_ref / 34, 0.0006)
        leg57(side, '#f1e4c8', st, knee_y + 0.02 * H, radii_k=(1.0, 0.98, 0.88))
    hands(); shoe60('#2b3a6e', sole_c='#1a2446', kind='leather', rim='#4a5c98')
    mats = hair_cols('fe'); table = [(0.0, 0.58), (0.62, 0.50), (1.30, 0.02), (2.0, -0.40), (2.6, -0.60), (math.pi, -0.64)]
    hair_cap2('hair', mats[0], table, P=1.05); curls(table, 210, 0.125, mats, P=1.065)
    rim = lambda a: 0.60 - 0.34 * (0.5 - 0.5 * math.cos(a))         # tipped back: high over the forehead, lower behind
    for o_ in [o for o in bpy.data.objects if o.name.startswith('m_curl')]:
        v = sum((x.co for x in o_.data.vertices), Vector()) / len(o_.data.vertices); a = math.atan2(v.x, -v.y - head_c[2])
        if v.z > head_c[1] + hy * (rim(a) + 0.10): bpy.data.objects.remove(o_, do_unlink=True)
    for i in range(17):
        a = -1.15 + 2.3 * i / 16; r = hx * 0.105 * (1 + 0.2 * math.sin(i * 1.9)); small_ball(f'fc{i}', mats[i % 3], tuple(hair_point(a, 0.555 - 0.10 * a * a, 1.08)), (r, r, r), 'Head', seg=10, rings=7)
    W = tile_paint(0.12, 0.12, 256, 256, '#e9cf92'); k = (W.S / 0.010) % 2 < 1; j = (W.T / 0.010) % 2 < 1; W.col *= np.where(k ^ j, 1.0, 0.86)[..., None]; W.cotton(0.0050, 0.0006); sm_ = W.save(NAME + 'straw', 0.9)
    tb = [(-0.0, rim(0)), (0.62, rim(0.62)), (1.30, rim(1.3)), (2.0, rim(2.0)), (2.6, rim(2.6)), (math.pi, rim(math.pi))]
    hair_cap2('hatcrown', sm_, tb, P=1.17, thick=0.014)
    N, V_, F_, U_ = 72, [], [], []; rows = [(0.0, 0.0), (0.10, -0.015), (0.24, -0.020), (0.36, 0.015), (0.375, 0.035), (0.355, 0.045), (0.22, 0.012), (0.0, 0.035)]
    for i in range(N):
        a = -math.pi + TAU * i / N; b = hair_point(a, rim(a), 1.165); o_ = Vector((math.sin(a), 0, math.cos(a)))
        for r, u in rows: V_.append(b + o_ * hx * r + Vector((0, hy * (u + 0.03 * math.cos(2 * a) * r), 0)))
    n = len(rows)
    for i in range(N):
        i2 = (i + 1) % N
        for q in range(n): q2 = (q + 1) % n; F_.append([i * n + q, i2 * n + q, i2 * n + q2, i * n + q2]); U_.append([(i / 6, q / n), ((i + 1) / 6, q / n), ((i + 1) / 6, (q + 1) / n), (i / 6, (q + 1) / n)])
    o = mesh_obj('hatbrim', V_, F_, sm_, U_)
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); rigid(o, 'Head')
    B = tile_paint(0.12, 0.06, 256, 128, '#3a72c8'); B.rib(0.004, 0.0004); rb = B.save(NAME + 'ribbon', 0.6)
    uv_tube('hatribbon', rb, [hair_point(-math.pi + TAU * i / 64, rim(-math.pi + TAU * i / 64) + 0.09, 1.215) for i in range(64)], 0.0125 * H, seg=10, tile=0.12, bone='Head', closed=True, rt=0.005 * H, normals=[hair_normal(-math.pi + TAU * i / 64, rim(-math.pi + TAU * i / 64)) for i in range(64)])
    bow('hatbow', rb, hmat('bowB', '#2a58a4', 0.6), hair_point(0.95, rim(0.95) + 0.10, 1.27), 1.0)

{'isla70': outfit_isla70, 'rafi70': outfit_rafi70, 'pip70': outfit_pip70, 'mae70': outfit_mae70, 'fern70': outfit_fern70}[NAME]()
INFO_EXTRA['handLeft'] = [round(x, 4) for x in J['LeftHand']]; INFO_EXTRA['footLeft'] = [round(x, 4) for x in J['LeftFoot']]
INFO_EXTRA['headCentre'] = [round(x, 4) for x in head_c]; INFO_EXTRA['headRadii'] = [round(x, 4) for x in head_r]
merge_small()
