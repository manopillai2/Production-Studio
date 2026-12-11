// Shot list of "Jolly Old Saint Nicholas" (episode 52): cameras and light only; the performance is client/src/engine/Nick6.js.
// usage: STUDIO_URL=http://localhost:5191 node projects/ep52-jolly-old-saint-nicholas/direction.mjs
import fs from 'node:fs';
const B = process.env.STUDIO_URL || 'http://localhost:5175'; const EP = 52;
const T = JSON.parse(fs.readFileSync(new URL('./music/timing.json', import.meta.url)));
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const grade = (o) => ({ exposure: 1.0, sat: 1.15, contrast: 1.0, temp: 0, shadows: '#1a2440', highlights: '#ffffff', vignette: 0.14, bloom: 0.34, threshold: 0.86, ...o });
const HQ = { ss: 2, samples: 8, shadow: 4096, ao: 0.36, aoR: 0.3, env: false, aniso: 16 };
// light per act (pass C): near white, hush from the vignette and the sky, never from dark faces
const NIGHT_OUT = { preset: 'day', cine: { hemi: { sky: '#d6def2', ground: '#eef1f6', i: 0.5 }, sun: { color: '#f2f5ff', i: 1.7, pos: [0.5, 0.55, 0.67] }, rim: { color: '#dce6ff', i: 0.9 }, env: 0.34, bg: '#3d5596' }, grade: grade({ vignette: 0.16 }), hq: HQ };
const NIGHT_IN = { preset: 'day', cine: { hemi: { sky: '#f2f4fa', ground: '#e4e2de', i: 0.75 }, sun: { color: '#fbfaf8', i: 1.2, pos: [0.35, 0.65, 0.68] }, rim: { color: '#e6eeff', i: 0.45 }, env: 0.3, bg: '#3d5596' }, grade: grade({ bloom: 0.32, threshold: 0.86, vignette: 0.14 }), hq: HQ };
const MID_IN = { preset: 'day', cine: { hemi: { sky: '#e8ecf8', ground: '#e4e2de', i: 0.7 }, sun: { color: '#f4f6ff', i: 1.15, pos: [0.3, 0.6, 0.72] }, rim: { color: '#dfe8ff', i: 0.6 }, env: 0.3, bg: '#3d5596' }, grade: grade({ bloom: 0.4, threshold: 0.85, vignette: 0.2 }), hq: HQ };
const MORN_IN = { preset: 'day', cine: { hemi: { sky: '#f4f6fa', ground: '#e2ded8', i: 0.95 }, sun: { color: '#fffaf5', i: 1.45, pos: [0.3, 0.7, 0.65] }, rim: { color: '#eef2ff', i: 0.45 }, env: 0.32, bg: '#6fa4e8' }, grade: grade({ exposure: 1.03, bloom: 0.28, threshold: 0.9, vignette: 0.1 }), hq: HQ };
const FINALE = { ...MORN_IN, cine: { ...MORN_IN.cine, sun: { ...MORN_IN.cine.sun, i: 1.55 } }, grade: grade({ exposure: 1.03, sat: 1.18, bloom: 0.32, threshold: 0.9, vignette: 0.1 }) };
const MORN_OUT = { preset: 'day', cine: { hemi: { sky: '#e8eef8', ground: '#f4f2ee', i: 0.85 }, sun: { color: '#fffaf5', i: 1.6, pos: [0.5, 0.6, 0.6] }, rim: { color: '#eaf0ff', i: 0.6 }, env: 0.34, bg: '#6fa4e8' }, grade: grade({ bloom: 0.28, threshold: 0.9, vignette: 0.12 }), hq: HQ };
const S = [];
const sh = (t, title, from, look, o = {}) => { const { light = NIGHT_IN, transition = 'cut', ...cam } = o; S.push({ t, title, cam: { from, look, ...cam }, light, transition }); };
// ---- prologue: Santa comes down the chimney early and freezes like a doll
sh(0.0, '1 Dusk on the roof', [7.2, 5.4, 10.5], [0.8, 4.7, -1.6], { fov: 38, to: [6.4, 5.3, 9.4], light: NIGHT_OUT });
sh(1.3, '2 Boots in the hearth', [2.3, 0.75, -0.6], [2.3, 0.7, -2.6], { fov: 42 });
sh(3.2, '3 He hears little feet and freezes', [2.6, 1.1, 0.4], [-0.5, 0.7, -1.6], { fov: 52 });
// ---- act I: the whisper
sh(6.2, '4 Posy points up at the doll', [-0.9, 0.75, -0.3], [0.9, 0.85, -1.6], { fov: 40 });
sh(8.0, '5 Up the stool', [0.4, 0.5, -0.5], [1.3, 0.5, -1.55], { fov: 38 });
sh(10.0, '6 Lean your ear this way', [-0.25, 0.95, -0.75], [1.15, 1.0, -1.7], { fov: 30 });
sh(11.5, '7 The others tiptoe in', [-0.3, 0.9, -0.2], [-1.6, 0.6, -1.6], { fov: 46 });
sh(13.0, '8 Don\'t you tell a single soul', [-0.5, 0.95, -0.4], [1.2, 0.95, -1.7], { fov: 32 });
sh(14.7, '9 Pepper sniffs his boot', [0.5, 0.35, -0.6], [1.0, 0.25, -1.4], { fov: 36 });
sh(16.0, '10 Everyone shushes', [0.2, 1.0, 0.4], [1.4, 0.7, -1.4], { fov: 44 });
sh(18.8, '11 Christmas Eve is coming soon', [-0.6, 0.9, 0.0], [1.2, 0.95, -1.9], { fov: 40, to: [-0.4, 0.95, -0.05] });
sh(22.2, '12 Dear old man', [-0.2, 0.9, -0.55], [1.15, 0.85, -1.8], { fov: 31 });
sh(25.3, '13 Whisper what you\'ll bring to me', [-0.2, 1.0, -0.7], [1.2, 1.0, -1.75], { fov: 29 });
sh(28.9, '14 Tell me if you can', [-0.1, 1.0, -0.25], [1.25, 0.95, -1.7], { fov: 38 });
sh(31.3, '15 The bridge: giggles', [2.8, 1.15, 0.8], [1.3, 0.8, -1.7], { fov: 46 });
// ---- act II: the plan, mimed by the children
sh(33.3, '16 The clock strikes twelve', [2.7, 1.25, -0.7], [0.4, 1.45, -2.9], { fov: 46, light: MID_IN });
sh(36.7, '17 Fast asleep', [0.4, 0.95, 0.9], [1.4, 0.9, -1.8], { fov: 40, light: MID_IN });
sh(40.3, '18 Down the chimney', [2.3, 0.55, -1.0], [2.3, 0.7, -2.6], { fov: 36, light: MID_IN });
sh(41.9, '19 Broad and black', [2.0, 0.9, 1.4], [2.2, 0.7, -1.6], { fov: 36, light: MID_IN });
sh(43.2, '20 With your pack you\'ll creep', [3.2, 0.95, 0.6], [1.9, 0.7, -1.8], { fov: 44, light: MID_IN });
sh(46.3, '21 All the stockings you will find', [0.7, 1.4, -0.2], [2.4, 1.3, -2.4], { fov: 36, to: [3.4, 1.4, -0.3], light: MID_IN });
sh(49.8, '22 Hanging in a row', [2.3, 0.9, 1.4], [2.3, 0.9, -2.0], { fov: 38, light: MID_IN });
sh(52.3, '23 Mine will be the shortest one', [1.9, 0.85, 0.5], [1.75, 0.8, -1.9], { fov: 30, light: MID_IN });
sh(56.4, '24 You\'ll be sure to know', [2.6, 0.9, 0.8], [2.2, 0.85, -1.9], { fov: 36, light: MID_IN });
// ---- act III: the wishes
sh(59.3, '25 Johnny wants a pair of skates', [2.4, 1.0, 0.7], [2.85, 0.9, -1.9], { fov: 36, light: MID_IN });
sh(63.3, '26 Susy wants a dolly', [1.1, 0.9, 0.2], [2.15, 0.8, -1.85], { fov: 34, light: MID_IN });
sh(65.9, '27 Nelly wants a story book', [2.1, 1.0, 0.6], [2.5, 0.8, -1.9], { fov: 34, light: MID_IN });
sh(69.5, '28 Dolls are folly', [0.6, 1.0, 0.3], [1.6, 0.9, -1.9], { fov: 36, light: MID_IN });
sh(72.3, '29 My little brain', [-0.4, 0.95, -0.4], [1.2, 0.9, -1.8], { fov: 30, light: MID_IN });
sh(76.5, '30 The wisest', [0.3, 0.9, 0.3], [1.4, 0.7, -1.7], { fov: 34, light: MID_IN });
sh(78.6, '31 Choose for me', [0.45, 0.95, -0.55], [1.4, 0.85, -1.65], { fov: 34, light: MID_IN });
sh(80.7, '32 What you think is nicest', [0.6, 0.95, -0.8], [1.45, 0.8, -1.62], { fov: 28, light: MID_IN });
// ---- act IV: midnight
sh(85.0, '33 Goodnight', [1.4, 0.8, 0.3], [1.0, 0.7, -1.7], { fov: 38, light: MID_IN });
sh(91.0, '34 The nest', [2.6, 0.85, -1.3], [1.6, 0.4, -0.2], { fov: 40, light: MID_IN });
sh(95.0, '35 One by one they nod off', [2.6, 1.0, -1.5], [1.6, 0.4, -0.2], { fov: 40, light: MID_IN });
sh(99.5, '36 The doll dozes; the cuckoo', [2.7, 1.1, -1.2], [0.9, 1.0, -1.9], { fov: 36, light: MID_IN });
sh(102.4, '37 He jolts awake', [-0.4, 0.95, -0.2], [0.9, 0.9, -1.7], { fov: 40, light: MID_IN });
sh(105.0, '38 He creeps for real', [0.9, 1.45, 1.0], [1.0, 0.8, -1.6], { fov: 44, light: MID_IN });
sh(111.0, '39 Skates and dolly', [2.3, 0.7, -2.9], [2.5, 1.0, -1.7], { fov: 60, light: MID_IN });
sh(116.0, '40 Not a doll for Nelly', [2.4, 0.7, -2.9], [2.4, 1.0, -1.7], { fov: 60, light: MID_IN });
sh(120.5, '41 The tiniest stocking', [2.0, 0.7, -2.9], [1.85, 1.0, -1.7], { fov: 60, light: MID_IN });
sh(126.5, '42 Choosing the teddy', [1.5, 0.7, -2.9], [1.9, 1.0, -1.7], { fov: 54, light: MID_IN });
sh(132.5, '43 Shh, Pepper', [-1.0, 0.75, -0.9], [-0.25, 0.45, -2.4], { fov: 46, light: MID_IN });
sh(137.0, '44 Tucked in', [2.7, 1.3, -1.5], [1.6, 0.35, -0.2], { fov: 46, light: MID_IN });
sh(143.5, '45 Out over the roof', [5.6, 6.0, 5.0], [1.0, 4.9, -1.6], { fov: 36, light: NIGHT_OUT });
sh(149.5, '46 The sleigh across the moon', [3.0, 4.6, 9.0], [-4, 12, -20], { fov: 30, to: [3.5, 4.7, 9.0], light: NIGHT_OUT });
// ---- act V: morning
sh(152.0, '47 Posy wakes first', [2.7, 1.3, -1.5], [1.6, 0.35, -0.2], { fov: 46, light: MORN_IN });
sh(154.0, '48 The teddy', [2.5, 1.15, -1.25], [1.5, 0.45, -0.2], { fov: 48, light: MORN_IN });
sh(156.6, '49 They all wake', [1.0, 1.75, 1.3], [1.8, 0.5, -1.0], { fov: 52, light: MORN_IN });
sh(159.0, '50 Skates, dolly, book', [0.8, 0.9, 0.0], [2.3, 0.75, -2.0], { fov: 40, light: FINALE });
sh(162.4, '51 Everyone holds up a gift', [2.2, 0.85, 1.4], [2.3, 0.75, -1.9], { fov: 36, light: FINALE });
sh(164.0, '52 The empty chair', [-0.3, 0.9, 0.6], [1.0, 0.7, -1.6], { fov: 40, light: FINALE });
sh(168.2, '53 Through the window: the sleigh', [1.7, 0.9, 6.0], [1.7, 1.2, 2.9], { fov: 34, light: MORN_OUT });
sh(176.0, '54 The house in morning snow', [8.0, 4.0, 18.0], [0.5, 3.0, 0.0], { fov: 36, to: [9.0, 5.2, 20.0], light: MORN_OUT });

const lineAt = (t) => { let k = 0; T.lines.forEach((l, i) => { if (l.start <= t + 0.5) k = i; }); return k; };
const r2 = (x) => Math.round(x * 1000) / 1000;
const shots = S.map((v, k) => { const end = S[k + 1]?.t ?? T.duration; if (end - v.t < 1.2) throw new Error(`short shot ${v.title}`); const i = lineAt(v.t);
  return { title: v.title, line_from: i, line_to: i, start_override: r2(v.t), end_override: r2(end), setting: { nick6: true }, actors: [], camera: { toy: v.cam, dof: 'off', transition: v.transition }, lighting: v.light }; });
if (process.env.DRY) { console.log(shots.length, 'shots'); process.exit(0); }
for (const o of (await call('GET', `/api/episodes/${EP}`)).scene_shots || []) await call('DELETE', `/api/scene-shots/${o.id}`);
for (const s of shots) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); await call('PUT', `/api/scene-shots/${c.id}`, s); }
console.log('shots', shots.length, 'episode', EP);
