// light read-only analysis: durations, keyframes near trim points, loudness of main content, edge levels
import { execFileSync, spawnSync } from 'node:child_process'; import fs from 'node:fs';
import { SONGS, INTRO, END } from './songs.mjs';
const run = (c, a) => execFileSync(c, a, { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] });
const dur = (f) => Number(run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]));
const ebur = (f, ss, t) => spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-ss', String(ss), '-t', String(t), '-i', f, '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8', maxBuffer: 1 << 28 }).stderr;
const out = { intro: dur(INTRO), end: dur(END), songs: [] };
const parse = (s) => { const g = (re) => { const m = s.match(re); return m ? Number(m[1]) : null; }; const tail = s.slice(s.lastIndexOf('Summary:')); const m = (re) => { const x = tail.match(re); return x ? Number(x[1]) : null; }; return { I: m(/I:\s+(-?[\d.]+) LUFS/), LRA: m(/LRA:\s+([\d.]+) LU/), TP: m(/Peak:\s+(-?[\d.]+) dBFS/) }; };
for (const s of SONGS) {
  const d = dur(s.file); const main = d - 10;
  const kf = run('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-skip_frame', 'nokey', '-show_entries', 'frame=pts_time', '-of', 'csv=p=0', '-read_intervals', '4%7', s.file]).trim().split('\n').map(Number);
  const kfEnd = run('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-skip_frame', 'nokey', '-show_entries', 'frame=pts_time', '-of', 'csv=p=0', '-read_intervals', `${d - 14}%${d - 4}`, s.file]).trim().split('\n').map(Number);
  const L = parse(ebur(s.file, 5, main));
  // edge levels: first and last 1.5 s of main content (momentary max)
  const first = parse(ebur(s.file, 5, 1.5)), last = parse(ebur(s.file, d - 6.5, 1.5));
  out.songs.push({ n: s.n, title: s.title, dur: d, main, kf_start: kf, kf_end: kfEnd, loud: L, edgeFirst: first, edgeLast: last });
  console.log(s.n, s.title, d.toFixed(3), JSON.stringify(L), 'kf', kf.join(','), '|', kfEnd.join(','));
}
fs.writeFileSync('analysis.json', JSON.stringify(out, null, 1));
