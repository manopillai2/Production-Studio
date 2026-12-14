# annotations.txt + the approved script -> takes.json (what the voice engine speaks) and segments.csv (the readable segment sheet).
import json,re,csv,sys
sys.path.insert(0,'script/v2'); from split import split
RULE={'1':'ஒன்று','2':'இரண்டு','3':'மூன்று','4':'நான்கு','5':'ஐந்து'}
cast=json.load(open('voice-cast.json',encoding='utf-8'))['cast']
takes={}; cur=None
for line in open('script/v2/annotations.txt',encoding='utf-8'):
    line=line.rstrip('\n')
    if line.startswith('## '): cur=int(line[3:]); takes[cur]=[]; continue
    if not line or line.startswith('#'): continue
    rng,who,emo,inten,pace,pause,tag,stress=line.split('|')
    a,_,b=rng.partition('-'); raw=split(cur)
    shown=' '.join(raw[i][1] for i in range(int(a),int(b or a)+1))
    who='narrator' if who=='n' else who
    base=dict(who=who,emotion=emo,intensity=float(inten),pace=pace,after=int(pause),style='' if tag=='-' else tag,stress=stress,seg=rng)
    m=re.match(r'^விதி நம்பர் (\d):?\s*(.*)$',shown)
    if m: # the rule is announced on its own, clearly, then a pause, then the rule
        takes[cur].append(dict(base,shown='விதி நம்பர் %s.'%RULE[m[1]],after=700,pace='slow',note='rule number spoken as a word'))
        takes[cur].append(dict(base,shown=m[2]))
    else: takes[cur].append(dict(base,shown=shown))
for n,ts in takes.items():
    for i,t in enumerate(ts):
        if i+1<len(ts) and ts[i+1]['who']!=t['who']: t['after']=max(t['after'],480)
        t['text']=re.sub(r'\s+',' ',re.sub(r'[“”"]','',t['shown'])).strip()
json.dump(takes,open('script/v2/takes.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
with open('script/v2/segments.csv','w',encoding='utf-8-sig',newline='') as f:
    w=csv.writer(f); w.writerow(['scene','segment','speaker','voice','text','emotion','intensity','pace','pause_before_ms','pause_after_ms','stress_words','engine_style_tag','pronunciation_note'])
    for n,ts in takes.items():
        prev=0
        for i,t in enumerate(ts):
            w.writerow([n,i,t['who'],cast[t['who']],t['text'],t['emotion'],t['intensity'],t['pace'],prev,t['after'],t['stress'],t['style'],t.get('note','')]); prev=t['after']
print(sum(len(v) for v in takes.values()),'takes')
