// v2 shot list of "Jolly Old Saint Nicholas" (episode 52): cameras and light only; the performance is client/src/engine/Nick7*.js (setting.nick7). Spine: v2/PLAN-V2.md.
// usage: STUDIO_URL=<private server> node projects/ep52-jolly-old-saint-nicholas/direction-v2.mjs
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
// v3: indoor cameras pull back (heads were being cut) and stay inside the (enlarged) room
const inRoom = (p) => p[0] > -2.2 && p[0] < 8.3 && p[2] > -2.9 && p[2] < 3.0 && p[1] < 2.3;
const back = (from, look, fov) => {
  if (!inRoom(from) || from[2] < -2.5) return [from, fov + (from[2] < -2.5 ? 8 : 0)];
  const d = Math.hypot(from[0] - look[0], from[1] - look[1], from[2] - look[2]); if (d < 0.5 || d > 4.5) return [from, fov];
  const s = d < 1.5 ? 1.45 : 1.25; let f = from.map((v, i) => look[i] + (v - look[i]) * s);
  f = [Math.min(8.2, Math.max(-2.1, f[0])), Math.min(2.2, Math.max(0.45, f[1])), Math.min(2.95, Math.max(-2.8, f[2]))];
  return [f.map((v) => Math.round(v * 100) / 100), fov + 4];
};
const sh = (t, title, from0, look, o0 = {}) => {
  const [from, fov] = back(from0, look, o0.fov || 40); const o = { ...o0, fov }; const { light = NIGHT_IN, transition = 'cut', ...cam } = o; S.push({ t, title, cam: { from, look, ...cam }, light, transition }); };
