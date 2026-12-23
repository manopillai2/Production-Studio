// PLAN: PLAN.md
// Ep 70 "Auld Lang Syne": shot compiler. Times, titles and cameras of all 49 shots are read from the locked plan table (section 5); OVER holds the measured lens corrections (see DEVIATIONS.md).
//   DRY=1 node direction.mjs   print and check only;   node direction.mjs   replace EPISODE 70's shots through the studio API (STUDIO_URL, default http://localhost:5173) and write shots.json
import fs from 'node:fs';
const B = process.env.STUDIO_URL || 'http://localhost:5173'; const EP = 70; const DUR = 187.52; const r3 = (x) => Math.round(x * 1000) / 1000;
export const SAMPLE = [1, 2, 11, 14, 15, 22, 29, 34, 43];
/** [from x,z,h, look x,z,h, fov] and optional to / look2 */
const OVER = { // the second line: cameras of preview v2 (PLAN-v2.md)
  1: { c: [-2.2, -0.7, 1.12, -0.85, -3.15, 0.92, 40] }, 6: { c: [0.68, -1.5, 0.80, 0.68, -3.64, 0.78, 26] }, 12: { c: [0.8, -0.2, 1.15, -0.75, -2.75, 0.88, 40] }, 16: { c: [1.5, -0.9, 1.0, -0.15, -2.75, 0.84, 38] }, 25: { c: [6.9, -1.5, 0.92, 6.0, -3.4, 0.88, 34] }, 26: { c: [4.2, -1.3, 0.72, 6.0, -3.3, 0.72, 40] }, 39: { c: [-1.0, -0.05, 0.86, -1.0, -1.95, 0.78, 28] }, 40: { c: [2.2, -0.7, 0.92, 0.55, -3.3, 0.76, 42] }, 41: { c: [2.0, -0.95, 0.95, 0.5, -3.15, 0.82, 40] }, 42: { c: [-1.6, -0.2, 0.95, 0.9, -2.95, 0.82, 44] }, 45: { c: [2.2, 0.2, 0.80, 1.28, -3.0, 1.0, 43], to: [2.02, -0.31, 0.80] }, 47: { c: [2.2, -1.9, 0.80, 2.2, -4.45, 0.66, 36] },
   2: { c: [1.25, -1.55, 0.95, 1.55, -5.0, 0.80, 40] },
  7: { c: [-1.75, -0.35, 0.98, 0.5, -3.5, 0.80, 40] }, 21: { c: [7.95, -1.95, 1.2, 7.8, -5.0, 1.0, 44] }, 30: { c: [10.9, 1.6, 0.80, 8.65, -0.84, 1.12, 52] }, 44: { c: [-1.0, -1.2, 0.98, -0.99, -2.62, 0.50, 32] },
  3: { c: [0.55, -0.95, 0.88, 0.6, -3.65, 0.80, 37] }, 13: { c: [-0.75, 0.35, 0.98, -0.85, -2.1, 0.84, 36] }, 23: { c: [6.1, -0.1, 1.02, 5.95, -3.4, 0.74, 42] }, 24: { c: [5.8, -0.7, 0.95, 5.8, -3.4, 0.76, 40] },  27: { c: [6.95, -0.95, 0.88, 6.45, -3.3, 0.74, 38] },
  38: { c: [-1.0, 0.35, 0.92, -1.0, -1.95, 0.82, 34] },  46: { c: [1.85, -7.3, 1.22, 1.8, -3.6, 0.84, 38] },  49: { c: [0.45, -8.0, 1.3, 1.55, -5.5, 0.92, 37] },
  4: { c: [1.95, -1.95, 1.05, 1.98, -4.5, 0.92, 40] }, 8: { c: [-1.0, -0.35, 0.74, -1.0, -2.7, 0.72, 36] },
  14: { c: [-1.46, -0.62, 0.80, -1.52, -2.18, 0.79, 31], to: [-1.47, -0.72, 0.80] }, 15: { c: [-0.10, -0.38, 0.95, -0.10, -2.95, 0.84, 40] },
  22: { c: [7.4, -2.75, 0.98, 7.42, -5.25, 0.98, 40] }, 34: { c: [1.75, -1.75, 0.98, 5.3, -2.12, 0.84, 44] },
};
const rows = fs.readFileSync(new URL('PLAN.md', import.meta.url), 'utf8').split(/\r?\n/).filter((l) => /^\| \d+ \| \d/.test(l)).map((l) => l.split('|').map((c) => c.trim()).slice(1, -1));
const S = rows.map((c) => { const n = +c[0]; const [a, b] = c[1].split('-').map(Number); const m = c.map((x) => x.match(/\((-?[\d.]+),(-?[\d.]+),([\d.]+)\)\s*->\s*\((-?[\d.]+),(-?[\d.]+),([\d.]+)\),?\s*(\d+)/)).find(Boolean); if (!m) throw new Error(`no camera in plan row ${n}`); return { n, a, b, title: c[2], cam: OVER[n]?.c || m.slice(1, 8).map(Number), o: OVER[n] || {} }; });
const light = { preset: 'day', cine: { hemi: { sky: '#DCE8FF', ground: '#A8B090', i: 0.95 }, sun: { color: '#FFFFFF', i: 2.1, pos: [-5, 9, 7] }, rim: { color: '#F4F8FF', i: 0.7 }, env: 0.35, bg: '#BFD8F4' }, grade: { exposure: 1.02, sat: 1.1, contrast: 1.04, temp: 0, shadows: '#000000', highlights: '#ffffff', vignette: 0.16, bloom: 0.34, threshold: 0.84 }, hq: { ao: 0.45, aoR: 0.3, env: false } };
const shots = S.map((s, i) => { const [x, z, h, lx, lz, lh, fov] = s.cam; const to = s.o.to || [x, z, h]; const toy = { from: [x, h, z].map(r3), look: [lx, lh, lz].map(r3), fov, to: [to[0], to[2], to[1]].map(r3), look2: [lx, lh, lz].map(r3), fov2: fov };
  return { title: `${s.n} ${s.title}`.slice(0, 90), sort_order: i, start_line: null, end_line: null, start_override: s.a, end_override: s.b, setting: { auld70: true, motionVersion: 'v2', motionKey: 'ep70-auld-lang-syne' }, actors: [], camera: { toy, dof: 0.6, transition: 'cut' }, lighting: light }; });
