// Ritardando ending for Shorts whose verse is cut before "...a partridge in a pear tree" (user feedback 10 Dec 2026):
// the last SPAN seconds are slowed in steps (video and music together, pitch kept) and the music fades out, so it ends gently.
// usage: node tools/twelve/shorts-ritard.mjs <in.mp4> <out.mp4> [--span 3] [--speeds 0.92,0.82,0.72,0.62] [--fade 0.9]
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const [inp, out] = process.argv.slice(2, 4); const opt = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const span = +opt('--span', 3); const speeds = opt('--speeds', '0.92,0.82,0.72,0.62').split(',').map(Number); const fade = +opt('--fade', 0.9);
const D = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', inp]).toString().trim();
const sl = span / speeds.length; const t0 = D - span; const g = []; const v = [], a = [];
g.push(`[0:v]trim=0:${t0.toFixed(3)},setpts=PTS-STARTPTS[v0]`); g.push(`[0:a]atrim=0:${t0.toFixed(3)},asetpts=PTS-STARTPTS[a0]`); v.push('[v0]'); a.push('[a0]');
let outLen = t0;
speeds.forEach((sp, i) => {
  const s = (t0 + i * sl).toFixed(3), e = (t0 + (i + 1) * sl).toFixed(3);
  g.push(`[0:v]trim=${s}:${e},setpts=(PTS-STARTPTS)/${sp}[v${i + 1}]`);
  g.push(`[0:a]atrim=${s}:${e},asetpts=PTS-STARTPTS,atempo=${sp}[a${i + 1}]`); v.push(`[v${i + 1}]`); a.push(`[a${i + 1}]`); outLen += sl / sp;
});
g.push(`${v.join('')}concat=n=${v.length}:v=1:a=0,minterpolate=fps=30:mi_mode=blend,format=yuv420p[vo]`);
g.push(`${a.join('')}concat=n=${a.length}:v=0:a=1,afade=t=out:st=${(outLen - fade).toFixed(3)}:d=${fade}[ao]`);
const gf = path.join(os.tmpdir(), `ritard-${process.pid}.txt`); fs.writeFileSync(gf, g.join(';\n'));
const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', inp, '-/filter_complex', gf, '-map', '[vo]', '-map', '[ao]', '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-movflags', '+faststart', out], { encoding: 'utf8' });
if (r.status) { console.error(r.stderr); process.exit(1); }
console.log(`${path.basename(out)}: ${D.toFixed(2)} s -> ${outLen.toFixed(2)} s (last ${span} s slowed ${speeds.join('/')}, fade ${fade} s)`);
