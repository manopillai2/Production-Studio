# outfit55.py: ep 55 outfits (exec'd by build_cartoon.py after the body and face; shares its globals).
exec(open(os.path.join(HERE, 'v2helpers.py'), encoding='utf-8').read())

def shoe_blob(side, material):
    ankle = J[side + 'Foot']
    sh = blob(side + 'foot', material, [('e', (ankle[0], ankle[1] * 0.62, 0.018 * H), (limb * 1.28, ankle[1] * 0.62, 0.062 * H)),
                                        ('e', (ankle[0], ankle[1] * 0.85, -0.006 * H), (limb * 1.10, ankle[1] * 0.70, limb * 1.10))], V * 0.7, keep=0.4, smooth_it=3)
    skin(sh, [side + 'Foot', side + 'ToeBase']); return sh

# ================================================================ helpers
def decim(obj, ratio):
    bpy.context.view_layer.objects.active = obj
    for m_ in list(obj.modifiers):
        if m_.type == 'ARMATURE': obj.modifiers.remove(m_)
    md = obj.modifiers.new('dec', 'DECIMATE'); md.ratio = ratio
    bpy.ops.object.modifier_apply(modifier=md.name)
    md2 = obj.modifiers.new('rig', 'ARMATURE'); md2.object = rig

def cloth(name, hexcol, stripes=None, n=10, rough=0.9):
    """matte fabric; stripes = second colour painted as vertical stripes (n around)"""
    def fn(U, V_):
        base = np.ones(U.shape + (3,)) * hexs(hexcol)
        base = base * (0.975 + 0.025 * np.sin(math.tau * (U * 40 + V_ * 40)))[..., None]
        if stripes:
            band = (((U * n) % 1.0) < 0.42)[..., None]
            base = np.where(band, hexs(stripes), base)
        return base
    return smooth_fabric(name, fn, res=256, rough=rough, nap=0.02)

def uv_part(obj, tile_m):
    ys = [C(v.co)[1] for v in obj.data.vertices]; xs = [C(v.co)[0] for v in obj.data.vertices]; zs = [C(v.co)[2] for v in obj.data.vertices]
    circ = math.tau * ((max(xs) - min(xs)) + (max(zs) - min(zs))) / 4
    uv_cyl(obj, ((max(xs) + min(xs)) / 2, 0, (max(zs) + min(zs)) / 2), (0, 1, 0), min(ys), max(ys), turns=max(1, round(circ / tile_m)), vrep=(max(ys) - min(ys)) / tile_m)

def body_w(p):
    """skin weights of anything that hangs from the body: spine above the waist, hips and both legs below"""
    y = p.y
    top = hip_y + 0.09 * H
    if y >= top:
        s1, s2 = hip_y + (neck_y - hip_y) * 0.30, hip_y + (neck_y - hip_y) * 0.68
        a = sm01((y - top) / max(1e-4, s1 - top)); b = sm01((y - s1) / (s2 - s1))
        return {'Hips': 1 - a, 'Spine': a * (1 - b), 'Spine2': a * b}
    s = sm01((hip_y + 0.05 * H - y) / (0.15 * H))
    wl = sm01(0.5 + p.x / (torso_rx * 1.1))
    k = sm01((knee_y + 0.06 * H - y) / (0.11 * H))
    return {'Hips': 1 - s, 'LeftUpLeg': s * wl * (1 - k), 'LeftLeg': s * wl * k, 'RightUpLeg': s * (1 - wl) * (1 - k), 'RightLeg': s * (1 - wl) * k}

def shell(name, material, ys, rad, a0, a1, na=40, thick=0.006, weights=body_w, offz=0.0):
    """a sheet round the body between angles a0..a1 (0 = front, pi = back). ys top to bottom, rad(j, ang) -> (rx, rz)."""
    full = abs((a1 - a0) - math.tau) < 1e-6
    cols = na if full else na + 1
    verts, faces, uvs = [], [], []
    for j, y in enumerate(ys):
        for i in range(cols):
            a = a0 + (a1 - a0) * i / na; rx, rz = rad(j, a)
            verts.append(Vector((rx * math.sin(a), y, offz + rz * math.cos(a))))
    for j in range(len(ys) - 1):
        for i in range(na):
            i2 = (i + 1) % cols
            faces.append([j * cols + i, (j + 1) * cols + i, (j + 1) * cols + i2, j * cols + i2])
            u0, u1, v0, v1 = i / na, (i + 1) / na, 1 - j / (len(ys) - 1), 1 - (j + 1) / (len(ys) - 1)
            uvs.append([(u0, v0), (u0, v1), (u1, v1), (u1, v0)])
    o = mesh_obj(name, verts, faces, material, uvs)
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free()
    bpy.context.view_layer.objects.active = o
    sol = o.modifiers.new('thick', 'SOLIDIFY'); sol.thickness = thick * H; sol.offset = 0
    bpy.ops.object.modifier_apply(modifier=sol.name)
    set_weights(o, weights)
    return o

def lin(a, b, t): return a + (b - a) * t

