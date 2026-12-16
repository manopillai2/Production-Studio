# Upload folders (video, thumbnail, details) and METADATA.md / PUBLISHING-PLAN.md for the ep 55 and ep 56 Shorts.
# Thumbnails are cropped from the approved 4K films (captions cropped out) and titled with tools/render/shorts-thumbnail.mjs.
import json, os, shutil, subprocess
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); os.chdir(ROOT)
FINAL = bool(os.environ.get('FINAL'))  # after the user's approval: final 1080x1920 video in each folder, preview moved aside
CH = 'Bunny Meadow: nursery rhymes and Christmas songs for kids.'
FILMS = {
 55: dict(name='We Three Kings', slug='we-three-kings', film='storage/media/exports/episode-55/final/We-Three-Kings-4K.mp4', tags=['we three kings','we three kings of orient are','we three kings for kids','we three kings song','three kings song','three wise men song','star of wonder','christmas songs for kids','christmas carols for kids','christmas songs for toddlers','nativity story for kids','baby jesus song','sing along christmas songs','christmas songs with lyrics','preschool christmas songs','christmas shorts','kids shorts','bunny meadow']),
 56: dict(name='Joy to the World', slug='joy-to-the-world', film='storage/media/exports/episode-56/final/Joy-to-the-World-4K.mp4', tags=['joy to the world','joy to the world for kids','joy to the world song','joy to the world lyrics','christmas songs for kids','christmas carols for kids','christmas songs for toddlers','christmas songs for babies','christmas carol','nativity song for kids','baby jesus song','sing along christmas songs','sunday school songs','christian songs for kids','preschool christmas songs','christmas shorts','kids shorts','bunny meadow']),
}
# id: (folder name, title, cover title, cover sub, film second, centre x, crop height, hook line, lyrics, hashtags, extra tags)
S = {55: {
 1: ('We Three Kings','We Three Kings of Orient Are 👑 Sing Along | Kids Christmas Carol','We Three|Kings','Christmas Carol',58.0,.47,1800,'Meet the three kings and sing along!','We Three Kings of Orient are,\nBearing gifts we traverse afar,\nField and fountain, Moor and mountain,\nFollowing yonder Star.','#WeThreeKings #ChristmasSongsForKids #SingAlong',['three kings for kids','three kings carol']),
 2: ('Star of Wonder','O Star of Wonder, Star of Night ⭐ We Three Kings for Kids','Star of|Wonder','We Three Kings',66.3,.45,1900,'Follow the bright star with little Tobi!','O Star of Wonder, Star of Night,\nStar with Royal Beauty bright,\nWestward leading, Still proceeding,\nGuide us to Thy perfect Light.','#StarOfWonder #WeThreeKings #ChristmasSongsForKids',['o star of wonder','christmas star song']),
 3: ('The First Gift - Gold','Gold I Bring! 🎁 The First Gift | We Three Kings for Kids','Gold|I Bring','The First Gift',72.0,.50,1900,'Gift number one: gold!','Born a King on Bethlehem plain,\nGold I bring to crown Him again,\nKing for ever, Ceasing never\nOver us all to reign.','#WeThreeKings #NativityForKids #ChristmasSongsForKids',['gold frankincense and myrrh','three gifts song']),
 4: ('The Second Gift - Frankincense','Frankincense to Offer 🌟 The Second Gift | We Three Kings','Gift|Number Two','Frankincense',125.8,.40,1900,'Gift number two: frankincense. Watch the sweet smoke rise!','Frankincense to offer have I,\nIncense owns a Deity nigh:\nPrayer and praising All men raising,\nWorship Him God on High.','#WeThreeKings #NativityForKids #KidsChristmas',['frankincense','gold frankincense and myrrh']),
 5: ('Hallelujah','Everyone Sings Hallelujah! 🎶 We Three Kings Finale for Kids','Sing|Hallelujah!','We Three Kings',238.0,.70,1900,'Morning comes to Bethlehem and everyone sings Hallelujah!','Glorious now behold Him arise,\nKing, and God, and Sacrifice;\nHeav\'n sings Hallelujah:\nHallelujah the earth replies.','#Hallelujah #WeThreeKings #ChristmasSongsForKids',['hallelujah song for kids','hallelujah christmas'])},
 56: {
 1: ('Joy to the World','Joy to the World! 🎄 The Lord Is Come | Kids Christmas Carol','Joy to|the World!','Christmas Carol',16.2,.50,1900,'Mira finds the baby in the snow. Sing with joy!','Joy to the world! the Lord is come!\nLet earth receive her King;\nLet every heart prepare him room,\nAnd heav\'n and nature sing.','#JoyToTheWorld #ChristmasSongsForKids #SingAlong',['joy to the world the lord is come','heaven and nature sing']),
 2: ('Repeat the Sounding Joy','Repeat the Sounding Joy 🔔 Joy to the World for Kids','Sounding|Joy!','Joy to the World',130.3,.50,1900,'Call it out across the valley: joy!','Joy to the earth! the Savior reigns!\nLet men their songs employ,\nWhile fields and floods, rocks, hills, and plains,\nRepeat the sounding joy.','#JoyToTheWorld #KidsChoir #ChristmasSongsForKids',['joy to the earth','repeat the sounding joy']),
 3: ('Thorns Turn into Flowers','Watch the Thorns Turn into Flowers 🌸 Joy to the World','Thorns to|Flowers','Joy to the World',62.2,.645,1620,'Kai is stuck behind the thorns... watch what happens!','No more let sins and sorrows grow,\nNor thorns infest the ground;\nHe comes to make his blessings flow\nFar as the curse is found.','#JoyToTheWorld #ChristmasSongsForKids #BunnyMeadow',['flowers bloom song','kindness song for kids']),
 4: ('Wonders of His Love','And Wonders of His Love 💛 Joy to the World Sing Along','Wonders of|His Love','Joy to the World',224.3,.50,1900,'Friends join hands around the baby.','He rules the world with truth and grace,\nAnd makes the nations prove\nThe glories of his righteousness,\nAnd wonders of his love.','#JoyToTheWorld #ChristmasCarol #KidsSongs',['wonders of his love','he rules the world']),
 5: ('Happy Dance Around the Cradle','Happy Dance Around the Cradle 💃 Joy to the World for Kids','Happy|Dance!','Joy to the World',234.9,.45,1900,'Friends hold hands and dance softly around the sleeping baby.','(Music only: the gentle ending of Joy to the World.)','#JoyToTheWorld #KidsDance #ChristmasShorts',['christmas dance for kids','christmas lullaby for kids'])}}
