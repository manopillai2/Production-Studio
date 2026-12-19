// Aligns LYRICS.txt words to music/words.json (whisper word times) by order. Writes music/timing.json (line start/end).
import fs from 'node:fs';
const here = new URL('./', import.meta.url);
const lyr = fs.readFileSync(new URL('../LYRICS.txt', here), 'utf8').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
const segs = JSON.parse(fs.readFileSync(new URL('words.json', here)));
const W = segs.flatMap(s => s.words.map(w => ({ t: w.w.trim().replace(/^-/, '').replace(/[,.!?]/g, ''), s: w.s, e: w.e })));
// Whisper missed the four 'woof' words (dog verse): estimated at the times the directors noted (about 159.6 and 161.3 s).
const fix = [{t:'woof',s:159.52,e:159.9,at:'by'},{t:'woof',s:159.95,e:160.4,at:'by'},{t:'woof',s:161.3,e:161.7,at:'by2'},{t:'woof',s:161.75,e:162.2,at:'by2'}];
for (const f of fix) { const i = W.findIndex(w => w.s >= f.s - 0.001 && w.s > 159.4); W.splice(i, 0, { t: f.t, s: f.s, e: f.e, est: true }); }
const sections = []; let cur = null;
for (const l of lyr) { if (l.startsWith('[')) { cur = { label: l.slice(1, -1), lines: [] }; sections.push(cur); } else cur.lines.push({ text: l, toks: l.split(/[\s-]+/).filter(Boolean) }); }
const total = sections.reduce((a, s) => a + s.lines.reduce((b, l) => b + l.toks.length, 0), 0);
console.log('lyric tokens', total, 'whisper tokens', W.length);
let k = 0; const out = [];
for (const s of sections) { const o = { label: s.label, lines: [] }; for (const l of s.lines) { const a = W[k], b = W[k + l.toks.length - 1]; o.lines.push({ text: l.text, start: a?.s, end: b?.e, heard: W.slice(k, k + l.toks.length).map(x => x.t).join(' ') }); k += l.toks.length; } out.push(o); }
fs.writeFileSync(new URL('timing.json', here), JSON.stringify({ song: 'Old McDonald had a farm.mp3', duration: 208.32, bpm: 150, beat_s: 0.4, method: 'faster-whisper small word times aligned by token order to LYRICS.txt', sections: out }, null, 1));
for (const s of out) for (const l of s.lines) console.log(String(l.start).padStart(7), String(l.end).padStart(7), l.text.padEnd(34), '|', l.heard);
