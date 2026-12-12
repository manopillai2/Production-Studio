import numpy as np, json, copy
v=np.load("voice_env.npy"); T=json.load(open("timing.json"))
def sm(x,k): return np.convolve(x,np.ones(k)/k,'same')
vs=sm(v,7)
L=copy.deepcopy(T['lines']); log=[]
def ext(l): return l['words'][0]['start'], l['words'][-1]['end']
# 1) boundaries between lines
for i in range(len(L)-1):
    a,b=L[i],L[i+1]; ae=a['words'][-1]['end']; bs=b['words'][0]['start']
    if bs-ae>0.35: continue                      # a real pause: keep whisper
    m=(ae+bs)/2; i0,i1=int((m-0.6)*60),int((m+0.6)*60)
    seg=vs[i0:i1]; t=(i0+seg.argmin())/60
    if seg.min()<0.36 and abs(t-m)>0.15:
        # keep the words' order valid
        t=min(max(t,a['words'][-1]['start']+0.2),b['words'][0]['end']-0.2) if len(a['words'])>0 else t
        log.append(f"boundary {i}/{i+1}: {m:.2f} -> {t:.2f}")
        a['words'][-1]['end']=round(t-0.03,2); b['words'][0]['start']=round(t+0.03,2)
        if len(a['words'])>1: a['words'][-1]['start']=min(a['words'][-1]['start'],round(t-0.2,2))
        if len(b['words'])>1: b['words'][0]['end']=max(b['words'][0]['end'],round(t+0.2,2))
# 2) line 0 onset: first strong rise of the voice
d=np.diff(vs); i0=int(6.2*60)
on=next(i for i in range(i0,i0+180) if vs[i]>0.7 and vs[i-6]<0.45)/60-0.06
w=L[0]['words']; o0,o1=w[0]['start'],w[-1]['end']; n0=round(on,2); n1=9.75
log.append(f"line 0 onset {o0} -> {n0}; words remapped to {n0}-{n1}")
for x in w:
    x['start']=round(n0+(x['start']-o0)/(o1-o0)*(n1-n0),2); x['end']=round(n0+(x['end']-o0)/(o1-o0)*(n1-n0),2)
# 3) enforce monotone words, line start/end from words
for l in L:
    ws=l['words']
    for k in range(1,len(ws)):
        if ws[k]['start']<ws[k-1]['start']+0.05: ws[k]['start']=round(ws[k-1]['start']+0.05,2)
    for k in range(len(ws)):
        if ws[k]['end']<=ws[k]['start']: ws[k]['end']=round(ws[k]['start']+0.1,2)
    l['start']=ws[0]['start']; l['end']=ws[-1]['end']
out=dict(T); out['lines']=L; out['fixed']=log
json.dump(out,open("timing-fixed.json","w"),indent=0)
print("\n".join(log))
for l,o in zip(L,T['lines']): print(l['i'],o['start'],o['end'],'->',l['start'],l['end'])
env=np.clip(v[:5400],0,1)
json.dump({"duration":T['duration'],"lines":L,"env60":[round(float(x),2) for x in env]},open("../../../client/src/engine/nick6-data.json","w"),separators=(',',':'))
