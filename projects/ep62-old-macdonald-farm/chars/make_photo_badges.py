# Round name badges from open-licence photos (user, 19 Dec 2026). Usage: python -I make_photo_badges.py <photo_dir> <out_dir>
import sys, os
from PIL import Image, ImageDraw, ImageFont
src, out = sys.argv[1:3]
font = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', 76)
# name: (file, centre x, centre y, square side as a fraction of the shorter edge)
P = {'cow': ('cowA_0', .50, .47, 1.0), 'duck': ('duck_1', .69, .50, .90), 'pig': ('piglet_4', .45, .56, 1.0),
     'sheep': ('sheepB_0', .40, .62, .80), 'horse': ('horse_0', .54, .42, 1.0), 'puppy': ('puppy_0', .50, .58, .92)}
for name, (f, cx, cy, side) in P.items():
    a = Image.open(os.path.join(src, f + '.jpg')).convert('RGB'); s = side * min(a.size)
    x = min(max(cx * a.width - s / 2, 0), a.width - s); y = min(max(cy * a.height - s / 2, 0), a.height - s)
    a = a.crop((int(x), int(y), int(x + s), int(y + s))).resize((840, 840), Image.LANCZOS)
    im = Image.new('RGBA', (1024, 1240), (0, 0, 0, 0)); g = ImageDraw.Draw(im)
    g.ellipse((52, 12, 972, 932), fill='#FFFFFF')
    m = Image.new('L', (840 * 4, 840 * 4), 0); ImageDraw.Draw(m).ellipse((0, 0, 840 * 4 - 1, 840 * 4 - 1), fill=255)
    im.paste(a, (92, 52), m.resize((840, 840), Image.LANCZOS))
    big = font.font_variant(size=152); label = name.capitalize(); w = g.textlength(label, font=big)
    g.rounded_rectangle((512 - w / 2 - 68, 972, 512 + w / 2 + 68, 1200), radius=112, fill='#FFFFFF')
    g.text((512 - w / 2, 996), label, font=big, fill='#3A2A6B')
    im.resize((512, 620), Image.LANCZOS).save(os.path.join(out, name + '.png'))
