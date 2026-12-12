// Shot list of "My Little Home" (new direction, episode 54): cameras and light only; the performance is client/src/engine/Home54.js (setting.home54).
// usage: [STUDIO_URL=http://localhost:5175] [DRY=1] node projects/ep54-my-little-home-new/direction.mjs
import fs from 'node:fs';
const B = process.env.STUDIO_URL || 'http://localhost:5175'; const EP = 54;
const T = JSON.parse(fs.readFileSync(new URL('./music/timing.json', import.meta.url)));
const DUR = 164.64;
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const grade = (o) => ({ exposure: 1.04, sat: 1.0, contrast: 1.1, temp: 0, shadows: '#1e1e24', highlights: '#ffffff', vignette: 0.1, bloom: 0.28, threshold: 0.9, ...o });
const HQ = process.env.NOHQ ? undefined : { ss: 2, samples: 8, shadow: 4096, ao: 0.22, aoR: 0.1, env: false, aniso: 16 };
const rig = (o = {}) => ({ preset: 'day', cine: { hemi: { sky: '#f0f4ff', ground: '#e6e2dc', i: 0.95 }, sun: { color: '#fffaf5', i: 1.45, pos: [0.3, 0.75, 0.6] }, rim: { color: '#eaf0ff', i: 0.5 }, env: 0.34, bg: '#8fc2f2' }, grade: grade({}), ...(HQ ? { hq: HQ } : {}), ...o });
const DAY = rig(); const DAYN = rig({ cine: { hemi: { sky: '#f0f4ff', ground: '#e6e2dc', i: 0.95 }, sun: { color: '#fffaf5', i: 1.45, pos: [0.25, 0.7, -0.7] }, rim: { color: '#eaf0ff', i: 0.5 }, env: 0.34, bg: '#8fc2f2' } }); const HUSH = rig({ grade: grade({ exposure: 0.97, vignette: 0.16 }) }); const GLOW = rig({ grade: grade({ exposure: 1.07, bloom: 0.4, threshold: 0.86 }) });
const SUNSETN = rig({ cine: { hemi: { sky: '#eef0fa', ground: '#e6e2dc', i: 0.9 }, sun: { color: '#fff7f0', i: 1.35, pos: [0.3, 0.55, -0.7] }, rim: { color: '#e4e8ff', i: 0.6 }, env: 0.34, bg: '#b9c7f0' }, grade: grade({ exposure: 1.02 }) });
const SUNSET = rig({ cine: { hemi: { sky: '#eef0fa', ground: '#e6e2dc', i: 0.9 }, sun: { color: '#fff7f0', i: 1.35, pos: [0.4, 0.55, 0.65] }, rim: { color: '#e4e8ff', i: 0.6 }, env: 0.34, bg: '#b9c7f0' }, grade: grade({ exposure: 1.02 }) });

