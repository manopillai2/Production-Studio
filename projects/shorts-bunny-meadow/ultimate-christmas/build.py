# Picture + playlist Shorts for the Ultimate Christmas compilation (user, 22 Dec 2026): one picture, numbered list of all 16 songs,
# 3 song clips, soft ending with "full playlist on our YouTube channel".
# usage: python build.py <id> [--final]      preview 540x960 (default); --final 1080x1920 only after the user approves
import sys,os,json,math,random,subprocess as sp
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.abspath(HERE+'/../../..')
sys.path.insert(0,ROOT+'/projects/compilation-thumbnail-ideas'); sys.dont_write_bytecode=True
import genfest as g
from PIL import Image,ImageDraw,ImageFilter,ImageEnhance
cfg=json.load(open(HERE+'/shorts.json')); sid=int(sys.argv[1]); FINAL='--final' in sys.argv; STILL='--still' in sys.argv
s=[x for x in cfg['shorts'] if x['id']==sid][0]; SRC=ROOT+'/'+cfg['source']; WORK=os.path.dirname(HERE)+'/work-uxmas'
OUT=ROOT+'/storage/media/shorts/ultimate-christmas-collection/'+('final' if FINAL else 'v1-preview'); os.makedirs(OUT,exist_ok=True)
W,H=1080,1920; g.W,g.H=W,H; K=1 if FINAL else .5; FPS=30; PH=720; TAIL=cfg['tail']; C='COOPBL.TTF'
ff=lambda *a,**k: sp.run(['ffmpeg','-nostdin','-hide_banner','-y',*map(str,a)],check=True,capture_output=True,**k)
# ---- audio: clips joined with short overlaps, soft fade under the ending
PRE=.12; OV=.12; segs=[]; t=0
for i,c in enumerate(s['clips']):
    last=i==2; pre=PRE; post=TAIL if last else .25; L=c['b']-c['a']+pre+post
    segs.append(dict(n=c['n'],at=t,ss=c['a']-pre,L=L,voice_end=t+pre+c['b']-c['a'])); t+=L-(0 if last else OV)
D=round(t*FPS)/FPS; END=segs[2]['voice_end']+.1
inp=[];f=[]
for i,x in enumerate(segs):
    inp+=['-ss',x['ss'],'-t',x['L'],'-i',SRC]
    fo=(TAIL-.1) if i==2 else .3
    f.append(f"[{i}:a]afade=t=in:d={.02 if i==0 else .12},afade=t=out:st={x['L']-fo:.3f}:d={fo:.3f}:curve={'qsin' if i==2 else 'tri'},adelay={int(x['at']*1000)}:all=1[a{i}]")
