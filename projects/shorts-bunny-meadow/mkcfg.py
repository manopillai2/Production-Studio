import json
def cfg(ep,film,srt,audio,framing,shorts):
    shorts_out=[]
    for s in shorts:
        seg=s['segments']; fs=seg[0][0]+5; fe=seg[-1][1]+5
        o={'id':s['id'],'slug':s['slug'],'title':s['title'],'badge':s.get('badge',''),'segments':seg,'film_start':round(fs-0.05,3),'film_end':round(fe,3)}
        if 'clamp' in s:o['clamp']=s['clamp']
        shorts_out.append(o)
    return {'film':film,'episode':ep,'introOffset':5,'source_srt':srt,'audio':audio,
     'note':'segments and framing are SCENE seconds / shot indexes (film = scene + 5); captions and audio: film time. framing=[cx_from,cx_to,zoom,cy] on the 16:9 film frame. No engine change.',
     'approved_words':'once done, proceed with 4k of these 10 shorts (user, 16 Dec 2026)','approved_4k_words':'once done, proceed with 4k of these 10 shorts (user, 16 Dec 2026)',
     'framing':framing,'shorts':shorts_out}
f57={3:[0.6,0.6,0.8,0.4],4:[0.36,0.36,1.3,0.5],5:[0.43,0.43,1.7,0.42],6:[0.45,0.58,0.85],
 7:[0.5,0.68,0.62],8:[0.55,0.55,0.9,0.62],9:[0.5,0.5,0.8,0.62],10:[0.5,0.55,0.75,0.6],11:[0.42,0.55,0.8,0.55],
 17:[0.18,0.6,0.85],18:[0.5,0.58,0.75],19:[0.4,0.5,0.8,0.62],
 23:[0.5,0.55,0.9,0.32],24:[0.55,0.6,0.75],25:[0.35,0.5,0.7,0.45],26:[0.6,0.6,0.9,0.3],
 31:[0.6,0.6,0.85,0.38],32:[0.62,0.62,0.85,0.38],33:[0.6,0.6,0.85,0.38],34:[0.6,0.6,0.85,0.4],35:[0.4,0.5,0.7],36:[0.62,0.6,0.8,0.4]}
S57=[{'id':1,'slug':'we-wish-you-a-merry-christmas','title':'We Wish You a Merry Christmas','segments':[[16.85,34.0]]},
 {'id':2,'slug':'icing-fun-full-of-cheer','title':'May Your Christmas Be Full of Cheer','segments':[[34.0,53.08]]},
 {'id':3,'slug':'share-some-christmas-cookies','title':"Let's Share Some Christmas Cookies",'segments':[[75.94,92.7]]},
 {'id':4,'slug':'santa-and-the-cookie','title':'Santa Finds the Cookies','segments':[[109.4,126.34]]},
 {'id':5,'slug':'snowy-christmas-dance','title':'Snowy Christmas Dance','segments':[[142.58,167.45]]}]
json.dump(cfg(57,'we-wish-you-a-merry-christmas','storage/media/exports/episode-57/final/We-Wish-You-a-Merry-Christmas-4K.srt','storage/media/episode/57/1797220087554-We_Wish_You_a_Merry_Christmas.mp3',f57,S57),open('shorts-ep57.json','w'),indent=1)
f1={3:[0.4,0.4,0.75],4:[0.63,0.6,0.85],5:[0.55,0.55,0.8,0.6],6:[0.42,0.42,1.0,0.7],7:[0.55,0.55,0.9,0.58],8:[0.55,0.55,0.8,0.6],9:[0.38,0.38,1.0,0.7],
 10:[0.4,0.45,1.0,0.6],11:[0.42,0.5,0.95],12:[0.55,0.6,0.85,0.55],13:[0.5,0.55,0.8,0.6],14:[0.3,0.4,0.95,0.55],15:[0.38,0.45,1.0,0.55],16:[0.5,0.5,1.0,0.55],17:[0.38,0.4,1.0,0.6],
 22:[0.5,0.55,0.8,0.42],23:[0.55,0.55,0.75],24:[0.45,0.45,0.9,0.6],25:[0.45,0.45,1.0,0.68],26:[0.35,0.35,1.0,0.62],27:[0.6,0.55,0.6,0.58],
 28:[0.42,0.45,0.8,0.38],29:[0.45,0.5,0.7,0.62],30:[0.35,0.4,0.8,0.4],31:[0.3,0.6,0.7],32:[0.45,0.55,1.0],33:[0.45,0.5,1.0],34:[0.45,0.55,0.62,0.45],
 36:[0.5,0.45,0.78,0.55],37:[0.5,0.5,1.0],38:[0.43,0.43,1.0,0.55],39:[0.45,0.45,0.95,0.58],40:[0.5,0.5,0.9,0.55],41:[0.5,0.5,0.75,0.55]}
S1=[{'id':1,'slug':'little-by-little-watch-it-glow','title':'Little by Little, Watch It Glow!','segments':[[12.0,33.0]]},
 {'id':2,'slug':'ding-ding-ring-ring','title':'Golden Bells Go Ding Ding Ding','segments':[[33.4,53.7]]},
 {'id':3,'slug':'lights-on-ooh-ahh','title':"Lights On! Ooh! Ahh!",'segments':[[65.9,82.8]]},
 {'id':4,'slug':'baby-puts-the-star-on-top','title':'Baby Puts the Star on Top','segments':[[82.8,109.2]]},
 {'id':5,'slug':'come-sit-down-the-tree-is-bright','title':'Come Sit Down, the Tree Is Bright','segments':[[112.2,135.0]]}]
json.dump(cfg(1,'little-by-little-watch-it-glow','storage/media/exports/episode-1/final/Little-by-Little-The-Lantern-House-4K.srt','storage/media/episode/1/1796005539404-Twinkle_1_.mp3',f1,S1),open('shorts-ep1.json','w'),indent=1)
