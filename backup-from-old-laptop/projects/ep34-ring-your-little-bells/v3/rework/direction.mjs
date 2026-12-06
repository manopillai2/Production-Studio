// Version 3 cameras and light for "Ring Your Little Bells" (episode 41). The performance is client/src/engine/Bells3.js;
// the creative plan is DIRECTION-PLAN.md (shot numbers match). usage: node projects/ep34-ring-your-little-bells/v3/direction.mjs
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url)); const B = 'http://localhost:5175';
const { episode: EP } = JSON.parse(fs.readFileSync(path.join(DIR, '../state.json'), 'utf8'));
const D = JSON.parse(fs.readFileSync(path.join(DIR, '../../../../client/src/engine/bells-data.json'), 'utf8'));
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const grade = (o) => ({ exposure: 1.04, sat: 1.08, contrast: 1.05, temp: 0, shadows: '#1c2448', highlights: '#fff1da', vignette: 0.18, bloom: 0.26, threshold: 0.88, ...o });
const light = (hemi, sun, rim, env, g) => ({ preset: 'day', cine: { hemi, sun, rim, env }, grade: grade(g) });
// act 1: warm late afternoon, low sun from the west-south-west
const AFTERNOON = light({ sky: '#e8f0ff', ground: '#c9b4a4', i: 1.05 }, { color: '#ffd7a0', i: 2.0, pos: [-3.2, 1.7, 2.0] }, { color: '#bfe0ff', i: 0.7 }, 0.34, { temp: 0.01 });
// act 2: sunset, rose light, longer shadows
const SUNSET = light({ sky: '#e6d6f0', ground: '#c4a0a0', i: 1.0 }, { color: '#ffb48a', i: 1.85, pos: [-3.6, 1.1, 1.6] }, { color: '#ffd0a0', i: 0.9 }, 0.3, { temp: 0.02, bloom: 0.3 });
// act 3: lavender dusk; the key is the warm practical lights plus a soft lavender light from above for faces
const DUSK = light({ sky: '#c8c2f2', ground: '#9a88a8', i: 1.15 }, { color: '#ffe2c4', i: 1.55, pos: [0.8, 2.6, 2.6] }, { color: '#ffc27a', i: 1.2 }, 0.3, { temp: 0.0, bloom: 0.34, threshold: 0.86, vignette: 0.22 });
const lightAt = (t) => (t < 47.3 ? AFTERNOON : t < 75.1 ? SUNSET : DUSK);
const V = []; const sh = (t, title, from, look, o = {}) => V.push({ t, title, cam: { from, look, fov: o.fov || 36, ...(o.to ? { to: o.to } : {}), ...(o.look2 ? { look2: o.look2 } : {}), ...(o.fov2 ? { fov2: o.fov2 } : {}), ...(o.solo ? { solo: o.solo } : {}), ...(o.hold ? { hold: o.hold } : {}), ...(o.track ? { track: o.track } : {}) }, light: o.light || lightAt(t) });

