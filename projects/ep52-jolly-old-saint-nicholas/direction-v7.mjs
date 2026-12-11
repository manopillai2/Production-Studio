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
  const [from, fov] = o0.raw ? [from0, o0.fov || 40] : back(from0, look, o0.fov || 40); const o = { ...o0, fov }; const { light = NIGHT_IN, transition = 'cut', raw, ...cam } = o; S.push({ t, title, cam: { from, look, ...cam }, light, transition }); };
const M = MID_IN, MO = MORN_IN;
const DARK_LR = { preset: 'day', cine: { hemi: { sky: '#a9bbe6', ground: '#5a6385', i: 0.14 }, sun: { color: '#dfe8ff', i: 0.12, pos: [0.35, 0.65, 0.68] }, rim: { color: '#cfdcff', i: 0.2 }, env: 0.06, bg: '#22346e' }, grade: grade({ vignette: 0.24 }), hq: NIGHT_IN.hq };
const DARK_BED = { preset: 'day', cine: { hemi: { sky: '#a4b6ea', ground: '#5a6387', i: 0.36 }, sun: { color: '#d8e4ff', i: 0.26, pos: [-0.5, 0.6, 0.5] }, rim: { color: '#cfdcff', i: 0.3 }, env: 0.1, bg: '#22346e' }, grade: grade({ vignette: 0.2 }), hq: NIGHT_IN.hq };
const toDark = (base, to, a) => ({ ...base, keys: [{ t: 0, cine: base.cine, grade: base.grade }, { t: a, cine: base.cine, grade: base.grade }, { t: a + 1.2, cine: to.cine, grade: to.grade }] });

