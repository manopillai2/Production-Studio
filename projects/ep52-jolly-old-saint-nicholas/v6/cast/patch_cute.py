# v6 cute patch: applied once to copies of the v2 (folk) and v4 (santa) builders. Every knob is a SPEC key with the old value as default.
import sys, re
def sub(src, old, new, name, count=1):
    n = src.count(old)
    if n != count: raise SystemExit(f'{name}: found {n}, wanted {count}')
    return src.replace(old, new)
for fn in ('build_cartoon.py', 'build_santa.py'):
    s = open(fn, encoding='utf-8', newline='').read()
    crlf = '\r\n' in s
    s = s.replace('\r\n', '\n')
    s = sub(s, "eye_y = head_c[1] - hy * 0.04", "eye_y = head_c[1] - hy * SPEC.get('eyeLow', 0.04)   # v6 cute: eyes set lower on the face", fn + ' eye_y')
    s = sub(s, "'iris', mat('iris', COL.get('eyes', '#4a2c17'), 0.2), -m * 0.08, -0.06, 0.76, 0.80, 0.0042)", "'iris', mat('iris', COL.get('eyes', '#4a2c17'), 0.2), -m * 0.08, -0.06, 0.76 * SPEC.get('irisK', 1.0), 0.80 * SPEC.get('irisK', 1.0), 0.0042)", fn + ' iris')
    s = sub(s, "'pupil', mat('pupil', '#120a06', 0.15), -m * 0.08, -0.06, 0.46, 0.50, 0.0056)", "'pupil', mat('pupil', '#120a06', 0.15), -m * 0.08, -0.06, 0.46 * SPEC.get('irisK', 1.0), 0.50 * SPEC.get('irisK', 1.0), 0.0056)", fn + ' pupil')
    s = sub(s, "('glint', mat('glint', '#ffffff', 0.1), 0.22, 0.30, 0.22, 0.20, 0.0072)", "('glint', mat('glint', '#ffffff', 0.1), 0.22, 0.30, 0.22 * SPEC.get('glintK', 1.0), 0.20 * SPEC.get('glintK', 1.0), 0.0072)", fn + ' glint')
    s = sub(s, "('glint2', mat('glint', '#ffffff', 0.1), -0.24, -0.34, 0.10, 0.09, 0.0072)", "('glint2', mat('glint', '#ffffff', 0.1), -0.24, -0.34, 0.10 * SPEC.get('glintK', 1.0), 0.09 * SPEC.get('glintK', 1.0), 0.0072)", fn + ' glint2')
    s = sub(s, "+ v * hy * 0.018)\n    o, place = decal(f'{side}Lash'", "+ v * hy * 0.018 * SPEC.get('lashK', 1.0))\n    o, place = decal(f'{side}Lash'", fn + ' lash')
    # cheeks
    s = sub(s, "cheek_y = head_c[1] - hy * 0.38\n    o, place = decal(f'{side}Cheek', mat('cheek', COL.get('cheek', '#ff9d9d'), 0.9), m * hx * 0.60, cheek_y, hx * 0.13, hy * 0.085, 0.0012 * H)\n    shape_keys(o, place, {f'cheekSquint{side}': lambda u, v, m=m: (m * hx * 0.60 + u * hx * 0.14, cheek_y + hy * 0.05 + v * hy * 0.10)})",
            "cheek_y = head_c[1] + hy * SPEC.get('cheekY', -0.38); CKX = SPEC.get('cheekX', 0.60); CKK = SPEC.get('cheekK', 1.0)\n    o, place = decal(f'{side}Cheek', mat('cheek', COL.get('cheek', '#ff9d9d'), 0.9), m * hx * CKX, cheek_y, hx * 0.13 * CKK, hy * 0.085 * CKK, 0.0012 * H)\n    shape_keys(o, place, {f'cheekSquint{side}': lambda u, v, m=m: (m * hx * CKX + u * hx * 0.14 * CKK, cheek_y + hy * 0.05 + v * hy * 0.10 * CKK)})", fn + ' cheeks')
    # nose
    s = sub(s, "ny = head_c[1] - hy * 0.30\n", "ny = head_c[1] + hy * SPEC.get('noseY', -0.30)\n", fn + ' noseY')
    s = sub(s, "(hx * 0.065, hy * 0.058, 0.016 * H)", "(hx * 0.065 * SPEC.get('noseK', 1.0), hy * 0.058 * SPEC.get('noseK', 1.0), 0.016 * H * SPEC.get('noseK', 1.0))", fn + ' noseK')
    s = sub(s, "mouth_y = head_c[1] - hy * 0.53", "mouth_y = head_c[1] + hy * SPEC.get('mouthY', -0.53)", fn + ' mouthY')
    s = sub(s, "mw = hx * (0.20 if ANIMAL else 0.23)", "mw = hx * (0.20 if ANIMAL else 0.23) * SPEC.get('mouthK', 1.0)", fn + ' mw')
    s = sub(s, "def mouth(width=1.0, top=0.0, bottom=0.0, corner_l=0.05, corner_r=0.05, inner=1.0):", "def mouth(width=1.0, top=0.0, bottom=0.0, corner_l=SPEC.get('restSmile', 0.05), corner_r=SPEC.get('restSmile', 0.05), inner=1.0):", fn + ' restSmile')
    s = sub(s, "head_r = (head_ry * SPEC.get('headWide', 1.06), head_ry, head_ry * 0.98)", "head_r = (head_ry * SPEC.get('headWide', 1.06), head_ry, head_ry * SPEC.get('headDeep', 0.98))", fn + ' headDeep')
    s = sub(s, "limb = 0.036 * H * BUILD", "limb = 0.036 * H * BUILD * SPEC.get('limbK', 1.0)   # v6 cute: chubbier limbs", fn + ' limb')
    if fn == 'build_cartoon.py':
        s = sub(s, "'builder': 'projects/ep52-jolly-old-saint-nicholas/v2/cast/build_cartoon.py'", "'builder': 'projects/ep52-jolly-old-saint-nicholas/v6/cast/build_cartoon.py'", fn + ' builder')
    else:
        s = sub(s, "'builder': 'tools/local-ai/cartoon/build_cartoon.py'", "'builder': 'projects/ep52-jolly-old-saint-nicholas/v6/cast/build_santa.py'", fn + ' builder')
    open(fn, 'w', encoding='utf-8', newline='').write(s.replace('\n', '\r\n') if crlf else s)
