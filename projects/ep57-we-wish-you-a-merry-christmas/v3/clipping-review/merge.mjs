// hits.json -> ranges.json: one row per (who, what) and continuous time range inside one shot (gap <= 0.35 s).   node merge.mjs <dir>
import fs from 'node:fs';
const DIR = process.argv[2]; const hits = JSON.parse(fs.readFileSync(`${DIR}/hits.json`));
const label = (h) => {
  if (!h.b.startsWith('set piece')) return h.b;
  const [x, , z] = h.b.match(/at \(([^)]*)\)/)[1].split(',').map(Number); const near = (a, c, r) => Math.hypot(x - a, z - c) < r;
  if (near(-1.1, 3.4, 0.9)) return 'bench'; if (near(-4.9, -0.3, 0.45)) return "Bea's gate post / lantern / wreath"; if (near(-4.9, 0.7, 0.3)) return 'gate hinge post';
  if (near(-0.75, -9.0, 0.2) || near(-0.3, -8.3, 0.2) || near(-2.55, -7.95, 0.2) || near(-2.95, -3.1, 0.2) || near(-4.66, -2.7, 0.2)) return `candy cane (${x}, ${z})`;
  if (near(-5.4, 0.4, 0.2) && /d9d3e8/.test(h.b)) return "Bea's doorstep"; if (near(-6.4, -4.9, 0.2) && /d9d3e8/.test(h.b)) return "Mr Ono's doorstep";
  if (near(0, -14, 0.2)) return 'kitchen back fence/wall'; if (near(-4.7, -5.1, 0.2) || near(-5.5, -5.1, 0.2)) return "Mr Ono's porch post/lamp";
  if (near(-5.6, 0.2, 0.3) || near(-5.6, 0.6, 0.3) || near(-5.6, -0.2, 0.3) || near(-5.5, -0.1, 0.2) || near(-7.2, 0.2, 0.3)) return "Bea's cottage front";
  return h.b;
};
const rows = new Map();
for (const h of hits) {
  h.b = label(h);
  const key = [h.shot, h.kind, h.a, h.b].join('|'); const list = rows.get(key) || rows.set(key, []).get(key);
  let r = list.at(-1);
  if (!r || h.t - r.to > 0.35) list.push((r = { shot: h.shot, kind: h.kind, a: h.a, b: h.b, from: h.t, to: h.t, cm: 0, at: h.t, p: h.p, parts: {}, n: 0, frames: 0 }));
  if (h.t !== r.last) { r.frames++; r.last = h.t; }
  r.to = h.t; r.n = Math.max(r.n, h.n); r.parts[h.parts] = Math.max(r.parts[h.parts] || 0, h.cm);
  if (h.cm > r.cm) { r.cm = h.cm; r.at = h.t; r.p = h.p; r.main = h.parts; }
}
const out = [...rows.values()].flat().map(({ last, ...r }) => r).sort((a, b) => b.cm - a.cm);
out.forEach((r, i) => { r.id = i; });
fs.writeFileSync(`${DIR}/ranges.json`, JSON.stringify(out));
console.log('ranges', out.length);
