# face65.py: copy of ep57 face57.py (v3 friendly faces) + the ep 65 keys: mouthPucker, cheekPuff, eyeSparkle, visemes sil/DD/CH/SS/RR.
# Every number comes from the person's spec, so no two share a head shape, eye shape, smile or laugh.
# The ep 57 morph names are kept. Teeth, dimples, mole, laugh crinkles and apple cheeks are extra meshes.
if ANIMAL: raise SystemExit('face57 builds people only; the ep 57 pets are copies')
GV = lambda k, d: SPEC.get(k, d)
head_shapes = [(head_c, head_r)]
muzzle = None
bm = bmesh.new(); add_ellipsoid(bm, (0, 0, 0), (1, 1, 1), seg=64, rings=48)
for v in bm.verts:
    x, y, z = C(v.co)
    v.co = B((x * hx * HW(y), fy(y), head_c[2] + z * hz * HD(y)))
head = new_object('head', bm, skin_m); rigid(head, 'Head')
PUFF = 0.0036 if SPEC.get('cheekPuff') else 0.0                # children only: the pout
def puff_w(x, y):
    w = 0.0
    for m_ in (-1, 1):
        cx_ = m_ * hx * HW(GV('cheekY', -0.38)) * GV('cheekX', 0.60); cy__ = fy(GV('cheekY', -0.38))
        w += math.exp(-(((x - cx_) / (hx * 0.20)) ** 2 + ((y - cy__) / (hy * 0.17)) ** 2))
    return w

def surface_z(x, y, lift=0.0):
    """front surface of the shaped head at (x, y), pushed out by `lift`"""
    u = uy_of(y)
    q = 1 - (x / (hx * HW(u))) ** 2 - u * u
    return (head_c[2] + hz * HD(u) * math.sqrt(q) if q > 0 else head_c[2]) + lift

def decal(name, material, cx, cy, rx, ry, lift, dome=0.0, rings=4, seg=40, shape=None):
    """A smooth oval lying on the face. `shape(u, v)` may remap unit-disc points (mouth, brows, eyes)."""
    shape = shape or (lambda u, v: (cx + u * rx, cy + v * ry))
    pts = [(0.0, 0.0)] + [(k / rings * math.cos(2 * math.pi * i / seg), k / rings * math.sin(2 * math.pi * i / seg))
                          for k in range(1, rings + 1) for i in range(seg)]
    def place(f):
        out = []
        for u, v in pts:
            x, y = f(u, v)
            out.append(B((x, y, surface_z(x, y, lift + dome * max(0.0, 1 - u * u - v * v)))))
        return out
    faces = [(0, 1 + i, 1 + (i + 1) % seg) for i in range(seg)]
    for k in range(1, rings):
        a, b = 1 + (k - 1) * seg, 1 + k * seg
        faces += [(a + i, b + i, b + (i + 1) % seg, a + (i + 1) % seg) for i in range(seg)]
    me = bpy.data.meshes.new(name); me.from_pydata(place(shape), [], faces); me.update()
    for p in me.polygons: p.use_smooth = True
    me.materials.append(material)
    o = bpy.data.objects.new('m_' + name, me); bpy.context.collection.objects.link(o)
    o['_place'] = 1
    return o, place

def shape_keys(obj, place, variants):
    obj.shape_key_add(name='Basis', from_mix=False)
    for name, f in variants.items():
        k = obj.shape_key_add(name=name, from_mix=False)
        for i, co in enumerate(place(f)): k.data[i].co = co
        k.value = 0.0   # Blender 5 creates keys switched on; exported weights must start at rest

