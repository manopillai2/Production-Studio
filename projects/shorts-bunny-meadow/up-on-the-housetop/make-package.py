# Builds one upload folder per Short (video + thumbnail + upload details, CRLF) for Up on the Housetop (ep 45).
import os,shutil
ROOT=r'C:/Users/manop/OneDrive/Desktop/Projects/Bunny Meadow'
SRC=ROOT+'/storage/media/shorts/up-on-the-housetop/ep45-final'
DST=ROOT+'/storage/media/shorts/Up on the Housetop'
COVER=ROOT+'/storage/media/shorts/up-on-the-housetop/covers'
FILM='Up on the Housetop'; LINK='https://youtu.be/3r7wR8LEtoE'
COMMON="up on the housetop, up on the housetop for kids, up on the housetop lyrics, up on the housetop sing along, up on the rooftop, santa claus song, santa claus for kids, christmas carol for kids, christmas carols for kids, christmas songs for kids, kids christmas songs, christmas songs for toddlers, toddler christmas songs, preschool christmas songs, christmas sing along, christmas songs with lyrics, 3d animated christmas song, christmas cartoon for kids, cosy christmas, family christmas songs, traditional christmas carol, nursery rhymes, nursery rhymes for toddlers, baby christmas songs, christmas music for kids, christmas 2026, bunny meadow, bunny meadow christmas, bunny meadow songs, kids shorts, christmas shorts, youtube shorts for kids, sing along shorts"
HOOK="Made for kids. Sing along with Pip the bunny and our friends in Bunny Meadow! New songs for little ones every week. Subscribe to Bunny Meadow for more nursery rhymes and Christmas songs."
S=[
 dict(n=1,slug='ho-ho-ho-who-wouldnt-go',name='Ho Ho Ho Who Wouldnt Go',order='2 of 5',day='Day 2',
  title="Up on the Housetop 🎅 Ho Ho Ho! Santa Sing-Along for Kids",
  lyrics="Ho, ho, ho! Who wouldn't go!\nUp on the house top, click, click, click,\nDown thro' the chimney with good Saint Nick.",
  body="Ho, ho, ho! Who wouldn't go! 🎶 Santa's sleigh swoops over the snowy roofs, click, click, click, while the lyrics bounce along on screen so every little singer can join in.\n\nSing it again and again: this Short loops all by itself. 🔁",
  tags="ho ho ho who wouldn't go, click click click, good saint nick, santa sleigh, santa sing along",
  tagsLead="up on the housetop ho ho ho, ",
  hashtags="#UpOnTheHousetop #ChristmasSongsForKids #SingAlong #Shorts", cover="Santa smiling in his sleigh", ),
 dict(n=2,slug='reindeer-pause-santa-jumps-out',name='Reindeer Pause Santa Jumps Out',order='5 of 5',day='Day 5',
  title="Up on the Housetop 🦌 Reindeer Pause, Santa Down the Chimney",
  lyrics="Up on the house top reindeer pause,\nOut jumps good old Santa Claus,\nDown thro' the chimney with lots of toys",
  body="Click, click, click! The reindeer pause on the roof and out jumps good old Santa Claus! 🎅🎶 He steps up to the chimney and down he goes with a sack of toys. Sing along with the lyrics on screen.\n\n🔁 It loops all by itself.",
  tags="reindeer pause, out jumps good old santa claus, santa down the chimney, santa on the roof, reindeer on the roof",
  tagsLead="up on the housetop reindeer, ",
  hashtags="#UpOnTheHousetop #SantaClaus #ChristmasCarol #Shorts", cover="Santa standing on the chimney", ),
 dict(n=3,slug='santa-pops-out-of-the-hearth',name='Santa Pops Out of the Hearth',order='1 of 5 (publish first)',day='Day 1',
  title="Up on the Housetop 🎁 Santa Pops Out of the Fireplace | Kids Song",
  lyrics="All for the little ones, Christmas joys.\nHo, ho, ho! Who wouldn't go!",
  body="Peek-a-boo! Santa's hat pops out of the hearth and he brings toys for all the little ones. 🎁🎶 Watch him greet the family by the glittering Christmas tree, and sing along with the lyrics on screen.\n\n🔁 It loops all by itself.",
  tags="santa fireplace, santa pops out, santa brings toys, all for the little ones, christmas joys, peek a boo santa",
  tagsLead="up on the housetop santa fireplace, ",
  hashtags="#UpOnTheHousetop #ChristmasForKids #SantaSong #Shorts", cover="Santa smiling by the Christmas tree", ),
 dict(n=4,slug='a-carrot-for-the-reindeer',name='A Carrot for the Reindeer',order='4 of 5',day='Day 4',
  title="Mia Feeds Santa's Reindeer a Carrot 🥕 Cute Christmas Moment",
  lyrics="(instrumental: a quiet, gentle moment from the song)",
  body="Shh... a reindeer is listening! 🦌 Mia has a carrot, and the whole reindeer team says hello. Crunch, crunch, yum! 🥕\n\nA gentle, cute moment from our Christmas film \"Up on the Housetop\", perfect for little animal lovers. 🔁 It loops all by itself.",
  tags="feeding reindeer, carrot for the reindeer, santa's reindeer, cute christmas, reindeer for kids, gentle christmas moment",
  tagsLead="mia feeds the reindeer, ",
  hashtags="#Reindeer #ChristmasForKids #CuteChristmas #Shorts", cover="the girl and the reindeer", ),
 dict(n=5,slug='goodbye-santa-lift-off',name='Goodbye Santa Lift Off',order='3 of 5 (hold for 23-25 Dec if you like)',day='Day 3',
  title="Goodbye, Santa! 🎅 Sleigh Lift Off | Up on the Housetop",
  lyrics="(instrumental: Santa's farewell at the end of the song)",
  body="Up into the sleigh, lift off, over the roof we go! 🛷 Santa waves goodbye and the family waves back. Merry Christmas! 🎄👋\n\nThe warm goodbye from our Christmas film \"Up on the Housetop\". 🔁 It loops all by itself.",
  tags="goodbye santa, santa sleigh takes off, santa waves goodbye, merry christmas, santa flying away, christmas goodbye",
  tagsLead="goodbye santa, ",
  hashtags="#MerryChristmas #SantaClaus #ChristmasForKids #Shorts", cover="Santa waving from the sleigh", ),
]
def tagstring(s):
    parts=[]; seen=set()
    for t in (s['tagsLead']+s['tags']+', '+COMMON).split(', '):
        t=t.strip()
        if t and t not in seen: seen.add(t); parts.append(t)
    out=[]; ln=0
    for t in parts:
        add=len(t)+(2 if out else 0)
        if ln+add>500: continue
        out.append(t); ln+=add
    return ', '.join(out)
