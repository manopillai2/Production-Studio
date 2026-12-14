// Lip-sync gate: mouth opening (jawOpen) against vocal loudness, per sung line; closed before 10.3 s and in the long breaks.
import fs from 'node:fs';
import { mouthTrackVoice } from '../../client/src/engine/Nick12Mouth.js';
const D = JSON.parse(fs.readFileSync('client/src/engine/joy1-data.json'));
const mouth = mouthTrackVoice(D.lines, D.env60, { gain: 1 });
const open = (t) => { const m = mouth(t); return m ? Math.max(m.jawOpen || 0, m.mouthFunnel || 0, m.mouthPucker || 0) : 0; };
const env = (t) => D.env60[Math.floor(t * 60)] || 0;
const out = []; let silentSung = 0, frames = 0;
for (const [i, l] of D.lines.entries()) {
  const a = [], b = []; for (let t = l.start; t < l.end; t += 1 / 30) { a.push(open(t)); b.push(env(t)); frames++; if (env(t) > 0.5 && open(t) < 0.08) silentSung++; }
  const n = (x) => { const m = x.reduce((s, v) => s + v, 0) / x.length; const sd = Math.hypot(...x.map((v) => v - m)) / Math.sqrt(x.length) || 1; return x.map((v) => (v - m) / sd); };
  const p = n(a), q = n(b); let c = 0; for (let k = 0; k < p.length; k++) c += p[k] * q[k]; c /= p.length;
  out.push({ line: i + 1, start: l.start, corr: +c.toFixed(2), mean: +(a.reduce((s, v) => s + v, 0) / a.length).toFixed(2) });
}
const c = out.map((o) => o.corr).sort((x, y) => x - y);
console.log('lines', out.length, 'corr median', c[c.length >> 1], 'min', c[0], 'under 0.5:', out.filter((o) => o.corr < 0.5).length);
console.log('mouth shut while voice is loud:', (100 * silentSung / frames).toFixed(1) + '% of sung frames');
console.log(out.slice(0, 8).map((o) => `${o.line}@${o.start}: ${o.corr}/${o.mean}`).join('  '));