sh(0, '1 The red bell calls: it hangs on the stand, the clapper swings', [-6.55, 0.5, -4.15], [-6.75, 0.45, -4.77], { fov: 30, fov2: 38, to: [-7.1, 0.82, -3.4], look2: [-7.3, 0.58, -4.77] });
sh(2.4, '2 The street: three friends turn to the sound', [-1.4, 2.4, 1.2], [-6.0, 0.6, -3.7], { fov: 40, to: [-2.0, 1.75, 0.6], look2: [-6.0, 0.6, -3.7] });
sh(6.5, '3 Chorus 1: the friends reach the stand (seen from behind it)', [-6.6, 1.2, -5.75], [-7.0, 0.65, -4.4], { fov: 54, to: [-7.0, 1.2, -5.75] });
sh(8.5, '3b Leo and Girl take their bells (faces, hands, hooks)', [-7.0, 1.2, -5.75], [-7.1, 0.6, -4.6], { fov: 52 });
sh(11.45, '4 Chorus 1: Boy takes the green bell, then rings along', [-7.5, 1.2, -5.75], [-7.5, 0.62, -4.6], { fov: 54, to: [-7.3, 1.2, -5.75] });
sh(16.8, '5 First tries: high, middle, low', [-7.3, 0.82, -0.95], [-7.3, 0.58, -3.6], { fov: 36 });
sh(21.6, '6 Verse 1: little bell, so bright and small', [-7.12, 0.64, -2.55], [-7.3, 0.55, -3.45], { fov: 37, solo: ['girl'], to: [-7.15, 0.64, -2.65] });
sh(24.3, '7 Verse 1: can you hear its gentle call?', [-7.7, 0.82, -2.35], [-6.9, 0.6, -3.6], { fov: 36, solo: ['girl', 'leo'], to: [-7.6, 0.8, -2.5] });
sh(28.0, '8 Ready?', [-7.3, 0.85, -1.3], [-7.3, 0.6, -3.5], { fov: 36 });
sh(29.4, '9 Chorus 2: taking turns', [-9.3, 0.55, -0.9], [-7.4, 0.62, -3.5], { fov: 40, to: [-9.1, 0.6, -1.1] });
sh(34.65, '10 Chorus 2: come and ring your bell along', [-6.5, 0.8, -1.2], [-7.3, 0.66, -3.5], { fov: 44, to: [-6.6, 0.82, -1.35] });
sh(39.7, '11 Verse 2: high, then low', [-7.3, 0.55, -1.35], [-7.3, 0.64, -3.5], { fov: 40 });
sh(43.6, '12 Verse 2: be still and listen', [-7.3, 0.74, -2.05], [-7.3, 0.66, -3.5], { fov: 32, to: [-7.3, 0.74, -2.12] });
sh(47.3, '13 Chorus 3: the first lamp wakes', [-6.0, 1.25, -0.9], [-6.75, 0.95, -4.0], { fov: 38 });
sh(50.2, '14 Chorus 3: down the lane', [0, 0.72, 2.9], [0, 0.6, 0], { fov: 34, track: 'group' });
sh(55.35, '15 On toward the bridge', [2.4, 0.95, 1.2], [-0.4, 0.6, 0], { fov: 42, track: 'group', to: [2.0, 1.15, 1.0], look2: [-0.6, 0.65, -0.2] });
sh(59.5, '16 The footbridge (from ahead, above the rails)', [-0.6, 1.4, -1.2], [-3.4, 0.6, -3.3], { fov: 44, to: [-0.1, 1.2, -1.0], look2: [-2.0, 0.65, -3.2] });
sh(65.6, '17 Verse 3: left and right (mirrored follow-along), then the stars shine', [0.5, 0.85, -3.3], [-1.6, 0.7, -3.3], { fov: 44, hold: 0.74, to: [1.0, 0.85, -3.3], look2: [-0.6, 1.4, -3.3] });
sh(72.4, '19 Wonder', [0.55, 0.9, -3.3], [-1.6, 0.9, -3.3], { fov: 34, to: [1.0, 0.9, -3.3] });
sh(75.2, '20 Chorus 4: the parade', [2.2, 0.62, 0.1], [0, 0.6, 0], { fov: 34, track: 'group' });
sh(78.45, '21 Chorus 4: faces see the great tree (three-quarter view)', [2.6, 0.75, -2.2], [0.9, 0.75, -3.3], { fov: 44 });
sh(80.45, '22 Chorus 4: each colour wakes', [-1.2, 0.5, 0.6], [1.6, 2.0, -5.0], { fov: 46 });
sh(83.25, '23 Arriving at the tree', [-1.0, 0.85, 1.6], [0.3, 0.6, -0.5], { fov: 36, track: 'group' });
sh(85.4, '24 Verse 4: ring it softly, smile with me', [0.7, 0.66, -1.65], [1.6, 0.65, -3.5], { fov: 38, light: DUSK });
sh(88.1, '25 Verse 4: by the twinkling Christmas tree', [0.7, 0.66, -1.65], [1.6, 0.65, -3.5], { fov: 40, to: [0.2, 1.0, -0.6], look2: [1.9, 1.5, -4.6] });
sh(90.75, '26 Into a crescent', [1.6, 1.5, -0.6], [1.6, 0.6, -3.8], { fov: 42 });
sh(93.4, '27 Chorus 5: the circle of friends', [0.4, 1.0, -1.4], [1.7, 0.65, -3.9], { fov: 40, to: [2.8, 1.0, -1.4] });
sh(96.0, '28 Chorus 5: listening', [2.9, 0.9, -1.5], [1.4, 0.65, -3.9], { fov: 40 });
sh(98.65, '29 Chorus 5: Leo and Boy answer', [1.6, 0.85, -1.2], [1.6, 0.65, -3.9], { fov: 46 });
sh(100.8, '29b Chorus 5: come and ring', [1.6, 0.8, -1.7], [1.6, 0.65, -3.55], { fov: 34, to: [1.6, 0.76, -1.95] });
sh(103.25, '30 The dark star', [1.6, 0.7, -0.2], [1.7, 1.2, -4.0], { fov: 56, look2: [1.9, 2.3, -5.6] });
sh(107.5, '31 Boy rings: low', [2.28, 0.72, -1.9], [2.45, 0.55, -3.4], { fov: 32, solo: ['boy'], to: [2.3, 0.71, -2.05] });
sh(112.0, '32 Leo rings: high', [0.92, 0.72, -1.9], [0.75, 0.55, -3.4], { fov: 32, solo: ['leo'], to: [0.9, 0.71, -2.05] });
sh(116.0, '33 Girl rings: middle', [1.6, 0.74, -1.7], [1.6, 0.56, -3.2], { fov: 38, solo: ['girl'], to: [1.6, 0.73, -1.85] });
sh(120.0, '34 The star wakes', [1.6, 0.55, -0.5], [1.7, 1.4, -4.4], { fov: 56, to: [1.6, 0.95, 0.5], look2: [1.9, 2.3, -5.5] });
sh(123.2, '35 Final chorus: together', [1.6, 0.42, -1.6], [1.7, 1.6, -4.6], { fov: 54 });
sh(128.15, '36 Final chorus: each friend move', [0.6, 0.8, -1.2], [1.0, 0.65, -3.3], { fov: 46, to: [2.6, 0.8, -1.2], look2: [2.2, 0.65, -3.3] });
sh(130.8, '37 Final chorus: come and ring your bell along', [1.6, 0.8, -1.5], [1.6, 0.66, -3.3], { fov: 32 });
sh(134.28, '38 Goodbye', [1.6, 0.9, -1.3], [1.6, 0.8, -3.4], { fov: 40, to: [1.6, 2.4, 2.5], look2: [1.6, 1.6, -4.0] });