class Robe:
    """one long robe from the waist to the hem; bands and panels reuse its surface so they never cut through it"""
    def __init__(self, bvh, hem_y, flare, deep=0.90, folds=0.035, waist=None):
        self.y1 = waist if waist is not None else hip_y + 0.085 * H
        self.y0 = hem_y
        s = section(bvh, self.y1)
        self.top = (s[2] + 0.004 * H, s[3] + 0.004 * H); self.cz = s[1]
        self.bot = (torso_rx * flare, torso_rx * flare * deep); self.folds = folds
    def r(self, y, a, lift=0.0):
        t = max(0.0, min(1.0, (self.y1 - y) / (self.y1 - self.y0)))     # 0 waist, 1 hem
        over = (torso_rx * 1.14, torso_rx * 0.98)                        # clears the hips
        if t < 0.34:
            k = math.sin(t / 0.34 * math.pi / 2); rx, rz = lin(self.top[0], over[0], k), lin(self.top[1], over[1], k)
        else:
            k = (t - 0.34) / 0.66; rx, rz = lin(over[0], self.bot[0], k), lin(over[1], self.bot[1], k)
        rx, rz = max(rx, self.top[0]), max(rz, self.top[1])
        f = 1 + self.folds * t * math.sin(a * 11)
        return (rx * f + lift, rz * f + lift)
    def sheet(self, name, material, yt, yb, lift=0.0, a0=0.0, a1=math.tau, na=64, nj=14, thick=0.006):
        ys = [lin(yt, yb, j / nj) for j in range(nj + 1)]
        return shell(name, material, ys, lambda j, a: self.r(ys[j], a, lift), a0, a1, na=na, thick=thick, offz=self.cz)
    def make(self, material, name='robe'): return self.sheet(name, material, self.y1, self.y0)
    def band(self, name, material, y, h, lift=0.006): return self.sheet(name, material, y + h / 2, y - h / 2, lift=lift * H, nj=2)
    def panel(self, name, material, half_w, lift=0.007, y0=None):
        a = math.asin(min(0.9, half_w / self.top[0]))
        return self.sheet(name, material, self.y1, y0 if y0 is not None else self.y0, lift=lift * H, a0=-a, a1=a, na=8, nj=14)

def dress_body(mat_, tile_m=0.12):
    """one fabric over top, sleeves, hips and long legs"""
    skin_legs = SPEC.get('legs') == 'shorts' or SPEC.get('outfit') == 'dress'
    for nm in ('top', 'hips') + (() if skin_legs else ('Leftleg', 'Rightleg')):
        ob = OBJ(nm); ob.data.materials[0] = mat_; uv_part(ob, tile_m)
    for side in SIDES:
        sl = OBJ(side + 'sleeve'); sl.data.materials[0] = mat_
        sh, wr, d = Vector(J[side + 'Arm']), Vector(J[side + 'Hand']), Vector(J[side + 'Dir']); L = (wr - sh).length
        uv_cyl(sl, tuple(sh), tuple(d), 0.0, L, turns=max(1, round(math.tau * limb * 1.1 / tile_m)), vrep=L / tile_m)

def sleeves_bell(mat_, trim, length=0.11, flare=0.55):
    for side, m in SIDES.items():
        arm_cuff(side, m, mat_, length * H, 0.003 * H, flare=flare)
        wr, d = Vector(J[side + 'Hand']), Vector(J[side + 'Dir'])
        r = limb * (1.03 + flare - 0.12) + 0.0045 * H
        lathe(side + 'cufftrim', trim, tuple(wr - d * 0.006 * H), tuple(wr + d * 0.014 * H), lambda t, ang: (r, r), n_u=24, n_v=1, cap=False, fixed=side + 'ForeArm')

def waist_sash(mat_, bvh, y, h=0.045, lift=0.008):
    garment_ring('sash', mat_, bvh, y - h * H / 2, y + h * H / 2, lift * H, ['Hips', 'Spine'], n_v=2, n_u=48, cap=False)

def collar_ring(mat_, k=1.0, h=0.022):
    ny_ = neck_y - 0.010 * H
    lathe('collar', mat_, (0, ny_ - h * H, 0.004 * H), (0, ny_ + 0.010 * H, 0.004 * H),
          lambda t, ang: (limb * k * (1.95 - 0.45 * t), limb * k * (1.80 - 0.40 * t)), n_u=32, n_v=4, cap=False, bones=['Spine2', 'Neck'])

def slippers(col, sole_c):
    up = hmat('slip' + col, col, 0.6); so = hmat('sole' + sole_c, sole_c, 0.8)
    for side, m in SIDES.items():
        shoe_blob(side, up); v2_sole(side, so)

def sandals(strap_c, sole_c):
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

def hands():
    for side, m in SIDES.items(): v2_hand(side, m)

def interp_lin(table, a):
    a = abs(a)
    for (a0, q0), (a1, q1) in zip(table, table[1:]):
        if a0 <= a <= a1 + 1e-6: return q0 + (q1 - q0) * sm01((a - a0) / max(1e-6, a1 - a0))
    return table[-1][1]

def curls(table, n, size, mats, P=1.045, name='curl', lift_front=0.08):
    for i in range(n):
        q_ = 1 - 1.75 * (i + 0.5) / n
        a = ((i * 2.399963 + math.pi) % math.tau) - math.pi
        if q_ < interp_lin(table, a) + (lift_front if abs(a) < 1.2 else 0.03): continue
        s = size * (0.9 + 0.2 * RNG.random())
        small_ball(f'{name}{i}', mats[i % len(mats)], tuple(hair_point(a, q_, P)), (hx * s, hx * s, hx * s), 'Head', seg=10, rings=7)

def grid_shell(name, material, verts, nu, nv, thick, wrap=False):
    """verts in nu columns of nv+1 rows; solidified, rigid to the head"""
    faces = []
    for i in range(nu if wrap else nu - 1):
        for j in range(nv):
            a, b = i * (nv + 1) + j, ((i + 1) % nu) * (nv + 1) + j
            faces.append([a, b, b + 1, a + 1])
    o = mesh_obj(name, verts, faces, material)
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free()
    if thick:
        bpy.context.view_layer.objects.active = o
        sol = o.modifiers.new('thick', 'SOLIDIFY'); sol.thickness = thick * H; sol.offset = 0
        bpy.ops.object.modifier_apply(modifier=sol.name)
    for p in o.data.polygons: p.use_smooth = True
    rigid(o, 'Head'); return o

