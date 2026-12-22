// Ep 68 lip data: the user's lyric lines (LYRICS.txt, repeated choruses expanded) aligned (Needleman-Wunsch) to the ASR word times in music/words.json,
// vocal-band loudness at 60/s from the user's song -> client/src/engine/better67-data.json. Run from the repo root: node projects/ep68-a-little-better-every-day/better67-data.mjs
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
const dir = new URL('./music/', import.meta.url);
const ASR = JSON.parse(fs.readFileSync(new URL('words.json', dir)));
const ECHO = ASR.words.filter((w) => w.start > 181); const W = ASR.words.filter((w) => w.start <= 181);
const raw = fs.readFileSync(new URL('./LYRICS.txt', import.meta.url), 'utf8').split(/\r?\n/).filter((l) => l.trim());
const secs = []; let chorus = null;
for (const l of raw) { const m = /^\[([^\]]+)\]\s*(.*)$/.exec(l.trim()); const name = m[1], body = m[2].trim(); const lines = body ? body.split(' / ').map((s) => s.trim()).filter(Boolean) : null;
  if (name === 'Chorus' && lines) chorus = lines; secs.push({ name, lines: lines || (/chorus/i.test(name) ? chorus : []) }); }
const L = []; secs.forEach((s) => s.lines.forEach((t) => L.push({ section: s.name, text: t })));
const norm = (s) => s.toLowerCase().replace(/[^a-z]/g, '');
const toks = []; L.forEach((l, li) => l.text.split(/\s+/).forEach((w) => toks.push({ w, n: norm(w), li })));
const A = W.map((w) => norm(w.w));
// Needleman-Wunsch
const n = toks.length, m = A.length; const S = Array.from({ length: n + 1 }, () => new Float32Array(m + 1)); const P = Array.from({ length: n + 1 }, () => new Uint8Array(m + 1));
for (let i = 1; i <= n; i++) { S[i][0] = -i; P[i][0] = 1; } for (let j = 1; j <= m; j++) { S[0][j] = -j * 0.6; P[0][j] = 2; }
for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
  const a = toks[i - 1].n, b = A[j - 1]; const sc = a === b ? 2 : (a.length > 2 && b.length > 2 && (a.startsWith(b.slice(0, 3)) || b.startsWith(a.slice(0, 3)))) ? 0.6 : -1;
  const d = S[i - 1][j - 1] + sc, u = S[i - 1][j] - 1, l = S[i][j - 1] - 0.6; const best = Math.max(d, u, l);
  S[i][j] = best; P[i][j] = best === d ? 0 : best === u ? 1 : 2; }
const map = new Array(n).fill(-1); { let i = n, j = m; while (i > 0 || j > 0) { const p = i === 0 ? 2 : j === 0 ? 1 : P[i][j]; if (p === 0) { map[i - 1] = j - 1; i--; j--; } else if (p === 1) i--; else j--; } }
// words of each line: matched ASR times, missing ones interpolated
const lines = L.map((l, li) => ({ i: li, section: l.section, text: l.text, words: [] }));
toks.forEach((t, k) => lines[t.li].words.push({ w: t.w, j: map[k] }));
for (const l of lines) {
  const ws = l.words; const ok = ws.filter((w) => w.j >= 0);
  if (!ok.length) { l.start = l.end = null; continue; }
  const first = ok[0], last = ok.at(-1);
  ws.forEach((w, k) => { if (w.j >= 0) { w.start = W[w.j].start; w.end = W[w.j].end; } });
  // interpolate gaps
  for (let k = 0; k < ws.length; k++) if (ws[k].j < 0) { let a = k - 1; while (a >= 0 && ws[a].j < 0) a--; let b = k + 1; while (b < ws.length && ws[b].j < 0) b++;
    const t0 = a >= 0 ? ws[a].end : ws[b]?.start - 0.3 * (b - k); const t1 = b < ws.length ? ws[b].start : t0 + 0.3 * (k - a); const cnt = (b < ws.length ? b : ws.length) - (a + 1); const idx = k - (a + 1);
    ws[k].start = t0 + (t1 - t0) * idx / Math.max(1, cnt); ws[k].end = t0 + (t1 - t0) * (idx + 1) / Math.max(1, cnt); }
  l.start = ws[0].start; l.end = ws.at(-1).end; void first; void last;
  l.words = ws.map((w) => ({ w: w.w, start: +w.start.toFixed(3), end: +w.end.toFixed(3), p: 0.5 }));
}
const bad = lines.filter((l) => l.start == null); if (bad.length) console.log('unmatched lines:', bad.map((b) => b.text));
const good = lines.filter((l) => l.start != null);
// the echo "you" at 183.86 (the ASR word after the outro)
const echo = ECHO.map((w) => ({ w: w.w, start: w.start, end: w.end, p: 0.5 }));
if (echo.length) good.push({ i: good.length, section: 'tail', text: echo.map((e) => e.w).join(' '), start: echo[0].start, end: echo.at(-1).end, words: echo });
good.forEach((l, k) => { l.i = k; });
console.log('lines', good.length, 'of', lines.length, '| matched words', map.filter((x) => x >= 0).length, 'of', n, '| ASR', m);
const raw16 = execFileSync('ffmpeg', ['-v', 'error', '-i', fileURLToPath(new URL('song-original.mp3', dir)), '-af', 'highpass=f=200,lowpass=f=3500', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], { maxBuffer: 1 << 28 });
const y = new Float32Array(raw16.buffer.slice(raw16.byteOffset, raw16.byteOffset + raw16.length));
const N = Math.floor(y.length / 16000 * 60); const e = [];
for (let k = 0; k < N; k++) { const c = Math.floor(k / 60 * 16000); let s = 0, q = 0; for (let j = Math.max(0, c - 200); j < Math.min(y.length, c + 200); j++, q++) s += y[j] * y[j]; e.push(Math.sqrt(s / Math.max(1, q))); }
const sorted = [...e].sort((p, q) => p - q); const hi = sorted[Math.floor(N * 0.95)];
fs.writeFileSync(fileURLToPath(new URL('../../client/src/engine/better67-data.json', import.meta.url)), JSON.stringify({ duration: ASR.duration, lines: good, env60: e.map((v) => +(v / hi).toFixed(3)) }));
console.log('frames', N, 'p95', hi.toFixed(3));
for (const l of good) console.log(String(l.i).padStart(2), l.start.toFixed(2).padStart(7), l.end.toFixed(2).padStart(7), l.section.padEnd(16), l.text);
