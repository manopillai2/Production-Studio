// QA numbers for the ep 51 Shorts previews: ffprobe (size, fps, duration), loudness (ebur128), frame-difference motion check
// (consecutive gray frames at 135x240; median change, mean of every 3rd frame vs the others), first/last frame difference (loop).
// usage: node tools/twelve/shorts-qa.mjs <dir with short-*.mp4>
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const dir = process.argv[2]; const rows = [];
for (const f of fs.readdirSync(dir).filter((x) => /^short-\d+.*\.mp4$/.test(x)).sort((a, b) => parseInt(a.slice(6)) - parseInt(b.slice(6)))) {
  const p = path.join(dir, f); const id = parseInt(f.slice(6));
  const pr = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_type,width,height,r_frame_rate:format=duration,size', '-of', 'json', p]).toString());
  const v = pr.streams.find((s) => s.codec_type === 'video'); const dur = +pr.format.duration;
  const e = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8' }).stderr; const I = e.match(/I:\s+(-?[\d.]+) LUFS/g)?.pop()?.match(/-?[\d.]+/)[0]; const TP = e.match(/Peak:\s+(-?[\d.]+) dBFS/g)?.pop()?.match(/-?[\d.]+/)[0];
  const raw = spawnSync('ffmpeg', ['-v', 'error', '-i', p, '-vf', 'scale=135:240,format=gray', '-f', 'rawvideo', '-'], { maxBuffer: 1 << 30 }).stdout; const n = Math.floor(raw.length / (135 * 240)); const d = [];
  for (let i = 1; i < n; i++) { let s = 0; const a = (i - 1) * 32400, b = i * 32400; for (let k = 0; k < 32400; k++) s += Math.abs(raw[a + k] - raw[b + k]); d.push(s / 32400); }
  const med = [...d].sort((x, y) => x - y)[Math.floor(d.length / 2)]; const ph = [0, 1, 2].map((m) => { const t = d.filter((_, i) => i % 3 === m); return +(t.reduce((x, y) => x + y, 0) / t.length).toFixed(2); });
  let loop = 0; { const a = 0, b = (n - 1) * 32400; for (let k = 0; k < 32400; k++) loop += Math.abs(raw[a + k] - raw[b + k]); loop /= 32400; }
  const jumps = d.map((x, i) => [x, i]).filter(([x]) => x > 14).map(([x, i]) => `${(i / 30).toFixed(1)}s:${x.toFixed(0)}`).join(' ');
  rows.push({ id, size: `${v.width}x${v.height}`, fps: v.r_frame_rate, dur: +dur.toFixed(2), MB: +(+pr.format.size / 1048576).toFixed(1), LUFS: I, TPdB: TP, medDiff: +med.toFixed(2), phases: ph, loopDiff: +loop.toFixed(1), bigJumps: jumps || '-' });
}
console.table(rows); fs.writeFileSync(path.join(dir, 'qa-numbers.json'), JSON.stringify(rows, null, 1));
