# outfit57.py: ep 57 outfits (exec'd by build_cartoon.py after the body and face; shares its globals). Helpers from ep 56 v6 outfit56.py.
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

def hair_cols(name):
    c = COL['hair']
    return (hmat('h' + name, c, 0.6), hmat('hl' + name, COL.get('hairL', c), 0.6), hmat('hd' + name, COL.get('hairD', c), 0.6))


# ================================================================ ep 57 helpers: everything laid on a garment is ray-cast onto it
def front_bvh(*names): return bvh_of(*[OBJ(n) for n in names if OBJ(n)])

def on_front(bvh, x, y, lift):
    h = hit(bvh, Vector((x, y, 2.5 * H)), Vector((0, 0, -1)))
    return None if h is None else h[0] + h[1] * lift

def panel57(name, material, bvh, half_w, y0, y1, lift, nx=14, ny=16, weights=body_w, thick=0.004, cx=0.0):
    """a soft cloth patch on the front of the clothes, from y1 (top) down to y0; half_w(y) is its half width"""
    verts = []; last = Vector((0, y1, torso_rx))
    for j in range(ny + 1):
        y = lin(y1, y0, j / ny); w = half_w(y)
        for i in range(nx + 1):
            x = cx - w + 2 * w * i / nx; p = on_front(bvh, x, y, lift * H)
            if p is None: p = Vector((x, y, last.z))
            last = p; verts.append(p)
    n = nx + 1
    faces = [[j * n + i, (j + 1) * n + i, (j + 1) * n + i + 1, j * n + i + 1] for j in range(ny) for i in range(nx)]
    o = mesh_obj(name, verts, faces, material)
    bpy.context.view_layer.objects.active = o
    sol = o.modifiers.new('thick', 'SOLIDIFY'); sol.thickness = thick * H; sol.offset = 0
    bpy.ops.object.modifier_apply(modifier=sol.name)
    set_weights(o, weights); return o

def trim57(name, material, bvh, pts2d, r, lift, weights=body_w):
    """a rounded cord laid along a 2D (x, y) path on the front of the clothes"""
    pts = []
    for k in range(len(pts2d) - 1):
        (xa, ya), (xb, yb) = pts2d[k], pts2d[k + 1]
        for i in range(8):
            t = i / 8; p = on_front(bvh, lin(xa, xb, t), lin(ya, yb, t), lift * H)
            if p is not None: pts.append(p)
    p = on_front(bvh, pts2d[-1][0], pts2d[-1][1], lift * H)
    if p is not None: pts.append(p)
    o = tube(name, material, pts, r * H, seg=8, bones=None)
    set_weights(o, weights); return o

def button57(name, bvh, x, y, col, r=0.011):
    p = on_front(bvh, x, y, 0.008 * H)
    if p is None: return
    o = small_ball(name, hmat('btn' + col, col, 0.4), tuple(p), (r * H, r * H, r * H * 0.55), 'Spine1', seg=14, rings=9)
    set_weights(o, body_w)

def boots(col, top_col, sole_c='#4a3022', high=0.135):
    bm_ = hmat('boot' + col, col, 0.55); tm = hmat('bootTop' + top_col, top_col, 0.85); so = hmat('sole' + sole_c, sole_c, 0.8)
    for side, m in SIDES.items():
        an = Vector(J[side + 'Foot']); kn = Vector(J[side + 'Leg']); d = (kn - an).normalized()
        shoe_blob(side, bm_); v2_sole(side, so)
        a, b = an - d * 0.004 * H, an + d * (high - 0.045) * H
        lathe(side + 'shaft', bm_, tuple(a), tuple(b), lambda t, ang: (limb * (1.14 + 0.12 * t),) * 2, n_u=28, n_v=4, bones=[side + 'Leg', side + 'Foot'], cap=False)
        lathe(side + 'boottrim', tm, tuple(b - d * 0.010 * H), tuple(b + d * 0.012 * H), lambda t, ang: (limb * (1.34 + 0.05 * math.sin(math.pi * t)),) * 2, n_u=28, n_v=3, bones=[side + 'Leg', side + 'Foot'], cap=False)

def trim_sleeves():
    for side in SIDES:
        wr, d = Vector(J[side + 'Hand']), Vector(J[side + 'Dir'])
        for v in OBJ(side + 'sleeve').data.vertices:
            k = (Vector(C(v.co)) - wr).dot(d) - 0.004 * H
            if k > 0: v.co = v.co - B(d * k)

def coat(colour, trim_c, hem, flare, bottom_c, folds=0.028, cuffs=True, collar=True, hemband=True):
    """a warm coat: fabric over body and arms, a soft flared skirt from the waist (follows the thighs), trousers or tights"""
    trim_sleeves()
    main = cloth('coat' + NAME, colour); low = cloth('low' + NAME, bottom_c); trim = hmat('trim' + NAME, trim_c, 0.85)
    dress_body(main)
    for nm in ('hips', 'Leftleg', 'Rightleg'):
        ob = OBJ(nm)
        if ob: ob.data.materials[0] = low; uv_part(ob, 0.12)
    tb = front_bvh('top', 'hips')
    rb = Robe(tb, hip_y - hem * H, flare, folds=folds, waist=hip_y + 0.078 * H)
    rb.make(main, 'coat')
    if hemband: rb.band('coathem', trim, hip_y - (hem - 0.013) * H, 0.026 * H)
    if cuffs:
        for side, m in SIDES.items(): arm_cuff(side, m, trim, 0.038 * H, 0.0038 * H)
    if collar: collar_ring(trim, k=1.02, h=0.020)
    hands()
    return rb, trim, main

