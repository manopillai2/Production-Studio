# Preview upload folders for the ep 60 and ep 5 Shorts: v1 video, thumbnail, upload details (CRLF); plus METADATA.md / PUBLISHING-PLAN.md.
# usage: python projects/shorts-bunny-meadow/make-package-ep60-ep5.py <60|5> [--4k]   (--4k: final/ folders with 4K video, share copy, thumbnail from the 4K frames)
import json, os, shutil, subprocess, sys
os.chdir(os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')))
EP = int(sys.argv[1]); K4 = '--4k' in sys.argv
CH = 'Bunny Meadow: nursery rhymes and Christmas songs for kids.'
FILMS = {
 60: dict(name='Ringa Ringa Little Roses', slug='ringa-ringa-little-roses', sub='Ringa Ringa Little Roses', order=[4,3,1,2,5], days=['26 Dec','27 Dec','28 Dec','29 Dec','30 Dec'],
   note='Not seasonal, so it follows the Christmas set.',
   common=['ringa ringa roses','ringa ringa little roses','nursery rhymes for kids','kids songs','songs for toddlers','circle dance for kids','action songs for kids','preschool songs','toddler songs','sing along for kids','garden song for kids','friendship song for kids','kids shorts','bunny meadow'],
   shorts={
    1:('Ringa Ringa Little Roses','Ringa Ringa Little Roses 🌹 Clap Your Hands | Kids Song','Ringa Ringa|Roses',25.8,'Three friends spin round the rose pot, clap their hands and go down together.','#RingaRingaRoses #KidsSongs #BunnyMeadow',['circle game song','clap your hands song']),
    2:('Giggle Wiggle Touch the Ground','Giggle, Wiggle, Touch the Ground 🤸 Action Song for Kids','Giggle|Wiggle!',58.0,'Round we go with little footsteps, then giggle, wiggle, touch the ground and turn around.','#ActionSongs #KidsDance #BunnyMeadow',['giggle wiggle song','movement song for toddlers']),
    3:('Ringa Ringa Butterflies','Ringa Ringa Butterflies 🦋 Pretty Colours Song for Kids','Ringa Ringa|Butterflies',90.1,'Butterflies fly up into the sky while the friends hold hands and dance.','#Butterflies #KidsSongs #BunnyMeadow',['butterfly song for kids','rainbow song']),
    4:('Clap Your Hands Down We Go','Clap Your Hands, Down We Go! 👏 Me and You | Kids Song','Down We|Go!',111.3,'Clap one and two, then everybody sits down on the grass: me and you!','#ClapYourHands #ToddlerSongs #BunnyMeadow',['sit down song','clapping song for babies']),
    5:('Come and Join Our Ring','Shy Nico Joins the Ring 💛 Kindness Story for Kids','Come and|Play!',29.9,'Nico is feeling shy. A friend walks over, offers a hand, and Nico joins the game.','#MakingFriends #KindnessForKids #BunnyMeadow',['shy child story','kindness for toddlers'])}),
 5: dict(name='Little Bunny Little Robin', slug='little-bunny-little-robin', sub='Little Bunny, Little Robin', order=[1,3,4,2,5], days=['20 Dec','21 Dec','22 Dec','23 Dec','24 Dec'],
   note='Christmas song: publish before 25 December.',
   common=['little bunny little robin','christmas songs for kids','christmas bunny song','robin song for kids','christmas rhymes','nursery rhymes','sing along christmas','toddler christmas songs','preschool christmas songs','winter songs for kids','kids christmas shorts','christmas shorts','bunny meadow'],
   shorts={
    1:("Someone at the Garden Gate","Someone's at the Gate! 🐰 Little Bunny Christmas Song",'Who Is At|the Gate?',26.6,'A little bunny is out in the snow, and the children let down a basket to bring it in.','#ChristmasSongsForKids #LittleBunny #BunnyMeadow',['bunny in the snow','christmas story for kids']),
    2:('A Place Beside the Tree','A Place Beside the Tree 🎄 Christmas Sharing Song for Kids','A Place|For You',39.9,'The children welcome the bunny inside: a place beside the tree, just for you and just for me.','#ChristmasForKids #SharingSong #BunnyMeadow',['sharing song','christmas tree song']),
    3:('Bunny Brings a Ribbon','Bunny Brings a Red Ribbon 🎀 Christmas Song for Kids','A Red|Ribbon!',55.0,'Bunny brings a red ribbon and they tie a lovely bow on the Christmas tree.','#ChristmasTree #KidsSongs #BunnyMeadow',['red ribbon bow','decorating the tree song']),
    4:('Little Robin at the Window',"Who's at the Window? 🐦 Little Robin Christmas Song",'Who Is|Peeking?',74.2,'A tiny robin peeks in at the window, and there is room beside the tree for one more friend.','#RobinSong #ChristmasSongsForKids #BunnyMeadow',['robin christmas song','bird song for toddlers']),
    5:('Join Our Christmas Song','Robin Sings, Bunny Sways 🎶 Join Our Christmas Song','Sway With|Us!',99.0,'Robin sings a little tune and everyone hums and sways along.','#ChristmasCarolsForKids #SingAlong #BunnyMeadow',['sway along song','humming song for kids'])}),
 62: dict(name='Old MacDonald Had a Farm', slug='old-macdonald-had-a-farm', sub='Old MacDonald Had a Farm', order=[2,1,3,4,5], days=['31 Dec','1 Jan','2 Jan','3 Jan','4 Jan'],
   note='Not seasonal, so it follows the Christmas set and Ringa Ringa.',
   common=['old macdonald had a farm','old mcdonald had a farm','farm animals for kids','animal sounds for kids','nursery rhymes for kids','kids songs','songs for toddlers','e i e i o','learn animals','toddler learning songs','preschool songs','farm song for kids','kids shorts','bunny meadow'],
   shorts={
    1:('Feed the Cow Moo Moo','Feed the Cow! 🐮 Moo Moo | Old MacDonald for Kids','Moo Moo!',31.5,'Ama holds out a bunch of grass, Daisy the cow takes it and says moo. Can your little one moo too?','#OldMacDonald #AnimalSounds #BunnyMeadow',['cow sound moo','feeding animals']),
    2:('Ducklings Say Quack Quack','Ducklings Say Quack Quack 🦆 Old MacDonald for Kids','Quack|Quack!',51.5,'Mama duck and her ducklings waddle into the pond. Flap your wings and quack along!','#Ducklings #AnimalSounds #BunnyMeadow',['duck song for kids','quack quack song']),
    3:('Muddy Little Piggies','Muddy Little Piggies 🐷 Oink Oink | Old MacDonald','Muddy|Piggies!',80.0,'The piggies plop into the mud, Teo stomps in a puddle and everyone wiggles. Oink oink!','#Piggies #AnimalSounds #BunnyMeadow',['pig song for toddlers','oink oink song']),
    4:('Puppies Play Together','Puppies Play Ball 🐶 Woof Woof | A Friendship Song','Woof|Woof!',165.8,'Say woof woof at the garden gate, roll the ball and play together with new friends.','#Puppies #KidsSongs #BunnyMeadow',['puppy song for kids','friendship song']),
    5:('Clap and Sing Along','Clap Your Hands and Sing E-I-E-I-O 👏 Kids Action Song','Clap|Along!',179.5,'Clap your hands and sing along with the happy animals: E-I-E-I-O!','#ClapAlong #ActionSongs #BunnyMeadow',['clapping song','action song for toddlers'])}),
}
F = FILMS[EP]
cfg = json.load(open(f'projects/shorts-bunny-meadow/shorts-ep{EP}.json', encoding='utf-8'))
srt = []
for b in open(cfg['source_srt'], encoding='utf-8-sig').read().replace('\r', '').strip().split('\n\n'):
    l = b.split('\n'); sec = lambda s: sum(float(x) * m for x, m in zip(s.replace(',', '.').split(':'), (3600, 60, 1)))
    a, z = l[1].split(' --> '); srt.append((sec(a), sec(z), ' '.join(l[2:])))
md = [f"# {F['sub']} (ep {EP}) Shorts: titles, descriptions, tags\n\n{'4K Shorts (2160x3840) made 19 Dec 2026, not uploaded.' if K4 else 'Previews (540x960), not final, not uploaded.'} Made for Kids = Yes, playlist \"{F['sub']} Shorts\". {F['note']} No live search-suggestion data was used: keywords follow the song's own lines. Before publishing confirm the song recording may be used commercially, and add the full-film link.\n"]
for c in cfg['shorts']:
    i = c['id']; name, title, cover, t, hook, tags_line, extra = F['shorts'][i]
    d = f"storage/media/shorts/{'final' if K4 else 'preview'}/{F['name']}/Short {i} - {name}"; base = f"{F['name']} - Short {i} - {name}"
    os.makedirs(d, exist_ok=True)
    src = f"storage/media/shorts/{cfg['film']}/ep{EP}-{'final-4k' if K4 else 'preview'}/short-{i}-{c['slug']}-ep{EP}-{'final' if K4 else 'preview'}.mp4"
    shutil.copy(src, f"{d}/{base} - v1{' 4K' if K4 else ''}.mp4")
    if K4: subprocess.run(['ffmpeg','-v','error','-y','-i',src,'-vf','scale=1080:1920:flags=lanczos','-c:v','libx264','-b:v','7500k','-maxrate','9000k','-bufsize','15000k','-preset','slow','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart',f"{d}/{base} - v1 share copy.mp4"], check=True)
    work = os.path.join(os.environ['LOCALAPPDATA'], f'Temp/bm-shorts-ep{EP}-4k') if K4 else f'projects/shorts-bunny-meadow/work-ep{EP}'
    frame = f"{work}/frames/short-{i}/f{int(round((t - c['film_start']) * 30)):06d}.jpg"  # raw engine frame, no captions
    subprocess.run(['node', 'tools/render/shorts-thumbnail.mjs', '--in', frame, '--out', f'{d}/{base} - thumbnail.jpg', '--title', cover, '--sub', F['sub'], '--soft', '0'], check=True, stdout=subprocess.DEVNULL)
    lyr = '\n'.join(x for a, z, x in srt if a >= c['film_start'] - 0.05 and z <= c['film_end'] + 0.4)
    tags = []
    for tg in extra + F['common']:
        if len(', '.join(tags + [tg])) + 2 * sum(' ' in x for x in tags + [tg]) <= 495: tags.append(tg)
    desc = '\n\n'.join(x for x in [hook, lyr, f'Watch the full song on the Bunny Meadow channel.\n{CH}', tags_line] if x)
    day = F['order'].index(i)
    UP = '[ ] Upload the "v1 4K" file (2160x3840); the "share copy" is a 1080x1920 copy for sending in chat.' if K4 else '[ ] This is a 540x960 PREVIEW. Upload the final render, made after you approve these.'
    txt = (f"PUBLISH ORDER: {day + 1} of 5, suggested {F['days'][day]}, same time each day\nMADE FOR KIDS: Yes\nPLAYLIST: {F['sub']} Shorts\n\nTITLE ({len(title)} characters)\n{title}\n\nDESCRIPTION\n{desc}\n\nTAGS\n{', '.join(tags)}\n\n"
           f"BEFORE PUBLISHING\n{UP}\n[ ] Watch it on a phone\n[ ] Confirm you may use the song recording commercially\n[ ] Add the full film link to the description and as the related video\n")
    open(f'{d}/{base} - upload details.txt', 'w', encoding='utf-8', newline='\r\n').write(txt)
    md.append(f"## Short {i}: {name} (film {c['film_start']}-{c['film_end']} s)\n\n**Title** ({len(title)})\n```\n{title}\n```\n**Description**\n```\n{desc}\n```\n**Tags**\n```\n{', '.join(tags)}\n```\n")
p = f"projects/shorts-bunny-meadow/{F['slug']}"; os.makedirs(p, exist_ok=True)
open(f'{p}/METADATA.md', 'w', encoding='utf-8').write('\n'.join(md))
open(f'{p}/PUBLISHING-PLAN.md', 'w', encoding='utf-8').write(f"# {F['sub']}: publishing order\n\n{F['note']} One per day, same time, one playlist. Nothing is scheduled or uploaded.\n\n" + ''.join(f"{n+1}. {F['days'][n]}: Short {i}, {F['shorts'][i][0]}\n" for n, i in enumerate(F['order'])) + "\nTrack at 48 h and 7 days: viewed vs swiped away, average view duration, repeat views, subscribers gained.\n")
print('packaged ep', EP, '4K' if K4 else 'preview')
