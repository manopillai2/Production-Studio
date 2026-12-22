// PLAN: PLAN.md
// Ep 68 "A Little Better Every Day" shot compiler: the 47 shots of PLAN.md 2.7 (shots 19 and 29 start earlier so no shot is under 1.95 s), lenses by orbit around a focus point.
//   DRY=1 node direction.mjs            print the table and run the gates, store nothing
//   DRY=1 OUT=<file> node direction.mjs also write the shot list
//   node direction.mjs                  replace EPISODE 67's shots through the studio API (STUDIO_URL, default my own server on 5219), write shots.json
import fs from 'node:fs';
const B = process.env.STUDIO_URL || 'http://localhost:5219'; const EP = 68; const DUR = 185.2;
const r3 = (x) => Math.round(x * 1000) / 1000;
const LINES = JSON.parse(fs.readFileSync(new URL('../../client/src/engine/better67-data.json', import.meta.url), 'utf8')).lines;
// orbit lens: focus (x, y, z), distance m, lens height, azimuth deg (0 = south of the focus, + = east), fov; move: { d2, h2, az2, fov2, look2: [x, y, z] }
const O = (n, a, b, title, f, d, h, az, fov, mv = {}) => ({ n, a, b, title, f, d, h, az, fov, mv });
const A = (n, a, b, title, from, look, fov, mv = {}) => ({ n, a, b, title, from, look, fov, mv, abs: true });
const S = [
  O(1, 0, 3.4, 'Hook: the gold star, the bunny hops in', [-0.1, 0.85, -0.3], 2.4, 0.85, 0, 42, { d2: 2.15 }),
  O(2, 3.4, 6.6, 'Teo offers the star to Baby Bunny', [0.55, 0.45, 0.1], 2.1, 0.5, 22, 40, { az2: 6 }),
  O(3, 6.6, 10.2, 'Nico lights the seven days', [-2.0, 0.8, -0.25], 2.8, 0.85, 40, 38, { az2: 52 }),
  O(4, 10.2, 16.0, 'Happy New Year, learn today', [-0.9, 0.6, -0.3], 3.3, 0.8, -25, 44, { d2: 3.1 }),
  O(5, 16.0, 18.2, 'Little feet and little hands', [-0.2, 0.5, 0.35], 3.0, 0.5, 0, 44),
  O(6, 18.2, 22.9, 'Explore our happy land', [3.3, 0.6, 0.5], 3.4, 0.8, 90, 46, { d2: 3.9 }),
  O(7, 22.9, 27.98, 'Every day: the clap', [7.5, 0.55, 1.0], 3.4, 0.85, -20, 44, { az2: -12 }),
  O(8, 27.98, 33.8, 'Sing and smile and laugh and play', [7.5, 0.5, 1.0], 3.0, 0.7, 15, 40, { d2: 2.85 }),
  O(9, 33.8, 38.98, 'Monday: the bathroom mirror', [-8.85, 0.6, -1.4], 2.9, 0.85, 180, 44),
  O(10, 38.98, 44.22, 'Brush our teeth from top to low', [-8.85, 0.6, -1.4], 2.9, 0.85, 172, 44, { fov2: 36 }),
  O(11, 44.22, 46.96, 'Keep our little smiles so bright', [-8.85, 0.6, -1.4], 2.9, 0.7, 190, 42),
  O(12, 46.96, 49.32, 'Star one on Monday', [-2.1, 0.8, -0.3], 2.9, 0.8, 45, 36, { d2: 2.7 }),
  O(13, 49.32, 54.52, 'Tuesday: ball, then wash', [4.4, 0.6, -0.7], 3.0, 0.75, -15, 44, { az2: 10 }),
  O(14, 54.52, 59.82, 'Soap, scrub and the bubble', [4.4, 0.65, -0.65], 2.6, 0.6, -35, 34, { az2: -20 }),
  O(15, 59.82, 62.24, 'Star two on Tuesday', [-2.1, 0.8, -0.45], 2.35, 0.7, 25, 34, { az2: 38 }),
  O(16, 62.24, 67.56, 'Wednesday: stretch to the sky', [7.5, 0.5, 1.0], 3.2, 0.7, 0, 50, { look2: [7.5, 2.4, 1.0] }),
  O(17, 67.56, 70.16, 'Bend down low', [7.5, 0.5, 1.0], 3.4, 0.7, 55, 46),
  O(18, 70.16, 72.7, 'Up and down', [7.5, 0.6, 1.0], 3.2, 0.75, -35, 44, { d2: 3.05 }),
  O(19, 72.7, 74.68, 'Star three on Wednesday', [-2.1, 0.85, -0.65], 2.7, 0.6, 58, 36, { d2: 3.1 }),
  O(20, 74.68, 79.84, 'Count the stars', [-1.9, 0.8, -0.3], 3.1, 0.75, 38, 40, { az2: 52 }),
  O(21, 79.84, 85.48, 'Teo leads, a hug', [-0.2, 0.5, 0.35], 3.3, 0.8, -30, 44, { d2: 3.1 }),
  O(22, 85.48, 90.84, 'Thursday: sit and eat', [-4.8, 0.62, -0.9], 3.1, 0.75, -30, 42, { az2: -22 }),
  O(23, 90.84, 95.96, 'Crunch an apple', [-4.8, 0.6, -0.9], 2.5, 0.7, 26, 38, { az2: 14, d2: 2.35 }),
  O(24, 95.96, 98.7, 'Drink some water', [-4.8, 0.6, -0.9], 2.7, 0.72, -18, 38, { az2: -6 }),
  O(25, 98.7, 101.06, 'Star four on Thursday', [-2.1, 0.8, -0.8], 2.2, 0.55, 33, 36, { d2: 2.45 }),
  O(26, 101.06, 103.72, 'Friday: look and see', [8.0, 0.7, 0.2], 3.6, 0.8, -55, 46),
  O(27, 103.72, 106.34, 'Big and small round the tree', [9.0, 1.5, -1.5], 3.6, 0.5, -45, 54, { look2: [8.7, 2.1, -0.7] }),
  O(28, 106.34, 111.4, 'Big ball and little ball', [8.4, 0.4, 0.9], 3.0, 0.6, -15, 42, { az2: 5 }),
  O(29, 111.4, 113.44, 'Star five on Friday', [-2.1, 0.8, -0.95], 3.2, 0.8, 50, 36, { az2: 40 }),
  O(30, 113.44, 115.88, 'Saturday: toys away', [-0.6, 0.4, 0.7], 3.6, 0.8, 0, 46, { d2: 3.45 }),
  A(31, 115.88, 118.58, 'Teddy is safe', [1.9, 0.8, -0.95], [0.9, 0.5, 0.1], 38),
  O(32, 118.58, 123.86, 'Pick them up, put them there', [-1.8, 0.5, 0.9], 3.1, 0.75, 30, 44, { d2: 3.5 }),
  O(33, 123.86, 125.82, 'Sunday: night in the kids\' room', [0.65, 0.55, -1.2], 3.9, 0.85, 0, 44),
  O(34, 125.82, 129.62, 'Moon so bright, hug your teddy', [0.65, 0.5, -1.2], 3.2, 0.75, 10, 38, { d2: 3.0 }),
  O(35, 129.62, 134.68, 'Close your eyes and rest', [0.65, 0.45, -1.2], 2.7, 0.65, -15, 36, { d2: 3.4, fov2: 42 }),
  O(36, 134.68, 137.14, 'Morning comes', [0.65, 1.0, -1.5], 3.4, 0.9, 0, 44),
  O(37, 137.14, 142.42, 'Each child, their own day', [-1.9, 0.8, -0.35], 3.4, 0.8, 35, 40, { az2: 48 }),
  O(38, 142.42, 147.54, 'Seven days, the big star', [-2.0, 0.9, -1.2], 3.0, 0.7, 35, 38, { d2: 4.0, fov2: 44 }),
  O(39, 147.54, 150.26, 'Up and down, big and small', [-0.4, 0.5, 0.6], 3.4, 0.7, 0, 46),
  O(40, 150.26, 152.94, 'We can learn and love them all', [-0.4, 0.5, 0.6], 3.0, 0.75, -20, 40, { d2: 2.85 }),
  O(41, 152.94, 157.3, 'New Year morning outside', [3.3, 0.6, 0.55], 3.5, 0.8, 90, 46, { d2: 4.0 }),
  A(42, 157.3, 159.78, 'The sapling blooms', [10.2, 0.65, -3.0], [8.4, 0.55, -0.9], 40),
  O(43, 159.78, 165.26, 'Final chorus: the jump', [7.5, 0.7, 1.0], 3.4, 0.55, 0, 48, { d2: 3.25 }),
  O(44, 165.26, 170.86, 'Happy New Year, hip hooray', [10.1, 0.6, -1.1], 3.2, 0.75, -10, 44, { fov2: 34, d2: 2.2 }),
  O(45, 170.86, 174.9, 'Dreams and skies of blue', [7.6, 0.5, 0.9], 3.6, 0.6, 0, 54, { look2: [7.6, 1.9, 0.9] }),
  O(46, 174.9, 179.3, 'Happy days for me and you', [7.6, 0.5, 0.9], 3.0, 0.6, 0, 40),
  O(47, 179.3, DUR, 'Goodbye, garden', [6.2, 0.7, 1.8], 4.5, 0.9, 0, 50, { h2: 1.4, d2: 5.4 }),
];
const P = (bg) => ({ preset: 'day', cine: { hemi: { sky: '#DCE8FF', ground: '#A8B090', i: 0.95 }, sun: { color: '#FFFFFF', i: 2.1, pos: [0.3, 0.45, 0.8] }, rim: { color: '#F4F8FF', i: 0.7 }, env: 0.35, bg }, grade: { exposure: 1.02, sat: 1.1, contrast: 1.04, temp: 0, shadows: '#000000', highlights: '#ffffff', vignette: 0.16, bloom: 0.34, threshold: 0.84 } });
const R = (v) => v.map((x) => +x.toFixed(3));
const shots = S.map((s) => {
  let toy;
  if (s.abs) { const to = s.mv.to || s.from; toy = { from: R(s.from), look: R(s.look), fov: s.fov, to: R(to), look2: R(s.mv.look2 || s.look), fov2: s.mv.fov2 || s.fov }; }
  else { const az = (s.az * Math.PI) / 180, az2 = ((s.mv.az2 ?? s.az) * Math.PI) / 180; const d2 = s.mv.d2 ?? s.d * 0.96, h2 = s.mv.h2 ?? s.h;
    const pos = (d, h, a) => [s.f[0] + d * Math.sin(a), h, s.f[2] + d * Math.cos(a)];
    toy = { from: R(pos(s.d, s.h, az)), look: R(s.f), fov: s.fov, to: R(pos(d2, h2, az2)), look2: R(s.mv.look2 || s.f), fov2: s.mv.fov2 || s.fov }; }
  const li = Math.max(0, LINES.findLastIndex((l) => l.start <= s.a + 0.05)); const lj = Math.max(li, LINES.findLastIndex((l) => l.start < s.b - 0.05));
  return { title: `${s.n} ${s.title}`, line_from: li, line_to: lj, start_override: r3(s.a), end_override: r3(s.b), setting: { better67: true, motionVersion: 'v2', motionKey: 'ep68-a-little-better-every-day' }, actors: [],
    camera: { toy, dof: 0.6, transition: 'cut' }, lighting: { ...P('#BFD8F4'), hq: { ao: 0.45, aoR: 0.3, env: false } } };
});
const bad = [];
shots.forEach((s, i) => {
  const d = s.end_override - s.start_override; if (d < 1.95) bad.push(`short ${s.title} ${d.toFixed(2)}`);
  if (i && Math.abs(s.start_override - shots[i - 1].end_override) > 1e-6) bad.push(`gap before ${s.title}`);
  if (i) { const a = s.camera.toy.from, b = shots[i - 1].camera.toy.to; if (Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 0.3) bad.push(`lens too close to the previous: ${s.title}`); }
  const t = s.camera.toy; if (t.from[1] < 0.2 || t.to[1] < 0.2) bad.push(`lens under the floor ${s.title}`);
});
if (shots[0].start_override !== 0 || Math.abs(shots.at(-1).end_override - DUR) > 0.01) bad.push('song not covered');
console.log(shots.map((s) => `${s.title.padEnd(44)} ${s.start_override.toFixed(2).padStart(7)}-${s.end_override.toFixed(2).padStart(7)} lens ${s.camera.toy.from.join(',')}`).join('\n'));
console.log(`${shots.length} shots`); if (bad.length) { console.error('GATE FAILED:\n  ' + bad.join('\n  ')); process.exit(1); }
if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify(shots, null, 1));
if (process.env.DRY) process.exit(0);
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const ep = await call('GET', `/api/episodes/${EP}`); if (ep.id !== EP) throw new Error(`refusing: got episode ${ep.id}`);
for (const o of ep.scene_shots || []) { if (o.episode_id !== EP) throw new Error(`refusing to delete shot ${o.id} of episode ${o.episode_id}`); await call('DELETE', `/api/scene-shots/${o.id}`); }
for (const s of shots) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); if (c.episode_id != null && c.episode_id !== EP) throw new Error('created in the wrong episode'); await call('PUT', `/api/scene-shots/${c.id}`, s); }
fs.writeFileSync(new URL('shots.json', import.meta.url), JSON.stringify(shots, null, 1));
const got = (await call('GET', `/api/episodes/${EP}`)).scene_shots;
console.log('stored', got.length, 'shots in episode', EP, '| last ends', got.at(-1)?.end_override);
