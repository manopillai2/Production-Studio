// Ep 62 lip data: lines from music/timing.json, word times from music/words.json (lyric text wins), vocal-band loudness at 60/s,
// the 150 bpm beat grid -> client/src/engine/farm62-data.json. Run from the repo root: node projects/ep62-old-macdonald-farm/farm62-data.mjs
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
const dir = new URL('./music/', import.meta.url);
const T = JSON.parse(fs.readFileSync(new URL('timing.json', dir)));
const B = JSON.parse(fs.readFileSync(new URL('beats.json', dir)));
const W = JSON.parse(fs.readFileSync(new URL('words.json', dir))).flatMap((seg) => seg.words.map((w) => ({ w: w.w.trim().replace(/^-/, ''), start: w.s, end: w.e, p: 0.5 })));
const lines = []; let i = 0;
for (const sec of T.sections) for (const l of sec.lines) {
  const a = Math.round(l.start * 100) / 100, b = Math.round(l.end * 100) / 100;
  const words = W.filter((w) => w.start >= a - 0.03 && w.start < b - 0.02).map((w) => ({ ...w, end: Math.min(w.end, b + 0.1) }));
  lines.push({ i: i++, section: sec.label, text: l.text, start: a, end: b, words });
}
const raw16 = execFileSync('ffmpeg', ['-v', 'error', '-i', fileURLToPath(new URL('song-original.mp3', dir)), '-af', 'highpass=f=200,lowpass=f=3500', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], { maxBuffer: 1 << 28 });
const y = new Float32Array(raw16.buffer.slice(raw16.byteOffset, raw16.byteOffset + raw16.length));
const n = Math.floor(y.length / 16000 * 60); const e = [];
for (let k = 0; k < n; k++) { const c = Math.floor(k / 60 * 16000); let s = 0, q = 0; for (let j = Math.max(0, c - 200); j < Math.min(y.length, c + 200); j++, q++) s += y[j] * y[j]; e.push(Math.sqrt(s / Math.max(1, q))); }
const sorted = [...e].sort((p, q) => p - q); const hi = sorted[Math.floor(n * 0.95)];
fs.writeFileSync(fileURLToPath(new URL('../../client/src/engine/farm62-data.json', import.meta.url)), JSON.stringify({ duration: T.duration, lines, beats: { period: B.period, phase: B.first_beat, bpm: B.bpm, list: B.beats }, env60: e.map((v) => Math.round(Math.min(1, v / hi) * 100) / 100) }));
console.log('lines', lines.length, 'words', lines.reduce((s, l) => s + l.words.length, 0), 'of', W.length, 'frames', n, 'p95', hi.toFixed(3));
