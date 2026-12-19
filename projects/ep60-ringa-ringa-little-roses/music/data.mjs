// Lyric lines (word times from words.json, verse 2 lines 3-4 from the measured onsets in timing.json) and the vocal-band loudness at 60 per second
// -> client/src/engine/rose60-data.json. Run from the repo root: node projects/ep60-ringa-ringa-little-roses/music/data.mjs
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
const dir = new URL('.', import.meta.url);
const T = JSON.parse(fs.readFileSync(new URL('timing.json', dir)));
const W = JSON.parse(fs.readFileSync(new URL('words.json', dir))).words.map((w) => ({ ...w }));
const fix = (i, s, e) => { W[i].start = s; W[i].end = e; };
W[32].w = 'and'; fix(32, 46.28, 46.6); W[33].w = 'slow'; fix(33, 46.6, 47.3); // the recogniser ran "and" on to 59.96
W[34].w = 'Ring';
const raw = (t0, ws) => ws.map(([w, a, b]) => ({ w, start: a, end: b, p: 0.5 }));
// verse 2 lines 3-4: measured onsets 47.53 48.0 48.27 48.53 49.01 49.26 50.48 50.72 | 51.41 51.92 52.43 52.9 53.39 53.79 54.42 (timing.json verse2_onsets_s)
const l3 = raw(0, [['Giggle,', 47.53, 48.27], ['wiggle,', 48.27, 49.01], ['touch', 49.01, 49.6], ['the', 49.6, 50.0], ['ground', 50.0, 51.2]]);
const l4 = raw(0, [['Stand', 51.41, 51.92], ['back', 51.92, 52.43], ['up', 52.43, 52.7], ['and', 52.7, 52.9], ['turn', 52.9, 53.6], ['around!', 53.6, 55.4]]);
const cut = (a, b) => W.slice(a, b + 1);
const groups = [
  ['Verse 1', 'Ringa ringa little roses', cut(0, 5)], ['Verse 1', 'Tiny flowers, tiny noses', cut(6, 9)], ['Verse 1', 'Clap your hands, one and two', cut(10, 15)], ['Verse 1', 'Down we go, me and you!', cut(16, 21)],
  ['Verse 2', 'Ringa ringa round we go', cut(22, 28)], ['Verse 2', 'Little footsteps, nice and slow', cut(29, 33)], ['Verse 2', 'Giggle, wiggle, touch the ground', l3], ['Verse 2', 'Stand back up and turn around!', l4],
  ['Verse 3', 'Ringa ringa butterflies', cut(34, 38)], ['Verse 3', 'Pretty colors in the skies', cut(39, 43)], ['Verse 3', 'Hold my hand and dance with me', cut(44, 50)], ['Verse 3', 'Happy little friends are we!', cut(51, 55)],
  ['Verse 4', 'Ringa ringa little roses', cut(56, 61)], ['Verse 4', 'Tiny flowers, tiny noses', cut(62, 65)], ['Verse 4', 'Clap your hands, one and two', cut(66, 71)], ['Verse 4', 'Down we go, me and you!', cut(72, 77)],
];
const lines = groups.map(([section, text, words], i) => ({ i, section, text, start: words[0].start, end: words.at(-1).end, words }));
const raw16 = execFileSync('ffmpeg', ['-v', 'error', '-i', fileURLToPath(new URL('song-original.mp3', dir)), '-af', 'highpass=f=200,lowpass=f=3500', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], { maxBuffer: 1 << 28 });
const y = new Float32Array(raw16.buffer, raw16.byteOffset, raw16.length / 4);
const n = Math.floor(y.length / 16000 * 60); const e = [];
for (let i = 0; i < n; i++) { const c = Math.floor(i / 60 * 16000); let s = 0, k = 0; for (let j = Math.max(0, c - 200); j < Math.min(y.length, c + 200); j++, k++) s += y[j] * y[j]; e.push(Math.sqrt(s / Math.max(1, k))); }
const sorted = [...e].sort((a, b) => a - b); const hi = sorted[Math.floor(n * 0.95)];
fs.writeFileSync(fileURLToPath(new URL('../../../client/src/engine/rose60-data.json', dir)), JSON.stringify({ duration: T.duration, lines, words: W.length, beat: { period: 0.4876, phase: T.beat_phase_s ?? 0.266 }, env60: e.map((v) => Math.round(Math.min(1, v / hi) * 100) / 100) }));
console.log('lines', lines.length, 'frames', n, 'p95', hi.toFixed(3));
