from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
import math
W,H=1280,720
FB='C:/Windows/Fonts/segoeprb.ttf'
def fnt(s): return ImageFont.truetype(FB,s)
def crop_to(path, box):  # box fractions (x0,y0,x1,y1) of source, scaled to WxH
    im=Image.open(path).convert('RGB'); w,h=im.size
    c=im.crop((int(box[0]*w),int(box[1]*h),int(box[2]*w),int(box[3]*h)))
    return c.resize((W,H),Image.LANCZOS)
def grade(im, sat=1.18, con=1.06):
    im=ImageEnhance.Color(im).enhance(sat); return ImageEnhance.Contrast(im).enhance(con)
def stroke_text(d, xy, text, size, fill, ring=(10,24,70), white=True, sw=9, anchor='la'):
    f=fnt(size); x,y=xy
    d.text((x,y),text,font=f,fill=ring,stroke_width=sw+8,stroke_fill=ring,anchor=anchor)
    if white: d.text((x,y),text,font=f,fill=(255,255,255),stroke_width=sw,stroke_fill=(255,255,255),anchor=anchor)
    d.text((x,y),text,font=f,fill=fill,anchor=anchor)
def circle_inset(base, src_path, box, cx, cy, r, ring=(255,196,40)):
    im=Image.open(src_path).convert('RGB'); w,h=im.size
    c=im.crop((int(box[0]*w),int(box[1]*h),int(box[2]*w),int(box[3]*h))).resize((2*r,2*r),Image.LANCZOS)
    m=Image.new('L',(2*r,2*r),0); ImageDraw.Draw(m).ellipse((0,0,2*r-1,2*r-1),fill=255)
    sh=Image.new('RGBA',base.size,(0,0,0,0)); ImageDraw.Draw(sh).ellipse((cx-r-4,cy-r+8,cx+r+4,cy+r+16),fill=(0,0,0,110)); sh=sh.filter(ImageFilter.GaussianBlur(10))
    base.alpha_composite(sh)
    d=ImageDraw.Draw(base); d.ellipse((cx-r-10,cy-r-10,cx+r+10,cy+r+10),fill=ring); d.ellipse((cx-r-4,cy-r-4,cx+r+4,cy+r+4),fill=(255,255,255))
    base.paste(c,(cx-r,cy-r),m)
def ribbon(base, text, cx, cy, size, bg=(214,20,48), fg=(255,255,255)):
    d=ImageDraw.Draw(base); f=fnt(size); b=d.textbbox((0,0),text,font=f); tw,th=b[2]-b[0],b[3]-b[1]; pad=26
    x0,y0,x1,y1=cx-tw//2-pad,cy-th//2-pad//2-6,cx+tw//2+pad,cy+th//2+pad//2+14
    sh=Image.new('RGBA',base.size,(0,0,0,0)); ImageDraw.Draw(sh).rounded_rectangle((x0,y0+8,x1,y1+8),24,fill=(0,0,0,120)); base.alpha_composite(sh.filter(ImageFilter.GaussianBlur(8)))
    d.rounded_rectangle((x0-5,y0-5,x1+5,y1+5),26,fill=(255,200,50)); d.rounded_rectangle((x0,y0,x1,y1),22,fill=bg)
    d.text((cx,cy+4),text,font=f,fill=fg,anchor='mm',stroke_width=2,stroke_fill=(120,0,20))
def sparkles(base, pts, col=(255,236,150)):
    d=ImageDraw.Draw(base)
    for (x,y,s) in pts:
        d.polygon([(x,y-s),(x+s*0.22,y-s*0.22),(x+s,y),(x+s*0.22,y+s*0.22),(x,y+s),(x-s*0.22,y+s*0.22),(x-s,y),(x-s*0.22,y-s*0.22)],fill=col)
def vignette_top(base, h=330, a=130):
    g=Image.new('RGBA',base.size,(0,0,0,0)); px=g.load()
    for y in range(h):
        al=int(a*(1-y/h)**1.6)
        for x in range(W): px[x,y]=(8,20,60,al)
    base.alpha_composite(g)
def logo(base, x, y, w=250):
    lg=Image.open('C:/Users/manop/OneDrive/Desktop/Projects/Bunny Meadow/client/public/brand/wordmark-candy.png').convert('RGBA'); r=w/lg.width; lg=lg.resize((w,int(lg.height*r)),Image.LANCZOS); base.alpha_composite(lg,(x,y))
def finish(base,name):
    base.convert('RGB').save(name,quality=92,optimize=True)
S='thumbs/src_'

RED=(227,17,43); GOLD=(255,205,50)
def title(base, x, y, size1, size2, a1='CHRISTMAS SONGS', a2='FOR KIDS', anchor='la'):
    d=ImageDraw.Draw(base)
    stroke_text(d,(x,y),a1,size1,RED,anchor=anchor)
    stroke_text(d,(x,y+int(size1*1.12)),a2,size2,(255,214,64),anchor=anchor)
def square(path,x0,y0,fw): return (x0,y0,x0+fw,y0+fw)

def sq(x0,y0,fw): return (x0,y0,x0+fw,y0+fw*16/9)
GB=(0.30,0.04,0.40)
# A: Santa and sleigh hero
b=grade(crop_to(S+'sleigh.png',square(0,0.14,0.04,0.80))).convert('RGBA')
vignette_top(b,360,150); sparkles(b,[(1150,90,26),(1220,170,16),(980,60,14)])
title(b,40,22,104,104)
circle_inset(b,S+'village2.png',sq(0.34,0.10,0.34),1095,540,128)
circle_inset(b,S+'goldbell.png',sq(*GB),860,615,92)
ribbon(b,'16 CHRISTMAS FAVORITES',405,640,46)
finish(b,'thumbs/thumbnail-A-sleigh.jpg')
# B: snowy village, tree, Santa and reindeer
b=grade(crop_to(S+'village.png',square(0,0.17,0.06,0.78))).convert('RGBA')
vignette_top(b,340,150); sparkles(b,[(70,300,22),(1210,110,24),(640,95,14)])
title(b,W//2,20,100,100,anchor='ma')
circle_inset(b,S+'sleigh2.png',sq(0.10,0.20,0.40),150,565,118)
circle_inset(b,S+'goldbell.png',sq(*GB),1130,570,108)
ribbon(b,'16 CHRISTMAS FAVORITES',640,655,44)
finish(b,'thumbs/thumbnail-B-village.jpg')
# C: magical tree + golden bells
b=grade(crop_to(S+'tree.png',square(0,0.06,0.10,0.78)),1.15).convert('RGBA')
vignette_top(b,350,140); sparkles(b,[(520,330,24),(610,230,18),(1180,300,20),(700,120,14)])
title(b,40,22,104,104)
circle_inset(b,S+'sleigh2.png',sq(0.10,0.20,0.40),1100,525,128)
circle_inset(b,S+'goldbell.png',sq(*GB),930,625,85)
ribbon(b,'16 CHRISTMAS FAVORITES',405,645,46)
finish(b,'thumbs/thumbnail-C-tree.jpg')
