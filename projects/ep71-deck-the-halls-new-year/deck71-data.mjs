// client/src/engine/deck71-data.json: timed lines + the vocal-band loudness at 60 Hz (0..1) for the singing mouths.
import fs from 'node:fs';
const here = new URL('./', import.meta.url); const W = JSON.parse(fs.readFileSync(new URL('music/words.json', here)));
const buf = fs.readFileSync(new URL('music/mono16k.wav', here)); let o = 12; while (buf.toString('ascii', o, o + 4) !== 'data') o += 8 + buf.readUInt32LE(o + 4); const n = buf.readUInt32LE(o + 4) >> 1; o += 8;
const x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = buf.readInt16LE(o + i * 2) / 32768;
const SR = 16000; const bq = (s, f, type) => { const w = 2 * Math.PI * f / SR, a = Math.sin(w) / 1.414, c = Math.cos(w); const b0 = type === 'hp' ? (1 + c) / 2 : (1 - c) / 2, b1 = type === 'hp' ? -(1 + c) : 1 - c, a0 = 1 + a, a1 = -2 * c, a2 = 1 - a; const y = new Float32Array(s.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < s.length; i++) { const v = (b0 * s[i] + b1 * x1 + b0 * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = s[i]; y2 = y1; y1 = v; y[i] = v; } return y; };
const v = bq(bq(x, 350, 'hp'), 3200, 'lp'); const N = Math.floor(n / SR * 60); const e = [];
for (let i = 0; i < N; i++) { const c = Math.round(i / 60 * SR); let s = 0, k = 0; for (let j = Math.max(0, c - 200); j < Math.min(n, c + 200); j++) { s += v[j] * v[j]; k++; } e.push(Math.sqrt(s / Math.max(1, k))); }
const sung = e.filter((_, i) => W.lines.some((l) => i / 60 >= l.start && i / 60 <= l.end)).sort((a, b) => a - b); const hi = sung[Math.floor(sung.length * 0.93)], lo = sung[Math.floor(sung.length * 0.05)];
const env60 = e.map((q) => +Math.max(0, Math.min(1.2, 0.08 + 0.92 * (q - lo) / (hi - lo))).toFixed(3));
const lines = W.lines.map((l, i) => ({ i, section: l.section, text: l.text, kind: l.kind, start: l.start, end: l.end, words: l.words.map((q) => ({ w: q.w, start: q.start, end: q.end })) }));
fs.writeFileSync(new URL('../../client/src/engine/deck71-data.json', here), JSON.stringify({ duration: 140.76, lines, env60 })); console.log(lines.length, 'lines', env60.length);
