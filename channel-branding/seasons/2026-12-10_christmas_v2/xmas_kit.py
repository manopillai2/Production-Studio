"""Drawing kit for the seasonal channel banners (shared by christmas-v2.py and future festivals).
Everything is drawn at K x resolution and downsampled, so edges are smooth. Brand colours from assets/brand/v1/BRAND-GUIDE.md.
Approved artwork is reused, never redrawn: 3D Pip emblem, brand wordmark (cut from the approved banner), dark lockup.
"""
import math, os, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
BRAND = os.path.join(ROOT, "assets", "brand", "v1")
K = 2  # supersampling
W, H = 2560, 1440
SAFE = (507, 508, 2053, 931)

NAVY = (35, 48, 95); GOLD = (255, 197, 61); WHITE = (255, 255, 255)
RED = (214, 40, 57); DRED = (160, 22, 42); GREEN = (44, 154, 85); DGREEN = (28, 112, 62)
CREAM = (255, 249, 240); PINK = (245, 155, 176); BLUE = (116, 198, 236); CARROT = (245, 139, 69); MEADOW = (76, 175, 90)

# ---------------------------------------------------------------- canvas
class Canvas:
    def __init__(self, w=W, h=H, bg=(0, 0, 0, 255)):
        self.w, self.h = w, h
        self.im = Image.new("RGBA", (w * K, h * K), bg)
        self.d = ImageDraw.Draw(self.im)
    def P(self, pts): return [(x * K, y * K) for x, y in pts]
    def poly(self, pts, fill, outline=None): self.d.polygon(self.P(pts), fill=fill, outline=outline)
    def ell(self, cx, cy, rx, ry, fill, outline=None, width=0):
        self.d.ellipse((( cx - rx) * K, (cy - ry) * K, (cx + rx) * K, (cy + ry) * K), fill=fill, outline=outline, width=int(width * K))
    def line(self, pts, fill, width, round_ends=True):
        pts = self.P(pts); self.d.line(pts, fill=fill, width=max(1, int(width * K)), joint="curve")
        if round_ends:
            r = width * K / 2
            for p in (pts[0], pts[-1]): self.d.ellipse((p[0] - r, p[1] - r, p[0] + r, p[1] + r), fill=fill)
    def rr(self, x0, y0, x1, y1, r, fill, outline=None, width=0):
        self.d.rounded_rectangle((x0 * K, y0 * K, x1 * K, y1 * K), radius=r * K, fill=fill, outline=outline, width=int(width * K))
    def paste(self, img, x, y, scale=1.0, opacity=1.0):
        """img: RGBA at its native size; placed with its top-left at (x, y) in canvas units after scaling."""
        w, h = max(1, int(img.width * scale * K)), max(1, int(img.height * scale * K))
        r = img.resize((w, h), Image.LANCZOS)
        if opacity < 1: r.putalpha(r.split()[3].point(lambda v: int(v * opacity)))
        self.im.alpha_composite(r, (int(x * K), int(y * K)))
    def over(self, layer, x=0, y=0): self.im.alpha_composite(layer, (int(x * K), int(y * K)))
    def glow(self, cx, cy, r, color, alpha=120, blur=None):
        """soft round glow (layer is large enough that the blur never reaches its edge)"""
        n = int(r * 7 * K); L = Image.new("RGBA", (n, n), (0, 0, 0, 0)); ImageDraw.Draw(L).ellipse((n/2 - r*K, n/2 - r*K, n/2 + r*K, n/2 + r*K), fill=color + (alpha,))
        L = L.filter(ImageFilter.GaussianBlur(blur or r * K * 0.45)); self.im.alpha_composite(L, (int(cx * K - n / 2), int(cy * K - n / 2)))
    def out(self, size=(W, H)):
        return self.im.convert("RGB").resize(size, Image.LANCZOS)

def vgrad(c, stops, y0=0, y1=None):
    """vertical gradient over the whole canvas; stops = [(t, (r,g,b)), ...] with t 0..1 between y0 and y1"""
    y1 = y1 or c.h
    h = c.h * K; ys = np.linspace(0, c.h, h)
    t = np.clip((ys - y0) / max(1, (y1 - y0)), 0, 1)
    tt = [s[0] for s in stops]; out = np.zeros((h, 3))
    for ch in range(3): out[:, ch] = np.interp(t, tt, [s[1][ch] for s in stops])
    arr = np.repeat(out[:, None, :], c.w * K, axis=1).astype(np.uint8)
    c.im.paste(Image.fromarray(arr, "RGB").convert("RGBA"), (0, 0)); c.d = ImageDraw.Draw(c.im)

