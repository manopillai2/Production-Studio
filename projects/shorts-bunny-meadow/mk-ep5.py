# writes shorts-ep5.json and build-ep5.mjs (copy of build-ep60.mjs); audio = the 4K v3 film, so audio time = film time
import json
F={5:[.45,.55,.8,.66],6:[.50,.56,.9,.60],7:[.49,.58,.85,.66],8:[.28,.58,.75,.64],9:[.47,.47,.85,.50],10:[.47,.49,.7,.55],11:[.48,.50,.65,.65],
12:[.55,.50,.55,.60],13:[.58,.58,.58,.60],14:[.55,.56,.62,.60],15:[.57,.57,.58,.60],16:[.61,.61,.50,.60],17:[.48,.50,.8,.62],18:[.47,.47,.7,.58],
19:[.53,.53,.46,.60],20:[.43,.45,.6,.60],21:[.42,.36,.75,.60],22:[.44,.48,.52,.60],
23:[.52,.55,.58,.62],24:[.45,.45,.6,.62],25:[.46,.46,.45,.62],26:[.50,.50,.65,.64],27:[.45,.62,.55,.62],28:[.50,.50,.68,.58],29:[.50,.50,.85,.62],30:[.50,.50,.65,.55],31:[.51,.54,.8,.58,.58,.56],32:[.51,.51,.8,.50],
33:[.63,.63,.60,.60],34:[.48,.48,.62,.60],35:[.64,.64,.52,.60],36:[.47,.47,.6,.60],37:[.56,.61,.54,.60]}
def S(i,slug,title,a,b): return {**({"teaserY":800} if i==1 else {}),"id":i,"slug":slug,"title":title,"badge":"","segments":[[a,b]],"film_start":round(a+5,2),"film_end":round(b+5,2)}
cfg={"film":"little-bunny-little-robin","episode":5,"introOffset":0,
"source_srt":"storage/media/exports/episode-5/final/Little-Bunny-Little-Robin-4K-v3.srt",
"audio":"storage/media/exports/episode-5/final/Little-Bunny-Little-Robin-4K-v3.mp4",
"note":"segments are SCENE seconds (film = scene + 5); captions and audio: film time (audio from the 4K v3). framing=[cx_from,cx_to,zoom,cy,(cy_to),(zoom_to)] per shot index on the 16:9 film frame. No engine change.",
"framing":{str(k):v for k,v in F.items()},
"approved_words":'So episode 64 is now doing the 4K. Once that is done, keep monitor the session. Once that is done, you can start your 4K. (user, 19 Dec 2026)',"approved_4k_words":'So episode 64 is now doing the 4K. Once that is done, keep monitor the session. Once that is done, you can start your 4K. (user, 19 Dec 2026)',
"shorts":[S(1,"someone-at-the-garden-gate","Someone's at the Garden Gate",16.36,31.8),
 S(2,"a-place-beside-the-tree","A Place Beside the Tree",31.8,48.56),
 S(3,"bunny-brings-a-ribbon","Bunny Brings a Ribbon",48.56,59.82),
 S(4,"little-robin-at-the-window","Little Robin at the Window",59.82,83.82),
 S(5,"join-our-christmas-song","Join Our Christmas Song",83.82,95.74)]}
json.dump(cfg,open('projects/shorts-bunny-meadow/shorts-ep5.json','w'),indent=1)
s=open('projects/shorts-bunny-meadow/build-ep60.mjs',encoding='utf-8').read()
a="if (EP !== 60) throw new Error('first argument: 60');"; assert a in s
s=s.replace(a,"if (EP !== 5) throw new Error('first argument: 5');")
s=s.replace("// Ep 60 Ringa Ringa Little Roses Shorts (copy of build-ep61.mjs). Teaser says 'Sing with us' because Pip is a child in this film.","// Ep 5 Little Bunny, Little Robin Shorts (copy of build-ep60.mjs).")
open('projects/shorts-bunny-meadow/build-ep5.mjs','w',encoding='utf-8').write(s)
