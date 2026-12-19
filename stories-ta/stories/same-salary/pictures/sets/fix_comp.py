# Fix run, 16 Dec 2026 (author's review of the drawings): pictures with vehicles, two or more people, or a wrong beard are rebuilt here
# from the LOCKED character and vehicle sheets at their true relative size (comp.py), so nothing can be oversized, merged, doubled or bearded.
# Saravanan always has the moustache and no beard; Karthik is always clean-shaven (that is how the sheets are drawn).
#   python fix_comp.py            builds every picture below as the next version in pictures/scene-NN/work/
#   python fix_comp.py 12 14      only those scenes
import os, sys, glob, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
import build as B
from comp import *

PLATE = {k: B.REF[k] for k in ('HOME', 'HALL', 'GUESTS', 'STREET', 'OFFICE', 'BED', 'BROOM', 'KITCHEN', 'FLAT', 'DESK', 'CAFE', 'SHOWROOM', 'GRAND', 'MANDAPAM', 'TEA', 'BANK')}
N = {'S': 'saravanan', 'Y': 'saravanan-young', 'K': 'karthik', 'M': 'meena', 'P': 'priya', 'D': 'daughter', 'B': 'k-child', 'MAMA': 'mama', 'ATHAI': 'athai',
     'SC': 'scooter', 'BIKE': 'bike', 'CAR': 'car-red', 'NCAR': 'car-silver'}
VEH = {'SC', 'BIKE', 'CAR', 'NCAR'}

def tone(im, kind):
    a = np.asarray(im.convert('RGB')).astype(float)
    if kind == 'night': a = a * np.array([0.62, 0.68, 0.92]) + np.array([4, 8, 22])
    elif kind == 'dusk': a = a * np.array([0.84, 0.86, 0.96]) + np.array([4, 4, 10])
    elif kind == 'faded':
        g = a.mean(axis=2, keepdims=True); a = a * 0.55 + g * 0.45; a = a * 0.72 + np.array([240, 235, 225]) * 0.28
    return Image.fromarray(np.clip(a, 0, 255).astype('uint8')).convert('RGBA')

def silhouette(name, flip=False):
    p = piece(name, flip).copy(); a = np.asarray(p).copy(); a[..., :3] = (118, 112, 106); return Image.fromarray(a)

def box(canvas, x, base_y, w=120, h=90):
    d = ImageDraw.Draw(canvas)
    d.rectangle([x - w / 2, base_y - h, x + w / 2, base_y], fill=(205, 160, 105), outline=(60, 40, 25), width=5)
    d.line([x - w / 2, base_y - h * 0.62, x + w / 2, base_y - h * 0.62], fill=(60, 40, 25), width=4)
    d.rectangle([x - 14, base_y - h, x + 14, base_y - h * 0.62], fill=(235, 215, 170), outline=(60, 40, 25), width=3)

def umbrella(canvas, cx, top_y, r=330):
    d = ImageDraw.Draw(canvas)
    d.pieslice([cx - r, top_y, cx + r, top_y + r * 1.15], 180, 360, fill=(52, 98, 170), outline=(25, 35, 60), width=7)
    for k in range(-2, 3): d.line([cx, top_y + r * 0.575, cx + k * r * 0.4, top_y + r * 0.575 - 0], fill=(25, 35, 60), width=3)
    for k in (-0.55, 0, 0.55): d.arc([cx + k * r - r * 0.55, top_y + r * 0.2, cx + k * r + r * 0.55, top_y + r * 1.2], 180, 360, fill=(25, 35, 60), width=4)
    d.line([cx, top_y + r * 0.575, cx, top_y + r * 1.65], fill=(40, 30, 25), width=9)

def rain(canvas, n=260, seed=5):
    rnd = random.Random(seed); d = ImageDraw.Draw(canvas)
    for _ in range(n):
        x, y = rnd.randint(0, W), rnd.randint(0, H); d.line([x, y, x - 14, y + 42], fill=(235, 240, 250, 190), width=3)

# spec: id -> dict(bg=PLATE name or None, tone, ppm px per metre, ground y, items [(code, x, flip, scale-mult, 'sil'|None)], extra=callable)
def S(code, x, flip=False, mult=1.0, sil=None): return (code, x, flip, mult, sil)

