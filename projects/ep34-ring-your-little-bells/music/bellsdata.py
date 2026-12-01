# Writes client/src/engine/bells-data.json: sung lines (who is on screen mouthing), vocal loudness at 60 Hz, and every
# bell strike. All times were measured from the user's untouched recording. usage: python -I bellsdata.py
import json, subprocess, os, numpy as np
H=os.path.dirname(os.path.abspath(__file__)); os.chdir(H); SR=16000
v=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i","stems/htdemucs/Ring Your Little Bells/vocals.wav","-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True,check=True).stdout,dtype=np.float32)
n=SR//60; r=np.sqrt(np.mean(v[:len(v)//n*n].reshape(-1,n).astype(float)**2,axis=1)); env=np.clip(r/np.percentile(r,96),0,1)
L=json.load(open("phrases.json"))["lines"]; W=[w for s in json.load(open("words-segments.json")) if s["src"]=="mix" for w in s["words"] if "watching" not in w[0] and "Thanks" not in w[0]]
lines=[]
for l in L:
    ws=[w for w in W if l["start"]-0.1<=w[1]<l["end"]-0.05]
    ding=l["text"].lower().startswith("ding"); layered=ding and l["start"]>20   # wide, stacked voices: choruses 2-6 only
    end=min(l["end"],ws[-1][2]+0.12) if ws else l["end"]
    lines.append({"i":l["i"],"text":l["text"],"start":l["start"],"end":round(end,2),"who":["girl","leo","boy"] if layered else [],"layered":layered,"words":[[w[0],w[1],w[2]] for w in ws]})
notes=json.load(open("bells.json"))
S={"girl":[],"leo":[],"boy":[]}; src=[]
def add(who,t,a,why): S[who].append([round(t,2),a]); src.append([round(t,2),who,why])
for t in (0.61,1.42): add("girl",t,1.0,"intro tone")
for t in (2.73,3.05): add("leo",t,1.0,"intro tone")
for t in (3.66,4.35): add("boy",t,1.0,"intro tone")
for who,t in (("girl",4.99),("leo",5.29)): add(who,t,0.7,"intro tone")
def answers(a,b,mag=15,gap=0.55,amp=0.8):
    for m in notes:
        if not(a<=m["t"]<b) or m["mag"]<mag: continue
        p=m["note"]; o=int(p[-1]); k=p[:-1]
        who="boy" if o<=5 and k in ("C","C#","D","D#","E","F","F#") else "leo" if o<=5 else "girl"
        if not S[who] or m["t"]-S[who][-1][0]>=gap:
            if all(abs(m["t"]-x[0])>0.22 for w in S for x in S[w][-2:]): add(who,m["t"],amp,p)
for a,b in ((17.0,21.4),(28.0,29.2),(58.0,67.5),(91.4,93.2),(103.3,122.9)): answers(a,b)
# sung lines: dings ring on every "ding", the invitation on "ring" and "bell"
for l in lines:
    t=l["text"].lower(); final=l["start"]>120
    for w,a,b in l["words"]:
        k=w.lower().strip(",.!?-")
        if t.startswith("ding") and k=="ding":
            for who in S: add(who,a,0.6 if final else 0.85,"chorus ding")
        if t.startswith("come") and k in("ring","bell"):
            for who in S: add(who,a,0.55 if final else 0.75,"come and ring")
        if t.startswith("hear") and k=="sing":
            for who in S: add(who,a,0.4,"all sing")
for t,a in ((21.6,0.7),(22.65,0.7),(23.4,0.6)): add("girl",t,a,"verse 1 little bell")
for who in S:
    add(who,40.7,1.0,"high"); add(who,41.36,0.7,"high"); add(who,42.0,0.9,"low")
    add(who,68.68,0.9,"left"); add(who,69.98,0.9,"right")
    add(who,86.36,0.3,"softly"); add(who,87.0,0.25,"softly"); add(who,89.95,0.3,"tree")
add("leo",138.29,0.4,"last tone"); add("boy",138.73,0.35,"last tone")
quiet=((23.9,28.0),(43.1,47.35))   # the listening moments: hands settle, nothing is struck
for w in S: S[w]=sorted(x for x in S[w] if not any(a<=x[0]<b for a,b in quiet))
json.dump({"duration":139.68,"beat":{"period":0.627,"phase":0.569},"lines":lines,"strikes":S,"env":[round(float(x),3) for x in env]},open("../../../client/src/engine/bells-data.json","w"),separators=(",",":"))
json.dump(sorted(src),open("strike-sources.json","w"))
print("lines",len(lines),"layered",sum(l["layered"] for l in lines),"strikes",{k:len(v) for k,v in S.items()},"no words:",[l["text"] for l in lines if not l["words"]])
