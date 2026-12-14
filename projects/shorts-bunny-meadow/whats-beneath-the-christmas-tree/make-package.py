# One upload folder per Short (SHORTS-STANDARDS section 11): 4K video, thumbnail, upload details, plus a smaller share copy.
# usage (from the repo root): python projects/shorts-bunny-meadow/whats-beneath-the-christmas-tree/make-package.py
import io, os, re, glob, shutil, subprocess

RHYME = 'Whats Beneath the Christmas Tree'
BASE = 'projects/shorts-bunny-meadow/whats-beneath-the-christmas-tree/'
SRC = 'storage/media/shorts/whats-beneath-the-christmas-tree/ep39-final-4k/'
RAW = 'projects/shorts-bunny-meadow/work-ep39/thumb-raw/'
OUT = 'storage/media/shorts/' + RHYME + '/'
# id: (folder name, thumbnail title, publish order)
S = {1: ('Guess the Jingle', 'Guess the|Jingle!', 1), 2: ('Sway Left Sway Right', 'Sway Left,|Sway Right', 3),
     3: ('Whats That Rattle', "What's That|Rattle?", 4), 4: ('Lean Left Lean Right', 'Lean Left,|Lean Right', 5),
     5: ('A Sleepy Kitten', 'Peek! A|Sleepy Kitten', 2)}

meta = io.open(BASE + 'METADATA.md', encoding='utf8').read()
blocks = re.split(r'^## Short (\d):.*$', meta, flags=re.M)
info = {}
for i in range(1, len(blocks), 2):
    b = blocks[i + 1]
    info[int(blocks[i])] = (re.search(r'\*\*Title:\*\* (.+)', b).group(1).strip(),
                            re.search(r'```\n(.*?)\n```', b, re.S).group(1),
                            re.search(r'\*\*Tags:\*\* (.+)', b).group(1).strip())

for n, (name, thumb, order) in S.items():
    folder = f'{OUT}Short {n} - {name}/'
    os.makedirs(folder, exist_ok=True)
    stem = f'{RHYME} - Short {n} - {name}'
    video = glob.glob(f'{SRC}short-{n}-*.mp4')[0]
    shutil.copy2(video, f'{folder}{stem} - v1.mp4')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', video, '-vf', 'scale=1080:1920:flags=lanczos', '-c:v', 'libx264', '-preset', 'medium',
                    '-b:v', '7500k', '-maxrate', '9000k', '-bufsize', '15000k', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart',
                    f'{folder}{stem} - v1 - share copy 1080.mp4'], check=True)
    subprocess.run(['node', 'tools/render/shorts-thumbnail.mjs', '--in', f'{RAW}short-{n}.jpg', '--out', f'{folder}{stem} - thumbnail.jpg',
                    '--title', thumb, '--sub', 'Beneath the Christmas Tree'], check=True)
    title, desc, tags = info[n]
    assert len(title) <= 100 and len(tags) <= 500
    text = '\n'.join([
        f'PUBLISH ORDER: {order} of 5 (day {order}; one Short a day, same time each day)',
        'AUDIENCE: Yes, it is made for kids', 'PLAYLIST: What\'s Beneath the Christmas Tree? Shorts', 'LANGUAGE: English', '',
        f'VIDEO TO UPLOAD: {stem} - v1.mp4 (4K, 2160x3840). The "share copy" is a smaller file for sending, not for upload.', '',
        'TITLE', title, '', 'DESCRIPTION', desc, '', 'TAGS', tags, '',
        'BEFORE PUBLISHING',
        '[ ] Watch the video with sound on a phone',
        '[ ] The song was made with Suno: confirm your plan allows commercial use',
        '[ ] Full video link in the description opens the right film',
        '[ ] Made for Kids is set to Yes', ''])
    io.open(f'{folder}{stem} - upload details.txt', 'w', encoding='utf-8-sig', newline='\r\n').write(text)
    print('packaged', folder, round(os.path.getsize(video) / 1e6), 'MB')
