// PLAN: PLAN.md
// SCAFFOLD: ep69 technical only
// Ep 71 shot compiler. Times and titles of all 54 shots come from the plan's table; LENS holds the directed cameras (the sample's nine first; the others keep the plan's lens until the full build).
import fs from 'node:fs';
const B = process.env.STUDIO_URL || 'http://localhost:5175', EP = 71, DUR = 140.76; const here = (f) => new URL(f, import.meta.url);
const LINES = JSON.parse(fs.readFileSync(here('../../client/src/engine/deck71-data.json'), 'utf8')).lines;
const LENS = { // from, look, fov, { to, look2, fov2 }
  1: [[1.2, 0.85, -2.6], [0.1, 0.85, -6.6], 40], 4: [[-2.2, 1.05, -2.6], [-2.2, 0.95, -6.0], 42], 5: [[-1.4, 0.85, -3.4], [-3.4, 0.76, -6.0], 28, { to: [-1.5, 0.85, -3.5] }],
  27: [[-2.0, 1.0, -2.6], [-4.1, 0.85, -4.7], 34], 37: [[-0.4, 0.8, -1.1], [-1.1, 0.5, -4.0], 30], 39: [[-1.6, 1.25, -0.9], [-1.8, 1.25, -5.5], 40],
  46: [[0.45, 0.95, -11.4], [0.45, 0.6, -7.8], 36], 49: [[-2.0, 1.1, -13.4], [0.95, 1.0, -9.8], 40, { to: [-2.2, 1.1, -14.2], look2: [0.95, 1.0, -10.4] }], 53: [[2.6, 1.0, -14.9], [0.3, 0.85, -10.8], 36, { to: [2.45, 1.0, -14.6] }],
  // the full build (shots around the approved nine)
  2: [[-1.5, 1.15, -0.9], [-1.55, 0.9, -5.8], 46, { to: [-1.6, 1.12, -1.2] }], 3: [[-2.2, 1.0, -2.3], [-2.2, 0.85, -6.0], 42], 6: [[-1.9, 1.0, -2.3], [-1.9, 0.8, -5.4], 42], 7: [[-3.45, 0.75, -2.3], [-2.25, 0.5, -4.9], 30],
  8: [[-1.4, 0.9, -1.7], [-1.6, 0.68, -5.2], 40, { look2: [-1.45, 0.68, -5.2] }], 9: [[-2.3, 1.0, -1.7], [-4.45, 0.84, -4.15], 35], 10: [[1.0, 1.0, -0.9], [0.8, 0.65, -4.9], 44], 11: [[1.2, 0.95, -1.4], [1.2, 0.72, -4.9], 38], 12: [[1.35, 0.95, -1.7], [1.35, 0.8, -4.9], 38, { to: [1.35, 0.95, -1.85] }], 13: [[0.5, 0.85, -1.75], [0.85, 0.7, -4.9], 37], 14: [[1.2, 1.0, -0.9], [1.2, 0.7, -4.9], 40],
  15: [[-1.3, 1.0, -2.5], [1.15, 0.7, -5.75], 42], 16: [[0.95, 1.05, -2.1], [0.95, 0.8, -6.1], 37], 17: [[2.3, 0.9, -2.8], [1.05, 0.76, -6.2], 32], 18: [[0.7, 1.0, -2.2], [0.85, 0.7, -6.1], 40], 19: [[0.0, 1.5, 0.6], [-0.5, 1.35, -6.5], 48, { to: [0.35, 1.25, -1.7], look2: [0.45, 1.28, -6.5] }],
  20: [[2.55, 0.9, -3.3], [2.55, 0.92, -7.0], 34], 21: [[-1.2, 1.05, -0.8], [-1.3, 0.75, -5.4], 46], 22: [[-1.8, 1.0, -1.9], [-1.95, 0.7, -5.6], 40], 23: [[-3.3, 0.9, -4.15], [-1.2, 0.72, -5.38], 34], 24: [[-1.9, 1.0, -1.9], [-1.9, 0.72, -5.7], 42], 25: [[-2.65, 0.85, -2.9], [-1.65, 0.58, -5.9], 36], 26: [[-1.85, 1.0, -1.9], [-1.85, 0.72, -5.2], 40],
  28: [[-1.6, 1.0, -1.7], [-2.75, 0.75, -5.0], 38], 29: [[-2.2, 1.05, -1.3], [-3.15, 0.75, -4.9], 42], 30: [[-2.5, 0.65, -1.6], [-4.05, 0.62, -4.1], 34], 31: [[-1.6, 1.05, 0.7], [-2.4, 0.7, -3.9], 42], 32: [[-2.2, 1.0, 0.7], [-2.2, 0.68, -3.0], 38], 33: [[-2.3, 1.0, -1.7], [-4.45, 0.78, -4.1], 34],
  34: [[-1.15, 1.0, -0.7], [-1.25, 0.55, -4.1], 38], 35: [[-0.5, 1.05, -1.25], [-1.12, 0.5, -4.1], 33], 36: [[-0.45, 1.0, -0.8], [-1.12, 0.62, -4.1], 38], 38: [[-3.1, 1.25, -0.9], [-1.65, 1.05, -5.6], 44],
  40: [[0.45, 1.35, -7.95], [0.45, 1.79, -9.7], 48], 41: [[2.5, 0.95, -2.3], [1.05, 0.80, -6.26], 30.5], 42: [[0.45, 0.98, -9.7], [0.45, 0.85, -6.3], 34], 43: [[0.45, 0.95, -9.6], [0.45, 0.82, -6.3], 31], 44: [[1.15, 1.0, -11.3], [0.45, 0.85, -7.3], 36], 45: [[0.45, 1.35, -7.95], [0.45, 1.79, -9.7], 48],
  47: [[-0.15, 0.95, -11.9], [0.4, 0.6, -8.0], 40], 48: [[0.3, 0.8, -12.6], [0.08, 0.74, -8.5], 34, { to: [0.3, 0.8, -13.0] }], 50: [[-1.9, 1.0, -14.9], [0.35, 0.8, -10.9], 38], 51: [[2.0, 0.95, -14.0], [0.8, 0.85, -10.85], 31], 52: [[-4.3, 1.15, -14.2], [0.6, 0.95, -10.85], 42], 54: [[2.45, 1.0, -14.6], [0.3, 0.85, -10.8], 36, { to: [2.9, 1.2, -15.9], look2: [-0.3, 1.0, -10.8], fov2: 41 }] };