def beard(mat_, table, P=1.022, thick=0.011):
    """a short soft beard: a shell on the jaw below the line table [(|a|, q)], so the mouth stays clear"""
    amax = table[-1][0]; na, nj = 44, 8
    verts = []
    for i in range(na + 1):
        a = -amax + 2 * amax * i / na; top = interp_lin(table, a)
        bot = lin(-0.998, top, max(0.0, (abs(a) / amax - 0.72) / 0.28))
        for j in range(nj + 1):
            bulge = 1 + 0.030 * math.sin(math.pi * j / nj) * max(0.0, 1 - abs(a) / amax)
            verts.append(hair_point(a, lin(top, bot, j / nj), P * bulge))
    grid_shell('beard', mat_, verts, na + 1, nj, thick)
BEARD_LINE = [(0.0, -0.845), (0.40, -0.82), (0.80, -0.66), (1.20, -0.34), (1.42, -0.05)]

def crown_band(name, material, cy_, h, r0, r1, n=60, points=0, ph=0.0):
    """an open crown: a band from cy_ up by h, radius r0..r1 (share of the head), with `points` peaks of height ph"""
    verts = []; nj = 4; nu = n * 2
    for i in range(nu):
        a = math.tau * i / nu
        for j in range(nj + 1):
            t = j / nj; top = h
            if points:
                w = (a * points / math.tau + 0.5) % 1.0
                top = h + ph * max(0.0, 1 - abs(w - 0.5) * 2) ** 1.25
            r = lin(r0, r1, t)
            verts.append(Vector((hx * r * math.sin(a), cy_ + top * t, head_c[2] + hz * r * math.cos(a))))
    o = grid_shell(name, material, verts, nu, nj, 0.008, wrap=True)
    if points:
        for p in o.data.polygons: p.use_smooth = False
    return o

def dome(name, material, pt, N=48, R=12):
    """pt(a, t): t 0 at the rim, 1 at the top"""
    verts = [pt(math.tau * j / N, k / R) for j in range(N) for k in range(R + 1)]
    return grid_shell(name, material, verts, N, R, 0.006, wrap=True)

def yfor(q): return head_c[1] + hy * q

def brooch(y, z, r, col):
    small_ball('broochrim', hmat('trimYellow', '#ffcb2b', 0.35), (0, y, z), (r * 1.3, r * 1.3, r * 0.55), 'Spine2', seg=16, rings=10)
    small_ball('brooch', hmat('gem' + col, col, 0.15), (0, y, z + r * 0.35), (r, r, r * 0.55), 'Spine2', seg=14, rings=9)

def GEM(col): return hmat('gem' + col, col, 0.15)

# ================================================================ MELCHIOR (gold): short, round, snowy curls, tall gold crown, red and gold
def outfit_melchior():
    common_skin_parts()
    red = cloth('robeRed', '#d2232f'); gold = hmat('trimYellow', '#ffcb2b', 0.35); cream = cloth('sashCream', '#fff0c8'); white = cloth('ermine', '#fbf8f0')
    dress_body(red)
    decim(OBJ('top'), 0.7)
    tb = bvh_of(OBJ('top'), OBJ('hips'))
    rb = Robe(tb, 0.048 * H, 1.50, folds=0.040)
    rb.make(red)
    rb.band('hemgold', gold, 0.067 * H, 0.034 * H)
    rb.panel('frontcream', cream, 0.040 * H, y0=0.085 * H)
    for sg in (-1, 1):
        a = math.asin(0.040 * H / rb.top[0]) * sg
        rb.sheet(f'edge{sg}', gold, rb.y1, 0.085 * H, lift=0.0095 * H, a0=a - 0.035, a1=a + 0.035, na=3, nj=14)
    waist_sash(cream, bvh_of(OBJ('top')), rb.y1 - 0.004 * H, h=0.055, lift=0.012)
    s = section(bvh_of(OBJ('top')), rb.y1)
    small_ball('sashknot', gold, (0, rb.y1, s[1] + s[3] + 0.018 * H), (0.026 * H, 0.026 * H, 0.010 * H), 'Spine', seg=16, rings=10)
    sleeves_bell(red, gold)
    # a short white fur capelet over the shoulders, with small dark flecks
    ys = [neck_y - 0.002 * H, neck_y - 0.035 * H, neck_y - 0.070 * H, neck_y - 0.100 * H]
    rr = [(limb * 1.5, limb * 1.4), (shoulder_x * 0.95, torso_rx * 0.92), (shoulder_x * 1.22, torso_rx * 1.10), (shoulder_x * 1.34, torso_rx * 1.20)]
    shell('capelet', white, ys, lambda j, a: rr[j], 0.0, math.tau, na=48, thick=0.012)
    fleck = hmat('fleck', '#3a2b26', 0.9)
    for i in range(12):
        a = math.tau * (i + 0.5) / 12
        small_ball(f'fleck{i}', fleck, (shoulder_x * 1.28 * math.sin(a), neck_y - 0.084 * H, torso_rx * 1.19 * math.cos(a)), (0.005 * H, 0.010 * H, 0.005 * H), 'Spine2', seg=6, rings=5)
    brooch(neck_y - 0.050 * H, torso_rx * 1.08, 0.018 * H, '#2fa9e0')
    slippers('#8c1d28', '#ffcb2b')
    hands()
    hw = hmat('hairW', '#fbfaf6', 0.7); hw2 = hmat('hairW2', '#eeeef2', 0.7)
    table = [(0.0, 0.66), (0.62, 0.55), (1.30, 0.02), (2.0, -0.42), (2.6, -0.62), (math.pi, -0.70)]
    hair_cap2('hair', hw, table, P=1.04)
    curls(table, 170, 0.150, (hw, hw, hw2), P=1.05)
    cg = hmat('crownYellow', '#ffc61a', 0.28)
    base = yfor(0.72)
    crown_band('crown', cg, base, hy * 0.34, 0.82, 0.92, points=5, ph=hy * 0.46)
    for i in range(5):
        a = math.tau * i / 5
        small_ball(f'crownball{i}', cg, (hx * 0.92 * math.sin(a), base + hy * 0.82, head_c[2] + hz * 0.92 * math.cos(a)), (hx * 0.075, hx * 0.075, hx * 0.075), 'Head', seg=10, rings=7)
        small_ball(f'crowngem{i}', GEM(('#e0233c', '#2f8fe0')[i % 2]), (hx * 0.875 * math.sin(a), base + hy * 0.18, head_c[2] + hz * 0.875 * math.cos(a)), (hx * 0.085, hy * 0.095, hz * 0.05), 'Head', seg=12, rings=8)