const bad = []; if (shots.length !== 49) bad.push(`${shots.length} shots, plan has 49`);
shots.forEach((s, i) => { if (s.end_override - s.start_override < 1.25) bad.push(`short ${s.title}`); if (i && Math.abs(s.start_override - shots[i - 1].end_override) > 1e-6) bad.push(`gap before ${s.title}`); });
if (shots[0].start_override !== 0 || Math.abs(shots.at(-1).end_override - DUR) > 0.03) bad.push('song not covered');
console.log(`${shots.length} shots, sample ${SAMPLE.reduce((q, n) => q + S[n - 1].b - S[n - 1].a, 0).toFixed(2)} s`); if (bad.length) { console.error('GATE FAILED:\n  ' + bad.join('\n  ')); process.exit(1); }
fs.writeFileSync(new URL('shots.json', import.meta.url), JSON.stringify(shots, null, 1)); if (process.env.DRY) process.exit(0);
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const ep = await call('GET', `/api/episodes/${EP}`); if (ep.id !== EP) throw new Error(`refusing: got episode ${ep.id}`);
for (const o of ep.scene_shots || []) { if (o.episode_id !== EP) throw new Error(`refusing to delete shot ${o.id}`); await call('DELETE', `/api/scene-shots/${o.id}`); }
for (const s of shots) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); if (c.episode_id != null && c.episode_id !== EP) throw new Error('created in the wrong episode'); await call('PUT', `/api/scene-shots/${c.id}`, s); }
const got = (await call('GET', `/api/episodes/${EP}`)).scene_shots; console.log('stored', got.length, 'shots | last ends', got.at(-1)?.end_override);
