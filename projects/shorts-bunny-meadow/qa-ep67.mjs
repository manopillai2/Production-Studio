// Numeric QA of the ep 67 Short previews: ffprobe, loudness, true peak, frame-difference phases, first/last frame brightness, near-uniform frames.
import { execFileSync, spawnSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path';
const dir = 'storage/media/shorts/five-little-stars/ep67-preview'; const rows = [];
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.mp4')).sort()) {
  const p = path.join(dir, f); const pr = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_type,width,height,r_frame_rate:format=duration', '-of', 'json', p]));
  const v = pr.streams.find((s) => s.codec_type === 'video'); const d = +pr.format.duration;
  const l = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8' }).stderr; const I = (l.match(/I:\s+(-?[\d.]+) LUFS/g) || []).at(-1)?.match(/-?[\d.]+/)[0]; const TP = (l.match(/Peak:\s+(-?[\d.]+) dBFS/g) || []).at(-1)?.match(/-?[\d.]+/)[0];
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', p, '-vf', 'scale=135:240,format=gray', '-f', 'rawvideo', '-'], { maxBuffer: 1e9 }); const N = raw.length / (135 * 240); const diff = [];
  for (let i = 1; i < N; i++) { let s = 0; const a = (i - 1) * 32400, b = i * 32400; for (let j = 0; j < 32400; j += 3) s += Math.abs(raw[a + j] - raw[b + j]); diff.push(s / 10800); }
  const med = [...diff].sort((x, y) => x - y)[diff.length >> 1]; const ph = [0, 1, 2].map((k) => +(diff.filter((_, i) => i % 3 === k).reduce((x, y) => x + y, 0) / Math.ceil(diff.length / 3)).toFixed(2));
  const mean = (i) => { let s = 0; for (let j = 0; j < 32400; j++) s += raw[i * 32400 + j]; return +(s / 32400).toFixed(0); };
  let flat = 0; for (let i = 0; i < N; i += 10) { let s = 0, q = 0; for (let j = 0; j < 32400; j += 7) { const x = raw[i * 32400 + j]; s += x; q += x * x; } const n = Math.ceil(32400 / 7); if (Math.sqrt(q / n - (s / n) ** 2) < 6) flat++; }
  const loop = (() => { let s = 0; const a = (N - 1) * 32400; for (let j = 0; j < 32400; j += 3) s += Math.abs(raw[a + j] - raw[j]); return +(s / 10800).toFixed(1); })();
  rows.push({ file: f.slice(0, 40), size: `${v.width}x${v.height}`, fps: v.r_frame_rate, sec: +d.toFixed(2), LUFS: I, truePeak: TP, medianDiff: +med.toFixed(2), phases: ph, maxDiff: +Math.max(...diff).toFixed(1), firstMean: mean(0), lastMean: mean(N - 1), loopDiff: loop, flatFrames: flat });
}
console.log(JSON.stringify(rows, null, 1)); fs.writeFileSync('projects/shorts-bunny-meadow/work-ep67/qa.json', JSON.stringify(rows, null, 1));
