// Ep 66 Shorts QA (local numbers only): ffprobe, loudness, frame-difference phases/median, frame-0 luma, loop distance first/last frame.
import { execFileSync, spawnSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path';
const dir = 'storage/media/shorts/silent-night/ep66-final-4k'; const files = fs.readdirSync(dir).filter((f) => f.endsWith('.mp4')).sort();
const rows = [];
for (const f of files) {
  const p = path.join(dir, f);
  const pr = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_type,width,height,r_frame_rate,duration', '-of', 'json', p]).toString());
  const v = pr.streams.find((s) => s.codec_type === 'video'), a = pr.streams.find((s) => s.codec_type === 'audio');
  const l = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
  const I = +(l.match(/I:\s+(-?[\d.]+) LUFS/g)?.pop().match(/-?[\d.]+/)[0]); const TP = +(l.match(/Peak:\s+(-?[\d.]+) dBFS/g)?.pop().match(/-?[\d.]+/)[0]);
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', p, '-vf', 'scale=135:240,format=gray', '-f', 'rawvideo', '-'], { maxBuffer: 1 << 28 }); const N = 135 * 240, n = Math.floor(raw.length / N);
  const d = []; for (let i = 1; i < n; i++) { let s = 0; for (let j = 0; j < N; j++) s += Math.abs(raw[i * N + j] - raw[(i - 1) * N + j]); d.push(s / N); }
  const ph = [0, 1, 2].map((k) => { const q = d.filter((_, i) => i % 3 === k); return q.reduce((x, y) => x + y, 0) / q.length; });
  const med = [...d].sort((x, y) => x - y)[Math.floor(d.length / 2)];
  const luma0 = raw.subarray(0, N).reduce((x, y) => x + y, 0) / N; let loop = 0; for (let j = 0; j < N; j++) loop += Math.abs(raw[(n - 1) * N + j] - raw[j]); loop /= N;
  const big = d.filter((x) => x > 25).length;
  rows.push({ f: f.replace(/-ep66-preview.mp4/, ''), size: `${v.width}x${v.height}`, fps: v.r_frame_rate, dur: +(+v.duration).toFixed(2), audio: !!a, LUFS: I, TP, phases: ph.map((x) => +x.toFixed(2)), median: +med.toFixed(2), frame0luma: +luma0.toFixed(0), loopDiff: +loop.toFixed(1), jumps: big });
}
console.log(rows.map((r) => JSON.stringify(r)).join('\n')); fs.writeFileSync('projects/ep66-silent-night/shorts-qa.json', JSON.stringify(rows, null, 1));