const lyrics = []; for (let i = 0; i < D.lines.length; i++) { const l = D.lines[i]; const two = /^Ding.*\(1\)$/.test(l.text); lyrics.push({ start: l.start }); if (two) i++; }
const lineAt = (t) => { let k = 0; lyrics.forEach((l, i) => { if (l.start <= t + 0.5) k = i; }); return k; };
const r2 = (x) => Math.round(x * 1000) / 1000;
const shots = V.map((v, k) => { const end = V[k + 1]?.t ?? D.duration; if (end - v.t < 1.2) throw new Error(`short shot ${v.title}`); const i = lineAt(v.t);
  return { title: v.title, line_from: i, line_to: i, start_override: r2(v.t), end_override: r2(end), setting: { bells3: true }, actors: [], camera: { bells3: v.cam, dof: 'off', transition: 'cut' }, lighting: v.light }; });
if (process.env.DRY) { console.log(shots.length, 'shots'); process.exit(0); }
const { all } = await import('../../../../server/src/db.js');
for (const o of all('SELECT id FROM scene_shots WHERE episode_id=?', EP)) await call('DELETE', `/api/scene-shots/${o.id}`);
for (const s of shots) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); await call('PUT', `/api/scene-shots/${c.id}`, s); }
await call('PUT', `/api/episodes/${EP}/look`, { watermark: true, lettering: 'brand', sky: 'storybook', clouds: 'none', hills: 'none', trees: 'none', dressing: 'none', river: 'none', houses: 'none', wind: 'calm', birds: 'none', detail: 'focus', transition: 'cut', title_text: 'Ring Your Little Bells', title_seconds: 4.0, end_text: 'Merry Christmas!', end_seconds: 3.4 });
console.log('shots', shots.length, 'episode', EP);
