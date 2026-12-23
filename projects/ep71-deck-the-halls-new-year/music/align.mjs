// The user's lyric words on the measured word times (faster-whisper medium.en). Times are recognition times; a word the recogniser missed is spread inside its line.
import fs from 'node:fs';
const here = new URL('./', import.meta.url);
const W = JSON.parse(fs.readFileSync(new URL('words-medium.json', here))).words.filter((w) => w.start < 136 && w.end > w.start);
const L = fs.readFileSync(new URL('../LYRICS.txt', here), 'utf8').split(/\r?\n/).filter(Boolean);
const starts = [8.28, 13.5, 17.44, 21.96, 26.3, 30.7, 35.12, 39.5, 56.6, 61.7, 65.62, 70.16, 74.46, 78.84, 83.44, 87.66, 100.44, 105.04, 109.26, 113.82, 117.84, 122.38, 126.78, 130.9];
const ends = [13.2, 17.44, 21.92, 26.3, 30.7, 35.12, 39.5, 44.22, 61.7, 65.62, 70.16, 74.46, 78.53, 83.44, 87.66, 92.52, 105.04, 109.26, 113.82, 117.84, 121.76, 126.78, 130.9, 135.56];
let sec = '', i = 0; const lines = [];
for (const l of L) { if (l[0] === '[') { sec = l.slice(1, -1); continue; }
  const [a, b] = [starts[i], ends[i]]; const txt = l.split(/\s+/); const got = W.filter((w) => w.start >= a - 0.02 && w.start < b - 0.01);
  let words, exact = got.length === txt.length;
  if (exact) words = txt.map((w, k) => ({ w, start: got[k].start, end: got[k].end }));
  else { const on = [...got.map((g) => g.start), b]; words = txt.map((w, k) => { const at = (x) => { const p = (x / txt.length) * (on.length - 1); const q = Math.min(on.length - 2, Math.floor(p)); return +(on[q] + (on[q + 1] - on[q]) * (p - q)).toFixed(3); }; return { w, start: at(k), end: at(k + 1) }; }); }
  lines.push({ section: sec, text: l, kind: /^Fa la/.test(l) ? 'refrain' : 'verse', start: a, end: b, exact, words }); i++; }
fs.writeFileSync(new URL('words.json', here), JSON.stringify({ duration: 140.76, lines }, null, 1));
for (const l of lines) console.log(l.start, l.end, l.exact ? 'ok ' : 'interp', l.text);
