# outfit65b.py: the new Mary and Joseph costumes of ep 65 v2 (PLAN.md 2.7). Exec'd by build65b.py after cloth57 / lib57 / lib55
# (shares their globals). One painted cloth surface per garment (CAST-09), never-level hems, arms kept clear of the outer layers.

def add_bone(name, h, t, parent):
    bpy.ops.object.select_all(action='DESELECT'); rig.select_set(True); bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode='EDIT'); bone(name, tuple(h), tuple(t), parent); bpy.ops.object.mode_set(mode='OBJECT')

def drop(*names):
    for n in names:
        o = OBJ(n)
        if o: bpy.data.objects.remove(o, do_unlink=True)

def forehead_curls(q_of_a, mats, size=0.085, n=22, span=1.5, P=1.075, name='fcurl'):
    for i in range(n):
        a = -span + 2 * span * i / (n - 1)
        q = q_of_a(a) + 0.018 * math.sin(i * 2.3)
        r = hx * size * (1.0 + 0.22 * math.sin(i * 1.7))
        small_ball(f'{name}{i}', mats[i % len(mats)], tuple(hair_point(a, q, P)), (r, r, r), 'Head', seg=10, rings=7)

def rope(name, material, g, y, r, lift=0.007, n=72, twist=9, sag=0.006):
    pts, rad = [], []
    for i in range(n):
        a = -math.pi + TAU * i / n
        pts.append(g.pos(a, y - sag * H * math.cos(a), lift * H))
        rad.append(r * H * (1 + 0.14 * math.sin(a * twist * 2)))
    return uv_tube(name, material, pts, rad, seg=10, tile=0.08, weights=g.weights, closed=True)

def hang(name, material, g, a, y0, y1, r0, r1, out=0.010):
    pts = [g.pos(a, y0, out * H)]
    for k in range(1, 6):
        y = y0 + (y1 - y0) * k / 5
        pts.append(g.pos(a * (1 + 0.05 * k), y, (out + 0.001 * k) * H))
    uv_tube(name, material, pts, [(r0 + (r1 - r0) * k / 5) * H for k in range(6)], seg=8, tile=0.08, weights=g.weights)

def hem_bones(rx, rz, y0, y1, k_max=0.55):
    """four hem spring bones and the matching weights for a long skirt"""
    HEMS = (('HemFront', 0.0), ('HemLeft', math.pi / 2), ('HemBack', math.pi), ('HemRight', -math.pi / 2))
    for bn, a in HEMS:
        add_bone(bn, (rx * 0.86 * math.sin(a), y0, rz * 0.86 * math.cos(a)), (rx * math.sin(a), y1, rz * math.cos(a)), 'Hips')
    def w_(p):
        w = skirt_w(p); k = k_max * sm01((y0 - p.y) / max(1e-4, y0 - y1))
        if k <= 0: return w
        a = math.atan2(p.x, p.z); c = {bn: max(0.0, math.cos(a - a0)) ** 2 for bn, a0 in HEMS}; s = sum(c.values())
        w = {n: v * (1 - k) for n, v in w.items()}
        for bn, v in c.items():
            if v > 1e-3: w[bn] = k * v / s
        return dict(sorted(w.items(), key=lambda i: -i[1])[:4])
    return w_

def star8(P, S, T, R):
    """coverage of an eight-point star at local metres (S, T)"""
    return np.maximum(P.cov(np.maximum(np.abs(S), np.abs(T)) - R * 0.55), P.cov((np.abs(S) + np.abs(T)) / math.sqrt(2) - R * 0.55))

