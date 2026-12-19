import os
from PIL import Image, ImageDraw, ImageFilter
T = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'work', 'thumb')
def txt(k, maxw):
    t = Image.open(os.path.join(T, f'txt-{k}.png')).convert('RGBA'); bb = t.getbbox(); t = t.crop(bb)
    if t.width > maxw: t = t.resize((maxw, round(t.height * maxw / t.width)), Image.LANCZOS)
    return t
def band(im, cx, cy, w, h, col, k):
    d = ImageDraw.Draw(im); box = (cx - w // 2, cy - h // 2, cx + w // 2, cy + h // 2)
    sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).rounded_rectangle((box[0] + 5, box[1] + 7, box[2] + 5, box[3] + 7), 22, fill=(0, 0, 0, 90)); im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(5)))
    d = ImageDraw.Draw(im); d.rounded_rectangle(box, 22, fill=col, outline=(255, 255, 255), width=6)
    t = txt(k, w - 40); im.alpha_composite(t, (cx - t.width // 2, cy - t.height // 2))
def qmark(im, x, y, s, rot):
    t = Image.new('RGBA', (s * 2, s * 2), (0, 0, 0, 0)); d = ImageDraw.Draw(t)
    from PIL import ImageFont
    f = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', s)
    for o in (-4, 4):
        for p in (-4, 4): d.text((s // 2 + o, s // 4 + p), '?', font=f, fill=(255, 255, 255))
    d.text((s // 2, s // 4), '?', font=f, fill=(215, 25, 25)); t = t.rotate(rot, resample=Image.BICUBIC); im.alpha_composite(t, (x, y))
# thumbnail 1280x720
a = Image.open(os.path.join(T, 'thumb2-v1.png')).convert('RGBA').resize((1280, 731), Image.LANCZOS).crop((0, 5, 1280, 725))
W = 560; cx = 640
band(a, cx, 455, W - 60, 104, (214, 28, 28), 't1'); band(a, cx, 568, W + 20, 104, (250, 196, 20), 't2'); band(a, cx, 681, W + 90, 104, (26, 140, 60), 't3')
qmark(a, 470, 60, 110, 12); qmark(a, 590, 150, 100, -10)
a.convert('RGB').save(os.path.join(T, 'thumbnail-1280x720.png'))
# subscribe card (1280x720 plate for the closing scene)
b = Image.open(os.path.join(T, 'subscribe1-v1.png')).convert('RGBA').resize((1280, 731), Image.LANCZOS).crop((0, 5, 1280, 725))
band(b, 640, 395, 480, 130, (222, 25, 25), 'sub')
d = ImageDraw.Draw(b)
cx, cy = 640, 200   # bell
d.ellipse((cx - 50, cy - 55, cx + 50, cy + 30), fill=(250, 196, 20), outline=(60, 40, 10), width=3); d.polygon([(cx - 50, cy - 12), (cx - 58, cy + 45), (cx + 58, cy + 45), (cx + 50, cy - 12)], fill=(250, 196, 20)); d.line([(cx - 50, cy - 12), (cx - 58, cy + 45), (cx + 58, cy + 45), (cx + 50, cy - 12)], fill=(60, 40, 10), width=3); d.rectangle((cx - 62, cy + 40, cx + 62, cy + 55), fill=(250, 196, 20), outline=(60, 40, 10)); d.ellipse((cx - 12, cy + 55, cx + 12, cy + 79), fill=(250, 196, 20), outline=(60, 40, 10))
b.convert('RGB').save(os.path.join(T, 'subscribe-1280x720.png'))
