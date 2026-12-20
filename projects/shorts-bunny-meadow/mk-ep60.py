# writes shorts-ep60.json and build-ep60.mjs (copy of build-ep61.mjs; audio = the published film, so audio time = film time)
import json,re
F={2:[.45,.43,.65,.70],3:[.50,.50,.62,.66],4:[.61,.61,1.3,.71],5:[.55,.57,.68,.69],6:[.42,.40,.62,.68],7:[.66,.66,1.05,.70],
8:[.88,.52,.95,.68],9:[.55,.22,.95,.64],10:[.40,.78,.8,.68],11:[.52,.70,1.05,.62],12:[.45,.52,.55,.65],13:[.51,.43,.62,.66],14:[.50,.50,.8,.63],15:[.52,.52,.48,.65],16:[.45,.45,.6,.66],
21:[.55,.55,.9,.64],22:[.49,.47,.68,.68],23:[.50,.50,.5,.68],24:[.49,.53,.44,.67],
26:[.66,.67,.87,.70],27:[.50,.50,.53,.67],28:[.49,.51,.53,.68],29:[.52,.55,.46,.66],30:[.50,.50,.50,.68]}
def S(i,slug,title,a,b,extra=None):
    d={"id":i,"slug":slug,"title":title,"badge":"","segments":[[a,b]],"film_start":round(a+5,2),"film_end":round(b+5,2)}
    if extra: d["extraCaptions"]=extra
    return d
C=lambda a,b,t:{"film_from":a,"film_to":b,"text":t}
cfg={"film":"ringa-ringa-little-roses","episode":60,"introOffset":0,
"source_srt":"storage/media/exports/episode-60/final/Ringa-Ringa-Little-Roses-4K.srt",
"audio":"storage/media/exports/episode-60/final/Ringa-Ringa-Little-Roses-4K.mp4",
"note":"segments are SCENE seconds (film = scene + 5); captions and audio: film time (audio taken from the published 4K, so introOffset 0). framing=[cx_from,cx_to,zoom,cy] per shot index on the 16:9 film frame. No engine change.",
"framing":{str(k):v for k,v in F.items()},
"approved_words":'So episode 64 is now doing the 4K. Once that is done, keep monitor the session. Once that is done, you can start your 4K. (user, 19 Dec 2026)',"approved_4k_words":'So episode 64 is now doing the 4K. Once that is done, keep monitor the session. Once that is done, you can start your 4K. (user, 19 Dec 2026)',
"shorts":[
 S(1,"ringa-ringa-little-roses","Ringa Ringa Little Roses",7.62,23.8),
 S(2,"giggle-wiggle-touch-the-ground","Giggle, Wiggle, Touch the Ground",39.22,55.5),
 S(3,"ringa-ringa-butterflies","Ringa Ringa Butterflies",70.62,87.2),
 S(4,"clap-your-hands-down-we-go","Clap Your Hands, Down We Go",90.62,110.2),
 S(5,"come-and-join-our-ring","Come and Join Our Ring",23.82,39.0,[C(28.9,32.0,"Nico is feeling shy"),C(32.1,36.0,"Come and play with us!"),C(36.2,40.0,"Hold my hand"),C(40.2,43.9,"Now we are friends!")])]}
json.dump(cfg,open('projects/shorts-bunny-meadow/shorts-ep60.json','w'),indent=1)
s=open('projects/shorts-bunny-meadow/build-ep61.mjs',encoding='utf-8').read()
def rep(a,b):
    global s
    assert a in s,a; s=s.replace(a,b,1)
rep("if (![57, 1, 61].includes(EP)) throw new Error('first argument: 57, 1 or 61');","if (EP !== 60) throw new Error('first argument: 60');")
rep("Sing with Pip!<br>","Sing with us!<br>")
rep('y=${Math.round(430 * K)}','y=${Math.round((s.teaserY || 240) * K)}')
open('projects/shorts-bunny-meadow/build-ep60.mjs','w',encoding='utf-8').write("// Ep 60 Ringa Ringa Little Roses Shorts (copy of build-ep61.mjs). Teaser says 'Sing with us' because Pip is a child in this film.\n"+s)
