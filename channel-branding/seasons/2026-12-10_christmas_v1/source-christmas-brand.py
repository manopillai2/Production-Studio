"""Christmas versions of the Bunny Meadow channel banner and profile picture.
Keeps the approved artwork and adds: Santa hat on Pip, 'Merry Christmas!', snow, string lights, holly.
Originals are never touched; output goes to assets/brand/v1/06-youtube/christmas/.
Run: tools/local-ai/.venv/Scripts/python.exe tools/brand/christmas-brand.py
"""
import math, random, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SRC = os.path.join(ROOT, "assets", "brand", "v1", "06-youtube")
OUT = os.path.join(SRC, "christmas")
os.makedirs(OUT, exist_ok=True)
FONT = "C:/Windows/Fonts/ARLRDBD.TTF"
RED, DRED, WHITE, INK = (214, 40, 57), (160, 22, 42), (255, 255, 255), (35, 48, 95)
SS = 4

def bez(p0, p1, p2, p3, n=40):
    return [((1-t)**3*p0[0]+3*(1-t)**2*t*p1[0]+3*(1-t)*t*t*p2[0]+t**3*p3[0],
             (1-t)**3*p0[1]+3*(1-t)**2*t*p1[1]+3*(1-t)*t*t*p2[1]+t**3*p3[1])
            for t in [i/n for i in range(n+1)]]