const M = MID_IN, MO = MORN_IN;
// ---- prologue
sh(0.0, '1 Holly Lane at dusk', [3.0, 1.3, 15.2], [-3.0, 2.0, 4.0], { fov: 48, light: NIGHT_OUT });
sh(2.0, '2 Boots land in the hearth', [3.6, 1.3, 0.8], [1.3, 0.9, -1.8], { fov: 50 });
sh(3.4, '3 He hears little feet and freezes', [2.6, 1.5, 2.0], [0.6, 0.8, -1.5], { fov: 52 });
// ---- act I: the whisper
sh(6.2, '4 Posy points up at the doll', [-0.1, 1.25, 0.6], [1.0, 1.0, -1.4], { fov: 44 });
sh(8.0, '5 Up the stool', [0.4, 1.0, 0.8], [1.1, 0.9, -1.4], { fov: 48 });
sh(9.9, '6 Lean your ear this way', [-0.15, 0.95, -0.75], [1.2, 1.0, -1.7], { fov: 30 });
sh(12.0, '7 Finger to lips (hall behind)', [0.2, 1.1, 0.6], [1.0, 0.95, -1.6], { fov: 46 });
sh(14.6, '8 Pepper sniffs the boot', [1.2, 0.9, 0.6], [0.8, 0.3, -1.2], { fov: 46 });
sh(15.8, '9 Johnny goes out with the carrot', [1.5, 1.3, 1.5], [-0.8, 0.8, 2.6], { fov: 50 });
sh(18.6, '10 Christmas Eve is coming soon', [-0.6, 0.95, 0.0], [1.2, 0.95, -1.9], { fov: 40, to: [-0.4, 0.95, -0.05] });
sh(22.2, '11 Dear old man', [-0.2, 0.9, -0.55], [1.15, 0.85, -1.8], { fov: 31 });
sh(25.3, '12 Whisper what you will bring to me', [-0.5, 1.0, -0.4], [1.2, 1.0, -1.75], { fov: 34 });
sh(28.9, '13 Tell me if you can', [-0.1, 1.0, -0.25], [1.25, 0.95, -1.7], { fov: 38 });
sh(31.3, '14 Rose rocks the baby behind her lit window', [-4.8, 1.25, 0.05], [-6.9, 1.12, 0.1], { fov: 30, light: NIGHT_OUT });
// ---- act II: the plan
sh(33.3, '15 The clock strikes twelve', [2.7, 1.25, -0.2], [0.5, 1.4, -2.9], { fov: 46, light: M });
sh(36.7, '16 Fast asleep', [-0.5, 0.95, 0.3], [1.0, 0.9, -1.7], { fov: 40, light: M });
sh(39.2, '17 Down the chimney', [2.3, 0.95, -2.8], [2.1, 0.8, -1.0], { fov: 52, light: M });
sh(43.2, '18 With your pack you will creep', [-0.9, 1.0, 0.5], [1.0, 0.7, -1.2], { fov: 46, light: M });
sh(46.2, '19 All the stockings you will find', [0.7, 1.3, -0.4], [2.4, 1.3, -2.4], { fov: 36, to: [1.6, 1.3, -0.5], light: M });
sh(49.8, '20 Family photo', [2.2, 1.0, 0.1], [2.3, 0.8, -1.8], { fov: 40, light: M });
sh(52.3, '21 Mine will be the shortest one', [0.8, 1.25, 1.0], [2.0, 0.8, -1.6], { fov: 48, light: M });
sh(56.4, '22 You will be sure to know', [0.9, 1.2, 0.9], [1.9, 0.8, -1.7], { fov: 46, light: M });
// ---- act III: the wishes
sh(59.3, '23 Johnny wants a pair of skates', [2.5, 1.05, 0.6], [3.2, 0.8, -1.8], { fov: 40, light: M });
sh(63.3, '24 Susy wants a dolly', [2.2, 1.0, 0.5], [2.33, 0.8, -1.6], { fov: 38, light: M });
sh(65.9, '25 Nelly wants a story book', [2.9, 1.0, 0.4], [2.7, 0.7, -2.0], { fov: 42, light: M });
sh(69.5, '26 Dolls are folly', [2.6, 1.1, 0.8], [2.4, 0.8, -1.8], { fov: 46, light: M });
sh(72.3, '27 My little brain', [1.6, 1.0, 0.3], [1.9, 0.8, -1.7], { fov: 40, light: M });
sh(76.5, '28 The wisest', [2.5, 1.2, 1.0], [2.4, 0.8, -1.8], { fov: 52, light: M });
sh(78.6, '29 Choose for me', [2.8, 1.0, 0.6], [2.2, 0.8, -1.8], { fov: 44, light: M });
sh(80.7, '30 What you think is nicest', [1.9, 1.0, 0.1], [2.1, 0.9, -1.8], { fov: 38, light: M });
// ---- act IV: midnight
sh(85.0, '31 Goodnight: everyone to their own room', [1.2, 1.4, 2.4], [-1.0, 0.7, -1.4], { fov: 56, light: M });
sh(88.6, '32 Down the corridor to bed', [2.6, 1.3, -3.6], [-1.6, 0.8, -3.9], { fov: 56, light: M });
sh(91.0, '33 Susy climbs into her bed', [-2.7, 1.5, 0.1], [-3.9, 0.55, -1.3], { fov: 50, light: M });
sh(93.2, '34 Johnny hops into his racing bed', [-2.4, 1.5, -5.0], [-3.9, 0.5, -6.7], { fov: 52, light: M });
sh(95.4, '35 Posy into her cot', [1.9, 1.5, -5.0], [3.0, 0.5, -6.6], { fov: 52, light: M });
sh(97.6, '36 Nelly and Snowdrop tuck in', [-0.5, 1.5, -5.0], [-1.2, 0.5, -6.7], { fov: 54, light: M });
sh(99.5, '37 The cuckoo wakes him', [1.9, 1.2, -0.3], [0.5, 1.45, -2.4], { fov: 44, light: M });
sh(102.4, '38 He jolts awake', [2.2, 1.1, -0.3], [0.9, 0.9, -1.8], { fov: 40, light: M });
sh(106.0, '39 He creeps with the sack', [-0.9, 1.0, 0.5], [0.8, 0.7, -0.6], { fov: 46, light: M });
sh(109.5, '40 The fallen boot', [1.3, 1.2, 2.5], [-0.7, 0.5, 2.9], { fov: 34, light: M });
sh(112.5, '41 Skates from the sack', [1.4, 1.1, -1.0], [3.0, 0.95, -1.85], { fov: 42, light: M });
sh(116.8, '42 The dolly for Susy', [3.1, 1.2, 0.0], [3.0, 0.95, -1.85], { fov: 40, light: M });
sh(119.0, '43 The storybook for Nelly', [1.5, 1.15, -0.8], [3.0, 0.9, -1.85], { fov: 40, light: M });
sh(123.0, '44 Biscuits and a bow for Pepper', [1.9, 1.5, 0.5], [2.4, 0.6, -1.9], { fov: 40, light: M });
sh(127.0, '45 Skates and dolly', [1.0, 1.4, -0.6], [2.2, 0.8, -1.9], { fov: 38, light: M });
sh(131.0, '46 The book', [2.7, 1.2, 0.5], [2.1, 0.8, -1.9], { fov: 42, light: M });
sh(133.5, '47 Measuring the tiniest stocking', [1.0, 1.3, -0.2], [0.0, 0.4, -2.0], { fov: 46, light: M });
sh(137.5, '48 The teddy under the stocking', [0.4, 1.5, 2.2], [1.9, 0.6, -1.9], { fov: 46, light: M });
sh(140.5, '49 Santa tiptoes past the sleeping rooms', [3.0, 1.35, 1.8], [1.4, 0.8, -0.6], { fov: 48, light: M });
sh(143.0, '50 Up the chimney', [3.3, 1.2, -1.5], [2.3, 1.0, -2.4], { fov: 40, light: M });
sh(146.0, '51 Out of the chimney onto the roof', [4.2, 6.2, 0.6], [2.3, 5.7, -2.6], { fov: 30, light: NIGHT_OUT });
sh(149.6, '52 The sleigh over Holly Lane', [0.0, 2.5, 14.5], [1.0, 9.0, 5.0], { fov: 40, light: NIGHT_OUT });
// ---- act V: morning
sh(152.2, '53 Posy tiptoes out of her room', [0.6, 1.25, 0.2], [-1.6, 0.6, -2.8], { fov: 54, light: MO });
sh(154.0, '54 Everyone runs to the hearth', [-0.4, 1.4, 1.4], [2.0, 0.6, -1.3], { fov: 56, light: MO });
sh(156.6, '55 Posy hugs the teddy', [0.0, 1.3, 1.4], [1.9, 0.8, -1.8], { fov: 52, light: MO });
sh(159.0, '56 Skates, dolly, book', [2.6, 0.9, 0.3], [2.6, 0.75, -2.0], { fov: 40, light: FINALE });
sh(162.4, '57 Everyone holds up a gift', [2.3, 0.9, 0.5], [2.3, 0.75, -2.0], { fov: 38, light: FINALE });
sh(164.0, '58 The empty chair', [-0.1, 1.0, 0.3], [1.0, 0.7, -1.7], { fov: 40, light: FINALE });
sh(165.8, '59 They run for the door', [1.2, 1.2, 1.2], [-1.4, 0.7, 3.0], { fov: 50, light: MO });
sh(168.2, '60 The village in the morning', [2.0, 1.2, 15.4], [-1.0, 1.5, 4.0], { fov: 48, light: MORN_OUT });
sh(171.5, '61 The children spot Santa', [-1.85, 0.7, 8.0], [-1.85, 1.1, 4.1], { fov: 36, light: MORN_OUT });
sh(174.0, '62 Santa waves back from the sleigh', [-1.7, 1.5, 0.4], [0.0, 1.35, -0.76], { fov: 32, frame: 'sleigh', light: MORN_OUT });
sh(176.0, '63 The house in morning snow', [-8.0, 6.0, -9.0], [0.5, 2.0, 2.0], { fov: 42, light: MORN_OUT });

const lineAt = (t) => { let k = 0; T.lines.forEach((l, i) => { if (l.start <= t + 0.5) k = i; }); return k; };
const r2 = (x) => Math.round(x * 1000) / 1000;
const shots = S.map((v, k) => { const end = S[k + 1]?.t ?? T.duration; if (end - v.t < 1.2) throw new Error(`short shot ${v.title}`); const i = lineAt(v.t);
  return { title: v.title, line_from: i, line_to: i, start_override: r2(v.t), end_override: r2(end), setting: { nick11: true }, actors: [], camera: { toy: v.cam, dof: 'off', transition: v.transition }, lighting: v.light }; });
if (process.env.DRY) { console.log(shots.length, 'shots'); process.exit(0); }
for (const o of (await call('GET', `/api/episodes/${EP}`)).scene_shots || []) await call('DELETE', `/api/scene-shots/${o.id}`);
for (const s of shots) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); await call('PUT', `/api/scene-shots/${c.id}`, s); }
console.log('shots', shots.length, 'episode', EP);
