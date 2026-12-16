# Builds the "BM - Tamil Life Stories" channel logo (800x800) and banner (2560x1440) from the locked cast masters.
import sys, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter
M = 'stories/money-worth/characters/masters/'
OUT = 'channel/'
NAVY, RED, CREAM = (20, 40, 90), (227, 17, 43), (255, 248, 230)
SEG = 'C:/Windows/Fonts/segoeprb.ttf'
def tam(sz): return ImageFont.truetype('C:/Windows/Fonts/Nirmala.ttc', sz, index=int(sys.argv[1]) if len(sys.argv) > 1 else 1)

def face(name, cx, cy, side):
    im = Image.open(M + name).convert('RGB'); x0, y0 = cx - side // 2, cy - side // 2
    return im.crop((x0, y0, x0 + side, y0 + side))
FACES = {  # centred on each face, square crops of the approved masters
    'arun': face('arun.png', 515, 235, 440), 'nandhini': face('nandhini.png', 665, 340, 640),
    'nila': face('nila.png', 672, 384, 768), 'father': face('father.png', 385, 290, 470), 'mother': face('mother.png', 370, 250, 470)}

import os; os.makedirs(OUT + 'parts', exist_ok=True)
for k, v in FACES.items(): v.resize((600, 600), Image.LANCZOS).save(OUT + 'parts/' + k + '.png')

def gradient(w, h, stops):  # diagonal gradient
    import numpy as np
    yy, xx = np.mgrid[0:h, 0:w]; t = (xx / w * 0.65 + yy / h * 0.35)[..., None]
    out = np.zeros((h, w, 3)); 
    for (a, ca), (b, cb) in zip(stops, stops[1:]):
        m = ((t >= a) & (t <= b)); f = np.clip((t - a) / (b - a), 0, 1)
        out = np.where(m, np.array(ca) * (1 - f) + np.array(cb) * f, out)
    return Image.fromarray(out.astype('uint8'))
BG = [(0, (255, 168, 0)), (0.45, (255, 76, 110)), (1, (122, 52, 220))]

def badge(img, d, ring=14):  # circular sticker portrait: navy outer ring, white ring, soft shadow
    S = 4; D = d * S; im = img.resize((D, D), Image.LANCZOS)
    m = Image.new('L', (D, D), 0); ImageDraw.Draw(m).ellipse((0, 0, D - 1, D - 1), fill=255)
    tot = d + 2 * ring + 12; o = Image.new('RGBA', (tot * S, tot * S), (0, 0, 0, 0)); dr = ImageDraw.Draw(o)
    dr.ellipse((0, 0, tot * S - 1, tot * S - 1), fill=NAVY + (255,)); dr.ellipse((6 * S, 6 * S, (tot - 6) * S - 1, (tot - 6) * S - 1), fill=(255, 255, 255, 255))
    o.paste(im, ((tot * S - D) // 2, (tot * S - D) // 2), m)
    return o.resize((tot, tot), Image.LANCZOS)
def paste_shadow(base, o, cx, cy, dy=14):
    pad = 60; sh = Image.new('RGBA', (o.width + 2 * pad, o.height + 2 * pad), (0, 0, 0, 0)); a = Image.new('L', sh.size, 0); a.paste(o.getchannel('A').point(lambda v: int(v * 0.35)), (pad, pad))
    sh.putalpha(a.filter(ImageFilter.GaussianBlur(14))); base.paste(sh, (cx - sh.width // 2, cy - sh.height // 2 + dy), sh)
    base.paste(o, (cx - o.width // 2, cy - o.height // 2), o)
def sticker_text(base, xy, text, font, fill=RED, anchor='mm', navy=18, white=10):
    d = ImageDraw.Draw(base)
    d.text(xy, text, font=font, anchor=anchor, fill=NAVY, stroke_width=navy, stroke_fill=NAVY)
    d.text(xy, text, font=font, anchor=anchor, fill='white', stroke_width=white, stroke_fill='white')
    d.text(xy, text, font=font, anchor=anchor, fill=fill)
def sparkles(base, pts, col=(255, 255, 255)):
    d = ImageDraw.Draw(base, 'RGBA')
    for x, y, r in pts:
        d.polygon([(x, y - r), (x + r * .28, y - r * .28), (x + r, y), (x + r * .28, y + r * .28), (x, y + r), (x - r * .28, y + r * .28), (x - r, y), (x - r * .28, y - r * .28)], fill=col + (235,))
def dots(base, y, step, r, col, x0=0, x1=None):  # kolam-style dot row
    d = ImageDraw.Draw(base, 'RGBA'); x1 = x1 or base.width
    for i, x in enumerate(range(x0, x1, step)): d.ellipse((x - r, y - r, x + r, y + r), fill=col)

# ---------------- BANNER 2560x1440 (every screen shows the centre band y 508-931; phones show x 507-2053) ----------------
W, H = 2560, 1440; B = gradient(W, H, BG); d = ImageDraw.Draw(B, 'RGBA')
for cx_, cy_, r, al in [(220, 1250, 520, 40), (2360, 200, 560, 46), (1280, 1500, 700, 34), (1280, -250, 520, 30)]: d.ellipse((cx_ - r, cy_ - r, cx_ + r, cy_ + r), fill=(255, 255, 255, al))
dots(B, 120, 64, 7, (255, 255, 255, 150)); dots(B, 1320, 64, 7, (255, 255, 255, 150))
sparkles(B, [(700, 440, 36), (1860, 450, 40), (800, 1010, 32), (1780, 1000, 36), (110, 420, 30), (2450, 440, 32), (1290, 470, 26)], (255, 245, 170))
B = B.convert('RGBA'); cx = W // 2
paste_shadow(B, badge(FACES['nandhini'], 370, 14), 215, 720)
paste_shadow(B, badge(FACES['arun'], 340, 14), 520, 725)
paste_shadow(B, badge(FACES['nila'], 340, 14), 2040, 725)
paste_shadow(B, badge(FACES['father'], 370, 14), 2345, 720)
paste_shadow(B, badge(FACES['mother'], 250, 12), 1280, 1130)          # outside the phone/desktop band: shows on TV only
sticker_text(B, (cx, 722), 'Vaazha Katrukkol', ImageFont.truetype(SEG, 136), navy=24, white=13)
bm = Image.new('RGBA', (640, 120), (0, 0, 0, 0)); bd = ImageDraw.Draw(bm); bd.rounded_rectangle((0, 0, 639, 119), 36, fill=(255, 216, 0), outline=NAVY, width=8)
bd.text((320, 64), 'Tamil Life Stories', font=ImageFont.truetype(SEG, 60), anchor='mm', fill=NAVY); r_ = bm.rotate(3, expand=True, resample=Image.BICUBIC); B.paste(r_, (cx - r_.width // 2, 512), r_)
t = Image.open(OUT + 'tagline-line.png').convert('RGBA'); k = 1120 / t.width; t = t.resize((1120, int(t.height * k)), Image.LANCZOS); B.paste(t, (cx - 560, 800), t)
B.convert('RGB').save(OUT + 'banner-2560x1440.png')
B.convert('RGB').crop((507, 508, 507 + 1546, 508 + 423)).save(OUT + 'banner-phone-preview.png')
B.convert('RGB').crop((0, 508, 2560, 508 + 423)).save(OUT + 'banner-desktop-preview.png')
print('ok')
