from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance, ImageChops
import math, random
W,H=1280,720
FB='C:/Windows/Fonts/segoeprb.ttf'
def fnt(s): return ImageFont.truetype(FB,s)
def crop_to(path, box):
    im=Image.open(path).convert('RGB'); w,h=im.size
    return im.crop((int(box[0]*w),int(box[1]*h),int(box[2]*w),int(box[3]*h))).resize((W,H),Image.LANCZOS)
def night(im, amt=0.55, tint=(120,125,225)):
    # shift daylight greens to a blue/lavender bedtime night, keep detail
    im=ImageEnhance.Color(im).enhance(0.85)
    t=Image.new('RGB',im.size,tint)
    mul=ImageChops.multiply(im,t).point(lambda v:min(255,int(v*1.55)))
    out=Image.blend(im,mul,amt)
    return ImageEnhance.Contrast(ImageEnhance.Brightness(out).enhance(0.95)).enhance(1.05)
def grad(base, y0, y1, c0, c1, a0, a1):
    g=Image.new('RGBA',base.size,(0,0,0,0)); px=g.load()
    for y in range(max(0,y0),min(H,y1)):
        f=(y-y0)/max(1,(y1-y0)); a=int(a0+(a1-a0)*f); c=tuple(int(c0[i]+(c1[i]-c0[i])*f) for i in range(3))
        for x in range(W): px[x,y]=c+(a,)
    base.alpha_composite(g)
def glow(base,cx,cy,r,col,a=120):
    g=Image.new('RGBA',base.size,(0,0,0,0)); ImageDraw.Draw(g).ellipse((cx-r,cy-r,cx+r,cy+r),fill=col+(a,)); base.alpha_composite(g.filter(ImageFilter.GaussianBlur(r*0.6)))
def moon(base,cx,cy,r):
    glow(base,cx,cy,int(r*1.9),(255,230,160),90)
    m=Image.new('RGBA',base.size,(0,0,0,0)); d=ImageDraw.Draw(m)
    d.ellipse((cx-r,cy-r,cx+r,cy+r),fill=(255,236,170,255)); d.ellipse((cx-r+int(r*0.55),cy-r-int(r*0.12),cx+r+int(r*0.55),cy+r-int(r*0.12)),fill=(0,0,0,0)); 
    # cut crescent using alpha mask
    full=Image.new('L',base.size,0); ImageDraw.Draw(full).ellipse((cx-r,cy-r,cx+r,cy+r),fill=255)
    cut=Image.new('L',base.size,0); ImageDraw.Draw(cut).ellipse((cx-r+int(r*0.5),cy-r-int(r*0.1),cx+r+int(r*0.5),cy+r-int(r*0.1)),fill=255)
    mask=ImageChops.subtract(full,cut)
    col=Image.new('RGBA',base.size,(255,238,176,255)); base.paste(col,(0,0),mask)
def star(base,x,y,s,col=(255,222,110),glo=True):
    if glo: glow(base,x,y,int(s*1.6),col,70)
    d=ImageDraw.Draw(base)
    d.polygon([(x,y-s),(x+s*0.2,y-s*0.2),(x+s,y),(x+s*0.2,y+s*0.2),(x,y+s),(x-s*0.2,y+s*0.2),(x-s,y),(x-s*0.2,y-s*0.2)],fill=col)
def dots(base,seed,n,ymax):
    rnd=random.Random(seed); d=ImageDraw.Draw(base)
    for _ in range(n):
        x=rnd.randint(0,W); y=rnd.randint(0,ymax); r=rnd.choice([1,1,2,2,3]); d.ellipse((x-r,y-r,x+r,y+r),fill=(255,244,200,rnd.randint(140,235)))
def text(d,xy,s,size,fill,ring=(28,26,90),sw=7,anchor='la'):
    f=fnt(size); x,y=xy
    d.text((x,y),s,font=f,fill=ring,stroke_width=sw+9,stroke_fill=ring,anchor=anchor)
    d.text((x,y),s,font=f,fill=(255,255,255),stroke_width=sw,stroke_fill=(255,255,255),anchor=anchor)
    d.text((x,y),s,font=f,fill=fill,anchor=anchor)
def ribbon(base,s,cx,cy,size,bg=(92,78,190)):
    d=ImageDraw.Draw(base); f=fnt(size); b=d.textbbox((0,0),s,font=f); tw,th=b[2]-b[0],b[3]-b[1]; p=26
    x0,y0,x1,y1=cx-tw//2-p,cy-th//2-p//2-6,cx+tw//2+p,cy+th//2+p//2+14
    sh=Image.new('RGBA',base.size,(0,0,0,0)); ImageDraw.Draw(sh).rounded_rectangle((x0,y0+8,x1,y1+8),24,fill=(0,0,0,120)); base.alpha_composite(sh.filter(ImageFilter.GaussianBlur(8)))
    d.rounded_rectangle((x0-5,y0-5,x1+5,y1+5),26,fill=(255,214,90)); d.rounded_rectangle((x0,y0,x1,y1),22,fill=bg)
    d.text((cx,cy+4),s,font=f,fill=(255,255,255),anchor='mm',stroke_width=1,stroke_fill=(40,30,110))