f.append(f"[a0][a1][a2]amix=3:normalize=0:duration=longest,apad=whole_dur={D:.4f}[m]"); wav=f'{WORK}/a{sid}.wav'
if not STILL:
    ff(*inp,'-filter_complex',';'.join(f),'-map','[m]','-ar',48000,'-ac',2,'-t',f'{D:.4f}',wav)
    r=sp.run(['ffmpeg','-nostdin','-hide_banner','-i',wav,'-af','loudnorm=I=-14:TP=-2:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True).stderr
    m=json.loads(r[r.rindex('{'):r.rindex('}')+1])
    LN=f"loudnorm=I=-14:TP=-2:LRA=20:linear=true:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}"
# ---- picture
p=s['pic']; png=f'{WORK}/pic{sid}.png'
if not os.path.exists(png): ff('-ss',p['t'],'-i',SRC,'-frames:v',1,png)
im=Image.open(png).convert('RGB'); w0,h0=im.size; cw=p['w']*w0; ch=cw*PH/W; x0,y0=p['x']*w0,p['y']*h0
im=ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(1.15)).enhance(1.03)
pw,ph=int(W*K),int(PH*K); base=im.crop((int(x0),int(y0),int(x0+cw),int(y0+ch))).resize((int(pw*1.3),int(ph*1.3)),Image.LANCZOS)
def picture(t):   # slow zoom 1.00 -> 1.07 -> 1.00, so the last frame meets the first
    z=1+.07*(.5-.5*math.cos(2*math.pi*t/D)); bw,bh=base.size; w=bw/z;h=bh/z; ox=(bw-w)*.5; oy=(bh-h)*.42
    return base.transform((pw,ph),Image.AFFINE,(w/pw,0,ox,0,h/ph,oy),Image.BICUBIC)
# ---- panel (everything except picture), one per state
Y0,RH,X0=842,43.5,96
bg=g.red_bg()
def panel(state):   # state = playing song number, or 'end'
    P=bg.copy(); big=Image.new('RGBA',P.size,(0,0,0,0)); g.snowflake(ImageDraw.Draw(big),620,1230,430,(255,255,255,22),26); P.alpha_composite(big)
    random.seed(5); d=ImageDraw.Draw(P)
    for i in range(34): g.snowflake(d,random.randint(0,W),random.randint(1640,1910),random.randint(14,34),(255,255,255,255),3)
    for x in range(0,W+40,40):   # snowy lower edge of the picture
        d.ellipse((x-34,PH-24+(x//40%2)*6,x+34,PH+30+(x//40%2)*6),fill=(255,255,255))
    end=state=='end'
    g.ribbon_banner(P,130,716,W-130,812); d=ImageDraw.Draw(P)
    tt='Christmas Songs for Kids'; g.text_shadow(d,(W//2,765),tt,g.ft(C,g.fit(d,tt,C,W-400,60)),(255,255,255),(70,0,8),4,'mm')
    for q,r in ((104,.3),(W-104,math.pi-.3)): g.holly(P,q,778,.6,r)
    g.bells_cluster(P,78,752,.5); g.bells_cluster(P,W-78,752,.5)
    d=ImageDraw.Draw(P); fs=37
    for i,name in enumerate(g.SONGS):
        name={8:'Little by Little, Watch It Glow',9:"What's Beneath the Christmas Tree?"}.get(i+1,name)
        y=Y0+RH*(i+.5); on=state==i+1; f=g.ft(C,fs+(3 if on else 0))
        if on:
            w=d.textlength(name,font=f)+150; d.rounded_rectangle((X0-20,y-23,X0+w,y+23),23,fill=(255,200,40),outline=(255,255,255),width=4)
            d.text((X0+66,y),f'{i+1}.',font=f,fill=(170,12,28),anchor='rm'); d.text((X0+82,y),name,font=f,fill=(150,8,22),anchor='lm')
        else:
            g.text_shadow(d,(X0+66,y),f'{i+1}.',f,g.GOLD,(55,0,6),3,'rm'); g.text_shadow(d,(X0+82,y),name,f,g.GOLD if end else (255,255,255),(55,0,6),3,'lm')
    lg=Image.open(ROOT+'/assets/brand/v1/01-primary/bunny-meadow-horizontal.png').convert('RGBA'); lg=lg.crop(lg.getbbox()); lw=300; lg=lg.resize((lw,int(lg.height*lw/lg.width)),Image.LANCZOS); P.alpha_composite(lg,(X0-10,1556))
    mask=Image.new('L',P.size,255); md=ImageDraw.Draw(mask); md.rectangle((0,0,W,PH-24),fill=0)
    # keep picture visible except where decorations stand above the edge
    ref=bg.copy(); 
    from PIL import ImageChops
    diff=ImageChops.difference(P.convert('RGB'),ref.convert('RGB')).convert('L').point(lambda v:255 if v>6 else 0); top=diff.crop((0,0,W,PH-24)); mask.paste(top,(0,0))
    for x in range(0,W+40,40): pass
    md.rectangle((0,PH-24,W,PH+2),fill=0); mask.paste(diff.crop((0,PH-24,W,PH+2)),(0,PH-24))
    P.putalpha(mask); return P.resize((int(W*K),int(H*K)),Image.LANCZOS)
def endcard():
    P=Image.new('RGBA',(W,PH),(0,0,0,0)); d=ImageDraw.Draw(P); x0,y0_,x1,y1=90,250,W-90,640
    sh=Image.new('RGBA',P.size,(0,0,0,0)); ImageDraw.Draw(sh).rounded_rectangle((x0,y0_+12,x1,y1+12),44,fill=(0,0,0,170)); P.alpha_composite(sh.filter(ImageFilter.GaussianBlur(14)))
    d=ImageDraw.Draw(P); d.rounded_rectangle((x0-8,y0_-8,x1+8,y1+8),50,fill=(255,255,255)); d.rounded_rectangle((x0,y0_,x1,y1),42,fill=(20,120,70)); d.rounded_rectangle((x0+12,y0_+12,x1-12,y1-12),32,outline=g.GOLD,width=4)
    for y,t,z,c in ((322,'All 16 songs together!',56,g.GOLD),(418,'Full playlist on our',70,(255,255,255)),(498,'YouTube channel',84,(255,255,255)),(586,'Check it out!',52,g.GOLD)):
        g.text_shadow(d,(W//2,y),t,g.ft(C,g.fit(d,t,C,x1-x0-70,z)),c,(0,55,28),4,'mm')
    return P.resize((pw,ph),Image.LANCZOS)
def note():
    P=Image.new('RGBA',(70,70),(0,0,0,0)); d=ImageDraw.Draw(P); c=(255,255,255)
    d.ellipse((8,44,28,60),fill=c); d.ellipse((40,38,60,54),fill=c); d.line((26,52,26,14),fill=c,width=5); d.line((58,46,58,8),fill=c,width=5); d.polygon([(24,12),(60,4),(60,16),(24,24)],fill=c)
    return P.resize((int(70*K),int(70*K)),Image.LANCZOS)
order=[x['n'] for x in segs]; pan={n:panel(n) for n in order+['end']}; card=endcard(); nt=note()
dd=ImageDraw.Draw(Image.new('RGB',(9,9))); NAME=lambda n:{8:'Little by Little, Watch It Glow',9:"What's Beneath the Christmas Tree?"}.get(n,g.SONGS[n-1])
notex={n:X0+dd.textlength(NAME(n),font=g.ft(C,40))+158 for n in order}
random.seed(sid); flakes=[(random.random()*pw,random.random()*ph,random.uniform(2.5,6.5)*K,random.randint(1,3),random.random()*6.28,random.randint(110,220)) for _ in range(55)]
ease=lambda u:(lambda v:v*v*(3-2*v))(max(0,min(1,u)))
def frame(t):
    F=Image.new('RGBA',(int(W*K),int(H*K)),(200,20,30,255)); A=picture(t).convert('RGBA'); L=Image.new('RGBA',A.size,(255,255,255,0)); d=ImageDraw.Draw(L)
    for x,y,r,k,ph0,a in flakes:   # whole number of falls per loop, so the snow also loops
        yy=(y+k*ph*t/D)%ph; xx=x+9*K*math.sin(ph0+2*math.pi*3*t/D); d.ellipse((xx-r,yy-r,xx+r,yy+r),fill=(255,255,255,a))
    A.alpha_composite(L)
    e=ease((t-END)/.45)
    if e>0:
        c=card if e>=1 else Image.blend(Image.new('RGBA',card.size,(20,120,70,0)),card,e); A.alpha_composite(c,(0,0))
    F.paste(A,(0,0))
    cur=0
    for i in (1,2):
        if t>=segs[i]['at']: cur=i
    names=[order[0],order[1],order[2],'end']; ts=[0,segs[1]['at'],segs[2]['at'],END]
    if t>=END: cur=3
    u=ease((t-ts[cur])/.25) if cur else 1
    Q=pan[names[cur]] if u>=1 else Image.blend(pan[names[cur-1]],pan[names[cur]],u); F.alpha_composite(Q)
    if cur<3:
        n=names[cur]; y=(Y0+RH*(n-.5)-35+7*math.sin(2*math.pi*t*1.6))*K; F.alpha_composite(nt,(int(notex[n]*K),int(y)))
    return F.convert('RGB')
print(f'Short {sid}: {D:.2f}s', [(x["n"],round(x["at"],2)) for x in segs],'end card',round(END,2),flush=True)
if STILL:
    frame(1).save(f'{WORK}/still{sid}a.jpg'); frame(END+1.5).save(f'{WORK}/still{sid}b.jpg'); sys.exit()
out=f"{OUT}/short-{sid}-{s['slug']}-v1{'' if FINAL else '-preview'}.mp4"; N=round(D*FPS); f0=frame(0); LOOP=.35
pr=sp.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{int(W*K)}x{int(H*K)}','-r',str(FPS),'-i','-','-i',wav,'-filter:a',LN,'-c:v','libx264','-threads','3','-preset','slow' if FINAL else 'medium','-crf','14' if FINAL else '19','-pix_fmt','yuv420p','-vf','scale=out_color_matrix=bt709:out_range=tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','256k' if FINAL else '160k','-ar','48000','-t',f'{D:.4f}','-movflags','+faststart',out],stdin=sp.PIPE)
for i in range(N):
    t=i/FPS; F=frame(t); u=(t-(D-LOOP))/LOOP
    if u>0: F=Image.blend(F,f0,ease(u))
    pr.stdin.write(F.tobytes())
pr.stdin.close(); assert pr.wait()==0; print('->',out)