const S = [];
const sh = (t, title, from, look, o = {}) => { const { light = DAY, transition = 'cut', ...cam } = o; S.push({ t, title, cam: { from, look, ...cam }, light, transition }); };
// ---- act I: arrival (0-16.6)
sh(0.0, '1 Welcome home: up the garden path', [0.9, 1.15, -1.3], [0.0, 0.8, 3.2], { fov: 44, to: [0.5, 1.1, -0.9] });
sh(2.9, '2 Through the French doors', [-0.2, 0.7, 0.4], [-0.5, 0.75, 2.4], { fov: 42 });
sh(5.2, '3 Mommy, Mommy, what is this?', [0.0, 0.85, 4.8], [-1.35, 0.8, 1.2], { fov: 30, to: [0.0, 0.85, 4.2] });
sh(8.4, '4 Leo asks again', [0.1, 0.75, 4.2], [-1.2, 0.75, 1.25], { fov: 30 });
sh(11.22, '5 Tell me, tell me', [0.0, 0.9, 3.4], [-1.0, 0.7, 0.9], { fov: 36, to: [0.3, 0.9, 2.3] });
sh(13.6, '6 Walking to the sofa', [-1.4, 1.6, -2.1], [-0.4, 0.7, -0.2], { fov: 46, light: DAYN });
// ---- act II: sofa + TV (16.6-42.74)
sh(16.6, '7 This is a sofa', [2.5, 1.0, 0.6], [-0.1, 0.65, -1.5], { fov: 44 });
sh(21.6, '8 Oh, a sofa!', [1.7, 0.7, 0.4], [0.3, 0.6, -1.3], { fov: 40 });
sh(23.74, '9 Sit, sit, sit by my side', [2.7, 0.75, -1.3], [0.45, 0.4, -1.45], { fov: 40 });
sh(27.2, '10 Side by side on the sofa', [0.1, 0.75, 0.3], [0.0, 0.55, -1.8], { fov: 40 });
sh(29.32, '11 This is a TV', [3.3, 0.95, 0.5], [1.5, 0.75, -1.3], { fov: 44 });
sh(31.35, '12 The TV wakes up', [2.9, 0.8, 0.6], [1.9, 0.8, -1.6], { fov: 38 });
sh(34.76, '13 Oh, a TV!', [2.0, 0.6, 0.6], [1.4, 0.65, -0.7], { fov: 38 });
sh(37.48, '14 Sing a little song with me', [0.3, 1.0, 0.7], [1.3, 0.7, -0.7], { fov: 40, to: [0.8, 1.0, 0.8] });
sh(40.4, '15 The TV friend waves goodbye', [1.2, 1.0, 0.9], [2.0, 0.8, -1.2], { fov: 44 });
// ---- act III: bed + fan (42.74-68.91)
sh(42.74, '16 This is a bed', [2.0, 1.0, 1.0], [3.6, 0.45, -1.3], { fov: 46 });
sh(46.0, '17 Soft and sweet', [3.4, 0.7, 0.2], [3.6, 0.4, -1.4], { fov: 36 });
sh(48.08, '18 Oh, a bed!', [3.2, 0.55, 0.3], [3.55, 0.4, -1.0], { fov: 34 });
sh(50.98, '19 Rest your head', [3.1, 1.0, 0.6], [3.8, 0.3, -1.3], { fov: 42, light: HUSH });
sh(54.0, '20 Pretend sleep', [3.0, 0.8, -0.1], [3.8, 0.3, -1.3], { fov: 36, light: HUSH });
sh(56.93, '21 This is a fan', [3.2, 0.5, 0.6], [3.45, 2.1, -0.3], { fov: 52 });
sh(60.2, '22 Round and round: Oh, a fan', [2.4, 0.9, 0.8], [3.45, 1.5, -0.6], { fov: 56 });
sh(64.58, '23 Round and round and round it goes', [1.6, 0.9, 0.9], [3.3, 1.1, -0.8], { fov: 62 });
// ---- act IV: the bridge (68.91-91.54) and the kitchen
sh(68.91, '24 The fan slows; Leo sits up', [3.0, 0.7, 0.6], [3.7, 0.4, -1.3], { fov: 44 });
sh(72.5, '25 Mommy comes round the bed', [1.8, 0.9, 0.4], [2.9, 0.7, -1.2], { fov: 50 });
sh(75.4, '26 Leo leads the way', [0.6, 0.9, -0.1], [2.3, 0.6, -0.45], { fov: 46, to: [-0.3, 0.9, -0.1], look2: [1.2, 0.6, -0.45] });
sh(79.4, '27 Across the room', [-2.0, 0.9, 0.1], [0.3, 0.6, -0.4], { fov: 48, to: [-2.6, 0.9, 0.2] });
sh(84.0, '28 The kitchen', [-4.1, 1.0, 1.2], [-1.8, 0.7, -0.6], { fov: 54, to: [-3.8, 1.0, 1.3] });
sh(88.0, '29 Look up at the fridge', [-1.2, 0.6, 0.5], [-3.6, 1.0, -1.5], { fov: 46 });
sh(91.54, '30 This is a fridge', [-1.4, 1.0, 0.1], [-3.7, 1.0, -1.8], { fov: 44 });
sh(93.55, '31 The door opens', [-2.0, 0.9, 0.3], [-4.0, 1.0, -1.8], { fov: 38 });
sh(96.92, '32 Oh, a fridge!', [-2.2, 0.6, 0.0], [-3.3, 0.7, -1.1], { fov: 36 });
sh(99.88, '33 Cold, cold, cold inside', [-4.05, 1.35, -2.15], [-3.4, 0.85, -1.0], { fov: 62 });
sh(102.0, '34 He shuts the door', [-2.2, 0.9, 0.4], [-4.1, 0.8, -1.2], { fov: 42 });
// ---- cup (104.88-117.65)
sh(104.88, '35 This is a cup', [-1.2, 1.0, -0.4], [-2.3, 0.85, -1.9], { fov: 42 });
sh(108.2, '36 Take your cup', [-2.4, 0.65, -0.1], [-2.45, 0.55, -1.3], { fov: 34 });
sh(110.2, '37 Oh, a cup!', [-2.3, 0.6, 0.0], [-2.5, 0.5, -1.3], { fov: 32 });
sh(113.32, '38 Sip, sip, sip, sip, sip', [-2.4, 0.8, 0.4], [-2.45, 0.55, -1.3], { fov: 36 });
// ---- ending (119.26-143.39) and outro
sh(117.65, '39 Cups down; the little hug', [-1.0, 0.9, 1.2], [-3.0, 0.6, -0.5], { fov: 46, light: GLOW });
sh(119.26, '40 Mommy, Mommy, now I know', [-3.1, 0.8, 1.5], [-3.15, 0.62, -0.3], { fov: 38, to: [-3.1, 0.8, 1.2], light: GLOW });
sh(124.24, '41 Sofa, TV, bed and fan', [-1.4, 0.9, 1.0], [-3.3, 0.65, -0.3], { fov: 38, light: GLOW });
sh(127.22, '42 Fridge and cup: yes, I can', [-1.5, 0.8, 0.9], [-3.3, 0.7, -0.3], { fov: 36, light: GLOW });
sh(130.86, '43 Learn and play', [-3.1, 1.0, 2.4], [-3.1, 0.7, -0.3], { fov: 50, light: GLOW });
sh(137.86, '44 Hip, hip, hip, hooray!', [-3.1, 0.9, 2.4], [-3.1, 0.7, -0.3], { fov: 48, to: [-3.1, 1.5, 2.6], light: GLOW });
sh(143.5, '45 A big hug', [-3.1, 0.8, 1.6], [-3.15, 0.65, -0.3], { fov: 38, light: SUNSET });
sh(148.6, '46 Leo fetches his drawing', [-2.7, 0.9, 1.0], [-3.2, 0.55, -1.0], { fov: 44, light: SUNSET });
sh(151.5, '47 The drawing goes on the fridge', [-2.4, 0.8, 0.2], [-3.9, 0.85, -1.7], { fov: 38, light: SUNSET });
sh(155.4, '48 Home sweet home', [-0.6, 1.0, 1.8], [-3.5, 0.8, -1.4], { fov: 46, to: [0.4, 1.4, 2.8], look2: [-3.2, 0.85, -1.4], light: SUNSET });