# ================================================================ CASPAR (frankincense): tall, slim, turban, teal and white stripes
def outfit_caspar():
    common_skin_parts()
    stripedS = cloth('robeStripeW', '#0f9a96', stripes='#f7f6ee', n=12); striped = cloth('robeStripe', '#0f9a96', stripes='#f7f6ee', n=2)
    teal = cloth('teal', '#0f9a96'); deep = cloth('tealDeep', '#0b6f78'); silver = hmat('trimSilver', '#dfe6ee', 0.25)
    dress_body(striped, 0.16)
    decim(OBJ('top'), 0.7)
    tb = bvh_of(OBJ('top'), OBJ('hips'))
    rb = Robe(tb, 0.052 * H, 1.32, folds=0.025)
    rb.make(stripedS)
    rb.band('hemteal', deep, 0.075 * H, 0.046 * H)
    rb.band('hemsilver', silver, 0.105 * H, 0.010 * H, lift=0.008)
    waist_sash(deep, bvh_of(OBJ('top')), rb.y1 - 0.004 * H, h=0.050, lift=0.010)
    rb.sheet('sashtail', deep, rb.y1 - 0.01 * H, hip_y - 0.12 * H, lift=0.011 * H, a0=0.28, a1=0.55, na=4, nj=8)
    s = section(bvh_of(OBJ('top')), rb.y1)
    small_ball('sashjewel', silver, (0, rb.y1, s[1] + s[3] + 0.014 * H), (0.018 * H, 0.018 * H, 0.008 * H), 'Spine', seg=14, rings=9)
    collar_ring(deep, k=1.05, h=0.030)
    sleeves_bell(teal, silver, length=0.10, flare=0.45)
    slippers('#0b6f78', '#dfe6ee')
    hands()
    hm = hmat('hairCa', '#1d130e', 0.55); hl = hmat('hairCal', '#35251b', 0.55)
    table = [(0.0, 0.56), (0.62, 0.50), (1.30, 0.02), (2.0, -0.35), (2.6, -0.58), (math.pi, -0.64)]
    hair_cap2('hair', hm, table, P=1.035)
    hair_locks(table, 34, hx * 0.11, (hm, hl), P=1.042, q0=(0.55, 0.70), K=5)
    for i, a in enumerate((-0.30, 0.02, 0.34)):
        lock(f'fringe{i}', hm if i != 1 else hl, a - 0.22, 0.72, 0.42 + 0.03 * i, hx * 0.14, P=1.075, bend=0.30, K=8)
    # turban: a full teal dome, crossed wrapped folds, a silver circlet with a jewel and a small plume
    tm = hmat('turbanTeal', '#12a5a0', 0.85); tw = hmat('turbanWhite', '#f4f3ea', 0.85); td = hmat('turbanDeep', '#0d8b8c', 0.85)
    line = [(0.0, 0.50), (1.0, 0.44), (1.6, 0.26), (2.4, 0.08), (math.pi, 0.04)]
    def tpt(a, q, puff=1.0):
        r = math.sqrt(max(0.0, 1 - q * q))
        return Vector((hx * 1.14 * puff * r * math.sin(a), head_c[1] + hy * 1.36 * puff * q, head_c[2] + hz * 1.14 * puff * r * math.cos(a)))
    def rim(a): return interp_lin(line, ((a + math.pi) % math.tau) - math.pi)
    dome('turban', tm, lambda a, t: tpt(a, lin(rim(a) * 0.80, 0.999, t)))
    for w_, (qf, qb, slant, mm, th) in enumerate(((0.44, 0.10, 0.0, tm, 0.024), (0.56, 0.30, 0.16, tw, 0.022), (0.58, 0.32, -0.16, td, 0.022), (0.76, 0.56, 0.10, tm, 0.020), (0.80, 0.60, -0.11, tw, 0.015))):
        pts = []
        for i in range(57):
            a = math.tau * i / 56 - math.pi
            pts.append(tpt(a, (lin(qf, qb, (1 - math.cos(a)) / 2) + slant * math.sin(a)) * 0.90, 1.035))
        tube(f'turbanwrap{w_}', mm, pts, th * H, th * H * 0.7, seg=8, bones=('Head',), cap=False)
    circ = [tpt(math.tau * i / 56, lin(0.44, 0.06, (1 - math.cos(math.tau * i / 56)) / 2) * 0.86, 1.055) for i in range(57)]
    tube('circlet', silver, circ, 0.0070 * H, seg=8, bones=('Head',), cap=False)
    jc = tpt(0, 0.44 * 0.86, 1.09)
    small_ball('turbanjewelrim', silver, tuple(jc), (hx * 0.135, hy * 0.150, hz * 0.06), 'Head', seg=16, rings=10)
    small_ball('turbanjewel', GEM('#35c9e8'), tuple(jc + Vector((0, 0, hz * 0.05))), (hx * 0.09, hy * 0.105, hz * 0.05), 'Head', seg=14, rings=9)
    tube('plume', tw, [jc + Vector((0, hy * 0.14, -hz * 0.02)), jc + Vector((0, hy * 0.50, 0.0)), jc + Vector((hx * 0.02, hy * 0.86, -hz * 0.14))], [hx * 0.04, hx * 0.085, hx * 0.008], [hx * 0.03, hx * 0.05, hx * 0.006], seg=8, bones=('Head',))

