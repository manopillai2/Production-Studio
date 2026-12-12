# Builds one upload folder per Short: video + thumbnail + upload details (title, description, tags up to 500 chars).
import os,shutil,sys,json
ROOT=r'C:/Users/manop/Desktop/Projects/Bunny Meadow'
SRC=ROOT+'/storage/media/shorts/deck-the-halls/ep50-final'
DST=ROOT+'/storage/media/shorts/Deck the Halls'
COVER=ROOT+'/storage/media/shorts/deck-the-halls/covers'
FILM='Deck the Halls'
COMMON="deck the halls, deck the halls for kids, deck the halls lyrics, deck the halls sing along, fa la la la la, fa la la, christmas carol for kids, christmas carols for kids, christmas songs for kids, kids christmas songs, christmas songs for toddlers, toddler christmas songs, preschool christmas songs, christmas sing along, christmas songs with lyrics, kids songs with lyrics, 3d animated christmas song, christmas cartoon for kids, cosy christmas, family christmas songs, traditional christmas carol, nursery rhymes, nursery rhymes for toddlers, baby christmas songs, christmas music for kids, christmas 2026, bunny meadow, bunny meadow christmas, bunny meadow songs, kids shorts, christmas shorts, youtube shorts for kids, sing along shorts"
HOOK="Made for kids. Sing along with Pip the bunny and our friends in Bunny Meadow! New songs for little ones every week. Subscribe to Bunny Meadow for more nursery rhymes and Christmas songs."
S=[
 dict(n=1,slug='fa-la-la-christmas-sing-along',name='Fa La La Christmas Sing-Along',order='2 of 5',day='Day 2',
  title="Deck the Halls Fa La La 🎄 Christmas Sing-Along for Kids",
  lyrics="Fa la la la la, la la la la.\n'Tis the season to be jolly,\nFa la la la la, la la la la.",
  body="Fa la la la la, la la la la! 🎶 Auntie Lu, Teddy, Pia and little Bo decorate the big red barn with holly, and the lyrics bounce along on screen so every little singer can join in. Watch Biscuit the puppy wag along too! 🐶\n\nSing it again and again: this Short loops all by itself. 🔁",
  tags="fa la la christmas song, tis the season to be jolly, decorating the barn, holly, auntie lu, biscuit the puppy",
  tagsLead="deck the halls fa la la, ",
  hashtags="#DeckTheHalls #ChristmasSongsForKids #SingAlong #Shorts", cover="Auntie Lu's happy face with the lyric 'Fa la la la la'", title_lines="Fa La La|Sing-Along"),
 dict(n=2,slug='blazing-yule-fire-and-harp',name='The Blazing Yule Fire and the Harp',order='4 of 5',day='Day 4',
  title="Deck the Halls 🔥 Yule Fire & Harp | Christmas Carol for Kids",
  lyrics="Fa la la la la, la la la la.\nStrike the harp and join the chorus,\nFa la la la la, la la la la.\nFollow me in merry measure,",
  body="The yule log is blazing and Auntie Lu plucks her little harp! 🔥🎶 Pia, Teddy and Bo gather round the warm fire to sing along, with the lyrics on screen for every word.\n\nA cosy Christmas moment for toddlers, preschoolers and the whole family. 🔁 It loops all by itself.",
  tags="yule log, blazing fire, strike the harp, harp song for kids, follow me in merry measure, cosy fire",
  tagsLead="deck the halls harp, ",
  hashtags="#DeckTheHalls #ChristmasCarol #KidsSongs #Shorts", cover="Auntie Lu and Pia with the harp by the fire", title_lines="Yule Fire|& Harp"),
 dict(n=3,slug='dress-up-hats-and-crowns',name='Dress-Up Time Hats and Crowns',order='5 of 5',day='Day 5',
  title="Deck the Halls 👑 Dress-Up Time! Hats & Crowns | Kids Christmas",
  lyrics="Don we now our gay apparel,\nTroll the ancient Christmas carol,\nFa la la la la, la la la la.",
  body="What is in the big purple chest? Elf hats, a sparkly crown and reindeer antlers! 🎅👑 Teddy, Pia and Bo dress up for Christmas while Auntie Lu sings, and then everyone marches out of the barn to find a friend.\n\nA cheerful dress-up sing-along with the lyrics on screen. 🔁 It loops all by itself.",
  tags="dress up song, elf hat, reindeer antlers, christmas crown, dress up for christmas, don we now our gay apparel, troll the ancient christmas carol",
  tagsLead="deck the halls dress up, ",
  hashtags="#DeckTheHalls #ChristmasForKids #DressUp #Shorts", cover="Auntie Lu and Teddy looking into the open chest", title_lines="Dress-Up|Time!"),
 dict(n=4,slug='welcome-new-friend-noor',name='Welcome New Friend',order='1 of 5',day='Day 1 (publish first)',
  title="Deck the Halls 🫶 Welcome a New Friend | Christmas Song for Kids",
  lyrics="Hail the new, ye lads and lasses,\nFa la la la la, la la la la.\nSing we joyous all together,\nHeedless of the wind and weather,\nFa la la la la, la la la la.",
  body="Noor is the new girl from the cottage next door, and Bo, Pia and Teddy welcome her with a hug, a sparkly crown and a happy hop! 🫶 Sing along as the very first snow of the winter starts to fall. ❄️\n\nA warm story about making a new friend, with the lyrics on screen for little singers. Can you spot Mitten the kitten? 🐱 It loops all by itself. 🔁",
  tags="new friend, welcome a new friend, friendship song for kids, kindness for kids, first snow, snowy christmas, noor, bo and pia, mitten the kitten, sing we joyous all together",
  tagsLead="deck the halls new friend, ",
  hashtags="#DeckTheHalls #Friendship #ChristmasSongsForKids #Shorts", cover="Noor with her crown and Bo, smiling together", title_lines="Welcome,|New Friend!"),
 dict(n=5,slug='shh-up-goes-the-star',name='Shh Up Goes the Star',order='3 of 5 (hold for Christmas Eve, 24 Dec, if you like)',day='Day 3',
  title="Shh... Up Goes the Christmas Star ⭐ Deck the Halls Finale",
  lyrics="(no singing: a quiet, magical moment)",
  body="Shhh... Noor and Bo pull the rope hand over hand, one pull for every beat, and the golden star glows at the very top of the pole! ✨ Then the whole barn lights up. Merry Christmas! 🎄\n\nThe cosy finale of our Deck the Halls film: a quiet moment of teamwork and wonder for little ones. 🔁 It loops all by itself.",
  tags="christmas star, golden star, star on the pole, teamwork for kids, magical christmas, merry christmas, christmas lights, shh quiet moment, christmas finale",
  tagsLead="deck the halls finale, ",
  hashtags="#MerryChristmas #DeckTheHalls #ChristmasForKids #Shorts", cover="Noor with the golden star glowing behind her", title_lines="Up Goes|the Star!"),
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
    shutil.copy(f"{SRC}/short-{s['n']}-{s['slug']}-ep50-final.mp4",f"{d}/{mp4}")
    th=f"{FILM} - Short {s['n']} - thumbnail.jpg"; shutil.copy(f"{COVER}/cover-{s['n']}.jpg",f"{d}/{th}")
    tg=tagstring(s); tl=len(s['title'])
    desc=f"{s['body']}\n\n🎵 Lyrics:\n{s['lyrics']}\n\n▶ Full song: https://youtu.be/wnlB-GzF17E\n{HOOK}\n\n{s['hashtags']}"
    txt=f"""DECK THE HALLS - SHORT {s['n']}: {s['name']}
Upload details for YouTube (copy and paste each block). Version v1 (1080x1920). Nothing is published yet.
=====================================================================

PUBLISH ORDER: {s['order']}, suggested: {s['day']} (one Short a day, same time each day)
AUDIENCE: Made for kids = YES (comments and personalised ads are turned off automatically)
PLAYLIST: Deck the Halls Sing-Along Shorts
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
- Replace https://youtu.be/wnlB-GzF17E with the full film's link.
- Confirm we hold the rights to our Deck the Halls recording (the traditional Welsh melody itself is public domain).
- Keep Made for Kids = Yes.
- Upload the thumbnail as the custom cover.
"""
    open(f"{d}/{FILM} - Short {s['n']} - upload details.txt",'w',encoding='utf8').write(txt)
    print(s['n'],tl,len(tg))
