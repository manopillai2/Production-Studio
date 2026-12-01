import json
# phrase starts taken from the per-phrase transcription (words-segments.json), ends checked against the vocal stem
C=lambda s: [("Ding-a-ling (1)",s[0],s[1]),("ding-a-ling (2)",s[1],s[2]),("Hear our little bells all sing",s[2],s[3]),("Ding-a-dong (1)",s[3],s[4]),("ding-a-dong (2)",s[4],s[5]),("Come and ring your bell along",s[5],s[6])]
L=C([6.5,7.95,8.7,11.45,13.1,14.15,17.0])+[("Little bell, so bright and small",21.6,24.3),("Can you hear its gentle call?",24.9,28.0)]
L+=C([29.4,31.2,32.1,34.65,36.3,37.35,39.65])+[("Ring it high, then ring it low",39.7,42.4),("Now be still and hear it go",42.45,47.0)]
L+=C([47.4,49.15,50.55,53.15,54.15,55.4,57.9])+[("Ring it left and ring it right",67.9,70.3),("See the Christmas stars shine bright",70.35,75.1)]
L+=C([75.2,77.05,78.45,80.45,82.1,83.25,85.35])+[("Ring it softly, smile with me",85.4,88.05),("By the twinkling Christmas tree",88.1,91.15)]
L+=C([93.4,94.7,96.0,98.65,99.75,100.8,103.3])+C([123.2,124.75,125.6,128.15,129.8,130.8,137.45])
json.dump({"lines":[{"i":i,"text":t,"who":"?","start":a,"end":b} for i,(t,a,b) in enumerate(L)]},open("phrases.json","w"),indent=1)