# ================================================================ BALTHAZAR (myrrh): broad, domed purple crown, plum robe, lilac collar
def outfit_balthazar():
    common_skin_parts()
    plum = cloth('robePlum', '#7a2a78'); lilac = cloth('lilac', '#c8a6ee'); gold = hmat('trimYellow', '#ffcb2b', 0.35)
    dress_body(plum)
    decim(OBJ('top'), 0.7)
    tb = bvh_of(OBJ('top'), OBJ('hips'))
    rb = Robe(tb, 0.048 * H, 1.34, folds=0.030)
    rb.make(plum)
    rb.band('hemlilac', lilac, 0.072 * H, 0.044 * H)
    rb.band('hemgold', gold, 0.102 * H, 0.010 * H, lift=0.008)
    rb.panel('frontlilac', lilac, 0.022 * H, y0=0.094 * H)
    waist_sash(gold, bvh_of(OBJ('top')), rb.y1 - 0.004 * H, h=0.034, lift=0.012)
    sleeves_bell(plum, lilac)
    ys = [neck_y + 0.002 * H, neck_y - 0.028 * H, neck_y - 0.060 * H, neck_y - 0.092 * H]
    rr = [(limb * 1.45, limb * 1.35), (shoulder_x * 0.92, torso_rx * 0.90), (shoulder_x * 1.20, torso_rx * 1.06), (shoulder_x * 1.30, torso_rx * 1.15)]
    shell('collarwide', lilac, ys, lambda j, a: rr[j], 0.0, math.tau, na=48, thick=0.008)
    for i in range(30):
        a = math.tau * i / 30
        small_ball(f'cbead{i}', gold, (shoulder_x * 1.31 * math.sin(a), neck_y - 0.093 * H, torso_rx * 1.16 * math.cos(a)), (0.010 * H, 0.010 * H, 0.010 * H), 'Spine2', seg=8, rings=6)
    brooch(neck_y - 0.075 * H, torso_rx * 1.15, 0.018 * H, '#e0233c')
    slippers('#5a2468', '#ffcb2b')
    hands()
    hm = hmat('hairBa', '#17100c', 0.75); hl = hmat('hairBal', '#261a13', 0.75)
    table = [(0.0, 0.60), (0.62, 0.52), (1.30, 0.10), (2.0, -0.34), (2.6, -0.56), (math.pi, -0.62)]
    hair_cap2('hair', hm, table, P=1.028)
    curls(table, 420, 0.050, (hm, hl), P=1.033, lift_front=0.02)
    beard(hm, BEARD_LINE, P=1.018, thick=0.010)
    base = yfor(0.56)
    cg = hmat('crownYellow', '#ffc61a', 0.28); pm = hmat('crownVelvet', '#6a37b0', 0.7)
    def dpt(a, t, puff=1.0):
        r = math.cos(t * math.pi / 2) * 0.90 * puff + 0.02
        return Vector((hx * r * math.sin(a), base + hy * 0.80 * math.sin(t * math.pi / 2) * puff, head_c[2] + hz * r * math.cos(a)))
    dome('crowndome', pm, lambda a, t: dpt(a, t, 1 + 0.03 * abs(math.sin(a * 4))))
    crown_band('crown', cg, base - hy * 0.03, hy * 0.20, 0.945, 0.93)
    for j in range(4):
        a = math.tau * j / 4 + math.pi / 4
        tube(f'crownrib{j}', cg, [dpt(a, k / 10, 1.035) for k in range(11)], 0.008 * H, seg=6, bones=('Head',))
    top = dpt(0, 1.0)
    small_ball('crownknob', cg, tuple(top + Vector((0, hy * 0.07, 0))), (hx * 0.12, hy * 0.12, hz * 0.12), 'Head', seg=14, rings=9)
    small_ball('crowntip', cg, tuple(top + Vector((0, hy * 0.24, 0))), (hx * 0.05, hy * 0.10, hz * 0.05), 'Head', seg=8, rings=6)
    for i in range(8):
        a = math.tau * i / 8
        small_ball(f'crowngem{i}', GEM(('#e0233c', '#35c9e8')[i % 2]), (hx * 0.955 * math.sin(a), base + hy * 0.06, head_c[2] + hz * 0.955 * math.cos(a)), (hx * 0.065, hy * 0.070, hz * 0.045), 'Head', seg=10, rings=7)

