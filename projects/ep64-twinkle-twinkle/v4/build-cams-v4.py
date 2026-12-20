# Ep 64 v4 camera builder (CAMERA/CAST builder, 18 Dec 2026). Reads shots.json (backup .bak-2026-12-18-cam4), rewrites camera.toy for the shots below,
# removes Pip/kitten/ducks from `_cast` labels, writes cams-v4.json and shots.json, prints a projection check (is the sky object / Teo / Granny in frame).
# usage: python build-cams-v4.py [--write]
import json, math, sys, os
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
SH = os.path.join(ROOT, 'shots.json'); BAK = SH + '.bak-2026-12-18-cam4'
shots = json.load(open(BAK, encoding='utf8'))
pos3 = json.load(open(os.environ.get('POS3', 'C:/Users/manop/AppData/Local/Temp/claude/s/622380586586/scratchpad/pos3.json')))
R = math.radians
def d(az, el): a, e = R(az), R(el); return (math.sin(a) * math.cos(e), math.sin(e), -math.cos(a) * math.cos(e))
def far(P, az, el, r=12): v = d(az, el); return [round(P[i] + v[i] * r, 3) for i in range(3)]
def azel(P, Q):
    dx, dy, dz = Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]; h = math.hypot(dx, dz)
    return math.degrees(math.atan2(dx, -dz)), math.degrees(math.atan2(dy, h))
STAR = (10, 24); MOON = (-38, 21)
def around(T, bearing, dist, y=0.5): v = d(bearing, 0); return [round(T[0] + v[0] * dist, 3), y, round(T[2] + v[2] * dist, 3)]
OV = {}   # shot number -> dict(from, look, fov, to, look2, fov2, linear)
def cam(n, P, az, el, fov, P2=None, az2=None, el2=None, fov2=None, linear=False, note=''):
    P2 = P2 or P; az2 = az if az2 is None else az2; el2 = el if el2 is None else el2
    OV[n] = dict(**{'from': P, 'look': far(P, az, el), 'fov': fov, 'to': P2, 'look2': far(P2, az2, el2), 'fov2': fov2 or fov}, linear=linear, note=note)
def lookat(n, P, L, fov, P2=None, L2=None, fov2=None, linear=False, note=''):
    OV[n] = dict(**{'from': P, 'look': L, 'fov': fov, 'to': P2 or P, 'look2': L2 or L, 'fov2': fov2 or fov}, linear=linear, note=note)
