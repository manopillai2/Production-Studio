# Ep 55 v2 wardrobe, hair, beards, hats and veil. exec'd by build_cast.py after the body and face; shares its globals.
# Frame: Blender Z up, the face looks toward -Y, character left = +X. Lengths are shares of H (body height) or of hs
# (eye line to top of skull), so the same code fits a 4 year old and a grown man. Everything built round the head is
# weighted to Head, so the later head scale carries it.
K = spec["kings"]
who = K["who"]
H = height
RNG = random.Random(spec.get("seed", 7))

hipz, neckz = bone_head("Hips").z, bone_head("Neck").z
spz, s1z, s2z = bone_head("Spine").z, bone_head("Spine1").z, bone_head("Spine2").z
kneez, anklez = bone_head("LeftLeg").z, bone_head("LeftFoot").z
wristx = abs(bone_head("LeftHand").x)
shx = abs(bone_head("LeftArm").x)

top_z = max(verts[i].z for i in head_verts)
hs = top_z - eye_l.z
front_y = min(verts[i].y for i in head_verts if verts[i].z > eye_l.z)
back_y = max(verts[i].y for i in head_verts if verts[i].z > eye_l.z)
hyc = (front_y + back_y) / 2
hdx = max(abs(verts[i].x) for i in head_verts if eye_l.z - 0.2 * hs < verts[i].z < eye_l.z + 0.5 * hs and abs(verts[i].y - hyc) < 0.35 * hs)
hdy = (back_y - front_y) / 2
chin_z = min(verts[i].z for i in head_verts if abs(verts[i].x) < 0.015 * H and verts[i].y < eye_l.y + 0.035 * H and share(i, "Head") > 0.6)
C_HEAD = Vector((0, hyc, eye_l.z))

polys = [list(p.vertices) for p in base.data.polygons]
head_tree = BVHTree.FromPolygons(verts, [f for f in polys if all(share(i, "Head", "Neck") > 0.55 for i in f)])
body_tree = BVHTree.FromPolygons(verts, [f for f in polys if not any(share(i, "ForeArm", "Hand") > 0.3 or share(i, "Arm") > 0.6 for i in f)])
all_tree = BVHTree.FromPolygons(verts, polys)

arm_share = [share(i, "ForeArm", "Hand") + sum(x for k, x in weights[i].items() if k in ("LeftArm", "RightArm")) for i in range(len(verts))]
torso_ids = [i for i in range(len(verts)) if arm_share[i] < 0.3 and share(i, "Head") < 0.3]