# ---------------------------------------------------------------- eyes
FU = 1.1 * hy     # face unit: feature sizes do not shrink with a narrow head
eye_dx = hx * GV('eyeGap', 0.36)
eye_y = fy(-GV('eyeLow', 0.04))
eye_rx, eye_ry = FU * 0.185 * GV('eyeSize', 1.0) * GV('eyeW', 1.0), hy * 0.235 * GV('eyeSize', 1.0) * GV('eyeH', 1.0)
ETOP, EBOT, ETILT = GV('eyeTop', 1.0), GV('eyeBot', 1.0), GV('eyeTilt', 0.0)
lid_y = -0.35 * EBOT
squint_k, wide_k = max(0.40, GV('squintK', 0.4)), GV('wideK', 1.0)
iris_k, glint_k = GV('irisK', 1.0), GV('glintK', 1.0)
pupil_k = GV('pupilK', 1.0)

for side, m in SIDES.items():
    ex = m * eye_dx
    def emap(U, V_, ex=ex, m=m):
        """eye-unit coordinates -> face point: separate upper and lower lid shape, outer corner tilt"""
        return (ex + U * eye_rx, eye_y + (V_ * (ETOP if V_ > 0 else EBOT) + ETILT * U * m) * eye_ry)
    layers = [('white', mat('eyeWhite', '#ffffff', 0.25), 0, 0, 1.0, 1.0, 0.0022),
              ('iris', mat('iris', COL.get('eyes', '#4a2c17'), 0.2), -m * 0.08, -0.06 * EBOT, 0.76 * iris_k, 0.80 * iris_k, 0.0042),
              ('pupil', mat('pupil', '#120a06', 0.15), -m * 0.08, -0.06 * EBOT, 0.46 * iris_k * pupil_k, 0.50 * iris_k * pupil_k, 0.0056),
              ('glint', mat('glint', '#ffffff', 0.1), 0.22, 0.30, 0.22 * glint_k, 0.20 * glint_k, 0.0072),
              ('glint2', mat('glint', '#ffffff', 0.1), -0.24, -0.34, 0.10 * glint_k, 0.09 * glint_k, 0.0072)]
    for part, material, ox, oy, sx, sy, lift in layers:
        gl = part.startswith('glint')
        def place_of(u, v, kx=1.0, ky=1.0, ox=ox, oy=oy, sx=sx, sy=sy, gl=gl, emap=emap):
            if gl:   # highlights stay round; their centre follows the lid shape
                cx_, cy_ = emap(ox * kx, oy * ky)
                return (cx_ + u * sx * eye_rx * kx, cy_ + v * sy * eye_ry * min(ETOP, 1.0) * ky)
            return emap((ox + u * sx) * kx, (oy + v * sy) * ky)
        o, place = decal(f'{side}Eye_{part}', material, ex, eye_y, 0, 0, lift * H, dome=0.004 * H if part == 'white' else 0.003 * H, shape=place_of)
        def squash(k, sy=sy, place_of=place_of, ex=ex, m=m, v_sy=sy):
            def f(u, v):     # every layer collapses onto the same closed-lid curve (a soft upward arc)
                x, y_open = place_of(u, v)
                U = (x - ex) / eye_rx
                lid = eye_y + eye_ry * (lid_y + 0.34 * (1 - U * U) + ETILT * U * m) + v * v_sy * eye_ry * 0.07
                return (x, y_open * (1 - k) + lid * k)
            return f
        def happy(u, v, place_of=place_of, ex=ex):
            """v3 squint = a smiling eye: the round top stays where it is, the lower edge rises into an upward arc (the cheek
            pushing up), so the eye becomes a soft crescent; never a lowered upper lid (half-shut, sly)"""
            x, y = place_of(u, v)
            U = max(-1.0, min(1.0, (x - ex) / eye_rx)); V_ = (y - eye_y) / eye_ry
            t = math.sqrt(max(0.0, 1 - U * U))
            if t < 1e-4: return (x, y)
            arc = 0.70 * (1 - U * U) - 0.45                             # the lower edge at full squint: an upward arc, 0.25 at the middle
            b = max(-t, min(0.85 * t, -t * (1 - squint_k) + arc * squint_k))
            return (x, eye_y + eye_ry * (b + (V_ + t) / (2 * t) * (t - b)))
        def droop(u, v, sy=sy, place_of=place_of, ex=ex, m=m):     # v3: only a light rest of the upper edge (never half-shut)
            x, y_open = place_of(u, v)
            U = (x - ex) / eye_rx
            lid = eye_y + eye_ry * (lid_y + ETILT * U * m) + v * sy * eye_ry * 0.07
            return (x, y_open * 0.85 + lid * 0.15)
        wide = lambda u, v, place_of=place_of: place_of(u, v, kx=1 + 0.08 * wide_k, ky=1 + 0.12 * wide_k)     # every layer together: no extra white
        keys = {f'eyeBlink{side}': squash(1.0), f'eyeSquint{side}': happy, f'eyeWide{side}': wide, f'eyeDroop{side}': droop}
        if part in ('iris', 'pupil'):     # gaze: iris and pupil move, never past the edge of the white
            gx = max(0.0, min(0.14, 0.99 - (abs(ox) + 0.76 * iris_k))) * eye_rx
            gy = max(0.0, min(0.12, 0.99 - (abs(oy) + 0.80 * iris_k))) * eye_ry
            for nm, dx, dy in (('eyeLookLeft', gx, 0.0), ('eyeLookRight', -gx, 0.0), ('eyeLookUp', 0.0, gy), ('eyeLookDown', 0.0, -gy)):
                keys[nm] = lambda u, v, place_of=place_of, dx=dx, dy=dy: (place_of(u, v)[0] + dx, place_of(u, v)[1] + dy)
        if gl:
            keys['eyeSparkle'] = lambda u, v, place_of=place_of: place_of(1.35 * u, 1.35 * v)
        shape_keys(o, place, keys)
        rigid(o, 'Head')
    # upper lash line follows the lid shape; a wing where the spec asks (no strands)
    wing = GV('lashWing', 0.0)
    def lash(u, v, emap=emap, m=m, kx=1.0, ky=1.0):
        U = u * (1.06 + wing)
        outer = max(0.0, U * m - 0.80)
        Uc = max(-1.0, min(1.0, U * 0.94))
        x, y = emap(U * kx, 1.02 * math.sqrt(max(0.0, 1 - Uc * Uc)) * ky)
        return (x, y + eye_ry * outer * 0.9 * (1 if wing else 0) + v * hy * 0.018 * GV('lashK', 1.0) * (1 - 0.5 * u * u))
    o, place = decal(f'{side}Lash', mat('lash', COL.get('lash', '#2b1a10'), 0.6), ex, eye_y, 0, 0, 0.0085 * H, rings=3, shape=lash)
    def closed_lash(u, v, ex=ex, m=m):
        U = u * 1.06
        return (ex + U * eye_rx, eye_y + eye_ry * (lid_y + 0.34 * (1 - (u * 1.06) ** 2) + ETILT * U * m) + v * hy * 0.026)
    def squint_lash(u, v, f=lash):     # the smiling eye keeps its round top, so the lash line stays (a hair lower)
        x, y = f(u, v)
        return (x, y - eye_ry * 0.03)
    def droop_lash(u, v, f=lash, m=m, ex=ex):
        a = f(u, v); U = u * 1.06
        flat = eye_y + eye_ry * (lid_y + ETILT * U * m) + v * hy * 0.022
        return (a[0], a[1] * 0.85 + flat * 0.15)
    def wide_lash(u, v, f=lash):
        x, y = f(u, v, kx=1 + 0.08 * wide_k, ky=1 + 0.12 * wide_k)
        return (x, y + eye_ry * 0.03 * wide_k)
    shape_keys(o, place, {f'eyeBlink{side}': closed_lash, f'eyeSquint{side}': squint_lash, f'eyeWide{side}': wide_lash, f'eyeDroop{side}': droop_lash})
    rigid(o, 'Head')
    # ------------------------------------------------------------ brows
    santa = GV('santa', False)
    bt, ba, bl, bn, bi = GV('browThick', 0.024), GV('browArch', 0.05), GV('browLift', 1.36), GV('browLen', 0.88), GV('browTilt', 0.0)
    bk = GV('browK', 1.0)
    if santa: bt, ba, bl, bn = 0.062, 0.09, 1.62, 1.2
    def brow(u, v, inner=0.0, outer=0.0, lift_all=0.0, ex=ex, m=m):
        toward_in = max(0.0, -u * m); toward_out = max(0.0, u * m)
        x = ex + u * FU * 0.185 * GV('eyeSize', 1.0) * bn
        y = eye_y + eye_ry * bl * max(0.82, ETOP) + hy * ba * (1 - u * u) + v * hy * bt * (1 - 0.4 * u * u) * (1 + 0.16 * math.sin(u * 14) if santa else 1)
        return (x, y + hy * (bi * (-u * m) + bk * (inner * toward_in + outer * toward_out + lift_all)))
    o, place = decal(f'{side}Brow', mat('brow', COL.get('brow', COL.get('hair', '#5a3b25')), 0.7), ex, eye_y, 0, 0, 0.006 * H, rings=3, shape=brow)
    shape_keys(o, place, {'browInnerUp': lambda u, v, f=brow: f(u, v, inner=0.16, lift_all=0.03),
                          f'browDown{side}': lambda u, v, f=brow: f(u, v, inner=-0.05, lift_all=-0.03),     # v3: concentrating, never cross
                          f'browOuterUp{side}': lambda u, v, f=brow: f(u, v, outer=0.13),
                          f'eyeWide{side}': lambda u, v, f=brow: f(u, v, lift_all=0.06)})     # the brow gives way to the wide eye
    rigid(o, 'Head')
    # ------------------------------------------------------------ cheeks
    cheek_y = fy(GV('cheekY', -0.38)); CKX = GV('cheekX', 0.60); CKK = GV('cheekK', 1.0); ck2 = GV('cheekK2', 1.0)
    ckx = m * hx * HW(GV('cheekY', -0.38)) * CKX
    o, place = decal(f'{side}Cheek', mat('cheek', COL.get('cheek', '#ff9d9d'), 0.9), ckx, cheek_y, FU * 0.13 * CKK, hy * 0.085 * CKK, 0.0012 * H)
    shape_keys(o, place, {f'cheekSquint{side}': lambda u, v, ckx=ckx: (ckx + u * FU * 0.14 * CKK, cheek_y + hy * 0.05 * ck2 + v * hy * 0.10 * CKK),
                          'cheekBlush': lambda u, v, ckx=ckx: (ckx + u * FU * 0.13 * CKK * 1.45, cheek_y + v * hy * 0.085 * CKK * 1.45)})
    if PUFF:
        k = o.shape_key_add(name='cheekPuff', from_mix=False); base_ = o.data.shape_keys.key_blocks['Basis']
        for i, p_ in enumerate(base_.data):
            x, y, z = C(p_.co); k.data[i].co = p_.co + B((x / hx * PUFF * 0.4 * puff_w(x, y), 0, PUFF * min(1.0, puff_w(x, y))))
        k.value = 0.0
    rigid(o, 'Head')

