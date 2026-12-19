# Upload folders for the ep 61 (Away in a Manger) 4K Shorts: 4K video, 1080x1920 share copy, B5c thumbnail, upload details; plus METADATA.md / PUBLISHING-PLAN.md.
import json, os, shutil, subprocess, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); os.chdir(ROOT)
NAME = 'Away in a Manger'; LINK = 'https://youtu.be/8SkwKNXcI0Q'
FILM = 'storage/media/exports/episode-61/final/Away-in-a-Manger-Garden-Children-v2-4K.mp4'
CH = 'Bunny Meadow: nursery rhymes and Christmas songs for kids.'
COMMON = ['away in a manger','away in a manger for kids','away in a manger lyrics','christmas songs for kids','christmas lullaby','christmas carols for kids','nativity song for kids','baby jesus song','sing along christmas','toddler christmas songs','preschool christmas songs','bunny meadow','kids christmas shorts','christmas shorts']
# id: (folder name, title, cover title, cover sub, film second, centre x, hook, lyrics, hashtags, extra tags)
S = {
 1: ('Mary Lays Baby Jesus Down','Away in a Manger Sing-Along 🌟 Mary Lays Baby Jesus Down','Away in a|Manger','Christmas Lullaby for Kids',31.0,.38,'Away in a manger, no crib for His bed... Mary gently lays baby Jesus down in the hay while Joseph watches.','Away in a manger, no crib for His bed,\nThe little Lord Jesus laid down His sweet head.','#AwayInAManger #ChristmasSongsForKids #BunnyMeadow',['mary and joseph','baby jesus lullaby','little lord jesus']),
 2: ('The Cow Lows and Baby Jesus Smiles','Baby Jesus Smiles 🐄 The Cattle Are Lowing | Christmas Song for Kids','Baby Jesus|Smiles!','Away in a Manger',59.5,.68,'The cow moos, baby Jesus wakes and smiles up at Mary, and the three children walk over the bridge to the stable.','The cattle are lowing, the poor baby wakes,\nBut little Lord Jesus no crying He makes.','#ChristmasSongsForKids #AwayInAManger #BunnyMeadow',['the cattle are lowing','baby jesus smiling','christmas songs with animals']),
 3: ('Gifts for Baby Jesus','Gifts for Baby Jesus 🎁 Away in a Manger | Kids Christmas Song','Gifts for|Baby Jesus','Away in a Manger',158.8,.45,'Pip brings a loaf of bread and Ama a posy of flowers for baby Jesus, while Mary and Joseph smile.','Away in a manger, no crib for His bed,\nThe little Lord Jesus laid down His sweet head.','#AwayInAManger #NativityForKids #BunnyMeadow',['christmas story for kids','nativity story for kids','kindness christmas']),
 4: ('Teo and the Little Lamb','Teo and the Little Lamb 🐑 Away in a Manger for Kids','Teo and the|Little Lamb','Away in a Manger',198.5,.6,'Little Teo and the lamb meet at the stable: the lamb walks up to Teo, the baby wakes, and Teo sets his toy lamb beside the manger.','The cattle are lowing, the poor baby wakes,\nBut little Lord Jesus no crying He makes.','#ChristmasForKids #AwayInAManger #BunnyMeadow',['lamb','christmas songs with animals','cute lamb kids song']),
 5: ('Goodnight Lullaby at the Stable','Goodnight Lullaby 🌙 I Love Thee Lord Jesus | Christmas Song for Kids','Goodnight|Lullaby','Away in a Manger',82.9,.45,'The three children come to the stable gate, walk in, and the baby falls asleep to the lullaby.','I love Thee, Lord Jesus, look down from the sky,\nAnd stay by my crib watching my lullaby.','#ChristmasLullaby #AwayInAManger #BunnyMeadow',['bedtime christmas song','calm christmas song','christmas lullaby for babies']),
}
ORDER = [1, 4, 2, 5, 3]; DAYS = {1:'19 Dec',4:'20 Dec',2:'21 Dec',5:'22 Dec',3:'23 Dec'}
cfg = json.load(open('projects/shorts-bunny-meadow/shorts-ep61.json'))
only = [int(a) for a in sys.argv[1:]] or list(S)
md = [f"# {NAME} (ep 61, The Garden Children) Shorts: titles, descriptions, tags\n\nFull film: {LINK}\n4K Shorts (2160x3840) made 18 Dec 2026, not uploaded. Made for Kids = Yes, playlist \"{NAME} Shorts\". Titles use the song name + the lyric hook + 'for Kids'; no live search-suggestion data was available, so keywords follow the song's best-known lines. Composition is public domain; the recording is the studio master.\n"]
for c in cfg['shorts']:
    i = c['id']; name,title,cover,sub,t,cx,hook,lyrics,hashes,extra = S[i]
    d = f"storage/media/shorts/final/{NAME}/Short {i} - {name}"; base = f"{NAME} - Short {i} - {name}"
    tags = []
    for tg in extra + COMMON:
        if tg not in tags and len(', '.join(tags+[tg])) + sum(2 for x in tags+[tg] if ' ' in x) <= 495: tags.append(tg)
    tl = len(', '.join(tags)) + sum(2 for x in tags if ' ' in x)
    desc = f"{hook}\n\n{lyrics}\n\nWatch the full song: {LINK}\n{CH}\n\n{hashes}"
    if i in only:
        os.makedirs(d, exist_ok=True)
        src = f"storage/media/shorts/{cfg['film']}/ep61-final-4k/short-{i}-{c['slug']}-ep61-final.mp4"
        shutil.copy(src, f"{d}/{base} - v1 4K.mp4")
        subprocess.run(['ffmpeg','-v','error','-y','-i',src,'-vf','scale=1080:1920:flags=lanczos','-c:v','libx264','-b:v','7500k','-maxrate','9000k','-bufsize','15000k','-preset','slow','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart',f"{d}/{base} - v1 share copy.mp4"], check=True)
        h = 1900; w = int(h*9/16)//2*2; x = max(0, min(3840-w, int(cx*3840 - w/2))); raw = f'{d}/raw.jpg'
        subprocess.run(['ffmpeg','-v','error','-y','-ss',str(t),'-i',FILM,'-frames:v','1','-vf',f'crop={w}:{h}:{x}:0,scale=1080:1920:flags=lanczos','-q:v','1',raw], check=True)
        subprocess.run(['node','tools/render/shorts-thumbnail.mjs','--in',raw,'--out',f'{d}/{base} - thumbnail.jpg','--title',cover,'--sub',sub,'--soft','0'], check=True, stdout=subprocess.DEVNULL); os.remove(raw)
        day = ORDER.index(i)+1
        txt = (f"PUBLISH ORDER: {day} of 5 ({NAME}), suggested {DAYS[i]}, same time each day\nMADE FOR KIDS: Yes\nPLAYLIST: {NAME} Shorts\nFULL FILM: {LINK}\n\nTITLE ({len(title)} characters)\n{title}\n\nDESCRIPTION\n{desc}\n\nTAGS ({tl} of 500)\n{', '.join(tags)}\n\n"
               "BEFORE PUBLISHING\n[ ] Upload the \"v1 4K\" file (2160x3840); the \"share copy\" is a 1080x1920 copy for sending in chat.\n[ ] Watch it on a phone\n[ ] Confirm you may use the song recording commercially\n[ ] Add the full film link as the related video\n")
        open(f'{d}/{base} - upload details.txt','w',encoding='utf-8',newline='\r\n').write(txt)
    md.append(f"## Short {i}: {name} ({c['film_start']}-{c['film_end']} s of the film)\n\n**Title** ({len(title)})\n```\n{title}\n```\n**Description**\n```\n{desc}\n```\n**Tags** ({tl} of 500)\n```\n{', '.join(tags)}\n```\n")
p = 'projects/shorts-bunny-meadow/away-in-a-manger'
open(f'{p}/METADATA.md','w',encoding='utf-8').write('\n'.join(md))
open(f'{p}/PUBLISHING-PLAN.md','w',encoding='utf-8').write(f"# {NAME}: publishing order\n\nOne per day, same time, playlist \"{NAME} Shorts\", before Christmas. Nothing is scheduled or uploaded.\n\n" + ''.join(f"{n+1}. {DAYS[i]}: Short {i}, {S[i][0]}\n" for n,i in enumerate(ORDER)) + "\nTrack at 48 h and 7 days: viewed vs swiped away, average view duration, repeat views, subscribers gained.\n")
print('packaged', only)