def scarf57(col, k=1.20, ends=True, drop=0.135):
    s = hmat('scarf' + NAME, col, 0.88)
    collar_ring(s, k=k, h=0.034)
    lathe('scarfroll', s, (0, neck_y - 0.026 * H, 0.004 * H), (0, neck_y + 0.004 * H, 0.004 * H),
          lambda t, ang: (limb * k * (1.80 + 0.28 * math.sin(math.pi * t)), limb * k * (1.66 + 0.28 * math.sin(math.pi * t))), n_u=36, n_v=5, cap=False, bones=['Spine2', 'Neck'])
    if not ends: return
    bv = front_bvh('top', 'coat')
    for sg, d_, x1 in ((-1, drop, 0.048), (1, drop * 0.78, 0.030)):
        ys = [neck_y - 0.030 * H - (d_ - 0.030) * H * i / 6 for i in range(7)]
        pts = [on_front(bv, sg * lin(0.014, x1, i / 6) * H, y, 0.014 * H) for i, y in enumerate(ys)]
        pts = [p for p in pts if p is not None]
        o = tube(f'scarfend{sg}', s, pts, [lin(0.018, 0.025, i / (len(pts) - 1)) * H for i in range(len(pts))], [0.008 * H] * len(pts), seg=10, bones=None)
        set_weights(o, body_w)

def puff(name, mats, c, R, n=70, bump=0.30, squash=0.92):
    """a soft round puff: a ball covered in small curls"""
    c = Vector(c)
    small_ball(name, mats[0], tuple(c), (R, R * squash, R), 'Head', seg=28, rings=18)
    for i in range(n):
        q = 1 - 2 * (i + 0.5) / n; a = i * 2.399963; r = math.sqrt(1 - q * q)
        p = c + Vector((R * r * math.sin(a), R * squash * q, R * r * math.cos(a))) * 0.90
        s = R * bump * (0.9 + 0.2 * RNG.random())
        small_ball(f'{name}_{i}', mats[i % len(mats)], tuple(p), (s, s, s), 'Head', seg=10, rings=7)

def hat_edge(name, material, table, P, r, n=64):
    """a soft rolled brim along a hat's hairline"""
    pts = [hair_point(a, interp_line(table, a), P) for a in [-math.pi + math.tau * i / n for i in range(n + 1)]]
    tube(name, material, pts, r, seg=10, bones=('Head',), cap=False)

def bobble_hat(col, pom_c, table, P=1.14, pom=0.26):
    km = hmat('hat' + NAME, col, 0.95); rib = hmat('hatrib' + NAME, tint_hex(col, -0.10), 0.95)
    hair_cap2('hat', km, table, P=P, thick=0.012)
    hat_edge('hatbrim', rib, table, P + 0.012, 0.017 * H)
    for i in range(36):   # knit ribs on the brim
        a = -math.pi + math.tau * i / 36
        small_ball(f'rib{i}', km, tuple(hair_point(a, interp_line(table, a), P + 0.050)), (0.0055 * H, 0.012 * H, 0.0055 * H), 'Head', seg=8, rings=6)
    if pom: puff('pompom', (hmat('pom' + NAME, pom_c, 0.98),), (0, yfor(P + 0.14), head_c[2] - hz * 0.04), hx * pom, n=46, bump=0.30, squash=1.0)

# ================================================================ PIP: red knit coat with a white star, white tights, yellow boots, two puff buns
def outfit_pip():
    common_skin_parts()
    coat('#e03a3c', '#fbf7ee', 0.075, 1.44, '#f7f5ef')
    bv = front_bvh('top', 'coat')
    proj_decal('star', hmat('starWhite', '#ffffff', 0.7), bv, star_shape(0.0, chest_y - 0.025 * H, 0.062 * H, inner=0.5), 0.012 * H, rings=6, seg=50, dome=0.004 * H, bones=('Spine', 'Spine1', 'Spine2'))
    button57('btn0', bv, 0.0, hip_y + 0.052 * H, '#fbf7ee'); button57('btn1', bv, 0.0, hip_y + 0.005 * H, '#fbf7ee')
    boots('#f6c31c', '#fff3c4')
    hm, hl, hd = hair_cols('pi')
    table = [(0.0, 0.66), (0.62, 0.52), (1.30, 0.02), (2.0, -0.40), (2.6, -0.62), (math.pi, -0.68)]
    hair_cap2('hair', hm, table, P=1.05)
    hair_locks([(0.0, 0.56), (0.62, 0.46), (1.30, 0.10), (math.pi, -0.3)], 22, hx * 0.14, (hm, hl, hd), bend_fn=lambda a: 0.30 if a >= 0 else -0.30, qe_jit=0.01)
    tie = hmat('tiePi', '#e03a3c', 0.5)
    for sg in (-1, 1):
        puff(f'bun{sg}', (hm, hl, hd), (sg * hx * 0.80, yfor(1.04), head_c[2] - hz * 0.14), hx * 0.40)
        torus(f'bunTie{sg}', tie, (sg * hx * 0.62, yfor(0.80), head_c[2] - hz * 0.11), hx * 0.24, hx * 0.055, (sg * 0.62, 0.78, -0.05), n=24, m=8)

