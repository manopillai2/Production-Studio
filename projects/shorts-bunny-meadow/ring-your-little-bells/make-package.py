# One upload folder per Short (standards section 11): 4K video, B5c thumbnail, upload details (CRLF).
import os, re, sys, glob, shutil, subprocess
FRAMES = sys.argv[1]
ROOT = 'storage/media/shorts'; OUT = f'{ROOT}/Ring Your Little Bells'; SRC = f'{ROOT}/ring-your-little-bells/ep43-final-4k'
meta = open('projects/shorts-bunny-meadow/ring-your-little-bells/METADATA.md', encoding='utf8').read()
FILM = 'https://youtu.be/QVcPRwqEQIg'
S = {  # id: (name, thumbnail frame, title lines, publish day)
    1: ('Ding-a-Ling', 280, 'A Bell|for You!', 2), 2: ('Little Bell So Bright', 124, 'Little|Bell', 5),
    3: ('Ring It High Ring It Low', 20, 'Ring It|High!', 1), 4: ('Ring It Left and Right', 228, 'Left and|Right!', 3),
    5: ('Ring It Softly', 176, 'Ring It|Softly', 4)}
COMMON = ['christmas songs', 'kids songs', 'nursery rhymes', 'christmas songs for children', 'baby songs', 'toddler songs',
          'preschool songs', 'kindergarten songs', 'sing along songs', 'christmas bells song', 'jingle bell songs for kids', 'holiday songs for kids', 'bunny meadow songs']
for i, (name, frame, title, day) in S.items():
    block = meta.split(f'## Short {i}\n')[1].split('\n## ')[0]
    t, d, tags = (re.search(rf'^{k}: (.*)$', block, re.M).group(1) for k in ('Title', 'Description', 'Tags'))
    tags = [x.strip() for x in tags.split(',')]
    cost = lambda l: sum(len(x) + (2 if ' ' in x else 0) for x in l) + max(0, len(l) - 1)
    for x in COMMON:
        if x not in tags and cost(tags + [x]) <= 495: tags.append(x)
    folder = f'{OUT}/Short {i} - {name}'; os.makedirs(folder, exist_ok=True)
    base = f'{folder}/Ring Your Little Bells - Short {i} - {name}'
    src = glob.glob(f'{SRC}/short-{i}-*.mp4')
    if src: shutil.move(src[0], base + ' - v1 4K.mp4')
    subprocess.run(['node', 'tools/render/shorts-thumbnail.mjs', '--in', f'{FRAMES}/short-{i}/f{frame:06d}.jpg', '--out', base + ' - thumbnail.jpg', '--title', title, '--sub', 'Ring Your Little Bells'], check=True)
    words = d.split(' #')[0]; hashes = ' '.join('#' + h for h in d.split('#')[1:]).replace('  ', ' ')
    text = f"""PUBLISH ORDER: day {day} of 5 (same time each day)
MADE FOR KIDS: Yes
PLAYLIST: Ring Your Little Bells | Christmas Shorts

TITLE
{t}

DESCRIPTION
{words}

Full song: {FILM}
More songs for little ones on the Bunny Meadow channel.

{hashes}

TAGS ({cost(tags)} of 500 characters)
{', '.join(tags)}

BEFORE PUBLISHING
[ ] We hold the rights to the song and recording
[ ] Watched once on a phone, with sound
[ ] Made for Kids = Yes
[ ] Full song linked (Related video)
[ ] Added to the playlist
"""
    open(base + ' - upload details.txt', 'w', encoding='utf-8-sig', newline='\r\n').write(text)
    print(i, len(t), cost(tags))
