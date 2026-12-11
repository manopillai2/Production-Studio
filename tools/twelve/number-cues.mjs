// Counting-badge cues for ep 51 (Twelve Days): every number word the singer says -> [t0, t1, n]. usage:
//   node tools/twelve/number-cues.mjs            print the cues
//   STUDIO_URL=http://localhost:5193 node tools/twelve/number-cues.mjs --put 51   write look.number_cues to the episode
import fs from 'node:fs';
const T = JSON.parse(fs.readFileSync(new URL('../../projects/ep51-twelve-days/music/timing.json', import.meta.url), 'utf8'));
const NUM = { first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8, ninth: 9, tenth: 10, eleventh: 11, twelfth: 12, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, partridge: 1 };
const hits = [];
for (const l of T.lines) for (const w of l.words || []) { const n = NUM[String(w.w).toLowerCase().replace(/[^a-z]/g, '')]; if (n) hits.push({ t0: w.start - 0.03, t1: Math.max(w.end, w.start + 0.6) + 0.85, n }); }
// the song never sings "twelve drummers": show 12 while the drummers arrive (before "Eleven pipers" at 254.76)
hits.push({ t0: 252.6, t1: 254.45, n: 12 });
// verse 6: the recognizer missed 'sixth' and 'six' (timing.json has estimated line times 73.5 and 79.0): the singer still says them
hits.push({ t0: 74.27, t1: 75.95, n: 6 }, { t0: 78.97, t1: 80.7, n: 6 });
hits.sort((a, b) => a.t0 - b.t0);
for (let i = 0; i < hits.length - 1; i++) hits[i].t1 = Math.min(hits[i].t1, hits[i + 1].t0 - 0.05);
const cues = hits.map((h) => [+h.t0.toFixed(2), +h.t1.toFixed(2), h.n]);
const i = process.argv.indexOf('--put');
if (i < 0) { console.log(JSON.stringify(cues)); console.error(cues.length + ' cues; shortest ' + Math.min(...cues.map((c) => c[1] - c[0])).toFixed(2) + ' s'); }
else {
  const ep = process.argv[i + 1], B = process.env.STUDIO_URL || 'http://localhost:5175';
  const r = await fetch(`${B}/api/episodes/${ep}/look`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ number_cues: cues }) });
  const j = await r.json(); console.log(r.status, (j.number_cues || []).length, 'cues stored on', B);
}