def logo(base,x,y,w=230):
    lg=Image.open('C:/Users/manop/OneDrive/Desktop/Projects/Bunny Meadow/client/public/brand/wordmark-candy.png').convert('RGBA'); r=w/lg.width; lg=lg.resize((w,int(lg.height*r)),Image.LANCZOS); base.alpha_composite(lg,(x,y))
def circle(base,im,cx,cy,r,ring=(255,214,90)):
    c=im.resize((2*r,2*r),Image.LANCZOS); m=Image.new('L',(2*r,2*r),0); ImageDraw.Draw(m).ellipse((0,0,2*r-1,2*r-1),fill=255)
    sh=Image.new('RGBA',base.size,(0,0,0,0)); ImageDraw.Draw(sh).ellipse((cx-r-4,cy-r+10,cx+r+4,cy+r+18),fill=(0,0,0,120)); base.alpha_composite(sh.filter(ImageFilter.GaussianBlur(10)))
    d=ImageDraw.Draw(base); d.ellipse((cx-r-10,cy-r-10,cx+r+10,cy+r+10),fill=ring); d.ellipse((cx-r-4,cy-r-4,cx+r+4,cy+r+4),fill=(255,255,255)); base.paste(c,(cx-r,cy-r),m)
def finish(b,name): b.convert('RGB').save(name,quality=93,optimize=True)
GOLD=(255,214,90); LAV=(206,190,255)
S='src/tw_'
# --- A: Teo and the sleeping baby bunny, sky above, big title
im=night(crop_to(S+'82.png',(0.255,0.255,0.745,0.755)))   # 16:9-ish: 0.49w x 0.50h of 16:9 frame
b=im.convert('RGBA')
grad(b,0,430,(18,16,70),(40,40,120),235,0)
dots(b,3,70,300); moon(b,1090,130,62)
for (x,y,s) in [(920,95,22),(1200,300,16),(760,60,14),(1010,255,12),(80,330,14)]: star(b,x,y,s)
d=ImageDraw.Draw(b)
text(d,(40,22),'BEDTIME',96,(255,224,120)); text(d,(40,122),'LULLABIES',96,(255,224,120))
ribbon(b,'Twinkle Twinkle Little Star',300,292,28)
logo(b,40,640,210)
finish(b,'thumbnail-1-RECOMMENDED-teo-sleeping-bunny.jpg')
# --- B: starry sky from the film, Teo circle inset, calm title
sky=night(crop_to(S+'245.png',(0.0,0.0,0.62,0.349)),0.25,(140,140,235)).convert('RGBA')   # 0.62x16:9 -> top part of frame
sky=sky.resize((W,H))
grad(sky,380,720,(20,20,80),(30,30,110),0,200)
dots(sky,9,110,500)
hero=night(crop_to(S+'82.png',(0.36,0.36,0.62,0.52)),0.5)  # bunny + Teo face
circle(sky,hero.resize((600,600)) if False else Image.open(S+'82.png').convert('RGB').crop((int(3840*0.36),int(2160*0.38),int(3840*0.60),int(2160*0.38+3840*0.24))) ,0,0,1) if False else None
b=sky
mid=night(Image.open(S+'82.png').convert('RGB').crop((int(3840*0.33),int(2160*0.30),int(3840*0.33+1300),int(2160*0.30+1300))),0.5)
circle(b,mid,930,430,230)
moon(b,200,200,75)
for (x,y,s) in [(420,120,24),(560,300,15),(1200,130,22),(1170,640,14),(70,420,14),(760,150,12)]: star(b,x,y,s)
d=ImageDraw.Draw(b)
text(d,(40,300),'BEDTIME',104,(255,224,120)); text(d,(40,412),'LULLABIES',104,(255,224,120))
ribbon(b,'Twinkle Twinkle Little Star',360,610,34)
logo(b,40,28,200)
finish(b,'thumbnail-2-moon-star-circle.jpg')
# --- C
im=night(crop_to(S+'82.png',(0.285,0.405,0.565,0.405+0.28*(2160/3840)*(16/9)*0+0.28*0.5625*3840/2160)),0.58,(135,120,230))
b=im.convert('RGBA')
grad(b,0,260,(20,18,80),(45,40,125),215,0); grad(b,560,720,(25,20,90),(25,20,90),0,170)
dots(b,5,60,200); moon(b,1130,110,58)
for (x,y,s_) in [(980,70,20),(1220,250,15),(60,330,16),(700,50,13)]: star(b,x,y,s_)
d=ImageDraw.Draw(b)
text(d,(40,60),'CALM &',104,(255,224,120)); text(d,(40,170),'GENTLE',104,(255,224,120)); text(d,(40,280),'SONGS',104,(255,224,120))
ribbon(b,'Twinkle Twinkle Little Star',290,650,30)
logo(b,1030,640,210)
finish(b,'thumbnail-3-calm-gentle-songs.jpg')
