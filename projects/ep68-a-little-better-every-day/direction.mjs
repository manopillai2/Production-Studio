// PLAN: PLAN.md
// Ep 68 "A Little Better Every Day" shot compiler: the 55 shots of PLAN V3 (a board close-up on each day word, sunrise and sunset Mon-Thu, side and mirror views in the bathroom), lenses by orbit around a focus point.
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
  O(1, 0, 3.4, 'Hook: the gold star, the bunny hops in', [-1.2, 0.8, -2.0], 2.6, 0.85, 20, 42, { d2: 2.35 }),
  O(2, 3.4, 6.6, 'Teo offers the star to Baby Bunny', [-0.8, 0.45, -1.5], 1.9, 0.5, 30, 40, { az2: 8 }),
  O(3, 6.6, 10.2, 'Nico lights the seven days', [-1.2, 0.9, -2.8], 3.2, 1.0, 65, 42, { az2: 40 }),
  O(4, 10.2, 16.0, 'Happy New Year, learn today', [-1.2, 0.65, -1.5], 3.4, 0.8, 15, 44, { d2: 3.1 }),
  O(5, 16.0, 18.2, 'Little feet and little hands', [-0.6, 0.5, -0.9], 3.0, 0.5, 10, 44),
  O(6, 18.2, 22.9, 'Explore our happy land', [3.3, 0.6, 0.5], 3.4, 0.8, 90, 46, { d2: 3.9 }),
  O(7, 22.9, 27.98, 'Every day: the clap', [7.5, 0.55, 1.0], 3.4, 0.85, -20, 44, { az2: -12 }),
  O(8, 27.98, 33.8, 'Sing and smile and laugh and play', [7.5, 0.5, 1.0], 3.0, 0.7, 15, 40, { d2: 2.85 }),
  A(9, 33.8, 36.22, 'Monday sunrise: the house wakes', [14.0, 1.3, 7.5], [-6.0, 1.8, -1.0], 55, { to: [12.0, 1.3, 7.0], look2: [-3.5, 1.8, -1.0], v: { roof: true, facade: true } }),
  O(10, 36.22, 38.4, 'MONDAY on the star board', [-2.0, 1.0, -3.3], 1.7, 1.0, 12, 34, { d2: 1.5 }),
  O(11, 38.4, 41.3, 'Bathroom: Ama shows, they copy (side view)', [-8.45, 0.95, -2.55], 2.3, 0.9, 85, 38, { az2: 75, v: { hide: ['part_BA_KI'] } }),
  O(12, 41.3, 44.22, 'Brush top to low (the mirror point of view)', [-8.45, 1.0, -2.55], 1.75, 1.05, 180, 38, { d2: 1.6, v: { hideBox: [[-10.1, 0, -3.5, -6.9, 2.7, -2.8]] } }),
  O(13, 44.22, 46.96, 'Smiles so bright, sunset at the window', [-9.6, 1.2, -2.6], 3.4, 1.1, -10, 44, { az2: 8 }),
  O(14, 46.96, 49.32, 'Star one on Monday', [-1.7, 0.85, -2.9], 2.6, 0.85, 28, 40, { d2: 2.4 }),
  O(15, 49.32, 51.4, 'TUESDAY on the star board', [-1.8, 1.0, -3.3], 1.7, 1.0, 10, 34, { d2: 1.5 }),
  O(16, 51.4, 54.52, 'Tuesday sunrise on the patio: wash our hands', [4.6, 0.6, -1.25], 3.2, 0.8, 30, 44, { az2: 12 }),
  O(17, 54.52, 57.6, 'Soap, scrub and the bubble', [4.6, 0.7, -1.3], 2.2, 0.6, -20, 34, { az2: -5 }),
  O(18, 57.6, 59.82, 'Tuesday sunset, shiny and clean', [4.6, 0.9, -1.3], 3.6, 0.8, 80, 44, { az2: 70 }),
  O(19, 59.82, 62.24, 'Star two on Tuesday', [-1.4, 0.85, -2.9], 2.6, 0.85, 28, 40, { d2: 2.4 }),
  O(20, 62.24, 64.3, 'WEDNESDAY on the star board', [-1.5, 1.0, -3.3], 1.7, 1.0, 10, 34, { d2: 1.5 }),
  O(21, 64.3, 67.56, 'Wednesday sunrise: stretch to the sky', [7.5, 0.7, 1.0], 3.6, 0.7, -75, 50, { look2: [7.5, 2.4, 1.0] }),
  O(22, 67.56, 70.16, 'Bend down low', [7.5, 0.5, 1.0], 3.4, 0.7, 55, 46),
  O(23, 70.16, 72.7, 'Up and down at sunset', [7.5, 0.8, 1.0], 3.4, 0.7, 85, 44, { az2: 70 }),
  O(24, 72.7, 74.68, 'Star three on Wednesday', [-1.1, 0.85, -2.9], 2.6, 0.85, 28, 40, { d2: 2.4 }),
  A(25, 74.68, 79.84, 'Count the stars together', [0.9, 1.15, -0.9], [-1.3, 0.9, -2.7], 46, { to: [0.5, 1.1, -0.7] }),
  O(26, 79.84, 85.48, 'Teo leads, a hug', [-0.9, 0.5, -1.4], 3.3, 0.8, 25, 44, { d2: 3.1 }),
  O(27, 85.48, 88.16, 'Thursday sunrise in the kitchen', [-4.8, 0.9, -0.1], 4.8, 1.3, 0, 50, { d2: 4.4 }),
  O(28, 88.16, 90.2, 'THURSDAY on the star board', [-0.9, 1.0, -3.3], 1.7, 1.0, 12, 34, { d2: 1.5 }),
  O(29, 90.2, 92.8, 'Mom pours the water', [-3.9, 0.6, -0.4], 2.4, 0.8, 20, 38, { az2: 6 }),
  O(30, 92.8, 95.96, 'Crunch an apple, take a bite', [-4.8, 0.6, -0.9], 2.4, 0.7, 22, 38, { az2: 10, d2: 2.25 }),
  O(31, 95.96, 98.7, 'Drink some water at sunset', [-4.8, 0.8, -0.9], 3.4, 0.9, -25, 40, { az2: -10 }),
  O(32, 98.7, 101.06, 'Star four on Thursday', [-0.6, 0.85, -2.9], 2.6, 0.85, 28, 40, { d2: 2.4 }),
  O(33, 101.06, 103.1, 'FRIDAY on the star board', [-0.6, 1.0, -3.3], 1.7, 1.0, 12, 34, { d2: 1.5 }),
  A(34, 103.1, 106.34, 'Look and see: big and small round the tree', [10.6, 0.9, -1.6], [8.1, 0.9, 0.5], 46, { to: [10.3, 1.0, -1.2], look2: [8.4, 1.2, 0.4] }),
  O(35, 106.34, 111.4, 'Big ball and little ball', [8.4, 0.4, 0.9], 3.0, 0.6, -15, 42, { az2: 5 }),
  O(36, 111.4, 113.44, 'Star five on Friday', [-0.3, 0.85, -2.9], 2.6, 0.85, 28, 40, { d2: 2.4 }),
  O(37, 113.44, 115.5, 'SATURDAY on the star board', [-0.3, 1.0, -3.3], 1.7, 1.0, 12, 34, { d2: 1.5 }),
  O(38, 115.5, 118.58, 'Teddy is safe, toys away', [-0.3, 0.5, 1.4], 3.0, 0.8, -35, 42, { az2: -22 }),
  O(39, 118.58, 121.9, 'Pick them up, put them there', [-0.3, 0.5, 1.4], 3.2, 0.75, -50, 44, { d2: 3.5 }),
  O(40, 121.9, 123.86, 'Star six on Saturday', [0.0, 0.85, -2.9], 2.6, 0.85, 28, 40, { d2: 2.4 }),
  O(41, 123.86, 125.9, 'SUNDAY on the star board', [0.0, 1.0, -3.3], 1.7, 1.0, 12, 34, { d2: 1.5 }),
  O(42, 125.9, 129.62, 'Sunday night: the big bed, the moon', [-14.2, 0.7, -2.4], 3.8, 1.0, 0, 44, { d2: 3.5 }),
  O(43, 129.62, 134.68, 'Close your eyes and rest, Mom tucks them in', [-14.2, 0.8, -2.3], 2.7, 0.9, -30, 36, { d2: 3.2, fov2: 42 }),
  O(44, 134.68, 137.14, 'Morning comes to the window', [-13.7, 1.5, -2.8], 3.4, 0.9, 0, 44),
  A(45, 137.14, 142.42, 'Each child, their own day', [0.9, 1.15, -0.9], [-1.0, 0.9, -2.6], 46, { to: [0.4, 1.1, -0.6] }),
  O(46, 142.42, 147.54, 'Seven days, the big star', [-1.0, 0.95, -2.6], 3.8, 1.0, 25, 48, { d2: 4.4 }),
  O(47, 147.54, 150.26, 'Up and down, big and small', [-1.0, 0.55, -1.5], 3.4, 0.7, 22, 46),
  O(48, 150.26, 152.94, 'We can learn and love them all', [-1.0, 0.5, -1.5], 2.8, 0.75, 45, 40, { d2: 2.65 }),
  O(49, 152.94, 157.3, 'New Year morning: Mom waves from the porch', [3.3, 0.8, 0.7], 3.6, 0.8, 80, 46, { d2: 4.0, v: { roof: true } }),
  A(50, 157.3, 159.78, 'The sapling blooms', [10.2, 0.65, -3.0], [8.4, 0.55, -0.9], 40),
  O(51, 159.78, 165.26, 'Final chorus: the jump', [7.5, 0.7, 1.0], 3.4, 0.55, 0, 48, { d2: 3.25 }),
  O(52, 165.26, 170.86, 'Happy New Year, hip hooray', [10.1, 0.6, -1.1], 3.2, 0.75, -10, 44, { fov2: 34, d2: 2.2 }),
  O(53, 170.86, 174.9, 'Dreams and skies of blue', [7.6, 0.5, 0.9], 3.6, 0.6, 0, 54, { look2: [7.6, 1.9, 0.9] }),
  O(54, 174.9, 179.3, 'Happy days for me and you', [7.6, 0.5, 0.9], 3.0, 0.6, 0, 40),
  O(55, 179.3, DUR, 'Goodbye, garden and home', [6.2, 0.9, 1.8], 4.5, 0.9, 0, 50, { h2: 1.6, d2: 6.5, v: { roof: true, facade: true } }),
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
  return { title: `${s.n} ${s.title}`, line_from: li, line_to: lj, start_override: r3(s.a), end_override: r3(s.b), setting: { better67: true, ...(s.mv.v ? { better67v: s.mv.v } : {}), motionVersion: 'v2', motionKey: 'ep68-a-little-better-every-day' }, actors: [],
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
