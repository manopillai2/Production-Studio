// Version 4 cameras and light for "Ring Your Little Bells" (episode 43 on the scratch studio): the toy shop gift. Performance: client/src/engine/Bells5.js; plan: DIRECTION-PLAN.md.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url)); const B = process.env.STUDIO_URL || 'http://localhost:5176';
const { episode: EP } = JSON.parse(fs.readFileSync(path.join(DIR, 'state.json'), 'utf8'));
const D = JSON.parse(fs.readFileSync(path.join(DIR, '../../../client/src/engine/bells-data.json'), 'utf8'));
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const grade = (o) => ({ exposure: 1.04, sat: 1.08, contrast: 1.05, temp: 0, shadows: '#1c2448', highlights: '#fff1da', vignette: 0.18, bloom: 0.26, threshold: 0.88, ...o });
const light = (hemi, sun, rim, env, g) => ({ preset: 'day', cine: { hemi, sun, rim, env }, grade: grade(g) });
// act 1: warm late afternoon, low sun from the west-south-west
const AFTERNOON = light({ sky: '#FFE6CC', ground: '#E7C3A2', i: 1.0 }, { color: '#FFC98A', i: 2.2, pos: [-3.2, 1.7, 2.0] }, { color: '#FFB878', i: 0.7 }, 0.34, { temp: 0.04, shadows: '#3A2430' });
const INTERIOR = light({ sky: '#FFE2C2', ground: '#B07A55', i: 1.25 }, { color: '#FFD9A0', i: 0.7, pos: [-3.0, 1.5, 2.0] }, { color: '#FFB878', i: 0.4 }, 0.3, { temp: 0.05, exposure: 1.04, shadows: '#3A1E18', bloom: 0.3 });
// act 2: sunset, rose light, longer shadows
const SUNSET = light({ sky: '#F6D2C8', ground: '#D8A090', i: 1.0 }, { color: '#FFAA78', i: 1.85, pos: [-3.6, 1.1, 1.6] }, { color: '#FFD0A0', i: 0.9 }, 0.3, { temp: 0.04, bloom: 0.3, shadows: '#3A2430' });
// act 3: lavender dusk; the key is the warm practical lights plus a soft lavender light from above for faces
const DUSK = light({ sky: '#E2C8E0', ground: '#B48C86', i: 1.15 }, { color: '#FFD7A8', i: 1.55, pos: [0.8, 2.6, 2.6] }, { color: '#FFC27A', i: 1.2 }, 0.3, { temp: 0.03, bloom: 0.34, threshold: 0.86, vignette: 0.22, shadows: '#2A2040' });
const lightAt = (t) => (t < 6.5 ? AFTERNOON : t < 34.65 ? INTERIOR : t < 47.3 ? AFTERNOON : t < 75.1 ? SUNSET : DUSK);
const V = []; const sh = (t, title, from, look, o = {}) => V.push({ t, title, cam: { from, look, fov: o.fov || 36, ...(o.to ? { to: o.to } : {}), ...(o.look2 ? { look2: o.look2 } : {}), ...(o.fov2 ? { fov2: o.fov2 } : {}), ...(o.solo ? { solo: o.solo } : {}), ...(o.hold ? { hold: o.hold } : {}), ...(o.track ? { track: o.track } : {}) }, light: o.light || lightAt(t) });

