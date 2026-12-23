# lib63.py: helpers copied from ep 63 outfit63.py by make70.py (source unchanged)
def thigh_w(p):
    """short skirts and tunics: body above the hips, the two thighs below, so a squat or a ground sit carries the hem"""
    if p.y >= hip_y + 0.05 * H: return body_w(p)
    s = sm01((hip_y + 0.05 * H - p.y) / (0.07 * H))
    wl = sm01(0.5 + p.x / (torso_rx * 0.9))
    return {'Hips': 1 - s, 'LeftUpLeg': s * wl, 'RightUpLeg': s * (1 - wl)}

def strip_under60(bare_legs=False):
    """the lofts clothe everything: drop the hidden blobs. bare_legs keeps the pelvis (garment colour) and the skin legs."""
    names = ['top', 'Leftsleeve', 'Rightsleeve', 'Leftshorts', 'Rightshorts']
    if not bare_legs: names += ['hips', 'Leftleg', 'Rightleg']
    for n in names:
        o = OBJ(n)
        if o: bpy.data.objects.remove(o, do_unlink=True)

def short_sleeve60(side, base, tex_fn, f=0.72, end_k=1.12, k=1.0, rough=0.92, end_in=None):
    """spring sleeve: from inside the shoulder to a snug, short hem. f <= 1: fraction of the upper arm; f > 1: below the elbow.
    tex_fn(Q, hemT) paints (Q.T = metres from the wrist joint, hemT = Q.T value at the hem; hem distance up = Q.T - hemT)"""
    sh, el, wr = Vector(J[side + 'Arm']), Vector(J[side + 'ForeArm']), Vector(J[side + 'Hand'])
    d = (wr - sh).normalized(); L = (wr - sh).length; se = (el - sh).length
    lk = limb * k
    end = f * se if f <= 1.0 else se + (f - 1.0) * (L - se)
    mid = max(0.034 * H, end - 0.040 * H)
    radii = [(-0.030 * H, lk * 0.92), (-0.012 * H, lk * 1.22), (0.020 * H, lk * 1.32), (mid, lk * (end_k + 0.12)), (end, limb * end_k)]
    def w(p):
        s = (p - sh).dot(d)
        a = sm01((s + 0.005 * H) / (0.045 * H))
        b = sm01((s - se + 0.04 * H) / (0.08 * H))
        return {side + 'Shoulder': 1 - a, side + 'Arm': a * (1 - b), side + 'ForeArm': a * b}
    hemT = L - end
    return limb_loft(side + 'sleeve60', sh, wr, radii, w, lambda Q: tex_fn(Q, hemT), base, rough, na=30,
                     end_in=end_in or limb * (end_k - 0.14), res=(384, 384))