SPEC = {
 (1, 'two-colleagues'): dict(bg='OFFICE', items=[S('S', 540), S('K', 830)], ppm=340, ground=705),
 (1, 'scooter-commute'): dict(bg='STREET', items=[S('S', 470), S('SC', 880)], ppm=330, ground=720),
 (1, 'walks-off'): dict(bg='HALL', items=[S('S', 700)], ppm=330, ground=720),
 (1, 'k-flat'): dict(bg='FLAT', items=[S('K', 672)], ppm=340, ground=715),
 (2, 'showroom'): dict(bg='SHOWROOM', items=[S('BIKE', 200, True, 1), S('K', 520), S('Y', 800), S('BIKE', 1150)], ppm=300, ground=700),
 (2, 'scooter-home'): dict(bg='STREET', items=[S('Y', 470), S('SC', 880)], ppm=330, ground=720),
 (2, 'family-bike'): dict(bg='STREET', items=[S('MAMA', 190), S('ATHAI', 400), S('BIKE', 760, True), S('K', 1100)], ppm=320, ground=730),
 (2, 'two-roads'): dict(bg=None, items=[S('SC', 215), S('Y', 530), S('K', 820), S('BIKE', 1125, True)], ppm=290, ground=700),
 (2, 'need-or-show'): dict(bg='SHOWROOM', items=[S('Y', 672)], ppm=340, ground=715),
 (3, 'long-view'): dict(bg='STREET', items=[S('Y', 672)], ppm=330, ground=715),
 (3, 'y-reply'): dict(bg='CAFE', items=[S('Y', 672)], ppm=340, ground=720),
 (4, 'shows-hall'): dict(bg='GRAND', items=[S('K', 470), S('Y', 860)], ppm=330, ground=730),
 (4, 'k-insists'): dict(bg='FLAT', items=[S('K', 520), S('Y', 830)], ppm=330, ground=715),
 (4, 'simple-wedding'): dict(bg='MANDAPAM', items=[S('Y', 590), S('M', 760)], ppm=340, ground=730),
 (4, 'compare'): dict(bg='HALL', items=[S('ATHAI', 540, False), S('MAMA', 830, True)], ppm=340, ground=730),
 (5, 'insurance'): dict(bg='BANK', items=[S('S', 560), S('M', 790)], ppm=340, ground=730),
 (5, 'umbrella'): dict(bg='RAIN', items=[S('S', 560), S('M', 770), S('D', 665, False, 1)], ppm=330, ground=730),
 (6, 'seven-years'): dict(bg='HOME', items=[S('S', 672)], ppm=340, ground=720),
 (6, 'horn'): dict(bg='STREET', items=[S('K', 200), S('CAR', 820)], ppm=225, ground=725),
 (6, 'y-maybe'): dict(bg='STREET', items=[S('S', 672)], ppm=330, ground=720),
 (6, 'k-points-scooter'): dict(bg='STREET', items=[S('K', 430), S('SC', 880)], ppm=330, ground=720),
 (6, 'they-laugh'): dict(bg='GUESTS', items=[S('S', 672)], ppm=360, ground=745),
 (6, 'y-calm'): dict(bg='BED', tone='night', items=[S('S', 540), S('M', 800)], ppm=320, ground=720),
 (6, 'outside-view'): dict(bg='STREET', items=[S('ATHAI', 170), S('MAMA', 430, True), S('SC', 1000, False, 0.62), S('S', 1190, False, 0.62)], ppm=360, ground=735),
 (6, 'mama-to-k'): dict(bg='GUESTS', items=[S('MAMA', 520), S('K', 800)], ppm=360, ground=745),
 (9, 'mama-refuses'): dict(bg='HALL', items=[S('MAMA', 672)], ppm=340, ground=735),
 (6, 'they-laugh'): dict(bg='GUESTS', items=[S('MAMA', 470), S('S', 800)], ppm=360, ground=745),
 (15, 'respect'): dict(bg='TEA', items=[S('K', 420), S('S', 800)], ppm=320, ground=735),
 (17, 'difference'): dict(bg=None, items=[S('S', 520), S('K', 830)], ppm=360, ground=725),
 (8, 'car-still'): dict(bg='STREET', tone='night', items=[S('CAR', 672)], ppm=300, ground=735),
 (1, 'night-s-worried'): dict(bg='BED', tone='night', items=[S('S', 640)], ppm=330, ground=720),
 (7, 'friday'): dict(bg='STREET', items=[S('S', 470), S('SC', 880)], ppm=330, ground=720),
 (7, 'see-k'): dict(bg='OFFICE', items=[S('S', 440), S('K', 900)], ppm=330, ground=715, extra=lambda c: (box(c, 595, 715), box(c, 745, 715))),
 (8, 'k-parks'): dict(bg='STREET', tone='dusk', items=[S('K', 200), S('CAR', 820)], ppm=225, ground=725),
 (9, 'k-window-car'): dict(bg='STREET', items=[S('K', 200), S('CAR', 820)], ppm=225, ground=725),
 (10, 'night-ride'): dict(bg='STREET', tone='night', items=[S('S', 470), S('SC', 880)], ppm=330, ground=720),
 (10, 'night-car'): dict(bg='STREET', tone='night', items=[S('S', 200), S('CAR', 820)], ppm=225, ground=725),
 (10, 'y-steady'): dict(bg='FLAT', tone='night', items=[S('S', 520), S('K', 830)], ppm=330, ground=715),
 (10, 'no-blame'): dict(bg='FLAT', tone='night', items=[S('S', 672)], ppm=380, ground=735),
 (11, 'bring-papers'): dict(bg='FLAT', items=[S('K', 520), S('S', 830)], ppm=330, ground=715),
 (11, 'three-sit'): dict(bg='FLAT', items=[S('S', 450), S('K', 700), S('P', 950)], ppm=330, ground=715),
 (11, 'car-question'): dict(bg='STREET', items=[S('S', 200), S('CAR', 820)], ppm=225, ground=725),
 (11, 'k-worry'): dict(bg='FLAT', items=[S('K', 520), S('S', 830)], ppm=330, ground=715),
 (11, 'not-defeat'): dict(bg='FLAT', items=[S('K', 520), S('S', 810)], ppm=330, ground=715),
 (11, 'k-asks-angry'): dict(bg='FLAT', items=[S('S', 520), S('K', 830, True)], ppm=330, ground=715),
 (11, 'understands'): dict(bg='FLAT', items=[S('K', 450), S('S', 700), S('P', 950)], ppm=330, ground=715),
 (12, 'sells-car'): dict(bg='STREET', items=[S('K', 200), S('CAR', 820)], ppm=225, ground=725),
 (12, 'interview-day'): dict(bg='HOME', items=[S('S', 672)], ppm=340, ground=725),
 (12, 'k-asks-ride'): dict(bg='STREET', items=[S('K', 470), S('S', 830)], ppm=330, ground=720),
 (12, 'come'): dict(bg='STREET', items=[S('S', 480), S('SC', 880)], ppm=330, ground=720),
 (12, 'two-ride'): dict(bg='STREET', items=[S('S', 360), S('K', 620), S('SC', 1000)], ppm=330, ground=725),
 (12, 'k-laughs'): dict(bg='TEA', items=[S('K', 430), S('S', 690), S('SC', 1060, True)], ppm=320, ground=735),
 (12, 'weight-joke'): dict(bg='STREET', items=[S('SC', 330, True), S('S', 640), S('K', 900)], ppm=330, ground=725),
 (12, 'free-laugh'): dict(bg='TEA', items=[S('S', 360), S('K', 620), S('SC', 1010)], ppm=320, ground=735),
 (12, 'k-respect'): dict(bg='STREET', items=[S('K', 420), S('S', 700), S('SC', 1090)], ppm=330, ground=725),
 (13, 'y-job'): dict(bg='HOME', items=[S('S', 672)], ppm=340, ground=725),
 (13, 'k-job'): dict(bg='STREET', items=[S('K', 520), S('P', 800)], ppm=330, ground=720),
 (14, 'wedding-again'): dict(bg='MANDAPAM', items=[S('S', 520), S('D', 680), S('M', 830)], ppm=330, ground=735),
 (14, 'all-sit'): dict(bg='MANDAPAM', items=[S('MAMA', 540), S('ATHAI', 830)], ppm=340, ground=735),
 (14, 'mama-car'): dict(bg='MANDAPAM', items=[S('MAMA', 540), S('K', 830)], ppm=340, ground=735),
 (14, 'contrast'): dict(bg=None, items=[S('S', 250), S('D', 405), S('M', 560), S('K', 1050)], ppm=330, ground=715,
                        extra=lambda c: ImageDraw.Draw(c).line([760, 90, 760, 700], fill=(120, 105, 85), width=6)),
 (14, 'peace-scooter'): dict(bg='TEA', items=[S('SC', 880, True), S('S', 470)], ppm=330, ground=735),
 (14, 'mama-sorry'): dict(bg='MANDAPAM', items=[S('MAMA', 540), S('S', 820)], ppm=340, ground=735),
 (14, 'two-men'): dict(bg='STREET', items=[S('S', 560), S('K', 800)], ppm=330, ground=725),
 (15, 'two-years'): dict(bg='HOME', items=[S('S', 540), S('D', 760)], ppm=340, ground=725),
 (15, 'k-congrats'): dict(bg='STREET', items=[S('K', 500), S('S', 800)], ppm=330, ground=720),
 (15, 'k-asks-sell'): dict(bg='STREET', items=[S('K', 380), S('S', 640), S('SC', 1040)], ppm=330, ground=725),
 (15, 'y-looks-scooter'): dict(bg='STREET', items=[S('SC', 800), S('S', 450)], ppm=330, ground=720),
 (15, 'mem-first'): dict(bg='STREET', tone='faded', items=[S('Y', 470), S('SC', 880)], ppm=330, ground=720),
 (15, 'mem-meena'): dict(bg='STREET', tone='faded', items=[S('SC', 330), S('S', 650), S('M', 880)], ppm=330, ground=725),
 (15, 'both-grin'): dict(bg='STREET', items=[S('S', 560), S('K', 810)], ppm=330, ground=725),
 (15, 'asks-invest'): dict(bg='HOME', items=[S('S', 520), S('K', 830)], ppm=340, ground=725),
 (15, 'no-envy'): dict(bg='STREET', items=[S('CAR', 1180, True, 0.42), S('S', 330), S('SC', 700)], ppm=330, ground=725),
 (16, 'like-s'): dict(bg='STREET', items=[S('SC', 480), S('S', 900)], ppm=330, ground=725),
 (16, 'like-k'): dict(bg='STREET', items=[S('K', 200), S('CAR', 820)], ppm=225, ground=725),
 (17, 'thanks'): dict(bg='STREET', tone='night', items=[S('S', 470), S('SC', 880)], ppm=330, ground=720),
 (17, 'start-same'): dict(bg='OFFICE', items=[S('Y', 540), S('K', 830)], ppm=340, ground=705),
}

