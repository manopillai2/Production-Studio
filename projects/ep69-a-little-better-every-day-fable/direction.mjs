// PLAN: PLAN.md
// Ep 69 "A Little Better Every Day (Fable direction)" shot compiler: the 57 shots of the Fable plan "The Flower Week" (7 plain sign inserts, one action per shot), lenses by orbit around a focus point.
//   DRY=1 node direction.mjs            print the table and run the gates, store nothing
//   DRY=1 OUT=<file> node direction.mjs also write the shot list
//   node direction.mjs                  replace EPISODE 69's shots through the studio API (STUDIO_URL, default my own server on 5219), write shots.json
import fs from 'node:fs';
const B = process.env.STUDIO_URL || 'http://localhost:5219'; const EP = 69; const DUR = 185.2;
const r3 = (x) => Math.round(x * 1000) / 1000;
const LINES = JSON.parse(fs.readFileSync(new URL('../../client/src/engine/fable69-data.json', import.meta.url), 'utf8')).lines;
// orbit lens: focus (x, y, z), distance m, lens height, azimuth deg (0 = south of the focus, + = east), fov; move: { d2, h2, az2, fov2, look2: [x, y, z] }
const O = (n, a, b, title, f, d, h, az, fov, mv = {}) => ({ n, a, b, title, f, d, h, az, fov, mv });
const A = (n, a, b, title, from, look, fov, mv = {}) => ({ n, a, b, title, from, look, fov, mv, abs: true });
const GV = { roof: true, facade: true };
const BATH = { hideBox: [[-10.1, 0, -3.5, -6.9, 2.7, -2.8]] };
const S = [ // v2 (user feedback V1): frontal and 3/4 cameras on the performance lanes; every camera checked against the walls and furniture (check.mjs)
  O(1, 0, 3.4, 'Teo, Ama and Nico at the flower bed; the bunny hops in', [-4.1, 0.55, 3.4], 3.4, 0.85, 40, 42, { d2: 3.1, v: GV }),
  O(2, 3.4, 6.8, 'Teo waters the Monday bud', [-3.75, 0.45, 3.1], 1.7, 0.7, 35, 40, { d2: 1.6, v: GV }),
  O(3, 6.8, 10.2, 'The bud wiggles and a leaf unfurls', [-3.6, 0.55, 3.3], 2.4, 0.75, 12, 44, { d2: 2.2, v: GV }),
  O(4, 10.2, 13.3, 'Happy New Year, come and play: the bunting goes up', [-2.6, 1.1, 4.0], 3.8, 0.95, 10, 50, { d2: 3.5, v: GV }),
  O(5, 13.3, 15.9, 'Ama shows the seven signs, one by one', [-2.2, 0.7, 3.5], 4.6, 1.1, 30, 42, { az2: 15, v: GV }),
  O(6, 15.9, 18.5, 'Little feet and little hands: Teo shows, they copy', [1.45, 0.5, 5.6], 3.6, 0.75, 0, 44, { d2: 3.4, v: GV }),
  A(7, 18.5, 22.8, "Let's explore: a skip across the lawn", [2.4, 0.85, 8.6], [1.45, 0.5, 5.4], 54, { to: [-0.4, 0.85, 8.2], look2: [-1.0, 0.5, 4.7], v: GV }),
  O(8, 22.8, 30.6, 'Every day: claps, open arms, a turn each', [-1.28, 0.55, 4.5], 3.0, 1.15, 0, 44, { d2: 2.8, v: GV }),
  O(9, 30.6, 33.8, 'A little better every day: the Grow', [-1.28, 0.6, 4.5], 3.0, 0.8, 15, 46, { d2: 2.9, v: GV }),
  O(10, 33.8, 36.2, 'In through the open door', [1.4, 0.8, 3.6], 3.6, 0.95, 45, 46, { az2: 30, v: GV }),
  O(11, 36.2, 38.1, 'MONDAY sign: the toothbrush', [-3.5, 0.76, 2.9], 1.05, 0.75, 0, 36, { v: GV }),
  O(12, 38.1, 41.6, 'Brush our teeth, top to low (the mirror point of view)', [-8.45, 1.0, -2.55], 1.75, 1.05, 180, 38, { d2: 1.6, v: BATH }),
  O(13, 41.6, 44.2, 'Brush, brush: three toothbrushes', [-8.45, 0.98, -2.55], 1.5, 1.0, 195, 38, { d2: 1.42, v: BATH }),
  O(14, 44.2, 47.0, 'Keep our little smiles so bright', [-8.45, 1.0, -2.55], 1.65, 1.05, 168, 36, { d2: 1.55, v: BATH }),
  O(15, 47, 49.3, 'Monday flower opens (1)', [-3.5, 0.5, 3.0], 1.15, 0.55, 25, 36, { d2: 1.05, v: GV }),
  O(16, 49.3, 51, 'TUESDAY sign: the washing hands', [-2.76, 0.76, 2.9], 1.05, 0.75, 0, 36, { v: GV }),
  O(17, 51.0, 54.5, 'Muddy palms; the taps run', [5.0, 0.5, 4.3], 2.6, 0.8, 0, 42, { d2: 2.45, v: GV }), // v4: face-height lens, taps at the side and below the chins
  O(18, 54.5, 57.3, 'Soap and water: rub, rub, rub', [5.0, 0.48, 4.3], 1.7, 0.75, 10, 38, { d2: 1.6, v: GV }),
  O(19, 57.3, 59.8, 'Little fingers scrub, rinse and show clean hands', [5.0, 0.5, 4.3], 2.8, 0.8, -10, 44, { v: GV }),
  O(20, 59.8, 62.2, 'Tuesday flower opens (2)', [-2.76, 0.5, 3.0], 1.15, 0.55, -30, 36, { d2: 1.05, v: GV }),
  O(21, 62.2, 64, 'WEDNESDAY sign: arms up', [-2.02, 0.76, 2.9], 1.05, 0.75, 0, 36, { v: GV }),
  O(22, 64.0, 67.5, 'Stretch up high, reach your fingers to the sky', [-1.28, 0.62, 4.5], 3.2, 0.75, 0, 50, { look2: [-1.28, 0.9, 4.5], v: GV }),
  O(23, 67.5, 70.2, 'Bend down low and touch your toes', [-1.28, 0.45, 4.5], 3.0, 0.6, 30, 46, { v: GV }),
  O(24, 70.2, 73.2, "Up and down, that's how it goes", [-1.28, 0.6, 4.5], 3.3, 0.8, -8, 44, { v: GV }),
  O(25, 73.2, 74.7, 'Wednesday flower opens (3)', [-2.02, 0.5, 3.0], 1.15, 0.55, 20, 36, { d2: 1.05, v: GV }),
  O(26, 74.7, 79.8, 'Follow the bunny: the parade toward the oak', [4.0, 0.6, 5.8], 4.4, 1.0, 70, 46, { az2: 50, v: GV }),
  O(27, 79.8, 82.4, 'Peek-a-boo at the oak', [8.2, 0.7, 5.3], 3.2, 0.85, 15, 44, { v: GV }),
  O(28, 82.4, 88.2, 'The Grow on the lawn, then count three blooms', [-1.28, 0.75, 4.2], 3.9, 1.2, -15, 48, { d2: 3.7, v: GV }),
  O(29, 88.2, 89.7, 'THURSDAY sign: the apple', [-1.28, 0.76, 2.9], 1.05, 0.75, 0, 36, { v: GV }),
  O(30, 89.7, 93.5, 'Yummy food: the children at their table', [-4.8, 0.5, -0.85], 2.4, 0.62, 20, 44, { d2: 2.3, v: {} }),
  O(31, 93.5, 96.0, 'Crunch an apple, take a bite', [-4.8, 0.5, -0.85], 1.4, 0.62, 10, 40, { v: {} }),
  O(32, 96.0, 98.7, 'Drink some water, feel just right', [-4.4, 0.5, -0.85], 1.7, 0.62, -15, 38, { v: {} }),
  O(33, 98.7, 101.1, 'Thursday flower opens (4) and the butterfly lands', [-1.28, 0.5, 3.0], 1.15, 0.55, -25, 36, { d2: 1.05, v: GV }),
  O(34, 101.1, 102.6, 'FRIDAY sign: big ball and small ball', [-0.54, 0.76, 2.9], 1.05, 0.75, 0, 36, { v: GV }),
  O(35, 102.6, 106.3, 'Big tree and small tree', [7.3, 0.6, 5.6], 4.6, 1.0, 0, 48, { d2: 4.4, v: GV }), // v4: medium-wide frontal, no sky tilt
  O(36, 106.3, 109.0, 'Big round ball and small ball', [7.0, 0.45, 5.3], 2.6, 0.9, 0, 42, { v: GV }),
  O(37, 109.0, 112.1, 'We can learn about them all: roll, stop, bounce', [7.4, 0.4, 5.3], 3.2, 0.75, 20, 44, { v: GV }),
  O(38, 112.1, 113.4, 'Friday flower opens (5)', [-0.54, 0.5, 3.0], 1.15, 0.55, -25, 36, { d2: 1.05, v: GV }),
  O(39, 113.4, 115.1, 'SATURDAY sign: toys in the box', [0.2, 0.76, 2.9], 1.05, 0.75, 0, 36, { v: GV }),
  O(40, 115.1, 118.6, 'Toys away: Ama opens the chest, Teo and Nico pick up', [-0.8, 0.35, -1.5], 2.2, 1.05, -55, 46, { d2: 2.1, v: {} }), // v4: from the side the children face
  O(41, 118.6, 121.2, 'Pick them up and put them there: one at a time', [-1.4, 0.42, -2.35], 1.9, 1.2, 115, 52, { v: {} }), // v4: front-side, from beside the chest
  O(42, 121.2, 123.9, 'A tidy room shows we care: high five, and Teddy', [-1.2, 0.45, -2.35], 1.7, 1.15, 105, 46, { v: {} }),
  O(43, 123.9, 125.7, 'SUNDAY sign: the moon', [0.94, 0.76, 2.9], 1.05, 0.75, 0, 36, { v: GV }),
  O(44, 125.7, 129.4, 'Point at the moon, hug your teddy, say goodnight', [-14.2, 0.6, -2.4], 3.0, 1.15, 15, 46, { v: { hide: ['part_BE_BA'] } }),
  O(45, 129.4, 132.2, 'Close your eyes and rest your head', [-14.2, 0.55, -2.5], 1.6, 1.05, 35, 40, { v: { hide: ['part_BE_BA'] } }),
  O(46, 132.2, 137.1, 'Snuggle in; the night passes at the window', [-14.2, 0.6, -2.3], 3.6, 1.2, 25, 44, { d2: 3.3, az2: 5, look2: [-13.7, 1.6, -3.4], v: { hide: ['part_BE_BA'] } }),
  A(47, 137.1, 142.4, 'Recap: each bloom answers its name', [-4.4, 0.9, 4.1], [-3.5, 0.6, 3.0], 40, { to: [1.8, 0.9, 4.1], look2: [1.0, 0.6, 3.0], v: GV }),
  O(48, 142.4, 145.0, 'Saturday and Sunday come', [0.6, 0.55, 3.0], 2.0, 0.8, 25, 42, { v: GV }),
  O(49, 145.0, 147.5, 'Seven days of learning fun', [-1.28, 0.75, 3.6], 4.4, 2.7, 6, 44, { d2: 4.1, v: GV }), // v4: raised frontal: the seven blooms and boards read above the children's heads, gentle push
  O(50, 147.5, 150.3, 'Up and down, big and small', [-1.28, 0.6, 4.5], 3.1, 0.85, -10, 44, { v: GV }),
  O(51, 150.3, 154.6, 'The group hug, Teddy too', [-1.28, 0.55, 4.5], 2.6, 0.85, 0, 42, { d2: 2.4, v: GV }),
  O(52, 154.6, 162.4, 'The celebration dance', [-1.28, 0.6, 4.5], 3.4, 0.9, -8, 44, { az2: 8, v: GV }),
  O(53, 162.4, 165.9, 'A little better every day: the biggest Grow', [-1.28, 0.75, 4.3], 3.6, 0.6, 15, 50, { look2: [-1.28, 1.2, 4.3], v: GV }),
  O(54, 165.9, 170.9, 'Happy New Year, hip hooray', [-1.28, 0.6, 4.5], 3.3, 0.95, 0, 44, { az2: -10, v: GV }),
  O(55, 170.9, 174.0, 'Little dreams and skies of blue', [-1.28, 0.8, 4.5], 3.3, 0.75, 10, 50, { look2: [-1.28, 1.3, 4.5], v: GV }), // v4: less sky, faces kept
  O(56, 174.0, 179.3, 'Happy days for me and you', [-1.28, 0.6, 4.4], 2.6, 0.85, -5, 40, { v: GV }),
  O(57, 179.3, DUR, 'Goodbye from the flower garden', [-1.4, 0.65, 3.9], 4.6, 1.4, 5, 44, { d2: 4.9, v: GV }),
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
  return { title: `${s.n} ${s.title}`, line_from: li, line_to: lj, start_override: r3(s.a), end_override: r3(s.b), setting: { fable69: true, ...(s.mv.v ? { fable69v: s.mv.v } : {}), motionVersion: 'v2', motionKey: 'ep69-a-little-better-every-day-fable' }, actors: [],
    camera: { toy, dof: 0.6, transition: 'cut' }, lighting: { ...P('#BFD8F4'), hq: { ao: 0.45, aoR: 0.3, env: false } } };
});
const bad = [];
shots.forEach((s, i) => {
  const d = s.end_override - s.start_override; if (d < 1.25) bad.push(`short ${s.title} ${d.toFixed(2)}`);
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
