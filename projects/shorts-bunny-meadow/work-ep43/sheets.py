import glob,os,subprocess
R={'A2':(6,10),'F':(123,135)}
F=sorted(((float(os.path.basename(f)[6:-4].replace('_','.')),f) for f in glob.glob('probe-*.jpg')))
for k,(a,b) in R.items():
    s=[f for t,f in F if a-0.01<=t<b]
    args=['ffmpeg','-v','error','-y']
    for f in s: args+=['-i',f]
    n=len(s); lay='|'.join(f'{(i%7)*270}_{(i//7)*480}' for i in range(n))
    g=''.join(f'[{i}:v]scale=270:480[v{i}];' for i in range(n))+''.join(f'[v{i}]' for i in range(n))+f'xstack=inputs={n}:layout={lay}:fill=black'
    subprocess.run(args+['-filter_complex',g,'-frames:v','1',f'../sheet-{k}.jpg'],check=True)
    print(k,n)