# ---------------------------------------------------------------- nose
bm = bmesh.new()
ny_ = fy(GV('noseY', -0.30))
nk = GV('noseK', 1.0)
if GV('santa', False): nr = (FU * 0.14, hy * 0.115, 0.034 * H); push = -0.002 * H
else: nr = (FU * 0.065 * nk * GV('noseW', 1.0), hy * 0.058 * nk * GV('noseH', 1.0), 0.016 * H * nk * GV('noseD', 1.0)); push = -0.006 * H
add_ellipsoid(bm, (0, ny_, surface_z(0, ny_, push)), nr, seg=24, rings=14)
rigid(new_object('nose', bm, mat('noseSkin', SPEC['colors'].get('noseSkin', COL['skin']))), 'Head')

# ---------------------------------------------------------------- mouth
mouth_y = fy(GV('mouthY', -0.53))
mw = FU * 0.23 * GV('mouthK', 1.0)
thin = hy * 0.016 * GV('lipThin', 1.0)
# corner rise in head half-heights; kept well under the mouth half-width, or the smile turns into a tall U reaching the nose
rest_l, rest_r = 0.62 * GV('restSmileL', GV('restSmile', 0.05)), 0.62 * GV('restSmileR', GV('restSmile', 0.05))
open_t, open_b = GV('restOpen', [0.0, 0.0])

