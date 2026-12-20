// Ep 66 "Silent Night" shot compiler (lead). Shots 1-22 from SHOTS-S1.md, 101-105 from SHOTS-S2.md,
// 106-117 recomputed from the EAST after the lead ruling on the Act 4 marks (BUILD-CONTRACT.md).
//   DRY=1 node direction.mjs    print the table and run the gates, store nothing
//   node direction.mjs          replace EPISODE 66's shots through the studio API, write shots.json
import fs from 'node:fs';
const B = process.env.STUDIO_URL || 'http://localhost:5200'; const EP = 66; const DUR = 149.92;
const r3 = (x) => Math.round(x * 1000) / 1000;
const LINES = [12.32, 18.02, 24.02, 29.94, 36.08, 42.2, 51.54, 57.58, 63.3, 69.18, 75.18, 81.2, 106.74, 112.42, 118.28, 124.18, 131.14, 135.44];
const g = (x, y) => +(x + y).toFixed(3); // ground + offset on the path
// [n, start, end, title, from, look, fov, move {to, look2, fov2}, dof]
const S = [
  [1, 0, 2.9, 'Glory on the Star Stone', [-0.75, 0.62, 0.16], [3.2, 1.3, 1.6], 46, null, 0.6],
  [2, 2.9, 8.2, 'Doves; Joseph lifts the lantern', [4.6, 1.25, -0.6], [-2.0, 1.45, -0.9], 44, null, 0.4],
  [3, 8.2, 12.32, 'Lantern on the hook', [3.8, 1.45, -4.6], [1.0, 1.3, -1.8], 44, null, 0.4],
  [4, 12.32, 18.02, 'Silent night: Glory sings', [1.08, 1.02, -0.52], [3.2, 1.02, 1.6], 44, { to: [1.165, 1.02, -0.435] }, 1.0],
  [5, 18.02, 24.02, 'Glory walks into the light', [-2.02, 0.95, 1.93], [1.54, 1.05, 0.11], 48, null, 0.7],
  [6, 24.02, 27.2, 'Glory sees them', [-1.0, 1.05, -1.6], [0.8, 1.04, 0.9], 44, null, 1.0],
  [7, 27.2, 29.94, 'Mary welcomes', [-0.6, 1.1, 2.2], [-3.04, 1.02, 0.29], 40, null, 0.8],
  [8, 29.94, 32.62, 'Baby eyes flutter', [0.13, 0.95, 1.23], [-2.56, 0.93, 0.14], 20, null, 1.3],
  [9, 32.62, 36.08, 'Glory leans in, coo and smile', [-1.26, 1.0, 2.37], [-2.05, 0.98, -0.4], 44, null, 0.7],
  [10, 36.08, 42.2, 'Yawn and sleep', [-0.7, 0.75, 2.4], [-1.9, 0.95, -0.57], 46, { to: [-0.732, 0.754, 2.322] }, 0.6],
  [11, 42.2, 44.12, 'Sleep smile', [-0.33, 0.8, 1.83], [-2.65, 0.95, 0.08], 20, null, 1.3],
  [12, 44.12, 48.44, 'All settle, Glory rises', [-1.2, 1.85, 2.4], [-2.05, 0.9, -0.55], 44, null, 0.5],
  [13, 48.44, 51.54, 'Tiptoe out, look back', [3.2, 1.1, 0.4], [-1.5, 1.0, -0.9], 46, null, 0.5],
  [14, 51.54, 57.58, 'Glory comes to the camp', [18.0, 4.2, -17.6], [14.27, 3.7, -22.3], 50, null, 0.4],
  [15, 57.58, 59.3, 'Shepherds wake', [12.2, 3.8, -19.3], [13.6, 3.75, -22.6], 46, null, 0.8],
  [16, 59.3, 63.3, 'Wings open: the sight', [14.2, 5.0, -25.4], [13.9, 4.4, -19.7], 44, null, 0.4],
  [17, 63.3, 66.82, 'Glories stream', [16.6, 4.9, -25.6], [14.6, 4.56, -19.43], 30, null, 0.8],
  [18, 66.82, 69.18, 'All look to heaven', [11.75, 3.3, -18.75], [12.99, 4.3, -22.55], 40, null, 0.6],
  [19, 69.18, 75.18, 'The host on the ridge', [8.4, 4.8, -20.8], [22.3, 5.78, -22.51], 40, null, 0.3],
  [20, 75.18, 77.58, 'Christ the Saviour: she points', [10.75, 3.6, -19.14], [14.8, 4.04, -22.08], 44, null, 0.6],
  [21, 77.58, 80.1, 'The star over the shelter', [12.0, 3.9, -18.6], [4.69, 4.6, -11.78], 50, null, 0],
  [22, 80.1, 86.04, 'Born: they make ready', [11.13, 4.1, -18.1], [13.85, 4.19, -22.29], 44, null, 0.5],
  [101, 86.04, 91.0, 'They set off', [8.9, 3.55, -17.0], [14.0, 4.0, -21.0], 40, { to: [8.4, 3.35, -16.1] }, 0.4],
  [102, 91.0, 94.1, 'Walking down', [3.85, g(1.4, 0.9), -10.8], [7.3, 2.6, -13.0], 30, { to: [3.95, 2.3, -11.1], look2: [6.9, 2.5, -12.3] }, 0.7],
  [103, 94.1, 99.0, 'Teo yawns on the path', [4.2, 1.15, -3.6], [5.0, 1.6, -7.8], 30, { to: [4.1, 1.65, -3.5] }, 0.6],
  [104, 99.0, 103.0, 'Joseph sees them coming', [3.6, 1.4, -1.1], [-0.6, 1.85, 0.5], 46, null, 0.3],
  [105, 103.0, 106.74, 'Come in', [-2.4, 1.05, 2.3], [1.2, 1.15, 0.2], 38, null, 0.4],
  [106, 106.74, 112.42, 'Teo tiptoes in', [1.5, 1.75, 0.7], [-2.7, 0.8, 0.35], 34, { to: [1.3, 1.73, 0.68] }, 0.4],
  [107, 112.42, 118.28, 'Baby opens his eyes', [0.75, 1.7, 0.6], [-2.3, 0.75, 0.2], 28, { to: [0.6, 1.66, 0.58] }, 0.9],
  [108, 118.28, 120.78, 'Shepherds see him', [0.6, 1.35, 1.4], [-2.7, 0.95, 0.9], 26, null, 0.9],
  [109, 120.78, 124.18, 'First smile', [0.75, 1.65, 0.75], [-2.05, 0.52, 0.45], 17, { to: [0.63, 1.6, 0.73] }, 1.2],
  [110, 124.18, 126.18, 'Teo points to the sky', [1.4, 1.1, 1.1], [-2.7, 0.95, 0.6], 34, null, 0.5],
  [111, 126.18, 129.18, 'The dawn', [-1.2, 1.0, 1.9], [3.0, 1.5, 1.6], 34, null, 0],
  [112, 129.18, 133.14, 'Ama gives the fleece', [0.85, 1.7, 1.0], [-2.5, 0.7, 0.65], 28, null, 0.8],
  [113, 133.14, 135.44, 'Mary thanks her', [0.9, 1.6, 0.1], [-2.6, 0.85, 0.25], 28, null, 0.9],
  [114, 135.44, 137.14, 'Glory opens her wings', [1.55, 1.55, 0.6], [-2.75, 0.95, 0.5], 36, null, 0.5],
  [115, 137.14, 142.5, 'All together', [1.2, 1.7, 0.6], [-2.7, 0.85, 0.45], 36, { to: [1.55, 1.82, 0.7] }, 0.4],
  [116, 142.5, 145.5, 'Teo leans on Grandpa', [0.7, 1.35, 1.7], [-2.8, 0.75, 1.4], 28, null, 0.9],
  [117, 145.5, DUR, 'Sleep', [0.75, 1.65, 0.75], [-2.05, 0.52, 0.45], 18, { to: [1.5, 2.0, 1.0], look2: [-2.4, 0.8, 0.5], fov2: 30 }, 0.7],
];
// base light per act (PLAN-C); the stage lays lightingAt(t) from Silent66Lights over it
const P = (hi, si, bg, vig, bloom, th) => ({ preset: 'day', cine: { hemi: { sky: '#E6EBFF', ground: '#D2CEE0', i: hi }, sun: { color: '#F4F6FF', i: si, pos: [0.3, 0.45, 0.8] }, rim: { color: '#E4EAFF', i: 1.0 }, env: 0.3, bg }, grade: { exposure: 1.02, sat: 1.12, contrast: 1.04, temp: 0, shadows: '#000000', highlights: '#ffffff', vignette: vig, bloom, threshold: th } });
const NIGHT = P(0.52, 1.35, '#4252B4', 0.2, 0.18, 0.9);
const DAWN = P(0.68, 1.35, '#6A7AD4', 0.16, 0.14, 0.92);
const shots = S.map(([n, a, b, title, from, look, fov, mv, dof]) => {
  let li = LINES.findLastIndex((s) => s <= a + 0.05); if (li < 0) li = 0;
  let lj = LINES.findLastIndex((s) => s < b - 0.05); if (lj < li) lj = li;
  const toy = { from, look, fov, ...(mv && { to: mv.to || from, look2: mv.look2 || look, fov2: mv.fov2 || fov }) };
  const close = fov <= 30 || a >= 106.74;
  return { title: `${n} ${title}`, line_from: li, line_to: lj, start_override: r3(a), end_override: r3(b),
    setting: { silent66: true, motionVersion: 'v2', motionKey: 'ep66-silent-night' }, actors: [],
    camera: { toy, ...(dof && { dof }), transition: 'cut' },
    lighting: { ...(a >= 124.18 ? DAWN : NIGHT), hq: close ? { ao: 0.35, aoR: 0.2, env: false } : { ao: 0.5, aoR: 0.45, env: false } } };
});
const bad = [];
shots.forEach((s, i) => {
  const d = s.end_override - s.start_override; if (d < 1.69) bad.push(`short ${s.title} ${d.toFixed(2)}`);
  if (i && Math.abs(s.start_override - shots[i - 1].end_override) > 1e-6) bad.push(`gap before ${s.title}`);
});
if (shots[0].start_override !== 0 || Math.abs(shots.at(-1).end_override - DUR) > 0.01) bad.push('song not covered');
console.log(shots.map((s) => `${s.title.padEnd(40)} ${s.start_override.toFixed(2).padStart(7)}-${s.end_override.toFixed(2).padStart(7)} lines ${s.line_from}-${s.line_to}`).join('\n'));
console.log(`${shots.length} shots`); if (bad.length) { console.error('GATE FAILED:\n  ' + bad.join('\n  ')); process.exit(1); }
if (process.env.DRY) process.exit(0);
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const ep = await call('GET', `/api/episodes/${EP}`); if (ep.id !== EP) throw new Error(`refusing: got episode ${ep.id}`);
for (const o of ep.scene_shots || []) { if (o.episode_id !== EP) throw new Error(`refusing to delete shot ${o.id} of episode ${o.episode_id}`); await call('DELETE', `/api/scene-shots/${o.id}`); }
for (const s of shots) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); if (c.episode_id != null && c.episode_id !== EP) throw new Error('created in the wrong episode'); await call('PUT', `/api/scene-shots/${c.id}`, s); }
fs.writeFileSync(new URL('shots.json', import.meta.url), JSON.stringify(shots, null, 1));
const got = (await call('GET', `/api/episodes/${EP}`)).scene_shots;
console.log('stored', got.length, 'shots in episode', EP, '| last ends', got.at(-1)?.end_override);
