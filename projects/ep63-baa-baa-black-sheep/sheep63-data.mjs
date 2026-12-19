// Ep 63 lip data: lyric lines (LYRICS.txt, the user's text wins) timed from music/words.json (ASR word times), vocal-band loudness at 60/s
// (the same filter as ep 62), the 1.01 s beat grid -> client/src/engine/sheep63-data.json. Run from the repo root: node projects/ep63-baa-baa-black-sheep/sheep63-data.mjs
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
const dir = new URL('./music/', import.meta.url);
const T = JSON.parse(fs.readFileSync(new URL('timing.json', dir)));
const B = JSON.parse(fs.readFileSync(new URL('beats.json', dir)));
const W = JSON.parse(fs.readFileSync(new URL('words.json', dir))).map((w) => ({ w: w.w.trim(), start: w.s, end: w.e, p: 0.5 }));
const LY = fs.readFileSync(new URL('./LYRICS.txt', import.meta.url), 'utf8').split(/\r?\n/);
const lines = []; let wi = 0, i = 0; let section = 'intro';
for (const raw of LY) {
  const s = raw.trim(); if (!s) continue; const m = /^\[(.+)\]$/.exec(s); if (m) { section = m[1]; if (/outro/i.test(section)) { /* the outro line is added below */ } continue; }
  const n = s.split(/\s+/).length; const words = W.slice(wi, wi + n); wi += n;
  lines.push({ i: i++, section, text: s, start: words[0].start, end: words.at(-1).end, words: words.map((w, k) => ({ ...w, w: s.split(/\s+/)[k] })) });
}
const rest = W.slice(wi); if (rest.length) lines.push({ i: i++, section: 'outro', text: 'Baa baa baa', start: rest[0].start, end: rest.at(-1).end, words: rest });
console.log('lyric lines', lines.length, 'words used', wi, 'rest', rest.length, 'of', W.length);
const raw16 = execFileSync('ffmpeg', ['-v', 'error', '-i', fileURLToPath(new URL('song-original.mp3', dir)), '-af', 'highpass=f=200,lowpass=f=3500', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], { maxBuffer: 1 << 28 });
const y = new Float32Array(raw16.buffer.slice(raw16.byteOffset, raw16.byteOffset + raw16.length));
const n = Math.floor(y.length / 16000 * 60); const e = [];
for (let k = 0; k < n; k++) { const c = Math.floor(k / 60 * 16000); let s = 0, q = 0; for (let j = Math.max(0, c - 200); j < Math.min(y.length, c + 200); j++, q++) s += y[j] * y[j]; e.push(Math.sqrt(s / Math.max(1, q))); }
const sorted = [...e].sort((p, q) => p - q); const hi = sorted[Math.floor(n * 0.95)];
fs.writeFileSync(fileURLToPath(new URL('../../client/src/engine/sheep63-data.json', import.meta.url)), JSON.stringify({ duration: T.duration, lines, beats: { period: B.period_s, phase: B.phase_s, bpm: Math.round(6000 / B.period_s) / 100, list: B.beats }, env60: e.map((v) => Math.round(Math.min(1, v / hi) * 100) / 100) }));
console.log('frames', n, 'p95', hi.toFixed(3));