const lineAt = (t) => { let k = 0; T.lines.forEach((l, i) => { if (l.start <= t + 0.5) k = i; }); return k; };
const r2 = (x) => Math.round(x * 1000) / 1000;
fs.writeFileSync(new URL('./cams-orig.json', import.meta.url), JSON.stringify(S.map((v) => v.cam), null, 1)); // the hand-made design cameras, input of cam-solve.mjs
let SOLVED = {}; try { SOLVED = JSON.parse(fs.readFileSync(new URL('./cams-solved.json', import.meta.url))); } catch {}
S.forEach((v, k) => { const c = SOLVED[k + 1]; if (c && !c.keep) v.cam = { from: c.from, look: c.look, fov: c.fov, ...(c.to ? { to: c.to, look2: c.look2 } : {}) }; });
const shots = S.map((v, k) => { const end = S[k + 1]?.t ?? DUR; if (end - v.t < 1.6) throw new Error(`short shot ${v.title}`); const i = lineAt(v.t);
  return { title: v.title, line_from: i, line_to: i, start_override: r2(v.t), end_override: r2(end), setting: { home54: true }, actors: [], camera: { home54: v.cam, dof: 'off', transition: v.transition }, lighting: v.light }; });
if (process.env.DRY) { console.log(shots.length, 'shots'); process.exit(0); }
for (const o of (await call('GET', `/api/episodes/${EP}`)).scene_shots || []) await call('DELETE', `/api/scene-shots/${o.id}`);
for (const s of shots) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); await call('PUT', `/api/scene-shots/${c.id}`, s); }
console.log('shots', shots.length, 'episode', EP);
