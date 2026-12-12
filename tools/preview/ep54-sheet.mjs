// quick contact sheets of working stills: node tools/preview/ep54-sheet.mjs <dir> [cols=3] [rows=3] [w=640]
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
const [dir, cols = '3', rows = '3', W = '640'] = process.argv.slice(2); const per = cols * rows;
const files = fs.readdirSync(dir).filter((f) => /^t[\d.]+\.jpg$/.test(f)).sort((a, b) => parseFloat(a.slice(1)) - parseFloat(b.slice(1)));
const tmp = path.join(dir, '_seq'); fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp);
for (let s = 0; s * per < files.length; s++) {
  const chunk = files.slice(s * per, (s + 1) * per);
  chunk.forEach((f, i) => fs.copyFileSync(path.join(dir, f), path.join(tmp, `s${String(i).padStart(2, '0')}.jpg`)));
  const vf = `drawtext=text='%{metadata\\:t}':x=8:y=8:fontsize=26:fontcolor=white:box=1:boxcolor=black@0.6,scale=${W}:-1,tile=${cols}x${rows}`;
  const r = spawnSync('ffmpeg', ['-y', '-v', 'warning', '-framerate', '1', '-i', path.join(tmp, 's%02d.jpg'), '-vf', `scale=${W}:-1,tile=${cols}x${rows}`, '-frames:v', '1', '-update', '1', path.join(dir, `sheet-${s + 1}.jpg`)], { encoding: 'utf8' });
  console.log(`sheet-${s + 1}.jpg:`, chunk.map((f) => f.slice(1, -4)).join(' '), r.stderr.slice(0, 200));
}
fs.rmSync(tmp, { recursive: true, force: true });