# ================================================================ TEO: green overalls, orange bobble hat, curly mop
def outfit_teo():
    common_skin_parts()
    jumper = cloth('jumperTe', '#f9dc7a', stripes='#f3b84a', n=16); green = cloth('overTe', '#3f9e4a'); trim = hmat('trimTe', '#fbf3df', 0.85)
    trim_sleeves()
    dress_body(jumper)
    for nm in ('hips', 'Leftleg', 'Rightleg'):
        ob = OBJ(nm); ob.data.materials[0] = green; uv_part(ob, 0.12)
    y_w = hip_y + 0.085 * H
    ob = OBJ('top'); ob.data.materials.append(green)   # the jumper is tucked in: everything below the waist is trouser green
    for f in ob.data.polygons:
        if f.center.z < y_w: f.material_index = 1
    tb = front_bvh('top', 'hips')
    garment_ring('waist', green, tb, hip_y - 0.005 * H, y_w, 0.008 * H, ['Hips', 'Spine'], n_v=4, n_u=56, cap=False)
    waist_sash(green, tb, y_w, h=0.018, lift=0.012)
    bv = front_bvh('top', 'hips', 'waist')
    y_t = chest_y + 0.012 * H
    half = lambda y: torso_rx * lin(0.72, 0.52, sm01((y - y_w) / (y_t - y_w)))
    panel57('bib', green, bv, half, y_w - 0.02 * H, y_t, 0.010)
    bib_bv = front_bvh('top', 'bib', 'waist')
    xs = torso_rx * 0.44
    for sg in (-1, 1):   # straps over the shoulders
        pts = [on_front(bib_bv, sg * xs, y_t - 0.012 * H, 0.010 * H)]
        for i in range(1, 6):
            y = lin(y_t, neck_y - 0.062 * H, i / 5); pts.append(on_front(tb, sg * xs * lin(1.0, 1.12, i / 5), y, 0.012 * H))
        for i in range(7):   # over the top of the shoulder, front to back
            h_ = hit(tb, Vector((sg * xs * 1.12, 2.5 * H, lin(0.42, -0.42, i / 6) * torso_rx)), Vector((0, -1, 0)))
            if h_: pts.append(h_[0] + h_[1] * 0.012 * H)
        for i in range(10):
            y = lin(neck_y - 0.062 * H, y_w, i / 9)
            h_ = hit(tb, Vector((sg * xs * lin(1.1, 0.8, i / 9), y, -2.5 * H)), Vector((0, 0, 1)))
            if h_: pts.append(h_[0] + h_[1] * 0.012 * H)
        pts = [p for p in pts if p is not None]
        o = tube(f'strap{sg}', green, pts, 0.017 * H, 0.006 * H, seg=10, bones=None); set_weights(o, body_w)
        p = on_front(bib_bv, sg * xs, y_t - 0.022 * H, 0.012 * H)
        o = small_ball(f'bibbtn{sg}', hmat('btnGold', '#ffd23f', 0.35), tuple(p), (0.014 * H, 0.014 * H, 0.008 * H), 'Spine2', seg=14, rings=9)
        set_weights(o, body_w)
    pk_y = lin(y_w, y_t, 0.48)
    panel57('pocket', cloth('pocketTe', '#57b85c'), bib_bv, lambda y: torso_rx * 0.30, pk_y - 0.035 * H, pk_y + 0.028 * H, 0.006, nx=8, ny=8)
    for side, m in SIDES.items(): arm_cuff(side, m, trim, 0.036 * H, 0.0036 * H)
    collar_ring(trim, k=1.05, h=0.022)
    hands()
    boots('#8a5a34', '#f0dfbe', high=0.115)
    hm, hl, hd = hair_cols('te')
    under = [(0.0, 0.62), (0.62, 0.52), (1.30, 0.06), (2.0, -0.36), (2.6, -0.56), (math.pi, -0.62)]
    hat = [(0.0, 0.66), (0.62, 0.58), (1.30, 0.34), (2.0, 0.14), (math.pi, 0.02)]
    hair_cap2('hair', hm, under, P=1.045)
    n = 190
    for i in range(n):   # a curly mop all round under the hat's edge
        q = 1 - 1.75 * (i + 0.5) / n; a = ((i * 2.399963 + math.pi) % math.tau) - math.pi
        if q < interp_lin(under, a) + 0.02 or q > interp_lin(hat, a) - 0.02: continue
        small_ball(f'curl{i}', (hm, hl, hd)[i % 3], tuple(hair_point(a, q, 1.075)), (hx * 0.135,) * 3, 'Head', seg=10, rings=7)
    for i, (a, q, r) in enumerate(((-0.62, 0.55, 0.12), (-0.40, 0.50, 0.10), (-0.24, 0.57, 0.12), (-0.04, 0.52, 0.11), (0.15, 0.58, 0.12), (0.31, 0.49, 0.09), (0.45, 0.56, 0.11), (0.64, 0.53, 0.12))):
        small_ball(f'fringe{i}', (hm, hl, hd)[i % 3], tuple(hair_point(a, q, 1.07)), (hx * r,) * 3, 'Head', seg=12, rings=8)
    bobble_hat('#f5871f', '#fff4e0', hat)

