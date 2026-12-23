import subprocess,sys,json
from PIL import Image, ImageDraw
P=json.load(open('plan.json'))
pick={1:12,2:14,4:10,5:10,7:9,8:10,9:9,10:6,11:12}
imgs=[]
for s in P['songs']:
    if s['n'] not in pick: continue
    d=s['main']; k=pick[s['n']]
    for i in range(k):
        t=5+ (i+0.5)*d/k
        out=f"thumbs/cand/s{s['n']:02d}_{i:02d}.jpg"
        subprocess.run(['ffmpeg','-v','error','-y','-threads','1','-ss',f'{t:.2f}','-i',s['file'],'-frames:v','1','-vf','scale=320:180',out])
        imgs.append((out,s['n'],i,t))
cols=8; W,H=320,180
for part in range(0,len(imgs),48):
    chunk=imgs[part:part+48]; rows=(len(chunk)+cols-1)//cols
    sh=Image.new('RGB',(cols*W,rows*H))
    for j,(f,n,i,t) in enumerate(chunk):
        im=Image.open(f); d=ImageDraw.Draw(im); d.text((4,4),f"{n}-{i}",fill=(255,255,0)); sh.paste(im,((j%cols)*W,(j//cols)*H))
    sh.save(f"thumbs/sheet{part//48}.jpg",quality=80)
print(len(imgs))
