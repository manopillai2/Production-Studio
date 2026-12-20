import json, os, shutil, subprocess, concurrent.futures as cf
R='Baa Baa Black Sheep'; W='projects/shorts-bunny-meadow/work-ep63'; SRC='storage/media/shorts/baa-baa-black-sheep/ep63-preview'; OUT=f'storage/media/shorts/preview/{R}'
# id, publish order, name, slug, frame, cover title, youtube title, line, lyrics, tags
S=[
(2,1,'One Red Two Blue Three Yellow','count-the-hats',440,'Count the|Little Hats','Count 1 2 3 and Colors 🎩 Baa Baa Black Sheep | Kids Song','Count the little hats and learn the colors: one red, two blue, three yellow!',['One little red hat,','Two little blue,','Three little yellow ones,','Made for me and you.'],'counting song for kids, learn colors, learn numbers 123, colors song for toddlers, count to three, red blue yellow'),
(3,2,'Wool to Make a Hat','wool-to-make-a-hat',180,'Wool to Make|a Hat','What Can Wool Make? 🧶 Baa Baa Black Sheep | Kids Song','What can we make with wool? A blanket, a hat and a little mat.',['Wool to make a blanket,','Wool to make a hat,','Wool to keep us cozy,','And a little mat.'],'what comes from sheep, wool song, learn about animals, granny knitting, things made of wool'),
(1,3,'Baa Baa Black Sheep','baa-baa-black-sheep',30,'Baa Baa|Black Sheep','Baa Baa Black Sheep 🐑 Sing Along | Nursery Rhyme','Sing and play in the sunny meadow with Teo and Berry the black sheep.',['Baa, baa, black sheep,','Playing in the sun,','Jumping through the meadow,','Having lots of fun.'],'sheep song, farm animal song, black sheep song'),
(4,4,'Happy Little Bunny','happy-little-bunny',45,'Happy Little|Bunny','Happy Little Bunny 🐰 Baa Baa Black Sheep | Kids Song','A little bunny, a little bear and friends who share.',['Happy little bunny,','Happy little bear,','All our meadow friends,','Have some wool to share.'],'bunny song for kids, teddy bear song, sharing song, friendship song for kids'),
(5,5,'Time to Say Goodnight','time-to-say-goodnight',470,'Time to Say|Goodnight','Time to Say Goodnight 🌙 Bedtime Song for Kids','Snuggle in your blanket and close your sleepy eyes.',['Time to say goodnight.','Snuggle in your blanket,','Close your sleepy eyes,','Dream of pretty flowers,'],'bedtime song for kids, goodnight song, lullaby for toddlers, sleep song'),
]
common='baa baa black sheep, nursery rhymes for kids, kids songs, songs for toddlers, preschool songs, sing along for kids, kids shorts, bunny meadow'
def one(x):
    i,order,name,slug,fr,cover,title,line,lyr,tags=x
    d=f'{OUT}/Short {order} - {name}'; os.makedirs(d,exist_ok=True); base=f'{d}/{R} - Short {order} - {name}'
    shutil.copy2(f'{SRC}/short-{i}-{slug}-ep63-preview.mp4', base+' - v1.mp4')
    subprocess.run(['node','tools/render/shorts-thumbnail.mjs','--in',f'{W}/frames/short-{i}/f{fr:06d}.jpg','--out',base+' - thumbnail.jpg','--title',cover,'--sub',R,'--size','104','--soft','0'],check=True,stdout=subprocess.DEVNULL)
    txt=f"""PUBLISH ORDER: {order} of 5, one per day
MADE FOR KIDS: Yes
PLAYLIST: {R} Shorts

TITLE ({len(title)} characters)
{title}

DESCRIPTION
{line}

""" + '\n'.join(lyr) + f"""

Watch the full song: https://youtu.be/GmRZPIQ24nA
Bunny Meadow: nursery rhymes and songs for kids.

#BaaBaaBlackSheep #KidsSongs #BunnyMeadow

TAGS
{tags}, {common}

BEFORE PUBLISHING
[ ] This is a 540x960 PREVIEW. Upload the final render, made after you approve these.
[ ] Watch it on a phone
[ ] Confirm you may use the song recording commercially
[ ] Add the full film as the related video
"""
    open(base+' - upload details.txt','w',encoding='utf8',newline='\r\n').write(txt); return d
with cf.ThreadPoolExecutor(5) as ex: print('\n'.join(ex.map(one,S)))