# ================================================================ AMA: teal duffel coat, lilac scarf, two long braids with yellow bows
def outfit_ama():
    common_skin_parts()
    rb, trim, main = coat('#13908c', '#0d6f6d', 0.105, 1.34, '#5c4a78', collar=False)
    boots('#7a4a30', '#f1e3c8')
    bv = front_bvh('top', 'coat')
    wood = hmat('toggle', '#e2b56a', 0.45); cord = hmat('cord', '#f4ead2', 0.8)
    for k, y in enumerate((chest_y - 0.035 * H, hip_y + 0.105 * H, hip_y + 0.030 * H)):
        for sg in (-1, 1):
            trim57(f'loop{k}{sg}', cord, bv, [(sg * 0.050 * H, y + 0.006 * H), (0.0, y)], 0.0036, 0.008)
        p = on_front(bv, 0.0, y, 0.014 * H)
        o = tube(f'toggle{k}', wood, [p + Vector((-0.022 * H, -0.003 * H, 0)), p + Vector((0.022 * H, 0.003 * H, 0))], 0.0082 * H, seg=10, bones=None); set_weights(o, body_w)
    trim57('placket', trim, bv, [(0.030 * H, chest_y), (0.030 * H, hip_y - 0.08 * H)], 0.0034, 0.004)
    for sg in (-1, 1):
        panel57(f'pocket{sg}', trim, bv, lambda y: 0.028 * H, hip_y - 0.012 * H, hip_y + 0.004 * H, 0.008, nx=8, ny=3, cx=sg * 0.070 * H)
    scarf57('#b893e6', ends=False)
    hm, hl, hd = hair_cols('am')
    table = [(0.0, 0.66), (0.62, 0.48), (1.30, -0.10), (2.0, -0.45), (2.6, -0.64), (math.pi, -0.68)]
    hair_cap2('hair', hm, table, P=1.055)
    for sg in (-1, 1):
        lock(f'part{sg}', hl, sg * 0.05, 0.80, 0.02, hx * 0.15, P=1.052, bend=sg * 1.15, K=10)
        lock(f'part2{sg}', hd, sg * 0.03, 0.92, 0.30, hx * 0.14, P=1.050, bend=sg * 1.30, K=10)
    bow = hmat('bowAm', '#ffd23f', 0.5)
    bv = front_bvh('top', 'coat')
    def w_(p):
        k = sm01((p.y - (neck_y - 0.03 * H)) / (0.12 * H))
        return {'Head': k, 'Spine2': 1 - k}
    for sg in (-1, 1):
        ye = neck_y - 0.125 * H; xe = sg * shoulder_x * 0.86
        end = on_front(bv, xe, ye, 0.030 * H) or Vector((xe, ye, torso_rx * 1.1))
        way = [Vector((sg * hx * 0.86, yfor(-0.22), head_c[2] - hz * 0.14)), Vector((sg * hx * 1.02, yfor(-0.72), head_c[2] + hz * 0.02)),
               Vector((sg * shoulder_x * 0.98, neck_y - 0.035 * H, max(torso_rx * 0.78, end.z - 0.02 * H))), end]
        L = [(way[i + 1] - way[i]).length for i in range(3)]; total = sum(L); step = hx * 0.135; nb = max(8, int(total / step) + 1)
        for k in range(nb):
            s = total * k / (nb - 1); i = 0
            while i < 2 and s > L[i]: s -= L[i]; i += 1
            p = way[i].lerp(way[i + 1], min(1.0, s / L[i]))
            off_ = Vector((0.045 * hx * (1 if k % 2 else -1), 0, 0)); r = hx * lin(0.19, 0.135, k / (nb - 1))
            o = small_ball(f'braid{sg}_{k}', (hm, hl, hm, hd)[k % 4], tuple(p + off_), (r * 0.92, r * 0.78, r * 0.80), 'Head', seg=14, rings=9, tilt=30 if k % 2 else -30)
            set_weights(o, w_)
        tip = end + Vector((0, -hx * 0.19, 0.002 * H))
        for k in range(3):
            small_ball(f'tipt{sg}_{k}', hm, tuple(tip + Vector(((k - 1) * hx * 0.07, -hy * 0.10, 0))), (hx * 0.075, hy * 0.17, hz * 0.075), 'Spine2', seg=10, rings=7, tilt=(k - 1) * 18)
        make_bow(f'bow{sg}', bow, end.x, end.y - hx * 0.11, end.z + hx * 0.15, 0.72, bone='Spine2')