def shoe60(col, sole_c='#f4f0e6', lace=None, rim=None, kind='canvas', toe=None, high=None, stripe=None):
    """low spring shoe: canvas (cotton weave) or leather, a short ankle collar, welt, optional toe bumper and laces"""
    high = high if high else (ankle_y / H + 0.030)
    P = tile_paint(0.32, 0.16, 512, 256, col)
    if kind == 'canvas': P.cotton(0.0045, 0.0003)
    else: P.leather()
    for s0 in (0.0, 0.16, 0.32):
        P.stitches(np.abs(P.S - s0) - 0.004, P.T, tint_hex(col, -0.22), mask=1.0)
    bm_ = P.save(NAME + 'shoe' + col[1:], 0.7, mirror=False)
    so = hmat('sole' + sole_c, sole_c, 0.7)
    for side, m in SIDES.items():
        an, kn = Vector(J[side + 'Foot']), Vector(J[side + 'Leg']); d = (kn - an).normalized()
        sh = shoe_blob(side, bm_); uv_part(sh, 0.16); v2_sole(side, so)
        welt = []
        for i in range(36):
            a = TAU * i / 36
            welt.append(Vector((an.x + limb * 1.33 * math.sin(a), 0.0125 * H, 0.016 * H + 0.0655 * H * math.cos(a))))
        uv_tube(side + 'welt', hmat('welt' + (stripe or sole_c), stripe or sole_c, 0.7), welt, 0.0026 * H, seg=5, bone=side + 'Foot', closed=True)
        base = an - d * 0.004 * H
        top_h = high * H - an.y
        n_u, n_v = 28, 4
        verts, faces, uvs = [], [], []
        for j in range(n_v + 1):
            t = j / n_v
            for i in range(n_u):
                a = TAU * i / n_u - math.pi
                r = limb * (1.14 + 0.10 * t)
                y = base.y + t * (top_h - 0.012 * H * math.cos(a))
                verts.append(Vector((base.x + r * math.sin(a), y, base.z + r * math.cos(a))))
        for j in range(n_v):
            for i in range(n_u):
                i2 = (i + 1) % n_u
                faces.append([j * n_u + i, j * n_u + i2, (j + 1) * n_u + i2, (j + 1) * n_u + i])
                uvs.append([(i / n_u, j / n_v), ((i + 1) / n_u, j / n_v), ((i + 1) / n_u, (j + 1) / n_v), (i / n_u, (j + 1) / n_v)])
        o = mesh_obj(side + 'shaft', verts, faces, bm_, uvs)
        set_weights(o, lambda p, side=side: {side + 'Leg': sm01((p.y - ankle_y) / (0.05 * H)), side + 'Foot': 1 - sm01((p.y - ankle_y) / (0.05 * H))})
        rim_v = verts[n_v * n_u:]
        uv_tube(side + 'shoeroll', hmat('roll' + (rim or col), rim or tint_hex(col, 0.25), 0.6), rim_v, 0.0040 * H, seg=8, bone=side + 'Leg', closed=True)
        if toe:
            ball(side + 'toecap', hmat('toe' + toe, toe, 0.55), (an.x, ankle_y * 0.50, 0.054 * H), (limb * 1.14, ankle_y * 0.46, 0.031 * H), side + 'Foot')
        if lace:
            lace_up(side, bvh_of(sh), hmat('lace' + lace, lace, 0.6), n=3)

def boots62(col, high=0.13, sole_c='#4a3022', roll=None, tilt=0.020, rough=0.38):
    """glossy rubber boot: smooth shaft (no leather grain), a thick moulded sole and a rolled top edge"""
    P = tile_paint(0.32, 0.16, 256, 128, col)
    P.shade(1 - 0.05 * vnoise(P.S, P.T, 0.05, 3))
    bm_ = P.save(NAME + 'rboot' + col[1:], rough, mirror=False)
    so = hmat('sole' + sole_c, sole_c, 0.8)
    for side, m in SIDES.items():
        an, kn = Vector(J[side + 'Foot']), Vector(J[side + 'Leg']); d = (kn - an).normalized()
        sh = shoe_blob(side, bm_); uv_part(sh, 0.16); v2_sole(side, so)
        base = an - d * 0.004 * H
        top_h = high * H - an.y
        n_u, n_v = 28, 6
        verts, faces, uvs = [], [], []
        for j in range(n_v + 1):
            t = j / n_v
            for i in range(n_u):
                a = TAU * i / n_u - math.pi
                r = limb * (1.14 + 0.18 * t)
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
        uv_tube(side + 'bootroll', hmat('roll' + col, roll or tint_hex(col, 0.20), 0.4), rim, 0.0046 * H, seg=8, bone=side + 'Leg', closed=True)

def thigh_w_back(p):
    # v2: the rear panel of a pinafore follows the pelvis, not the thighs, so a deep bend does not swing it out behind as a balloon
    w = thigh_w(p)
    if p.y >= hip_y + 0.05 * H or p.z >= 0: return w
    k = 0.85 * sm01(-p.z / (torso_rx * 0.25))
    th = w.get('LeftUpLeg', 0) + w.get('RightUpLeg', 0)
    mv = th * k
    out = {'Hips': w.get('Hips', 0) + mv, 'LeftUpLeg': w.get('LeftUpLeg', 0) * (1 - k), 'RightUpLeg': w.get('RightUpLeg', 0) * (1 - k)}
    return out

