// Align the supplied lyric lines (with their tagged singer) to the transcribed words. usage: node align.mjs words.json timing.json
import fs from 'node:fs';
const T = 'Twinkle, jingle, here we go!|Little by little, watch it glow!|Clap your hands, one, two, three,|Shine, shine, little Christmas tree!';
const chorus = (w) => T.split('|').map((t) => [t, w]);
const L = [
  ["I'll stand our tree up straight and tall,", 'daddy'], ["I'll spread the branches, one and all.", 'mommy'], ["We'll hang the bows and ribbons red!", 'toddlers'], ['Baby peeks from the cradle bed.', 'mommy'],
  ...chorus('chorus'),
  ['Golden bells go ding, ding, ding!', 'toddler1'], ['Silver bells go ring, ring, ring!', 'toddler2'], ['Hang one high and hang one low,', 'mommy'], ['Hear them jingle as we go!', 'daddy'],
  ['A round red ball goes on the tree,', 'toddler1'], ['A little blue bow for you and me!', 'toddler2'], ['A candy cane with stripes of white,', 'mommy'], ['A snowflake sparkling in the light!', 'daddy'],
  ...chorus('chorus'),
  ["I'll switch the lights on, watch them glow!", 'daddy'], ['One, two, three, in a little row!', 'toddlers'], ['Red and yellow, green and blue!', 'toddlers'], ['Ooh! Ahh!', 'baby'], ['Baby claps and giggles too!', 'mommy'],
  ["Our tree looks lovely, don't you see?", 'mommy'], ["But something's missing from our tree!", 'mommy'], ['A golden star! We know, we know!', 'toddlers'], ['Come, little baby, up we go!', 'daddy'],
  ["Here's your star, hold it with care,", 'daddy'], ["I'll lift you up, we're almost there!", 'daddy'], ['Baby sets the star on top, so high!', 'mommy'], ['Yay!', 'baby'], ['It shines like stars up in the sky!', 'toddlers'],
  ['Come sit down, the tree is bright,', 'mommy'], ["Let's enjoy its lovely light.", 'daddy'], ["Baby smiles on Daddy's knee,", 'toddlers'], ['All together by the tree!', 'family'],
  ...chorus('family'), ['Little by little, watch it glow!', 'family'],
];
const [wf, of] = process.argv.slice(2);
const { words, duration } = JSON.parse(fs.readFileSync(wf, 'utf8'));
const norm = (w) => w.toLowerCase().replace(/[^a-z0-9]/g, '').replace(/^1$/, 'one').replace(/^2$/, 'two').replace(/^3$/, 'three');
const exp = []; L.forEach(([t], i) => t.split(/\s+/).map(norm).filter(Boolean).forEach((w) => exp.push({ w, line: i })));
const got = words.map((x) => ({ ...x, n: norm(x.w) })).filter((x) => x.n);
const sim = (a, b) => (a === b ? 3 : a.length > 3 && b.length > 3 && a.slice(0, 3) === b.slice(0, 3) ? 1.5 : -1);
const n = exp.length, m = got.length, S = [...Array(n + 1)].map(() => new Float32Array(m + 1)), D = [...Array(n + 1)].map(() => new Uint8Array(m + 1));
for (let i = 1; i <= n; i++) { S[i][0] = -i; D[i][0] = 1; }
for (let j = 1; j <= m; j++) { S[0][j] = -j; D[0][j] = 2; }
for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) { const a = S[i - 1][j - 1] + sim(exp[i - 1].w, got[j - 1].n), u = S[i - 1][j] - 1, l = S[i][j - 1] - 1; if (a >= u && a >= l) S[i][j] = a; else if (u >= l) { S[i][j] = u; D[i][j] = 1; } else { S[i][j] = l; D[i][j] = 2; } }
const match = Array(n).fill(null);
for (let i = n, j = m; i > 0 || j > 0;) { if (i > 0 && j > 0 && D[i][j] === 0) { if (sim(exp[i - 1].w, got[j - 1].n) > 0) match[i - 1] = got[j - 1]; i--; j--; } else if (i > 0 && (D[i][j] === 1 || j === 0)) i--; else j--; }
const lines = L.map(([text, who], i) => { const ks = exp.map((e, k) => (e.line === i ? k : -1)).filter((k) => k >= 0); const ws = ks.map((k) => match[k]).filter(Boolean); return { i, text, who, matched: ws.length, total: ks.length, start: ws[0]?.start ?? null, end: ws.at(-1)?.end ?? null, words: ks.map((k) => ({ w: exp[k].w, start: match[k]?.start ?? null, end: match[k]?.end ?? null })) }; });
fs.writeFileSync(of, JSON.stringify({ duration, lines }, null, 1));
for (const l of lines) console.log(l.i + 1, l.start, l.end, `${l.matched}/${l.total}`, l.text);