# ================================================================ NICO: sky-blue coat, white bobble hat, round glasses, side-swept hair
def outfit_nico():
    common_skin_parts()
    rb, trim, main = coat('#58b4ee', '#2f6fc4', 0.070, 1.28, '#35456e')
    bv = front_bvh('top', 'coat')
    trim57('zip', trim, bv, [(0.0, chest_y + 0.05 * H), (0.0, hip_y - 0.055 * H)], 0.0042, 0.005)
    for k, y in enumerate((chest_y - 0.015 * H, hip_y + 0.12 * H, hip_y + 0.045 * H)): button57(f'btn{k}', bv, 0.024 * H, y, '#ffffff')
    for sg in (-1, 1):
        panel57(f'pocket{sg}', trim, bv, lambda y: 0.030 * H, hip_y - 0.010 * H, hip_y + 0.006 * H, 0.008, nx=8, ny=3, cx=sg * 0.068 * H)
    boots('#2f5aa8', '#f4f4f0')
    hm, hl, hd = hair_cols('ni')
    table = [(0.0, 0.60), (0.62, 0.50), (1.30, -0.02), (2.0, -0.42), (2.6, -0.62), (math.pi, -0.66)]
    hair_cap2('hair', hm, table, P=1.045)
    hair_locks(table, 30, hx * 0.12, (hm, hl, hd), bend_fn=lambda a: 0.2, qe_jit=0.01, q0=(0.58, 0.66))
    for k, (a0, q0, qe, bend) in enumerate(((-0.95, 0.66, 0.30, 0.50), (-0.66, 0.69, 0.40, 0.62), (-0.42, 0.70, 0.44, 0.68), (-0.20, 0.70, 0.46, 0.66), (0.02, 0.69, 0.48, 0.62), (0.30, 0.68, 0.48, 0.55))):
        lock(f'sweep{k}', (hm, hl, hd)[k % 3], a0, q0, qe, hx * 0.17, P=1.085, bend=bend, K=10)
    bobble_hat('#f6f5f1', '#ffffff', [(0.0, 0.73), (0.62, 0.66), (1.30, 0.36), (2.0, 0.10), (math.pi, -0.04)], P=1.155)
    v2_glasses(hmat('glasses', '#3d5a9e', 0.3))

# ================================================================ GRANNY ROSE: lavender cardigan, white flour apron with red trim, grey bun
def outfit_granny():
    common_skin_parts()
    card = cloth('cardGr', '#b9a0e0'); skirtm = cloth('skirtGr', '#7d4f78'); white = cloth('apronGr', '#fbfaf5'); red = hmat('trimRed', '#d8323c', 0.6); trim = hmat('trimGr', '#9c80cc', 0.85)
    trim_sleeves()
    dress_body(card)
    tights = cloth('tightsGr', '#6e5a62')
    for nm in ('hips', 'Leftleg', 'Rightleg'):
        ob = OBJ(nm); ob.data.materials[0] = skirtm if nm == 'hips' else tights; uv_part(ob, 0.12)
    decim(OBJ('top'), 0.7)
    tb = front_bvh('top', 'hips')
    rb = Robe(tb, 0.085 * H, 1.50, folds=0.040, waist=hip_y + 0.078 * H)
    rb.make(skirtm, 'skirt')
    cb = Robe(tb, hip_y - 0.035 * H, 1.30, folds=0.010, waist=hip_y + 0.082 * H)
    cb.sheet('cardtail', card, cb.y1, cb.y0, lift=0.012 * H)
    cb.band('cardhem', trim, cb.y0 + 0.010 * H, 0.022 * H, lift=0.016)
    for side, m in SIDES.items(): arm_cuff(side, m, trim, 0.034 * H, 0.0036 * H)
    collar_ring(hmat('collarGr', '#fbfaf5', 0.8), k=1.02, h=0.018)
    bv = front_bvh('top', 'skirt', 'cardtail')
    y_w = hip_y + 0.078 * H; y_t = chest_y - 0.005 * H; y_b = 0.16 * H
    panel57('apronbib', white, bv, lambda y: torso_rx * 0.50, y_w - 0.01 * H, y_t, 0.010)
    half = lambda y: torso_rx * lin(0.66, 0.92, sm01((y_w - y) / (y_w - y_b)))
    panel57('apron', white, bv, half, y_b, y_w, 0.016, ny=22)
    waist_sash(red, front_bvh('top'), y_w, h=0.026, lift=0.018)
    av = front_bvh('top', 'apron', 'apronbib', 'skirt')
    trim57('apronedge', red, av, [(-half(y_w) * 0.96, y_w - 0.02 * H), (-half(y_b) * 0.96, y_b + 0.008 * H), (half(y_b) * 0.96, y_b + 0.008 * H), (half(y_w) * 0.96, y_w - 0.02 * H)], 0.0050, 0.005)
    trim57('bibedge', red, av, [(-torso_rx * 0.47, y_w), (-torso_rx * 0.47, y_t - 0.004 * H), (torso_rx * 0.47, y_t - 0.004 * H), (torso_rx * 0.47, y_w)], 0.0045, 0.005)
    for sg in (-1, 1):
        trim57(f'bibstrap{sg}', red, front_bvh('top'), [(sg * torso_rx * 0.47, y_t), (sg * torso_rx * 0.40, neck_y - 0.028 * H)], 0.0048, 0.008)
    pk = lin(y_w, y_b, 0.36)
    trim57('pocketline', red, av, [(-torso_rx * 0.38, pk), (-torso_rx * 0.34, pk - 0.06 * H), (torso_rx * 0.34, pk - 0.06 * H), (torso_rx * 0.38, pk), (-torso_rx * 0.38, pk)], 0.0034, 0.004)
    hands()
    boots('#6a3d52', '#d9c3e6', high=0.095)
    hm = hmat('hairGr', '#cfd2da', 0.6); hl = hmat('hairGrl', '#dfe1e8', 0.6); hd = hmat('hairGrd', '#bfc3ce', 0.6)
    table = [(0.0, 0.64), (0.62, 0.48), (1.30, -0.06), (2.0, -0.42), (2.6, -0.62), (math.pi, -0.66)]
    hair_cap2('hair', hm, table, P=1.06, thick=0.014)
    for sg in (-1, 1):
        lock(f'part{sg}', hl, sg * 0.05, 0.82, 0.10, hx * 0.18, P=1.055, bend=sg * 1.20, K=10)
    small_ball('bun', hm, (0, yfor(1.06), head_c[2] - hz * 0.34), (hx * 0.46, hy * 0.36, hz * 0.44), 'Head', seg=32, rings=20)
    torus('bunring', hd, (0, yfor(0.86), head_c[2] - hz * 0.30), hx * 0.38, hx * 0.085, (0, 0.92, -0.38), n=32, m=10)