def build_one(key, spec):
    bgname = spec['bg']
    if bgname == 'RAIN':
        c = Image.new('RGBA', (W, H), (176, 184, 178, 255))
    elif bgname: c = background(PLATE[bgname])
    else: c = background(None)
    if bgname == 'RAIN': umbrella(c, 665, -10, 380)
    for code, x, flip, mult, sil in spec['items']:
        name = N[code]
        if sil:
            p = silhouette(name, flip); s = HEIGHT[name] * spec['ppm'] * mult / p.height
            q = p.resize((int(p.width * s), int(p.height * s)), Image.LANCZOS); c.alpha_composite(q, (int(x - q.width / 2), int(spec['ground'] - q.height)))
        else:
            ppm = spec['ppm'] * mult
            place(c, name, x, spec['ground'], ppm, flip=flip)
    if bgname == 'RAIN':
        rain(c)
    spec.get('extra', lambda c: None)(c)
    if spec.get('tone'): c = tone(c, spec['tone'])
    return c.convert('RGB')

def next_version(out, name):
    fs = glob.glob(os.path.join(out, name + '-v*.png'))
    return 1 + max([int(p.rsplit('-v', 1)[1][:-4]) for p in fs] or [0])

if __name__ == '__main__':
    only = {int(a) for a in sys.argv[1:]}
    for (n, id_), spec in SPEC.items():
        if only and n not in only: continue
        out = os.path.join(B.PICS, f'scene-{n:02d}', 'work'); os.makedirs(out, exist_ok=True)
        if not any(x.get('id') == id_ for x in B.PLAN[n]): print('NOT IN PLAN', n, id_); continue
        im = build_one((n, id_), spec); v = next_version(out, id_)
        im.save(os.path.join(out, f'{id_}-v{v}.png')); print('built', n, id_, 'v', v)