def mouth(width=1.0, top=0.0, bottom=0.0, corner_l=None, corner_r=None, inner=1.0):
    corner_l = rest_l if corner_l is None else corner_l
    corner_r = rest_r if corner_r is None else corner_r
    def f(u, v):
        x = u * mw * width * inner * 0.94
        corner = corner_l if u > 0 else corner_r     # +x is the character's left
        base = mouth_y + hy * corner * (u * u)
        edge = max(0.0, 1 - u * u * 0.85)
        half = (thin + hy * (top if v >= 0 else bottom) * edge) * inner
        return (x, base + v * half * max(1 - u * u, 0.02) ** -0.22)     # fuller ends: no thin strands at the corners
    return f
smk, smo = GV('smileK', 1.0), GV('smileOpen', 0.0)
# name: (width, top, bottom, left corner, right corner)
MOUTH = {'jawOpen': (0.86, 0.012, 0.17, 0.04, 0.04), 'viseme_aa': (0.92, 0.04, 0.14, 0.04, 0.04), 'viseme_E': (1.14, 0.03, 0.07, 0.07, 0.07),
         'viseme_I': (1.20, 0.015, 0.045, 0.08, 0.08), 'viseme_O': (0.55, 0.075, 0.12, 0.0, 0.0), 'viseme_U': (0.40, 0.045, 0.07, 0.0, 0.0),
         'viseme_PP': (0.82, 0.0, 0.0, 0.01, 0.01), 'viseme_FF': (0.90, 0.015, 0.025, 0.03, 0.03), 'viseme_TH': (0.90, 0.02, 0.055, 0.03, 0.03),
         'viseme_kk': (0.90, 0.025, 0.065, 0.04, 0.04), 'viseme_nn': (0.85, 0.01, 0.04, 0.04, 0.04),
         # the engine adds the left and right smile shapes, so each carries half of the widening and most of its own corner
         'mouthSmileLeft': (1 + 0.075 * smk, open_t, open_b + 0.018 + smo * 0.55, rest_l + 0.095 * smk, rest_r + 0.030 * smk),
         'mouthSmileRight': (1 + 0.075 * smk, open_t, open_b + 0.018 + smo * 0.55, rest_l + 0.030 * smk, rest_r + 0.095 * smk),
         'mouthFrownLeft': (0.92, 0.0, 0.0, -0.11, 0.05), 'mouthFrownRight': (0.92, 0.0, 0.0, 0.05, -0.11),
         # PLAN-B 2.1.3: open D smile, laugh, round "oh!", small pressed smile, tongue out (corners kept lower than the plan's
         # 0.20-0.22 so the mouth stays a wide D, not a tall U reaching the nose)
         # v3: smaller open shapes (a soft D, a round little "oh"), no teeth on anyone
         'mouthGrin': (1.14, 0.015, 0.13, 0.13, 0.13), 'mouthLaugh': (1.18, 0.03, 0.18, 0.15, 0.15), 'mouthWow': (0.52, 0.075, 0.13, 0.02, 0.02),
         'mouthPress': (0.70, 0.0, 0.0, 0.07, 0.07), 'tongueOut': (0.92, 0.01, 0.05, 0.04, 0.04),
         # ep 65: a closed little "o" and the five visemes the ep 57 face did not have
         'mouthPucker': (0.56, 0.020, 0.026, 0.0, 0.0), 'viseme_sil': (1.002, open_t, open_b, rest_l, rest_r),
         'viseme_DD': (0.90, 0.022, 0.052, 0.035, 0.035), 'viseme_CH': (0.66, 0.050, 0.075, 0.01, 0.01),
         'viseme_SS': (1.10, 0.018, 0.030, 0.06, 0.06), 'viseme_RR': (0.66, 0.035, 0.065, 0.01, 0.01)}