# ================================================================ MR ONO: mustard knit cap, navy coat, red scarf, round glasses, clean-shaven
def outfit_ono():
    common_skin_parts()
    rb, trim, main = coat('#2c4586', '#1f3266', 0.135, 1.30, '#6d6a74', collar=False, hemband=False)
    bv = front_bvh('top', 'coat')
    trim57('placket', trim, bv, [(0.026 * H, chest_y + 0.02 * H), (0.026 * H, hip_y - 0.115 * H)], 0.0036, 0.004)
    for k, y in enumerate((chest_y - 0.030 * H, hip_y + 0.110 * H, hip_y + 0.030 * H, hip_y - 0.050 * H)): button57(f'btn{k}', bv, 0.0, y, '#e8c878')
    for sg in (-1, 1):
        panel57(f'pocket{sg}', trim, bv, lambda y: 0.028 * H, hip_y - 0.018 * H, hip_y + 0.000 * H, 0.008, nx=8, ny=3, cx=sg * 0.064 * H)
    scarf57('#d8303a', k=1.16, drop=0.165)
    boots('#4a3428', '#8a6a50', high=0.095)
    hm = hmat('hairOn', '#c4c6cc', 0.6); hl = hmat('hairOnl', '#d8d9de', 0.6); hd = hmat('hairOnd', '#aeb1b9', 0.6)
    table = [(0.0, 0.74), (0.62, 0.58), (1.30, -0.06), (2.0, -0.42), (2.6, -0.58), (math.pi, -0.60)]
    hair_cap2('hair', hm, table, P=1.045)
    hair_locks(table, 30, hx * 0.11, (hm, hl, hd), bend_fn=lambda a: 0.15, qe_jit=0.01, q0=(0.60, 0.70))
    bobble_hat('#dba21e', '#dba21e', [(0.0, 0.66), (0.62, 0.58), (1.30, 0.36), (2.0, 0.12), (math.pi, -0.02)], P=1.125, pom=0)
    v2_glasses(hmat('glasses', '#5a3a2a', 0.3))

# ================================================================ AUNTIE BEA: butter-yellow coat, green mittens off (tucked in her pockets), afro puff
def outfit_bea():
    common_skin_parts()
    rb, trim, main = coat('#f7d354', '#fff4cf', 0.150, 1.30, '#2d6e68')
    green = cloth('mittBe', '#2f9a58')
    bv = front_bvh('top', 'coat')
    for k, y in enumerate((chest_y - 0.030 * H, hip_y + 0.115 * H, hip_y + 0.040 * H, hip_y - 0.035 * H)): button57(f'btn{k}', bv, 0.0, y, '#2f9a58', r=0.012)
    waist_sash(hmat('beltBe', '#2f9a58', 0.6), front_bvh('top'), hip_y + 0.085 * H, h=0.026, lift=0.012)
    mb = front_bvh('top', 'coat')
    for sg in (-1, 1):
        cx, yk = sg * 0.074 * H, hip_y - 0.012 * H
        p = on_front(mb, cx, yk + 0.024 * H, 0.010 * H)
        o = small_ball(f'mitten{sg}', green, tuple(p), (0.022 * H, 0.030 * H, 0.010 * H), 'Hips', seg=18, rings=12, tilt=-sg * 14); set_weights(o, body_w)
        o = small_ball(f'mittthumb{sg}', green, tuple(p + Vector((-sg * 0.022 * H, 0.000, 0))), (0.008 * H, 0.015 * H, 0.008 * H), 'Hips', seg=10, rings=7, tilt=sg * 35); set_weights(o, body_w)
        panel57(f'pocket{sg}', trim, mb, lambda y: 0.033 * H, yk - 0.030 * H, yk + 0.014 * H, 0.022, nx=8, ny=5, cx=cx)
    scarf57('#2f9a58', k=1.12, ends=False)
    boots('#8a4a2a', '#f4e2b8', high=0.12)
    hm, hl, hd = hair_cols('be')
    table = [(0.0, 0.68), (0.62, 0.56), (1.30, 0.04), (2.0, -0.38), (2.6, -0.58), (math.pi, -0.62)]
    hair_cap2('hair', hm, table, P=1.055)
    n = 150
    for i in range(n):
        q = 1 - 1.7 * (i + 0.5) / n; a = ((i * 2.399963 + math.pi) % math.tau) - math.pi
        if q < interp_lin(table, a) + 0.04: continue
        small_ball(f'curl{i}', (hm, hl, hd)[i % 3], tuple(hair_point(a, q, 1.06)), (hx * 0.11,) * 3, 'Head', seg=8, rings=6)
    puff('afro', (hm, hl, hd), (0, yfor(1.22), head_c[2] - hz * 0.30), hx * 0.66, n=110, bump=0.24, squash=0.86)
    torus('band', hmat('bandBe', '#f7d354', 0.5), (0, yfor(0.90), head_c[2] - hz * 0.20), hx * 0.44, hx * 0.07, (0, 0.92, -0.40), n=32, m=8)
    for sg in (-1, 1):
        small_ball(f'earring{sg}', hmat('earGold', '#e8b93a', 0.3), (sg * hx * 1.03, head_c[1] - hy * 0.34, head_c[2]), (hx * 0.055,) * 3, 'Head', seg=10, rings=7)

