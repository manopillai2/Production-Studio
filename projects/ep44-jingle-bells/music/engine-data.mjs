// Writes client/src/engine/jingle-data.json: lines, word times (gaps fixed as listed in PLAN-B) and the half-beat grid.
import fs from 'node:fs';
const T = JSON.parse(fs.readFileSync(new URL('timing.json', import.meta.url)));
const A = JSON.parse(fs.readFileSync(new URL('analysis.json', import.meta.url)));
const words = [];
for (const l of T.lines) {
  const text = l.text.toLowerCase().replace(/-/g, ' ').replace(/[^a-z' ]/g, '').split(/\s+/).filter(Boolean);
  const heard = l.words.filter((w) => w.end - w.start > 0.04 && w.start >= l.start - 0.4 && w.end <= l.end + 0.4);
  let list;
  if (heard.length === text.length) list = text.map((w, i) => ({ w, s: Math.max(l.start, heard[i].start), e: Math.min(l.end + 0.1, heard[i].end) }));
  else { // spread the line's words by their length over the sung line
    const n = text.reduce((a, w) => a + w.length + 1, 0); let t = l.start;
    list = text.map((w) => { const d = (l.end - l.start) * (w.length + 1) / n; const o = { w, s: t, e: t + d }; t += d; return o; });
  }
  for (const o of list) words.push({ line: l.i, w: o.w, s: +o.s.toFixed(3), e: +Math.max(o.s + 0.12, o.e).toFixed(3) });
}
// line 25: the transcriber put the words 0.4 s early; times re-read from the vocal-band loudness (voice enters at 98.1)
[[98.08, 98.4], [98.4, 98.98], [98.98, 99.22], [99.22, 99.95]].forEach(([s, e], k) => Object.assign(words.filter((w) => w.line === 25)[k], { s, e }));
fs.writeFileSync(new URL('../../../client/src/engine/jingle-data.json', import.meta.url), JSON.stringify({ duration: T.duration, lines: T.lines.map((l) => ({ i: l.i, s: l.start, e: l.end, section: l.section })), words, beats: A.beats }));
console.log('words', words.length, 'beats', A.beats.length, A.beats.slice(0, 6));
