# One-time patch of this film's copy of build_cast.py (the ep50 original is untouched).
import pathlib
p = pathlib.Path(__file__).parent / 'build_cast.py'
s = p.read_text(encoding='utf-8')
extras = r'''
# ---------------------------------------------------------------- ep 56 v2 pieces: veil, glasses, neck scarf
def head_dims():
    near = [verts[i] for i in head_verts if abs(verts[i].z - eye_l.z) < 0.02]
    hx = max(abs(v.x) for v in near)
    top = max(verts[i].z for i in head_verts)
    back = max(verts[i].y for i in head_verts)
    front = min(verts[i].y for i in head_verts if abs(verts[i].z - (eye_l.z + 0.03)) < 0.02)
    return hx, top, front, back


def veil(c):
    mat = material("veil_cloth", c["colour"], rough=0.9, kind="weave", sheen=0.5, sheen_colour="#ffffff")
    mat.use_backface_culling = False
    hx, top, front, back = head_dims()
    neck_z = bone_head("Neck").z
    cy = (front + back) / 2 + 0.006
    off = c.get("off", 0.02)
    Rx, Ry = hx + off, (back - front) / 2 + off
    brow = eye_l.z + c.get("hairline", 0.055)
    zc = brow - 0.012
    Rz = top + off - zc
    low = neck_z - c.get("drop", 0.16)
    cols, rows = 64, 22
    pos, wt, faces = [], [], []
    for j in range(rows):
        f = j / (rows - 1)
        for k in range(cols + 1):
            u = k / cols
            phi = math.radians(c.get("open", 62) + (360 - 2 * c.get("open", 62)) * u)  # 0 = straight ahead
            front_k = max(0.0, math.cos(phi))
            if f < 0.45:  # over the crown and down to brow height
                th = math.radians(90) * f / 0.45
                r = math.sin(th)
                z = zc + Rz * math.cos(th)
                flare = 1.0
            else:  # the drape
                g = (f - 0.45) / 0.55
                z = zc + (low - zc) * g
                r = 1.0
                flare = 1.0 + 0.55 * g ** 1.6 + 0.05 * g * math.sin(phi * 11)
            w = 1.0 if z > neck_z + 0.03 else max(0.0, (z - (neck_z - 0.09)) / 0.12)
            y = cy - math.cos(phi) * Ry * r * (1.0 if math.cos(phi) > 0 else flare) + (0.03 * max(0.0, (zc - z) / max(0.05, zc - low)))
            pos.append(Vector((math.sin(phi) * Rx * r * flare, y, z)))
            wt.append({"Head": w, "Spine2": 1.0 - w} if 0.0 < w < 1.0 else ({"Head": 1.0} if w >= 1.0 else {"Spine2": 1.0}))
    n = cols + 1
    for j in range(rows - 1):
        for k in range(cols):
            a = j * n + k
            faces.append([a, a + n, a + n + 1, a + 1])
    make_object("veil", pos, faces, mat, wt)
    # front cap: covers the gap between the two front edges above the forehead
    pos, wt, faces = [], [], []
    for j in range(10):
        f = j / 9
        for k in range(21):
            phi = math.radians(-c.get("open", 62) + 2 * c.get("open", 62) * k / 20)
            zmin = brow + 0.004 - 0.02 * abs(k - 10) / 10
            th = math.acos(max(-1.0, min(1.0, (zmin - zc) / Rz))) * f
            pos.append(Vector((math.sin(phi) * Rx * math.sin(th), cy - math.cos(phi) * Ry * math.sin(th), zc + Rz * math.cos(th))))
            wt.append({"Head": 1.0})
    for j in range(9):
        for k in range(20):
            a = j * 21 + k
            faces.append([a, a + 21, a + 22, a + 1])
    make_object("veil_front", pos, faces, mat, wt)
    edge = [Vector((math.sin(math.radians(a)) * Rx * 0.99, cy - math.cos(math.radians(a)) * Ry * 1.0, brow + 0.004 - 0.02 * abs(a) / c.get("open", 62)))
            for a in range(-c.get("open", 62), c.get("open", 62) + 1, 6)]
    edge = [e if abs(e.x) < 1e-3 else e for e in edge]
    for o in added.get("hair", []):  # no hair through the cloth
        bm = bmesh.new()
        bm.from_mesh(o.data)
        doomed = [v for v in bm.verts if ((v.co.x / (Rx * 0.97)) ** 2 + ((v.co.y - cy) / (Ry * 0.97)) ** 2 + (max(0.0, v.co.z - zc) / (Rz * 0.97)) ** 2 > 1.0 and v.co.y > cy - Ry * 0.55)]
        bmesh.ops.delete(bm, geom=doomed, context="VERTS")
        bm.to_mesh(o.data)
        bm.free()


def glasses(c):
    mat = material("glass_frame", c.get("colour", "#4a3a5a"), rough=0.35)
    r = c.get("r", 0.021)
    hx, top, front, back = head_dims()
    y = eye_l.y - c.get("forward", 0.022)
    for s in (1, -1):
        cx = s * abs(eye_l.x) * 1.04
        ring = [Vector((cx + math.cos(a) * r, y, eye_l.z + math.sin(a) * r * 0.86)) for a in [2 * math.pi * k / 30 for k in range(30)]]
        tube(f"glass_rim{s}", ring, [{"Head": 1.0}] * 30, 0.0018, mat, sides=6)
        arm = [Vector((cx + s * r, y, eye_l.z + 0.004)), Vector((s * (hx + 0.004), eye_l.y + 0.01, eye_l.z + 0.006)), Vector((s * (hx + 0.002), eye_l.y + 0.085, eye_l.z - 0.004))]
        tube(f"glass_arm{s}", arm, [{"Head": 1.0}] * 3, 0.0016, mat, closed=False, sides=5)
    br = [Vector((abs(eye_l.x) * 1.04 - r, y, eye_l.z + 0.004)), Vector((0, y - 0.004, eye_l.z + 0.009)), Vector((-abs(eye_l.x) * 1.04 + r, y, eye_l.z + 0.004))]
    tube("glass_bridge", br, [{"Head": 1.0}] * 3, 0.0016, mat, closed=False, sides=5)


def neck_scarf(c):
    mat = material("scarf_wool", c["colour"], rough=0.95, kind="knit", sheen=0.45, sheen_colour="#ffffff")
    size = height / 1.36
    z = bone_head("Neck").z + c.get("z", -0.012) * size
    c0, radii = ring_around(z, 36, c.get("grow", 0.02) * size, lambda i: share(i, "Neck", "Spine", "Shoulder") > 0.5 and abs(verts[i].x) < 0.075 * size)
    ring = [Vector((c0.x + math.cos(a) * r, c0.y + math.sin(a) * r, z + 0.008 * size * math.sin(a))) for r, a in zip(radii, [2 * math.pi * k / 36 for k in range(36)])]
    tube("scarf_ring", ring, [{"Spine2": 1.0}] * 36, c.get("r", 0.02) * size, mat, sides=10)
    fy = min(p.y for p in ring)
    for s, ln in ((0.028, 0.15), (0.05, 0.11)):
        pts = [Vector((s * size, fy - 0.004, z - 0.008 * size)), Vector((s * 1.1 * size, fy - 0.02 * size, z - ln * 0.5 * size)), Vector((s * 1.2 * size, fy - 0.018 * size, z - ln * size))]
        tube(f"scarf_tail{s}", pts, [{"Spine2": 1.0}] * 3, 0.014 * size, mat, closed=False, sides=7)


if spec.get("veil"):
    veil(spec["veil"])
if spec.get("glasses"):
    glasses(spec["glasses"])
if spec.get("scarf"):
    neck_scarf(spec["scarf"])

# reference copy of the whole head skin'''
a = '\n# reference copy of the whole head skin'
assert a in s
s = s.replace(a, extras, 1)
a = 'def reduce_skeleton():\n'
assert a in s
s = s.replace(a, 'if spec.get("fingers"):\n    KEEP26 = [b.name for b in rig.data.bones]\n\n\n' + a, 1)
p.write_text(s, encoding='utf-8')
print('patched')
