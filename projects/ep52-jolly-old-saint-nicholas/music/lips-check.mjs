// Correlation of mouth openness (viseme_aa + jawOpen) with the vocal loudness envelope, per line.
import fs from 'node:fs';
import { mouthTrackVoice } from '../../../client/src/engine/Nick6Mouth.js';
const d = JSON.parse(fs.readFileSync(new URL('../../../client/src/engine/nick6-data.json', import.meta.url)));
const LEAD = Number(process.env.LEAD ?? 0.04);
const mouth = mouthTrackVoice(d.lines, d.env60, { gain: 1, lead: LEAD });
const corr = (a, b) => { const n = a.length, ma = a.reduce((s, x) => s + x, 0) / n, mb = b.reduce((s, x) => s + x, 0) / n; let sab = 0, sa = 0, sb = 0; for (let i = 0; i < n; i++) { sab += (a[i] - ma) * (b[i] - mb); sa += (a[i] - ma) ** 2; sb += (b[i] - mb) ** 2; } return sab / Math.sqrt(sa * sb || 1e-9); };
const rs = []; let bad = 0;
for (const l of d.lines) {
  const o = [], e = [];
  for (let t = l.start; t < l.end; t += 1 / 60) {
    const w = mouth(t); const v = w ? Object.entries(w).reduce((s, [k, x]) => s + (k === "jawOpen" ? 0 : x), 0) : 0;
    if (v > 0.6 + 1e-6 || (w?.jawOpen ?? 0) > 0.34 + 1e-6) bad++;
    o.push((w?.viseme_aa ?? 0) + (w?.jawOpen ?? 0)); e.push(d.env60[Math.round((t + LEAD * (process.env.RAW ? 0 : 1)) * 60)] ?? 0);
  }
  const c = corr(o, e); rs.push({ i: l.i, c });
  console.log(String(l.i).padStart(2), c.toFixed(2), l.text ?? '');
}
const s = rs.map((r) => r.c).sort((a, b) => a - b);
console.log(`median ${s[s.length >> 1].toFixed(2)}  worst ${s[0].toFixed(2)} (line ${rs.find((r) => r.c === s[0]).i})  limit violations ${bad}`);