for s in S:
    d=f"{DST}/Short {s['n']} - {s['name']}"; os.makedirs(d,exist_ok=True)
    mp4=f"{FILM} - Short {s['n']} - {s['name']} - v1.mp4"
    shutil.copy(f"{SRC}/short-{s['n']}-{s['slug']}-ep45-final.mp4",f"{d}/{mp4}")
    th=f"{FILM} - Short {s['n']} - thumbnail.jpg"; shutil.copy(f"{COVER}/cover-{s['n']}.jpg",f"{d}/{th}")
    tg=tagstring(s); tl=len(s['title'])
    desc=f"{s['body']}\n\n🎵 Lyrics:\n{s['lyrics']}\n\n▶ Full song: {LINK}\n{HOOK}\n\n{s['hashtags']}"
    txt=f"""UP ON THE HOUSETOP - SHORT {s['n']}: {s['name']}
Upload details for YouTube (copy and paste each block). Version v1 (1080x1920). Nothing is published yet.
=====================================================================

PUBLISH ORDER: {s['order']}, suggested: {s['day']} (one Short a day, same time each day)
AUDIENCE: Made for kids = YES (comments and personalised ads are turned off automatically)
PLAYLIST: Christmas Shorts for Kids | Bunny Meadow
VIDEO FILE: {mp4}
THUMBNAIL FILE: {th} (vertical 1080x1920; cover shows {s['cover']})

---------------------------------------------------------------------
TITLE ({tl} of 100 characters)
---------------------------------------------------------------------
{s['title']}

---------------------------------------------------------------------
DESCRIPTION
---------------------------------------------------------------------
{desc}

---------------------------------------------------------------------
TAGS ({len(tg)} of 500 characters; paste in the Tags box)
---------------------------------------------------------------------
{tg}

---------------------------------------------------------------------
BEFORE YOU PUBLISH
---------------------------------------------------------------------
- "Up on the Housetop" (Benjamin Hanby, 1864) is public domain; confirm we hold the rights to our own recording of it.
- Keep Made for Kids = Yes.
- Upload the thumbnail as the custom cover.
"""
    open(f"{d}/{FILM} - Short {s['n']} - upload details.txt",'w',encoding='utf-8',newline='').write(txt.replace('\n','\r\n'))
    print(s['n'],tl,len(tg),round(os.path.getsize(f"{d}/{mp4}")/1048576,1),'MB')
