# Upload folders (video, thumbnail, details) + METADATA.md / PUBLISHING-PLAN.md for the ep 57 and ep 1 Shorts previews.
# Thumbnails are cropped from the approved 4K films (captions cropped out) and titled with tools/render/shorts-thumbnail.mjs.
import json, os, shutil, subprocess
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); os.chdir(ROOT)
CH = 'Bunny Meadow: nursery rhymes and Christmas songs for kids.'
FILMS = {
 57: dict(name='We Wish You a Merry Christmas', slug='we-wish-you-a-merry-christmas', film='storage/media/exports/episode-57/final/We-Wish-You-a-Merry-Christmas-4K.mp4',
   tags=['we wish you a merry christmas','we wish you a merry christmas for kids','we wish you a merry christmas song','we wish you a merry christmas lyrics','christmas songs for kids','christmas carols for kids','christmas songs for toddlers','christmas sing along','kids christmas songs','bunny meadow','christmas shorts','christmas cookies song','santa claus song for kids','nursery rhymes']),
 1: dict(name='Little by Little Watch It Glow', slug='little-by-little-watch-it-glow', film='storage/media/exports/episode-1/final/Little-by-Little-The-Lantern-House-4K.mp4',
   tags=['little by little watch it glow','decorate the christmas tree song','christmas tree song for kids','christmas songs for kids','christmas songs for toddlers','christmas sing along','kids christmas songs','baby christmas song','christmas bells song','golden star christmas tree','bunny meadow','christmas shorts','nursery rhymes']),
}
# id: (folder name, title, cover title, cover sub, film second, centre x, crop height, hook line, lyrics, hashtags, extra tags)
S = {57: {
 1: ('We Wish You a Merry Christmas','We Wish You a Merry Christmas 🎄 Sing Along | Kids Christmas Song','We Wish You a|Merry Christmas',"Kids' Christmas Song",22.9,.66,1900,'Granny starts the song: sing along!',"We wish you a Merry Christmas,\nWe wish you a Merry Christmas,\nWe wish you a Merry Christmas,\nAnd a happy new year!",'#WeWishYouAMerryChristmas #ChristmasSongsForKids #ChristmasShorts',['merry christmas song for kids']),
 2: ('May Your Christmas Be Full of Cheer','Icing Fun! 🍪 May Your Christmas Be Full of Cheer | Kids Christmas Song','Icing Fun!|Full of Cheer','We Wish You a Merry Christmas',56.6,.45,1900,"Oh no, icing on Teo's nose! Giggle and sing along.","May your Christmas be full of cheer,\nAnd your New Year shine bright!\nWe wish you a Merry Christmas,\nWith laughter and love.",'#ChristmasCookies #KidsChristmasSong #ChristmasShorts',['baking christmas cookies kids','icing cookies for kids']),
 3: ('Share Some Christmas Cookies',"Let's Share Some Christmas Cookies 🎁 Kids Christmas Song",'Share Some|Cookies','We Wish You a Merry Christmas',90.5,.7,1900,'Walk through the snowy lane and share cookies with friends.',"Let's share some Christmas cookies,\nLet's share some Christmas cookies,\nLet's share some Christmas cookies,\nWith our friends tonight!",'#ChristmasCookies #SharingIsCaring #ChristmasShorts',['sharing song for kids','kindness song for kids']),
 4: ('Santa and the Cookie','Santa Finds the Cookies! 🎅 Funny Christmas Song for Kids','Santa Finds|the Cookies!','We Wish You a Merry Christmas',125.0,.35,1900,'Sleepy Santa gets a surprise gift from Teo.',"Let's share some Christmas cookies,\nLet's share some Christmas cookies,\nLet's share some Christmas cookies,\nWith our friends tonight!",'#SantaClaus #ChristmasSongsForKids #ChristmasShorts',['santa and the cookie','funny santa for kids','reindeer for kids']),
 5: ('Snowy Christmas Dance','Dance in the Snow! ⛄ We Wish You a Merry Christmas Dance for Kids','Dance in|the Snow!','We Wish You a Merry Christmas',164.5,.5,1900,'Everyone dances, rings bells and spins in the snow.',"We wish you a Merry Christmas,\nAnd a happy new year!\nMay your Christmas be full of cheer,\nAnd your New Year shine bright!",'#ChristmasDance #KidsDance #ChristmasShorts',['christmas dance for kids','dance along christmas']),
}, 1: {
 1: ('Little by Little Watch It Glow','Little by Little, Watch It Glow! ✨ Christmas Tree Song for Kids','Watch it|Glow!','Christmas Tree Song',26.0,.42,1900,'Decorate the tree with us and sing along!',"I'll stand our tree up straight and tall,\nI'll spread the branches, one and all.\nWe'll hang the bows and ribbons red!\nBaby peeks from the cradle bed.\nTwinkle, jingle, here we go!\nLittle by little, watch it glow!",'#ChristmasTree #ChristmasSongsForKids #ChristmasShorts',['decorating the christmas tree for kids']),
 2: ('Golden Bells Go Ding Ding Ding','Ding Ding Ding! 🔔 Golden Bells and Silver Bells | Kids Christmas Song','Ding, Ding,|Ding!','Christmas Bells',40.3,.5,1900,'Hang the bells and ring them: ding, ding, ding!',"Golden bells go ding, ding, ding!\nSilver bells go ring, ring, ring!\nHang one high and hang one low,\nHear them jingle as we go!\nA round red ball goes on the tree,\nA little blue bow for you and me!",'#ChristmasBells #ChristmasTree #ChristmasShorts',['christmas bells for kids','ornaments for kids']),
 3: ('Lights On Ooh Ahh','Lights On! Ooh! Ahh! 💡 Christmas Tree Lights Song for Kids','Lights On!|Ooh! Ahh!','Christmas Tree Song',76.5,.45,1900,'Press the little switch and watch the tree glow!',"I'll switch the lights on, watch them glow!\nOne, two, three, in a little row!\nRed and yellow, green and blue!\nOoh! Ahh!\nBaby claps and giggles too!",'#ChristmasLights #ChristmasTree #ChristmasShorts',['christmas lights song','colors song for kids']),
 4: ('Baby Puts the Star on Top','Baby Puts the Golden Star on Top ⭐ Christmas Tree Song for Kids','Baby Sets|the Star!','Christmas Tree Song',104.5,.45,1900,'Daddy lifts baby up to place the golden star. Yay!',"A golden star! We know, we know!\nCome, little baby, up we go!\nHere's your star, hold it with care,\nI'll lift you up, we're almost there!\nBaby sets the star on top, so high!\nIt shines like stars up in the sky!",'#GoldenStar #ChristmasTree #ChristmasShorts',['christmas star for kids','baby christmas']),
 5: ('Come Sit Down the Tree Is Bright','Come Sit Down, the Tree Is Bright 🎄 Cosy Christmas Song for Kids','Come Sit|Down!','The Tree Is Bright',123.3,.5,1900,'The whole family cuddles up by the glowing tree.',"Come sit down, the tree is bright,\nLet's enjoy its lovely light.\nBaby smiles on Daddy's knee,\nAll together by the tree!\nTwinkle, jingle, here we go!\nLittle by little, watch it glow!",'#CosyChristmas #FamilyChristmas #ChristmasShorts',['family christmas song','cozy christmas for kids']),
}}
ORDER = {57:[1,3,2,4,5], 1:[1,4,2,3,5]}
for ep, f in FILMS.items():
    md = [f"# {f['name']} Shorts (episode {ep}): titles, descriptions, tags\n\nPreviews 540x960; not uploaded. Made for Kids = Yes, playlist \"Christmas Shorts for Kids\". Research (16 Dec 2026): web search found no kids' Shorts titles for these songs; popular kids' versions are titled 'Sing and Dance' / 'Christmas Carols'. Titles use the song name + the lyric hook + 'Kids Christmas Song', no stuffing.\n"]
    cfg = json.load(open(f'projects/shorts-bunny-meadow/shorts-ep{ep}.json'))
    for c in cfg['shorts']:
        i = c['id']; name,title,cover,sub,t,cx,h,hook,lyrics,hashes,extra = S[ep][i]
        d = f"storage/media/shorts/preview/{f['name']}/Short {i} - {name}"; os.makedirs(d, exist_ok=True); base = f"{f['name']} - Short {i} - {name}"
        shutil.copy(f"storage/media/shorts/{f['slug']}/ep{ep}-preview/short-{i}-{c['slug']}-ep{ep}-preview.mp4", f"{d}/{base} - preview v1.mp4")
        w = int(h*9/16)//2*2; x = max(0, min(3840-w, int(cx*3840 - w/2))); raw = f'{d}/raw.jpg'
        subprocess.run(['ffmpeg','-v','error','-y','-ss',str(t),'-i',f['film'],'-frames:v','1','-vf',f'crop={w}:{h}:{x}:0,scale=1080:1920:flags=lanczos','-q:v','1',raw], check=True)
        subprocess.run(['node','tools/render/shorts-thumbnail.mjs','--in',raw,'--out',f'{d}/{base} - thumbnail.jpg','--title',cover,'--sub',sub,'--soft','0'], check=True, stdout=subprocess.DEVNULL); os.remove(raw)
        tags = []
        for tg in extra + f['tags']:
            if tg not in tags and len(', '.join(tags+[tg])) <= 499: tags.append(tg)
        desc = f"{hook}\n\n{lyrics}\n\nWatch the full film on the Bunny Meadow channel.\n{CH}\n\n{hashes}"
        day = ORDER[ep].index(i)+1
        txt = (f"PUBLISH ORDER: {day} of 5 ({f['name']}), one per day\nMADE FOR KIDS: Yes\nPLAYLIST: Christmas Shorts for Kids\n\nTITLE ({len(title)} characters)\n{title}\n\nDESCRIPTION\n{desc}\n\nTAGS ({len(', '.join(tags))} of 500)\n{', '.join(tags)}\n\n"
               "BEFORE PUBLISHING\n[ ] This folder holds a 540x960 PREVIEW. Ask for the final render first.\n[ ] Watch it on a phone\n[ ] Confirm you may use the song recording commercially\n[ ] Add the full film link to the description and as the related video\n")
        open(f'{d}/{base} - upload details.txt','w',encoding='utf-8',newline='\r\n').write(txt)
        md.append(f"## Short {i}: {name} ({c['film_start']}-{c['film_end']} s of the film)\n\n**Title** ({len(title)})\n```\n{title}\n```\n**Description**\n```\n{desc}\n```\n**Tags** ({len(', '.join(tags))} of 500)\n```\n{', '.join(tags)}\n```\n")
    p = f"projects/shorts-bunny-meadow/{f['slug']}"; os.makedirs(p, exist_ok=True)
    open(f'{p}/METADATA.md','w',encoding='utf-8').write('\n'.join(md))
    open(f'{p}/PUBLISHING-PLAN.md','w',encoding='utf-8').write(f"# {f['name']}: publishing order\n\nOne per day, same time, playlist \"Christmas Shorts for Kids\". Nothing is scheduled or uploaded.\n\n" + ''.join(f"{n+1}. Short {i}: {S[ep][i][0]}\n" for n,i in enumerate(ORDER[ep])) + "\nTrack at 48 h and 7 days: viewed vs swiped away, average view duration, repeat views, subscribers gained.\n")
    print(f['name'], 'packaged')