# ================================================================ TOBI (page): 5 y, brown curls, small red cap, mustard tunic
def outfit_tobi():
    common_skin_parts()
    mustard = cloth('tunicMustard', '#f2ad12'); brown = cloth('shortsBrown', '#8a5530'); trim = hmat('trimRed', '#d8262f', 0.8); leather = hmat('leather', '#7a4324', 0.6)
    dress_body(mustard)
    for nm in ('hips', 'Leftshorts', 'Rightshorts'):
        ob = OBJ(nm)
        if ob: ob.data.materials[0] = brown; uv_part(ob, 0.12)
    for side in SIDES: tint_legs_skin(side)
    tb = bvh_of(OBJ('top'), OBJ('hips'))
    rb = Robe(tb, hip_y - 0.070 * H, 1.36, folds=0.035, waist=hip_y + 0.075 * H)
    rb.make(mustard, 'tunic')
    rb.band('tunichem', trim, hip_y - 0.056 * H, 0.026 * H)
    waist_sash(leather, bvh_of(OBJ('top')), rb.y1 - 0.004 * H, h=0.032, lift=0.009)
    s = section(bvh_of(OBJ('top')), rb.y1)
    small_ball('beltknot', hmat('beltYellow', '#ffd23f', 0.3), (0, rb.y1, s[1] + s[3] + 0.013 * H), (0.022 * H, 0.020 * H, 0.008 * H), 'Spine', seg=12, rings=8)
    collar_ring(trim, k=1.0, h=0.018)
    for side, m in SIDES.items(): arm_cuff(side, m, trim, 0.040 * H, 0.0035 * H)
    proj_decal('starpatch', hmat('starCream', '#fff6d8', 0.6), bvh_of(OBJ('top')), star_shape(-torso_rx * 0.40, chest_y - 0.012 * H, 0.038 * H), 0.004 * H, rings=3, seg=30, dome=0.0016 * H, bones=['Spine1', 'Spine2'])
    sandals('#7a4324', '#5a321c')
    hands()
    hm = hmat('hairTo', '#5a3119', 0.6); hl = hmat('hairTol', '#77451f', 0.6); hd = hmat('hairTod', '#40210f', 0.6)
    table = [(0.0, 0.58), (0.62, 0.52), (1.30, 0.04), (2.0, -0.40), (2.6, -0.64), (math.pi, -0.72)]
    hair_cap2('hair', hm, table, P=1.045)
    curls(table, 150, 0.165, (hm, hl, hd), P=1.055)
    for o_ in [o for o in bpy.data.objects if o.name.startswith('m_curl') and max(v.co.z for v in o.data.vertices) > head_c[1] + hy * 1.04]:
        bpy.data.objects.remove(o_, do_unlink=True)
    # small round red cap, set back on the crown and tipped to his left
    piv = Vector((0, head_c[1], head_c[2]))
    def tip(v):
        ax, az = math.radians(-9), math.radians(-15)
        x, y, z = v.x - piv.x, v.y - piv.y, v.z - piv.z
        y, z = y * math.cos(ax) - z * math.sin(ax), y * math.sin(ax) + z * math.cos(ax)
        x, y = x * math.cos(az) - y * math.sin(az), x * math.sin(az) + y * math.cos(az)
        return Vector((x, y, z)) + piv
    def cpt(a, t):
        r = math.cos(t * math.pi / 2) * 0.74 + 0.01
        return tip(Vector((hx * r * math.sin(a), yfor(0.90 + 0.48 * math.sin(t * math.pi / 2)), head_c[2] + hz * r * math.cos(a))))
    dome('cap', hmat('capRed', '#d8262f', 0.85), cpt, N=40, R=8)
    cy_ = hmat('capYellow', '#ffd23f', 0.6)
    tube('capband', cy_, [tip(Vector((hx * 0.76 * math.sin(math.tau * i / 40), yfor(0.915), head_c[2] + hz * 0.76 * math.cos(math.tau * i / 40)))) for i in range(41)], 0.014 * H, seg=8, bones=('Head',), cap=False)
    small_ball('capbutton', cy_, tuple(tip(Vector((0, yfor(1.40), head_c[2])))), (hx * 0.09, hy * 0.07, hz * 0.09), 'Head', seg=10, rings=7)

# ================================================================ LILA (shepherd girl): 4 y, pigtails with ribbons, sky tunic, cream shawl
def outfit_lila():
    common_skin_parts()
    sky = cloth('tunicSky', '#55b4ee'); shawl = cloth('shawlCream', '#fff0d2'); ribbon = hmat('ribbonPink', '#ff5a8c', 0.5); trim = hmat('trimWhite', '#fffaf0', 0.8)
    dress_body(sky)
    for side in SIDES: tint_legs_skin(side)
    tb = bvh_of(OBJ('top'), OBJ('hips'))
    rb = Robe(tb, hip_y - 0.100 * H, 1.66, folds=0.060, waist=hip_y + 0.080 * H)
    rb.make(sky, 'tunic')
    rb.band('tunichem', trim, hip_y - 0.085 * H, 0.024 * H)
    for i in range(14):
        a = math.tau * i / 14; y = hip_y - 0.050 * H
        rx, rz = rb.r(y, a, 0.006 * H)
        small_ball(f'dot{i}', trim, (rx * math.sin(a), y, rb.cz + rz * math.cos(a)), (0.011 * H, 0.011 * H, 0.011 * H), 'LeftUpLeg' if math.sin(a) > 0 else 'RightUpLeg', seg=8, rings=6)
    waist_sash(shawl, bvh_of(OBJ('top')), rb.y1, h=0.024, lift=0.008)
    for side, m in SIDES.items(): arm_cuff(side, m, trim, 0.038 * H, 0.0035 * H)
    # shawl over the shoulders, open in a V at the front, knotted
    ys = [neck_y - 0.004 * H, neck_y - 0.035 * H, neck_y - 0.070 * H, neck_y - 0.105 * H]
    rr = [(limb * 1.6, limb * 1.5), (shoulder_x * 0.98, torso_rx * 0.94), (shoulder_x * 1.24, torso_rx * 1.12), (shoulder_x * 1.32, torso_rx * 1.20)]
    shell('shawl', shawl, ys, lambda j, a: rr[j], 0.14, math.tau - 0.14, na=48, thick=0.012)
    small_ball('shawlknot', shawl, (0, neck_y - 0.052 * H, torso_rx * 1.04), (0.034 * H, 0.028 * H, 0.022 * H), 'Spine2', seg=14, rings=9)
    for sg in (-1, 1):
        tube(f'shawlend{sg}', shawl, [Vector((sg * 0.012 * H, neck_y - 0.058 * H, torso_rx * 1.06)), Vector((sg * 0.040 * H, neck_y - 0.135 * H, torso_rx * 1.12))], [0.016 * H, 0.028 * H], [0.008 * H, 0.006 * H], seg=8, bones=('Spine1', 'Spine2'))
    sandals('#c4713a', '#8a5530')
    hands()
    hm = hmat('hairLi', '#8a4f22', 0.55); hl = hmat('hairLil', '#a5662e', 0.55); hd = hmat('hairLid', '#6c3b18', 0.55)
    table = [(0.0, 0.62), (0.62, 0.50), (1.30, -0.05), (2.0, -0.42), (2.6, -0.62), (math.pi, -0.68)]
    hair_cap2('hair', hm, table, P=1.05)
    hair_locks(table, 34, hx * 0.14, (hm, hl, hd), bend_fn=lambda a: (0.42 if abs(a) < 1.2 else 0.1) * (1 if a >= 0 else -1), flick_fn=lambda a: 0.0, curl_fn=lambda a: 0.0)
    for side, m in SIDES.items():
        hb = 'Hair' + side[0]
        root = Vector((m * hx * 1.06, yfor(0.24), head_c[2] - hz * 0.10))
        for k_, (dx, dy, r_) in enumerate(((0.16, 0.00, 0.24), (0.36, -0.14, 0.31), (0.46, -0.40, 0.30), (0.44, -0.66, 0.22), (0.36, -0.82, 0.13))):
            small_ball(f'{side}tail{k_}', [hm, hl, hd][k_ % 3], (root.x + m * hx * dx, root.y + hy * dy, root.z), (hx * r_, hy * r_ * 0.92, hz * r_), hb, seg=16, rings=10)
        rx_ = root.x + m * hx * 0.06
        small_ball(f'{side}tie', ribbon, (rx_, root.y, root.z), (hx * 0.10, hy * 0.14, hz * 0.14), hb, seg=12, rings=8)
        for sg in (-1, 1):
            small_ball(f'{side}ribbon{sg}', ribbon, (rx_ + m * hx * 0.04, root.y + hy * (0.14 + 0.02 * sg), root.z + hz * 0.15 * sg + hz * 0.08), (hx * 0.11, hy * 0.18, hz * 0.09), hb, seg=12, rings=8, tilt=-m * 30 + sg * 24)