# ================================================================ SANTA: very round, soft beard mass, red suit, gold bells at the belt
def santa_bell(k, top, out, anchor):
    """one hand bell (0.07 m across, 0.06 m handle) hanging from the belt: its own node, so the engine can hide it"""
    gold = hmat('bellGold', '#eeb92e', 0.28); wood = hmat('bellWood', '#8a4a26', 0.5); dark = hmat('bellDark', '#9a6a14', 0.5)
    top = Vector(top); before = set(bpy.data.objects)
    torus(f'bloop{k}', gold, tuple(top), 0.008, 0.0026, tuple(out), n=16, m=6, bones=('Hips',))
    h0 = top - Vector((0, 0.008, 0)); h1 = h0 - Vector((0, 0.052, 0))
    lathe(f'bhandle{k}', wood, tuple(h0), tuple(h1), lambda t, ang: (0.0095 + 0.003 * math.sin(math.pi * t),) * 2, n_u=16, n_v=6, fixed='Hips')
    prof = [(0.0, 0.009), (0.10, 0.018), (0.35, 0.023), (0.70, 0.027), (0.90, 0.033), (1.0, 0.036)]
    b0 = h1 + Vector((0, 0.002, 0)); b1 = b0 - Vector((0, 0.062, 0))
    lathe(f'bbody{k}', gold, tuple(b0), tuple(b1), lambda t, ang: (interp_lin(prof, t),) * 2, n_u=28, n_v=12, cap=False, fixed='Hips')
    lathe(f'brim{k}', gold, tuple(b1 + Vector((0, 0.005, 0))), tuple(b1 - Vector((0, 0.002, 0))), lambda t, ang: (0.0372, 0.0372), n_u=28, n_v=1, cap=False, fixed='Hips')
    small_ball(f'bclap{k}', dark, tuple(b1 + Vector((0, 0.002, 0))), (0.012, 0.012, 0.012), 'Hips', seg=12, rings=8)
    tube(f'bcord{k}', gold, [Vector(anchor), top], 0.0035, seg=6, bones=('Hips',))
    made = [o for o in bpy.data.objects if o not in before]
    bpy.ops.object.select_all(action='DESELECT')
    for o in made: o.select_set(True)
    bpy.context.view_layer.objects.active = made[0]; bpy.ops.object.join()
    j = bpy.context.view_layer.objects.active; j.name = f'bell_belt{k}'; j.data.name = f'bell_belt{k}'

def hy_(q): return head_c[1] + hy * q
def hcz_(k): return head_c[2] + hz * k

