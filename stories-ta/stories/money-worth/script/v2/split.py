# Splits every passage of the approved script into segments: each quoted line on its own, narration sentence by sentence. Text is never changed.
import json,re,sys
sys.stdout.reconfigure(encoding='utf-8')
def split(n):
    d=json.load(open('work/engine/s%02d/work/flow.json'%n,encoding='utf-8'))
    out=[]
    for p in d['passages']:
        for piece in re.split(r'(“[^”]*”)',p['text']):
            piece=piece.strip()
            if not re.search(r'[஀-௿]',piece): continue
            if piece.startswith('“'): out.append(('Q',piece,p['id']))
            else:
                for s in re.split(r'(?<=[.?!])\s+(?!\.)',piece):
                    if re.search(r'[஀-௿]',s): out.append(('N',s.strip(),p['id']))
    return out
if __name__=='__main__':
    for n in range(1,16):
        print('## S%d'%n)
        for i,(k,t,p) in enumerate(split(n)): print(i,k,t)
