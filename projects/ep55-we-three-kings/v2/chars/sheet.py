# joins check stills into one sheet: blender -b --python sheet.py -- out.png cols tile_w tile_h file...
import sys, bpy, numpy as np
a = sys.argv[sys.argv.index("--") + 1:]
out, cols, w, h, files = a[0], int(a[1]), int(a[2]), int(a[3]), a[4:]
rows = (len(files) + cols - 1) // cols
canvas = np.ones((rows * h, cols * w, 4), dtype=np.float32)
for k, f in enumerate(files):
    img = bpy.data.images.load(f)
    img.scale(w, h)
    px = np.empty(w * h * 4, dtype=np.float32)
    img.pixels.foreach_get(px)
    r, c = k // cols, k % cols
    canvas[(rows - 1 - r) * h:(rows - r) * h, c * w:(c + 1) * w] = px.reshape(h, w, 4)
res = bpy.data.images.new("s", cols * w, rows * h, alpha=True)
res.pixels.foreach_set(canvas.ravel())
res.filepath_raw = out
res.file_format = "PNG"
res.save()
