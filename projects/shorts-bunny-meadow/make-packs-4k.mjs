// Builds the dashboard upload packages (video + thumbnail + upload details) for ep64/65/66 4K Shorts.
// usage: node projects/shorts-bunny-meadow/make-packs-4k.mjs   (copies files; never touches the source 4K folders)
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { execFileSync } from 'node:child_process';
const ROOT = process.cwd(), SH = path.join(ROOT, 'storage/media/shorts'), PJ = path.join(ROOT, 'projects/shorts-bunny-meadow');
const F = [
  { spec: 'shorts-ep64.json', pretty: 'Twinkle Twinkle', meta: 'twinkle-twinkle', src: 'twinkle-twinkle/ep64-final-4k', tag: 'ep64-final', hash: '#TwinkleTwinkle', playlist: 'Twinkle Twinkle Little Star Shorts' },
  { spec: 'shorts-ep65.json', pretty: 'O Holy Night', meta: 'o-holy-night', src: 'o-holy-night/ep65-final-4k', tag: 'ep65-final', hash: '#OHolyNight', playlist: 'O Holy Night Shorts' },
  { spec: 'shorts-ep66.json', pretty: 'Silent Night', meta: 'silent-night', src: 'silent-night/ep66-final-4k', tag: 'ep66-final', hash: '#SilentNight', playlist: 'Silent Night Shorts' }];
const safe = (s) => s.replace(/[:?"*<>|\\/]/g, '').replace(/\s+/g, ' ').trim();
for (const f of F) {
  const spec = JSON.parse(fs.readFileSync(path.join(PJ, f.spec), 'utf8')), md = fs.readFileSync(path.join(PJ, f.meta, 'METADATA.md'), 'utf8').replace(/\r/g, '');
  const blocks = md.split(/^## Short /m).slice(1); const out = path.join(SH, 'final', f.pretty);
  spec.shorts.forEach((s, i) => {
    const b = blocks.find((x) => x.startsWith(s.id + ':') || x.startsWith(s.id + '\n') || x.startsWith(s.id + ' ')) || blocks[i];
    const g = (k) => (b.match(new RegExp('^' + k + ':\\s*(.+)$', 'm')) || [])[1]?.trim() || '';
    const title = g('Title'), desc = g('Description'), tags = g('Tags'); if (!title || !desc) throw new Error('no metadata ' + f.pretty + ' ' + s.id);
    const name = safe(s.title), d = path.join(out, `Short ${s.id} - ${name}`), base = path.join(d, `${f.pretty} - Short ${s.id} - ${name}`); fs.mkdirSync(d, { recursive: true });
    const srcDir = path.join(SH, f.src), srcFile = fs.readdirSync(srcDir).find((n) => n.startsWith(`short-${s.id}-`) && n.endsWith('.mp4'));
    fs.copyFileSync(path.join(srcDir, srcFile), base + ' - 4K.mp4');
    const dur = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path.join(srcDir, srcFile)]).toString();
    const tmp = path.join(os.tmpdir(), `pk-${f.tag}-${s.id}.jpg`); execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String((dur * 0.4).toFixed(2)), '-i', path.join(srcDir, srcFile), '-frames:v', '1', '-q:v', '2', tmp]);
    const words = s.title.split(' '), cut = words.length > 3 ? Math.ceil(words.length / 2) : words.length, cover = s.title.length > 16 ? words.slice(0, cut).join(' ') + '|' + words.slice(cut).join(' ') : s.title;
    execFileSync('node', ['tools/render/shorts-thumbnail.mjs', '--in', tmp, '--out', base + ' - thumbnail.jpg', '--title', cover.replace(/\|$/, ''), '--sub', f.pretty, '--size', '96', '--soft', '0'], { stdio: 'ignore' });
    const txt = `PUBLISH ORDER: ${s.id} of ${spec.shorts.length}, one per day\nMADE FOR KIDS: Yes\nPLAYLIST: ${f.playlist}\n\nTITLE (${title.length} characters)\n${title}\n\nDESCRIPTION\n${desc.replace(/Watch the full song: \[full film link\]\.?/, 'Watch the full song on Bunny Meadow.')}\nBunny Meadow: nursery rhymes and songs for kids.\n\nTAGS\n${tags}\n\nBEFORE PUBLISHING\n[ ] Upload the 4K file (2160x3840) in this folder\n[ ] Watch it on a phone\n[ ] Confirm you may use the song recording commercially\n[ ] Add the full film as the related video (put its link on the "Watch the full song" line)\n`;
    fs.writeFileSync(base + ' - upload details.txt', txt.replace(/\n/g, '\r\n'), 'utf8'); console.log('pack', d);
  });
}