BASE = (1.0, open_t, open_b, rest_l, rest_r)
for part, material, inner, lift in [('lips', mat('lips', COL.get('lips', '#b4534f'), 0.45), 1.0, 0.0046),
                                    ('inside', mat('mouthInside', '#5c1f24', 0.9), 0.80, 0.0068)]:
    o, place = decal('mouth_' + part, material, 0, mouth_y, 0, 0, lift * H, rings=6, shape=mouth(*BASE, inner=inner))
    keys = {n: mouth(*p, inner=inner) for n, p in MOUTH.items()}
    if part == 'inside': keys['mouthPucker'] = mouth(0.42, 0.0, 0.0, 0.0, 0.0, inner=inner)     # lips stay shut
    shape_keys(o, place, keys)
    rigid(o, 'Head')

def tongue(open_):     # linear in the opening, so added morphs never push it outside the lips; flat when closed
    def f(u, v):
        o_ = max(open_, 0.012)     # never zero area: degenerate faces export broken morph normals (speckle)
        return (u * mw * 0.42, mouth_y - hy * open_ * 0.48 + v * hy * o_ * 0.26)
    return f
o, place = decal('mouth_tongue', mat('tongue', '#e8747c', 0.6), 0, mouth_y, 0, 0, 0.0090 * H, rings=4, shape=tongue(open_b * 0.7))
tkeys = {n: tongue(MOUTH[n][2]) for n in MOUTH}
tkeys['mouthPucker'] = tongue(0.0)
tkeys['tongueOut'] = lambda u, v: (u * mw * 0.30, mouth_y - hy * 0.055 + v * hy * 0.050)     # tip just below the lower lip
shape_keys(o, place, tkeys)
rigid(o, 'Head')

