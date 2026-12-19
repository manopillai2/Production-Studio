import subprocess,sys,json,os
# usage: make-sheets.py <film.mp4> <shots.txt-json-list> <outdir> <shotstart> <shotend>
film,times_json,out,a,b=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]),int(sys.argv[5])
T=json.load(open(times_json)); os.makedirs(out,exist_ok=True)
for k in range(a,b+1):
    s,e=T[k]
    for j,f in enumerate((0.08,0.5,0.92)):
        t=s+(e-s)*f+5
        subprocess.run(['ffmpeg','-v','error','-y','-ss',f'{t:.3f}','-i',film,'-frames:v','1','-vf','scale=480:270,drawgrid=w=48:h=27:t=1:c=white@0.25',f'{out}/s{k:02d}_{j}.png'])
rows=[]
for k in range(a,b+1):
    rows.append(subprocess.run(['ffmpeg','-v','error','-y']+sum([['-i',f'{out}/s{k:02d}_{j}.png'] for j in range(3)],[])+['-filter_complex','hstack=3',f'{out}/row{k:02d}.png']))
for g in range(a,b+1,4):
    ks=[k for k in range(g,min(g+4,b+1))]
    subprocess.run(['ffmpeg','-v','error','-y']+sum([['-i',f'{out}/row{k:02d}.png'] for k in ks],[])+['-filter_complex',f'vstack={len(ks)}',f'{out}/sheet_{ks[0]:02d}-{ks[-1]:02d}.png'])
print('ok')
