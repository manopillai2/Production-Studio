# Refresh review/audio and the full-story file from each scene's newest audio; older versions move to review/versions/. usage: review-audio.py <story>
import glob, os, re, shutil, subprocess, sys, tempfile
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'stories', sys.argv[1]))
ver = lambda p: int(re.search(r'v(\d+)(\.mp3)?$', p).group(1))
def move(p):
    t = os.path.join('review', 'versions', os.path.basename(p)); assert not os.path.exists(t), t; shutil.move(p, t)
os.makedirs('review/versions', exist_ok=True); os.makedirs('review/audio', exist_ok=True)
lines = []
for d in sorted(glob.glob('audio/scene-*')):
    nn = d[-2:]; new = max(glob.glob(d + '/v*'), key=ver); dst = f'review/audio/Scene {nn} - audio v{ver(new)}.mp3'
    if not os.path.exists(dst):
        for old in glob.glob(f'review/audio/Scene {nn} - audio v*.mp3'): move(old)
        shutil.copy2(f'{new}/scene-{nn}.mp3', dst)
    lines.append("file '%s'" % os.path.abspath(f'{new}/scene-{nn}.wav').replace('\\', '/'))
old = glob.glob('review/Full story audio - v*.mp3'); n = max([ver(p) for p in old], default=0) + 1
with tempfile.NamedTemporaryFile('w', suffix='.txt', delete=False, encoding='utf-8') as f: f.write('\n'.join(lines))
out = f'review/Full story audio - v{n}.mp3'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', f.name, '-codec:a', 'libmp3lame', '-b:a', '192k', '-ac', '1', '-ar', '48000', out], check=True)
for p in old: move(p)
print(out)
