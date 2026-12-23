// Build plan.json: trim boundaries (verified against keyframes), fades, gains, offsets. Read-only on sources.
import { execFileSync } from 'node:child_process'; import fs from 'node:fs';
import { SONGS } from './songs.mjs';
const A = JSON.parse(fs.readFileSync('analysis.json', 'utf8'));
const FPS = 30, TARGET = -15.8, TPMAX = -1.5, INTRO = 5, ENDC = 5;
const FADE = { 1: 0.5, 2: 0.5, 3: 0.5, 4: 0.5, 5: 0.5, 6: 0.5, 7: 0.5, 8: 0.5, 9: 0.5, 10: 0.7, 11: 1.0, 12: 1.0, 13: 0.8, 14: 0.9, 15: 1.0 }; // dip length at the boundary after song n
const FINAL_OUT = 1.2;
const keys = (f) => execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'packet=pts_time,flags', '-of', 'csv=p=0', f], { encoding: 'utf8', maxBuffer: 1 << 28 }).trim().split('\n').map((l) => l.split(',')).filter((p) => p[1].startsWith('K')).map((p) => Number(p[0]));
const r3 = (x) => Math.round(x * 1000) / 1000;
const SAME_SPS = (n) => n !== 8; // Little by Little was encoded ref=2 crf=17: re-encode whole song
let off = INTRO; const songs = [];
for (const s of SONGS) {
  const a = A.songs[s.n - 1]; const d = a.dur; const S = INTRO, E = r3(d - ENDC);
  const fin = s.n === 1 ? 0 : FADE[s.n - 1]; const fout = s.n === 16 ? FINAL_OUT : FADE[s.n];
  const kf = keys(s.file);
  if (!kf.some((k) => Math.abs(k - S) < 0.001)) throw new Error(`no keyframe at ${S} in ${s.title}`);
  const Kh = s.n === 1 ? S : kf.find((k) => k >= S + fin + 0.3);
  const Kt = [...kf].reverse().find((k) => k <= E - fout - 0.3);
  const gain = Math.min(TARGET - a.loud.I, TPMAX - a.loud.TP);
  const frames = Math.round((E - S) * FPS);
  songs.push({ ...s, dur: d, S, E, main: r3(frames / FPS), frames, fadeIn: fin, fadeOut: fout, Kh: r3(Kh), Kt: r3(Kt), copy: SAME_SPS(s.n), gainDb: Math.round(gain * 100) / 100, measured: a.loud, offset: r3(off) });
  off += frames / FPS;
}
const total = off + ENDC;
fs.writeFileSync('plan.json', JSON.stringify({ intro: INTRO, endCard: ENDC, total: r3(total), songs }, null, 1));
for (const s of songs) console.log(String(s.n).padStart(2), s.title.padEnd(34), 'off', s.offset.toFixed(2).padStart(8), 'main', s.main.toFixed(2).padStart(7), 'head', s.S, '->', s.Kh, 'copy', s.Kh, '->', s.Kt, 'tail', s.Kt, '->', s.E, 'gain', s.gainDb);
console.log('total', total.toFixed(2), 's =', (total / 60).toFixed(2), 'min');