ORDER = {55:[1,2,5,3,4], 56:[1,3,4,2,5]}
for ep, f in FILMS.items():
    md = [f"# {f['name']} Shorts (episode {ep}): titles, descriptions, tags\n\n{'Final 1080x1920 (approved by the user)' if FINAL else 'Previews 540x960'}; not uploaded. Made for Kids = Yes, playlist \"Christmas Shorts for Kids\". No search research was run for these; titles follow the film's own publishing text.\n"]
    cfg = json.load(open(f'projects/shorts-bunny-meadow/shorts-ep{ep}.json'))
    for c in cfg['shorts']:
        i = c['id']; name,title,cover,sub,t,cx,h,hook,lyrics,hashes,extra = S[ep][i]
        d = f"storage/media/shorts/{f['name']}/Short {i} - {name}"; os.makedirs(d, exist_ok=True); base = f"{f['name']} - Short {i} - {name}"
        kind = 'final' if FINAL else 'preview'
        shutil.copy(f"storage/media/shorts/{f['slug']}/ep{ep}-{kind}/short-{i}-{c['slug']}-ep{ep}-{kind}.mp4", f"{d}/{base} - {'v1' if FINAL else 'preview v1'}.mp4")
        old = f"{d}/{base} - preview v1.mp4"
        if FINAL and os.path.exists(old):
            keep = f"storage/media/shorts/{f['name']}-superseded"; os.makedirs(keep, exist_ok=True); shutil.move(old, f"{keep}/{base} - preview v1.mp4")
        w = int(h*9/16)//2*2; x = max(0, min(3840-w, int(cx*3840 - w/2))); raw = f'{d}/raw.jpg'
        subprocess.run(['ffmpeg','-v','error','-y','-ss',str(t),'-i',f['film'],'-frames:v','1','-vf',f'crop={w}:{h}:{x}:0,scale=1080:1920:flags=lanczos','-q:v','1',raw], check=True)
        subprocess.run(['node','tools/render/shorts-thumbnail.mjs','--in',raw,'--out',f'{d}/{base} - thumbnail.jpg','--title',cover,'--sub',sub,'--soft','0'], check=True, stdout=subprocess.DEVNULL); os.remove(raw)
        tags = []
        for tg in extra + f['tags']:
            if tg not in tags and len(', '.join(tags+[tg])) <= 499: tags.append(tg)
        desc = f"{hook}\n\n{lyrics}\n\nWatch the full film on the Bunny Meadow channel.\n{CH}\n\n{hashes}"
        day = ORDER[ep].index(i)+1
        txt = (f"PUBLISH ORDER: {day} of 5 ({f['name']}), one per day\nMADE FOR KIDS: Yes\nPLAYLIST: Christmas Shorts for Kids\n\nTITLE ({len(title)} characters)\n{title}\n\nDESCRIPTION\n{desc}\n\nTAGS ({len(', '.join(tags))} of 500)\n{', '.join(tags)}\n\n"
               f"BEFORE PUBLISHING\n{'' if FINAL else '[ ] This folder holds a 540x960 PREVIEW. Ask for the final render first.' + chr(10)}[ ] Watch it on a phone\n[ ] Confirm you may use the song recording commercially\n[ ] Add the full film link to the description and as the related video\n")
        open(f'{d}/{base} - upload details.txt','w',encoding='utf-8',newline='\r\n').write(txt)
        md.append(f"## Short {i}: {name} ({c['film_start']}-{c['film_end']} s of the film)\n\n**Title** ({len(title)})\n```\n{title}\n```\n**Description**\n```\n{desc}\n```\n**Tags** ({len(', '.join(tags))} of 500)\n```\n{', '.join(tags)}\n```\n")
    p = f"projects/shorts-bunny-meadow/{f['slug']}"
    open(f'{p}/METADATA.md','w',encoding='utf-8').write('\n'.join(md))
    open(f'{p}/PUBLISHING-PLAN.md','w',encoding='utf-8').write(f"# {f['name']}: publishing order\n\nOne per day, same time, playlist \"Christmas Shorts for Kids\". Nothing is scheduled or uploaded.\n\n" + ''.join(f"{n+1}. Short {i}: {S[ep][i][0]}\n" for n,i in enumerate(ORDER[ep])) + "\nTrack at 48 h and 7 days: viewed vs swiped away, average % viewed, subscribers gained.\n")
    print(f['name'], 'packaged')
