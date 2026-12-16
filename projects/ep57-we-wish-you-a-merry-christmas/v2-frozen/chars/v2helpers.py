# v2helpers.py: garment helpers copied unchanged from ep 54 v2outfit.py (lines 2-104)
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