const rows = fs.readFileSync(here('PLAN.md'), 'utf8').split('\n').map((l) => /^\| *(\d+) *\| *([\d.]+) ?- ?([\d.]+) *\| *([^|]*)\|(.*)$/.exec(l)).filter(Boolean).map((m) => ({ n: +m[1], a: +m[2], b: +m[3], title: m[4].trim(), rest: m[5] }));
const num = (s) => s.split(',').map(Number);
const shots = rows.map((r, i) => { const L = /L\(([-\d., ]+)\)/.exec(r.rest), T = /(?:to|look(?:ing)? at) T\(([-\d., ]+)\)/.exec(r.rest), F = /fov (\d+)/.exec(r.rest); const D = LENS[r.n]; const from = D?.[0] || (L ? num(L[1]) : [-2.2, 1.0, -2.4]), look = D?.[1] || (T ? num(T[1]) : [from[0], 0.8, from[2] - 3]), fov = D?.[2] || +(F?.[1] || 40), mv = D?.[3] || {};
  const a = i ? rows[i - 1].b : 0, b = i === rows.length - 1 ? DUR : r.b; const li = Math.max(0, LINES.findLastIndex((l) => l.start <= a + 0.05)), lj = Math.max(li, LINES.findLastIndex((l) => l.start < b - 0.05));
  return { title: `${r.n} ${{ 40: 'Midnight outside: the moon goes', 41: 'The Happy New Year card' }[r.n] || r.title}`.slice(0, 90), line_from: li, line_to: lj, start_override: a, end_override: b, setting: { deck71: true, motionVersion: 'v2', motionKey: 'ep71-deck-the-halls-new-year' }, actors: [], camera: { toy: { from, look, fov, to: mv.to || from, look2: mv.look2 || look, fov2: mv.fov2 || fov }, dof: 0.6, transition: 'cut' }, lighting: { preset: 'day', hq: { ao: 0.45, aoR: 0.3, env: false } } }; });
if (shots.length !== 54) throw new Error(`plan rows: ${shots.length}`); for (const s of shots) if (s.end_override - s.start_override < 1) throw new Error('short ' + s.title);
 if (process.env.DRY) { fs.writeFileSync(here("shots.json"), JSON.stringify(shots, null, 1)); process.exit(0); }
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const ep = await call('GET', `/api/episodes/${EP}`); if (ep.id !== EP) throw new Error('wrong episode');
for (const o of ep.scene_shots || []) { if (o.episode_id !== EP) throw new Error('refusing'); await call('DELETE', `/api/scene-shots/${o.id}`); }
for (const s of shots) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); await call('PUT', `/api/scene-shots/${c.id}`, s); }
fs.writeFileSync(here('shots.json'), JSON.stringify(shots, null, 1)); console.log('stored', (await call('GET', `/api/episodes/${EP}`)).scene_shots.length);