# ---------------------------------------------------------------- sky lyrics (eye height, object in frame, Teo in frame)
cam(1, [-5.6, 0.5, 0.9], -62, 8, 50, P2=[-5.9, 0.5, 0.9], az2=-60, el2=8, note='low front 3/4, they walk toward the lens, sky above')
cam(3, [-8.6, 0.5, 0.3], 32, 14, 58, P2=[-8.5, 0.5, 0.3], az2=30, el2=15, fov2=56, note='OTS-L from Teo\'s west side (Granny stays on the far side), Teo sings to the faint star (az10 el24) upper right')
cam(4, [-7.9, 0.45, -0.25], 32, 16, 58, az2=30, el2=17, note='close OTS-L, star blooms 15.62 upper right')
lookat(5, [-6.5, 0.42, -2.55], [-6.6, 0.95, -1.0], 52, P2=[-6.5, 0.42, -2.35], L2=[-6.6, 0.97, -1.0], note='FACE two-shot, up-turned faces (angels)')
cam(6, [-8.4, 0.5, 0.4], 22, 24, 66, P2=[-8.4, 1.0, 0.5], az2=20, el2=28, note='rising OTS, gold trail painted across the sky (az -62..30)')
lookat(7, [-6.4, 0.38, -2.4], [-6.7, 0.8, -1.1], 40, P2=[-6.45, 0.4, -2.2], L2=[-6.7, 0.82, -1.1], note='FACE of Teo, matched eyeline to the OTS')
cam(8, [-8.4, 0.35, 0.5], 28, 22, 62, az2=26, el2=24, note='low OTS looking up, star centre, sparkle')
cam(10, [-3.6, 0.5, -0.9], -100, 22, 60, P2=[-3.3, 0.5, -1.6], az2=-92, el2=22, linear=True, note='tracking walk ahead of them, WNW sky + shooting star 50.2-51.4')
cam(13, [-3.6, 0.5, -0.8], -14, 16, 62, az2=-12, el2=17, note='OTS-L toward the moon (az-38 el21)')
cam(14, [-3.95, 0.45, -1.55], -2, 20, 60, az2=0, el2=22, note='low OTS-L, moon + clouds drift (71.5)')
lookat(15, [-0.9, 0.5, -3.9], [-2.8, 0.5, -3.7], 44, P2=[-1.0, 0.5, -3.9], L2=[-2.8, 0.5, -3.7], note='eye height at the cot (was 2.5 m)')
lookat(16, [-1.6, 0.45, -4.8], [-2.7, 0.45, -3.5], 38, P2=[-1.7, 0.45, -4.7], L2=[-2.8, 0.47, -3.5], note='CU bunny snuggled, eye height (was a ceiling shot)')
lookat(23, [-1.0, 0.5, -1.7], [-0.15, 0.95, 0.2], 56, P2=[0.5, 0.5, -1.7], L2=[1.35, 0.95, 0.2], linear=True, note='tracking at eye height beside the parallel walk (was 2.4 m)')
lookat(25, [4.0, 0.6, -1.0], far([4.0, 0.6, -1.0], -80, 8, 6), 52, P2=[3.9, 0.6, -1.0], L2=far([3.9, 0.6, -1.0], -80, 8, 6), note='Ama door entrance seen from the east: door right, Teo + Granny left')
cam(26, [5.0, 0.5, 0.4], -62, 10, 55, P2=[4.9, 0.5, 0.4], az2=-52, el2=12, note='eye height, string lights overhead as they walk toward the lens (was 6.5 m)')
# ---------------------------------------------------------------- nest (plan layout): Teo (7.9,0.55,-0.35) faces NW, Granny bench (7.12,1.0,0.43)
NT = [7.9, 0.55, -0.35]; NG = [7.12, 1.0, 0.43]
lookat(31, [6.9, 0.42, -1.4], [7.85, 0.55, -0.35], 36, P2=[6.95, 0.42, -1.35], L2=[7.85, 0.57, -0.35], note='FACE of Teo from the front, eyes up (was 2.6 m)')
lookat(32, [5.9, 0.5, -1.6], [7.5, 0.75, 0.05], 44, P2=[6.0, 0.5, -1.55], L2=[7.5, 0.75, 0.05], note='two-shot Teo + Granny from the front-left (Pip window removed)')
cam(33, [9.4, 0.5, 0.6], -62, 12, 60, az2=-58, el2=13, note='OTS-R clear of the rose arch, cloud boat (az ~-44 el 19) left, Teo right')
cam(34, [10.7, 0.5, 0.0], -68, 14, 62, az2=-66, el2=15, note='WIDE low OTS-R over the east side, moon on the cloud boat')
cam(35, [8.85, 0.4, 1.3], -35, 17, 62, az2=-33, el2=19, note='low OTS-L toward the moon, Teo up-turned (was a 9 m top-down)')
lookat(36, [4.6, 0.55, -1.4], [7.8, 0.6, -0.2], 46, P2=[4.7, 0.55, -1.35], L2=[7.8, 0.62, -0.2], note='eye height 3/4 front of Teo and Granny')
cam(38, [9.3, 0.5, 1.6], -13, 20, 62, az2=-10, el2=21, note='OTS-R, star (az10 el24) upper right, Teo turned to it')
cam(39, [7.9, 0.5, 2.4], 10, 24, 66, az2=10, el2=26, note='WIDE low: wish-lights to the star by 211.8, shooting star 210.5-211.7')
lookat(40, [4.6, 0.7, 0.2], [0.85, 1.0, -2.1], 50, P2=[4.5, 0.7, 0.2], L2=[0.85, 1.0, -2.1], note='Ama at her door waving (door open 210.9-216.0)')
lookat(41, [9.4, 0.5, 0.9], far([9.4, 0.5, 0.9], -77, 8, 6), 56, P2=[9.3, 0.5, 0.9], L2=far([9.3, 0.5, 0.9], -80, 9, 6), note='Pip removed: Teo right foreground, the lit sleeping lane ahead')
cam(42, [9.3, 0.5, 1.6], -40, 12, 60, P2=[9.0, 1.9, 1.9], az2=-30, el2=18, note='rising OTS, ends on town + sky')
lookat(43, [6.85, 0.45, -1.4], [7.85, 0.55, -0.35], 36, note='FACE of Teo, hand on bunny (was a 2 m cam to the east sky)')
cam(44, [9.6, 0.4, 1.5], -45, 24, 62, az2=-42, el2=26, note='low OTS-R seated, night sky wide')
cam(45, [8.4, 0.35, 1.4], -50, 20, 60, az2=-48, el2=22, note='low OTS-L, both seated facing the night sky (Granny nods)')
lookat(46, [6.6, 0.55, 1.4], [7.12, 1.0, 0.43], 36, P2=[6.65, 0.55, 1.35], L2=[7.12, 1.0, 0.43], note='Granny MCU, lantern dims')
cam(47, [9.2, 0.5, 1.4], -35, 8, 50, P2=[9.0, 3.2, 2.0], az2=5, el2=18, fov2=62, note='rise over the sleeping town to the star')
# ---------------------------------------------------------------- apply
TITLES = {41: 'MS Meadow bright, the lane sleeps'}
for n, o in OV.items():
    s = shots[n - 1]; t = s['camera']['toy']
    for k in ('from', 'look', 'fov', 'to', 'look2', 'fov2'): t[k] = o[k]
    if o['linear']: t['linear'] = True
    else: t.pop('linear', None)
