"""Christmas v2: five different banner + profile designs. Run: tools/local-ai/.venv/Scripts/python.exe tools/brand/christmas-v2.py [A B C D E]
Output: channel-branding/seasons/2026-12-10_christmas_v2/<letter>-<name>/{banner-2560x1440.png, profile-3d-800.png}
"""
import sys, os, math, random
from xmas_kit import *
from PIL import Image, ImageDraw, ImageFilter

OUT = os.path.join(ROOT, "channel-branding", "seasons", "2026-12-10_christmas_v2")
SKY = [(0, (141, 211, 247)), (1, (222, 243, 253))]
WM_AVOID = [(1000, 500, 2060, 840), (480, 480, 1000, 910)]

def place_wordmark(c, dx=0, dy=0, scale=1.0):
    wm = wordmark_light(); c.paste(wm, 1026 + dx, 630 + dy, scale)

def place_pip(c, cx=770, cy=740, scale=0.17, variant="snow", **kw):
    e = emblem(variant, **kw); c.paste(e, cx - 1500 * scale, cy - 1500 * scale, scale)

def circle_out(c, path):
    im = c.im.resize((800, 800), Image.LANCZOS)
    m = Image.new("L", (1600, 1600), 0); ImageDraw.Draw(m).ellipse((0, 0, 1599, 1599), fill=255); m = m.resize((800, 800), Image.LANCZOS)
    im.putalpha(m); im.save(path, optimize=True)

def prof_pip(c, variant="snow", scale=0.29, dx=-35, dy=81, **kw):
    c.paste(emblem(variant, notes=False, **kw), dx, dy, scale)

# ------------------------------------------------------------------ A: Song Tree
def tree(c, cx, base, scale=1.0, ornaments=True):
    c.rr(cx - 22 * scale, base - 40 * scale, cx + 22 * scale, base + 6, 6, (120, 80, 52))
    tiers = [(base - 10, 340, 175), (base - 110, 285, 165), (base - 205, 225, 155), (base - 295, 165, 140)]
    for i, (yb, w, h) in enumerate(tiers):
        w *= scale; h *= scale
        pts = [(cx - w / 2, yb), (cx - w * .06, yb - h), (cx + w * .06, yb - h), (cx + w / 2, yb)]
        c.poly(pts, DGREEN); c.ell(cx, yb, w / 2, h * .13, DGREEN)
        c.poly([(cx - w / 2 + 6, yb - 3), (cx - w * .05, yb - h + 4), (cx, yb - h + 2), (cx, yb - 3)], GREEN)
        # snow on tier
        sy = yb - h
        c.poly([(cx - w * .26, yb - h * .5), (cx - w * .06, sy + 2), (cx + w * .06, sy + 2), (cx + w * .27, yb - h * .5)], WHITE)
        for k in range(-3, 4): c.ell(cx + k * w * .075, yb - h * .5 + (abs(k) % 2) * 7, w * .055, 12 * scale, WHITE)
        c.ell(cx, sy + 4, w * .06, 7 * scale, WHITE)
    ty = base - 295 * scale - 140 * scale
    flower(c, cx, ty - 14 * scale, 34 * scale, petal=(255, 214, 90), centre=CREAM, glow=True)
    if ornaments:
        cols = [GOLD, CARROT, (84, 190, 120), PINK, BLUE, GOLD, CARROT]
        spots = [(-70, -60), (60, -45), (-30, -150), (50, -190), (-90, -255), (-20, -330), (30, -270)]
        for (ox, oy), col in zip(spots, cols): note(c, cx + ox * scale, base + oy * scale, 16 * scale, col, tilt=random.Random(int(ox)).uniform(-12, 12))
        bauble(c, cx + 85 * scale, base - 75 * scale, 11 * scale, RED); bauble(c, cx - 5 * scale, base - 220 * scale, 10 * scale, BLUE)
    c.ell(cx, base + 6, 190 * scale, 22 * scale, (246, 250, 254)); c.ell(cx - 80 * scale, base + 14, 80 * scale, 14 * scale, WHITE)

def sledge(c, x, y, s=1.0):
    brown = (150, 98, 58); dk = (110, 70, 40)
    c.line([(x - 10 * s, y - 36 * s), (x + 8 * s, y - 6 * s), (x + 150 * s, y - 6 * s), (x + 170 * s, y - 30 * s)], dk, 9 * s)
    c.line([(x + 14 * s, y - 8 * s), (x + 14 * s, y - 45 * s)], dk, 7 * s); c.line([(x + 130 * s, y - 8 * s), (x + 130 * s, y - 45 * s)], dk, 7 * s)
    c.rr(x - 2 * s, y - 62 * s, x + 160 * s, y - 40 * s, 8 * s, brown)
    gift(c, x + 40 * s, y - 60 * s, 56 * s, 44 * s, (62, 147, 196), GOLD, tilt=-3)
    gift(c, x + 100 * s, y - 60 * s, 50 * s, 58 * s, PINK, WHITE, tilt=4)
    gift(c, x + 78 * s, y - 112 * s, 40 * s, 34 * s, (84, 190, 120), CARROT, tilt=-6)
    c.line([(x - 10 * s, y - 36 * s), (x - 90 * s, y - 14 * s)], (190, 60, 70), 4 * s)

