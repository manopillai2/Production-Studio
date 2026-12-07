import sys, numpy as np
from PIL import Image, ImageDraw
v = np.load(sys.argv[1]); out = sys.argv[2]
# shift so feet are at z=0 and center x,y on 0
v = v - np.array([(v[:,0].min()+v[:,0].max())/2, (v[:,1].min()+v[:,1].max())/2, v[:,2].min()])
H = v[:,2].max(); S = 560/H
def view(ax, ay, name, flipx=False):
    W = int((v[:,ax].max()-v[:,ax].min())*S)+120; Hh = int(H*S)+60
    im = Image.new('RGB', (W, Hh), 'white'); d = ImageDraw.Draw(im)
    cx = W/2
    for gz in np.arange(0, H, 0.1*H):
        y = Hh-30-gz*S; d.line([(0,y),(W,y)], fill=(225,225,225)); d.text((2,y-10), f'z{gz/H:.1f}', fill=(120,120,120))
    for gx in np.arange(-0.6*H, 0.6*H, 0.1*H):
        x = cx+gx*S; d.line([(x,0),(x,Hh)], fill=(235,235,255)); d.text((x+2,Hh-12), f'{gx/H:+.1f}', fill=(120,120,200))
    px = cx + (-v[:,ax] if flipx else v[:,ax])*S; py = Hh-30-v[:,2]*S
    sel = np.arange(0, len(v), 3)
    for i in sel: d.point((px[i], py[i]), fill=(30,30,30))
    d.text((6,4), name, fill=(200,0,0)); return im
ims = [view(0,2,'FRONT view (x lateral, z up)'), view(1,2,'SIDE view (y depth, z up)')]
W = sum(i.width for i in ims); H2 = max(i.height for i in ims)
c = Image.new('RGB', (W, H2), 'white'); x = 0
for i in ims: c.paste(i, (x, 0)); x += i.width
c.save(out); print('height', H, 'width', v[:,0].max()-v[:,0].min(), 'depth', v[:,1].max()-v[:,1].min())
