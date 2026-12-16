import subprocess,sys,glob,statistics as st
for f in sorted(glob.glob(sys.argv[1]+'/short-*.mp4')):
    w,h=135,240
    p=subprocess.run(['ffmpeg','-v','error','-i',f,'-vf',f'scale={w}:{h},format=gray','-f','rawvideo','-'],capture_output=True).stdout
    n=len(p)//(w*h); d=[]
    for i in range(1,n):
        a=p[(i-1)*w*h:i*w*h:3]; b=p[i*w*h:(i+1)*w*h:3]; d.append(sum(abs(x-y) for x,y in zip(a,b))/len(a))
    ph=[st.mean(d[k::3]) for k in range(3)]; big=[round((i+1)/30,2) for i,v in enumerate(d) if v>12]
    zero=sum(1 for v in d if v<0.05)
    print(f.split('short-')[-1][:2],'median',round(st.median(d),2),'phases',[round(x,2) for x in ph],'still',zero,'jumps>12 at',big[:14])