# ================================================================ MARY: long dark hair, pale blue veil, white dress, blue mantle
def outfit_mary():
    common_skin_parts()
    white = cloth('dressWhite', '#fbf8f1'); blue = cloth('mantleBlue', '#2f6fd0'); veil = cloth('veilBlue', '#bcdcff'); trim = hmat('trimPale', '#d6e8ff', 0.6); gold = hmat('trimYellow', '#f4cd5a', 0.4)
    dress_body(white)
    decim(OBJ('top'), 0.7)
    tb = bvh_of(OBJ('top'), OBJ('hips'))
    rb = Robe(tb, 0.038 * H, 1.45, folds=0.040)
    rb.make(white, 'dress')
    rb.band('hem', trim, 0.052 * H, 0.022 * H)
    waist_sash(trim, bvh_of(OBJ('top')), rb.y1, h=0.030, lift=0.008)
    rb.sheet('sashtail', trim, rb.y1 - 0.01 * H, hip_y - 0.14 * H, lift=0.008 * H, a0=-0.14, a1=0.14, na=4, nj=8)
    collar_ring(trim, k=0.95, h=0.016)
    sleeves_bell(white, trim, length=0.10, flare=0.40)
    ys = [neck_y - 0.004 * H, neck_y - 0.050 * H, chest_y - 0.04 * H, rb.y1, hip_y - 0.03 * H, knee_y, 0.075 * H]
    def mr(j, a):
        if j == 0: return (limb * 1.7, limb * 1.55)
        if j == 1: return (shoulder_x * 1.12, torso_rx * 1.00)
        if j == 2: return (torso_rx * 1.20, torso_rx * 1.04)
        rx, rz = rb.r(ys[j], a, 0.014 * H); return (rx * 1.02, rz * 1.05)
    shell('mantle', blue, ys, mr, 0.95, math.tau - 0.95, na=40, thick=0.008)
    for i, a in enumerate((0.95, math.tau - 0.95)):
        shell(f'mantleedge{i}', gold, ys, lambda j, aa: (mr(j, aa)[0] + 0.002 * H, mr(j, aa)[1] + 0.002 * H), a - 0.04, a + 0.04, na=2, thick=0.010)
    slippers('#b98a5a', '#8a5f38')
    hands()
    hm = hmat('hairMa', '#33200f', 0.5); hl = hmat('hairMal', '#4a2f1a', 0.5); hd = hmat('hairMad', '#241508', 0.5)
    table = [(0.0, 0.68), (0.30, 0.54), (0.65, 0.30), (1.0, -0.04), (1.5, -0.62), (math.pi, -0.82)]
    hair_cap2('hair', hm, table, P=1.055, thick=0.016)
    for sg in (-1, 1):   # one soft sweep each side of the parting
        lock(f'part{sg}', hl, sg * 0.04, 0.76, 0.02, hx * 0.12, P=1.050, bend=sg * 1.10, K=10)
    for sg in (-1, 1):
        for k_, (dx, mm) in enumerate(((0.90, hm), (1.00, hl))):
            pts = [Vector((sg * hx * dx * 0.95, yfor(0.10), head_c[2] + hz * (0.42 - 0.22 * k_))), Vector((sg * hx * dx, yfor(-0.55), head_c[2] + hz * (0.34 - 0.24 * k_))),
                   Vector((sg * hx * 0.80 * dx, yfor(-1.02), torso_rx * (0.70 - 0.2 * k_))), Vector((sg * hx * 0.66 * dx, neck_y - 0.10 * H, torso_rx * (1.02 - 0.08 * k_)))]
            tube(f'longlock{sg}{k_}', mm, pts, [hx * 0.07, hx * 0.14, hx * 0.17, hx * 0.09], [hx * 0.06, hx * 0.11, hx * 0.11, hx * 0.06], seg=10, bones=('Head', 'Neck', 'Spine2'), power=4)
            small_ball(f'lockend{sg}{k_}', mm, tuple(pts[-1]), (hx * 0.085, hx * 0.11, hx * 0.062), 'Spine2', seg=12, rings=8)
    # veil: over the crown with a soft open face edge, falling over the shoulders and back
    vt = [(0.0, 0.72), (0.55, 0.64), (1.0, 0.30), (1.35, -0.10), (1.7, -0.62), (math.pi, -0.70)]
    hair_cap2('veil', veil, vt, P=1.135, thick=0.008)
    edge = [hair_point(a, interp_line(vt, a), 1.145) for a in [-1.7 + 3.4 * i / 48 for i in range(49)]]
    tube('veiledge', gold, edge, 0.0048 * H, seg=6, bones=('Head',))
    def vw(p):
        k = sm01((p.y - (neck_y - 0.02 * H)) / (0.12 * H))
        return {'Head': k, 'Spine2': 1 - k}
    ys2 = [yfor(-0.20), yfor(-0.75), neck_y - 0.015 * H, neck_y - 0.075 * H, chest_y - 0.075 * H]
    wid = [(hx * 1.08, hz * 1.12), (hx * 0.98, hz * 0.96), (shoulder_x * 0.95, torso_rx * 1.04), (shoulder_x * 1.24, torso_rx * 1.18), (torso_rx * 1.34, torso_rx * 1.24)]
    shell('veildrape', veil, ys2, lambda j, a: wid[j], 1.55, math.tau - 1.55, na=36, thick=0.008, weights=vw)