def outfit_santa():
    common_skin_parts()
    red = cloth('suitSa', '#d81f2c'); felt = hmat('felt', '#f8f8f4', 0.95); dark = hmat('beltSa', '#26242c', 0.45); gold = hmat('goldSa', '#eeb92e', 0.3)
    trim_sleeves()
    dress_body(red)
    decim(OBJ('top'), 0.75)
    tb = front_bvh('top', 'hips')
    rb = Robe(tb, hip_y - 0.085 * H, 1.36, deep=0.94, folds=0.014, waist=hip_y + 0.085 * H)
    rb.make(red, 'coat')
    rb.band('coathem', felt, rb.y0 + 0.018 * H, 0.040 * H, lift=0.010)
    y_b = hip_y + 0.080 * H
    waist_sash(dark, front_bvh('top', 'coat'), y_b, h=0.052, lift=0.014)
    bv = front_bvh('top', 'coat', 'sash')
    panel57('placket', felt, bv, lambda y: 0.022 * H, hip_y - 0.050 * H, y_b - 0.034 * H, 0.007, nx=4, ny=8)
    panel57('placketUp', felt, bv, lambda y: 0.022 * H, y_b + 0.034 * H, neck_y - 0.035 * H, 0.007, nx=4, ny=12)
    w, h = 0.040 * H, 0.030 * H
    trim57('buckle', gold, bv, [(-w, y_b - h), (w, y_b - h), (w, y_b + h), (-w, y_b + h), (-w, y_b - h)], 0.0062, 0.008)
    for side, m in SIDES.items(): arm_cuff(side, m, felt, 0.046 * H, 0.0075 * H)
    collar_ring(felt, k=1.20, h=0.030)
    glove = hmat('gloveSa', '#f6f6f1', 0.85)
    for side, m in SIDES.items(): v2_hand(side, m, glove=glove)
    boots('#2b2930', '#f8f8f4', sole_c='#17161b', high=0.125)
    y_top = y_b - 0.012 * H     # the four hand bells hang round the front and sides of the belt, character's right to left
    for k, a in enumerate((-1.18, -0.60, 0.60, 1.18), 1):
        rx, rz = rb.r(y_top - 0.09, a, 0.060)
        top = (rx * math.sin(a), y_top, rb.cz + rz * math.cos(a))
        santa_bell(k, top, (math.sin(a), 0, math.cos(a)), (top[0] * 0.93, y_b - 0.004 * H, rb.cz + (top[2] - rb.cz) * 0.93))
    def lap_w(p):   # he sits on the bench: the front of the coat skirt lies over the thighs, the back stays on the seat
        if p.y >= hip_y + 0.045 * H: return body_w(p)
        front = sm01((p.z + 0.2 * torso_rx) / (0.7 * torso_rx))
        k = sm01((hip_y + 0.045 * H - p.y) / (0.075 * H)) * (0.30 + 0.22 * front)
        wl = sm01(0.5 + p.x / (torso_rx * 0.9))
        return {'Hips': 1 - k, 'LeftUpLeg': k * wl, 'RightUpLeg': k * (1 - wl)}
    for nm in ('coat', 'coathem', 'placket'): set_weights(OBJ(nm), lap_w)
    for side, m in SIDES.items():   # rosy apple cheeks
        ay = head_c[1] - hy * 0.31
        ball(f'{side}apple', mat('appleCheek', '#f8a99a', 0.6), (m * hx * 0.50, ay, surface_z(m * hx * 0.50, ay, -0.012 * H)), (hx * 0.17, hy * 0.11, hz * 0.09))
    # one soft round beard from ear to ear, scalloped edge, the mouth left clear (one smooth mass, no strands)
    shapes = [('e', (0, hy_(-1.10), hcz_(0.50)), (hx * 0.64, hy * 0.33, hz * 0.34)),
              ('e', (0, hy_(-1.38), hcz_(0.48)), (hx * 0.44, hy * 0.28, hz * 0.28))]
    for m_ in (-1, 1):
        shapes += [('e', (m_ * hx * 0.50, hy_(-0.90), hcz_(0.56)), (hx * 0.28, hy * 0.27, hz * 0.28)),
                   ('e', (m_ * hx * 0.74, hy_(-0.63), hcz_(0.40)), (hx * 0.21, hy * 0.30, hz * 0.28)),
                   ('e', (m_ * hx * 0.90, hy_(-0.28), hcz_(0.20)), (hx * 0.13, hy * 0.28, hz * 0.22))]
    for cx_, cy_, cz_, r_ in ((0.0, -1.58, 0.48, 0.19), (0.30, -1.50, 0.52, 0.18), (0.55, -1.32, 0.55, 0.18), (0.74, -1.08, 0.53, 0.17), (0.86, -0.82, 0.45, 0.15), (0.95, -0.55, 0.32, 0.12)):
        for m_ in ((1,) if cx_ == 0.0 else (-1, 1)):
            shapes.append(('e', (m_ * hx * cx_, hy_(cy_), hcz_(cz_)), (hx * r_, hy * r_ * 0.90, hz * r_)))
    rigid(blob('beard', felt, shapes, V * 0.9, keep=0.45, smooth_it=8), 'Head')
    for m_ in (-1, 1):   # a soft swooping moustache that curls up past the corners of the mouth
        pts = []
        for x_, y_ in ((0.05, -0.415), (0.20, -0.465), (0.36, -0.465), (0.50, -0.425), (0.58, -0.355)):
            px, py = m_ * hx * x_, hy_(y_); pts.append(Vector((px, py, surface_z(px, py, 0.015 * H))))
        tube(f'tash{m_}', felt, pts, [hy * 0.062, hy * 0.085, hy * 0.072, hy * 0.048, hy * 0.022], [hz * 0.055, hz * 0.078, hz * 0.070, hz * 0.048, hz * 0.022], seg=12, bones=('Head',))
    hair_cap2('whitehair', felt, [(0.0, 0.84), (0.62, 0.66), (1.30, -0.12), (2.0, -0.40), (math.pi, -0.52)], P=1.05, thick=0.014)
    hat = [(0.0, 0.66), (0.62, 0.58), (1.30, 0.40), (2.0, 0.24), (math.pi, 0.14)]
    hair_cap2('hatcap', red, hat, P=1.12, thick=0.012)
    pts = [(0.0, 0.80, -0.05), (0.08, 1.20, -0.18), (0.38, 1.42, -0.34), (0.80, 1.36, -0.40), (1.10, 1.04, -0.36)]
    rad = [0.58, 0.40, 0.27, 0.17, 0.10]
    P_ = [(p[0] * hx, head_c[1] + p[1] * hy, head_c[2] + p[2] * hz) for p in pts]
    rigid(blob('hattail', red, [('c', P_[i], P_[i + 1], rad[i] * hx, rad[i + 1] * hx) for i in range(4)], V * 0.9, keep=0.3, smooth_it=4), 'Head')
    puff('pom', (felt,), P_[-1], hx * 0.18, n=36, bump=0.30, squash=1.0)
    hat_edge('hatbrim', felt, hat, 1.14, hx * 0.115)

INFO_EXTRA['handLeft'] = [round(x, 4) for x in J['LeftHand']]; INFO_EXTRA['footLeft'] = [round(x, 4) for x in J['LeftFoot']]; INFO_EXTRA['headCentre'] = [round(x, 4) for x in head_c]; INFO_EXTRA['headRadii'] = [round(x, 4) for x in head_r]
INFO_EXTRA['armLength'] = round((Vector(J['LeftForeArm']) - Vector(J['LeftArm'])).length + (Vector(J['LeftHand']) - Vector(J['LeftForeArm'])).length, 4)
{'pip': outfit_pip, 'teo': outfit_teo, 'ama': outfit_ama, 'nico': outfit_nico, 'granny': outfit_granny, 'ono': outfit_ono, 'bea': outfit_bea, 'santa': outfit_santa}[NAME]()