for i, s in enumerate(shots):
    c = s.get('_cast')
    if c: s['_cast'] = c.replace('P', '').replace('K', '')
    if i + 1 in TITLES: s['title'] = '%02d %s' % (i + 1, TITLES[i + 1])
# shot 40 shows Ama only; shots 25/40 carry A
shots[39]['_cast'] = 'A'
# ---------------------------------------------------------------- projection check
def proj(P, L, fov, Q, asp=16 / 9):
    f = [L[i] - P[i] for i in range(3)]; n = math.sqrt(sum(x * x for x in f)); f = [x / n for x in f]
    r = [f[2] * -1 * -1, 0, -f[0]]  # right = f x up
    r = [-f[2], 0, f[0]]; rn = math.hypot(r[0], r[2]) or 1; r = [r[0] / rn, 0, r[2] / rn]
    u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]]
    v = [Q[i] - P[i] for i in range(3)]; z = sum(v[i] * f[i] for i in range(3))
    if z <= 0.05: return None
    th = math.tan(R(fov) / 2); x = sum(v[i] * r[i] for i in range(3)) / z / (th * asp); y = sum(v[i] * u[i] for i in range(3)) / z / th
    return round(x, 2), round(y, 2)
STAR_P = lambda P: [P[i] + d(*STAR)[i] * 100 for i in range(3)]
MOON_P = lambda P: [P[i] + d(*MOON)[i] * 100 for i in range(3)]
SKYOBJ = {3: 'star', 4: 'star', 6: 'sky', 8: 'star', 10: 'star', 13: 'moon', 14: 'moon', 33: 'boat', 34: 'moon', 35: 'moon', 38: 'star', 39: 'star', 42: 'star', 47: 'star'}
if '--check' in sys.argv or '--write' in sys.argv:
    for n in sorted(OV):
        o = OV[n]; s = shots[n - 1]; out = []
        for k, u in enumerate([0, 1]):
            P = [o['from'][i] + (o['to'][i] - o['from'][i]) * u for i in range(3)]; L = [o['look'][i] + (o['look2'][i] - o['look'][i]) * u for i in range(3)]; fv = o['fov'] + (o['fov2'] - o['fov']) * u
            row = {}
            r3 = pos3.get(str(n))
            if r3 is not None and n < 31:
                for who in ('teo', 'granny'):
                    q = r3[0 if u == 0 else 2][who]; row[who[0]] = proj(P, L, fv, q)
            else:
                row['T'] = proj(P, L, fv, NT); row['G'] = proj(P, L, fv, NG)
            ob = SKYOBJ.get(n)
            if ob == 'star': row['star'] = proj(P, L, fv, STAR_P(P))
            if ob == 'moon': row['moon'] = proj(P, L, fv, MOON_P(P))
            if ob == 'boat': row['boat'] = proj(P, L, fv, [P[i] + d(-44, 19)[i] * 100 for i in range(3)])
            out.append(row)
        print(n, s['title'][3:30], out)
if '--write' in sys.argv:
    json.dump(shots, open(SH, 'w', encoding='utf8'), indent=1, ensure_ascii=False)
    json.dump([{'n': n, **{k: v for k, v in o.items() if k != 'note'}} for n, o in sorted(OV.items())], open(os.path.join(HERE, 'cams-v4.json'), 'w'))
    print('written', len(shots), 'shots')