def ground(c, fn, top, bottom, y_max=None, edge=None, edge_w=5, x0=0, x1=None):
    """Fill below the ridge y=fn(x) with a vertical gradient top->bottom; optional edge line colour."""
    x1 = x1 or c.w; y_max = y_max or c.h
    xs = np.arange(x0, x1 + 1, 4); ys = [fn(x) for x in xs]
    pts = [(x, y) for x, y in zip(xs, ys)] + [(x1, c.h), (x0, c.h)]
    mask = Image.new("L", c.im.size, 0); ImageDraw.Draw(mask).polygon([(x * K, y * K) for x, y in pts], fill=255)
    ymin = min(ys); span = max(1, y_max - ymin)
    hh = c.h * K; t = np.clip((np.linspace(0, c.h, hh) - ymin) / span, 0, 1)
    arr = np.zeros((hh, c.w * K, 3), np.uint8)
    for ch in range(3): arr[:, :, ch] = (top[ch] + (bottom[ch] - top[ch]) * t)[:, None]
    layer = Image.fromarray(arr, "RGB").convert("RGBA"); layer.putalpha(mask)
    c.im.alpha_composite(layer)
    if edge: c.line([(x, y) for x, y in zip(xs, ys)], edge, edge_w, round_ends=False)

def wob(seed, amp, wl, ph=0): return lambda x: amp * math.sin(x / wl + seed + ph) + amp * 0.45 * math.sin(x / (wl * 0.43) + seed * 2.1)

# ---------------------------------------------------------------- fonts and text
FONT = os.path.join(BRAND, "fonts", "Fredoka-Variable.ttf")
def font(size, weight=700):
    f = ImageFont.truetype(FONT, int(size * K)); f.set_variation_by_axes([weight, 100]); return f

def candy_text(c, cx, cy, text, size, fill=GOLD, bounce=True, keyline=NAVY, edge=WHITE, drop=True, seed=3, spacing=0.02, glow=None):
    """Brand-style lettering: coloured fill, navy keyline, white edge, navy drop shadow, small per-letter tilt and lift.
    Drawn in stages (all shadows, all edges, all keylines, all fills) so neighbouring letters never cover each other."""
    f = font(size); rng = random.Random(seed)
    adv = [f.getlength(ch) / K + size * spacing for ch in text]; total = sum(adv)
    ow, kw = size * 0.17, size * 0.075
    if glow: c.glow(cx, cy, total * 0.32, glow, 80, blur=size * 1.0)
    n = int(size * 1.9 * K); letters = []; x = cx - total / 2
    for ch, a in zip(text, adv):
        if ch != " ": letters.append((ch, a, x, rng.uniform(-3, 3) if bounce else 0, (rng.uniform(-6, 6) * size / 110) if bounce else 0))
        x += a
    stages = ([("shadow",)] if drop else []) + [("edge",), ("key",), ("fill",)]
    for (stage,) in stages:
        for ch, a, lx, ang, lift in letters:
            L = Image.new("RGBA", (n, n), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
            o = (n // 2 - int(a * K / 2), n // 2 - int(size * 0.62 * K))
            if stage == "shadow": d.text((o[0] + size * 0.04 * K, o[1] + size * 0.07 * K), ch, font=f, fill=keyline, stroke_width=int(ow * K), stroke_fill=keyline)
            elif stage == "edge": d.text(o, ch, font=f, fill=edge, stroke_width=int(ow * K), stroke_fill=edge)
            elif stage == "key": d.text(o, ch, font=f, fill=keyline, stroke_width=int(kw * K), stroke_fill=keyline)
            else: d.text(o, ch, font=f, fill=fill)
            L = L.rotate(ang, resample=Image.BICUBIC)
            c.im.alpha_composite(L, (int((lx + a / 2) * K - n / 2), int((cy + lift) * K - n / 2)))
    return total

# ---------------------------------------------------------------- approved brand art
_cache = {}
def emblem(variant="snow", hat=True, hat_scale=1.0, notes=True):
    """Approved 3D Pip emblem. variant: 'snow' hills turned to snow | 'meadow' original | 'cutout' no hill, no flowers (for a box)."""
    key = (variant, hat, hat_scale, notes)
    if key in _cache: return _cache[key].copy()
    im = Image.open(os.path.join(BRAND, "05-3d", "pip-3d-emblem-transparent.png")).convert("RGBA")
    a = np.array(im).astype(np.int32); h = a.shape[0]
    r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    ys = np.arange(h)[:, None] * np.ones((1, a.shape[1]), int)
    green = (g > r + 18) & (g > b + 18) & (ys > 1750)
    if variant == "snow":
        lum = (0.3 * r + 0.59 * g + 0.11 * b) / 255.0
        shade = np.clip(0.93 + 0.45 * (lum - 0.65), 0.88, 1.0)
        for ch, base in enumerate((252, 253, 255)): a[..., ch] = np.where(green, base * shade - (10, 4, 0)[ch] * (1 - shade) * 8, a[..., ch])
    elif variant == "cutout":
        xs = np.arange(a.shape[1])[None, :] * np.ones((h, 1), int)
        kill = green | ((ys > 2300)) | ((ys > 1800) & ((xs < 850) | (xs > 2400)))
        a[..., 3] = np.where(kill, 0, al)
    if not notes:
        a[1050:1500, 250:600, 3] = 0; a[900:1350, 2450:2850, 3] = 0
    im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), "RGBA")
    if hat: put_hat(im, 1470, 1095, 800 * hat_scale, 7)
    _cache[key] = im
    return im.copy()