// ---- act 1: the sign, the street, the toy shop (interior 6.5-34.65), the porch, the lane ----
sh(0, '1 The sign bell calls', [-7.0, 1.25, -4.1], [-7.5, 1.95, -5.42], { fov: 32, to: [-7.4, 1.2, -4.0], look2: [-7.5, 1.9, -5.42] });
sh(2.4, '2 The street: three friends turn to the sound', [-2.6, 2.6, 0.8], [-7.2, 0.8, -4.8], { fov: 40, to: [-3.4, 1.6, -0.2], look2: [-7.4, 0.8, -5.2] });
sh(6.5, '3 Inside the toy shop: the friends come in', [-5.4, 1.25, -9.35], [-7.6, 0.7, -6.3], { fov: 46, to: [-5.6, 1.2, -9.3], look2: [-7.7, 0.7, -6.6] });
sh(8.7, '4 The Toymaker slides the first gifts', [-9.4, 1.1, -6.55], [-8.0, 0.6, -7.5], { fov: 44, to: [-9.3, 1.1, -6.6] });
sh(11.45, '5 Unwrapping: lids and tissue', [-9.4, 2.0, -9.0], [-8.2, 0.5, -7.6], { fov: 40 });
sh(14.15, '6 Boy opens his gift on "Come"', [-9.5, 0.75, -9.3], [-7.95, 0.55, -8.0], { fov: 38 });
sh(16.8, '7 The friends turn to the toy corner', [-5.3, 1.9, -9.5], [-8.0, 0.6, -7.8], { fov: 46 });
sh(19.2, '8 Each bell has its own voice', [-6.6, 0.75, -7.7], [-7.4, 0.6, -7.7], { fov: 26 });
sh(21.6, '9 Verse 1: little bell, so bright and small', [-5.6, 0.62, -8.9], [-7.45, 0.6, -7.4], { fov: 34 });
sh(24.9, '10 Verse 1: can you hear its gentle call?', [-5.3, 0.8, -7.6], [-7.5, 0.6, -7.7], { fov: 38, to: [-5.45, 0.8, -7.3] });
sh(28.0, '11 Ready?', [-5.9, 0.3, -8.9], [-7.5, 0.55, -7.6], { fov: 42 });
sh(29.4, '12 Chorus 2: the toys wake', [-5.2, 1.5, -7.7], [-8.0, 0.65, -7.7], { fov: 44, to: [-5.2, 0.85, -7.7] });
sh(32.1, '13 Setting off for the door', [-5.2, 1.0, -8.2], [-7.6, 0.65, -7.2], { fov: 40, to: [-5.6, 1.0, -8.0], look2: [-7.5, 0.65, -6.9] });
sh(34.65, '14 Out through the door', [-8.4, 0.85, -2.4], [-7.4, 0.8, -5.6], { fov: 40, to: [-7.4, 0.85, -2.6] });
sh(37.35, '15 Come and ring your bell along', [-4.2, 0.9, -3.4], [-7.6, 0.7, -5.1], { fov: 40 });
sh(39.7, '16 Verse 2: high, then low', [-7.5, 0.55, -2.6], [-7.5, 0.7, -5.1], { fov: 40 });
sh(42.45, '17 Verse 2: be still and hear it go', [-3.0, 2.3, -1.0], [-7.2, 0.7, -5.0], { fov: 44, to: [-3.2, 2.2, -1.2] });
sh(45.4, '18 Listening', [-9.4, 0.75, -4.2], [-7.5, 0.65, -5.1], { fov: 34 });
sh(47.4, '19 The first lamp wakes', [-3.2, 1.5, -1.8], [-6.3, 1.0, -5.0], { fov: 38, to: [-3.6, 1.4, -2.0] });
sh(50.2, '20 Chorus 3: down the lane', [0, 0.72, 2.9], [0, 0.6, 0], { fov: 34, track: 'group' });
sh(55.4, '21 On toward the bridge', [2.4, 0.95, 1.2], [-0.4, 0.6, 0], { fov: 42, track: 'group', to: [2.0, 1.15, 1.0], look2: [-0.6, 0.65, -0.2] });
sh(59.5, '22 The footbridge (from ahead, above the rails)', [-0.6, 1.4, -1.2], [-3.4, 0.6, -3.3], { fov: 44, to: [-0.1, 1.2, -1.0], look2: [-2.0, 0.65, -3.2] });
sh(63.4, '23 Boy waves to the ducks', [-2.2, 1.1, -6.4], [-3.0, 0.5, -3.4], { fov: 40, to: [-2.6, 1.0, -6.0] });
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
sh(107.5, '31 Boy rings: low', [2.1, 0.8, -1.6], [2.4, 0.6, -3.4], { fov: 36, to: [2.25, 0.78, -1.75] });
sh(109.8, '31b Boy: the glow climbs', [3.0, 0.5, -3.5], [1.9, 1.6, -5.4], { fov: 48, to: [3.2, 0.5, -3.1] });
sh(112.0, '32 Leo rings: high', [0.95, 0.8, -1.7], [0.75, 0.6, -3.4], { fov: 36, to: [0.9, 0.78, -1.85] });
sh(114.0, '32b Leo: the glow reaches two thirds', [0.2, 0.45, -3.9], [1.9, 2.0, -5.5], { fov: 50 });
sh(116.0, '33 Girl rings: middle', [1.6, 0.82, -1.7], [1.6, 0.6, -3.2], { fov: 40, to: [1.6, 0.8, -1.85] });
sh(118.0, '33b Girl: the glow reaches the top', [1.6, 2.4, -0.4], [1.7, 1.2, -4.2], { fov: 52, to: [1.6, 1.4, -0.9] });
sh(120.0, '34 The star wakes', [1.6, 0.55, -0.5], [1.7, 1.4, -4.4], { fov: 56, to: [1.6, 0.95, 0.5], look2: [1.9, 2.3, -5.5] });
sh(123.2, '35 Final chorus: together', [1.6, 0.42, -1.6], [1.7, 1.6, -4.6], { fov: 54 });
sh(128.15, '36 Final chorus: each friend move', [0.6, 0.8, -1.2], [1.0, 0.65, -3.3], { fov: 46, to: [2.6, 0.8, -1.2], look2: [2.2, 0.65, -3.3] });
sh(130.8, '37 Final chorus: come and ring your bell along', [1.6, 0.8, -1.5], [1.6, 0.66, -3.3], { fov: 32 });
sh(134.28, '38 Goodbye', [1.6, 0.9, -1.3], [1.6, 0.8, -3.4], { fov: 40, to: [1.6, 2.4, 2.5], look2: [1.6, 1.6, -4.0] });