def teeth_shape(p, x0, x1, deep):
    """upper teeth between x0..x1 (share of the mouth width), hanging from the inner upper lip; their height is linear
    in the opening (flat, so invisible, when the mouth is closed), so added morphs stay between the lips"""
    width, top, bottom, cl, cr = p
    def f(u, v):
        r = math.hypot(u, v)
        if r > 1e-9:
            k = (abs(u / r) ** 6 + abs(v / r) ** 6) ** (-1 / 6.0); u, v = u * k, v * k   # rounded square
        X = (x0 + x1) / 2 + u * (x1 - x0) / 2
        x = X * mw * width * 0.80
        base = mouth_y + hy * (cl if X > 0 else cr) * X * X
        edge = max(0.0, 1 - X * X * 0.85)
        yt = base + (thin + hy * top * edge) * 0.80
        return (x, yt - (1 - v) / 2 * deep * hy * max(top + bottom, 0.012) * edge * 0.80)
    return f
teeth = GV('teeth', 'none')
TEETH = {'row': [(-0.72, 0.72, 0.38)], 'small': [(-0.55, 0.55, 0.32)], 'gap': [(-0.70, -0.10, 0.40), (0.14, 0.70, 0.40)], 'two': [(-0.25, -0.015, 0.52), (0.015, 0.25, 0.52)], 'none': []}[teeth]
for k, (x0, x1, deep) in enumerate(TEETH):
    o, place = decal(f'mouth_tooth{k}', mat('teeth', '#fbf8f2', 0.4), 0, mouth_y, 0, 0, 0.0110 * H, rings=4, seg=32, shape=teeth_shape(BASE, x0, x1, deep))
    shape_keys(o, place, {n: teeth_shape(p, x0, x1, deep) for n, p in MOUTH.items()})
    rigid(o, 'Head')