def santa_hat(W):
    """Hat of base width W on a transparent canvas; base centre at (cx, cy) returned."""
    s = SS
    cw, ch = int(W*1.9*s), int(W*1.7*s)
    im = Image.new("RGBA", (cw, ch), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    cx, cy = cw*0.42, ch*0.80
    w = W*s
    P = lambda x, y: (cx + x*w, cy + y*w)
    body = bez(P(-0.5, 0), P(-0.55, -0.55), P(-0.1, -0.95), P(0.55, -0.62)) \
         + bez(P(0.55, -0.62), P(0.35, -0.55), P(0.52, -0.2), P(0.5, 0))[1:]
    d.polygon(body, fill=RED)
    shade = bez(P(0.12, -0.02), P(0.3, -0.3), P(0.3, -0.5), P(0.55, -0.62)) \
          + bez(P(0.55, -0.62), P(0.4, -0.55), P(0.52, -0.2), P(0.5, 0))[1:]
    d.polygon(shade, fill=DRED)
    hl = bez(P(-0.38, -0.08), P(-0.42, -0.4), P(-0.25, -0.62), P(-0.05, -0.7))
    d.line(hl, fill=(240, 90, 100), width=int(0.045*w), joint="curve")
    # fur band
    bh = 0.2*w
    d.rounded_rectangle((cx-0.56*w, cy-bh*0.45, cx+0.56*w, cy+bh*0.75), radius=bh*0.5, fill=WHITE)
    d.rounded_rectangle((cx-0.56*w, cy+bh*0.30, cx+0.56*w, cy+bh*0.75), radius=bh*0.35, fill=(228, 236, 246))
    d.rounded_rectangle((cx-0.56*w, cy-bh*0.45, cx+0.56*w, cy+bh*0.55), radius=bh*0.5, fill=WHITE)
    # pompom
    px, py = P(0.57, -0.60); r = 0.115*w
    d.ellipse((px-r, py-r, px+r, py+r), fill=(228, 236, 246))
    d.ellipse((px-r, py-r*1.05, px+r*0.92, py+r*0.9), fill=WHITE)
    return im

def paste_hat(base, cx, cy, W, angle):
    hat = santa_hat(W).rotate(angle, resample=Image.BICUBIC, center=(0, 0), expand=False)
    # rotate about the base centre instead: build offset manually
    h0 = santa_hat(W)
    bx, by = h0.width*0.42/1, h0.height*0.80
    big = h0.rotate(angle, resample=Image.BICUBIC, center=(bx, by))
    big = big.resize((big.width//SS, big.height//SS), Image.LANCZOS)
    base.alpha_composite(big, (int(cx - bx/SS), int(cy - by/SS)))

def flake(d, x, y, r, a, width):
    col = (255, 255, 255, a)
    for k in range(6):
        t = math.radians(60*k)
        ex, ey = x + r*math.cos(t), y + r*math.sin(t)
        d.line((x, y, ex, ey), fill=col, width=width)
        for f in (0.55,):
            mx, my = x + r*f*math.cos(t), y + r*f*math.sin(t)
            for sgn in (-1, 1):
                t2 = t + sgn*math.radians(50)
                d.line((mx, my, mx + r*0.28*math.cos(t2), my + r*0.28*math.sin(t2)), fill=col, width=max(1, width-1))

def snowfall(size, rng, n_dots, n_flakes, avoid=None, scale=1.0):
    W, H = size
    L = Image.new("RGBA", (W*2, H*2), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    for _ in range(n_dots):
        x, y = rng.uniform(0, W), rng.uniform(0, H*0.82)
        if avoid and avoid(x, y): continue
        r = rng.uniform(3, 9)*scale
        d.ellipse(((x-r)*2, (y-r)*2, (x+r)*2, (y+r)*2), fill=(255, 255, 255, rng.randint(150, 235)))
    for _ in range(n_flakes):
        x, y = rng.uniform(0, W), rng.uniform(0, H*0.8)
        if avoid and avoid(x, y): continue
        flake(d, x*2, y*2, rng.uniform(16, 34)*scale*2, rng.randint(170, 240), max(2, int(3*scale*2)))
    return L.resize((W, H), Image.LANCZOS)

def holly(d_im, x, y, s, flip=1):
    S = 4
    sz = int(s*3*S)
    L = Image.new("RGBA", (sz, sz), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    cx, cy = sz/2, sz/2
    for ang in (-28, 28):
        leaf = []
        for i in range(61):
            t = i/60*2*math.pi
            # pointed leaf with scalloped edge
            rr = (math.sin(t/2)) * (1 + 0.12*math.cos(t*6))
            lx = (1 - math.cos(t)) / 2 * s*S*1.0
            ly = math.sin(t) * 0.22 * s*S * (1 + 0.15*math.cos(t*7))
            leaf.append((lx, ly))
        a = math.radians(ang)
        pts = [(cx + lx*math.cos(a) - ly*math.sin(a), cy + lx*math.sin(a) + ly*math.cos(a)) for lx, ly in leaf]
        d.polygon(pts, fill=(34, 122, 58), outline=(20, 84, 42))
        d.line([(cx, cy), (cx + s*S*0.95*math.cos(a), cy + s*S*0.95*math.sin(a))], fill=(120, 200, 120), width=max(2, int(s*S*0.03)))
    for ox, oy in ((-0.07, -0.05), (0.08, 0.02), (-0.02, 0.10)):
        r = s*S*0.11
        bx, by = cx + ox*s*S*1.0, cy + oy*s*S*1.0
        d.ellipse((bx-r, by-r, bx+r, by+r), fill=(205, 28, 50), outline=(130, 14, 30))
        d.ellipse((bx-r*0.5, by-r*0.55, bx-r*0.1, by-r*0.15), fill=(255, 150, 160))
    if flip < 0: L = L.transpose(Image.FLIP_LEFT_RIGHT)
    L = L.resize((sz//S, sz//S), Image.LANCZOS)
    d_im.alpha_composite(L, (int(x - sz/S/2), int(y - sz/S/2)))

def lights(im, y0, amp, cols, count, seg=(0, None)):
    W, H = im.size
    L = Image.new("RGBA", (W*2, H*2), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    f = lambda x: y0 + amp*(1 - math.cos(2*math.pi*x/ (W/3.0)))/2   # three swags
    pts = [(x*2, f(x)*2) for x in range(0, W+1, 8)]
    d.line(pts, fill=(30, 70, 45, 255), width=7)
    glow = Image.new("RGBA", (W*2, H*2), (0, 0, 0, 0)); g = ImageDraw.Draw(glow)
    for i in range(count):
        x = (i + 0.5) * W / count
        y = f(x) + 8
        c = cols[i % len(cols)]
        g.ellipse(((x-34)*2, (y-34)*2, (x+34)*2, (y+34)*2), fill=c + (120,))
        d.rounded_rectangle(((x-5)*2, (y-14)*2, (x+5)*2, (y-2)*2), radius=3, fill=(60, 60, 60, 255))
        d.ellipse(((x-12)*2, (y-4)*2, (x+12)*2, (y+26)*2), fill=c + (255,))
        d.ellipse(((x-7)*2, (y)*2, (x-1)*2, (y+9)*2), fill=(255, 255, 255, 200))
    glow = glow.filter(ImageFilter.GaussianBlur(22))
    im.alpha_composite(glow.resize((W, H), Image.LANCZOS))
    im.alpha_composite(L.resize((W, H), Image.LANCZOS))

def outlined_text(im, xy, text, size, fill, angle=0):
    f = ImageFont.truetype(FONT, size*SS)
    tmp = Image.new("RGBA", (int(size*SS*len(text)*0.8), int(size*SS*1.7)), (0, 0, 0, 0))
    t = ImageDraw.Draw(tmp)
    ox, oy = size*SS*0.2, size*SS*0.2
    for off, col, sw in (((size*SS*0.05, size*SS*0.07), INK, size*SS*0.16), ((0, 0), WHITE, size*SS*0.16)):
        t.text((ox+off[0], oy+off[1]), text, font=f, fill=col, stroke_width=int(sw/2), stroke_fill=col)
    t.text((ox, oy), text, font=f, fill=fill)
    bbox = tmp.getbbox(); tmp = tmp.crop(bbox)
    tmp = tmp.rotate(angle, resample=Image.BICUBIC, expand=True)
    tmp = tmp.resize((tmp.width//SS, tmp.height//SS), Image.LANCZOS)
    im.alpha_composite(tmp, (int(xy[0] - tmp.width/2), int(xy[1] - tmp.height/2)))
    return tmp.size

def snow_edge(im, x0, x1, y_search0, rng, thick, test, taper_l=False, taper_r=False):
    """White snow along the first green edge below y_search0 for columns x0..x1 (edge median-smoothed)."""
    W, H = im.size
    px = im.load()
    ys = []
    for x in range(x0, x1):
        for y in range(y_search0, H):
            if test(px[x, y]): ys.append(y); break
        else: ys.append(H-1)
    k = 70
    sm = [sorted(ys[max(0, i-k):i+k+1])[len(ys[max(0, i-k):i+k+1])//2] for i in range(len(ys))]
    top = list(zip(range(x0, x1), sm))
    def f(x):
        t = 1.0
        if taper_l: t = min(t, (x - x0)/90.0)
        if taper_r: t = min(t, (x1 - x)/90.0)
        return max(0.0, t)
    L = Image.new("RGBA", (W*2, H*2), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    up = [(x*2, (y-5*f(x))*2) for x, y in top]
    low = [(x*2, (y + f(x)*thick*(0.6 + 0.4*math.sin(x/37.0) + 0.25*math.sin(x/13.0 + 1)))*2) for x, y in top]
    d.polygon(up + low[::-1], fill=(255, 255, 255, 255))
    sh = Image.new("RGBA", (W*2, H*2), (0, 0, 0, 0)); s_ = ImageDraw.Draw(sh)
    s_.line(low, fill=(190, 215, 240, 255), width=7)
    im.alpha_composite(sh.resize((W, H), Image.LANCZOS))
    im.alpha_composite(L.resize((W, H), Image.LANCZOS))

# ------------------------------------------------------------------ banner
def banner():
    rng = random.Random(25)
    im = Image.open(os.path.join(SRC, "channel-banner-2560x1440.png")).convert("RGBA")
    W, H = im.size
    # snow on hills (front hill edge, and back ridge right of Pip)
    front = lambda p: abs(p[0]-86) < 14 and abs(p[1]-181) < 14 and abs(p[2]-90) < 18
    back = lambda p: p[1] > p[2] + 60 and p[1] > 170 and p[0] > 100
    snow_edge(im, 0, W, 960, rng, 26, front)
    snow_edge(im, 1010, W, 872, rng, 20, back, taper_l=True)
    snow_edge(im, 0, 520, 872, rng, 20, back, taper_r=True)
    # Santa hat on Pip (between the ears)
    paste_hat(im, 765, 712, 132, 6)
    # Merry Christmas
    outlined_text(im, (1530, 568), "Merry Christmas!", 104, RED, angle=0)
    holly(im, 1020, 584, 54, 1)
    holly(im, 2046, 584, 54, -1)
    # snow + lights
    keep_clear = lambda x, y: (1000 < x < 2060 and 490 < y < 830) or (480 < x < 1000 and 500 < y < 900) or y > 880   # keep wordmark clean
    im.alpha_composite(snowfall((W, H), rng, 120, 34, avoid=keep_clear, scale=1.3))
    lights(im, 18, 92, [(235, 60, 70), (255, 197, 61), (84, 190, 120), (90, 170, 235)], 21)
    im.convert("RGB").save(os.path.join(OUT, "channel-banner-christmas-2560x1440.png"), optimize=True)

# ------------------------------------------------------------------ profile
def profile():
    rng = random.Random(7)
    im = Image.open(os.path.join(SRC, "profile-circle-3d-800.png")).convert("RGBA")
    W, H = im.size
    alpha = im.split()[3]
    base = Image.new("RGBA", im.size, (0, 0, 0, 0)); base.alpha_composite(im)
    paste_hat(base, 386, 392, 158, 8)
    sn = snowfall((W, H), rng, 26, 9, avoid=lambda x, y: 200 < x < 620 and 330 < y < 640, scale=0.9)
    base.alpha_composite(sn)
    # holly in the bottom corner
    holly(base, 215, 690, 62, 1)
    base.putalpha(Image.composite(base.split()[3], Image.new("L", im.size, 0), alpha))
    # cut to the original circle
    base.save(os.path.join(OUT, "profile-circle-3d-christmas-800.png"), optimize=True)

banner(); profile()
print("wrote", OUT)