def bez(p0, p1, p2, p3, n=40):
    return [((1-t)**3*p0[0]+3*(1-t)**2*t*p1[0]+3*(1-t)*t*t*p2[0]+t**3*p3[0], (1-t)**3*p0[1]+3*(1-t)**2*t*p1[1]+3*(1-t)*t*t*p2[1]+t**3*p3[1]) for t in [i/n for i in range(n+1)]]

def santa_hat_img(Wd, body=RED, dark=DRED, fur=WHITE, pom=WHITE):
    s = 3; cw, ch = int(Wd * 1.9 * s), int(Wd * 1.7 * s)
    im = Image.new("RGBA", (cw, ch), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    cx, cy = cw * 0.42, ch * 0.80; w = Wd * s; Pt = lambda x, y: (cx + x * w, cy + y * w)
    bodyp = bez(Pt(-.5, 0), Pt(-.55, -.55), Pt(-.1, -.95), Pt(.55, -.62)) + bez(Pt(.55, -.62), Pt(.35, -.55), Pt(.52, -.2), Pt(.5, 0))[1:]
    d.polygon(bodyp, fill=body)
    d.polygon(bez(Pt(.12, -.02), Pt(.3, -.3), Pt(.3, -.5), Pt(.55, -.62)) + bez(Pt(.55, -.62), Pt(.4, -.55), Pt(.52, -.2), Pt(.5, 0))[1:], fill=dark)
    d.line(bez(Pt(-.38, -.08), Pt(-.42, -.4), Pt(-.25, -.62), Pt(-.05, -.7)), fill=tuple(min(255, v + 60) for v in body), width=int(.045 * w), joint="curve")
    bh = .2 * w
    d.rounded_rectangle((cx - .56 * w, cy - bh * .45, cx + .56 * w, cy + bh * .75), radius=bh * .5, fill=(228, 236, 246))
    d.rounded_rectangle((cx - .56 * w, cy - bh * .45, cx + .56 * w, cy + bh * .55), radius=bh * .5, fill=fur)
    px, py = Pt(.57, -.60); r = .115 * w
    d.ellipse((px - r, py - r, px + r, py + r), fill=(228, 236, 246)); d.ellipse((px - r, py - r * 1.05, px + r * .92, py + r * .9), fill=pom)
    return im, (cx / s, cy / s), s

def put_hat(img, cx, cy, Wd, angle, **kw):
    hat, (bx, by), s = santa_hat_img(Wd, **kw)
    rot = hat.rotate(angle, resample=Image.BICUBIC, center=(bx * s, by * s))
    rot = rot.resize((rot.width // s, rot.height // s), Image.LANCZOS)
    img.alpha_composite(rot, (int(cx - bx), int(cy - by)))

def wordmark_light():
    """Approved one-row wordmark, cut from the approved banner (sky removed by difference). Use on light backgrounds only."""
    if "wm" in _cache: return _cache["wm"].copy()
    b = np.array(Image.open(os.path.join(BRAND, "06-youtube", "channel-banner-2560x1440.png")).convert("RGB")).astype(int)
    x0, x1, y0, y1 = 1026, 2034, 630, 822
    crop = b[y0:y1, x0:x1]; sky = b[y0:y1, 2300:2301]
    diff = np.abs(crop - sky).max(axis=2)
    alpha = np.clip((diff - 3) / 26.0, 0, 1)
    out = np.dstack([crop, (alpha * 255)]).astype(np.uint8)
    _cache["wm"] = Image.fromarray(out, "RGBA"); return _cache["wm"].copy()

def wordmark_dark_lockup():
    return Image.open(os.path.join(BRAND, "03-variants", "dark-background-horizontal.png")).convert("RGBA")

# ---------------------------------------------------------------- scenery
def flake(c, x, y, r, a=235, wd=2.2):
    col = (255, 255, 255, a)
    L = Image.new("RGBA", (int(r * 2.4 * K), int(r * 2.4 * K)), (0, 0, 0, 0)); d = ImageDraw.Draw(L); o = r * 1.2 * K
    for k in range(6):
        t = math.radians(60 * k); ex, ey = o + r * K * math.cos(t), o + r * K * math.sin(t)
        d.line((o, o, ex, ey), fill=col, width=max(1, int(wd * K)))
        mx, my = o + r * K * .55 * math.cos(t), o + r * K * .55 * math.sin(t)
        for sg in (-1, 1):
            t2 = t + sg * math.radians(50); d.line((mx, my, mx + r * K * .28 * math.cos(t2), my + r * K * .28 * math.sin(t2)), fill=col, width=max(1, int(wd * K * .75)))
    c.im.alpha_composite(L, (int(x * K - o), int(y * K - o)))

def snowfall(c, seed, n_dots, n_flakes, avoid=(), y_max=900, scale=1.0, tint=(255, 255, 255)):
    rng = random.Random(seed)
    L = Image.new("RGBA", c.im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    def ok(x, y): return not any(a <= x <= b and cc <= y <= dd for a, cc, b, dd in avoid)
    for _ in range(n_dots):
        x, y = rng.uniform(0, c.w), rng.uniform(0, y_max)
        if not ok(x, y): continue
        r = rng.uniform(3, 8) * scale; d.ellipse(((x - r) * K, (y - r) * K, (x + r) * K, (y + r) * K), fill=tint + (rng.randint(150, 235),))
    c.im.alpha_composite(L)
    for _ in range(n_flakes):
        x, y = rng.uniform(0, c.w), rng.uniform(0, y_max)
        if ok(x, y): flake(c, x, y, rng.uniform(15, 32) * scale, rng.randint(170, 240))

def sparkle(c, x, y, r, color=(255, 255, 255), a=255):
    pts = []
    for i in range(8):
        t = math.radians(45 * i - 90); rr = r if i % 2 == 0 else r * 0.22
        pts.append((x + rr * math.cos(t), y + rr * math.sin(t)))
    L = Image.new("RGBA", c.im.size, (0, 0, 0, 0)); ImageDraw.Draw(L).polygon(c.P(pts), fill=color + (a,)); c.im.alpha_composite(L)

def flower(c, x, y, r, petal=WHITE, centre=GOLD, glow=False, cap=False, seed=0):
    if glow: c.glow(x, y, r * 1.6, (255, 220, 120), 110)
    for k in range(5):
        t = math.radians(72 * k - 90 + seed * 9); px, py = x + r * .62 * math.cos(t), y + r * .62 * math.sin(t)
        c.ell(px, py, r * .5, r * .5, petal)
    c.ell(x, y, r * .42, r * .42, centre)
    c.ell(x - r * .1, y - r * .12, r * .13, r * .13, tuple(min(255, v + 40) for v in centre))
    if cap:
        c.ell(x, y - r * .78, r * .62, r * .26, (250, 253, 255)); c.ell(x - r * .5, y - r * .5, r * .3, r * .17, (250, 253, 255))

def note(c, x, y, s, color, tilt=0, ribbon=True, string=False):
    """Music-note ornament; (x, y) = note-head centre, s = size."""
    L = Image.new("RGBA", (int(s * 3.2 * K), int(s * 3.6 * K)), (0, 0, 0, 0)); d = ImageDraw.Draw(L); o = (s * 1.4 * K, s * 2.5 * K)
    dark = tuple(int(v * .72) for v in color); light = tuple(min(255, int(v * 1.18) + 20) for v in color)
    sw = s * .2 * K
    d.rounded_rectangle((o[0] + s * .55 * K, o[1] - s * 2.1 * K, o[0] + s * .55 * K + sw, o[1]), radius=sw / 2, fill=dark)
    fl = [(o[0] + s * .55 * K + sw * .6, o[1] - s * 2.05 * K), (o[0] + s * 1.35 * K, o[1] - s * 1.35 * K), (o[0] + s * 1.25 * K, o[1] - s * .75 * K), (o[0] + s * .9 * K, o[1] - s * 1.2 * K), (o[0] + s * .55 * K + sw * .6, o[1] - s * 1.35 * K)]
    d.polygon(fl, fill=dark)
    d.ellipse((o[0] - s * .72 * K, o[1] - s * .5 * K, o[0] + s * .72 * K, o[1] + s * .5 * K), fill=color)
    d.ellipse((o[0] - s * .5 * K, o[1] - s * .3 * K, o[0] + s * .05 * K, o[1] - s * .02 * K), fill=light)
    if ribbon:
        tx, ty = o[0] + s * .55 * K + sw / 2, o[1] - s * 2.1 * K
        d.ellipse((tx - s * .3 * K, ty - s * .6 * K, tx + s * .3 * K, ty), outline=GOLD, width=int(s * .09 * K))
        d.polygon([(tx - s * .1 * K, ty - s * .05 * K), (tx - s * .38 * K, ty + s * .3 * K), (tx - s * .05 * K, ty + s * .22 * K)], fill=GOLD)
        d.polygon([(tx + s * .1 * K, ty - s * .05 * K), (tx + s * .38 * K, ty + s * .3 * K), (tx + s * .05 * K, ty + s * .22 * K)], fill=GOLD)
    L = L.rotate(tilt, resample=Image.BICUBIC, center=o)
    c.im.alpha_composite(L, (int(x * K - o[0]), int(y * K - o[1])))

def bauble(c, x, y, r, color, band=GOLD):
    dark = tuple(int(v * .7) for v in color)
    c.ell(x, y, r, r, dark); c.ell(x - r * .06, y - r * .06, r * .93, r * .93, color)
    c.ell(x - r * .38, y - r * .42, r * .26, r * .17, tuple(min(255, v + 90) for v in color))
    c.rr(x - r * .28, y - r * 1.18, x + r * .28, y - r * .84, r * .08, band)
    c.line([(x, y - r * 1.18), (x, y - r * 1.5)], band, max(1.5, r * .06))

def gift(c, x, y, w, h, color, ribbon=GOLD, bow=True, tilt=0):
    """box with bottom-centre at (x, y)"""
    L = Canvas(int(w * 1.6), int(h * 1.9), (0, 0, 0, 0)); ox, oy = L.w / 2, L.h - 4
    dark = tuple(int(v * .78) for v in color)
    L.rr(ox - w / 2, oy - h, ox + w / 2, oy, w * .06, color)
    L.rr(ox - w / 2, oy - h, ox - w / 2 + w * .16, oy, w * .04, dark)
    L.rr(ox - w * .56, oy - h * 1.22, ox + w * .56, oy - h * .9, w * .05, tuple(min(255, int(v * 1.08)) for v in color))
    L.rr(ox - w * .07, oy - h * 1.22, ox + w * .07, oy, w * .02, ribbon)
    if bow:
        by = oy - h * 1.22
        for sg in (-1, 1):
            L.ell(ox + sg * w * .17, by - w * .11, w * .17, w * .1, ribbon); L.ell(ox + sg * w * .17, by - w * .11, w * .09, w * .05, tuple(int(v * .8) for v in ribbon))
        L.ell(ox, by - w * .06, w * .07, w * .07, tuple(int(v * .9) for v in ribbon))
    img = L.im
    img = img.rotate(tilt, resample=Image.BICUBIC, center=(ox * K, oy * K))
    c.im.alpha_composite(img, (int((x - ox) * K), int((y - oy) * K)))