const lyrics = []; for (let i = 0; i < D.lines.length; i++) { const l = D.lines[i]; const two = /^Ding.*\(1\)$/.test(l.text); lyrics.push({ start: l.start }); if (two) i++; }
const lineAt = (t) => { let k = 0; lyrics.forEach((l, i) => { if (l.start <= t + 0.5) k = i; }); return k; };
const r2 = (x) => Math.round(x * 1000) / 1000;
const shots = V.map((v, k) => { const end = V[k + 1]?.t ?? D.duration; if (end - v.t < 1.2) throw new Error(`short shot ${v.title}`); const i = lineAt(v.t);
  return { title: v.title, line_from: i, line_to: i, start_override: r2(v.t), end_override: r2(end), setting: { bells5: true }, actors: [], camera: { bells5: v.cam, dof: 'off', transition: 'cut' }, lighting: v.light }; });
if (process.env.DRY) { console.log(shots.length, 'shots'); process.exit(0); }
for (const o of (await call('GET', `/api/episodes/${EP}`)).scene_shots || []) await call('DELETE', `/api/scene-shots/${o.id}`);
for (const s of shots) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); await call('PUT', `/api/scene-shots/${c.id}`, s); }
await call('PUT', `/api/episodes/${EP}/look`, { watermark: true, lettering: 'brand', sky: 'storybook', clouds: 'none', hills: 'none', trees: 'none', dressing: 'none', river: 'none', houses: 'none', wind: 'calm', birds: 'none', detail: 'focus', transition: 'cut', title_text: 'Ring Your Little Bells', title_seconds: 4.0, end_text: 'Merry Christmas!', end_seconds: 3.4 });
console.log('shots', shots.length, 'episode', EP);
