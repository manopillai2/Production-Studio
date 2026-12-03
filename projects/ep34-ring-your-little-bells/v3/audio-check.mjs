// Version 3 audio validation (no Python needed): do the film's instrumental bell strikes sit on real onsets in the
// instrument stem, and does the lead voice really sing the lines the film gives it? usage (repo root): node projects/ep34-ring-your-little-bells/v3/audio-check.mjs
import { execFileSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path';
const M = 'projects/ep34-ring-your-little-bells/music/stems/htdemucs/Ring Your Little Bells'; const SR = 16000, N = 1024, H = 128;
const pcm = (f) => { const b = execFileSync('ffmpeg', ['-v', 'error', '-i', path.join(M, f), '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-'], { maxBuffer: 1e9 }); return new Float32Array(b.buffer, b.byteOffset, b.length / 4); };
function fft(re, im) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let len = 2; len <= n; len <<= 1) { const a = -2 * Math.PI / len; const wr = Math.cos(a), wi = Math.sin(a); for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < len / 2; k++) { const ur = re[i + k], ui = im[i + k], vr = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci, vi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr; re[i + k] = ur + vr; im[i + k] = ui + vi; re[i + k + len / 2] = ur - vr; im[i + k + len / 2] = ui - vi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } } } }
function flux(x, lo, hi) { const win = Float32Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N)); const out = []; let prev = null; const b0 = Math.floor(lo * N / SR), b1 = Math.ceil(hi * N / SR);
  for (let i = 0; i + N < x.length; i += H) { const re = Float32Array.from(win, (w, k) => w * x[i + k]), im = new Float32Array(N); fft(re, im); const mag = []; for (let b = b0; b < b1; b++) mag.push(Math.hypot(re[b], im[b])); let f = 0; if (prev) for (let b = 0; b < mag.length; b++) f += Math.max(0, mag[b] - prev[b]); out.push(f); prev = mag; } return out; }
const D = JSON.parse(fs.readFileSync('client/src/engine/bells-data.json', 'utf8'));
const inst = pcm('no_vocals.wav'); const F = flux(inst, 600, 4000); const med = [...F].sort((a, b) => a - b)[Math.floor(F.length * 0.5)]; const p95 = [...F].sort((a, b) => a - b)[Math.floor(F.length * 0.95)];
const at = (t) => Math.round(t * SR / H);
const strong = (t, w = 0.06) => { let m = 0; for (let k = at(t - w); k <= at(t + w); k++) m = Math.max(m, F[k] || 0); return m; };
const sources = JSON.parse(fs.readFileSync('projects/ep34-ring-your-little-bells/music/strike-sources.json', 'utf8'));
const tonal = sources.filter(([, , why]) => /tone|instrument|solo|note/i.test(why)); const sung = sources.filter(([, , why]) => !/tone|instrument|solo|note/i.test(why));
const unique = (a) => [...new Map(a.map((x) => [x[0] + x[2], x])).values()];
const hit = (list) => unique(list).map(([t]) => strong(t) > med * 4);
const T = hit(tonal), S = hit(sung);
console.log(`instrument-stem bell onsets (600-4000 Hz): background flux median ${med.toFixed(1)}, 95th percentile ${p95.toFixed(1)}`);
console.log(`strikes from instrumental bell tones: ${T.filter(Boolean).length}/${T.length} sit on a real onset (within 60 ms)`);
console.log(`strikes on sung "ding/dong" words: ${S.filter(Boolean).length}/${S.length} have a bell onset in the instrument stem within 60 ms (the rest ring with the voice)`);
const voc = pcm('vocals.wav'); const rms = (t0, t1) => { let s = 0, n = 0; for (let i = Math.floor(t0 * SR); i < Math.min(voc.length, Math.floor(t1 * SR)); i++) { s += voc[i] * voc[i]; n++; } return Math.sqrt(s / Math.max(1, n)); };
const lines = D.lines.map((l) => ({ t: l.start, text: l.text, layered: !!l.layered, voice: rms(l.start, l.end) })); const gaps = []; for (let t = 0; t < D.duration; t += 0.5) gaps.push(rms(t, t + 0.5));
const floor = [...gaps].sort((a, b) => a - b)[Math.floor(gaps.length * 0.2)];
const silent = lines.filter((l) => l.voice < floor * 3); console.log(`lines with a clearly present vocal in the vocal stem: ${lines.length - silent.length}/${lines.length}`); if (silent.length) console.log('  weak:', silent.map((l) => `${l.t.toFixed(1)} ${l.text}`).join('; '));
console.log(`layered lines: ${lines.filter((l) => l.layered).length}; single-voice lines: ${lines.filter((l) => !l.layered).length}`);
