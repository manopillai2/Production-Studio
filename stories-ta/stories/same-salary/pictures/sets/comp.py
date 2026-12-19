# Composer (16 Dec 2026): builds a picture from the locked character/vehicle sheets and a place, at true relative size,
# so nothing can be merged, doubled or oversized. Used for shots with vehicles and for two-person standing shots.
import os, numpy as np
from PIL import Image, ImageFilter, ImageDraw
from scipy import ndimage as ndi
HERE = os.path.dirname(os.path.abspath(__file__))
W, H = 1344, 768

def cutout(path, flip=False):
    im = Image.open(path).convert('RGB'); a = np.asarray(im).astype(int)
    bgl = (a.min(axis=2) >= 180) & ((a.max(axis=2) - a.min(axis=2)) < 60)
    lab, n = ndi.label(bgl)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(edge))
    fg = ~bg
    rr, gg, bb = a[..., 0], a[..., 1], a[..., 2]
    ys0 = np.where(fg.any(axis=1))[0]; low = np.arange(a.shape[0])[:, None] > ys0.min() + 0.72 * (ys0.max() - ys0.min())
    fg = fg & ~(low & (rr >= gg - 3) & ((rr - bb) > 10) & (a.min(axis=2) >= 165))     # the soft floor shadow drawn under each sheet
    fg = ndi.binary_opening(fg, iterations=1); fg = ndi.binary_fill_holes(fg)
    lab2, n2 = ndi.label(fg)                                # keep the biggest piece only (drops stray specks)
    if n2 > 1:
        sizes = ndi.sum(fg, lab2, range(1, n2 + 1)); fg = lab2 == (1 + int(np.argmax(sizes)))
    alpha = Image.fromarray((fg * 255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    out = im.convert('RGBA'); out.putalpha(alpha)
    ys, xs = np.where(np.asarray(alpha) > 128)
    out = out.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    return out.transpose(Image.FLIP_LEFT_RIGHT) if flip else out

_cache = {}
def piece(name, flip=False):
    k = (name, flip)
    if k not in _cache: _cache[k] = cutout(os.path.join(HERE, name + '.png'), flip)
    return _cache[k]

# real heights in metres, used so that a scooter is a scooter-sized thing beside a man
HEIGHT = {'saravanan': 1.70, 'saravanan-young': 1.70, 'karthik': 1.78, 'meena': 1.58, 'priya': 1.60, 'daughter': 1.0, 'k-child': 1.0, 'mama': 1.72, 'athai': 1.58,
          'scooter': 1.10, 'bike': 1.10, 'car-red': 1.65, 'car-silver': 1.50}

def place(canvas, name, x, base_y, px_per_m, flip=False, hscale=1.0, shadow=True):
    """x = centre of the piece, base_y = ground line (bottom of the feet/wheels) in the canvas"""
    p = piece(name, flip); s = HEIGHT[name] * px_per_m / p.height
    q = p.resize((max(1, int(p.width * s * hscale)), max(1, int(p.height * s))), Image.LANCZOS)
    X, Y = int(x - q.width / 2), int(base_y - q.height)
    if shadow:
        sh = Image.new('RGBA', canvas.size, (0, 0, 0, 0)); d = ImageDraw.Draw(sh)
        d.ellipse([x - q.width * 0.42, base_y - q.height * 0.025, x + q.width * 0.42, base_y + q.height * 0.03], fill=(60, 45, 30, 60))
        canvas.alpha_composite(sh.filter(ImageFilter.GaussianBlur(5)))
    canvas.alpha_composite(q, (X, Y))
    return canvas

def background(path=None, color=(251, 244, 228)):
    if path is None: return Image.new('RGBA', (W, H), color + (255,))
    return Image.open(path).convert('RGBA').resize((W, H), Image.LANCZOS)
