# Composes the circle badge (portrait + white ring + name underneath) from render_badges.py output.
import sys, os
from PIL import Image, ImageDraw, ImageFont
d = sys.argv[1]
font = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', 76)
for name, bg in [('cow', '#BFE6FF'), ('duck', '#BFF0E0'), ('pig', '#FFD9E4'), ('sheep', '#CDE9B0'), ('horse', '#FFE4B0'), ('puppy', '#E4D6FF')]:
    im = Image.new('RGBA', (512, 620), (0, 0, 0, 0)); g = ImageDraw.Draw(im)
    g.ellipse((26, 6, 486, 466), fill='#FFFFFF'); g.ellipse((46, 26, 466, 446), fill=bg)
    a = Image.open(os.path.join(d, 'raw_' + name + '.png')).convert('RGBA'); a = a.crop(a.getbbox()); s = 360 / max(a.size); a = a.resize((round(a.width * s), round(a.height * s)), Image.LANCZOS)
    layer = Image.new('RGBA', im.size, (0, 0, 0, 0)); layer.paste(a, (256 - a.width // 2, 236 - a.height // 2), a)
    mask = Image.new('L', im.size, 0); ImageDraw.Draw(mask).ellipse((46, 26, 466, 446), fill=255)
    im.paste(layer, (0, 0), Image.composite(layer.split()[3], Image.new('L', im.size, 0), mask))
    label = name.capitalize(); w = g.textlength(label, font=font)
    g.rounded_rectangle((256 - w / 2 - 34, 486, 256 + w / 2 + 34, 600), radius=56, fill='#FFFFFF')
    g.text((256 - w / 2, 498), label, font=font, fill='#3A2A6B')
    im.save(os.path.join(d, name + '.png'))