def smooth01(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def mat(name, colour, rough=0.85, kind="weave", sheen=0.35, sheen_colour="#ffffff", image=None):
    return material(name, colour, rough=rough, kind=kind, sheen=sheen, sheen_colour=sheen_colour, colour_image=image)


def dirv(a):
    """angle round the body: 0 = front, pi/2 = the character's left"""
    return Vector((math.sin(a), -math.cos(a), 0))


def reweigh(o, w):
    for g in list(o.vertex_groups):
        o.vertex_groups.remove(g)
    ids_ = list(range(len(o.data.vertices)))
    for b, x in w.items():
        o.vertex_groups.new(name=b).add(ids_, x, "REPLACE")


def mesh(name, pos, faces, material_, skin, uvs=None, thick=0.0):
    o = make_object(name, pos, faces, material_, skin, uvs=uvs)
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(o.data)
    bm.free()
    if thick:
        for m_ in list(o.modifiers):
            o.modifiers.remove(m_)
        bpy.context.view_layer.objects.active = o
        sol = o.modifiers.new("sol", "SOLIDIFY")
        sol.thickness = thick
        sol.offset = 0
        bpy.ops.object.modifier_apply(modifier=sol.name)
        md = o.modifiers.new("Armature", "ARMATURE")
        md.object = rig
        for p_ in o.data.polygons:
            p_.use_smooth = True
    o.data.materials[0].use_backface_culling = False
    return o


def grid(name, rows, material_, wfn, closed, uvf=None, thick=0.0):
    """rows: lists of points (same length). closed: the columns wrap."""
    n = len(rows[0])
    pos = [p for r in rows for p in r]
    faces = []
    for j in range(len(rows) - 1):
        for i in range(n if closed else n - 1):
            a, b = j * n + i, j * n + (i + 1) % n
            faces.append([a, a + n, b + n, b])
    uvs = [uvf(j, i) for j in range(len(rows)) for i in range(n)] if uvf else None
    return mesh(name, pos, faces, material_, [wfn(p) for p in pos], uvs=uvs, thick=thick)


# ---------------------------------------------------------------- weights
def body_w(p):
    """anything that hangs from the body: spine above the waist, hips and both legs below"""
    if p.z > hipz + 0.04 * H:
        keys_ = [(hipz + 0.04 * H, "Hips"), (spz + 0.02 * H, "Spine"), (s1z, "Spine1"), (s2z + 0.02 * H, "Spine2")]
        for (z0, a), (z1, b) in zip(keys_, keys_[1:]):
            if p.z <= z1:
                t = smooth01((p.z - z0) / max(1e-4, z1 - z0))
                return {a: 1 - t, b: t} if a != b else {a: 1.0}
        return {"Spine2": 1.0}
    s = smooth01((hipz + 0.035 * H - p.z) / (0.13 * H))
    wl = smooth01(0.5 + p.x / (0.11 * H))
    k = smooth01((kneez + 0.05 * H - p.z) / (0.10 * H))
    if who in ("tobi", "lila"):  # short skirts swing with the thighs only, and only partly: they never fold round a shin
        k = 0.0
        s *= 0.7
    else:  # long robes take only a little of the shins, or a kneel drags the hem back into a flat flap
        k *= 0.5
    out = {"Hips": 1 - s, "LeftUpLeg": s * wl * (1 - k), "LeftLeg": s * wl * k, "RightUpLeg": s * (1 - wl) * (1 - k), "RightLeg": s * (1 - wl) * k}
    return {b: x for b, x in out.items() if x > 0.001} or {"Hips": 1.0}


near_tree = KDTree(len(verts))
for i in range(len(verts)):
    near_tree.insert(verts[i], i)
near_tree.balance()


def drape_w(p):
    """capes and veils: the nearest skin, but arms never carry them"""
    if p.z < hipz + 0.04 * H:
        return body_w(p)
    if p.z > neckz + 0.03 * H:
        return {"Head": 1.0}
    w = weights[near_tree.find(p)[1]]
    out = {}
    for b, x in w.items():
        if "Hand" in b:
            continue
        if b in ("LeftArm", "RightArm"):  # the cape goes most of the way with the upper arm, or the sleeve comes through it
            out[b] = out.get(b, 0) + x * 0.75
            out["Spine2"] = out.get("Spine2", 0) + x * 0.25
            continue
        nb = "Spine2" if "ForeArm" in b else b
        out[nb] = out.get(nb, 0) + x
    return out or {"Spine2": 1.0}


# ---------------------------------------------------------------- the body in cross-section
def support(z, band=0.022):
    pts = [verts[i] for i in torso_ids if abs(verts[i].z - z) < band * H]
    if not pts:
        pts = [verts[i] for i in torso_ids if abs(verts[i].z - z) < band * H * 3]
    cy = (min(p.y for p in pts) + max(p.y for p in pts)) / 2
    cx = 0.0
    hx_ = max(abs(p.x - cx) for p in pts)
    hy_f = cy - min(p.y for p in pts)
    hy_b = max(p.y for p in pts) - cy
    return cy, hx_, hy_f, hy_b


def ring_r(hx_, hyf, hyb, a):
    """a super-ellipse through the widest points"""
    s, c = math.sin(a), math.cos(a)
    hy_ = hyf if c > 0 else hyb
    n = 2.35
    return (abs(s / hx_) ** n + abs(c / hy_) ** n) ** (-1 / n)


# ---------------------------------------------------------------- upper body
def upper(colour_mat, name="tunic_top", thick=0.0085, flare=0.010, plain=False, belly=0.0, sleeve=1.0, smooth=16):
    sx = shx + (wristx - shx) * sleeve + 0.004

    def keep(i):
        return (share(i, "Hips", "Spine", "Shoulder", "Arm", "Neck") > 0.5 and share(i, "Hand") < 0.5 and share(i, "Head") < 0.4
                and hipz - 0.02 * H < verts[i].z < neckz + 0.008 * H and abs(verts[i].x) < sx)

    def extra(i):
        p = verts[i]
        e = 0.0
        if arm_share[i] > 0.4:  # sleeves widen toward the wrist
            e += flare * 0.3 * H * smooth01((abs(p.x) - (shx + (wristx - shx) * 0.45)) / max(0.02, (wristx - shx) * 0.55))
            near = shx + (wristx - shx) * 0.72  # the sleeve closes onto the wrist, so the cuff trim is no loose ring
            e -= (e + (thick - 0.0028) * H) * smooth01((abs(p.x) - near) / max(0.02, sx - near - 0.012))
        if belly:
            e += belly * math.exp(-((p.z - hipz - 0.09 * H) / (0.08 * H)) ** 2) * max(0.0, -normals[i].y * 0.9 + 0.1)
        return e

    obj, loops, cov = garment(name, keep, colour_mat, thick * H, smooth=smooth, extra=extra)
    if plain:
        plain_front(obj, hipz, neckz - 0.035 * H)
    fit_to(obj)
    return obj, loops, cov


OUTER = {}


def fit_to(obj):
    """rays onto what is already worn: sashes, the robe waist and capes sit on the cloth, never float or sink"""
    me = obj.data
    pts = [v.co.copy() for v in me.vertices]
    names = {g.index: g.name for g in obj.vertex_groups}
    arm = [sum(g.weight for g in v.groups if "Arm" in names[g.group] or "Hand" in names[g.group]) for v in me.vertices]
    bpolys = [list(p.vertices) for p in me.polygons]
    OUTER["trunk"] = BVHTree.FromPolygons(pts, [f for f in bpolys if all(arm[i] < 0.35 for i in f)])
    n0 = len(verts)
    OUTER["all"] = BVHTree.FromPolygons(verts + pts, polys + [[i + n0 for i in f] for f in bpolys])


def outer_r(z, a, cy):
    """how far out the worn cloth is at height z and angle a, or None"""
    d = dirv(a)
    c = Vector((0, cy, z))
    hit = OUTER["trunk"].ray_cast(c + d * 1.0, -d)[0]
    return None if hit is None else (hit - c).dot(d)


def stripes(obj, period):
    """vertical stripes of one width round the body and round each sleeve"""
    me = obj.data
    layer = me.uv_layers.active
    cy = support(hipz + 0.15 * H)[0]
    for poly in me.polygons:
        c = poly.center
        arm = abs(c.x) > shx * 1.05
        us = []
        for li in poly.loop_indices:
            p = me.vertices[me.loops[li].vertex_index].co
            if arm:
                sg = 1 if c.x > 0 else -1
                o_ = bone_head(("Left" if sg > 0 else "Right") + "Arm")
                ax = Vector((sg * 0.615, 0, -0.788))
                q = p - o_
                q = q - ax * q.dot(ax)
                ang = math.atan2(q.y, q.dot(Vector((sg * 0.788, 0, 0.615))))
                us.append([ang, 0.035 * H, p.z])
            else:
                us.append([math.atan2(p.x, -(p.y - cy)), ring_r(*support(min(max(p.z, hipz), neckz - 0.03 * H))[1:], 0.9), p.z])
        a0 = us[0][0]
        for (ang, r, z), li in zip(us, poly.loop_indices):
            ang = a0 + ((ang - a0 + math.pi) % (2 * math.pi) - math.pi)
            turns = max(1, round(2 * math.pi * r / period))
            layer.data[li].uv = (turns * ang / (2 * math.pi), z / period)


def cuffs(loops, material_, r=0.006):
    for loop in loops:
        pts = [p for p, _ in loop]
        c = sum(pts, Vector()) / len(pts)
        if abs(c.x) > wristx * 0.6:
            tube("cuff", pts, [w for _, w in loop], r * 0.55 * H, material_)


def collar(loops, material_, r=0.006):
    for loop in loops:
        pts = [p for p, _ in loop]
        c = sum(pts, Vector()) / len(pts)
        if abs(c.x) < wristx * 0.4 and c.z > neckz - 0.07 * H:
            tube("collar", pts, [w for _, w in loop], r * H, material_)


class Robe:
    """from the waist down to the hem; every band and panel reuses its surface so it never cuts through it"""

    def __init__(self, hem_z, flare, ease=0.016, folds=0.035, waist=None, n=72, rows=22, belly=0.0):
        self.z0 = waist if waist is not None else hipz + 0.085 * H
        self.z1 = hem_z
        self.n = n
        self.folds = folds
        self.zs = [self.z0 + (self.z1 - self.z0) * j / rows for j in range(rows + 1)]
        self.rows = []
        prev = None
        hip_c = support(hipz)
        for j, z in enumerate(self.zs):
            t = j / rows
            cy, hx_, hf, hb = support(max(z, kneez * 0.55)) if z > kneez * 0.55 else support(kneez * 0.55)
            e = ease * H + (belly * math.exp(-((z - hipz - 0.08 * H) / (0.07 * H)) ** 2))
            hx_, hf, hb = hx_ + e, hf + e, hb + e
            cur = [hx_, hf, hb]
            fl = 1 + (flare - 1) * t
            tgt = [(hip_c[1] + ease * H) * fl, (hip_c[2] + ease * H) * (1 + (flare - 1) * 0.7 * t), (hip_c[3] + ease * H) * (1 + (flare - 1) * 0.7 * t)]
            if z < hipz:
                cur = [max(cur[k], tgt[k]) for k in range(3)]
                if prev:
                    cur = [max(cur[k], prev[k]) for k in range(3)]
            prev = cur
            cyj = cy * (1 - t) + hip_c[0] * t if z < hipz else cy
            self.rows.append((z, cyj, cur, t))
        self.tight = {}
        for j, (z, cy, _, t) in enumerate(self.rows):
            if z > hipz + 0.005 * H:  # above the hips the skirt is as close as the top it starts from
                self.tight[j] = [outer_r(z, -math.pi + 2 * math.pi * i / 72, cy) for i in range(72)]

    def point(self, j, a, lift=0.0):
        z, cy, (hx_, hf, hb), t = self.rows[j]
        r = ring_r(hx_, hf, hb, a)
        if j in self.tight:
            x = ((a + math.pi) % (2 * math.pi)) / (2 * math.pi) * 72
            i0 = int(x) % 72
            v0, v1 = self.tight[j][i0], self.tight[j][(i0 + 1) % 72]
            if v0 is not None and v1 is not None:
                on_cloth = v0 + (v1 - v0) * (x - int(x)) + 0.004 * H
                k = smooth01((z - hipz) / max(0.01, self.z0 - hipz))
                r = max(on_cloth, r + (on_cloth - r) * k)
        r = r * (1 + self.folds * t * math.sin(a * 13) + self.folds * 0.45 * t * math.sin(a * 7 + 1.7)) + lift
        return Vector((0, cy, z)) + dirv(a) * r

    def at(self, z, a, lift=0.0):
        zs = self.zs
        z = max(self.z1, min(self.z0, z))
        for j in range(len(zs) - 1):
            if zs[j] >= z >= zs[j + 1]:
                f = (zs[j] - z) / max(1e-6, zs[j] - zs[j + 1])
                return self.point(j, a, lift).lerp(self.point(j + 1, a, lift), f)
        return self.point(len(zs) - 1, a, lift)

    def sheet(self, name, material_, zt=None, zb=None, lift=0.0, a0=-math.pi, a1=math.pi, na=None, nj=None, uv_period=None):
        zt = self.z0 if zt is None else zt
        zb = self.z1 if zb is None else zb
        full = abs(a1 - a0 - 2 * math.pi) < 1e-4
        na = na or max(3, int(self.n * (a1 - a0) / (2 * math.pi)))
        nj = nj or max(2, int(len(self.zs) * (zt - zb) / max(1e-4, self.z0 - self.z1)))
        cols = na if full else na + 1
        if uv_period:  # a seam column, so the stripes never smear
            cols, full_ = na + 1, False
        else:
            full_ = full
        rows_ = [[self.at(zt + (zb - zt) * j / nj, a0 + (a1 - a0) * i / na, lift * H) for i in range(cols)] for j in range(nj + 1)]
        uvf = None
        if uv_period:
            turns = max(1, round(2 * math.pi * ring_r(*self.rows[len(self.rows) // 2][2], 1.2) / uv_period))
            uvf = lambda j, i: (turns * i / na, 1 - j / nj)
        return grid(name, rows_, material_, body_w, full_, uvf=uvf)

    def make(self, material_, name="robe", uv_period=None):
        return self.sheet(name, material_, uv_period=uv_period)

    def band(self, name, material_, z, h, lift=0.0035):
        return self.sheet(name, material_, zt=z + h / 2, zb=z - h / 2, lift=lift, nj=2)

    def panel(self, name, material_, half_w, lift=0.004, zb=None):
        a = half_w / max(0.05, self.rows[0][2][0])
        return self.sheet(name, material_, lift=lift, a0=-a, a1=a, na=8, zb=zb)

    def hem_pts(self, lift=0.0):
        return [self.point(len(self.zs) - 1, -math.pi + 2 * math.pi * i / 72, lift) for i in range(72)]


def sash(material_, z, h, grow=0.004, name="sash"):
    rows_ = []
    for zz in (z + h / 2, z, z - h / 2):
        cy, hx_, hf, hb = support(zz, 0.016)
        row = []
        for i in range(72):
            a = 2 * math.pi * i / 72
            r = outer_r(zz, a, cy)
            r = ring_r(hx_ + 0.012 * H, hf + 0.012 * H, hb + 0.012 * H, a) if r is None else r
            row.append(r)
        for _ in range(3):
            row = [max(row[i], (row[i - 1] + row[(i + 1) % 72]) / 2) for i in range(72)]
        rows_.append([Vector((0, cy, zz)) + dirv(2 * math.pi * i / 72) * (row[i] + grow * H) for i in range(72)])
    grid(name, rows_, material_, body_w, True, thick=0.003 * H)
    return rows_[1][0]


def drape(name, material_, zs, a0, a1, off, na=48, thick=0.004, tree=None, floor_r=None, monotone=True, wfn=None):
    """a cloth hanging over the body: rays from outside find the surface at every height and angle"""
    tree = tree or OUTER.get("all") or body_tree
    full = abs(a1 - a0 - 2 * math.pi) < 1e-4
    cols = na if full else na + 1
    radii = []
    for j, z in enumerate(zs):
        cy = support(min(max(z, hipz), neckz - 0.02 * H))[0]
        row = []
        for i in range(cols):
            a = a0 + (a1 - a0) * i / na
            d = dirv(a)
            hit = tree.ray_cast(Vector((0, cy, z)) + d * 1.0, -d)[0]
            r = (hit - Vector((0, cy, z))).dot(d) if hit is not None else 0.03 * H
            r += off[j] if isinstance(off, list) else off
            if monotone and radii:
                r = max(r, radii[-1][i])
            row.append(r)
        row = [(row[i - 1] + 2 * row[i] + row[(i + 1) % len(row)]) / 4 if (full or 0 < i < len(row) - 1) else row[i] for i in range(len(row))]
        radii.append(row)
    rows_ = []
    for j, z in enumerate(zs):
        cy = support(min(max(z, hipz), neckz - 0.02 * H))[0]
        rows_.append([Vector((0, cy, z)) + dirv(a0 + (a1 - a0) * i / na) * radii[j][i] for i in range(cols)])
    grid(name, rows_, material_, wfn or drape_w, full, thick=thick * H)
    return rows_


def footwear(colour, sole_colour, closed=True):
    up = mat("shoe_" + colour, colour, rough=0.6, kind="leather", sheen=0.1)
    so = mat("sole_" + sole_colour, sole_colour, rough=0.75, kind="leather", sheen=0.0)
    cov = set()
    for side in ("Left", "Right"):
        foot = [i for i in range(len(verts)) if share(i, side + "Foot", side + "ToeBase") > 0.5 and verts[i].z < anklez * 1.05]
        cx = sum(verts[i].x for i in foot) / len(foot)
        y0, y1 = min(verts[i].y for i in foot), max(verts[i].y for i in foot)
        half = max(abs(verts[i].x - cx) for i in foot)
        if closed:
            hull_part("shoe_" + side, foot, up, side + "Foot", 0.004 * H)
            cov |= set(foot)
        ring = lambda z, g: [Vector((cx + math.cos(a) * (half + g), (y0 + y1) / 2 + math.sin(a) * ((y1 - y0) / 2 + g), z)) for a in [2 * math.pi * k / 28 for k in range(28)]]
        rows_ = [ring(0.001, -0.004 * H), ring(0.001, 0.005 * H), ring(0.011 * H, 0.005 * H), ring(0.011 * H, -0.006 * H), [Vector((cx, (y0 + y1) / 2, 0.011 * H))] * 28]
        grid("sole_" + side, rows_, so, lambda p: {side + "Foot": 1.0}, True)
        if not closed:  # two leather straps over the instep
            for k_, f in enumerate((0.34, 0.66)):
                y = y0 + (y1 - y0) * f
                pts = []
                for q in range(9):
                    x = cx - half * 1.05 + 2.1 * half * q / 8
                    h = all_tree.ray_cast(Vector((x, y, anklez * 1.6)), Vector((0, 0, -1)))[0]
                    pts.append(Vector((x, y, (h.z if h is not None and h.z < anklez * 1.5 else 0.015 * H) + 0.004 * H)))
                tube(side + f"strap{k_}", pts, [{side + "Foot": 1.0}] * 9, 0.0048 * H, up, closed=False, sides=6)
    return cov


def covered_under(z_lo, legs_from=None, arm_to=None):
    """skin hidden by cloth: the torso, the arms to the cuff and the legs down to the hem"""
    arm_to = wristx - 0.022 * H if arm_to is None else arm_to
    out = set()
    for i in range(len(verts)):
        if share(i, "Head") > 0.25 or share(i, "Hand") > 0.35 or verts[i].z > neckz - 0.012 * H:
            continue
        if arm_share[i] > 0.4:
            if abs(verts[i].x) < arm_to:
                out.add(i)
        elif verts[i].z > z_lo:
            out.add(i)
    return out


def legwear(colour, z_lo):
    m_ = mat("legs_" + colour, colour, rough=0.9, kind="weave")
    obj, loops, cov = garment("leggings", lambda i: share(i, "Hips", "UpLeg", "Leg", "Spine") > 0.5 and z_lo < verts[i].z < hipz + 0.03 * H, m_, 0.004 * H, smooth=6)
    return cov


# ---------------------------------------------------------------- head: hair, beards, hats
def surf(origin_dir, inner=None, tree=None):
    c = inner or C_HEAD
    hit = (tree or head_tree).ray_cast(c + origin_dir * 0.6, -origin_dir)[0]
    return hit


def hair_line(a):
    """lowest hair at angle a round the head (heights in hs above the eye line)"""
    a = abs(((a + math.pi) % (2 * math.pi)) - math.pi)
    table = K.get("hairline") or [(0.0, 0.66), (0.6, 0.58), (1.05, 0.34), (1.35, 0.06), (1.75, 0.12), (2.2, -0.35), (math.pi, -0.55)]
    for (a0, v0), (a1, v1) in zip(table, table[1:]):
        if a0 <= a <= a1:
            return eye_l.z + hs * (v0 + (v1 - v0) * (a - a0) / max(1e-4, a1 - a0))
    return eye_l.z + hs * table[-1][1]


def angle_of(p):
    return math.atan2(p.x, -(p.y - hyc))


def dome(name, material_, lo, off, na=64, nk=16, thick=0.0, tree=None, wfn=None, open_top=None):
    """a shell over the skull: lo(a) = rim height at angle a, off(a, t) = distance from the skin (t 0 at the rim, 1 on top)"""
    centre = Vector((0, hyc, eye_l.z - 0.05 * hs))
    tree = tree or head_tree
    cols = []
    for i in range(na):
        a = -math.pi + 2 * math.pi * i / na
        d = dirv(a)

        def hit(phi):
            v = d * math.cos(phi) + Vector((0, 0, math.sin(phi)))
            h = tree.ray_cast(centre + v * 0.6, -v)[0]
            return (h if h is not None else centre + v * hs * 0.6), v
        lo_, hi_ = -1.1, 1.45
        z = lo(a)
        for _ in range(22):
            m_ = (lo_ + hi_) / 2
            if hit(m_)[0].z > z:
                hi_ = m_
            else:
                lo_ = m_
        phi0 = (lo_ + hi_) / 2
        col = []
        for k in range(nk + 1):
            t = k / nk
            phi = phi0 + (math.pi / 2 - 0.02 - phi0) * t
            p, v = hit(phi)
            col.append(p + v * off(a, t))
        cols.append(col)
    for i in range(na):  # even out the dents the ears leave
        for k in range(nk + 1):
            r0 = (cols[i][k] - centre).length
            rn = ((cols[i - 1][k] - centre).length + (cols[(i + 1) % na][k] - centre).length) / 2
            if rn > r0:
                cols[i][k] = centre + (cols[i][k] - centre) * (rn / r0)
    apex = sum((c[-1] for c in cols), Vector()) / na
    apex.z = max(c[-1].z for c in cols) + 0.01 * hs
    pos = [p for c in cols for p in c] + [apex]
    faces = []
    n1 = nk + 1
    for i in range(na):
        j = (i + 1) % na
        for k in range(nk):
            faces.append([i * n1 + k, j * n1 + k, j * n1 + k + 1, i * n1 + k + 1])
        faces.append([i * n1 + nk, j * n1 + nk, len(pos) - 1])
    mesh(name, pos, faces, material_, [(wfn or (lambda p: {"Head": 1.0}))(p) for p in pos], thick=thick)
    return cols


def hair_cap(colour, off=0.05, rough=0.6, name="haircap", fuzz=1400, fuzz_len=0.10):
    """short hair: a close shell over the scalp with fine strands on it"""
    m_ = mat("hair_" + colour, colour, rough=rough, kind="curl", sheen=0.25, sheen_colour="#8a7a70")
    cols = dome(name, m_, hair_line, lambda a, t: hs * off * (0.35 + 0.65 * smooth01(t * 4)), nk=14)
    if fuzz:
        centre = Vector((0, hyc, eye_l.z - 0.05 * hs))
        pts = []
        for _ in range(fuzz):
            c = cols[RNG.randrange(len(cols))]
            k = RNG.randrange(2, len(c) - 1)
            p = c[k].lerp(c[k + 1], RNG.random())
            if p.z < eye_l.z + 0.12 * hs and p.y < hyc + 0.3 * hs:  # no spikes hanging at the sideburns
                continue
            pts.append((p, (p - centre).normalized(), 0))
        strands(name + "_fuzz", pts, lambda p, n: Vector((p.x * 1.5, 0.5 if p.y > hyc - 0.3 * hs else -0.1, -1.0)).normalized(),
                lambda p: hs * fuzz_len * (0.55 if p.z < eye_l.z + 0.2 * hs else 1.0), hs * 0.016, [colour], segments=3, lift=0.18, curl=hs * 0.008, follow=False)
    return cols


def curls(colour, line, count=520, r=0.085, off=0.10, name="curl_hair", top=None):
    m_ = mat("curls_" + colour, colour, rough=0.6, kind="curl", sheen=0.3, sheen_colour="#c0a898")
    centre = Vector((0, hyc, eye_l.z - 0.05 * hs))
    balls = []
    gold = math.pi * (3 - math.sqrt(5))
    for i in range(count * 2):
        dz = 1 - 2 * (i + 0.5) / (count * 2)
        rr = math.sqrt(max(0.0, 1 - dz * dz))
        v = Vector((rr * math.cos(gold * i), rr * math.sin(gold * i), dz))
        h = head_tree.ray_cast(centre + v * 0.6, -v)[0]
        if h is None or h.z < line(angle_of(h)) or (top is not None and h.z > top):
            continue
        balls.append((h + v * hs * off * RNG.uniform(0.3, 0.9), hs * r * RNG.uniform(0.8, 1.2)))
    soft_clumps(name, balls, m_, lambda p: 0.0, voxel=hs * 0.045, fluff=hs * 0.02, shapes=False)


def beard(colour, length, moustache=True, side_up=0.0, fuzz=True, name="beard"):
    """a short soft beard grown from the jaw skin, lips clear; it follows the face shapes"""
    m_ = mat("beard_" + colour, colour, rough=0.75, kind="curl", sheen=0.3, sheen_colour="#c8c0b8")
    mz = mouth.z
    lh = 0.12 * hs      # half height of the lips plus a clear margin
    mw = mouth_w
    soft = bool(spec.get("soft"))
    if soft:  # a short, tidy, cottony beard: less length, a wider mouth window, no spiky strands
        length *= 0.5
        lh = 0.135 * hs

    def amount(p):
        """0 outside, else how deep inside the beard (0..1)"""
        if p.y > hyc + 0.12 * hs or p.z < chin_z - 0.30 * hs:
            return 0.0
        e = math.sqrt((p.x / (mw * 1.35)) ** 2 + ((p.z - mz) / lh) ** 2)
        if e < 1.0:
            return 0.0
        side = smooth01((abs(p.x) - mw * 1.1) / max(0.01, hdx * 0.95 - mw * 1.1))
        line = (mz - lh * 0.95) + side ** 1.3 * (eye_l.z - 0.22 * hs + side_up * hs - (mz - lh * 0.95))
        if p.z > line:
            return 0.0
        return max(0.06, min(1.0, (line - p.z) / (0.22 * hs)) * min(1.0, (e - 1.0) / 0.45))

    amt = {i: amount(verts[i]) for i in head_verts}
    ids = {i for i, a in amt.items() if a > 0}
    faces = [f for f in polys if all(i in ids for i in f)]
    used = sorted({i for f in faces for i in f})
    index = {i: k for k, i in enumerate(used)}
    chin_p = Vector((0, eye_l.y, chin_z))

    def thickness(i):
        p = verts[i]
        low = smooth01((mz - p.z) / max(0.01, mz - chin_z))
        centre = max(0.0, 1 - abs(p.x) / (hdx * 0.9))
        return 0.0012 + amt[i] * (hs * 0.035 + length * low * (0.35 + 0.65 * centre))

    pos = [verts[i] + normals[i] * thickness(i) + Vector((0, 0, -length * 0.55 * amt[i] * smooth01((mz - verts[i].z) / max(0.01, mz - chin_z)))) * 1.0 for i in used]
    edges_ = {}
    for f in faces:
        for k in range(len(f)):
            e = tuple(sorted((index[f[k]], index[f[(k + 1) % len(f)]])))
            edges_[e] = edges_.get(e, 0) + 1
    rim = {}
    for (a, b), c in edges_.items():
        if c == 1:
            rim.setdefault(a, []).append(b)
            rim.setdefault(b, []).append(a)
    for _ in range(5):  # a soft edge, not the steps of the skin mesh
        new_ = {a: pos[a].lerp(sum((pos[b] for b in nb), Vector()) / len(nb), 0.6) for a, nb in rim.items()}
        for a, q in new_.items():
            pos[a] = q
    obj = make_object(name, pos, [[index[i] for i in f] for f in faces], m_, [{"Head": 1.0} if verts[i].z > chin_z - 0.05 * hs else {"Head": 0.7, "Neck": 0.3} for i in used])
    obj.data.materials[0].use_backface_culling = False
    obj.shape_key_add(name="Basis")
    for key in keys[1:]:
        moved = [key_delta(key.name, i) for i in used]
        if max((d.length for d in moved), default=0) < 0.0012:
            continue
        new = obj.shape_key_add(name=key.name, from_mix=False)
        new.value = 0.0
        for k, d in enumerate(moved):
            new.data[k].co = pos[k] + d * 0.9
    if fuzz and not soft:
        inner = [k for k in range(len(used)) if amt[used[k]] > 0.45 and verts[used[k]].z > chin_z + 0.05 * hs]
        pick = [inner[RNG.randrange(len(inner))] for _ in range(1500)]
        strands(name + "_fuzz", [(pos[k], normals[used[k]], used[k]) for k in pick], lambda p, n: Vector((p.x * 0.6, -0.05, -1.0)).normalized(),
                lambda p: hs * 0.07 + length * 0.25, hs * 0.012, [colour], segments=3, lift=0.25, curl=hs * 0.006)
    if soft:
        moustache = False  # a clean upper lip reads younger and keeps the singing mouth clear
    if moustache and soft:
        tree_ = BVHTree.FromPolygons(verts, [list(p.vertices) for p in base.data.polygons])
        balls = []
        for s_ in (1, -1):
            for k in range(11):
                f = k / 10
                x = s_ * (0.05 + 1.1 * f) * mw
                z = mz + lh * (1.18 - 0.5 * f * f)
                r = hs * (0.030 - 0.016 * f)
                hit = tree_.ray_cast(Vector((x, -2, z)), Vector((0, 1, 0)))[0]
                if hit is not None:
                    balls.append((Vector((x, hit.y - r * 0.35, z)), r))
        soft_clumps(name + "_tache", balls, m_, lambda p: 0.55, voxel=hs * 0.02, fluff=hs * 0.004)
    elif moustache:
        def stache(p, n, coarse):
            return abs(p.x) < mw * 1.15 and mz + lh * 0.80 < p.z < mz + lh * 1.6 and n.y < -0.3

        strands(name + "_tache", sample_region(stache, 420), lambda p, n: Vector((1.0 if p.x > 0 else -1.0, 0.0, -0.25 - abs(p.x) * 6)).normalized(),
                lambda p: hs * 0.11 + abs(p.x) * 0.25, hs * 0.018, [colour], segments=4, lift=0.22, curl=hs * 0.004)


def ring_at(z_of_a, gap, n=72, tree=None):
    out = []
    for i in range(n):
        a = -math.pi + 2 * math.pi * i / n
        d = dirv(a)
        z = z_of_a(a)
        h = (tree or head_tree).ray_cast(Vector((0, hyc, z)) + d * 0.6, -d)[0]
        r = (h - Vector((0, hyc, z))).dot(d) if h is not None else hs * 0.55
        out.append((a, r + gap, z))
    rs = [r for _, r, _ in out]
    for _ in range(3):
        rs = [max(rs[i], (rs[i - 1] + rs[(i + 1) % n]) / 2) for i in range(n)]
    return [(a, rs[i], z) for i, (a, _, z) in enumerate(out)]


def rp(a, r, z):
    return Vector((0, hyc, z)) + dirv(a) * r


def skull_gems(pts, material_, r, name):
    for i, p in enumerate(pts):
        ellipsoid(f"{name}{i}", p, (r, r, r), material_, "Head", subdiv=2)


def gem(colour):
    return material("gem_" + colour, colour, rough=0.15, sheen=0.0)


GOLD = lambda: material("crownYellow", "#f2bd2c", rough=0.34, sheen=0.0)


def crown(points=5):
    """an open crown; the rim sits on the forehead about 1 cm clear above the brows"""
    zb = lambda a: eye_l.z + hs * (0.50 + 0.05 * math.cos(a))
    base_ring = ring_at(zb, 0.085 * hs, n=80)
    rmax = max(r for _, r, _ in base_ring)
    h, ph = 0.30 * hs, 0.42 * hs
    rows_ = [[] for _ in range(5)]
    tips = []
    for i, (a, r, z) in enumerate(base_ring):
        w = ((a * points / (2 * math.pi)) + 0.5) % 1.0
        peak = max(0.0, 1 - abs(w - 0.5) * 2) ** 1.25
        top = h + ph * peak
        r1 = r * 0.45 + rmax * 0.55
        for j in range(5):
            t = j / 4
            rows_[j].append(rp(a, r + (r1 * 1.05 - r) * t, z + top * t))
        if abs(w - 0.5) < points / 160:
            tips.append(rows_[4][-1] + Vector((0, 0, 0.03 * hs)))
    g = GOLD()
    grid("hat_crown", rows_, g, lambda p: {"Head": 1.0}, True, thick=0.03 * hs)
    tube("hat_crownrim", [rows_[0][i] for i in range(80)], [{"Head": 1.0}] * 80, 0.035 * hs, g)
    skull_gems(tips, g, 0.06 * hs, "hat_crowntip")
    for i in range(points):
        a = 2 * math.pi * i / points - math.pi + (math.pi / points)
        a = 2 * math.pi * i / points
        k = min(range(80), key=lambda q: abs(((base_ring[q][0] - a + math.pi) % (2 * math.pi)) - math.pi))
        p = rows_[1][k] + dirv(a) * 0.035 * hs
        ellipsoid(f"hat_crowngem{i}", p, (0.062 * hs, 0.062 * hs, 0.075 * hs), gem(("#c8243a", "#2a6fc0")[i % 2]), "Head", subdiv=2)


def dome_crown(velvet_colour):
    zb = lambda a: eye_l.z + hs * (0.49 + 0.05 * math.cos(a))
    vel = mat("crownVelvet", velvet_colour, rough=0.8, kind="weave", sheen=0.5, sheen_colour="#d8a8ff")
    cols = dome("hat_crowndome", vel, zb, lambda a, t: hs * (0.09 + 0.20 * math.sin(math.pi * min(1.0, t * 0.85)) + 0.16 * t + 0.012 * abs(math.sin(a * 4)) * (1 - t)), na=64, nk=18)
    g = GOLD()
    band = [c[0] for c in cols]
    band_up = [c[2] for c in cols]
    centre = Vector((0, hyc, 0))
    out = lambda p, e: p + Vector((p.x, p.y - hyc, 0)).normalized() * e
    grid("hat_crownband", [[out(p, 0.04 * hs) for p in band_up], [out(p, 0.05 * hs) for p in band]], g, lambda p: {"Head": 1.0}, True, thick=0.025 * hs)
    for j in range(4):
        i = int(len(cols) * (j / 4 + 1 / 8))
        pts = [out(p, 0.022 * hs) + Vector((0, 0, 0.012 * hs)) for p in cols[i]]
        tube(f"hat_crownrib{j}", pts, [{"Head": 1.0}] * len(pts), 0.028 * hs, g, closed=False, sides=6)
    top = sum((c[-1] for c in cols), Vector()) / len(cols)
    ellipsoid("hat_crownknob", top + Vector((0, 0, 0.09 * hs)), (0.10 * hs,) * 3, g, "Head")
    ellipsoid("hat_crowntip", top + Vector((0, 0, 0.23 * hs)), (0.045 * hs, 0.045 * hs, 0.09 * hs), g, "Head", subdiv=2)
    for i in range(8):
        k = int(len(cols) * i / 8 + len(cols) / 2) % len(cols)
        a = -math.pi + 2 * math.pi * k / len(cols)
        ellipsoid(f"hat_crowngem{i}", out(cols[k][1], 0.085 * hs), (0.05 * hs, 0.05 * hs, 0.06 * hs), gem(("#c8243a", "#2fb6d8")[i % 2]), "Head", subdiv=2)


def turban():
    teal = mat("turbanTeal", "#0f9a96", rough=0.85, kind="weave", sheen=0.5, sheen_colour="#8ae8e0")
    deep = mat("turbanDeep", "#0c8486", rough=0.85, kind="weave", sheen=0.5, sheen_colour="#8ae8e0")
    white = mat("turbanWhite", "#eeece0", rough=0.85, kind="weave", sheen=0.4)

    def lo(a):
        return eye_l.z + hs * (0.02 + 0.47 * max(0.0, math.cos(a / 2)) ** 3)
    off = lambda a, t: hs * (0.14 + 0.15 * math.sin(math.pi * min(1.0, t * 0.8 + 0.1)) + 0.14 * t)
    cols = dome("hat_turban", teal, lo, off, na=64, nk=18)
    n = len(cols)
    nk = len(cols[0]) - 1
    centre = Vector((0, hyc, eye_l.z - 0.05 * hs))

    def at(i, k):
        k = max(0.0, min(nk - 0.001, k))
        j = int(k)
        p = cols[i % n][j].lerp(cols[i % n][j + 1], k - j)
        return p
    # five wraps crossing over the brow
    for w_, (f0, f1, slant, mm, th) in enumerate(((0.06, 0.04, 0.0, teal, 0.075), (0.20, 0.34, 0.12, white, 0.068), (0.22, 0.36, -0.12, deep, 0.068),
                                                  (0.46, 0.60, 0.10, teal, 0.064), (0.50, 0.62, -0.10, white, 0.052))):
        pts = []
        for i in range(n):
            a = -math.pi + 2 * math.pi * i / n
            f = f0 + (f1 - f0) * (1 - math.cos(a)) / 2 + slant * math.sin(a)
            p = at(i, f * nk)
            pts.append(p + (p - centre).normalized() * 0.012 * hs)
        tube(f"hat_turbanwrap{w_}", pts, [{"Head": 1.0}] * n, th * hs, mm)
    jc = at(n // 2, 0.10 * nk)
    fwd = (jc - centre).normalized()
    jc = jc + fwd * 0.08 * hs
    ellipsoid("hat_turbanjewelrim", jc, (0.12 * hs, 0.05 * hs, 0.14 * hs), GOLD(), "Head")
    ellipsoid("hat_turbanjewel", jc + Vector((0, -0.04 * hs, 0)), (0.075 * hs, 0.045 * hs, 0.095 * hs), gem("#2fb6d8"), "Head")
    for k in range(14):
        f = k / 13
        w = math.sin(math.pi * min(1.0, f * 0.9 + 0.08))
        p = jc + Vector((0.05 * hs * math.sin(f * 2), (-0.06 + 0.22 * f * f) * hs, (0.10 + 0.62 * f) * hs))
        ellipsoid(f"hat_plume{k}", p, (0.028 * hs + 0.075 * hs * w, 0.030 * hs + 0.02 * hs * w, 0.055 * hs), white, "Head", subdiv=2)


def felt_cap():
    red = mat("capRed", "#c92a30", rough=0.95, kind="weave", sheen=0.6, sheen_colour="#ff9090")
    yellow = mat("capYellow", "#f2c230", rough=0.9, kind="knit", sheen=0.4)
    lo = lambda a: eye_l.z + hs * (0.70 - 0.16 * (1 - math.cos(a)) / 2)
    cols = dome("hat_cap", red, lo, lambda a, t: hs * (0.16 + 0.05 * math.sin(math.pi * t) + 0.02 * t), na=48, nk=10)
    band = [c[0] + Vector((c[0].x, c[0].y - hyc, 0)).normalized() * 0.02 * hs for c in cols]
    tube("hat_capband", band, [{"Head": 1.0}] * len(band), 0.06 * hs, yellow)
    top = sum((c[-1] for c in cols), Vector()) / len(cols)
    ellipsoid("hat_capbutton", top + Vector((0, 0, 0.05 * hs)), (0.09 * hs, 0.09 * hs, 0.07 * hs), yellow, "Head")


def veil():
    """over the crown with an open face, falling over the shoulders and back"""
    cloth_ = mat("veilCloth", "#e7eff8", rough=0.9, kind="weave", sheen=0.45)
    edge = mat("veilEdge", "#3f6fc0", rough=0.8, kind="weave", sheen=0.3)
    goldm = GOLD()
    table = [(0.0, 0.74), (0.55, 0.62), (0.95, 0.30), (1.25, -0.10), (1.55, -0.70), (1.9, -0.95), (math.pi, -1.0)]

    def lo(a):
        a = abs(((a + math.pi) % (2 * math.pi)) - math.pi)
        for (a0, v0), (a1, v1) in zip(table, table[1:]):
            if a0 <= a <= a1:
                return eye_l.z + hs * (v0 + (v1 - v0) * (a - a0) / (a1 - a0))
        return eye_l.z - hs
    # over the hair shell: the veil must clear it everywhere
    cols = dome("hat_veil", cloth_, lo, lambda a, t: hs * (0.16 + 0.05 * math.sin(a * 6) * (1 - t)), na=72, nk=18, thick=0.022 * hs)
    n = len(cols)
    face = [cols[i][0] for i in range(n) if abs(-math.pi + 2 * math.pi * i / n) <= 1.62]
    face = [p + Vector((p.x, p.y - hyc, 0)).normalized() * 0.012 * hs for p in face]
    tube("veiledge", face, [{"Head": 1.0}] * len(face), 0.030 * hs, edge, closed=False)
    tube("veiledge_gold", [p + Vector((0, 0, 0.055 * hs)) for p in face[2:-2]], [{"Head": 1.0}] * (len(face) - 4), 0.014 * hs, goldm, closed=False)
    # the fall: from the lower rim of the hood down the back and over the shoulders
    a0, a1 = 1.30, 2 * math.pi - 1.30
    na = 48
    top = []
    for i in range(na + 1):
        a = a0 + (a1 - a0) * i / na
        aa = ((a + math.pi) % (2 * math.pi)) - math.pi
        k = min(range(n), key=lambda q: abs((((-math.pi + 2 * math.pi * q / n) - aa + math.pi) % (2 * math.pi)) - math.pi))
        top.append(cols[k][2])
    zs = [neckz - 0.02 * H, neckz - 0.065 * H, s2z - 0.02 * H, s1z - 0.01 * H]
    rows_ = [top]
    prev = [math.hypot(p.x, p.y - hyc) for p in top]
    for j, z in enumerate(zs):
        row = []
        cy = support(min(max(z, hipz), neckz - 0.02 * H))[0]
        for i in range(na + 1):
            a = a0 + (a1 - a0) * i / na
            d = dirv(a)
            hit = all_tree.ray_cast(Vector((0, cy, z)) + d * 0.9, -d)[0]
            r = (hit - Vector((0, cy, z))).dot(d) if hit is not None else 0.03 * H
            if abs(math.sin(a)) > 0.8:  # over the shoulders, not down the outside of the arms
                r = min(r, shx + 0.02 * H)
            r = max(r + 0.022 * H, prev[i] * (1.0 if j else 0.9))
            r *= 1 + 0.03 * math.sin(a * 9) * j / 3
            prev[i] = r
            row.append(Vector((0, cy, z)) + d * r)
        rows_.append(row)
    grid("veildrape", rows_, cloth_, drape_w, False, thick=0.004 * H)
    tube("veildrape_edge", rows_[-1], [drape_w(p) for p in rows_[-1]], 0.0042 * H, edge, closed=False, sides=6)
    for col in (0, na):
        pts = [r_[col] for r_ in rows_]
        tube(f"veildrape_side{col}", pts, [drape_w(p) for p in pts], 0.0042 * H, edge, closed=False, sides=6)


def pigtails(colour, tie):
    hm = mat("tail_" + colour, colour, rough=0.55, kind="curl", sheen=0.3, sheen_colour="#c0a080")
    rm = mat("tie_" + tie, tie, rough=0.6, kind="weave", sheen=0.4)
    bpy.ops.object.select_all(action="DESELECT")
    bpy.context.view_layer.objects.active = rig
    rig.select_set(True)
    roots = {}
    for side, sg in (("L", 1), ("R", -1)):
        h = head_tree.ray_cast(Vector((sg * 0.6, hyc + 0.25 * hs, eye_l.z + 0.22 * hs)), Vector((-sg, 0, 0)))[0]
        roots[side] = h + Vector((sg * 0.09 * hs, 0, 0))
    bpy.ops.object.mode_set(mode="EDIT")
    MWi = rig.matrix_world.inverted()
    for side, sg in (("L", 1), ("R", -1)):
        eb = rig.data.edit_bones.new("Hair" + side)
        eb.head = MWi @ roots[side]
        eb.tail = MWi @ (roots[side] + Vector((sg * 0.2 * hs, 0, -0.5 * hs)))
        eb.parent = rig.data.edit_bones["Head"]
    bpy.ops.object.mode_set(mode="OBJECT")
    INFO_X["bones"] = ["HairL", "HairR"]
    for side, sg in (("L", 1), ("R", -1)):
        root = roots[side]
        balls = []
        for k in range(26):
            f = k / 25
            c = root + Vector((sg * hs * (0.06 + 0.30 * math.sin(f * 2.2)), hs * 0.05 * math.sin(f * 4), -hs * 0.98 * f))
            balls.append((c, hs * (0.12 + 0.13 * math.sin(math.pi * min(1.0, f * 0.82 + 0.1))) * (1 - 0.5 * max(0.0, f - 0.75) * 4)))
        obj, pos, nrm, near = soft_clumps("pigtail" + side, balls, hm, lambda p: 0.0, voxel=hs * 0.035, fluff=hs * 0.022, shapes=False)
        for g in list(obj.vertex_groups):
            obj.vertex_groups.remove(g)
        obj.vertex_groups.new(name="Hair" + side).add(list(range(len(obj.data.vertices))), 1.0, "REPLACE")
        pick = [RNG.randrange(len(pos)) for _ in range(500)]
        st = strands("pigfuzz" + side, [(pos[i], nrm[i], 0) for i in pick], lambda p, n: Vector((sg * 0.3, 0, -1)).normalized(), lambda p: hs * 0.11, hs * 0.016, [colour], segments=3, lift=0.15, curl=hs * 0.008, follow=False)
        for g in list(st.vertex_groups):
            st.vertex_groups.remove(g)
        st.vertex_groups.new(name="Hair" + side).add(list(range(len(st.data.vertices))), 1.0, "REPLACE")
        tube("tie" + side, [root + Vector((sg * 0.07 * hs, math.cos(a) * 0.14 * hs, math.sin(a) * 0.14 * hs - 0.07 * hs)) for a in [2 * math.pi * k / 20 for k in range(20)]],
             [{"Hair" + side: 1.0}] * 20, 0.05 * hs, rm)


def locks(colour, pts_list, radius, name="lock"):
    """long soft strands of hair as tapering tubes of fused spheres"""
    m_ = mat("locks_" + colour, colour, rough=0.5, kind="curl", sheen=0.3, sheen_colour="#a08060")
    balls = []
    for pts in pts_list:
        path = smooth_path([Vector(p) for p in pts], False, 3)
        for s_, (p0, p1) in enumerate(zip(path, path[1:])):
            along = s_ / max(1, len(path) - 2)
            for k in range(16):
                f = k / 16
                balls.append((p0.lerp(p1, f), radius * (1.0 - 0.45 * along)))
    obj, pos, nrm, near = soft_clumps(name, balls, m_, lambda p: 0.0, voxel=hs * 0.033, fluff=hs * 0.006, shapes=False)


def star(name, material_, x, z, r):
    pts = []
    for k in range(10):
        a = math.pi / 2 + k * math.pi / 5
        rr = r if k % 2 == 0 else r * 0.45
        pts.append((x + math.cos(a) * rr, z + math.sin(a) * rr))
    pos = []
    for px, pz in pts + [(x, z)]:
        h = OUTER["trunk"].ray_cast(Vector((px, -1.0, pz)), Vector((0, 1, 0)))[0]
        pos.append(Vector((px, (h.y if h is not None else -0.1) - 0.006 * H, pz)))
    mesh(name, pos, [[k, (k + 1) % 10, 10] for k in range(10)], material_, [drape_w(p) for p in pos])


# ================================================================ the seven
GOLDTRIM = lambda: mat("trimYellow", "#d9a62e", rough=0.6, kind="weave", sheen=0.4, sheen_colour="#fff0b0")
INFO_X["torsoR"] = max(support(hipz + 0.10 * H)[2], support(hipz + 0.18 * H)[2])


def melchior():
    red = mat("robeRed", "#c22532", rough=0.82, sheen=0.4, sheen_colour="#ff9090")
    cream = mat("frontCream", "#efe2bd", rough=0.85, sheen=0.3)
    goldt = GOLDTRIM()
    top_, loops, cov = upper(red, flare=0.014, belly=0.022 * H, plain=True, smooth=22)
    cuffs(loops, goldt, 0.007)
    rb = Robe(0.028 * H, 1.55, folds=0.045, belly=0.022 * H, waist=hipz + 0.09 * H)
    rb.make(red)
    rb.band("hemgold", goldt, 0.050 * H, 0.030 * H)
    rb.panel("frontcream", cream, 0.040 * H, zb=0.065 * H)
    for sg in (-1, 1):
        a = 0.040 * H / rb.rows[0][2][0]
        rb.sheet(f"edge{sg}", goldt, zb=0.065 * H, lift=0.0065, a0=sg * a - 0.035, a1=sg * a + 0.035, na=3)
    sash(cream, hipz + 0.085 * H, 0.046 * H)
    ermine = mat("ermine", "#f3eee2", rough=0.97, kind="knit", sheen=0.7)
    zs = [neckz + 0.006 * H, neckz - 0.022 * H, neckz - 0.052 * H, neckz - 0.092 * H]
    rows_ = drape("capelet", ermine, zs, -math.pi, math.pi, [0.010 * H, 0.014 * H, 0.016 * H, 0.018 * H], na=64, thick=0.010, monotone=True)
    fleck = mat("fleck", "#3a2b26", rough=0.95, kind=None)
    for i in range(14):
        p = rows_[-1][int(64 * (i + 0.5) / 14) % len(rows_[-1])]
        ellipsoid(f"fleck{i}", p + Vector((p.x, p.y, 0)).normalized() * 0.010 * H + Vector((0, 0, 0.012 * H)), (0.0045 * H, 0.0045 * H, 0.009 * H), fleck, "Spine2", subdiv=2)
    tube("capelet_edge", rows_[-1], [drape_w(p) for p in rows_[-1]], 0.009 * H, ermine, sides=8)
    footwear("#7c2029", "#4a2a18")
    K["hairline"] = [(0.0, 0.66), (0.6, 0.58), (1.05, 0.34), (1.35, 0.06), (1.75, 0.14), (2.2, -0.38), (math.pi, -0.58)]
    curls("#eceae2", lambda a: hair_line(a) + (0.25 * hs if abs(a) < 0.9 else 0.0), count=700, r=0.075, off=0.07)
    beard("#efede6", 0.022 * H, moustache=True)
    crown(5)
    return covered_under(0.075 * H)


def caspar():
    teal_c, white_c = "#0f9a96", "#f1efe2"
    W = 64
    arr = np.ones((W, W, 4), dtype=np.float32)
    arr[..., :3] = np.array(hex8(teal_c), dtype=np.float32)
    arr[:, : W // 2, :3] = np.array(hex8(white_c), dtype=np.float32)
    img = bpy.data.images.new("stripes", W, W, alpha=False)
    img.pixels.foreach_set(arr.ravel())
    img.pack()
    striped = mat("robeStripe", "#ffffff", rough=0.86, sheen=0.3, image=img)
    teal = mat("teal", teal_c, rough=0.86, sheen=0.35, sheen_colour="#90f0e8")
    deep = mat("tealDeep", "#0b6e6b", rough=0.85, sheen=0.3)
    silver = mat("trimPale", "#d9e2e8", rough=0.45, kind="weave", sheen=0.3)
    top_, loops, cov = upper(striped, flare=0.015, plain=True)
    stripes(top_, 0.08)
    cuffs(loops, silver, 0.0065)
    collar(loops, deep, 0.008)
    rb = Robe(0.028 * H, 1.32, folds=0.022, waist=hipz + 0.09 * H)
    rb.make(striped, uv_period=0.08)
    rb.band("hemteal", deep, 0.052 * H, 0.040 * H)
    rb.band("hemsilver", silver, 0.080 * H, 0.008 * H, lift=0.005)
    sash(deep, hipz + 0.085 * H, 0.044 * H)
    rb.sheet("sashtail", deep, zb=hipz - 0.12 * H, lift=0.008, a0=0.30, a1=0.56, na=5)
    footwear("#0b6e6b", "#3a2a1c")
    K["hairline"] = [(0.0, 0.62), (0.6, 0.55), (1.05, 0.30), (1.35, -0.06), (1.75, 0.10), (2.2, -0.36), (math.pi, -0.56)]
    hair_cap("#1d130e", off=0.035, fuzz=900, fuzz_len=0.07)
    turban()
    return covered_under(0.075 * H)


def balthazar():
    plum = mat("robePlum", "#6e2470", rough=0.82, sheen=0.5, sheen_colour="#e0a0f0")
    lilac = mat("lilac", "#b99bdc", rough=0.85, sheen=0.4)
    goldt = GOLDTRIM()
    top_, loops, cov = upper(plum, flare=0.016, plain=True)
    cuffs(loops, lilac, 0.008)
    rb = Robe(0.028 * H, 1.36, folds=0.030, waist=hipz + 0.09 * H)
    rb.make(plum)
    rb.band("hemlilac", lilac, 0.052 * H, 0.038 * H)
    rb.band("hemgold", goldt, 0.080 * H, 0.009 * H, lift=0.005)
    rb.panel("frontlilac", lilac, 0.028 * H, zb=0.072 * H)
    pts = []
    for j in range(12):
        z = hipz + 0.09 * H + (neckz - 0.06 * H - hipz - 0.09 * H) * j / 11
        hit = [body_tree.ray_cast(Vector((x, -1.0, z)), Vector((0, 1, 0)))[0] for x in (-0.028 * H, 0.0, 0.028 * H)]
        pts.append([Vector((x, (h.y if h is not None else -0.1) - 0.015 * H, z)) for x, h in zip((-0.028 * H, 0.0, 0.028 * H), hit)])
    grid("chestlilac", pts, lilac, drape_w, False)
    sash(goldt, hipz + 0.085 * H, 0.030 * H)
    zs = [neckz + 0.008 * H, neckz - 0.020 * H, neckz - 0.050 * H, neckz - 0.078 * H]
    rows_ = drape("collarwide", lilac, zs, -math.pi, math.pi, [0.010 * H, 0.014 * H, 0.015 * H, 0.016 * H], na=64, thick=0.006, tree=None)
    edge = rows_[-1]
    tube("collar_trim", edge, [drape_w(p) for p in edge], 0.004 * H, goldt, sides=6)
    for i in range(12):
        a = -1.6 + 3.2 * i / 11
        k = int((a + math.pi) / (2 * math.pi) * len(edge)) % len(edge)
        p = edge[k] + Vector((edge[k].x, edge[k].y, 0)).normalized() * 0.006 * H + Vector((0, 0, -0.002 * H))
        ellipsoid(f"cbead{i}", p, (0.009,) * 3, GOLD(), "Spine2", subdiv=2)
    footwear("#4e2158", "#3a2415")
    K["hairline"] = [(0.0, 0.62), (0.6, 0.58), (1.05, 0.36), (1.35, 0.00), (1.75, 0.10), (2.2, -0.36), (math.pi, -0.55)]
    hair_cap("#17100c", off=0.045, fuzz=1800, fuzz_len=0.05)
    beard("#1c130e", 0.011 * H, moustache=True)
    dome_crown("#5d2f9e")
    return covered_under(0.075 * H)


def tobi():
    mustard = mat("tunicMustard", "#e2a21a", rough=0.92, kind="knit", sheen=0.5, sheen_colour="#ffe090")
    brown = mat("belt", "#6e4122", rough=0.6, kind="leather", sheen=0.1)
    red = mat("trimRed", "#b9303a", rough=0.85)
    top_, loops, cov = upper(mustard, flare=0.006, plain=True, thick=0.0095, smooth=28)
    cuffs(loops, red, 0.008)
    collar(loops, red, 0.009)
    hem = kneez + (hipz - kneez) * 0.12
    rb = Robe(hem, 1.28, folds=0.040, waist=hipz + 0.075 * H, ease=0.018, rows=12)
    rb.make(mustard, "tunic")
    rb.band("tunichem", red, hem + 0.015 * H, 0.022 * H)
    sash(brown, hipz + 0.070 * H, 0.030 * H)
    s_ = support(hipz + 0.07 * H)
    ellipsoid("buckle", Vector((0, s_[0] - s_[2] - 0.027 * H, hipz + 0.07 * H)), (0.022 * H, 0.008 * H, 0.020 * H), GOLDTRIM(), "Spine", subdiv=2)
    star("starpatch", mat("starCream", "#fbefc6", rough=0.7), 0.048 * H, s2z - 0.025 * H, 0.050 * H)
    cv = legwear("#b58f66", anklez + 0.035 * H)
    footwear("#6e4122", "#4a2c18", closed=False)
    K["hairline"] = [(0.0, 0.60), (0.6, 0.55), (1.05, 0.30), (1.35, 0.02), (1.75, 0.08), (2.2, -0.40), (math.pi, -0.62)]
    hair_cap("#4a2714", off=0.04, fuzz=0)
    curls("#55301a", hair_line, count=560, r=0.085, off=0.09, top=eye_l.z + 0.80 * hs)
    felt_cap()
    return covered_under(hem + 0.04 * H) | cv


def lila():
    sky = mat("dressSky", "#4fa9dd", rough=0.9, kind="knit", sheen=0.5, sheen_colour="#c0e8ff")
    shawl = mat("shawlWhite", "#f6f0e2", rough=0.95, kind="knit", sheen=0.6)
    pink = "#e4668c"
    top_, loops, cov = upper(sky, flare=0.004, plain=True, thick=0.008, smooth=28)
    cuffs(loops, shawl, 0.009)
    hem = kneez - (kneez - anklez) * 0.10
    rb = Robe(hem, 1.45, folds=0.055, waist=hipz + 0.085 * H, ease=0.015, rows=14)
    rb.make(sky, "dress")
    rb.band("hemwhite", shawl, hem + 0.016 * H, 0.020 * H)
    for i in range(16):
        a = 2 * math.pi * i / 16
        p = rb.at(hem + 0.052 * H, a, 0.006 * H)
        d_ = ellipsoid(f"dot{i}", p, (0.0085 * H,) * 3, shawl, "Hips", subdiv=2)
        reweigh(d_, body_w(p))
    sash(shawl, hipz + 0.085 * H, 0.022 * H)
    zs = [neckz + 0.008 * H, neckz - 0.022 * H, neckz - 0.052 * H, neckz - 0.082 * H]
    rows_ = drape("shawlcollar", shawl, zs, -math.pi, math.pi, [0.008 * H, 0.010 * H, 0.011 * H, 0.012 * H], na=56, thick=0.010, tree=None)
    tube("shawl_edge", rows_[-1], [drape_w(p) for p in rows_[-1]], 0.0085 * H, shawl)
    s_ = body_tree.ray_cast(Vector((0, -1, neckz - 0.065 * H)), Vector((0, 1, 0)))[0]
    ellipsoid("shawlknot", s_ + Vector((0, -0.035 * H, 0)), (0.022 * H, 0.016 * H, 0.020 * H), mat("tie_" + pink, pink), "Spine2", subdiv=2)
    footwear("#a55c30", "#6e4122", closed=False)
    K["hairline"] = [(0.0, 0.66), (0.6, 0.55), (1.05, 0.28), (1.35, -0.02), (1.75, -0.20), (2.2, -0.48), (math.pi, -0.62)]
    hair_cap("#7c441d", off=0.07, fuzz=1800, fuzz_len=0.12, rough=0.55)
    pigtails("#8a4f22", pink)
    return covered_under(hem + 0.04 * H)


def mary():
    gown = mat("gownWhite", "#f1ede4", rough=0.9, sheen=0.35)
    blue = mat("mantleBlue", "#3565b8", rough=0.88, sheen=0.45, sheen_colour="#a0c0ff")
    trim = mat("trimPale", "#cfdcf2", rough=0.8)
    top_, loops, cov = upper(gown, flare=0.012, plain=True, thick=0.0085)
    cuffs(loops, trim, 0.006)
    collar(loops, trim, 0.006)
    rb = Robe(0.028 * H, 1.14, folds=0.030, waist=hipz + 0.10 * H, ease=0.010)  # narrow: a wide hem lies on her lap like a board
    rb.make(gown, "dress")
    rb.band("hem", trim, 0.048 * H, 0.018 * H)
    sash(mat("girdle", "#3f6fc0", rough=0.8), hipz + 0.098 * H, 0.024 * H, grow=0.004)
    rb.sheet("sashtail", trim, rb.z0 - 0.01 * H, hipz - 0.16 * H, lift=0.008, a0=-0.14, a1=0.14, na=4)
    footwear("#a97d52", "#6e4a2a")
    # the blue mantle: shoulders and back, open in front
    zs = [neckz - 0.004 * H, neckz - 0.040 * H, s2z - 0.01 * H, s1z - 0.02 * H, spz, hipz, hipz - 0.10 * H, kneez, kneez - 0.12 * H, 0.085 * H]
    mantle = []
    for j, z in enumerate(zs):
        row = []
        na = 40
        for i in range(na + 1):
            a = 1.05 + (2 * math.pi - 2.10) * i / na
            d = dirv(a)
            if z >= hipz + 0.04 * H:
                cy = support(min(max(z, hipz), neckz - 0.02 * H))[0]
                hit = body_tree.ray_cast(Vector((0, cy, z)) + d, -d)[0]
                r = ((hit - Vector((0, cy, z))).dot(d) if hit is not None else 0.04 * H) + 0.022 * H
                if j <= 2:
                    r = max(r, min(shx + 0.012 * H, 0.04 * H + (shx + 0.012 * H) * abs(math.sin(a)) ** 1.5 * j / 2))
                if mantle:
                    r = max(r, (mantle[-1][i] - Vector((0, cy, z))).xy.length * 0.99)
                p = Vector((0, cy, z)) + d * r
            else:
                p = rb.at(z, a, 0.011 * H * (1 + 0.5 * (hipz - z) / hipz))
                if mantle and (p - Vector((0, p.y, p.z))).length < abs(mantle[-1][i].x) * 0.9:
                    p.x = mantle[-1][i].x * 0.92
            row.append(p)
        mantle.append(row)
    grid("mantle", mantle, blue, drape_w, False, thick=0.004 * H)
    goldt = GOLDTRIM()
    for col in (0, 40):
        pts = [r_[col] for r_ in mantle]
        tube(f"mantleedge{col}", pts, [drape_w(p) for p in pts], 0.0050 * H, goldt, closed=False, sides=6)
    K["hairline"] = [(0.0, 0.64), (0.6, 0.48), (1.05, 0.16), (1.35, -0.40), (1.75, -0.60), (2.2, -0.75), (math.pi, -0.80)]
    hair_cap("#2c1a0d", off=0.055, fuzz=2400, fuzz_len=0.14, rough=0.5)
    paths = []
    for sg in (-1, 1):
        for k_, dy in enumerate((-0.25, 0.05)):
            x = sg * (hdx + 0.02 * hs)
            pts = [Vector((sg * hdx * 0.86, hyc - hdy * 0.55 + dy * hs, eye_l.z + 0.30 * hs)), Vector((x * 0.97, hyc - hdy * 0.38 + dy * hs, eye_l.z - 0.40 * hs)),
                   Vector((x * 0.84, hyc - hdy * 0.36 + dy * hs, eye_l.z - 1.05 * hs))]
            z = neckz - 0.06 * H
            hit = body_tree.ray_cast(Vector((sg * shx * (0.55 + 0.12 * k_), -1.0, z)), Vector((0, 1, 0)))[0]
            if hit is not None:
                pts.append(hit + Vector((0, -0.020 * H, 0)))
            paths.append(pts)
    del paths  # the long locks read as ropes: the hair edge under the veil is enough
    veil()
    return covered_under(0.075 * H)


def joseph():
    sand = mat("tunicSand", "#c9a873", rough=0.93, sheen=0.25)
    green = mat("cloakGreen", "#416f38", rough=0.9, sheen=0.45, sheen_colour="#a8d890")
    brown = mat("belt", "#6e4122", rough=0.7, kind="cord", sheen=0.1)
    cream = mat("trimCream", "#e8dcc0", rough=0.85)
    top_, loops, cov = upper(sand, flare=0.008, plain=True)
    cuffs(loops, brown, 0.0065)
    collar(loops, cream, 0.007)
    rb = Robe(0.030 * H, 1.28, folds=0.030, waist=hipz + 0.09 * H)
    rb.make(sand)
    rb.band("hembrown", brown, 0.052 * H, 0.022 * H)
    sash(brown, hipz + 0.085 * H, 0.016 * H, grow=0.006)
    sash(brown, hipz + 0.066 * H, 0.012 * H, grow=0.006, name="rope2")
    for sg in (0.22, 0.36):
        pts = [rb.at(rb.z0 - (rb.z0 - hipz + 0.11 * H) * j / 6, sg, 0.008 * H) for j in range(7)]
        tube(f"ropeend{sg}", pts, [body_w(p) for p in pts], 0.005 * H, brown, closed=False, sides=6)
    # cloak: over the shoulders and down the back
    zs = [neckz - 0.002 * H, neckz - 0.040 * H, s2z - 0.01 * H, s1z - 0.02 * H, spz, hipz, hipz - 0.10 * H, kneez, kneez * 0.6]
    cloak = []
    na = 40
    for j, z in enumerate(zs):
        row = []
        for i in range(na + 1):
            a = 1.15 + (2 * math.pi - 2.30) * i / na
            d = dirv(a)
            if z >= hipz + 0.04 * H:
                cy = support(min(max(z, hipz), neckz - 0.02 * H))[0]
                hit = body_tree.ray_cast(Vector((0, cy, z)) + d, -d)[0]
                r = ((hit - Vector((0, cy, z))).dot(d) if hit is not None else 0.04 * H) + 0.026 * H
                if j <= 2:
                    r = max(r, min(shx + 0.016 * H, 0.05 * H + (shx + 0.016 * H) * abs(math.sin(a)) ** 1.5 * j / 2))
                if cloak:
                    r = max(r, (cloak[-1][i] - Vector((0, cy, z))).xy.length * 0.99)
                p = Vector((0, cy, z)) + d * r
            else:
                p = rb.at(z, a, 0.012 * H * (1 + 0.6 * (hipz - z) / hipz))
            row.append(p)
        cloak.append(row)
    grid("cloak", cloak, green, drape_w, False, thick=0.0055 * H)
    zs2 = [neckz + 0.012 * H, neckz - 0.022 * H, neckz - 0.052 * H]
    drape("cloakcape", green, zs2, 0.75, 2 * math.pi - 0.75, [0.009 * H, 0.012 * H, 0.014 * H], na=48, thick=0.007, tree=None)
    s_ = body_tree.ray_cast(Vector((0.055 * H, -1, neckz - 0.04 * H)), Vector((0, 1, 0)))[0]
    if s_ is not None:
        ellipsoid("clasp", s_ + Vector((0, -0.028 * H, 0)), (0.016 * H, 0.008 * H, 0.016 * H), GOLDTRIM(), "Spine2", subdiv=2)
    footwear("#6a3d22", "#4c2c18", closed=False)
    K["hairline"] = [(0.0, 0.66), (0.6, 0.58), (1.05, 0.30), (1.35, -0.10), (1.75, 0.08), (2.2, -0.42), (math.pi, -0.62)]
    hair_cap("#523016", off=0.075, fuzz=3200, fuzz_len=0.17)
    beard("#4f2d14", 0.014 * H, moustache=True)
    return covered_under(0.075 * H)


# trousers under the long robes: a kneel lifts the hem, and there must be a leg between it and the shoe
TROUSERS = {'melchior': '#5a1420', 'caspar': '#1d5f60', 'balthazar': '#3a1d52', 'mary': '#d9d3c6', 'joseph': '#8a7358'}
if who in TROUSERS:
    covered |= legwear(TROUSERS[who], 0.055 * H)
covered |= {"melchior": melchior, "caspar": caspar, "balthazar": balthazar, "tobi": tobi, "lila": lila, "mary": mary, "joseph": joseph}[who]()
INFO_X["hemR"] = 0.0
for o_ in meshes():
    if o_.name in ("robe", "dress", "tunic"):
        INFO_X["hemR"] = max(math.hypot(v.co.x, v.co.y) for v in o_.data.vertices)
# MPFB hair assets poke out of hats: cut them above the rim
for o_ in added.get("hair", []):
    bm = bmesh.new()
    bm.from_mesh(o_.data)
    doomed = [v for v in bm.verts if v.co.z > eye_l.z + 0.50 * hs]
    bmesh.ops.delete(bm, geom=doomed, context="VERTS")
    bm.to_mesh(o_.data)
    bm.free()


def bake_dye(obj, colour, lo, gain):
    for mat_ in obj.data.materials:
        for node in [n for n in mat_.node_tree.nodes if n.type == "TEX_IMAGE" and n.image]:
            src = node.image
            w_, h_ = src.size
            arr = np.empty(w_ * h_ * 4, dtype=np.float32)
            src.pixels.foreach_get(arr)
            arr = arr.reshape(h_, w_, 4)
            lum = np.clip((arr[..., :3] @ np.array([0.3, 0.6, 0.1], dtype=np.float32)) * gain + lo, 0, 1)
            arr[..., :3] = lum[..., None] * np.array(hex8(colour), dtype=np.float32)
            if "brow" in obj.name.lower():  # thin strands: firmer, still soft at the edge
                arr[..., 3] = np.clip(arr[..., 3] * 1.9, 0, 1)
            new = bpy.data.images.new(src.name + "_dyed", w_, h_, alpha=True)
            new.pixels.foreach_set(arr.ravel())
            new.pack()
            node.image = new


for part_, spec_ in K.get("dyes", {}).items():
    colour_, lo_, gain_ = (spec_, 0.85, 0.6) if isinstance(spec_, str) else spec_
    for o_ in added.get(part_, []):
        bake_dye(o_, colour_, lo_, gain_)