def version_A():
    rng = random.Random(11)
    c = Canvas(); vgrad(c, SKY, 0, 930)
    for i in range(18): sparkle(c, rng.uniform(40, 2520), rng.uniform(30, 420), rng.uniform(6, 14), (255, 255, 255), 150)
    ground(c, lambda x: 880 + wob(1, 11, 260)(x), (248, 251, 255), (222, 236, 250), 1010, edge=(205, 224, 244))
    place_pip(c, variant="snow")
    ground(c, lambda x: 975 + wob(4, 16, 300)(x), (251, 253, 255), (214, 231, 248), 1200, edge=(200, 220, 242))
    ground(c, lambda x: 1160 + wob(7, 22, 340)(x), (244, 249, 255), (196, 216, 240), 1440, edge=(190, 212, 238))
    for (x, y, r, col, g) in [(130, 1120, 30, WHITE, 1), (360, 1290, 36, (255, 194, 209), 1), (760, 1230, 28, (255, 240, 168), 1), (1180, 1330, 34, WHITE, 1), (1650, 1250, 30, (255, 194, 209), 1), (2030, 1190, 34, (255, 240, 168), 1), (2420, 1320, 38, WHITE, 1), (950, 1090, 22, (255, 194, 209), 1), (1500, 1120, 24, WHITE, 1)]:
        flower(c, x, y, r, petal=col, glow=True, cap=True, seed=x)
    tree(c, 2285, 915)
    sledge(c, 150, 945, 1.2)
    place_wordmark(c)
    candy_text(c, 1530, 568, "Merry Christmas!", 106, GOLD)
    # note ornaments drifting from Pip to the tree, low over the snow
    cols = [GOLD, CARROT, (84, 190, 120), PINK, BLUE, GOLD, CARROT, (84, 190, 120)]
    for i in range(8):
        x = 1090 + i * 140; y = 872 + 14 * math.sin(i * 1.3)
        note(c, x, y, 25, cols[i], tilt=-14 + 28 * ((i % 2)), ribbon=True)
    snowfall(c, 5, 90, 26, avoid=WM_AVOID + [(2100, 480, 2480, 930)], y_max=1000, scale=1.2)
    return c

def profile_A():
    c = Canvas(800, 800); vgrad(c, [(0, (141, 211, 247)), (1, (224, 244, 254))], 0, 700)
    ground(c, lambda x: 640 + wob(2, 8, 90)(x), (248, 251, 255), (214, 231, 248), 800, edge=(205, 224, 244))
    prof_pip(c, "snow"); 
    rng = random.Random(3)
    for i in range(7): flake(c, rng.uniform(40, 760), rng.uniform(30, 330), rng.uniform(10, 22), 220, 2)
    note(c, 668, 262, 24, GOLD, tilt=-8)
    return c


# ------------------------------------------------------------------ shared extras
def bulbs(c, y0, amp, cols, count, swags=3):
    f = lambda x: y0 + amp * (1 - math.cos(2 * math.pi * x * swags / c.w)) / 2
    c.line([(x, f(x)) for x in range(0, c.w + 1, 8)], (28, 66, 44), 3.5, round_ends=False)
    for i in range(count):
        x = (i + .5) * c.w / count; y = f(x) + 6; col = cols[i % len(cols)]
        c.glow(x, y + 14, 26, col, 150)
        c.rr(x - 5, y - 10, x + 5, y + 2, 2, (60, 60, 60)); c.ell(x, y + 14, 10, 15, col); c.ell(x - 3, y + 9, 3, 5, (255, 255, 255))

def snow_cap(c, fn, thick=18, x0=0, x1=None):
    x1 = x1 or c.w; xs = list(range(x0, x1 + 1, 4))
    top = [(x, fn(x) - 4) for x in xs]; low = [(x, fn(x) + thick * (.6 + .4 * math.sin(x / 37.0) + .25 * math.sin(x / 13.0 + 1))) for x in xs]
    c.poly(top + low[::-1], WHITE); c.line(low, (200, 222, 244), 3, round_ends=False)

