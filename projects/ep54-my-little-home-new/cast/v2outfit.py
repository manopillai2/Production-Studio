# v2outfit.py: per-character v2 outfits (exec'd by build_cartoon.py after the body, face and old parts are built)
NAME = SPEC['name']
INFO_EXTRA = {}
def OBJ(n): return bpy.data.objects.get('m_' + n)
def yrange(o):
    ys = [C(v.co)[1] for v in o.data.vertices]; return min(ys), max(ys)
def lin2hex(c):
    c = np.clip(np.array(c), 0, 1); s = np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)
    return '#%02x%02x%02x' % tuple(int(round(x * 255)) for x in s)
def hmat(name, hexcol, rough=0.8): return mat(name, hexcol, rough)
def tint_hex(h, k):      # lighten (k>0) or darken (k<0) a hex colour
    c = hexs(h); c = mixc(c, np.ones(3), k) if k > 0 else c * (1 + k); return '#%02x%02x%02x' % tuple(int(round(x * 255)) for x in np.clip(c, 0, 1))

def section(bvh, y):
    """cross-section of a garment at height y: (cx, cz, rx, rz) from side, front and back rays"""
    hr = hit(bvh, Vector((2.5 * H, y, 0)), Vector((-1, 0, 0))); hl = hit(bvh, Vector((-2.5 * H, y, 0)), Vector((1, 0, 0)))
    if not (hr and hl): return None
    cx = (hr[0].x + hl[0].x) / 2
    hf = hit(bvh, Vector((cx, y, 2.5 * H)), Vector((0, 0, -1))); hb = hit(bvh, Vector((cx, y, -2.5 * H)), Vector((0, 0, 1)))
    if not (hf and hb): return None
    return (cx, (hf[0].z + hb[0].z) / 2, (hr[0].x - hl[0].x) / 2, (hf[0].z - hb[0].z) / 2)

def sections(bvh, y0, y1, n):
    out = []
    for j in range(n + 1):
        s = section(bvh, y0 + (y1 - y0) * j / n)
        out.append(s if s else (out[-1] if out else (0, 0, torso_rx, torso_rx * 0.8)))
    return out

def garment_ring(name, material, bvh, y0, y1, lift, bones, n_v=3, n_u=44, grow=(0.0, 0.0), tile=(1, 1), mod=None, cap=True):
    """a band hugging a vertical garment between heights y0 and y1, `lift` outside it (grow: extra lift at start/end)"""
    S = sections(bvh, y0, y1, n_v)
    def off(t):
        j = min(n_v - 1, int(t * n_v)); k = t * n_v - j
        return (S[j][0] * (1 - k) + S[j + 1][0] * k, S[j][1] * (1 - k) + S[j + 1][1] * k)
    def rad(t, ang):
        j = min(n_v - 1, int(t * n_v)); k = t * n_v - j
        g = lift + grow[0] * (1 - t) + grow[1] * t
        rx = S[j][2] * (1 - k) + S[j + 1][2] * k + g; rz = S[j][3] * (1 - k) + S[j + 1][3] * k + g
        m_ = mod(t, ang) if mod else 1.0
        return (rx * m_, rz * m_)
    return lathe(name, material, (0, y0, 0), (0, y1, 0), rad, n_u=n_u, n_v=n_v * 2, tile=tile, bones=bones, off=off, cap=cap)

def arm_cuff(side, m, material, length, lift, flare=0.0, bone=None, tile=(1, 1)):
    wr, d = Vector(J[side + 'Hand']), Vector(J[side + 'Dir'])
    c0, c1 = wr - d * length, wr + d * (0.010 * H)
    def rad(t, ang):
        r = limb * (1.03 + flare * t - 0.12 * t * t) + lift * (1 - 0.4 * t) + limb * 0.06 * math.exp(-(((t - 0.97) / 0.07) ** 2))
        return (r, r)
    return lathe(side + 'cuff', material, tuple(c0), tuple(c1), rad, n_u=24, n_v=4, tile=tile, fixed=bone or side + 'ForeArm')

