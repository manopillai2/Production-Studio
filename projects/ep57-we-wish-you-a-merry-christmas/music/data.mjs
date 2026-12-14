// Lyric lines and the vocal-band loudness at 60 per second (for the singing mouths) -> client/src/engine/xmas57-data.json
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const T = JSON.parse(fs.readFileSync(new URL('timing.json', import.meta.url)));
const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', 'storage/media/songs/We wish you merry Christmas.mp3', '-af', 'highpass=f=200,lowpass=f=3500', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], { maxBuffer: 1 << 28 });
const y = new Float32Array(raw.buffer, raw.byteOffset, raw.length / 4);
const n = Math.floor(y.length / 16000 * 60); const e = [];
for (let i = 0; i < n; i++) { const c = Math.floor(i / 60 * 16000); let s = 0, k = 0; for (let j = Math.max(0, c - 200); j < Math.min(y.length, c + 200); j++, k++) s += y[j] * y[j]; e.push(Math.sqrt(s / Math.max(1, k))); }
const sorted = [...e].sort((a, b) => a - b); const hi = sorted[Math.floor(n * 0.95)];
fs.writeFileSync('client/src/engine/xmas57-data.json', JSON.stringify({ duration: T.duration, lines: T.lines, env60: e.map((v) => Math.round(Math.min(1, v / hi) * 100) / 100) }));
console.log('frames', n, 'p95', hi.toFixed(3));