def candy_cane(c, x, y, h, w=26):
    """y = foot; vertical pole with hook at the top"""
    r = h * .16; pts = [(x, y), (x, y - h + r)] + [(x + r - r * math.cos(t / 20 * math.pi), y - h + r - r * math.sin(t / 20 * math.pi)) for t in range(0, 21)]
    c.line(pts, (255, 255, 255), w); c.line(pts, (235, 235, 240), w * .25)
    segs = 0
    import itertools
    L = Image.new("RGBA", c.im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(L); acc = 0; ptsK = c.P(pts)
    for (a, b) in zip(ptsK[:-1], ptsK[1:]):
        dx, dy = b[0] - a[0], b[1] - a[1]; ln = math.hypot(dx, dy)
        if ln == 0: continue
        steps = max(1, int(ln / (w * K * .55)))
        for i in range(steps):
            acc += 1
            if acc % 2 == 0:
                t0, t1 = i / steps, (i + 1) / steps
                d.line((a[0] + dx * t0, a[1] + dy * t0, a[0] + dx * t1, a[1] + dy * t1), fill=(214, 40, 57, 255), width=int(w * K * .92))
    # keep red only inside the white tube
    tube = Image.new("L", c.im.size, 0); ImageDraw.Draw(tube).line(ptsK, fill=255, width=int(w * K), joint="curve")
    for p in (ptsK[0], ptsK[-1]): ImageDraw.Draw(tube).ellipse((p[0] - w * K / 2, p[1] - w * K / 2, p[0] + w * K / 2, p[1] + w * K / 2), fill=255)
    L.putalpha(Image.fromarray(np.minimum(np.array(L.split()[3]), np.array(tube))))
    c.im.alpha_composite(L)

def lollipop(c, x, y, r, c1=(214, 40, 57), c2=WHITE, stick=70):
    c.line([(x, y + r * .7), (x, y + stick)], (235, 220, 200), r * .16)
    c.ell(x, y, r, r, c2)
    pts = [(x + (t / 60 * r * .88) * math.cos(t / 60 * 6.2 * math.pi), y + (t / 60 * r * .88) * math.sin(t / 60 * 6.2 * math.pi)) for t in range(0, 61)]
    c.line(pts, c1, r * .26)
    c.ell(x, y, r, r, None, outline=tuple(int(v * .85) for v in c1), width=3)
    c.ell(x - r * .38, y - r * .4, r * .22, r * .13, (255, 255, 255))

def gingerbread(c, x, y, s=1.0, wave=True):
    brown = (201, 138, 75); dk = (165, 106, 54); ic = (255, 252, 245)
    c.line([(x - 38 * s, y - 80 * s), (x - 66 * s, y - 108 * s) if wave else (x - 70 * s, y - 70 * s)], brown, 26 * s)
    c.line([(x + 38 * s, y - 80 * s), (x + 70 * s, y - 70 * s)], brown, 26 * s)
    c.line([(x - 22 * s, y - 30 * s), (x - 34 * s, y + 8 * s)], brown, 28 * s); c.line([(x + 22 * s, y - 30 * s), (x + 34 * s, y + 8 * s)], brown, 28 * s)
    c.rr(x - 38 * s, y - 106 * s, x + 38 * s, y - 14 * s, 26 * s, brown)
    c.ell(x, y - 138 * s, 44 * s, 42 * s, brown)
    for sx, sy in ((-66, -108 if wave else -70), (70, -70), (-34, 8), (34, 8)): c.ell(x + sx * s, y + sy * s - (0 if sy > -50 else 0), 6 * s, 6 * s, ic)
    c.line([(x - 40 * s, y - 56 * s), (x + 40 * s, y - 56 * s)], ic, 5 * s)
    for dy in (-90, -66, -42): c.ell(x, y + dy * s, 5.5 * s, 5.5 * s, (214, 40, 57) if dy != -66 else (62, 147, 196))
    c.ell(x - 14 * s, y - 144 * s, 5 * s, 6 * s, NAVY); c.ell(x + 14 * s, y - 144 * s, 5 * s, 6 * s, NAVY)
    c.line([(x - 12 * s, y - 126 * s), (x - 5 * s, y - 120 * s), (x + 5 * s, y - 120 * s), (x + 12 * s, y - 126 * s)], ic, 4 * s)
    c.ell(x - 26 * s, y - 132 * s, 6 * s, 4 * s, (255, 170, 160)); c.ell(x + 26 * s, y - 132 * s, 6 * s, 4 * s, (255, 170, 160))

def globe(c, cx, cy, r, inner, base=True):
    """snow globe: inner(layer_canvas) draws the scene in absolute canvas coordinates; clipped to the glass"""
    layer = Canvas(c.w, c.h, (0, 0, 0, 0)); 
    layer.glow(cx, cy, r, (255, 255, 255), 0)
    inner(layer)
    mask = Image.new("L", c.im.size, 0); ImageDraw.Draw(mask).ellipse(((cx - r) * K, (cy - r) * K, (cx + r) * K, (cy + r) * K), fill=255)
    layer.im.putalpha(Image.fromarray(np.minimum(np.array(layer.im.split()[3]), np.array(mask))))
    if base:
        y0 = cy + r * .80; y1 = y0 + r * .30
        c.poly([(cx - r * .74, y0), (cx + r * .74, y0), (cx + r * .98, y1), (cx - r * .98, y1)], (160, 28, 44))
        c.poly([(cx - r * .70, y0 + 4), (cx - r * .30, y0 + 4), (cx - r * .50, y1 - 4), (cx - r * .92, y1 - 4)], (226, 60, 76))
        c.rr(cx - r * 1.02, y1 - r * .08, cx + r * 1.02, y1 + r * .05, r * .04, GOLD)
        c.ell(cx, y0, r * .76, r * .06, GOLD)
        for i in (-.5, 0, .5): c.ell(cx + i * r * .9, (y0 + y1) / 2 + 2, r * .045, r * .045, GOLD)
    c.ell(cx, cy, r, r, (226, 243, 254)); c.im.alpha_composite(layer.im)
    c.ell(cx, cy, r, r, None, outline=(255, 255, 255), width=7)
    c.ell(cx, cy, r - 6, r - 6, None, outline=(180, 214, 240), width=3)
    hl = Image.new("RGBA", c.im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(hl)
    d.arc(((cx - r * .8) * K, (cy - r * .8) * K, (cx + r * .8) * K, (cy + r * .8) * K), 200, 260, fill=(255, 255, 255, 230), width=int(r * .07 * K))
    d.arc(((cx - r * .8) * K, (cy - r * .8) * K, (cx + r * .8) * K, (cy + r * .8) * K), 270, 285, fill=(255, 255, 255, 200), width=int(r * .07 * K))
    c.im.alpha_composite(hl)

def mini_tree(c, cx, base, s=1.0, colour=GREEN, dark=DGREEN):
    for i, (yb, w, h) in enumerate([(base, 120, 62), (base - 40, 96, 58), (base - 78, 70, 52)]):
        c.poly([(cx - w * s / 2, yb), (cx, yb - h * s), (cx + w * s / 2, yb)], colour if i % 2 else dark)
        c.poly([(cx - w * s * .2, yb - h * s * .55), (cx, yb - h * s), (cx + w * s * .2, yb - h * s * .55)], WHITE)
    c.ell(cx, base - 118 * s, 9 * s, 9 * s, GOLD)

def ribbon_banner(c, x0, x1, y0, y1, col=RED, dark=DRED):
    h = y1 - y0; t = h * .62
    c.poly([(x0 - t, y0 + t * .35), (x0 + 40, y0 + t * .35), (x0 + 40, y1 + t * .35), (x0 - t, y1 + t * .35), (x0 - t + 46, (y0 + y1) / 2 + t * .35)], dark)
    c.poly([(x1 + t, y0 + t * .35), (x1 - 40, y0 + t * .35), (x1 - 40, y1 + t * .35), (x1 + t, y1 + t * .35), (x1 + t - 46, (y0 + y1) / 2 + t * .35)], dark)
    c.poly([(x0 + 40, y1 + t * .35), (x0 + 40, y1), (x0 + 92, y1)], (110, 14, 28)); c.poly([(x1 - 40, y1 + t * .35), (x1 - 40, y1), (x1 - 92, y1)], (110, 14, 28))
    c.rr(x0, y0, x1, y1, h * .08, col); c.rr(x0, y0 + h * .06, x1, y0 + h * .17, 4, (236, 86, 100)); c.rr(x0, y1 - h * .14, x1, y1 - h * .04, 4, dark)
    c.line([(x0 + 14, y0 + 10), (x1 - 14, y0 + 10)], GOLD, 3, round_ends=False); c.line([(x0 + 14, y1 - 10), (x1 - 14, y1 - 10)], GOLD, 3, round_ends=False)
    c.rr(x0, y0, x1, y1, h * .08, None, outline=(150, 20, 38), width=2)

def snow_ridge(c, fn, top=(248, 251, 255), bot=(222, 236, 250), ymax=None, edge=(205, 224, 244)):
    ground(c, fn, top, bot, ymax or c.h, edge=edge)

# ------------------------------------------------------------------ B: Snow Globe
def version_B():
    rng = random.Random(21)
    c = Canvas(); vgrad(c, SKY, 0, 930)
    for i in range(16): sparkle(c, rng.uniform(40, 2520), rng.uniform(30, 430), rng.uniform(6, 13), (255, 255, 255), 150)
    ground(c, lambda x: 905 + wob(2, 10, 250)(x), (160, 218, 112), (124, 200, 96), 1010)
    snow_cap(c, lambda x: 905 + wob(2, 10, 250)(x), 20)
    ground(c, lambda x: 1010 + wob(5, 15, 310)(x), (92, 186, 96), (70, 168, 84), 1440)
    snow_cap(c, lambda x: 1010 + wob(5, 15, 310)(x), 26)
    # big globe
    def inner(L):
        vgrad(L, [(0, (178, 222, 250)), (1, (236, 249, 255))], 500, 880)
        L.ell(760, 905, 250, 90, (252, 254, 255)); L.ell(680, 880, 150, 40, (235, 244, 252))
        L.paste(emblem("snow"), 760 - 1500 * .14, 718 - 1500 * .14, .14)
        for i in range(26): flake(L, rng.uniform(580, 940), rng.uniform(520, 860), rng.uniform(6, 13), 230, 1.6)
        for i in range(30): L.ell(rng.uniform(580, 940), rng.uniform(520, 860), 3, 3, (255, 255, 255, 235))
    globe(c, 760, 690, 185, inner)
    # wordmark + ribbon
    place_wordmark(c, 8, -8)
    ribbon_banner(c, 1130, 1930, 838, 912)
    candy_text(c, 1530, 875, "Merry Christmas!", 62, CREAM, keyline=DRED, edge=RED, drop=False, bounce=False)
    # mini globes on the right
    for (gx, gy, gr) in [(2230, 735, 98), (2420, 850, 72)]:
        def inn(L, gx=gx, gy=gy, gr=gr):
            vgrad(L, [(0, (178, 222, 250)), (1, (236, 249, 255))], gy - gr, gy + gr)
            L.ell(gx, gy + gr * .85, gr * 1.1, gr * .42, (252, 254, 255)); mini_tree(L, gx, gy + gr * .62, gr / 100.0)
            for i in range(10): L.ell(gx + rng.uniform(-gr, gr) * .8, gy + rng.uniform(-gr, gr) * .8, 2.6, 2.6, (255, 255, 255, 240))
        globe(c, gx, gy, gr, inn)
    for (x, y, r, col) in [(130, 1120, 30, WHITE), (360, 1290, 36, (255, 194, 209)), (760, 1230, 28, (255, 240, 168)), (1180, 1330, 34, WHITE), (1650, 1250, 30, (255, 194, 209)), (2030, 1190, 34, (255, 240, 168)), (2420, 1320, 38, WHITE)]:
        flower(c, x, y, r, petal=col, glow=True, cap=True, seed=x)
    bulbs(c, 16, 80, [(235, 60, 70), GOLD, (84, 190, 120), (90, 170, 235)], 21)
    snowfall(c, 9, 90, 22, avoid=WM_AVOID + [(520, 500, 1000, 940), (2100, 600, 2520, 940)], y_max=1000, scale=1.2)
    return c

def profile_B():
    c = Canvas(800, 800); vgrad(c, [(0, (150, 214, 248)), (1, (236, 249, 255))], 0, 800)
    ground(c, lambda x: 655 + wob(2, 8, 90)(x), (252, 254, 255), (226, 240, 252), 800, edge=(205, 224, 244)); prof_pip(c, "snow")
    rng = random.Random(8)
    for i in range(10): flake(c, rng.uniform(40, 760), rng.uniform(30, 520), rng.uniform(8, 20), 225, 2)
    for i in range(34): c.ell(rng.uniform(20, 780), rng.uniform(20, 760), 3, 3, (255, 255, 255))
    # glass dome look
    hl = Image.new("RGBA", c.im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(hl)
    d.arc((60 * K, 60 * K, 740 * K, 740 * K), 195, 262, fill=(255, 255, 255, 235), width=18 * K); d.arc((60 * K, 60 * K, 740 * K, 740 * K), 270, 290, fill=(255, 255, 255, 210), width=18 * K)
    d.arc((8 * K, 8 * K, 792 * K, 792 * K), 0, 360, fill=(255, 255, 255, 235), width=16 * K); d.arc((24 * K, 24 * K, 776 * K, 776 * K), 0, 360, fill=(170, 205, 236, 190), width=5 * K)
    c.im.alpha_composite(hl); return c

# ------------------------------------------------------------------ C: Gift Pop
def version_C():
    rng = random.Random(31)
    c = Canvas(); vgrad(c, SKY, 0, 930)
    for i in range(20): sparkle(c, rng.uniform(40, 2520), rng.uniform(30, 430), rng.uniform(6, 13), (255, 255, 255), 150)
    ground(c, lambda x: 900 + wob(1, 10, 270)(x), (248, 251, 255), (222, 236, 250), 1010, edge=(205, 224, 244))
    ground(c, lambda x: 1030 + wob(4, 16, 300)(x), (251, 253, 255), (206, 225, 246), 1440, edge=(196, 218, 242))
    # confetti in the snow and sky
    cols = [RED, GOLD, (84, 190, 120), (62, 147, 196), PINK, CARROT]
    for i in range(120):
        x, y = rng.uniform(0, 2560), rng.uniform(40, 1400)
        if any(a <= x <= b and cc <= y <= dd for a, cc, b, dd in WM_AVOID): continue
        c.line([(x, y), (x + rng.uniform(-10, 10), y + rng.uniform(6, 14))], cols[i % 6], 5)
    # the box (blue), Pip rising out of it
    bx0, bx1 = 590, 950; top = 862
    c.ell(770, top, 178, 26, (30, 52, 110))                               # dark inside
    c.ell(770, top - 6, 100, 78, (125, 205, 238)); c.ell(770, top - 4, 62, 50, CREAM)   # Pip's body
    c.rr(bx0, top, bx1, 1080, 14, (62, 147, 196)); c.rr(bx0, top, bx0 + 50, 1080, 10, (46, 116, 160))
    c.rr(bx0 - 22, top - 6, bx1 + 22, top + 52, 12, (82, 168, 216)); c.rr(bx0 - 22, top + 40, bx1 + 22, top + 52, 6, (46, 116, 160))
    c.rr(748, top - 6, 792, 1080, 4, GOLD); c.rr(748, top - 6, 760, 1080, 3, (255, 222, 120))
    place_pip(c, variant="cutout")
    # bow on the front
    by = top + 44
    for sg in (-1, 1):
        c.ell(770 + sg * 66, by - 22, 66, 40, GOLD); c.ell(770 + sg * 66, by - 22, 38, 22, (225, 160, 30))
        c.poly([(770 + sg * 10, by + 4), (770 + sg * 66, by + 100), (770 + sg * 30, by + 106), (770, by + 16)], (240, 178, 44))
    c.ell(770, by - 10, 24, 24, (255, 214, 90))
    # leaning lid
    lid = Canvas(420, 150, (0, 0, 0, 0)); lid.rr(10, 40, 410, 140, 14, (62, 147, 196)); lid.rr(10, 34, 410, 80, 14, (82, 168, 216)); lid.rr(190, 34, 230, 140, 4, GOLD)
    for sg in (-1, 1): lid.ell(210 + sg * 56, 28, 56, 34, GOLD); lid.ell(210 + sg * 56, 28, 32, 18, (225, 160, 30))
    lid.ell(210, 40, 20, 20, (255, 214, 90))
    li = lid.im.rotate(-24, resample=Image.BICUBIC, expand=True); c.im.alpha_composite(li, (int(500 * K), int(840 * K)))
    # long gold ribbon streaming right under the wordmark
    pts = [(960 + t * 4.4, 902 + 13 * math.sin(t / 15.0)) for t in range(0, 232)]
    c.line(pts, (240, 178, 44), 22); c.line([(x, y - 5) for x, y in pts], (255, 222, 120), 6)
    cx0, cy0 = pts[-1]
    curl = [(cx0 + 28 * math.sin(t / 8.0) * (1 - t / 60.0) , cy0 + 8 + t * 1.3 - 20 * math.cos(t / 8.0) * (1 - t / 60.0)) for t in range(0, 60)]
    c.line([pts[-1]] + curl, (240, 178, 44), 18)
    # gift pile on the right
    gift(c, 2230, 930, 160, 120, (214, 40, 57), WHITE, tilt=-2); gift(c, 2370, 930, 130, 100, (84, 190, 120), GOLD, tilt=3)
    gift(c, 2290, 820, 120, 90, PINK, (62, 147, 196), tilt=-5); gift(c, 2440, 835, 90, 76, GOLD, RED, tilt=6)
    place_wordmark(c)
    # gift tag with the greeting
    tagw, tagh = 960, 118
    T = Canvas(tagw + 80, tagh + 40, (0, 0, 0, 0))
    T.poly([(30, 20), (tagw + 30, 20), (tagw + 30, tagh + 20), (30, tagh + 20), (0, tagh / 2 + 20)], (214, 40, 57))
    T.poly([(40, 28), (tagw + 20, 28), (tagw + 20, tagh + 12), (40, tagh + 12), (14, tagh / 2 + 20)], (255, 250, 242))
    T.ell(42, tagh / 2 + 20, 11, 11, (160, 190, 220))
    ti = T.im.rotate(-2, resample=Image.BICUBIC, expand=True); c.im.alpha_composite(ti, (int((1060) * K), int(516 * K)))
    c.line([(1100, 576), (1010, 560), (960, 600)], (214, 40, 57), 4)
    candy_text(c, 1560, 578, "Merry Christmas!", 92, RED, keyline=DRED, edge=(255, 250, 242), drop=False)
    for (x, y, r, col) in [(130, 1120, 30, WHITE), (360, 1290, 36, (255, 194, 209)), (1180, 1330, 34, WHITE), (1650, 1250, 30, (255, 194, 209)), (2030, 1190, 34, (255, 240, 168)), (2420, 1320, 38, WHITE)]:
        flower(c, x, y, r, petal=col, glow=True, cap=True, seed=x)
    gift(c, 480, 1230, 120, 90, (62, 147, 196), GOLD, tilt=-4); gift(c, 1500, 1170, 110, 84, (84, 190, 120), WHITE, tilt=3)
    snowfall(c, 4, 80, 20, avoid=WM_AVOID + [(520, 500, 1000, 940)], y_max=1000, scale=1.2)
    return c

def profile_C():
    c = Canvas(800, 800); vgrad(c, [(0, (150, 214, 248)), (1, (236, 249, 255))], 0, 800)
    rng = random.Random(12); cols = [RED, GOLD, (84, 190, 120), (62, 147, 196), PINK, CARROT]
    for i in range(70):
        x, y = rng.uniform(10, 790), rng.uniform(10, 760); c.line([(x, y), (x + rng.uniform(-9, 9), y + rng.uniform(5, 13))], cols[i % 6], 5)
    top = 690
    c.ell(400, top, 270, 36, (30, 52, 110)); c.ell(400, top - 14, 150, 120, (125, 205, 238)); c.ell(400, top - 10, 90, 70, CREAM)
    c.rr(95, top, 705, 860, 20, (62, 147, 196)); c.rr(60, top - 8, 740, top + 62, 16, (82, 168, 216)); c.rr(60, top + 50, 740, top + 62, 6, (46, 116, 160))
    c.rr(366, top - 8, 434, 860, 5, GOLD)
    prof_pip(c, "cutout", dy=30)
    for sg in (-1, 1): c.ell(400 + sg * 80, top + 40, 80, 44, GOLD); c.ell(400 + sg * 80, top + 40, 46, 24, (225, 160, 30))
    c.ell(400, top + 54, 28, 28, (255, 214, 90)); return c

# ------------------------------------------------------------------ D: Starry Night
def version_D():
    rng = random.Random(41)
    c = Canvas(); vgrad(c, [(0, (14, 22, 66)), (.55, (36, 56, 140)), (1, (98, 140, 210))], 0, 960)
    # aurora
    for (col, y0, amp, ph, a) in [((90, 235, 170), 250, 60, 0, 60), ((120, 200, 255), 330, 50, 2, 45), ((236, 130, 210), 190, 70, 4, 40)]:
        L = Image.new("RGBA", c.im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(L)
        top = [(x, y0 + amp * math.sin(x / 330 + ph)) for x in range(0, 2561, 20)]; bot = [(x, y + 150 + 40 * math.sin(x / 190 + ph)) for x, y in top]
        d.polygon([(x * K, y * K) for x, y in top + bot[::-1]], fill=col + (a,)); L = L.filter(ImageFilter.GaussianBlur(40 * K)); c.im.alpha_composite(L)
    for i in range(260):
        x, y = rng.uniform(0, 2560), rng.uniform(0, 860); r = rng.choice([1.6, 2, 2.6, 3.4]); a = rng.randint(120, 255)
        L = Image.new("RGBA", c.im.size, (0, 0, 0, 0)); ImageDraw.Draw(L).ellipse(((x - r) * K, (y - r) * K, (x + r) * K, (y + r) * K), fill=(255, 250, 225, a)); c.im.alpha_composite(L)
    for i in range(16): sparkle(c, rng.uniform(60, 2500), rng.uniform(40, 700), rng.uniform(9, 18), (255, 245, 205), 230)
    # moon + sleigh
    c.glow(2150, 300, 130, (255, 240, 190), 120); c.ell(2150, 300, 128, 128, (255, 246, 214)); c.ell(2108, 262, 28, 28, (246, 230, 190)); c.ell(2200, 346, 18, 18, (246, 230, 190)); c.ell(2184, 252, 13, 13, (246, 230, 190))
    sl = (30, 38, 88); sx, sy = 2150, 300
    c.poly([(sx - 92, sy + 6), (sx - 40, sy + 6), (sx - 28, sy - 30), (sx + 12, sy - 30), (sx + 6, sy + 12), (sx - 96, sy + 20)], sl)
    c.line([(sx - 104, sy + 34), (sx + 18, sy + 34)], sl, 7); c.line([(sx + 8, sy + 34), (sx + 34, sy + 6)], sl, 7)
    c.ell(sx - 6, sy - 38, 14, 14, sl); c.poly([(sx - 19, sy - 44), (sx - 6, sy - 76), (sx + 7, sy - 44)], sl); c.ell(sx - 6, sy - 78, 6, 6, sl)
    c.rr(sx - 86, sy - 38, sx - 50, sy - 6, 8, sl)
    for k in range(3):
        rx = sx - 220 - k * 120; ry = sy - 6 - 8 * k
        c.line([(rx + 120, ry + 14) if k else (sx - 100, sy + 12), (rx + 20, ry + 8)], sl, 2.5)
        c.ell(rx, ry, 34, 17, sl); c.ell(rx - 38, ry - 12, 13, 10, sl)
        c.line([(rx - 44, ry - 20), (rx - 54, ry - 46), (rx - 70, ry - 52)], sl, 3.5); c.line([(rx - 50, ry - 34), (rx - 38, ry - 52)], sl, 3.5)
        c.line([(rx - 26, ry + 8), (rx - 48, ry + 36)], sl, 5); c.line([(rx + 24, ry + 8), (rx + 52, ry + 28)], sl, 5); c.line([(rx - 8, ry + 10), (rx - 22, ry + 38)], sl, 5); c.line([(rx + 14, ry + 10), (rx + 30, ry + 40)], sl, 5)
        c.ell(rx - 46, ry - 12, 3, 3, (255, 90, 90)) if k == 0 else None
    # far hills, mid snow, front snow
    ground(c, lambda x: 860 + wob(1, 22, 300)(x), (66, 92, 168), (44, 64, 136), 1000)
    ground(c, lambda x: 920 + wob(3, 14, 260)(x), (204, 224, 248), (150, 180, 228), 1080, edge=(240, 248, 255), edge_w=4)
    # cabin with warm windows
    cx, cy = 2320, 930
    c.rr(cx - 100, cy - 90, cx + 100, cy + 40, 6, (96, 60, 56)); c.poly([(cx - 122, cy - 86), (cx, cy - 172), (cx + 122, cy - 86)], (236, 244, 255)); c.poly([(cx - 122, cy - 86), (cx, cy - 172), (cx, cy - 150), (cx - 100, cy - 80)], (190, 210, 238))
    for wx in (-52, 52):
        c.glow(cx + wx, cy - 36, 34, (255, 200, 90), 150); c.rr(cx + wx - 24, cy - 60, cx + wx + 24, cy - 14, 4, (255, 206, 100)); c.line([(cx + wx, cy - 60), (cx + wx, cy - 14)], (150, 100, 60), 3); c.line([(cx + wx - 24, cy - 37), (cx + wx + 24, cy - 37)], (150, 100, 60), 3)
    c.rr(cx + 52, cy - 168, cx + 82, cy - 120, 3, (120, 80, 70)); c.ell(cx + 66, cy - 172, 18, 7, WHITE)
    mini_tree(c, 2060, 940, 1.0, (46, 120, 100), (34, 90, 86)); mini_tree(c, 2520, 960, 1.2, (46, 120, 100), (34, 90, 86))
    ground(c, lambda x: 1090 + wob(6, 24, 340)(x), (226, 238, 254), (140, 170, 224), 1440, edge=(246, 251, 255), edge_w=4)
    # lockup (approved dark lockup, centred in the safe area)
    lk = wordmark_dark_lockup(); bb = lk.getbbox(); lk = lk.crop(bb); sc = 300 / lk.height
    c.paste(lk, 1280 - lk.width * sc / 2, 612, sc)
    candy_text(c, 1280, 566, "Merry Christmas!", 86, GOLD)
    for (x, y, r, col) in [(130, 1180, 30, (255, 244, 200)), (420, 1300, 36, (255, 214, 224)), (880, 1230, 28, (255, 244, 200)), (1420, 1330, 34, (255, 244, 200)), (1800, 1240, 30, (255, 214, 224)), (2150, 1180, 34, (255, 244, 200)), (2440, 1320, 38, (255, 214, 224))]:
        flower(c, x, y, r, petal=col, centre=(255, 214, 90), glow=True, cap=True, seed=x)
    bulbs(c, 14, 70, [(255, 120, 130), GOLD, (130, 240, 170), (130, 190, 255)], 23)
    snowfall(c, 6, 70, 16, avoid=[(780, 540, 1790, 930)], y_max=1000, scale=1.1)
    return c

def profile_D():
    c = Canvas(800, 800); vgrad(c, [(0, (16, 24, 70)), (.6, (40, 62, 150)), (1, (100, 142, 212))], 0, 760)
    rng = random.Random(14)
    for i in range(90):
        x, y = rng.uniform(10, 790), rng.uniform(10, 560); r = rng.choice([1.4, 2, 2.8]); c.ell(x, y, r, r, (255, 250, 225))
    for i in range(7): sparkle(c, rng.uniform(60, 740), rng.uniform(40, 360), rng.uniform(9, 16), (255, 245, 205), 235)
    c.glow(640, 150, 70, (255, 240, 190), 120); c.ell(640, 150, 58, 58, (255, 246, 214)); c.ell(658, 134, 12, 12, (246, 230, 190)); c.ell(622, 170, 9, 9, (246, 230, 190))
    c.glow(400, 470, 280, (80, 120, 220), 70)
    ground(c, lambda x: 650 + wob(2, 8, 90)(x), (214, 230, 250), (150, 180, 228), 800, edge=(240, 248, 255)); prof_pip(c, "snow")
    flower(c, 90, 720, 30, petal=(255, 244, 200), centre=(255, 214, 90), glow=True, cap=True); flower(c, 720, 735, 26, petal=(255, 214, 224), centre=(255, 214, 90), glow=True, cap=True, seed=2)
    note(c, 668, 262, 24, GOLD, tilt=-8); return c

# ------------------------------------------------------------------ E: Candy Meadow
def version_E():
    rng = random.Random(51)
    c = Canvas(); vgrad(c, [(0, (160, 218, 250)), (.7, (222, 238, 252)), (1, (255, 226, 238))], 0, 930)
    for i in range(160):
        x, y = rng.uniform(0, 2560), rng.uniform(30, 880)
        if any(a <= x <= b and cc <= y <= dd for a, cc, b, dd in WM_AVOID): continue
        col = [RED, GOLD, (84, 190, 120), (62, 147, 196), PINK, WHITE][i % 6]
        t = rng.uniform(0, math.pi); c.line([(x, y), (x + 11 * math.cos(t), y + 11 * math.sin(t))], col, 5)
    # frosted hills with icing drips
    f1 = lambda x: 892 + wob(2, 10, 250)(x)
    ground(c, f1, (176, 236, 206), (140, 222, 184), 1010)
    place_pip(c, variant="meadow")
    ground(c, lambda x: 910 + wob(3, 5, 200)(x), (160, 230, 196), (140, 222, 184), 1010)
    f2 = lambda x: 960 + wob(5, 12, 280)(x)
    ground(c, f2, (255, 196, 214), (246, 160, 190), 1160)
    xs = list(range(0, 2561, 6)); c.poly([(x, f2(x) - 6) for x in xs] + [(x, f2(x) + 20 + 10 * math.sin(x / 41.0)) for x in xs[::-1]], WHITE)
    x = 20
    while x < 2560:
        h = rng.uniform(26, 64); c.rr(x, f2(x) + 8, x + 22, f2(x) + 8 + h, 11, WHITE); x += rng.uniform(70, 150)
    f3 = lambda x: 1110 + wob(8, 18, 330)(x)
    ground(c, f3, (176, 236, 206), (128, 214, 176), 1440)
    xs = list(range(0, 2561, 6)); c.poly([(x, f3(x) - 6) for x in xs] + [(x, f3(x) + 22 + 9 * math.sin(x / 37.0)) for x in xs[::-1]], WHITE)
    x = 60
    while x < 2560:
        h = rng.uniform(24, 58); c.rr(x, f3(x) + 8, x + 22, f3(x) + 8 + h, 11, WHITE); x += rng.uniform(80, 160)
    # lollipop garden
    lp = [(1, 1230, 44, RED), (300, 1330, 52, (84, 190, 120)), (640, 1250, 40, GOLD), (1000, 1340, 48, RED), (1400, 1240, 42, (62, 147, 196)), (1760, 1320, 54, RED), (2100, 1235, 42, (84, 190, 120)), (2440, 1330, 50, GOLD)]
    for (x, y, r, col) in lp[1:]: lollipop(c, x, y, r, col, WHITE, stick=96)
    lollipop(c, 130, 1160, 38, RED, WHITE, 90)
    # candy canes frame, gingerbread friends
    candy_cane(c, 430, 940, 470, 30); candy_cane(c, 2135, 940, 470, 30)
    gingerbread(c, 2260, 930, 1.05); gingerbread(c, 2410, 944, .92, wave=False)
    place_wordmark(c)
    candy_text(c, 1530, 568, "Merry Christmas!", 106, RED, keyline=DRED, edge=WHITE)
    sparkle(c, 1110, 536, 20, (255, 255, 255), 255); sparkle(c, 1985, 600, 16, (255, 255, 255), 255)
    bulbs(c, 14, 80, [(235, 60, 70), GOLD, (84, 190, 120), (90, 170, 235), PINK], 21)
    snowfall(c, 2, 40, 10, avoid=WM_AVOID, y_max=900, scale=1.0, tint=(255, 255, 255))
    return c

def profile_E():
    c = Canvas(800, 800); vgrad(c, [(0, (160, 218, 250)), (1, (255, 226, 238))], 0, 780)
    rng = random.Random(15)
    for i in range(70):
        x, y = rng.uniform(10, 790), rng.uniform(10, 560); col = [RED, GOLD, (84, 190, 120), (62, 147, 196), PINK, WHITE][i % 6]
        t = rng.uniform(0, math.pi); c.line([(x, y), (x + 9 * math.cos(t), y + 9 * math.sin(t))], col, 5)
    ground(c, lambda x: 655 + wob(2, 8, 90)(x), (176, 236, 206), (140, 222, 184), 800)
    prof_pip(c, "meadow")
    ground(c, lambda x: 735 + wob(5, 6, 80)(x), (255, 196, 214), (246, 160, 190), 800)
    xs = list(range(0, 801, 4)); f = lambda x: 735 + wob(5, 6, 80)(x); c.poly([(x, f(x) - 5) for x in xs] + [(x, f(x) + 14) for x in xs[::-1]], WHITE)
    lollipop(c, 110, 700, 36, RED, WHITE, 70); lollipop(c, 700, 715, 30, (84, 190, 120), WHITE, 70)
    # candy-stripe ring
    ring = Image.new("RGBA", c.im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(ring)
    for i in range(36):
        d.pieslice((0, 0, 800 * K, 800 * K), i * 10, i * 10 + 10, fill=(214, 40, 57, 255) if i % 2 else (255, 255, 255, 255))
    d.ellipse((34 * K, 34 * K, 766 * K, 766 * K), fill=(0, 0, 0, 0)); c.im.alpha_composite(ring)
    cv = Image.new("RGBA", c.im.size, (0, 0, 0, 0)); ImageDraw.Draw(cv).ellipse((34 * K, 34 * K, 766 * K, 766 * K), outline=(255, 255, 255, 255), width=5 * K); c.im.alpha_composite(cv)
    return c

VERSIONS = {
    "A": ("A-song-tree", version_A, profile_A), "B": ("B-snow-globe", version_B, profile_B), "C": ("C-gift-pop", version_C, profile_C),
    "D": ("D-starry-night", version_D, profile_D), "E": ("E-candy-meadow", version_E, profile_E),
}

def contact_sheet():
    names = [v[0] for v in VERSIONS.values()]
    sh = Image.new("RGB", (2000, 5 * 520 + 20), (245, 247, 250)); d = ImageDraw.Draw(sh)
    from PIL import ImageFont as F
    f = F.truetype("C:/Windows/Fonts/segoeuib.ttf", 22)
    for i, n in enumerate(names):
        b = Image.open(os.path.join(OUT, n, "banner-2560x1440.png")); y = 20 + i * 520
        d.text((20, y), n, fill=(35, 48, 95), font=f)
        sh.paste(b.resize((880, 495)), (20, y + 28))
        ph = b.crop(SAFE).resize((int((SAFE[2] - SAFE[0]) * 0.5), int((SAFE[3] - SAFE[1]) * 0.5)))   # what a phone / the guaranteed area shows
        sh.paste(ph, (920, y + 28)); d.text((920, y + 28 + ph.height + 6), "phone / safe area", fill=(90, 100, 130), font=F.truetype("C:/Windows/Fonts/segoeui.ttf", 16))
        p = Image.open(os.path.join(OUT, n, "profile-3d-800.png")).convert("RGBA"); bg = Image.new("RGBA", (800, 800), (255, 255, 255, 255)); bg.alpha_composite(p)
        sh.paste(bg.convert("RGB").resize((200, 200)), (1730, y + 28)); sh.paste(bg.convert("RGB").resize((98, 98)), (1730, y + 240)); sh.paste(bg.convert("RGB").resize((36, 36)), (1850, y + 240))
    sh.save(os.path.join(OUT, "contact-sheet.png"), optimize=True)

if __name__ == "__main__":
    want = [a.upper() for a in sys.argv[1:]] or list(VERSIONS)
    for k in want:
        name, vb, vp = VERSIONS[k]; d = os.path.join(OUT, name); os.makedirs(d, exist_ok=True)
        vb().out().save(os.path.join(d, "banner-2560x1440.png"), optimize=True)
        circle_out(vp(), os.path.join(d, "profile-3d-800.png")); print("wrote", name)
    contact_sheet()