// ---- prologue
sh(0.0, '1 Holly Lane at dusk', [3.0, 1.3, 15.2], [-3.0, 2.0, 4.0], { fov: 48, light: NIGHT_OUT });
sh(2.0, '2 Boots land in the hearth', [1.6, 1.15, 1.1], [1.3, 0.9, -1.8], { fov: 50 });
sh(3.4, '3 He hears little feet and freezes', [2.6, 1.5, 2.0], [0.6, 0.8, -1.5], { fov: 52 });
// ---- act I: the whisper
sh(6.2, '4 Posy points up at the doll', [-0.1, 1.25, 0.6], [1.0, 1.0, -1.4], { fov: 44 });
sh(8.0, '5 Up the stool', [0.4, 1.0, 0.8], [1.1, 0.9, -1.4], { fov: 48 });
sh(9.9, '6 Lean your ear this way', [-0.15, 0.95, -0.75], [1.0, 1.1, -1.7], { fov: 36 });
sh(12.0, '7 Finger to lips (hall behind)', [0.2, 1.1, 0.6], [1.0, 0.95, -1.6], { fov: 46 });
sh(14.6, '8 Pepper sniffs the boot', [1.2, 0.9, 0.6], [0.8, 0.55, -1.2], { fov: 50 });
sh(15.8, '9 Johnny goes out with the carrot', [1.5, 1.3, 1.5], [-0.8, 0.8, 2.6], { fov: 50 });
sh(18.6, '10 Christmas Eve is coming soon', [-0.6, 0.95, 0.0], [1.2, 0.95, -1.9], { fov: 40, to: [-0.4, 0.95, -0.05] });
sh(22.2, '11 Dear old man', [-0.2, 0.9, -0.55], [1.0, 0.95, -1.8], { fov: 37 });
sh(25.3, '12 Whisper what you will bring to me', [-0.5, 1.0, -0.4], [1.1, 1.05, -1.75], { fov: 38 });
sh(28.9, '13 Tell me if you can', [-0.1, 1.0, -0.25], [1.25, 0.95, -1.7], { fov: 38 });
sh(31.3, '14 Rose rocks the baby behind her lit window', [-4.8, 1.25, 0.05], [-6.9, 1.12, 0.1], { fov: 30, light: NIGHT_OUT });
// ---- act II: the plan
sh(33.3, '15 The clock strikes twelve', [2.7, 1.25, -0.2], [0.5, 1.4, -2.9], { fov: 46, light: M });
sh(36.7, '16 Fast asleep', [-0.9, 1.35, 0.9], [1.0, 0.95, -1.7], { fov: 40, light: M });
sh(39.2, '17 Down the chimney', [2.6, 1.2, 0.2], [1.0, 0.9, -1.8], { fov: 42, light: M });
sh(43.2, '18 With your pack you will creep', [-0.9, 1.0, 0.5], [1.0, 0.7, -1.2], { fov: 46, light: M });
sh(46.2, '19 All the stockings you will find', [0.7, 1.3, -0.4], [1.3, 1.3, -2.4], { fov: 36, to: [1.6, 1.3, -0.5], light: M });
sh(49.8, '20 Family photo', [1.9, 1.1, 0.3], [1.6, 0.85, -1.8], { fov: 44, light: M });
sh(52.3, '21 Mine will be the shortest one', [0.8, 1.25, 1.0], [2.0, 1.15, -1.6], { fov: 48, light: M });
sh(56.4, '22 You will be sure to know', [1.4, 1.0, 1.3], [2.2, 1.05, -1.7], { fov: 42, light: M });
// ---- act III: the wishes
sh(59.3, '23 Johnny wants a pair of skates', [2.5, 1.05, 0.6], [2.0, 0.85, -1.8], { fov: 42, light: M });
sh(63.3, '24 Susy wants a dolly', [2.2, 1.0, 0.5], [1.9, 0.85, -1.6], { fov: 42, light: M });
sh(65.9, '25 Nelly wants a story book', [2.9, 1.0, 0.4], [2.2, 0.8, -2.0], { fov: 44, light: M });
sh(69.5, '26 Dolls are folly', [2.6, 1.1, 0.8], [2.1, 0.8, -1.8], { fov: 46, light: M });
sh(72.3, '27 My little brain', [1.6, 1.0, 0.3], [1.7, 0.85, -1.7], { fov: 42, light: M });
sh(76.5, '28 The wisest', [2.5, 1.2, 1.0], [2.4, 1.1, -1.8], { fov: 52, light: M });
sh(78.6, '29 Choose for me', [2.8, 1.0, 0.6], [2.2, 0.8, -1.8], { fov: 44, light: M });
sh(80.7, '30 What you think is nicest', [1.9, 1.0, 0.1], [1.7, 0.95, -1.8], { fov: 42, light: M });
// ---- act IV: midnight
sh(85.0, '31 Goodnight: everyone to their own room', [1.2, 1.4, 2.4], [-1.0, 0.7, -1.4], { fov: 56, light: M });
sh(89.0, '32 The house is quiet, Santa dozes by the fire', [2.2, 1.1, -0.3], [0.9, 0.9, -1.8], { fov: 40, light: M });
sh(95.6, '33 Susy climbs into her bed', [-2.7, 1.5, 0.1], [-3.9, 0.8, -1.3], { fov: 50, light: M });
sh(99.5, '37 The cuckoo wakes him', [1.9, 1.2, -0.3], [0.5, 1.45, -2.4], { fov: 44, light: M });
sh(102.5, '34 Johnny hops into his racing bed and switches off his light', [-2.4, 1.5, -5.0], [-3.9, 0.5, -6.7], { fov: 52, light: toDark(M, DARK_BED, 0.5) });
sh(105.2, '36 Nelly and Snowdrop tuck in', [-0.5, 1.5, -5.0], [-1.2, 0.5, -6.7], { fov: 54, light: toDark(M, DARK_BED, 3.4) });
sh(108.9, '35 Posy snuggles in her cot, light off', [1.9, 1.5, -5.0], [3.0, 0.5, -6.6], { fov: 52, light: toDark(M, DARK_BED, 0.1) });
// ---- Santa works in his own pool of light (the whole house is dark)
sh(111.2, '41 Skates from the sack', [4.0, 1.4, -1.5], [2.85, 1.1, -1.95], { fov: 68, light: DARK_LR, raw: true });
sh(115.4, '42 The dolly for Susy: out of the sack', [4.0, 1.4, -1.5], [2.85, 1.1, -1.95], { fov: 68, light: DARK_LR, raw: true });
sh(117.5, '43 He sets the dolly down', [2.3, 0.68, -2.9], [2.35, 0.82, -2.0], { fov: 92, light: DARK_LR, raw: true });
sh(119.4, '44 The second doll', [0.9, 1.5, 0.1], [2.2, 0.78, -2.0], { fov: 58, light: DARK_LR, raw: true });
sh(123.4, '45 The storybook: out of the sack', [4.0, 1.4, -1.5], [2.85, 1.1, -1.95], { fov: 68, light: DARK_LR, raw: true });
sh(125.9, '46 He lays the book down', [2.3, 0.68, -2.9], [2.35, 0.82, -2.0], { fov: 92, light: DARK_LR, raw: true });
sh(127.8, '47 The teddy: out of the sack', [4.0, 1.4, -1.5], [2.85, 1.1, -1.95], { fov: 68, light: DARK_LR, raw: true });
sh(130.1, '48 The teddy under the stocking', [2.3, 0.68, -2.9], [2.35, 0.82, -2.0], { fov: 92, light: DARK_LR, raw: true });
sh(133.4, '49 Biscuits and a yarn ball for the pets', [-2.0, 1.55, -0.3], [-0.3, 0.75, -2.0], { fov: 62, light: DARK_LR, raw: true });
sh(135.6, '50 He kneels: biscuits for Pepper and a bow ball for Snowdrop', [-2.0, 1.5, -0.9], [-0.5, 0.75, -2.0], { fov: 66, light: DARK_LR, raw: true });
sh(139.8, '51 Santa tiptoes back past the sleeping rooms', [3.0, 1.35, 1.8], [1.4, 0.8, -0.6], { fov: 48, light: DARK_LR });
sh(143.0, '52 Up the chimney', [3.3, 1.2, -1.5], [2.3, 1.0, -2.4], { fov: 40, light: DARK_LR });
sh(146.0, '53 Out of the chimney onto the roof', [4.2, 6.2, 0.6], [2.3, 6.3, -2.6], { fov: 34, light: NIGHT_OUT });
sh(149.6, '54 The sleigh over Holly Lane', [0.0, 2.5, 14.5], [1.0, 7.0, 5.0], { fov: 40, light: NIGHT_OUT });
// ---- act V: morning
sh(152.2, '55 The children walk slowly into the living room', [0.6, 1.25, 0.2], [0.0, 0.6, -2.8], { fov: 62, light: MO });
sh(154.6, '56 Everyone walks to the hearth', [-0.4, 1.4, 1.4], [2.0, 0.6, -1.3], { fov: 56, light: MO });
sh(157.6, '57 Posy hugs the teddy', [0.0, 1.3, 1.4], [1.9, 0.8, -1.8], { fov: 52, light: MO });
sh(160.0, '58 Skates, dolly, book', [2.6, 0.9, 0.3], [2.6, 0.75, -2.0], { fov: 40, light: FINALE });
sh(162.0, '59 Everyone holds up a gift', [2.3, 0.9, 0.5], [2.3, 0.75, -2.0], { fov: 38, light: FINALE });
sh(163.6, '60 They stroll toward the hall', [-0.1, 1.0, 0.3], [1.0, 0.7, -1.7], { fov: 40, light: FINALE });
sh(165.6, '61 Johnny opens the front door', [1.2, 1.2, 1.2], [-1.4, 0.7, 3.0], { fov: 50, light: MO });
sh(169.6, '62 The children step out onto the porch', [0.2, 1.2, 9.2], [-1.6, 1.0, 4.3], { fov: 38, light: MORN_OUT });
sh(172.0, '63 The children spot Santa', [-1.85, 0.7, 8.0], [-1.85, 1.1, 4.1], { fov: 36, light: MORN_OUT });
sh(174.6, '64 Santa waves back from the sleigh', [-1.7, 1.5, 0.4], [0.0, 1.35, -0.76], { fov: 32, frame: 'sleigh', light: MORN_OUT });
sh(177.0, '65 The house in morning snow', [-8.0, 6.0, -9.0], [0.5, 2.0, 2.0], { fov: 42, light: MORN_OUT });

const lineAt = (t) => { let k = 0; T.lines.forEach((l, i) => { if (l.start <= t + 0.5) k = i; }); return k; };
const r2 = (x) => Math.round(x * 1000) / 1000;
const shots = S.map((v, k) => { const end = S[k + 1]?.t ?? T.duration; if (end - v.t < 1.2) throw new Error(`short shot ${v.title}`); const i = lineAt(v.t);
  return { title: v.title, line_from: i, line_to: i, start_override: r2(v.t), end_override: r2(end), setting: { nick12: true }, actors: [], camera: { toy: v.cam, dof: 'off', transition: v.transition }, lighting: v.light }; });
if (process.env.DRY) { console.log(shots.length, 'shots'); process.exit(0); }
for (const o of (await call('GET', `/api/episodes/${EP}`)).scene_shots || []) await call('DELETE', `/api/scene-shots/${o.id}`);
for (const s of shots) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); await call('PUT', `/api/scene-shots/${c.id}`, s); }
console.log('shots', shots.length, 'episode', EP);