# ---------------------------------------------------------------- small marks
def hx_(c): return '#%02x%02x%02x' % tuple(int(round(max(0, min(1, v)) * 255)) for v in c)
SKS = hexs(COL['skin']); CKS = hexs(COL.get('cheek', '#ff9d9d'))
for k, (dx, dy, r) in enumerate(GV('dimples', [])):
    x0, y0 = dx * hx, fy(dy)
    def dimple(u, v, x0=x0, y0=y0, r=r, sg=1 if dx > 0 else -1):   # a small soft crescent beside the mouth
        return (x0 + u * FU * r * 0.45 + sg * FU * r * 0.55 * (1 - v * v), y0 + v * hy * r * 1.7)
    o, _ = decal(f'dimple{k}', mat('dimple', hx_(SKS * 0.78), 0.8), x0, y0, 0, 0, 0.0013 * H, rings=2, seg=20, shape=dimple); rigid(o, 'Head')
if GV('mole', None):
    mx_, my_, r = SPEC['mole']
    o, _ = decal('mole', mat('mole', '#5a3426', 0.7), mx_ * hx, fy(my_), FU * r, hy * r, 0.0016 * H, rings=3, seg=20); rigid(o, 'Head')
if GV('crinkle', 0):
    for side, m in SIDES.items():
        for k, (ang, dy) in enumerate(((20, 0.35), (-16, -0.30))):
            cx_, cy_ = m * (eye_dx + eye_rx * 1.62), eye_y + eye_ry * dy
            def arc(u, v, cx_=cx_, cy_=cy_, ang=ang, m=m):
                L = eye_rx * 0.38 * SPEC['crinkle']
                return (cx_ + m * u * L, cy_ + u * L * math.tan(math.radians(ang)) + v * hy * 0.008 * (1 - u * u) + hy * 0.012 * (1 - u * u))
            o, _ = decal(f'{side}crinkle{k}', mat('crinkle', hx_(mixc(SKS, CKS, 0.3) * 0.82), 0.8), cx_, cy_, 0, 0, 0.0016 * H, rings=2, seg=24, shape=arc)
            rigid(o, 'Head')
AK = GV('appleCheeks', 0.0)
if AK:
    for side, m in SIDES.items():
        u_ = GV('appleY', -0.31); x = m * hx * HW(u_) * 0.52; y = fy(u_)
        bm = bmesh.new(); add_ellipsoid(bm, (x, y, surface_z(x, y, -hz * 0.095 * AK)), (FU * 0.17 * AK, hy * 0.11 * AK, hz * 0.09 * AK), seg=24, rings=14)
        rigid(new_object(f'{side}apple', bm, mat('appleCheek', hx_(mixc(SKS, CKS, 0.58)), 0.6)), 'Head')
FR = SPEC.get('freckleDots', [])
for k, (dx, dy, r) in enumerate(FR):
    x0, y0 = dx * hx * HW(dy), fy(dy)
    # v3: warm, light freckles (a blush tint, smaller) so they read as freckles, never as spots
    o, _ = decal(f'freckle{k}', mat('freckle', hx_(mixc(SKS, CKS, 0.35) * np.array([0.90, 0.82, 0.76])), 0.8), x0, y0, hy * r * 0.8, hy * r * 0.68, 0.0018 * H, rings=2, seg=12); rigid(o, 'Head')

if PUFF:     # the skin bulges with the cheek decals
    head.shape_key_add(name='Basis', from_mix=False)
    k = head.shape_key_add(name='cheekPuff', from_mix=False)
    for i, v in enumerate(head.data.vertices):
        x, y, z = C(v.co)
        w = puff_w(x, y) * sm01((z - head_c[2]) / (hz * 0.35))
        k.data[i].co = v.co + B((x / hx * PUFF * 0.4 * w, 0, PUFF * min(1.0, w)))
    k.value = 0.0
