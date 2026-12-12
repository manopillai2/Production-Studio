# blender -b --python montage_v3.py -- <stillsDir>   (contact sheets from the per-person stills)
import bpy, sys, os, numpy as np
d = os.path.abspath(sys.argv[sys.argv.index('--') + 1])
names = ['auntie', 'teddy', 'pia', 'bo', 'noor']
def load(p, w, h):
    im = bpy.data.images.load(p); im.scale(w, h)
    a = np.array(im.pixels[:], dtype=np.float32).reshape(h, w, 4); bpy.data.images.remove(im); return a
def sheet(tags, out, w, h):
    big = np.ones((h * len(tags), w * len(names), 4), dtype=np.float32) * 0.75
    for j, t in enumerate(tags):
        for i, n in enumerate(names):
            p = os.path.join(d, f'{n}_{t}.png')
            if os.path.exists(p): big[(len(tags) - 1 - j) * h:(len(tags) - j) * h, i * w:(i + 1) * w] = load(p, w, h)
    im = bpy.data.images.new('s', w * len(names), h * len(tags), alpha=True); im.pixels.foreach_set(big.ravel()); im.filepath_raw = os.path.join(d, out); im.file_format = 'PNG'; im.save()
sheet(['face', 'face34'], 'sheet_faces.png', 400, 400)
sheet(['face', 'faceside', 'faceback'], 'sheet_faces3.png', 300, 300)
sheet(['front', 'side', 'back'], 'sheet_bodies.png', 300, 450)
print('MONTAGED')