# ================================================================ MARY
def outfit_mary_b():
    common_skin_parts(); bv = body_bvh()
    sand, sandD, rose, blue, blueD, cream, gold, oat = '#e9dfc8', '#c9bc9e', '#c98e8c', '#2e3f6e', '#24325a', '#f6efdc', '#e8c36a', '#efe6d2'
    hem = 0.052 * H
    keys = [(NT, NECK_R * 1.08, NECK_R * 1.02), (shoulder_y - 0.018 * H, TRX * 0.96, TRX * 0.74), (chest_y - 0.01 * H, TRX * 1.03, TRX * 0.88),
            (WAIST, TRX * 0.90, TRX * 0.77), (hip_y - 0.01 * H, TRX * 1.17, TRX * 0.96), (knee_y, TRX * 1.36, TRX * 1.16), (hem, TRX * 1.62, TRX * 1.40)]
    hem_w = hem_bones(TRX * 1.62, TRX * 1.40, knee_y, hem)
    dress = Loft('dress', NT, hem, keys, bvh=bv, na=88, folds=0.058, waves=(7, 10, 13), back_drop=0.012 * H, top_fn=neck_fn(), weights=hem_w, hang=WAIST - 0.02 * H)
    P = dress.paint(1024, 1024, sand); P.twill(0.0075, 0.0004)
    hh = P.T - P.g['HEM']
    P.put(P.cov(np.abs(hh - 0.030 * H) - 0.0050 * H), rose)
    P.put(P.cov(np.abs(hh - 0.043 * H) - 0.0016 * H), gold)
    P.stitches(np.abs(hh - 0.020 * H), P.S, cream)
    hem_stitch(P, cream, at=0.010)
    for a_ in (1.6, -1.6, math.pi): P.seam(np.abs(P.S - a_ * dress.ref_r), P.T, sandD, stitch=False)
    front = P.cov(chest_y - 0.01 * H - P.T)
    P.put(P.cov(np.abs(np.abs(P.S) - 0.010 * H) - 0.0022 * H) * front, rose)
    dress.fold_shade(P)
    dress.mesh(P.save(NAME + 'dress', 0.92), neck=NECK_R, facing=0.035, thick=0.005)
    for side in SIDES:
        def tex(Q):
            Q.twill(0.0075, 0.0004)
            Q.put(Q.cov(np.abs(Q.T - 0.030 * H) - 0.0022 * H), rose)
            Q.stitches(Q.T - 0.018 * H, Q.S, cream)
        sleeve57(side, sand, tex, k=1.0, rough=0.9, wrist_k=1.12, snug=(0.012, 0.92))
    # deep midnight-blue mantle, open at the front, behind the arms; cream border with small eight-point stars
    def gap(y): return float(np.interp(y, [0.16 * H, hip_y, chest_y - 0.06 * H, chest_y + 0.04 * H, NT + 0.01 * H], [2.05, 1.92, 1.55, 0.86, 0.45]))
    m_hem = 0.165 * H
    def m_w(p): return body_w(p) if p.y > hip_y else skirt_w(p)
    mantle = Loft('mantle', NT + 0.004 * H, m_hem,
                  [(NT + 0.004 * H, NECK_R * 1.18, NECK_R * 1.12), (shoulder_y - 0.008 * H, shoulder_x * 1.14, TRX * 0.90), (chest_y, TRX * 1.20, TRX * 1.04),
                   (WAIST, TRX * 1.14, TRX * 1.02), (hip_y, TRX * 1.36, TRX * 1.16), (knee_y, TRX * 1.55, TRX * 1.36), (m_hem, TRX * 1.72, TRX * 1.55)],
                  bvh=bv, over=[dress], lift=0.010, na=88, folds=0.050, waves=(6, 9, 13), back_drop=0.055 * H, top_fn=neck_fn(NT + 0.004 * H, 0.010),
                  arange=lambda y: (gap(y), TAU - gap(y)), weights=m_w, hang=NT - 0.02 * H, dil=1)
    P = mantle.paint(1400, 1024, blue); P.herring(0.020, 0.0080, 0.0006, light='#3b5087')
    hh = P.T - P.g['HEM']
    A = P.g['A']; gy_ = np.linspace(P.T.min(), P.T.max(), 96); G = np.interp(P.T, gy_, [gap(y) for y in gy_])
    edge = np.where(A < math.pi, (A - G), (TAU - G - A)) * mantle.ref_r
    bw = 0.030 * H
    upper = P.cov(P.T - (NT - 0.05 * H))
    band = np.maximum(P.cov(np.abs(hh - bw * 0.75) - bw * 0.5), P.cov(np.abs(edge - bw * 0.62) - bw * 0.45) * upper)
    P.put(band, cream)
    step = 0.040 * H
    S1 = (P.S % step) - step / 2; T1 = hh - bw * 0.75
    P.put(star8(P, S1, T1, 0.0095 * H) * P.cov(np.abs(hh - bw * 0.75) - bw * 0.5), blueD)
    T2 = (P.T % step) - step / 2; S2 = edge - bw * 0.62
    P.put(star8(P, S2, T2, 0.0085 * H) * P.cov(np.abs(edge - bw * 0.62) - bw * 0.45) * upper, blueD)
    P.put(P.cov(np.abs(hh - bw * 1.42) - 0.0022 * H), gold)
    mantle.fold_shade(P)
    mantle.mesh(P.save(NAME + 'mantle', 0.95), neck=NECK_R, facing=0.03, thick=0.006)
    # dusty-rose sash with two soft ends
    B_ = tile_paint(0.08, 0.04, 256, 128, rose); B_.cotton(0.004, 0.0004); B_.put(B_.cov(np.abs(B_.T - 0.02) - 0.0020), cream)
    bm_ = B_.save(NAME + 'sash', 0.9)
    rope('sash', bm_, dress, WAIST, 0.0115, lift=0.004, twist=4)
    for k, a in enumerate((-0.22, -0.08)):
        hang(f'sashend{k}', bm_, dress, a, WAIST - 0.006 * H, hip_y - (0.085 + 0.025 * k) * H, 0.0085, 0.0100)
    drop('top', 'hips', 'Leftleg', 'Rightleg', 'Leftsleeve', 'Rightsleeve')
    for side in SIDES:
        def st(Q): Q.cotton()
        leg57(side, COL['skin'], st, 0.17 * H, radii_k=(0.90, 0.88, 0.80))
    sandals('#9a6236', '#6a3f22')
    hands()
    # hair: a dark cap under the veil, a parting with two soft waves, small curls at the temples
    hm, hl, hd = hair_cols('mb')
    table = [(0.0, 0.69), (0.30, 0.57), (0.65, 0.36), (1.0, 0.02), (1.5, -0.55), (math.pi, -0.78)]
    hair_cap2('hair', hm, table, P=1.05, thick=0.014)
    for sg in (-1, 1):
        lock(f'wave{sg}', hl, sg * 0.03, 0.82, 0.40, hx * 0.13, P=1.062, bend=sg * 1.05, K=12, curl=0.004 * H)
        lock(f'wave2{sg}', hm, sg * 0.12, 0.90, 0.24, hx * 0.10, P=1.068, bend=sg * 1.20, K=12)
        for k in range(4):
            small_ball(f'temple{sg}{k}', (hm, hl, hd)[k % 3], tuple(hair_point(sg * (1.06 + 0.03 * k), 0.06 - 0.17 * k, 1.07)), (hx * (0.085 - 0.009 * k),) * 3, 'Head', seg=10, rings=7)
    # ------------------------------------------------ the veil: ONE surface from the crown over the shoulders and down the back
    add_bone('VeilBack1', (0, neck_y - 0.01 * H, -TRX * 1.05), (0, chest_y - 0.02 * H, -TRX * 1.20), 'Spine2')
    add_bone('VeilBack2', (0, chest_y - 0.02 * H, -TRX * 1.20), (0, chest_y - 0.13 * H, -TRX * 1.30), 'VeilBack1')
    q_ear = -0.20
    def y_end(a):
        aa = abs(a); face_q = float(np.interp(aa, [0.0, 0.4, 0.72, 0.9], [0.76, 0.70, 0.46, 0.22]))
        side_y = chest_y - 0.005 * H; back_y = chest_y - 0.165 * H
        drape = side_y + (back_y - side_y) * sm01((aa - 1.5) / 1.3)
        k = sm01((aa - 0.86) / 0.50)
        y = fy(face_q) * (1 - k) + drape * k
        return y + 0.011 * H * math.sin(5 * a + 0.8) * k - 0.006 * H * math.sin(2 * a) * k
    def pt(a, y):
        P_ = 1.15
        y_ear = fy(q_ear * P_)
        if y >= y_ear:
            q = max(-0.99, min(0.995, uy_of(head_c[1] + (y - head_c[1]) / P_)))
            return hair_point(a, q, P_)
        base = hair_point(a, q_ear, P_)
        r0 = math.hypot(base.x, base.z - head_c[2])
        t = sm01((y_ear - y) / max(1e-4, y_ear - (shoulder_y - 0.01 * H)))
        ys = [chest_y - 0.20 * H, chest_y, shoulder_y - 0.008 * H, neck_y]
        rx = float(np.interp(y, ys, [TRX * 1.62, TRX * 1.45, shoulder_x * 1.34, hx * 1.05]))
        rz = float(np.interp(y, ys, [TRX * 1.45, TRX * 1.20, TRX * 1.06, hz * 0.95]))
        rb = 1.0 / math.sqrt((math.sin(a) / rx) ** 2 + (math.cos(a) / rz) ** 2)
        r = r0 + (rb - r0) * t
        for g in (mantle, dress):
            if g.covers(a, y): r = max(r, g.radius(a, y) + 0.012 * H)
        r *= 1 + 0.035 * math.sin(9 * a + 1.3) * sm01((neck_y - y) / (0.14 * H))
        cz = head_c[2] + (dress.cz - head_c[2]) * t
        return Vector((r * math.sin(a), y, cz + r * math.cos(a)))
    N, R = 144, 34
    verts, uvs, faces = [], [], []
    for i in range(N):
        a = -math.pi + TAU * i / N
        ye = y_end(a); top = hair_point(a, 0.995, 1.15).y
        for j in range(R + 1):
            verts.append(pt(a, top + (ye - top) * (j / R)))
    for i in range(N):
        i2 = (i + 1) % N
        for j in range(R):
            faces.append([i * (R + 1) + j, i2 * (R + 1) + j, i2 * (R + 1) + j + 1, i * (R + 1) + j + 1])
            uvs.append([(i / N, j / R), ((i + 1) / N, j / R), ((i + 1) / N, (j + 1) / R), (i / N, (j + 1) / R)])
    ci = len(verts); verts.append(Vector((0, hair_point(0, 0.999, 1.152).y, head_c[2])))
    for i in range(N):
        faces.append([ci, ((i + 1) % N) * (R + 1), i * (R + 1)]); uvs.append([(0.5, 0), (0.5, 0), (0.5, 0)])
    V_ = tile_paint(1.0, 1.0, 768, 768, oat)
    V_.cotton(0.0070, 0.0004)
    V_.put(V_.cov(np.abs(V_.T - 0.955) - 0.010), cream)
    V_.put(V_.cov(np.abs(V_.T - 0.930) - 0.0035), gold)
    V_.put(V_.cov(np.abs(V_.T - 0.987) - 0.008), '#dccfb2')
    V_.col *= (1 - 0.05 * np.clip(np.sin(V_.S * 2 * math.pi * 9 + 1.3), 0, 1) * np.clip((V_.T - 0.4) * 2, 0, 1))[..., None]
    veil = mesh_obj('veil', verts, faces, V_.save(NAME + 'veil', 0.95, mirror=False), uvs)
    bm = bmesh.new(); bm.from_mesh(veil.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(veil.data); bm.free()
    bpy.context.view_layer.objects.active = veil
    sol = veil.modifiers.new('thick', 'SOLIDIFY'); sol.thickness = 0.0045 * H; sol.offset = 0
    bpy.ops.object.modifier_apply(modifier=sol.name)
    for p in veil.data.polygons: p.use_smooth = True
    def vw(p):
        if p.y > neck_y + 0.035 * H: return {'Head': 1.0}
        k = sm01((p.y - (neck_y - 0.045 * H)) / (0.08 * H))
        low = sm01((neck_y - 0.03 * H - p.y) / (0.07 * H)) * sm01(-p.z / (TRX * 0.7))
        k2 = sm01((chest_y - 0.02 * H - p.y) / (0.07 * H))
        w = {'Head': k, 'Spine2': (1 - k) * (1 - low)}
        if low > 0: w['VeilBack1'] = (1 - k) * low * (1 - k2); w['VeilBack2'] = (1 - k) * low * k2
        return w
    set_weights(veil, vw)
    # ------------------------------------------------ one long loose braid over her left shoulder, in front of the veil
    bh = mat('braidHair', '#3a2214', 0.55); bh2 = mat('braidHair2', '#4e3120', 0.55)
    def surf_(a, y, out):
        r = dress.radius(a, y)
        if mantle.covers(a, y): r = max(r, mantle.radius(a, y))
        return Vector(((r + out) * math.sin(a), y, dress.cz + (r + out) * math.cos(a)))
    path = [Vector((hx * 0.86, fy(-0.45), head_c[2] + hz * 0.10)), Vector((hx * 0.90, fy(-0.95), head_c[2] + hz * 0.34)),
            surf_(0.86, neck_y - 0.030 * H, 0.040 * H), surf_(0.62, chest_y + 0.005 * H, 0.040 * H),
            surf_(0.50, chest_y - 0.065 * H, 0.034 * H), surf_(0.44, WAIST - 0.005 * H, 0.030 * H)]
    pts = []
    for i in range(len(path) - 1):
        p0, p1, p2, p3 = path[max(0, i - 1)], path[i], path[i + 1], path[min(len(path) - 1, i + 2)]
        for k in range(10):
            t = k / 10
            pts.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    pts.append(path[-1])
    L = [0.0]
    for i in range(1, len(pts)): L.append(L[-1] + (pts[i] - pts[i - 1]).length)
    def at(s):
        for i in range(1, len(pts)):
            if s <= L[i]: return pts[i - 1].lerp(pts[i], (s - L[i - 1]) / max(1e-6, L[i] - L[i - 1])), (pts[i] - pts[i - 1]).normalized()
        return pts[-1], (pts[-1] - pts[-2]).normalized()
    total = L[-1]
    n1, n2, n3 = at(0)[0], at(total / 3)[0], at(total * 2 / 3)[0]
    add_bone('BraidL1', n1, n2, 'Head'); add_bone('BraidL2', n2, n3, 'BraidL1'); add_bone('BraidL3', n3, pts[-1], 'BraidL2')
    def bw(s):
        k = s / total
        if k < 0.20: return {'Head': 1 - sm01(k / 0.2), 'BraidL1': sm01(k / 0.2)}
        a = sm01((k - 0.28) / 0.12); b = sm01((k - 0.60) / 0.12)
        return {'BraidL1': 1 - a, 'BraidL2': a * (1 - b), 'BraidL3': a * b}
    step = 0.0145 * H; n = int(total / step)
    for i in range(n):
        s = step * (i + 0.5); p, d = at(s)
        side = d.cross(Vector((0, 0, 1))).normalized()
        k = i / max(1, n - 1)
        r = 0.0235 * H * (1.0 - 0.45 * k)
        c = p + side * (r * 0.42 * (1 if i % 2 else -1))
        ax = (d + side * (0.85 if i % 2 else -0.85)).normalized()
        o = tube(f'braid{i}', bh if i % 2 else bh2, [c - ax * r * 1.15, c - ax * r * 0.55, c, c + ax * r * 0.55, c + ax * r * 1.15],
                 [r * 0.30, r * 0.68, r * 0.80, r * 0.62, r * 0.22], seg=10, bones=None)
        w_ = bw(s); set_weights(o, lambda q, w_=w_: w_)
    tm = hmat('braidTie', rose, 0.7); p, d = at(total - 0.002)
    for name_, pp, rr, mm in (('braidtie', p, 0.012 * H, tm), ('braidtip', p + d * 0.022 * H, 0.009 * H, bh)):
        o = small_ball(name_, mm, tuple(pp), (rr, rr * (1 if mm is tm else 2.2), rr), 'Head', seg=14, rings=9); set_weights(o, lambda q: {'BraidL3': 1.0})
    INFO_EXTRA['springs'] = ['BraidL1', 'BraidL2', 'BraidL3', 'VeilBack1', 'VeilBack2', 'HemFront', 'HemLeft', 'HemBack', 'HemRight']

# ================================================================ JOSEPH
def outfit_joseph_b():
    common_skin_parts(); bv = body_bvh()
    linen, linenD, rust, olive, cream, indigo, leather = '#d9cbae', '#b7a888', '#a4553a', '#6f7a34', '#f3ead4', '#2f3f74', '#6b4024'
    hem = knee_y - 0.012 * H
    def leg_w(p):
        if p.y >= hip_y + 0.05 * H: return body_w(p)
        s = sm01((hip_y + 0.05 * H - p.y) / (0.14 * H)) * 0.90
        wl = sm01(0.5 + p.x / (torso_rx * 1.0))
        return {'Hips': 1 - s, 'LeftUpLeg': s * wl, 'RightUpLeg': s * (1 - wl)}
    keys = [(NT, NECK_R * 1.08, NECK_R * 1.02), (shoulder_y - 0.020 * H, TRX * 1.00, TRX * 0.74), (chest_y, TRX * 1.04, TRX * 0.86),
            (WAIST, TRX * 0.94, TRX * 0.80), (hip_y - 0.004 * H, TRX * 1.06, TRX * 0.90), (hem, TRX * 1.30, TRX * 1.10)]
    tunic = Loft('tunic', NT, hem, keys, bvh=bv, na=80, folds=0.038, waves=(6, 9, 13), back_drop=0.012 * H, top_fn=neck_fn(), weights=leg_w, hang=WAIST, drape=0.7, dil=3)
    P = tunic.paint(1024, 1024, linen); P.cotton(0.0085, 0.0006)
    hh = P.T - P.g['HEM']
    P.put(P.cov(np.abs(hh - 0.026 * H) - 0.0030 * H), olive)
    hem_stitch(P, linenD, at=0.010, double=True)
    front = P.cov(chest_y - 0.005 * H - P.T)
    P.put(P.cov(np.abs(P.S) - 0.0016 * H) * front, linenD)
    for k in range(3):
        y_ = chest_y + 0.012 * H + k * 0.020 * H
        P.put(P.cov(np.abs(P.T - y_ - P.S * 0.35) - 0.0016 * H) * P.cov(np.abs(P.S) - 0.012 * H), leather)
    for a_ in (1.6, -1.6): P.seam(np.abs(P.S - a_ * tunic.ref_r), P.T, linenD, stitch=False)
    tunic.fold_shade(P)
    tunic.mesh(P.save(NAME + 'tunic', 0.93), neck=NECK_R, facing=0.03, thick=0.005)
    # sleeves rolled to mid forearm; the forearms show
    rl = tile_paint(0.08, 0.04, 128, 64, linen); rl.cotton(0.006, 0.0006); roll_m = rl.save(NAME + 'roll', 0.93)
    for side in SIDES:
        el, wr, sh = Vector(J[side + 'ForeArm']), Vector(J[side + 'Hand']), Vector(J[side + 'Arm'])
        setback = (wr - el).length * 0.55 / H
        def tex(Q): Q.cotton(0.0085, 0.0006)
        sleeve57(side, linen, tex, k=1.04, rough=0.93, wrist_k=1.3, snug=(setback, 1.14))
        d = (wr - sh).normalized(); L = (wr - sh).length; se = (el - sh).length
        end = L - 0.0045 * H - 0.002 - setback * H
        def fw(p, sh=sh, d=d, se=se, side=side):
            b = sm01(((p - sh).dot(d) - se + 0.04 * H) / (0.08 * H))
            return {side + 'Arm': 1 - b, side + 'ForeArm': b}
        p0 = sh + d * (se - 0.03 * H)
        o = limb_loft(side + 'forearm', p0, wr, [(0.0, limb * 0.90), (0.05 * H, limb * 0.98), (0.10 * H, limb * 0.90), ((wr - p0).length, limb * 0.64)],
                      fw, lambda Q: None, COL['skin'], 0.62, na=28, end_in=limb * 0.4, res=(64, 64))
        o.data.materials[0] = mat('skin', COL['skin'], 0.62)
        e0 = sh + d * (end - 0.006 * H)
        e1 = d.cross(Vector((0, 0, 1))).normalized(); e2 = e1.cross(d).normalized()
        for k, (off, r_) in enumerate(((0.0, 0.0095), (-0.014, 0.0080))):
            ring = [e0 + d * off * H + (e1 * math.cos(TAU * i / 32) + e2 * math.sin(TAU * i / 32)) * limb * (1.18 + 0.04 * k) for i in range(32)]
            uv_tube(f'{side}roll{k}', roll_m, ring, r_ * H, seg=10, tile=0.08, bone=side + 'ForeArm', closed=True)
    # rust-terracotta sleeveless over-coat, open at the front, with a woven olive-and-cream hem band
    def gap(y): return float(np.interp(y, [knee_y, hip_y, chest_y, NT], [0.66, 0.52, 0.42, 0.22]))
    c_hem = knee_y + 0.008 * H
    coat = Loft('coat', NT + 0.004 * H, c_hem, coat_keys(c_hem, 1.02, 1.16, 1.34, rzk=0.92, chest=1.08), bvh=bv, over=[tunic], lift=0.008, na=80,
                folds=0.030, waves=(5, 8, 11), back_drop=0.035 * H, top_fn=neck_fn(NT + 0.004 * H, 0.016), arange=lambda y: (gap(y), TAU - gap(y)), weights=leg_w, dila=1, dil=1)
    P = coat.paint(1024, 1024, rust); P.twill(0.0090, 0.0009)
    hh = P.T - P.g['HEM']
    A = P.g['A']; gy_ = np.linspace(P.T.min(), P.T.max(), 64); G = np.interp(P.T, gy_, [gap(y) for y in gy_])
    edge = np.where(A < math.pi, (A - G), (TAU - G - A)) * coat.ref_r
    bw = 0.036 * H
    P.put(P.cov(np.abs(hh - bw * 0.72) - bw * 0.46), olive)
    per = 0.024 * H
    P.put(P.cov(np.abs(hh - bw * 0.72 - 0.0075 * H * (1 - 4 * np.abs((P.S / per) % 1.0 - 0.5))) - 0.0026 * H), cream)
    for d_ in (bw * 0.20, bw * 1.24): P.stitches(np.abs(hh - d_), P.S, cream)
    P.put(P.cov(np.abs(edge - 0.010 * H) - 0.0050 * H), olive)
    P.stitches(edge - 0.020 * H, P.T, cream)
    coat.fold_shade(P)
    coat.mesh(P.save(NAME + 'coat', 0.95), neck=NECK_R * 1.06, facing=0.02, thick=0.0055)
    # leather belt over the coat, a buckle, a carpenter's pouch with a mallet handle peeking out
    B_ = tile_paint(0.10, 0.04, 256, 128, leather); B_.leather()
    for t0 in (0.008, 0.032): B_.stitches(np.abs(B_.T - t0), B_.S, '#d9b074')
    lm = B_.save(NAME + 'belt', 0.55)
    def waist_pos(a, y, lift):
        r = tunic.radius(a, y)
        if coat.covers(a, y): r = max(r, coat.radius(a, y))
        return Vector(((r + lift) * math.sin(a), y, tunic.cz + (r + lift) * math.cos(a)))
    pts = [waist_pos(-math.pi + TAU * i / 72, WAIST - 0.006 * H, 0.006 * H) for i in range(72)]
    uv_tube('belt', lm, pts, 0.0100 * H, seg=10, tile=0.10, weights=tunic.weights, closed=True)
    gm = hmat('buckleJo', '#d8a94a', 0.35)
    c = waist_pos(0.0, WAIST - 0.006 * H, 0.017 * H)
    ring = [c + Vector((0.016 * H * math.cos(TAU * i / 20), 0.013 * H * math.sin(TAU * i / 20), 0)) for i in range(20)]
    uv_tube('buckle', gm, ring, 0.0036 * H, seg=8, weights=tunic.weights, closed=True)
    pm = hmat('pouchJo', '#7d5030', 0.6); pm2 = hmat('pouchFlap', '#5f3a20', 0.55); wood = hmat('malletWood', '#c59a62', 0.6); wood2 = hmat('malletHead', '#a87a48', 0.6)
    c = waist_pos(-0.95, WAIST - 0.048 * H, 0.020 * H)
    for name_, mm, off, r_ in (('pouch', pm, (0, 0, 0), (0.040, 0.046, 0.026)), ('pouchflap', pm2, (0, 0.028, 0.006), (0.043, 0.022, 0.028))):
        small_ball(name_, mm, (c.x + off[0] * H, c.y + off[1] * H, c.z + off[2] * H), tuple(v * H for v in r_), 'Hips', seg=24, rings=14)
    for name_, mm, a_, b_, r_ in (('mallethandle', wood, (-0.012, 0.03, 0.006), (-0.030, 0.100, 0.020), 0.0085), ('mallethead', wood2, (-0.052, 0.098, 0.022), (-0.008, 0.114, 0.020), 0.017)):
        o = tube(name_, mm, [c + Vector(a_) * H, c + Vector(a_).lerp(Vector(b_), 0.5) * H, c + Vector(b_) * H], r_ * H, seg=12, bones=None)
        set_weights(o, lambda p: {'Hips': 1.0})
    drop('top', 'hips', 'Leftleg', 'Rightleg', 'Leftsleeve', 'Rightsleeve')
    for side in SIDES:
        def st(Q): Q.cotton()
        leg57(side, COL['skin'], st, hip_y + 0.004 * H, radii_k=(1.14, 0.96, 0.78))
    sandals('#6a3d22', '#4c2c18')
    hands()
    # short dark curls, a rolled cream-and-indigo striped headband, a short rounded soft beard
    hm, hl, hd = hair_cols('jb')
    table = [(0.0, 0.66), (0.62, 0.56), (1.30, 0.08), (2.0, -0.36), (2.6, -0.58), (math.pi, -0.64)]
    hair_cap2('hair', hm, table, P=1.045)
    curls(table, 240, 0.105, (hm, hl, hd), P=1.055, lift_front=0.05)
    forehead_curls(lambda a: interp_lin(table, a) + 0.05, (hm, hl, hd), size=0.090, n=17, span=1.15, P=1.075)
    band = [(0.0, 0.66), (0.62, 0.60), (1.30, 0.42), (2.0, 0.24), (math.pi, 0.16)]
    W = tile_paint(0.064, 0.04, 256, 128, cream); W.put(W.cov(np.abs((W.S % 0.032) - 0.016) - 0.0062), indigo); W.cotton(0.004, 0.0005)
    wm_ = W.save(NAME + 'band', 0.9)
    pts = [hair_point(-math.pi + TAU * i / 80, interp_line(band, -math.pi + TAU * i / 80), 1.14) for i in range(80)]
    uv_tube('headband', wm_, pts, 0.0125 * H, seg=12, tile=0.064, bone='Head', closed=True)
    bmat = mat('beardJb', '#33190c', 0.8)
    BL = [(0.0, -0.80), (0.34, -0.77), (0.70, -0.62), (1.10, -0.36), (1.40, -0.02)]
    beard(bmat, BL, P=1.022, thick=0.012)
    for i in range(46):       # soft rounded tufts along the chin and jaw: a friendly round outline, no stubble
        a = -1.05 + 2.1 * ((i * 0.618) % 1.0)
        top = interp_lin(BL, a); q = -0.985 + (top - (-0.985)) * (0.06 + 0.55 * ((i * 0.381) % 1.0))
        small_ball(f'btuft{i}', bmat, tuple(hair_point(a, q, 1.022)), (hx * 0.095, hx * 0.085, hx * 0.085), 'Head', seg=10, rings=7)
    mouth_y_ = fy(SPEC.get('mouthY', -0.62))
    for sg in (-1, 1):       # a small soft moustache well above the upper lip
        pts = []
        for k in range(7):
            t = k / 6; x = sg * (0.002 + hx * 0.36 * t); y = mouth_y_ + hy * (0.135 - 0.11 * t * t)
            pts.append(Vector((x, y, surface_z(x, y, 0.0075 * H))))
        rr_ = [hx * v for v in (0.030, 0.052, 0.055, 0.050, 0.040, 0.028, 0.012)]
        tube(f'tash{sg}', bmat, pts, rr_, [v * 0.7 for v in rr_], seg=10, bones=('Head',))
    INFO_EXTRA['springs'] = []

{'mary65b': outfit_mary_b, 'joseph65b': outfit_joseph_b}[NAME]()

INFO_EXTRA['handLeft'] = [round(x, 4) for x in J['LeftHand']]; INFO_EXTRA['footLeft'] = [round(x, 4) for x in J['LeftFoot']]
INFO_EXTRA['headCentre'] = [round(x, 4) for x in head_c]; INFO_EXTRA['headRadii'] = [round(x, 4) for x in head_r]
merge_small()
