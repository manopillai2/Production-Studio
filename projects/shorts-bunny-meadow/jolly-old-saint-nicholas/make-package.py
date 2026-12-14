# One upload folder per Short (SHORTS-STANDARDS section 11): 4K video, thumbnail, upload details, plus a smaller share copy.
# usage (from the repo root): python projects/shorts-bunny-meadow/jolly-old-saint-nicholas/make-package.py
import io, os, re, glob, shutil, subprocess

RHYME = 'Jolly Old Saint Nicholas'
BASE = 'projects/shorts-bunny-meadow/jolly-old-saint-nicholas/'
SRC = 'storage/media/shorts/jolly-old-saint-nicholas/ep52-final-4k/'
FRAMES = os.path.join(os.environ['LOCALAPPDATA'], 'Temp/bm-shorts-ep52-4k/frames')
OUT = 'storage/media/shorts/' + RHYME + '/'
# id: (folder name, thumbnail title, publish order from PUBLISHING-PLAN.md, thumbnail frame)
S = {1: ('Lean Your Ear', 'Lean Your|Ear!', 1, 150), 2: ('Clock Strikes Twelve', 'Clock Strikes|Twelve!', 4, 320),
     3: ('Christmas Wish List', 'Christmas|Wish List', 2, 156), 4: ('Santa Brings the Gifts', 'Shh... Santa|Is Here!', 5, 360),
     5: ('Christmas Morning Surprise', 'Christmas|Surprise!', 3, 297)}

meta = io.open(BASE + 'METADATA.md', encoding='utf8').read()
blocks = re.split(r'^## Short (\d):.*$', meta, flags=re.M)
info = {}
for i in range(1, len(blocks), 2):
    code = re.findall(r'```\n(.*?)\n```', blocks[i + 1], re.S)  # title, description, tags
    desc = re.sub(r'\(music:[^)]*\)\n+', '', code[1])           # a note to ourselves, not for YouTube
    info[int(blocks[i])] = (code[0].strip(), desc, code[2].strip())

for n, (name, thumb, order, frame) in S.items():
    videos = glob.glob(f'{SRC}short-{n}-*.mp4')
    if not videos:
        print('not rendered yet: Short', n)
        continue
    video = videos[0]
    folder = f'{OUT}Short {n} - {name}/'
    os.makedirs(folder, exist_ok=True)
    stem = f'{RHYME} - Short {n} - {name}'
    shutil.copy2(video, f'{folder}{stem} - v1.mp4')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', video, '-vf', 'scale=1080:1920:flags=lanczos', '-c:v', 'libx264', '-preset', 'medium',
                    '-b:v', '7500k', '-maxrate', '9000k', '-bufsize', '15000k', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart',
                    f'{folder}{stem} - v1 - share copy 1080.mp4'], check=True)
    subprocess.run(['node', 'tools/render/shorts-thumbnail.mjs', '--in', f'{FRAMES}/short-{n}/f{frame:06d}.jpg', '--out', f'{folder}{stem} - thumbnail.jpg',
                    '--title', thumb, '--sub', RHYME], check=True)
    title, desc, tags = info[n]
    assert len(title) <= 100 and len(tags) <= 500
    text = '\n'.join([
        f'PUBLISH ORDER: {order} of 5 (day {order}; one Short a day, same time each day)',
        'AUDIENCE: Yes, it is made for kids', 'PLAYLIST: Christmas Shorts for Kids', 'LANGUAGE: English', '',
        f'VIDEO TO UPLOAD: {stem} - v1.mp4 (4K, 2160x3840). The "share copy" is a smaller file for sending, not for upload.', '',
        'TITLE', title, '', 'DESCRIPTION', desc, '', 'TAGS', tags, '',
        'BEFORE PUBLISHING',
        '[ ] Watch the video with sound on a phone',
        '[ ] We hold the rights to the song recording',
        '[ ] Full video link in the description opens the right film',
        '[ ] Made for Kids is set to Yes', ''])
    io.open(f'{folder}{stem} - upload details.txt', 'w', encoding='utf-8-sig', newline='\r\n').write(text)
    print('packaged', folder, round(os.path.getsize(video) / 1e6), 'MB')
