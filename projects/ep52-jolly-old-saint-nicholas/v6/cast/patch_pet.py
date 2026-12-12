fn='build_pet.py'; s=open(fn,encoding='utf-8',newline='').read(); crlf='\r\n' in s; s=s.replace('\r\n','\n')
def sub(old,new):
    global s
    assert s.count(old)==1,(old,s.count(old)); s=s.replace(old,new)
sub("head_ry * 0.98)\nhx, hy, hz = head_r","head_ry * SPEC.get('headDeep', 0.98))\nhx, hy, hz = head_r")
sub("0.26, 0.34, 0.24, 0.22, 0.0125)","0.26, 0.34, 0.24 * SPEC.get('glintK', 1.0), 0.22 * SPEC.get('glintK', 1.0), 0.0125)")
sub("-0.28, -0.40, 0.11, 0.10, 0.0125)","-0.28, -0.40, 0.11 * SPEC.get('glintK', 1.0), 0.10 * SPEC.get('glintK', 1.0), 0.0125)")
sub("hx * 0.12, hy * 0.078, 0.0012 * H)","hx * 0.12 * SPEC.get('cheekK', 1.0), hy * 0.078 * SPEC.get('cheekK', 1.0), 0.0012 * H)")
sub("(hx * 0.52, hy * 0.37, hz * 0.50))","(hx * 0.52 * SPEC.get('muzzleK', 1.0), hy * 0.37 * SPEC.get('muzzleK', 1.0), hz * 0.50 * SPEC.get('muzzleK', 1.0)))")
sub("(hx * 0.40, hy * 0.25, hz * 0.30))","(hx * 0.40 * SPEC.get('muzzleK', 1.0), hy * 0.25 * SPEC.get('muzzleK', 1.0), hz * 0.30 * SPEC.get('muzzleK', 1.0)))")
open(fn,'w',encoding='utf-8',newline='').write(s.replace('\n','\r\n') if crlf else s)
import json
for n,(hr,es) in {'pepper':(0.50,1.22),'snowdrop':(0.51,1.26)}.items():
    d=json.load(open(f'specs/{n}.json')); d.update(headRatio=hr,eyeSize=es,headWide=1.13,headDeep=1.0,glintK=1.4,cheekK=1.4,muzzleK=0.85); json.dump(d,open(f'specs/{n}.json','w'),indent=1)