# ================================================================ JOSEPH: brown short hair, short soft beard, sand robe, olive cloak
def outfit_joseph():
    common_skin_parts()
    sand = cloth('robeSand', '#d9bd8a'); olive = cloth('cloakOlive', '#6c8a34'); brown = cloth('belt', '#7a4a28'); cream = hmat('trimCream', '#f6ead0', 0.8)
    dress_body(sand)
    decim(OBJ('top'), 0.7)
    tb = bvh_of(OBJ('top'), OBJ('hips'))
    rb = Robe(tb, 0.052 * H, 1.28, folds=0.030)
    rb.make(sand)
    rb.band('hembrown', brown, 0.070 * H, 0.026 * H)
    waist_sash(brown, bvh_of(OBJ('top')), rb.y1 - 0.004 * H, h=0.036, lift=0.009)
    rb.sheet('belttail', brown, rb.y1 - 0.01 * H, hip_y - 0.09 * H, lift=0.008 * H, a0=0.20, a1=0.40, na=4, nj=8)
    collar_ring(cream, k=1.0, h=0.018)
    sleeves_bell(sand, brown, length=0.085, flare=0.32)
    ys = [neck_y + 0.004 * H, neck_y - 0.045 * H, chest_y - 0.04 * H, rb.y1, hip_y - 0.03 * H, knee_y, knee_y - 0.10 * H]
    def cr(j, a):
        if j == 0: return (limb * 1.8, limb * 1.65)
        if j == 1: return (shoulder_x * 1.20, torso_rx * 1.04)
        if j == 2: return (torso_rx * 1.24, torso_rx * 1.06)
        rx, rz = rb.r(ys[j], a, 0.016 * H); return (rx * 1.04, rz * 1.06)
    shell('cloak', olive, ys, cr, 0.80, math.tau - 0.80, na=40, thick=0.012)
    ys3 = [neck_y + 0.008 * H, neck_y - 0.030 * H, neck_y - 0.062 * H]
    rr = [(limb * 1.5, limb * 1.4), (shoulder_x * 0.98, torso_rx * 0.98), (shoulder_x * 1.30, torso_rx * 1.16)]
    shell('cloakcape', olive, ys3, lambda j, a: rr[j], 0.55, math.tau - 0.55, na=44, thick=0.010)
    sandals('#6a3d22', '#4c2c18')
    hands()
    hm = hmat('hairJo', '#5b3318', 0.6); hl = hmat('hairJol', '#73461f', 0.6); hd = hmat('hairJod', '#432410', 0.6)
    table = [(0.0, 0.60), (0.62, 0.54), (1.30, 0.04), (2.0, -0.40), (2.6, -0.62), (math.pi, -0.68)]
    hair_cap2('hair', hm, table, P=1.05)
    hair_locks(table, 44, hx * 0.14, (hm, hl, hd), bend_fn=lambda a: 0.45, flick_fn=lambda a: 0.02, curl_fn=lambda a: 0.002 * H)
    for i, a in enumerate((-0.55, -0.25, 0.05, 0.35)):
        lock(f'quiff{i}', [hm, hl, hd, hm][i], a, 0.95, 0.60, hx * 0.17, P=1.10, bend=0.45)
    bm_ = hmat('beardJo', '#5b3318', 0.75)
    beard(bm_, BEARD_LINE, P=1.020, thick=0.012)

INFO_EXTRA['handLeft'] = [round(x, 4) for x in J['LeftHand']]; INFO_EXTRA['footLeft'] = [round(x, 4) for x in J['LeftFoot']]; INFO_EXTRA['headCentre'] = [round(x, 4) for x in head_c]; INFO_EXTRA['headRadii'] = [round(x, 4) for x in head_r]
{'melchior': outfit_melchior, 'caspar': outfit_caspar, 'balthazar': outfit_balthazar, 'tobi': outfit_tobi, 'lila': outfit_lila, 'mary': outfit_mary, 'joseph': outfit_joseph}[NAME]()
