from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
exec(open('thumbs.py').read().split("S='thumbs/src_'")[0])
S='thumbs/src_'; RED=(227,17,43)
def sq(x0,y0,fw): return (x0,y0,x0+fw,y0+fw*16/9)
songs=["Jingle Bells","We Wish You a Merry Christmas","The Twelve Days of Christmas","Where Is Santa?",
"Up on the Housetop","Deck the Halls","Ring Your Little Bells","Watch It Glow",
"Beneath the Christmas Tree?","Little Bunny, Little Robin","Jolly Old Saint Nicholas","Joy to the World",
"We Three Kings","O Holy Night","Away in a Manger","Silent Night"]
cols=[(227,17,43),(255,140,0),(0,150,80),(0,130,220),(150,50,200),(235,40,130),(20,170,170),(240,180,0)]
b=grade(crop_to(S+'village.png',(0.07,0,0.93,0.86)),1.3,1.1).convert('RGBA')
b=ImageEnhance.Brightness(b).enhance(0.8)
# side darkening for text legibility
ov=Image.new('RGBA',b.size,(0,0,0,0)); od=ImageDraw.Draw(ov)
od.rectangle((0,170,430,H),fill=(10,25,80,120)); od.rectangle((W-430,170,W,H),fill=(10,25,80,120))
b.alpha_composite(ov.filter(ImageFilter.GaussianBlur(14)))
vignette_top(b,230,170)
d=ImageDraw.Draw(b)
# title
stroke_text(d,(W//2,6),'EVERGREEN',92,(255,214,64),anchor='ma',sw=7)
stroke_text(d,(W//2,98),'CHRISTMAS SONGS',74,RED,anchor='ma',sw=7)
def chip(i,x,y,w,h,text,c):
    sh=Image.new('RGBA',b.size,(0,0,0,0)); ImageDraw.Draw(sh).rounded_rectangle((x,y+5,x+w,y+h+5),h//2,fill=(0,0,0,130)); b.alpha_composite(sh.filter(ImageFilter.GaussianBlur(4)))
    dd=ImageDraw.Draw(b)
    dd.rounded_rectangle((x-3,y-3,x+w+3,y+h+3),h//2+3,fill=(255,255,255))
    dd.rounded_rectangle((x,y,x+w,y+h),h//2,fill=c)
    r=h//2-5; cx,cy=x+h//2,y+h//2
    dd.ellipse((cx-r,cy-r,cx+r,cy+r),fill=(255,255,255))
    dd.text((cx,cy+1),str(i),font=fnt(27 if i<10 else 21),fill=c,anchor='mm')
    s=27
    while True:
        f=fnt(s)
        if dd.textlength(text,font=f)<=w-h-14 or s<16: break
        s-=1
    dd.text((x+h+2,cy+1),text,font=f,fill=(255,255,255),anchor='lm',stroke_width=2,stroke_fill=(0,0,0,255))
cw,chh,gap=395,52,8; y0=200
for i,t in enumerate(songs):
    col=i//8; row=i%8
    x=14 if col==0 else W-14-cw
    chip(i+1,x,y0+row*(chh+gap),cw,chh,t,cols[i%8] if col==0 else cols[(i+3)%8])
# centre badge
circle_inset(b,S+'sleigh2.png',sq(0.10,0.20,0.40),W//2,345,100)
cx,cy,r=W//2,590,92
dd=ImageDraw.Draw(b)
sh=Image.new('RGBA',b.size,(0,0,0,0)); ImageDraw.Draw(sh).ellipse((cx-r,cy-r+10,cx+r,cy+r+10),fill=(0,0,0,140)); b.alpha_composite(sh.filter(ImageFilter.GaussianBlur(10)))
dd=ImageDraw.Draw(b)
dd.ellipse((cx-r-8,cy-r-8,cx+r+8,cy+r+8),fill=(255,255,255)); dd.ellipse((cx-r,cy-r,cx+r,cy+r),fill=(235,40,130))
dd.text((cx,cy-16),'53',font=fnt(92),fill=(255,236,80),anchor='mm',stroke_width=6,stroke_fill=(120,0,60))
dd.text((cx,cy+46),'MINUTES',font=fnt(29),fill=(255,255,255),anchor='mm',stroke_width=3,stroke_fill=(120,0,60))
sparkles(b,[(445,215,22),(840,215,22),(470,650,16),(810,655,18),(1255,150,18),(30,160,16)])
finish(b,'thumbs/thumbnail-D-evergreen.jpg')