# v2lib: blush follows the cheek / nose / mouth / eye positions
fn = 'v2lib.py'
s = open(fn, encoding='utf-8', newline='').read(); crlf = '\r\n' in s; s = s.replace('\r\n', '\n')
s = sub(s, "w = math.exp(-(((nx - m * 0.60) / 0.26) ** 2 + ((ny + 0.40) / 0.17) ** 2)) * front\n        c = mixc(c, CHEEK, min(1.0, w * (0.50 if not SKINDEEP else 0.42)))",
        "w = math.exp(-(((nx - m * SPEC.get('cheekX', 0.60)) / (0.26 * SPEC.get('cheekK', 1.0))) ** 2 + ((ny - SPEC.get('cheekY', -0.38) + 0.02 * 0) / (0.17 * SPEC.get('cheekK', 1.0))) ** 2)) * front\n        c = mixc(c, CHEEK, min(1.0, w * (0.50 if not SKINDEEP else 0.42) * SPEC.get('blush', 1.0)))", 'tint cheek')
s = sub(s, "w = math.exp(-(((nx - m * 0.36) / 0.20) ** 2 + ((ny - 0.0) / 0.10) ** 2)) * front", "w = math.exp(-(((nx - m * SPEC.get('eyeGap', 0.36)) / 0.20) ** 2 + ((ny + SPEC.get('eyeLow', 0.04)) / 0.10) ** 2)) * front", 'tint eye')
s = sub(s, "w = math.exp(-((nx / 0.14) ** 2 + ((ny + 0.30) / 0.13) ** 2)) * front", "w = math.exp(-((nx / 0.14) ** 2 + ((ny - SPEC.get('noseY', -0.30)) / 0.13) ** 2)) * front", 'tint nose')
s = sub(s, "w = math.exp(-((nx / 0.30) ** 2 + ((ny + 0.60) / 0.18) ** 2)) * front", "w = math.exp(-((nx / 0.30) ** 2 + ((ny - SPEC.get('mouthY', -0.53) + 0.07) / 0.18) ** 2)) * front", 'tint mouth')
s = sub(s, "rx, ry, rz = hx * 0.050, hy * 0.20, hz * 0.115", "rx, ry, rz = hx * 0.050 * SPEC.get('earK', 1.0), hy * 0.20 * SPEC.get('earK', 1.0), hz * 0.115 * SPEC.get('earK', 1.0)", 'ears')
open(fn, 'w', encoding='utf-8', newline='').write(s.replace('\n', '\r\n') if crlf else s)
print('patched')
