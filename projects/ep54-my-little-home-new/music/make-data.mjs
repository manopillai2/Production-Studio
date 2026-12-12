// builds client/src/engine/home54-data.json (lines + word times + 60 Hz vocal-band loudness 0..1) for ep 54
import { execFileSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)); const root = path.resolve(here, '..', '..', '..');
const song = path.join(root, 'storage', 'media', 'episode', '54', '1795837012695-What_Is_This_.mp3');
const buf = execFileSync('ffmpeg', ['-v', 'error', '-i', song, '-af', 'highpass=f=200,lowpass=f=3500', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], { maxBuffer: 1 << 29 });
const y = new Float32Array(buf.buffer, buf.byteOffset, buf.length >> 2); const sr = 16000; const dur = y.length / sr; const n = Math.floor(dur * 60);
let e = new Float64Array(n);
for (let i = 0; i < n; i++) { const c = Math.floor(i / 60 * sr); let s = 0, k = 0; for (let j = Math.max(0, c - 200); j < Math.min(y.length, c + 200); j++) { s += y[j] * y[j]; k++; } e[i] = k ? Math.sqrt(s / k) : 0; }
const sm = e.map((v, i) => ((e[i - 1] ?? v) + v + (e[i + 1] ?? v)) / 3);
const sorted = [...sm].filter((v) => v > 0.002).sort((a, b) => a - b); const p97 = sorted[Math.floor(sorted.length * 0.97)] || 0.1;
const env60 = [...sm].map((v) => +Math.min(1.2, v / p97).toFixed(3));
const T = JSON.parse(fs.readFileSync(path.join(here, 'timing.json'), 'utf8'));
const lines = T.lines.map((l, i) => ({ i, section: l.section || '', text: l.text, start: l.start, end: l.end, words: (l.words || []).map((w) => ({ w: String(w.w).toLowerCase().replace(/[^a-z']/g, ''), start: w.start, end: w.end })) }));
fs.writeFileSync(path.join(root, 'client', 'src', 'engine', 'home54-data.json'), JSON.stringify({ duration: +dur.toFixed(2), lines, env60 }));
console.log(dur, lines.length, n, lines[0].words);