def rib_painter(base, alt, cols_per_rib=1):
    return lambda c, r: base if (c // cols_per_rib) % 2 == 0 else alt

def bitmap_on(c, r, r0, c0, bm, period):
    h = len(bm); w = len(bm[0]); rr = r - r0
    if rr < 0 or rr >= h: return False
    cc = (c - c0) % period
    return cc < w and bm[h - 1 - rr][cc] == '#'

TREE = ["...#...", "..###..", "...#...", ".#####.", "..###..", ".#####.", "#######", "...#..."]
TREE = ["...#...", "..###..", ".#####.", "..###..", ".#####.", "#######", "...#...", "...#..."]
SNOW7 = ["#..#..#", ".#.#.#.", "..###..", "#######", "..###..", ".#.#.#.", "#..#..#"]
HEART7 = [".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."]
DIAMOND5 = ["..#..", ".#.#.", "#...#", ".#.#.", "..#.."]
ZIG = ["#...#...", ".#.#.#.#", "..#...#."]

def shoe_blob(side, material):
    ankle = J[side + 'Foot']
    sh = blob(side + 'foot', material, [('e', (ankle[0], ankle[1] * 0.62, 0.018 * H), (limb * 1.28, ankle[1] * 0.62, 0.062 * H)),
                                          ('e', (ankle[0], ankle[1] * 0.85, -0.006 * H), (limb * 1.10, ankle[1] * 0.70, limb * 1.10))], V * 0.7, keep=0.4, smooth_it=3)
    skin(sh, [side + 'Foot', side + 'ToeBase']); return sh

def lace_up(side, bvh, lace_mat, n=3, bow=True):
    ax = J[side + 'Foot'][0]
    ys = [0.012 * H + k * 0.018 * H for k in range(n)]
    for k in range(n):
        zc = -0.002 * H + k * 0.021 * H
        for sgn in (1, -1):
            pts = []
            for i in range(6):
                t = i / 5; x = ax + sgn * limb * (0.75 - 1.5 * t); z = zc + (0.006 * H if sgn > 0 else 0.0) * t + (0.006 * H if sgn < 0 else 0.0) * (1 - t)
                h = hit(bvh, Vector((x, H, z)), Vector((0, -1, 0)))
                pts.append((h[0] + h[1] * 0.0032 * H) if h else Vector((x, 0.06 * H, z)))
            tube(side + f'lace{k}{sgn}', lace_mat, pts, 0.0030 * H, seg=5, bones=(side + 'Foot',))
    if bow:
        zb = -0.002 * H + (n - 1) * 0.021 * H + 0.004 * H
        h = hit(bvh, Vector((ax, H, zb)), Vector((0, -1, 0)))
        if h:
            c = h[0] + h[1] * 0.004 * H
            for sg in (-1, 1):
                ball(side + f'bow{sg}', lace_mat, (c.x + sg * 0.012 * H, c.y, c.z + 0.005 * H), (0.011 * H, 0.004 * H, 0.0065 * H), side + 'Foot', tilt=sg * 20)
            ball(side + 'knot', lace_mat, (c.x, c.y, c.z + 0.002 * H), (0.005 * H, 0.0045 * H, 0.005 * H), side + 'Foot')

def common_skin_parts():
    v2_head_skin(); v2_ears()

def tint_legs_skin(side):
    lg = OBJ(side + 'leg')
    if lg is None: return
    lg.data.materials[0] = vc_mat('skinV')
    kn = Vector(J[side + 'Leg'])
    set_vcol(lg, lambda p: mixc(SKIN, mixc(SKIN, CHEEK, 0.7) * 0.97, 0.45 * math.exp(-(((p.y - kn.y) / (0.045 * H)) ** 2) - (((p.z - 0.04 * H) / (0.05 * H)) ** 2) * 0.5)))

# ================================================================ JOHNNY
def outfit_johnny():
    common_skin_parts()
    top = OBJ('top'); tb = bvh_of(top); ty0, ty1 = yrange(top)
    P_green, P_green2, P_cream, P_red, P_blue = '#2f9a62', '#27824f', '#f3ead8', '#c9362f', '#3f78c4'
    # knit jumper: green with a Fair Isle yoke (trees, snowflakes, zigzags), flecked stitches
    cols = 48; rows = int(round((ty1 - ty0) / 0.0145))
    def painter(c, r):
        f = r / rows
        base = P_green if ((c + r // 2) % 11) else P_green2
        yr = int(rows * 0.50)                                   # bottom row of the yoke band
        if 0.40 <= f < 0.43: return P_red
        if 0.43 <= f < 0.455: return P_cream
        r0 = yr + 3
        if r0 <= r < r0 + len(TREE) and bitmap_on(c, r, r0, 2, TREE if (c // 8) % 2 == 0 else SNOW7, 8): return P_cream if (c // 8) % 2 == 0 else P_red
        if r0 - 3 <= r < r0 - 3 + 3 and bitmap_on(c, r, r0 - 3, 0, ZIG, 8): return P_red
        if 0.74 <= f < 0.765: return P_cream
        if 0.765 <= f < 0.79: return P_red
        return base
    fm = cell_fabric('knitJ', cols, rows, painter, px=8, relief=1.0)
    top.data.materials[0] = fm; uv_cyl(top, (0, 0, 0), (0, 1, 0), ty0, ty1, turns=1.0)
    # sleeves: plain knit with cream/red bands and brown elbow patches
    for side, m in SIDES.items():
        sl = OBJ(side + 'sleeve'); sh, wr, d = Vector(J[side + 'Arm']), Vector(J[side + 'Hand']), Vector(J[side + 'Dir'])
        L = (wr - sh).length; rows_s = int(round(L / 0.0145))
        def sp(c, r, rows_s=rows_s):
            f = r / rows_s
            if 0.66 <= f < 0.69: return P_red
            if 0.69 <= f < 0.72: return P_cream
            return P_green if ((c + r // 2) % 11) else P_green2
        sl.data.materials[0] = cell_fabric('knitJs', 16, rows_s, sp, px=8)
        uv_cyl(sl, tuple(sh), tuple(d), 0.0, L, turns=1.0)
        sb = bvh_of(sl)
        # elbow patch: brown suede oval, stitched
        el = Vector(J[side + 'ForeArm'])
        a_, e1_, e2_ = axis_frame(d)
        patch_m = hmat('patchBrown', '#8a5a36', 0.9); thread_m = hmat('thread', '#e8d9b0', 0.8)
        def ray_back(x, y, el=el): return Vector((x, y, -2.5 * H)), Vector((0, 0, 1))
        proj_decal(side + 'elbowpatch', patch_m, sb, rrect(el.x + m * 0.004 * H, el.y, 0.050 * H, 0.062 * H, 3.0), 0.0035 * H, rings=3, seg=24, dome=0.002 * H, ray=ray_back, bones=[side + 'Arm', side + 'ForeArm'], power=4)
        poly = [(el.x + m * 0.004 * H + 0.021 * H * math.cos(t), el.y + 0.027 * H * math.sin(t)) for t in [k * math.tau / 20 for k in range(20)]]
        stitch_dashes(side + 'elbowst', thread_m, sb, poly, 0.0062 * H, 0.0055 * H, 0.004 * H, 0.0018 * H, ray=ray_back, bones=[side + 'Arm', side + 'ForeArm'])
        # ribbed cuff in red
        rib = cell_fabric('ribRed', 16, 6, rib_painter(P_red, '#a8281f'), px=8, relief=1.6, kind='rib')
        arm_cuff(side, m, rib, 0.060 * H, 0.0035 * H, flare=0.0)
    # ribbed hem and neck
    ribh = cell_fabric('ribHem', 48, 8, rib_painter(P_red, '#a8281f'), px=8, relief=1.6, kind='rib')
    garment_ring('hemrib', ribh, tb, ty0 - 0.003 * H, ty0 + 0.050 * H, 0.0035 * H, ['Hips', 'Spine'], n_v=2, grow=(0.004 * H, 0.0))
    # scarf: striped ring with a knot and two tails with fringes
    ny_ = neck_y - 0.015 * H
    sc_a, sc_b = hmat('scarfBlue', P_blue, 0.95), hmat('scarfWhite', '#f3f6fb', 0.95)
    def scarf_painter(c, r): return '#3f78c4' if (r // 2) % 2 == 0 else '#f3f6fb'
    scarf_m = cell_fabric('knitScarf', 24, 12, scarf_painter, px=8, relief=1.0)
    lathe('scarfring', scarf_m, (0, ny_ - 0.030 * H, 0.004 * H), (0, ny_ + 0.020 * H, 0.004 * H),
          lambda t, ang: (limb * (1.75 - 0.25 * (t - 0.5) ** 2 * 4) * 1.0, limb * (1.62 - 0.2 * (t - 0.5) ** 2 * 4)), n_u=32, n_v=4, tile=(1, 1), bones=['Spine2', 'Neck'])
    knot = ball('scarfknot', sc_a, (limb * 0.9, ny_ - 0.012 * H, limb * 1.55), (limb * 0.55, limb * 0.55, limb * 0.42), 'Spine2')
    for k, (x0, x1, y1_, zz) in enumerate(((limb * 0.9, limb * 1.1, ny_ - 0.20 * H, limb * 1.7), (limb * 0.35, limb * 0.2, ny_ - 0.15 * H, limb * 1.75))):
        S = [Vector((x0 + (x1 - x0) * t, ny_ - 0.025 * H + (y1_ - ny_ + 0.025 * H) * t, zz + 0.012 * H * t * (1 - t) * 2)) for t in [i / 8 for i in range(9)]]
        nrm = [Vector((0, 0.15, 1)) for _ in S]
        for i in range(8):
            mm = sc_a if i % 2 == 0 else sc_b
            tube(f'scarftail{k}_{i}', mm, S[i:i + 2], 0.026 * H, 0.0085 * H, seg=8, bones=('Spine1', 'Spine2'), normals=nrm[i:i + 2], cap=False)
        for q in range(6):
            fx = x1 + (q - 2.5) * 0.0085 * H
            tube(f'fringe{k}_{q}', sc_b if q % 2 else sc_a, [Vector((fx, y1_ + 0.004 * H, S[-1].z)), Vector((fx, y1_ - 0.020 * H, S[-1].z + 0.002 * H))], 0.0024 * H, seg=4, bones=('Spine1',))
    # jeans: denim twill with a turn-up, a red knee patch with stitching, topstitched side seams
    def denim(U, V_):
        t = np.sin(math.tau * (U * 7 + V_ * 7)) * 0.5 + 0.5
        base = hexs('#2b3f7a') * (0.87 + 0.22 * t[..., None]); return base
    dm = smooth_fabric('denim', denim, res=192, rough=0.9, nap=0.03)
    hp = OBJ('hips'); hp.data.materials[0] = dm; hy0, hy1 = yrange(hp); uv_cyl(hp, (0, 0, 0), (0, 1, 0), hy0, hy1, turns=6, vrep=(hy1 - hy0) / 0.07)
    for side, m in SIDES.items():
        lg = OBJ(side + 'leg'); lg.data.materials[0] = dm; ly0, ly1 = yrange(lg); lx = J[side + 'UpLeg'][0]
        uv_cyl(lg, (lx, 0, 0), (0, 1, 0), ly0, ly1, turns=3, vrep=(ly1 - ly0) / 0.07)
        lb = bvh_of(lg)
        # turn-up cuff
        cuff_m = hmat('denimCuff', '#4b63a8', 0.9)
        garment_ring(side + 'turnup', cuff_m, lb, ly0 + 0.003 * H, ly0 + 0.040 * H, 0.0042 * H, [side + 'Leg'], n_v=2, n_u=28, grow=(0.0, 0.003 * H))
        # knee patch (left leg only)
        if m > 0:
            kn = J[side + 'Leg']; patch = hmat('patchRed', P_red, 0.9)
            proj_decal('kneepatch', patch, lb, rrect(kn[0], kn[1], 0.052 * H, 0.056 * H, 3.0), 0.0032 * H, rings=3, seg=24, dome=0.0015 * H, bones=['Hips', side + 'UpLeg', side + 'Leg'])
            poly = [(kn[0] + 0.022 * H * math.cos(t), kn[1] + 0.024 * H * math.sin(t)) for t in [k * math.tau / 22 for k in range(22)]]
            stitch_dashes('kneest', hmat('thread', '#e8d9b0', 0.8), lb, poly, 0.0056 * H, 0.0055 * H, 0.0040 * H, 0.0018 * H, bones=['Hips', side + 'UpLeg', side + 'Leg'])
        # side seam topstitch
        for off_ in (0.0, 0.006 * H):
            pts = []
            for i in range(9):
                y = ly1 - 0.02 * H - (ly1 - ly0 - 0.08 * H) * i / 8
                h = hit(lb, Vector((m * 2 * H, y, 0.0)), Vector((-m, 0, 0)))
                if h: pts.append(h[0] + h[1] * 0.0024 * H + Vector((0, 0, off_)))
            if len(pts) > 2: tube(side + f'seam{off_:.3f}', hmat('threadTan', '#c99a55', 0.8), pts, 0.0011 * H, seg=4, bones=[side + 'UpLeg', side + 'Leg'])
    # brown boots: sole, toe cap, laces, tongue and a collar
    boot = hmat('bootBrown', '#6b4630', 0.55); sole = hmat('soleDark', '#2c2420', 0.7); capm = hmat('bootCap', '#7d5439', 0.55); lacem = hmat('lacecream', '#efe6d0', 0.8)
    for side, m in SIDES.items():
        sh = shoe_blob(side, boot); sb = bvh_of(sh)
        v2_sole(side, sole)
        ax = J[side + 'Foot'][0]
        ball(side + 'toecap', capm, (ax, 0.026 * H, 0.062 * H), (limb * 1.00, 0.020 * H, 0.030 * H), side + 'ToeBase')
        ball(side + 'tongue', capm, (ax, 0.058 * H, 0.012 * H), (limb * 0.55, 0.010 * H, 0.020 * H), side + 'Foot', tilt=0)
        lace_up(side, sb, lacem)
        garment_ring_dummy = None
    # hands
    for side, m in SIDES.items(): v2_hand(side, m)
    # hair: tousled ginger clumps with a swept fringe and flyaways
    hm = hmat('hairG', '#c4622d', 0.6); hl = hmat('hairGl', '#d7733a', 0.6); hd = hmat('hairGd', '#a9501f', 0.6)
    table = [(0.0, 0.60), (0.62, 0.52), (1.30, 0.06), (2.4, -0.38), (math.pi, -0.58)]
    hair_cap2('hair', hm, table, P=1.045, wave=0.0)
    hair_locks(table, 34, hx * 0.15, (hm, hl, hd), bend_fn=lambda a: (0.45 if abs(a) < 1.0 else 0.1) * (1 if a >= 0 else -0.4), flick_fn=lambda a: 0.0, curl_fn=lambda a: 0.003 * H if abs(a) < 1.0 else 0.0)
    for i in range(7):
        a = RNG.uniform(-1.2, 1.2); wisp(f'wisp{i}', hm, a, RNG.uniform(0.55, 0.88), RNG.uniform(0.05, 0.09) * H, (RNG.normal(0, 1), 0.7, 0.3), curl=RNG.choice([-1, 1]))

def tile_uv(obj, axis_origin, y0, y1, tile_m, circ=None, axis=(0, 1, 0)):
    """cylindrical UV with square tiles of tile_m metres"""
    r = circ if circ else 0.5
    uv_cyl(obj, axis_origin, axis, y0, y1, turns=max(1, round(r / tile_m)), vrep=(y1 - y0) / tile_m)

def uv_part(obj, tile_m, axis=None, origin=None):
    """tile UVs for a top/sleeve/leg/hips mesh by its own bounding box"""
    ys = [C(v.co)[1] for v in obj.data.vertices]; xs = [C(v.co)[0] for v in obj.data.vertices]; zs = [C(v.co)[2] for v in obj.data.vertices]
    circ = math.tau * ((max(xs) - min(xs)) + (max(zs) - min(zs))) / 4
    tile_uv(obj, origin or ((max(xs) + min(xs)) / 2, 0, (max(zs) + min(zs)) / 2), min(ys), max(ys), tile_m, circ)

def sleeve_uv(sl, side, tile_m):
    sh, wr, d = Vector(J[side + 'Arm']), Vector(J[side + 'Hand']), Vector(J[side + 'Dir'])
    uv_cyl(sl, tuple(sh), tuple(d), 0.0, (wr - sh).length, turns=max(1, round(math.tau * limb * 1.1 / tile_m)), vrep=(wr - sh).length / tile_m)

def back_ray(x, y): return Vector((x, y, -2.5 * H)), Vector((0, 0, 1))
def knit_ring(name, material, y, rx, rz, cz, height, lift_k=1.0, n_u=36, bones=('Spine2', 'Neck'), tile=(1, 1)):
    return lathe(name, material, (0, y - height / 2, cz), (0, y + height / 2, cz),
                 lambda t, ang: ((rx) * (1 + 0.10 * math.sin(math.pi * t)), (rz) * (1 + 0.10 * math.sin(math.pi * t))), n_u=n_u, n_v=4, tile=tile, bones=list(bones))

# ================================================================ POSY
def outfit_posy():
    common_skin_parts()
    blue, white, red = '#79c2ef', '#ffffff', '#d4202f'
    def fn(U, V_):
        base = np.ones(U.shape + (3,)) * hexs(blue)
        base = base * (0.96 + 0.04 * np.sin(math.tau * V_ * 3)[..., None])
        cov = lattice_glyph(U, V_, 2, 2, g_snow, 0.15, edge=0.008)[..., None]
        return base * (1 - cov) + hexs('#f7fbff') * cov
    fleece = smooth_fabric('fleeceSnow', fn, res=256, rough=0.95, nap=0.035)
    top = OBJ('top'); ty0, ty1 = yrange(top)
    for nm in ('top', 'hips', 'Leftleg', 'Rightleg'):
        ob = OBJ(nm); ob.data.materials[0] = fleece; uv_part(ob, 0.12)
    for side, m in SIDES.items():
        sl = OBJ(side + 'sleeve'); sl.data.materials[0] = fleece; sleeve_uv(sl, side, 0.12)
    tb = bvh_of(top)
    cream = cell_fabric('ribCream', 16, 6, rib_painter('#fbf6ec', '#e4dccb'), px=8, relief=1.6, kind='rib')
    for side, m in SIDES.items(): arm_cuff(side, m, cream, 0.050 * H, 0.0030 * H)
    ribn = cell_fabric('ribNeck', 28, 5, rib_painter('#fbf6ec', '#e4dccb'), px=8, relief=1.6, kind='rib')
    ny_ = neck_y - 0.012 * H
    lathe('collar', ribn, (0, ny_ - 0.020 * H, 0.004 * H), (0, ny_ + 0.016 * H, 0.004 * H), lambda t, ang: (limb * (1.62 + 0.10 * math.sin(math.pi * t)), limb * (1.52 + 0.10 * math.sin(math.pi * t))), n_u=32, n_v=4, bones=['Spine2', 'Neck'])
    # placket with red buttons, heart patch, drop-seat flap with two buttons
    plk = hmat('placket', '#a8d8f5', 0.9); redm = hmat('feltRed', red, 0.9); th = hmat('threadW', '#ffffff', 0.8); btn = hmat('btnRed', '#e23a3a', 0.4); hole = hmat('btnHole', '#6a1414', 0.6)
    cy0, cy1 = chest_y - 0.03 * H, hip_y + 0.05 * H
    proj_decal('placket', plk, tb, rrect(0, (cy0 + cy1) / 2, 0.034 * H, cy0 - cy1, 3.0), 0.0028 * H, rings=3, seg=24, bones=['Hips', 'Spine', 'Spine1', 'Spine2'])
    for k in range(4):
        button(f'btn{k}', btn, hole, tb, 0, cy0 - 0.012 * H - k * (cy0 - cy1 - 0.02 * H) / 3, 0.0105 * H, 0.0042 * H, ['Hips', 'Spine', 'Spine1', 'Spine2'], holes=4)
    hxp, hyp = torso_rx * 0.52, chest_y - 0.02 * H
    proj_decal('heart', redm, tb, heart_shape(hxp, hyp, 0.036 * H), 0.0034 * H, rings=4, seg=32, dome=0.0016 * H, bones=['Spine1', 'Spine2'])
    poly = [(hxp + 0.030 * H * (16 * math.sin(t) ** 3) / 17 * 1.0, hyp + 0.005 * H + 0.030 * H * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 17) for t in [k * math.tau / 26 for k in range(26)]]
    stitch_dashes('heartst', th, tb, poly, 0.0052 * H, 0.0042 * H, 0.0032 * H, 0.0014 * H, bones=['Spine1', 'Spine2'])
    fy = hip_y + 0.055 * H
    proj_decal('flap', hmat('flapBlue', '#a8d8f5', 0.9), tb, rrect(0, fy, 0.105 * H, 0.052 * H, 3.0), 0.0030 * H, rings=3, seg=24, ray=back_ray, bones=['Hips', 'Spine'])
    for sgn in (-1, 1): button(f'bbtn{sgn}', btn, hole, tb, sgn * 0.026 * H, fy, 0.0095 * H, 0.0042 * H, ['Hips', 'Spine'], ray=back_ray, holes=4)
    # footies: soft pyjama feet with stitched toes and grey grip soles
    pjf = hmat('pjFoot', blue, 0.95); sole = hmat('gripSole', '#9fb4cf', 0.9); thr = hmat('threadBlue', '#3d86c0', 0.9)
    for side, m in SIDES.items():
        sh = shoe_blob(side, pjf); sb = bvh_of(sh); v2_sole(side, sole)
        ax = J[side + 'Foot'][0]
        for k in range(3):
            x0 = ax + (k - 1) * limb * 0.62
            pts = []
            for i in range(5):
                z = 0.052 * H + i * 0.0075 * H - abs(k - 1) * 0.004 * H * i / 4
                hh = hit(sb, Vector((x0 + (k - 1) * 0.0012 * H * i, H, z)), Vector((0, -1, 0)))
                if hh: pts.append(hh[0] + hh[1] * 0.0014 * H)
            if len(pts) > 2: tube(side + f'toeline{k}', thr, pts, 0.0016 * H, seg=4, bones=(side + 'ToeBase',))
    for side, m in SIDES.items(): v2_hand(side, m)
    # hair: pale gold baby hair, soft clumps, wisps, red bow
    hm = hmat('hairP', '#e0b25a', 0.55); hl = hmat('hairPl', '#ecc873', 0.55); hd = hmat('hairPd', '#c99a45', 0.55)
    table = [(0.0, 0.64), (0.62, 0.56), (1.30, 0.14), (2.4, -0.30), (math.pi, -0.46)]
    hair_cap2('hair', hm, table, P=1.045)
    hair_locks(table, 30, hx * 0.15, (hm, hl, hd), bend_fn=lambda a: 0.35 * (1 if a >= 0 else -0.5) if abs(a) < 0.9 else 0.1, flick_fn=lambda a: 0.0, curl_fn=lambda a: 0.003 * H if abs(a) < 1.0 else 0.0)
    for i in range(8):
        a = RNG.uniform(-1.0, 1.0); wisp(f'wisp{i}', hm, a, RNG.uniform(0.60, 0.88), RNG.uniform(0.04, 0.07) * H, (RNG.normal(0, 1), 0.7, 0.4), curl=RNG.choice([-1, 1]))
    bx = SPEC.get('bowX', 0.5); bl = SPEC.get('bowLift', 0.0); bs = SPEC.get('bowScale', 1.0)
    make_bow('bow', hmat('bowRed', red, 0.6), hx * bx, head_c[1] + hy * (0.99 + bl), head_c[2] + hz * 0.30, bs)

# ================================================================ SUSY
def outfit_susy():
    common_skin_parts()
    pink, white, red, yel = '#ff86b9', '#ffffff', '#c8283a', '#ffd23f'
    def fn(U, V_):
        base = np.ones(U.shape + (3,)) * hexs(pink)
        cov = lattice_dots(U, V_, 3, 3, 0.16, edge=0.02)[..., None]
        return base * (1 - cov) + hexs('#fff4f8') * cov
    velvet = smooth_fabric('dressDots', fn, res=256, rough=0.8, nap=0.03)
    top = OBJ('top'); decim(top, 0.6); ty0, ty1 = yrange(top); tb = bvh_of(top)
    uv_part(top, 0.14)
    for side, m in SIDES.items():
        sl = OBJ(side + 'sleeve'); sl.data.materials[0] = velvet; sleeve_uv(sl, side, 0.14)
    top.data.materials[0] = velvet
    # lace trim helpers
    def lace_fn(U, V_):
        base = np.ones(U.shape + (3,)) * hexs('#fffaf0')
        cov = lattice_dots(U, V_, 4, 2, 0.20, edge=0.02)[..., None]
        return base * (1 - cov * 0.55) + hexs('#f1d9de') * cov * 0.55
    lace = smooth_fabric('lace', lace_fn, res=128, rough=0.9, nap=0.02)
    # Peter Pan collar: two scalloped layers following the shoulders
    cy_top, cy_bot = neck_y - 0.002 * H, neck_y - 0.052 * H
    garment_ring('collar', lace, tb, cy_bot, cy_top, 0.0045 * H, ['Spine2', 'Neck'], n_v=4, n_u=56, grow=(0.010 * H, 0.0), mod=lambda t, ang: 1 + (0.05 * abs(math.sin(7 * ang)) * (1 - t) ** 0.7))
    # scalloped lace hem
    garment_ring('hemlace', lace, tb, ty0 - 0.002 * H, ty0 + 0.030 * H, 0.0040 * H, ['Hips', 'LeftUpLeg', 'RightUpLeg'], n_v=2, n_u=72, grow=(0.008 * H, 0.0), mod=lambda t, ang: 1 + 0.035 * abs(math.sin(9 * ang)) * (1 - t))
    # red satin sash with a bow at the back
    sy = hip_y + 0.085 * H
    satin = hmat('satinRed', red, 0.35)
    garment_ring('sash', satin, tb, sy - 0.020 * H, sy + 0.020 * H, 0.0045 * H, ['Hips', 'Spine'], n_v=2, n_u=40, mod=lambda t, ang: 1 + 0.04 * math.sin(math.pi * t))
    bz = -(sections(tb, sy, sy + 0.001, 1)[0][3]) + sections(tb, sy, sy + 0.001, 1)[0][1] - 0.008 * H
    # (bow lies on the back of the waist, loops left and right, tails down)
    L = 0.060 * H
    for m in (-1, 1):
        lathe(f'sashbow{m}', satin, (0, sy, bz), (m * L * math.cos(0.35), sy + L * math.sin(0.35), bz),
              lambda t, ang: (0.024 * H * (0.25 + 0.75 * math.sin(0.5 * math.pi * min(1, t * 1.1)) ** 0.7) * (math.sqrt(max(0.05, 1 - ((t - 0.85) / 0.15) ** 2)) if t > 0.85 else 1), 0.011 * H), n_u=14, n_v=8, bones=['Hips', 'Spine'])
        lathe(f'sashtail{m}', satin, (0, sy, bz), (m * 0.025 * H, sy - 0.12 * H, bz - 0.004 * H), lambda t, ang: (0.020 * H * (0.8 + 0.5 * t), 0.006 * H), n_u=10, n_v=4, bones=['Hips', 'Spine'])
    small_ball('sashknot', satin, (0, sy, bz - 0.002 * H), (0.017 * H, 0.020 * H, 0.014 * H), 'Spine', seg=12, rings=8)
    # pearl buttons down the back, a star brooch at the collar
    pearl = hmat('pearlBtn', '#fff6e8', 0.35); hole = hmat('btnHole2', '#b79c8a', 0.6); star = hmat('starYellow', yel, 0.4)
    for k in range(3): button(f'pb{k}', pearl, hole, tb, 0, chest_y - 0.01 * H - k * 0.042 * H, 0.0095 * H, 0.0042 * H, ['Spine', 'Spine1', 'Spine2'], ray=back_ray, holes=2)
    proj_decal('brooch', star, tb, star_shape(0, neck_y - 0.062 * H, 0.020 * H), 0.0062 * H, rings=3, seg=30, dome=0.0016 * H, bones=['Spine2'])
    # cuffs with lace
    for side, m in SIDES.items(): arm_cuff(side, m, lace, 0.048 * H, 0.0038 * H, flare=0.0)
    # legs: skin tint, ruffled white socks, red shoes with straps
    sock = hmat('sockWhite', '#fffaf0', 0.95); shoe = hmat('shoeRed', red, 0.28); strapm = hmat('strapRed', '#a81e30', 0.3); bt = hmat('btnYellow', yel, 0.35)
    for side, m in SIDES.items():
        tint_legs_skin(side)
        lg = OBJ(side + 'leg'); ly0, ly1 = yrange(lg); lb = bvh_of(lg)
        garment_ring(side + 'sock', sock, lb, ly0 + 0.002 * H, ly0 + 0.040 * H, 0.0042 * H, [side + 'Leg', side + 'Foot'], n_v=3, n_u=36, grow=(0.0, 0.002 * H), mod=lambda t, ang: 1 + 0.07 * (t ** 3) * (1 + 0.6 * math.sin(10 * ang)))
        sh = shoe_blob(side, shoe); sb = bvh_of(sh); v2_sole(side, hmat('soleWhite', '#f3ead8', 0.8))
        ax = J[side + 'Foot'][0]
        pts = []
        for i in range(8):
            x = ax - limb * 1.15 + 2.3 * limb * i / 7
            hh = hit(sb, Vector((x, H, 0.016 * H)), Vector((0, -1, 0)))
            if hh: pts.append(hh[0] + hh[1] * 0.0035 * H)
        if len(pts) > 3: tube(side + 'strap', strapm, pts, 0.0070 * H, 0.0030 * H, seg=6, bones=(side + 'Foot',))
        if pts: small_ball(side + 'strapbtn', bt, tuple(pts[-2] + Vector((0, 0.003 * H, 0))), (0.0055 * H, 0.0035 * H, 0.0055 * H), side + 'Foot')
    for side, m in SIDES.items(): v2_hand(side, m)
    # hair: curls and ringlets
    hm = hmat('hairS', '#2a160c', 0.5); hl = hmat('hairSl', '#3d2214', 0.5); hd = hmat('hairSd', '#1c0e07', 0.5)
    table = [(0.0, 0.66), (0.62, 0.58), (1.30, 0.04), (2.4, -0.30), (math.pi, -0.42)]
    hair_cap2('hair', hm, table, P=1.05)
    cx_, cy_, cz_ = head_c; mats_ = (hm, hl, hd)
    n = 84; k_ = 0
    for i in range(n):
        q = 1 - 1.55 * (i + 0.5) / n; a = i * 2.399963; ring = math.sqrt(max(0.0, 1 - q * q))
        x, z = ring * math.sin(a), ring * math.cos(a)
        if z > 0.35 and q < 0.62: continue
        P_ = 1.10 + 0.03 * RNG.random(); c = (x * hx * P_, cy_ + q * hy * P_, cz_ + z * hz * P_)
        nrm = Vector((x / hx, q / hy, z / hz)).normalized()
        if i % 3 == 0: small_ball(f'curl{i}', mats_[i % 3], c, (hx * 0.17, hy * 0.17, hz * 0.17), 'Head', seg=14, rings=9)
        else: torus(f'ring{i}', mats_[i % 3], c, hx * 0.13, hx * 0.058, (nrm.x, nrm.y, nrm.z), n=10, m=5)
    for i in range(22):     # small ringlets framing the face along the hairline
        a = -1.25 + 2.5 * i / 21; qh = interp_line(table, a) + 0.03
        c = hair_point(a, qh, 1.09); nrm = hair_normal(a, qh) + Vector((0, -0.4, 0.2))
        torus(f'face{i}', mats_[i % 3], tuple(c), hx * 0.085, hx * 0.040, tuple(nrm.normalized()), n=9, m=5)
    for i in range(6):
        a = RNG.uniform(-1.3, 1.3); wisp(f'wisp{i}', hm, a, RNG.uniform(0.6, 0.9), RNG.uniform(0.04, 0.07) * H, (RNG.normal(0, 1), 0.7, 0.3), curl=RNG.choice([-1, 1]))
    bx = SPEC.get('bowX', 0.5); bl = SPEC.get('bowLift', 0.0); bs = SPEC.get('bowScale', 1.0)
    make_bow('bow', hmat('bowYellow', yel, 0.6), hx * bx, head_c[1] + hy * (1.04 + bl), head_c[2] + hz * 0.26, bs)
    for sgn, (a, q) in ((-1, (-0.75, 0.52)), (1, (0.95, 0.40))):
        c = hair_point(a, q, 1.13); nrm = hair_normal(a, q)
        small_ball(f'clip{sgn}', hmat('clipWhite', '#fffaf0', 0.4), tuple(c), (hx * 0.07, hx * 0.045, hx * 0.045), 'Head', seg=10, rings=6)

# ================================================================ NELLY
def outfit_nelly():
    common_skin_parts()
    top = OBJ('top'); tb = bvh_of(top); ty0, ty1 = yrange(top)
    lil, lil2, cream, pinkc, deep = '#a58bdc', '#9479cc', '#f6efe6', '#f3a6c8', '#6b4f9a'
    cols = 44; rows = int(round((ty1 - ty0) / 0.0135))
    def painter(c, r):
        f = r / rows
        base = lil if ((c + r // 2) % 9) else lil2
        yr = int(rows * 0.50)
        if 0.40 <= f < 0.425: return cream
        if 0.425 <= f < 0.45: return pinkc
        r0 = yr + 3
        if r0 <= r < r0 + len(SNOW7) and bitmap_on(c, r, r0, 1, SNOW7 if (c // 8) % 2 == 0 else HEART7, 8): return cream if (c // 8) % 2 == 0 else pinkc
        if r0 - 3 <= r < r0 - 3 + 3 and bitmap_on(c, r, r0 - 3, 0, ZIG, 8): return pinkc
        if 0.74 <= f < 0.765: return pinkc
        if 0.765 <= f < 0.79: return cream
        return base
    top.data.materials[0] = cell_fabric('knitN', cols, rows, painter, px=8); uv_cyl(top, (0, 0, 0), (0, 1, 0), ty0, ty1, turns=1.0)
    for side, m in SIDES.items():
        sl = OBJ(side + 'sleeve'); sh, wr, d = Vector(J[side + 'Arm']), Vector(J[side + 'Hand']), Vector(J[side + 'Dir']); L = (wr - sh).length; rs = int(round(L / 0.0135))
        def sp(c, r, rs=rs):
            f = r / rs
            if 0.62 <= f < 0.65: return pinkc
            if 0.65 <= f < 0.68: return cream
            return lil if ((c + r // 2) % 9) else lil2
        sl.data.materials[0] = cell_fabric('knitNs', 16, rs, sp, px=8); uv_cyl(sl, tuple(sh), tuple(d), 0.0, L, turns=1.0)
        rib = cell_fabric('ribCreamN', 16, 6, rib_painter(cream, '#e2d8cb'), px=8, relief=1.6, kind='rib'); arm_cuff(side, m, rib, 0.060 * H, 0.0035 * H)
    ribh = cell_fabric('ribHemN', 44, 8, rib_painter(cream, '#e2d8cb'), px=8, relief=1.6, kind='rib')
    garment_ring('hemrib', ribh, tb, ty0 - 0.003 * H, ty0 + 0.048 * H, 0.0035 * H, ['Hips', 'Spine'], n_v=2, grow=(0.004 * H, 0.0))
    cowl = cell_fabric('ribCowl', 28, 6, rib_painter(cream, '#e2d8cb'), px=8, relief=1.6, kind='rib'); ny_ = neck_y - 0.012 * H
    lathe('cowl', cowl, (0, ny_ - 0.028 * H, 0.004 * H), (0, ny_ + 0.022 * H, 0.004 * H), lambda t, ang: (limb * (1.60 + 0.12 * math.sin(math.pi * t)), limb * (1.50 + 0.12 * math.sin(math.pi * t))), n_u=32, n_v=4, bones=['Spine2', 'Neck'])
    # a pocket with a felt star, stitched
    felt = hmat('feltCream', cream, 0.95); fstar = hmat('feltPink', pinkc, 0.95); th = hmat('threadC', '#fff7ec', 0.8)
    py = ty0 + 0.12 * H
    proj_decal('pocket', hmat('pocketLil', '#8f74c9', 0.95), tb, rrect(0, py, 0.17 * H * 0.9, 0.060 * H, 3.2), 0.0030 * H, rings=3, seg=28, dome=0.0012 * H, bones=['Hips', 'Spine'])
    poly = [(0.075 * H * 0.9 * 1.0 * math.copysign(abs(math.cos(t)) ** 0.5, math.cos(t)), py + 0.026 * H * math.copysign(abs(math.sin(t)) ** 0.5, math.sin(t))) for t in [k * math.tau / 34 for k in range(34)]]
    stitch_dashes('pocketst', th, tb, poly, 0.0048 * H, 0.0050 * H, 0.0035 * H, 0.0015 * H, bones=['Hips', 'Spine'])
    proj_decal('starfelt', fstar, tb, star_shape(0, chest_y - 0.045 * H, 0.030 * H), 0.0034 * H, rings=3, seg=30, dome=0.0016 * H, bones=['Spine1', 'Spine2'])
    # leggings: stripes; slippers with fur cuffs and pompoms
    def stripes(U, V_):
        band = ((V_ * 6) % 1.0) < 0.5
        return np.where(band[..., None], hexs(deep), hexs('#c3a5ec'))
    leg = smooth_fabric('legStripe', stripes, res=128, rough=0.9, nap=0.02)
    hp = OBJ('hips'); hp.data.materials[0] = leg; hy0, hy1 = yrange(hp); uv_cyl(hp, (0, 0, 0), (0, 1, 0), hy0, hy1, turns=3, vrep=(hy1 - hy0) / 0.09)
    slip = hmat('slipper', '#f1e6d4', 0.95); furm = hmat('furCream', '#fffaf0', 0.98); pom = hmat('pomPink', pinkc, 0.95); sole = hmat('soleLil', '#b9a1e8', 0.85)
    for side, m in SIDES.items():
        lg = OBJ(side + 'leg'); lg.data.materials[0] = leg; ly0, ly1 = yrange(lg); uv_cyl(lg, (J[side + 'UpLeg'][0], 0, 0), (0, 1, 0), ly0, ly1, turns=3, vrep=(ly1 - ly0) / 0.09)
        lb = bvh_of(lg)
        garment_ring(side + 'fur', furm, lb, ly0 + 0.004 * H, ly0 + 0.040 * H, 0.0050 * H, [side + 'Leg', side + 'Foot'], n_v=3, n_u=40, grow=(0.0, 0.003 * H), mod=lambda t, ang: 1 + 0.06 * abs(math.sin(5 * ang + t * 4)) + 0.02 * math.sin(13 * ang))
        shb = shoe_blob(side, slip); v2_sole(side, sole)
        ax = J[side + 'Foot'][0]
        small_ball(side + 'pom', pom, (ax, 0.058 * H, 0.062 * H), (0.017 * H, 0.017 * H, 0.017 * H), side + 'ToeBase', seg=14, rings=9)
    for side, m in SIDES.items(): v2_hand(side, m)
    v2_glasses(hmat('glassesRed', '#d4202f', 0.35))
    # hair: glossy black bob with a straight fringe, a snowflake clip
    hm = hmat('hairN', '#1a1512', 0.42); hl = hmat('hairNl', '#2c241f', 0.42); hd = hmat('hairNd', '#0f0c0a', 0.42)
    table = [(0.0, 0.40), (0.55, 0.38), (0.95, -0.15), (1.5, -0.62), (math.pi, -0.68)]
    hair_cap2('hair', hm, table, P=1.085, thick=0.014)
    hair_locks(table, 48, hx * 0.115, (hm, hl, hd), P=1.100, q0=(0.84, 0.95), qe_jit=0.012, tuck=0.05, K=8)
    for i in range(5):
        a = RNG.uniform(-0.9, 0.9); wisp(f'wisp{i}', hm, a, RNG.uniform(0.6, 0.9), RNG.uniform(0.04, 0.06) * H, (RNG.normal(0, 1), 0.7, 0.3), curl=RNG.choice([-1, 1]))
    c = hair_point(0.95, 0.52, 1.13)
    stargeo = hmat('clipStar', '#ffffff', 0.35)
    for k in range(6):
        ang = k * math.pi / 3
        tube(f'clipa{k}', stargeo, [c, c + Vector((math.cos(ang), math.sin(ang) * 0.9, 0.25)) * hx * 0.075], 0.0028 * H, seg=5, bones=('Head',))
    small_ball('clipc', stargeo, tuple(c), (hx * 0.020, hx * 0.020, hx * 0.020), 'Head', seg=8, rings=6)


def decim(obj, ratio):
    bpy.context.view_layer.objects.active = obj
    md = obj.modifiers.new('dec', 'DECIMATE'); md.ratio = ratio
    # keep the armature modifier last
    bpy.ops.object.modifier_apply(modifier=md.name) if False else None
    for m_ in list(obj.modifiers):
        if m_.type == 'ARMATURE': obj.modifiers.remove(m_)
    bpy.ops.object.modifier_apply(modifier=md.name)
    md2 = obj.modifiers.new('rig', 'ARMATURE'); md2.object = rig

def fur_loop(name, material, pts_fn, n, r, bones, lump=0.30, seed=0, seg=8):
    pts = [pts_fn(2 * math.pi * k / n) for k in range(n + 1)]
    rr = [r * (1 + lump * math.sin(k * 2.7 + seed) * math.cos(k * 1.3)) for k in range(n + 1)]
    return tube(name, material, pts, rr, seg=seg, bones=bones, cap=False)

def outfit_santa():
    common_skin_parts()
    felt = hmat('felt', '#f7f7f2', 0.97); shade = hmat('beardShade', '#dcdfec', 0.95); red = top_m
    cx_, cy_, cz_ = head_c; hcx, hcy, hcz = head_c
    # soft red felt coat texture
    def fn(U, V_):
        t = np.sin(math.tau * (U * 10 + V_ * 10)) * 0.5 + 0.5
        return hexs('#d4202f') * (0.95 + 0.07 * t[..., None])
    coat = smooth_fabric('coatRed', fn, res=128, rough=0.92, nap=0.03)
    top = OBJ('top')
    # face bits (as ep 45): apples, smile lines, beard, moustache, brows
    for side_, m in SIDES.items():
        ex = m * eye_dx; apple_y = hcy - hy * 0.31
        small_ball(f'{side_}apple', hmat('appleCheek', '#f8a99a', 0.6), (m * hx * 0.50, apple_y, surface_z(m * hx * 0.50, apple_y, -0.012 * H)), (hx * 0.17, hy * 0.11, hz * 0.09), 'Head', seg=16, rings=10)
        for i_, (a_, dy_) in enumerate(((24, 0.16), (2, 0.0), (-22, -0.16))):
            px, py = ex + m * eye_rx * 1.42, eye_y + eye_ry * dy_
            small_ball(f'{side_}crow{i_}', hmat('crow', '#d4897a', 0.8), (px, py, surface_z(px, py, 0.0015 * H)), (eye_rx * 0.22, hy * 0.007, hz * 0.012), 'Head', tilt=m * a_)
    shapes = [('e', (0, hcy - hy * 1.12, hcz + hz * 0.52), (hx * 0.66, hy * 0.33, hz * 0.34)),
              ('e', (0, hcy - hy * 1.42, hcz + hz * 0.50), (hx * 0.44, hy * 0.28, hz * 0.28)),
              ('e', (0, hcy - hy * 1.66, hcz + hz * 0.48), (hx * 0.20, hy * 0.18, hz * 0.18))]
    for m_ in (-1, 1):
        shapes += [('e', (m_ * hx * 0.50, hcy - hy * 0.90, hcz + hz * 0.56), (hx * 0.28, hy * 0.28, hz * 0.28)),
                   ('e', (m_ * hx * 0.74, hcy - hy * 0.62, hcz + hz * 0.40), (hx * 0.21, hy * 0.30, hz * 0.28)),
                   ('e', (m_ * hx * 0.90, hcy - hy * 0.28, hcz + hz * 0.20), (hx * 0.14, hy * 0.30, hz * 0.22))]
    rigid(blob('beard', felt, shapes, V * 0.9, keep=0.40, smooth_it=7), 'Head')
    curls = [(0.0, -1.80, 0.50, 0.13), (0.24, -1.68, 0.55, 0.14), (0.46, -1.48, 0.58, 0.15), (0.66, -1.26, 0.58, 0.15), (0.80, -0.99, 0.52, 0.14), (0.93, -0.70, 0.40, 0.12)]
    for k_, (x_, y_, z_, r_) in enumerate(curls):
        for m_ in ((1,) if x_ == 0.0 else (-1, 1)):
            small_ball(f'curl{k_}_{m_}', felt, (m_ * hx * x_, hcy + hy * y_, hcz + hz * z_), (hx * r_, hy * r_ * 0.75, hz * r_), 'Head', tilt=-m_ * 18, seg=14, rings=9)
    for k_, (x_, y_, a_) in enumerate(((0.0, -1.34, 0), (0.22, -1.20, 20), (0.44, -1.02, 30), (0.16, -1.52, 12))):
        for m_ in ((1,) if x_ == 0.0 else (-1, 1)):
            small_ball(f'strand{k_}_{m_}', shade, (m_ * hx * x_, hcy + hy * y_, hcz + hz * 0.845), (hx * 0.028, hy * 0.15, hz * 0.035), 'Head', tilt=-m_ * a_)
    for m_ in (-1, 1):
        for k_, (x_, y_, rx_, ry_, a_) in enumerate(((0.12, -0.425, 0.17, 0.075, -8), (0.31, -0.45, 0.15, 0.062, -2), (0.46, -0.425, 0.11, 0.045, 28), (0.55, -0.37, 0.065, 0.032, 55))):
            px, py = m_ * hx * x_, hcy + hy * y_
            small_ball(f'tash{m_}_{k_}', felt, (px, py, surface_z(px, py, 0.016 * H)), (hx * rx_, hy * ry_, hz * 0.09), 'Head', tilt=m_ * a_, seg=14, rings=8)
        bx_, by_ = m_ * eye_dx, eye_y + eye_ry * 1.55
        small_ball(f'browS{m_}', shade, (bx_, by_ + hy * 0.03, surface_z(bx_, by_ + hy * 0.03, 0.001 * H)), (eye_rx * 1.05, hy * 0.048, hz * 0.05), 'Head', tilt=-m_ * 7, seg=14, rings=8)
    hair_cap('whitehair', felt, 0.86, -0.12, -0.50, puff=1.05)
    # hat: fitted red cap, floppy tail, lumpy fur brim along the tilted hairline, pompom
    hatm = hmat('hatRed', '#d4202f', 0.9)
    hair_cap('hatcap', hatm, 0.66, 0.42, 0.18, puff=1.12)
    pts = [(0.0, 0.80, -0.05), (0.08, 1.22, -0.18), (0.38, 1.46, -0.34), (0.80, 1.40, -0.40), (1.12, 1.08, -0.36)]
    rad = [0.58, 0.40, 0.27, 0.17, 0.10]
    P_ = [(p[0] * hx, hcy + p[1] * hy, hcz + p[2] * hz) for p in pts]
    rigid(blob('hattail', hatm, [('c', P_[i], P_[i + 1], rad[i] * hx, rad[i + 1] * hx) for i in range(4)], V * 0.9, keep=0.3, smooth_it=3), 'Head')
    small_ball('pom', felt, P_[-1], (hx * 0.21, hx * 0.21, hx * 0.21), 'Head', seg=20, rings=12)
    for k in range(9):
        a = k * 2.4; small_ball(f'pomtuft{k}', felt, (P_[-1][0] + hx * 0.17 * math.cos(a), P_[-1][1] + hx * 0.15 * math.sin(a * 1.3), P_[-1][2] + hx * 0.17 * math.sin(a)), (hx * 0.075, hx * 0.075, hx * 0.075), 'Head', seg=10, rings=6)
    line = [(0.0, 0.66), (0.62, 0.56), (1.30, 0.42), (math.pi, 0.18)]
    def brim(t):
        a = -math.pi + t; q = interp_line(line, a) - 0.01
        return tuple(hair_point(a, q, 1.12))
    fur_loop('brim', felt, brim, 56, hx * 0.115, ('Head',), lump=0.22)
    # coat: belly, skirt, fur hem, belt, clasp
    paunch = blob('paunch', coat, [('e', (0, hip_y + 0.12 * H, torso_rx * 0.18), (torso_rx * 1.12, 0.125 * H, torso_rx * 1.05))], V)
    skin(paunch, ['Hips', 'Spine', 'Spine1'], power=4)
    skirt = blob('skirt', coat, [('e', (0, hip_y + 0.05 * H - t * 0.075 * H, torso_rx * 0.08), (torso_rx * (1.10 + 0.10 * t), 0.022 * H, torso_rx * (0.98 + 0.10 * t))) for t in [i / 6 for i in range(7)]], V)
    rigid(skirt, 'Hips')
    top.data.materials[0] = coat; uv_part(top, 0.12)
    for ob in (paunch, skirt):
        ob.data.materials[0] = coat; uv_part(ob, 0.12)
    for side, m in SIDES.items():
        sl = OBJ(side + 'sleeve'); sl.data.materials[0] = coat; sleeve_uv(sl, side, 0.12)
        lg = OBJ(side + 'leg'); lg.data.materials[0] = coat; uv_part(lg, 0.12)
    OBJ('hips').data.materials[0] = coat; uv_part(OBJ('hips'), 0.12)
    ub = bvh_of(top, paunch)
    hy_ = hip_y - 0.028 * H
    fur_loop('hemfur', felt, lambda a: (torso_rx * 1.19 * math.sin(a), hy_, torso_rx * 0.08 * H / H + torso_rx * 1.07 * math.cos(a)), 56, 0.021 * H, ('Hips',), lump=0.28)
    # white front trim down the coat
    ft = []
    for i in range(11):
        y = hip_y + 0.30 * H - (0.30 * H + 0.02 * H) * i / 10
        hh = hit(ub, Vector((0, y, 2.5 * H)), Vector((0, 0, -1)))
        if hh: ft.append(hh[0] + hh[1] * 0.010 * H)
    if len(ft) > 4: tube('fronttrim', felt, ft, [0.020 * H * (1 + 0.25 * math.sin(k * 2.1)) for k in range(len(ft))], seg=8, bones=('Spine1', 'Spine', 'Hips'), power=4)
    # belt: leather band, stitched edges, rounded clasp
    belt = hmat('beltLeather', '#25252b', 0.45); clasp = hmat('claspYellow', '#e7c35a', 0.4)
    by = hip_y + 0.075 * H
    lathe('belt', belt, (0, by - 0.017 * H, torso_rx * 0.16), (0, by + 0.017 * H, torso_rx * 0.16), lambda t, ang: (torso_rx * 1.15, torso_rx * 1.08), n_u=56, n_v=2, bones=['Spine', 'Hips'])
    bz = torso_rx * 0.16 + torso_rx * 1.08 + 0.004 * H
    for dx_, dy_, rx_, ry_ in ((0, 0.021, 0.034, 0.007), (0, -0.021, 0.034, 0.007), (0.030, 0, 0.007, 0.024), (-0.030, 0, 0.007, 0.024)):
        small_ball(f'clasp{dx_}{dy_}', clasp, (dx_ * H, by + dy_ * H, bz), (rx_ * H, ry_ * H, 0.009 * H), 'Spine', seg=12, rings=8)
    small_ball('claspmid', hmat('claspBack', '#25252b', 0.45), (0, by, bz - 0.004 * H), (0.026 * H, 0.016 * H, 0.004 * H), 'Spine', seg=12, rings=6)
    # fur cuffs, black gloves with stitched backs, black boots with fur tops
    glove = hmat('gloveBlack', '#26262c', 0.5)
    for side, m in SIDES.items():
        wr, d = Vector(J[side + 'Hand']), Vector(J[side + 'Dir']); a_, e1_, e2_ = axis_frame(d)
        c0 = wr - d * 0.020 * H
        fur_loop(side + 'cufffur', felt, lambda a, c0=c0, e1_=e1_, e2_=e2_: tuple(c0 + e1_ * math.sin(a) * limb * 1.12 + e2_ * math.cos(a) * limb * 1.12), 26, 0.016 * H, (side + 'ForeArm',), lump=0.25, seg=7)
        v2_hand(side, m, glove=glove)
    sole = hmat('soleBlack', '#17171b', 0.7); bootm = hmat('bootBlack', '#1b1b20', 0.38)
    for side, m in SIDES.items():
        lg = OBJ(side + 'leg'); ly0, ly1 = yrange(lg); lb = bvh_of(lg)
        garment_ring(side + 'shaft', bootm, lb, ly0 + 0.002 * H, ly0 + 0.115 * H, 0.0042 * H, [side + 'Leg', side + 'Foot'], n_v=3, n_u=36, grow=(0.002 * H, 0.0))
        S = section(lb, ly0 + 0.118 * H) or (J[side + 'Leg'][0], 0, limb, limb)
        fur_loop(side + 'bootfur', felt, lambda a, S=S: (S[0] + (S[2] + 0.010 * H) * math.sin(a), ly0 + 0.120 * H, S[1] + (S[3] + 0.010 * H) * math.cos(a)), 30, 0.017 * H, (side + 'Leg',), lump=0.28)
        shoe_blob(side, bootm); v2_sole(side, sole)
    for nm, r_ in (('top', 0.42), ('paunch', 0.4), ('skirt', 0.4), ('hips', 0.4), ('whitehair', 0.4), ('Leftsleeve', 0.5), ('Rightsleeve', 0.5), ('hatcap', 0.5), ('hattail', 0.5), ('Leftleg', 0.5), ('Rightleg', 0.5), ('neck', 0.45), ('beard', 0.6)):
        decim(OBJ(nm), r_)
    # hair under the hat edge: soft white tufts at the sides
    for m_ in (-1, 1):
        for k_ in range(3):
            small_ball(f'sidehair{m_}{k_}', felt, (m_ * hx * (0.99 - 0.02 * k_), hcy + hy * (0.18 - 0.2 * k_), hcz - hz * (0.05 + 0.08 * k_)), (hx * 0.09, hy * 0.12, hz * 0.14), 'Head', seg=12, rings=8)

# ================================================================ EP 54: MOMMY and LEO (same V2 construction as the Christmas cast)
def _jeans(base, light, seam, turnup, patch=None):
    def denim(U, V_):
        t = np.sin(math.tau * (U * 7 + V_ * 7)) * 0.5 + 0.5
        return hexs(base) * (0.87 + 0.22 * t[..., None])
    dm = smooth_fabric('denim54' + base, denim, res=192, rough=0.9, nap=0.03)
    hp = OBJ('hips'); hp.data.materials[0] = dm; hy0, hy1 = yrange(hp); uv_cyl(hp, (0, 0, 0), (0, 1, 0), hy0, hy1, turns=6, vrep=(hy1 - hy0) / 0.07)
    for side, m in SIDES.items():
        lg = OBJ(side + 'leg'); lg.data.materials[0] = dm; ly0, ly1 = yrange(lg); lx = J[side + 'UpLeg'][0]
        uv_cyl(lg, (lx, 0, 0), (0, 1, 0), ly0, ly1, turns=3, vrep=(ly1 - ly0) / 0.07); lb = bvh_of(lg)
        garment_ring(side + 'turnup', hmat('denimCuff54' + turnup, turnup, 0.9), lb, ly0 + 0.003 * H, ly0 + 0.040 * H, 0.0042 * H, [side + 'Leg'], n_v=2, n_u=28, grow=(0.0, 0.003 * H))
        if patch and m > 0:
            kn = J[side + 'Leg']
            proj_decal('kneepatch', hmat('patch54', patch, 0.9), lb, rrect(kn[0], kn[1], 0.052 * H, 0.056 * H, 3.0), 0.0032 * H, rings=3, seg=24, dome=0.0015 * H, bones=['Hips', side + 'UpLeg', side + 'Leg'])
            poly = [(kn[0] + 0.022 * H * math.cos(t), kn[1] + 0.024 * H * math.sin(t)) for t in [k * math.tau / 22 for k in range(22)]]
            stitch_dashes('kneest', hmat('thread', '#e8d9b0', 0.8), lb, poly, 0.0056 * H, 0.0055 * H, 0.0040 * H, 0.0018 * H, bones=['Hips', side + 'UpLeg', side + 'Leg'])
        for off_ in (0.0, 0.006 * H):
            pts = []
            for i in range(9):
                y = ly1 - 0.02 * H - (ly1 - ly0 - 0.08 * H) * i / 8
                h = hit(lb, Vector((m * 2 * H, y, 0.0)), Vector((-m, 0, 0)))
                if h: pts.append(h[0] + h[1] * 0.0024 * H + Vector((0, 0, off_)))
            if len(pts) > 2: tube(side + f'seam{off_:.3f}', hmat('threadTan', seam, 0.8), pts, 0.0011 * H, seg=4, bones=[side + 'UpLeg', side + 'Leg'])

def _sneakers(upper, cap, sole_c, lace_c, stripe=None):
    boot = hmat('sneakU54' + upper, upper, 0.55); sole = hmat('sneakS54' + sole_c, sole_c, 0.7); capm = hmat('sneakC54' + cap, cap, 0.5); lacem = hmat('sneakL54' + lace_c, lace_c, 0.8)
    for side, m in SIDES.items():
        sh = shoe_blob(side, boot); sb = bvh_of(sh); v2_sole(side, sole)
        ax = J[side + 'Foot'][0]
        ball(side + 'toecap', capm, (ax, 0.026 * H, 0.062 * H), (limb * 1.00, 0.020 * H, 0.030 * H), side + 'ToeBase')
        ball(side + 'tongue', capm, (ax, 0.058 * H, 0.012 * H), (limb * 0.55, 0.010 * H, 0.020 * H), side + 'Foot', tilt=0)
        if stripe:
            for sg in (-1, 1): ball(side + f'sstripe{sg}', hmat('sneakStripe54' + stripe, stripe, 0.5), (ax + sg * limb * 1.03, 0.040 * H, 0.020 * H), (0.003 * H, 0.016 * H, 0.030 * H), side + 'Foot')
        lace_up(side, sb, lacem)

def outfit_mommy():
    common_skin_parts()
    top = OBJ('top'); tb = bvh_of(top); ty0, ty1 = yrange(top)
    Y, Y2, CO, CO2, CREAM = '#f4b81f', '#e7a713', '#ff7a6b', '#e85f50', '#fff3d6'
    cols = 48; rows = int(round((ty1 - ty0) / 0.0145))
    def painter(c, r):
        f = r / rows
        base = Y if ((c + r // 2) % 10) else Y2
        if 0.30 <= f < 0.325: return CO
        if 0.325 <= f < 0.345: return CREAM
        if (c % 6 == 0 and 0.55 <= f < 0.75): return Y2          # soft cable ribs on the chest
        return base
    top.data.materials[0] = cell_fabric('knitM', cols, rows, painter, px=8, relief=1.0); uv_cyl(top, (0, 0, 0), (0, 1, 0), ty0, ty1, turns=1.0)
    for side, m in SIDES.items():
        sl = OBJ(side + 'sleeve'); sh, wr, d = Vector(J[side + 'Arm']), Vector(J[side + 'Hand']), Vector(J[side + 'Dir']); L = (wr - sh).length; rs = int(round(L / 0.0145))
        def sp(c, r, rs=rs):
            f = r / rs
            if 0.70 <= f < 0.73: return CO
            return Y if ((c + r // 2) % 10) else Y2
        sl.data.materials[0] = cell_fabric('knitMs', 16, rs, sp, px=8); uv_cyl(sl, tuple(sh), tuple(d), 0.0, L, turns=1.0)
        rib = cell_fabric('ribCoral', 16, 6, rib_painter(CO, CO2), px=8, relief=1.6, kind='rib'); arm_cuff(side, m, rib, 0.060 * H, 0.0035 * H)
    ribh = cell_fabric('ribHemM', 48, 8, rib_painter(CO, CO2), px=8, relief=1.6, kind='rib')
    garment_ring('hemrib', ribh, tb, ty0 - 0.003 * H, ty0 + 0.050 * H, 0.0035 * H, ['Hips', 'Spine'], n_v=2, grow=(0.004 * H, 0.0))
    # a coral tee with a white heart shows at the neck, under the open cardigan; a rolled rib collar
    ny_ = neck_y - 0.012 * H
    ribn = cell_fabric('ribNeckM', 28, 6, rib_painter(CO, CO2), px=8, relief=1.6, kind='rib')
    lathe('collarM', ribn, (0, ny_ - 0.030 * H, 0.004 * H), (0, ny_ + 0.020 * H, 0.004 * H), lambda t, ang: (limb * (1.66 + 0.12 * math.sin(math.pi * t)), limb * (1.55 + 0.12 * math.sin(math.pi * t))), n_u=32, n_v=4, bones=['Spine2', 'Neck'])
    # button placket, two patch pockets with stitching, a heart brooch
    plk = hmat('plackM', '#d99a10', 0.9); btn = hmat('btnM', '#fff3d6', 0.4); hole = hmat('btnHoleM', '#9a6a10', 0.6); th = hmat('threadM', '#fff3d6', 0.8)
    cy0, cy1 = chest_y - 0.02 * H, ty0 + 0.03 * H
    proj_decal('plackM', plk, tb, rrect(0, (cy0 + cy1) / 2, 0.036 * H, cy0 - cy1, 3.0), 0.0028 * H, rings=3, seg=24, bones=['Hips', 'Spine', 'Spine1', 'Spine2'])
    for k in range(5): button(f'btnM{k}', btn, hole, tb, 0, cy0 - 0.012 * H - k * (cy0 - cy1 - 0.02 * H) / 4, 0.0115 * H, 0.0045 * H, ['Hips', 'Spine', 'Spine1', 'Spine2'], holes=4)
    for sg in (-1, 1):
        py = ty0 + 0.11 * H; px = sg * torso_rx * 0.58
        proj_decal(f'pocketM{sg}', hmat('pocketMat', '#e7a713', 0.95), tb, rrect(px, py, 0.085 * H, 0.060 * H, 3.2), 0.0030 * H, rings=3, seg=28, dome=0.0012 * H, bones=['Hips', 'Spine'])
        poly = [(px + 0.038 * H * math.copysign(abs(math.cos(t)) ** 0.5, math.cos(t)), py + 0.026 * H * math.copysign(abs(math.sin(t)) ** 0.5, math.sin(t))) for t in [k * math.tau / 34 for k in range(34)]]
        stitch_dashes(f'pocketstM{sg}', th, tb, poly, 0.0048 * H, 0.0050 * H, 0.0035 * H, 0.0015 * H, bones=['Hips', 'Spine'])
    hxp, hyp = torso_rx * 0.50, chest_y - 0.02 * H
    proj_decal('heartM', hmat('feltHeartM', CO, 0.9), tb, heart_shape(hxp, hyp, 0.030 * H), 0.0034 * H, rings=4, seg=32, dome=0.0016 * H, bones=['Spine1', 'Spine2'])
    _jeans('#7db0dc', '#9cc6e8', '#e9c981', '#a3c8ea', patch='#ff7a6b')
    _sneakers('#f6f2ea', '#ffffff', '#d8d2c6', '#ff7a6b', stripe='#ff7a6b')
    for side, m in SIDES.items(): v2_hand(side, m)
    # hair: dark brown, swept back into a bun with a coral band, two face-framing locks and wisps
    hm = hmat('hairMo', '#4a2f20', 0.5); hl = hmat('hairMol', '#6a4630', 0.5); hd = hmat('hairMod', '#33200f', 0.5)
    table = [(0.0, 0.58), (0.62, 0.50), (1.30, 0.0), (2.0, -0.45), (2.6, -0.72), (math.pi, -0.80)]
    hair_cap2('hair', hm, table, P=1.05)
    hair_locks(table, 40, hx * 0.14, (hm, hl, hd), bend_fn=lambda a: (0.30 if abs(a) < 1.0 else 0.08) * (1 if a >= 0 else -0.4), flick_fn=lambda a: 0.0, curl_fn=lambda a: 0.0025 * H if abs(a) < 1.0 else 0.0)
    small_ball('bunM', hm, (0, hcy + hy * 1.05, hcz - hz * 0.40), (hx * 0.36, hy * 0.30, hz * 0.34), 'Head', seg=18, rings=12)
    small_ball('bunM2', hl, (0, hcy + hy * 1.12, hcz - hz * 0.40), (hx * 0.25, hy * 0.17, hz * 0.24), 'Head', seg=14, rings=9)
    small_ball('bunband', hmat('bandM', CO, 0.5), (0, hcy + hy * 0.93, hcz - hz * 0.44), (hx * 0.40, hy * 0.05, hz * 0.37), 'Head', seg=18, rings=8)
    for sg in (-1, 1):
        a = sg * 0.62
        wisp(f'frame{sg}', hm, a, 0.64, 0.12 * H, (sg * 0.3, -1.0, 0.45), curl=sg * 0.6, r=0.0022, K=8)
    for i in range(6):
        a = RNG.uniform(-1.0, 1.0); wisp(f'wisp{i}', hm, a, RNG.uniform(0.6, 0.88), RNG.uniform(0.04, 0.07) * H, (RNG.normal(0, 1), 0.7, 0.3), curl=RNG.choice([-1, 1]))

def outfit_leo():
    common_skin_parts()
    top = OBJ('top'); tb = bvh_of(top); ty0, ty1 = yrange(top)
    Y, Y2, CO, BL = '#ffd23f', '#f3c22f', '#ff7a6b', '#7ac0ee'
    cols = 40; rows = int(round((ty1 - ty0) / 0.0125))
    def painter(c, r):
        f = r / rows
        if (r // 3) % 6 == 0: return CO if (r // 3) % 12 == 0 else '#fff3d6'      # chest stripes
        return Y if ((c + r // 2) % 9) else Y2
    top.data.materials[0] = cell_fabric('knitL', cols, rows, painter, px=8, relief=1.0); uv_cyl(top, (0, 0, 0), (0, 1, 0), ty0, ty1, turns=1.0)
    for side, m in SIDES.items():
        sl = OBJ(side + 'sleeve'); sh, wr, d = Vector(J[side + 'Arm']), Vector(J[side + 'Hand']), Vector(J[side + 'Dir']); L = (wr - sh).length; rs = int(round(L / 0.0125))
        def sp(c, r, rs=rs):
            return CO if (r // 3) % 4 == 0 else (Y if ((c + r // 2) % 9) else Y2)
        sl.data.materials[0] = cell_fabric('knitLs', 16, rs, sp, px=8); uv_cyl(sl, tuple(sh), tuple(d), 0.0, L, turns=1.0)
        rib = cell_fabric('ribLeo', 16, 6, rib_painter('#fff3d6', '#e8dcc0'), px=8, relief=1.6, kind='rib'); arm_cuff(side, m, rib, 0.055 * H, 0.0035 * H)
    ny_ = neck_y - 0.012 * H
    ribn = cell_fabric('ribNeckL', 28, 5, rib_painter('#fff3d6', '#e8dcc0'), px=8, relief=1.6, kind='rib')
    lathe('collarL', ribn, (0, ny_ - 0.022 * H, 0.004 * H), (0, ny_ + 0.016 * H, 0.004 * H), lambda t, ang: (limb * (1.62 + 0.10 * math.sin(math.pi * t)), limb * (1.52 + 0.10 * math.sin(math.pi * t))), n_u=32, n_v=4, bones=['Spine2', 'Neck'])
    # blue dungaree trousers: bib with a pocket and a heart, two straps with buttons
    _jeans('#6fb5e8', '#8cc7f0', '#f6e7a8', '#5aa2d8')
    bib = hmat('bibL', BL, 0.9); th = hmat('threadL', '#fff3d6', 0.8); btn = hmat('btnL', '#ffd23f', 0.4); hole = hmat('btnHoleL', '#a07a10', 0.6)
    by0, by1 = ty0 + 0.02 * H, chest_y - 0.04 * H
    proj_decal('bib', bib, tb, rrect(0, (by0 + by1) / 2, 0.15 * H, by1 - by0, 3.4), 0.0034 * H, rings=3, seg=28, dome=0.0010 * H, bones=['Hips', 'Spine', 'Spine1', 'Spine2'])
    proj_decal('bibpocket', hmat('bibPocket', '#5aa8dc', 0.9), tb, rrect(0, (by0 + by1) / 2 - 0.004 * H, 0.060 * H, 0.040 * H, 3.2), 0.0042 * H, rings=3, seg=24, dome=0.0010 * H, bones=['Spine', 'Spine1'])
    poly = [(0.026 * H * math.copysign(abs(math.cos(t)) ** 0.5, math.cos(t)), (by0 + by1) / 2 - 0.004 * H + 0.017 * H * math.copysign(abs(math.sin(t)) ** 0.5, math.sin(t))) for t in [k * math.tau / 30 for k in range(30)]]
    stitch_dashes('bibst', th, tb, poly, 0.0050 * H, 0.0048 * H, 0.0036 * H, 0.0015 * H, bones=['Spine', 'Spine1'])
    proj_decal('bibheart', hmat('bibHeart', CO, 0.9), tb, heart_shape(0, (by0 + by1) / 2 - 0.004 * H, 0.014 * H), 0.0050 * H, rings=3, seg=24, dome=0.001 * H, bones=['Spine', 'Spine1'])
    for sg in (-1, 1):
        sx = sg * 0.052 * H
        proj_decal(f'strap{sg}', bib, tb, rrect(sx, (by1 + chest_y + 0.05 * H) / 2 + 0.01 * H, 0.020 * H, (chest_y + 0.05 * H) - by1 + 0.07 * H, 3.0), 0.0034 * H, rings=3, seg=24, bones=['Spine1', 'Spine2'])
        button(f'btnL{sg}', btn, hole, tb, sx, by1 - 0.002 * H, 0.0120 * H, 0.0050 * H, ['Spine', 'Spine1', 'Spine2'], holes=4)
    _sneakers('#e8423a', '#ff6a5c', '#fff3d6', '#fff3d6', stripe='#fff3d6')
    for side, m in SIDES.items(): v2_hand(side, m)
    # hair: a dark curly mop, many small curls over the crown and fringe
    hm = hmat('hairLe', '#3a2418', 0.55); hl = hmat('hairLel', '#54362a', 0.55); hd = hmat('hairLed', '#26160d', 0.55)
    table = [(0.0, 0.60), (0.62, 0.54), (1.30, 0.05), (2.0, -0.40), (2.6, -0.68), (math.pi, -0.78)]
    hair_cap2('hair', hm, table, P=1.045)
    def hair_q(ang):   # hairline height at this angle from the front (table above); curls only ABOVE it, never on the face
        ang = abs(ang)
        for (a0, q0), (a1, q1) in zip(table, table[1:]):
            if a0 <= ang <= a1: return q0 + (q1 - q0) * (ang - a0) / max(1e-6, a1 - a0)
        return table[-1][1]
    for i in range(170):
        a = RNG.uniform(-math.pi, math.pi); q = RNG.uniform(hair_q(a) + 0.07 + (0.10 if abs(a) < 1.2 else 0.0), 1.0)
        pt = hair_point(a, q, 1.035)
        small_ball(f'curl{i}', [hm, hl, hd][i % 3], tuple(pt), (hx * 0.16, hx * 0.16, hx * 0.16), 'Head', seg=10, rings=7)

INFO_EXTRA['handLeft'] = [round(x, 4) for x in J['LeftHand']]; INFO_EXTRA['footLeft'] = [round(x, 4) for x in J['LeftFoot']]; INFO_EXTRA['headCentre'] = [round(x, 4) for x in head_c]
outfit_dispatch = {'mommy': outfit_mommy, 'leo': outfit_leo, 'johnny': outfit_johnny, 'posy': outfit_posy, 'susy': outfit_susy, 'nelly': outfit_nelly, 'santa': outfit_santa}
exec(open(os.path.join(HERE, 'folkoutfit.py'), encoding='utf-8').read())
outfit_dispatch.update(FOLK_DISPATCH)
outfit_dispatch[NAME]()
