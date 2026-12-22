# copy of ../../chars/sheet65.py: lays the tiles of stills65b.py out as one sheet per person:  python sheet65.py
import pathlib
from PIL import Image, ImageDraw
here = pathlib.Path(__file__).parent / 'stills'
T = here / 'tiles'
for name in sorted({p.name.split('-')[0] for p in T.glob('*.png')}):
    views = [Image.open(T / f'{name}-{v}.png').convert('RGB') for v in ('front', 'side', 'back')]
    faces = [(p.stem.split('-x')[1][1:], Image.open(p).convert('RGB')) for p in sorted(T.glob(f'{name}-x*.png'))]
    cw = faces[0][1].width
    H0 = max(v.height for v in views)
    top_w = sum(v.width for v in views); W = max(top_w, cw * 4)
    S = Image.new('RGB', (W, H0 + 30 + (cw + 20) * ((len(faces) + 3) // 4)), (236, 238, 242))
    d = ImageDraw.Draw(S); x = (W - top_w) // 2
    for v in views: S.paste(v, (x, 30)); x += v.width
    d.text((10, 8), name, fill=(20, 20, 30))
    for i, (label, im) in enumerate(faces):
        x, y = (i % 4) * cw + (W - 4 * cw) // 2, H0 + 30 + (i // 4) * (cw + 20)
        S.paste(im, (x, y)); d.text((x + 8, y + cw + 4), label, fill=(20, 20, 30))
    S.save(here / f'{name}-sheet.png'); print(name, S.size)
