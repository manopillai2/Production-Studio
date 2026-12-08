// v3 = final 4K v2 (7 Dec 2026): v2 direction + the Toymaker performance (toy2) + new cameras for shots 4-6 only. v1 final = direction-v2.mjs.
// Preview v2 cameras (user feedback on v1, 7 Dec 2026: no close shots, centred, nobody hidden, shots 40-44 re-directed). Engine: setting.bells6. direction.mjs = v1, untouched.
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
const V = []; const sh = (t, title, from, look, o = {}) => V.push({ t, title, cam: { toy2: true, from, look, fov: o.fov || 36, ...(o.to ? { to: o.to } : {}), ...(o.look2 ? { look2: o.look2 } : {}), ...(o.fov2 ? { fov2: o.fov2 } : {}), ...(o.solo ? { solo: o.solo } : {}), ...(o.hold ? { hold: o.hold } : {}), ...(o.track ? { track: o.track } : {}) }, light: o.light || lightAt(t) });

// ---- act 1: the sign, the street, the toy shop (interior 6.5-34.65), the porch, the lane ----
sh(0, '1 The sign bell calls', [-7.5, 2.24, -3.05], [-7.5, 2.1, -5.6], { fov: 40, to: [-7.5, 2.22, -3.25], look2: [-7.5, 2.1, -5.6] });
sh(2.4, '2 The street: three friends turn to the sound', [-5.7, 2.0, 0.5], [-8.4, 0.85, -4.6], { fov: 44, to: [-6.6, 1.45, -0.2], look2: [-8.5, 0.8, -4.4] });
sh(6.5, '3 Inside the toy shop: the friends come in', [-5.4, 1.25, -9.35], [-7.6, 0.7, -6.3], { fov: 46, to: [-5.6, 1.2, -9.3], look2: [-7.7, 0.7, -6.6] });
sh(8.7, '4 The Toymaker hands over the first gifts', [-9.1, 2.15, -9.6], [-8.25, 0.7, -7.6], { fov: 45, to: [-9.0, 2.05, -9.4] });
sh(11.45, '5 Unwrapping, and the third gift', [-6.55, 2.35, -9.35], [-8.35, 0.65, -7.6], { fov: 40, to: [-6.65, 2.25, -9.3] });
sh(14.15, '6 Boy opens his gift on "Come"', [-9.05, 1.95, -9.6], [-8.25, 0.8, -7.9], { fov: 42, to: [-8.95, 1.9, -9.45] });
sh(16.8, '7 The friends turn to the toy corner', [-5.3, 1.9, -9.5], [-8.0, 0.6, -7.8], { fov: 46 });
sh(19.2, '8 Each bell has its own voice', [-5.3, 0.95, -7.7], [-7.5, 0.66, -7.7], { fov: 46, to: [-5.45, 0.9, -7.7] });
sh(21.6, '9 Verse 1: little bell, so bright and small', [-5.35, 0.85, -8.45], [-7.5, 0.64, -7.65], { fov: 44 });
sh(24.9, '10 Verse 1: can you hear its gentle call?', [-5.3, 0.85, -7.2], [-7.5, 0.64, -7.7], { fov: 44, to: [-5.4, 0.85, -7.35] });
sh(28.0, '11 Ready?', [-5.35, 0.45, -8.2], [-7.5, 0.62, -7.65], { fov: 46 });
sh(29.4, '12 Chorus 2: the toys wake', [-5.2, 1.5, -7.7], [-8.0, 0.65, -7.7], { fov: 44, to: [-5.2, 0.85, -7.7] });
sh(32.1, '13 Setting off for the door', [-5.2, 1.0, -8.2], [-7.6, 0.65, -7.2], { fov: 40, to: [-5.6, 1.0, -8.0], look2: [-7.5, 0.65, -6.9] });
sh(34.65, '14 Out through the door', [-8.4, 0.85, -2.4], [-7.4, 0.8, -5.6], { fov: 40, to: [-7.4, 0.85, -2.6] });
sh(37.35, '15 Come and ring your bell along', [-5.35, 0.95, -2.9], [-7.65, 0.68, -5.05], { fov: 44 });
sh(39.7, '16 Verse 2: high, then low', [-7.5, 0.55, -2.6], [-7.5, 0.7, -5.1], { fov: 40 });
sh(42.45, '17 Verse 2: be still and hear it go', [-3.0, 2.3, -1.0], [-7.2, 0.7, -5.0], { fov: 44, to: [-3.2, 2.2, -1.2] });
sh(45.4, '18 Listening', [-7.5, 0.95, -2.75], [-7.5, 0.66, -5.1], { fov: 42 });
sh(47.4, '19 The first lamp wakes', [-4.55, 1.55, -2.45], [-6.6, 0.95, -5.05], { fov: 42, to: [-4.75, 1.45, -2.55] });
sh(50.2, '20 Chorus 3: down the lane', [0, 0.72, 2.9], [0, 0.6, 0], { fov: 34, track: 'group' });
sh(55.4, '21 On toward the bridge', [3.2, 1.3, 1.9], [-0.3, 0.55, 0], { fov: 42, track: 'group', to: [2.9, 1.5, 1.7], look2: [-0.5, 0.6, -0.2] });
sh(59.5, '22 The footbridge (from ahead, above the rails)', [-0.9, 1.85, -0.6], [-3.1, 0.5, -3.35], { fov: 48, to: [-0.4, 1.75, -0.8], look2: [-2.5, 0.55, -3.35] });
sh(63.4, '23 Boy waves to the ducks', [-2.9, 1.25, -6.8], [-2.9, 0.5, -3.4], { fov: 46, to: [-2.8, 1.15, -6.4] });
sh(65.6, '17 Verse 3: left and right (mirrored follow-along), then the stars shine', [0.9, 0.9, -3.3], [-1.7, 0.72, -3.3], { fov: 44, hold: 0.74, to: [1.35, 0.9, -3.3], look2: [-0.9, 1.05, -3.3] });
sh(72.4, '19 Wonder', [0.95, 0.95, -3.3], [-1.6, 0.8, -3.3], { fov: 40, to: [1.2, 0.95, -3.3] });
sh(75.2, '20 Chorus 4: the parade', [2.2, 0.62, 0.1], [0, 0.6, 0], { fov: 34, track: 'group' });
sh(78.45, '21 Chorus 4: faces see the great tree (three-quarter view)', [2.6, 0.75, -2.2], [0.9, 0.75, -3.3], { fov: 44 });
sh(80.45, '22 Chorus 4: each colour wakes', [0.35, 0.55, 0.5], [1.7, 1.95, -5.0], { fov: 48 });
sh(83.25, '23 Arriving at the tree', [-1.5, 1.15, 2.4], [0.25, 0.55, -0.1], { fov: 40, track: 'group' });
sh(85.4, '24 Verse 4: ring it softly, smile with me', [1.6, 0.85, -0.5], [1.6, 0.62, -3.4], { fov: 42, light: DUSK });
sh(88.1, '25 Verse 4: by the twinkling Christmas tree', [1.6, 0.85, -0.5], [1.6, 0.62, -3.4], { fov: 42, to: [1.6, 1.15, 0.85], look2: [1.6, 1.25, -4.6] });
sh(90.75, '26 Into a crescent', [1.6, 1.45, -0.5], [1.6, 0.65, -3.8], { fov: 42 });
sh(93.4, '27 Chorus 5: the circle of friends', [0.4, 1.0, -1.4], [1.7, 0.65, -3.9], { fov: 40, to: [2.8, 1.0, -1.4] });
sh(96.0, '28 Chorus 5: listening', [2.9, 0.9, -1.5], [1.4, 0.65, -3.9], { fov: 40 });
sh(98.65, '29 Chorus 5: Leo and Boy answer', [1.6, 0.85, -1.2], [1.6, 0.65, -3.9], { fov: 46 });
sh(100.8, '29b Chorus 5: come and ring', [1.6, 0.9, -0.85], [1.6, 0.68, -3.7], { fov: 42, to: [1.6, 0.86, -1.05] });
sh(103.25, '30 The dark star', [1.6, 0.7, -0.2], [1.7, 1.2, -4.0], { fov: 56, look2: [1.9, 2.3, -5.6] });
sh(107.5, '31 Boy rings: low', [1.6, 1.0, -0.15], [1.6, 0.74, -3.2], { fov: 40, to: [1.6, 0.95, -0.35] });
sh(109.8, '31b Boy: the glow climbs', [1.6, 0.62, 0.35], [1.6, 1.8, -5.2], { fov: 54, to: [1.6, 0.7, 0.15] });
sh(112.0, '32 Leo rings: high', [1.6, 0.7, -0.2], [1.6, 0.76, -3.2], { fov: 42, to: [1.6, 0.74, -0.4] });
sh(114.0, '32b Leo: the glow reaches two thirds', [1.6, 1.75, 0.9], [1.6, 1.45, -4.8], { fov: 50, to: [1.6, 1.55, 0.6] });
sh(116.0, '33 Girl rings: middle', [1.6, 1.25, -0.2], [1.6, 0.68, -3.15], { fov: 40, to: [1.6, 1.15, -0.4] });
sh(118.0, '33b Girl: the glow reaches the top', [1.6, 0.6, 0.1], [1.6, 1.75, -5.2], { fov: 54, to: [1.6, 1.5, 0.9], look2: [1.6, 1.85, -5.2] });
sh(120.0, '34 The star wakes', [1.6, 0.6, 0.3], [1.6, 1.7, -4.9], { fov: 56, to: [1.6, 0.95, 1.1], look2: [1.6, 2.15, -5.5] });
sh(123.2, '35 Final chorus: together', [1.6, 0.6, -0.95], [1.6, 1.15, -4.2], { fov: 52 });
sh(128.15, '36 Final chorus: each friend move', [0.6, 0.8, -1.2], [1.0, 0.65, -3.3], { fov: 46, to: [2.6, 0.8, -1.2], look2: [2.2, 0.65, -3.3] });
sh(130.8, '37 Final chorus: come and ring your bell along', [1.6, 0.9, -0.8], [1.6, 0.7, -3.4], { fov: 40 });
sh(134.28, '38 Goodbye', [1.6, 0.9, -1.3], [1.6, 0.8, -3.4], { fov: 40, to: [1.6, 2.4, 2.5], look2: [1.6, 1.6, -4.0] });

