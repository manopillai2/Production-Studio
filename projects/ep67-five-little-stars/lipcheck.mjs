// Ep 67 numeric lip-sync check (FACE-02, no browser): the sung mouth (Stars67Face.buildMouth) against the vocal loudness envelope, per sung line.
// Gate of check-lipsync.js: correlation >= 0.5 and |lag| <= 0.06 s per line; mouth closed (< 0.08) 0.15 s before a line starts and after it ends; nothing in the instrumental parts.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { pathToFileURL, fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'); const eng = path.join(root, 'client/src/engine');
const dataFile = path.join(eng, 'stars67-data.json'); const DATA = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
let src = fs.readFileSync(path.join(eng, 'Stars67Face.js'), 'utf8').replace("import DATA from './stars67-data.json';", `import fs from 'node:fs'; const DATA = JSON.parse(fs.readFileSync(${JSON.stringify(dataFile)}, 'utf8'));`)
  .replace("from './Nick12Mouth.js'", `from ${JSON.stringify(pathToFileURL(path.join(eng, 'Nick12Mouth.js')).href)}`).replace("from './motion/v1/Face.js'", `from ${JSON.stringify(pathToFileURL(path.join(eng, 'motion/v1/Face.js')).href)}`);
const tmp = path.join(os.tmpdir(), `stars67-face-${process.pid}.mjs`); fs.writeFileSync(tmp, src);
const { buildMouth, singers } = await import(pathToFileURL(tmp).href); fs.rmSync(tmp);
const mouth = buildMouth(); const open = (t) => { const m = mouth(t); return m ? Math.max(0, ...Object.values(m)) : 0; };
const env = DATA.env60; const bad = []; let n = 0;
const corr = (a, b) => { const ma = a.reduce((x, y) => x + y, 0) / a.length, mb = b.reduce((x, y) => x + y, 0) / b.length; let sab = 0, saa = 0, sbb = 0; for (let i = 0; i < a.length; i++) { sab += (a[i] - ma) * (b[i] - mb); saa += (a[i] - ma) ** 2; sbb += (b[i] - mb) ** 2; } return sab / Math.sqrt(saa * sbb + 1e-9); };
for (const l of DATA.lines) {
  const t0 = l.start, t1 = l.end; const ts = []; for (let t = t0; t < t1; t += 1 / 60) ts.push(t);
  const e = (t) => env[Math.max(0, Math.min(env.length - 1, Math.round(t * 60)))];
  let best = { c: -2, lag: 0 }; for (let lag = -0.06; lag <= 0.0601; lag += 1 / 60) { const c = corr(ts.map((t) => open(t)), ts.map((t) => e(t + lag))); if (c > best.c) best = { c, lag }; }
  const before = open(t0 - 0.15), after = open(t1 + 0.15); n++;
  if (best.c < 0.5 || before >= 0.08 || after >= 0.08) bad.push(`line ${l.i} "${l.text.slice(0, 30)}": corr ${best.c.toFixed(2)} lag ${best.lag.toFixed(2)} closed-before ${before.toFixed(2)} after ${after.toFixed(2)}`);
}
let gap = 0; for (const [a, b] of [[0, 11.3], [23.9, 26.3], [74.2, 76.9], [107.2, 108.5], [126.8, 131.8], [168.4, 171.2], [197.4, 205.3]]) for (let t = a; t < b; t += 1 / 24) gap = Math.max(gap, open(t));
console.log(`${n} lines, ${bad.length} to look at; widest mouth in the instrumental parts ${gap.toFixed(2)}`); for (const b of bad) console.log(b);
console.log('singers at 5 s', singers(5).join(',') || '(none)', '| 30 s', singers(30).join(','), '| 41 s', singers(41).join(','));
process.exit(bad.length || gap > 0.05 ? 1 : 0);