const lyrics = []; for (let i = 0; i < D.lines.length; i++) { const l = D.lines[i]; const two = /^Ding.*\(1\)$/.test(l.text); lyrics.push({ start: l.start }); if (two) i++; }
const lineAt = (t) => { let k = 0; lyrics.forEach((l, i) => { if (l.start <= t + 0.5) k = i; }); return k; };
const r2 = (x) => Math.round(x * 1000) / 1000;
const shots = V.map((v, k) => { const end = V[k + 1]?.t ?? D.duration; if (end - v.t < 1.2) throw new Error(`short shot ${v.title}`); const i = lineAt(v.t);
  return { title: v.title, line_from: i, line_to: i, start_override: r2(v.t), end_override: r2(end), setting: { bells6: true }, actors: [], camera: { bells6: v.cam, dof: 'off', transition: 'cut' }, lighting: v.light }; });
if (process.env.DRY) { console.log(shots.length, 'shots'); process.exit(0); }
for (const o of (await call('GET', `/api/episodes/${EP}`)).scene_shots || []) await call('DELETE', `/api/scene-shots/${o.id}`);
for (const s of shots) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); await call('PUT', `/api/scene-shots/${c.id}`, s); }
await call('PUT', `/api/episodes/${EP}/look`, { watermark: true, lettering: 'brand', sky: 'storybook', clouds: 'none', hills: 'none', trees: 'none', dressing: 'none', river: 'none', houses: 'none', wind: 'calm', birds: 'none', detail: 'focus', transition: 'cut', title_text: 'Ring Your Little Bells', title_seconds: 4.0, end_text: 'Merry Christmas!', end_seconds: 3.4 });
console.log('shots', shots.length, 'episode', EP);
