// Cameras, light and render-tier settings for "Ring Your Little Bells" V4 (episode 3), "Bell Point at Sunrise" (45 shots).
// The performance is client/src/engine/Bells4.js and Bells4Set.js; the plan is DIRECTION-PLAN.md (shot numbers match; camera coordinates (e,u,h) = picture-left, toward camera, height).
// usage: node projects/ep03-ring-your-little-bells-hq/direction.mjs   (server on 5175; DRY=1 only counts)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url)); const B = 'http://localhost:5175';
const EP = 3;
const D = JSON.parse(fs.readFileSync(path.join(DIR, '../../client/src/engine/bells4-data.json'), 'utf8'));
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${JSON.stringify(j)}`); return j; };
const W = ([e, u, h]) => [-e, h, u]; // (e,u,h) -> world [x,y,z]
const lerp = (a, b, k) => a + (b - a) * k; const sm = (x) => { const c = Math.min(1, Math.max(0, x)); return c * c * (3 - 2 * c); };
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); const toHex = (a) => '#' + a.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
const mixC = (a, b, k) => toHex(hex(a).map((v, i) => lerp(v, hex(b)[i], k)));
const sunDir = (el) => { const e = el * Math.PI / 180; return [0, Math.sin(e), Math.cos(e)]; };
const SUN_EL = [[0, -30], [91, -22], [103.3, -2], [106.6, 1.5], [115.73, 11.3], [123.2, 15], [139.7, 18]];
const sunEl = (t) => { let a = SUN_EL[0], b = SUN_EL.at(-1); for (let i = 0; i < SUN_EL.length - 1; i++) if (t >= SUN_EL[i][0] && t <= SUN_EL[i + 1][0]) { a = SUN_EL[i]; b = SUN_EL[i + 1]; break; } const w = t <= a[0] ? 0 : t >= b[0] ? 1 : sm((t - a[0]) / (b[0] - a[0])); return lerp(a[1], b[1], w); };
const CAMF = [-2.0, 0.35, -7.4];
// light phases: t, hemi sky, ground, i, key colour, i, key pos, rim colour, i, grade
const PH = [
  [0, '#6B88CC', '#6F78A8', 0.42, '#FFE4C4', 1.5, [1.5, 2.4, 4.0], '#CFDDFF', 1.5, { exposure: 1.0, temp: -0.30, sat: 1.0, contrast: 1.06, bloom: 0.45, threshold: 0.8, vignette: 0.30 }],
  [29.4, '#7690D2', '#7C80AC', 0.5, '#FFE4CC', 1.7, [1.6, 2.4, 4.0], '#CFDDFF', 1.4, { exposure: 1.0, temp: -0.18, sat: 1.04, contrast: 1.05, bloom: 0.42, threshold: 0.8, vignette: 0.28 }],
  [57.9, '#8C94D4', '#8C88B0', 0.62, '#FFE0CC', 1.9, [1.6, 2.2, 4.0], '#E6C9E0', 1.3, { exposure: 1.0, temp: -0.08, sat: 1.08, contrast: 1.05, bloom: 0.42, threshold: 0.8, vignette: 0.28 }],
  [75, '#9C94D0', '#9488AC', 0.62, '#FFD8C8', 1.9, [1.5, 2.0, 4.0], '#C8DAFF', 1.6, { exposure: 1.0, temp: -0.22, sat: 1.04, contrast: 1.08, bloom: 0.45, threshold: 0.8, vignette: 0.28 }],
  [91.15, '#B49CCC', '#A89098', 0.78, '#FFD3A6', 2.2, [1.2, 1.8, 4.0], '#FFC27A', 1.0, { exposure: 1.0, temp: 0.08, sat: 1.04, contrast: 1.02, bloom: 0.38, threshold: 0.82, vignette: 0.34 }],
  [103.3, '#D8B0B8', '#C0A098', 0.9, '#FFC889', 2.6, [0.4, 1.2, 4.0], '#FFB070', 0.9, { exposure: 1.12, temp: -0.15, sat: 1.06, contrast: 1.05, bloom: 0.42, threshold: 0.8, vignette: 0.30 }],
  [115.73, '#EAC8A8', '#D0B09A', 1.15, '#FFD9A0', 2.9, [0.0, 1.2, 5.9], '#FFC27A', 0.8, { exposure: 1.04, temp: 0.2, sat: 1.08, contrast: 1.05, bloom: 0.4, threshold: 0.86, vignette: 0.22 }],
  [123.2, '#CFE0F6', '#E6D2C0', 1.15, '#FFE2B0', 2.9, [0.2, 1.6, 5.8], '#FFE7C0', 0.5, { exposure: 1.0, temp: 0.28, sat: 1.1, contrast: 1.05, bloom: 0.4, threshold: 0.86, vignette: 0.2 }],
];
const phase = (t) => { let a = PH[0], b = PH.at(-1); for (let i = 0; i < PH.length - 1; i++) if (t >= PH[i][0] && t <= PH[i + 1][0]) { a = PH[i]; b = PH[i + 1]; break; } const k = t <= a[0] ? 0 : t >= b[0] ? 1 : sm((t - a[0]) / (b[0] - a[0]));
  const g = {}; for (const key of Object.keys(a[9])) g[key] = lerp(a[9][key], b[9][key], k);
  return { hemi: { sky: mixC(a[1], b[1], k), ground: mixC(a[2], b[2], k), i: lerp(a[3], b[3], k) }, sun: { color: mixC(a[4], b[4], k), i: lerp(a[5], b[5], k), pos: a[6].map((v, i) => lerp(v, b[6][i], k)) }, rim: { color: mixC(a[7], b[7], k), i: lerp(a[8], b[8], k) }, grade: { shadows: '#18224A', highlights: '#FFF1DE', ...g } }; };
const AO = { W: [0.55, 0.40], M: [0.45, 0.25], C: [0.30, 0.12], Mac: [0.25, 0.08], T: [0.40, 0.30] };
const lightAt = (t, o = {}) => { const p = phase(t); const [ao, aoR] = AO[o.ao || 'M']; const hq = { ao, aoR, envRate: o.rate || 2, ...(o.envAt ? { envAt: o.envAt } : {}), ...(o.shaft ? { shaft: o.shaft } : {}) };
  const el = Math.max(6, sunEl(t)); const key = t >= 103 ? { ...p.sun, pos: sunDir(el).map((v) => v * 6) } : p.sun;
  return { preset: 'day', cine: { hemi: p.hemi, sun: key, rim: p.rim, env: t < 91 ? 0.3 : 0.34 }, grade: p.grade, hq }; };
const TRIO = (t) => (t < 91.5 ? [0, 0.65, 0] : [-0.4, 0.65, 0.5]);
const V = []; const sh = (t, title, from, o = {}) => V.push({ t, title, from, o });
const moonPos = [5, 24, -70];
// act 1: the call (moon, stars, lanterns)
sh(0, '1 Moon hush: the trio on the shore', [1.2, 6.2, 2.2], { to: [0.3, 3.4, 0.8], look: [0.5, 2.3, -3], look2: [0, 0.85, 0], fov: 42, fov2: 34, ao: 'W', dof: 0.6, shaft: { pos: moonPos, k: 0.3, color: '#CFDDFF' } });
sh(6.5, '2 Chorus 1: ding-a-ling', [0.2, 2.8, 0.7], { to: [0.16, 2.58, 0.7], fov: 34, ao: 'M' });
sh(8.7, '3 Chorus 1: hear our little bells (cupped ears)', [0.8, 2.2, 0.68], { fov: 30, ao: 'M' });
sh(11.45, '4 Chorus 1: Leo answers', [-0.7, 2.0, 0.62], { fov: 30, ao: 'M' });
sh(14.15, '5 Chorus 1: come and ring (Boy hesitates)', [0.1, 1.8, 0.66], { fov: 30, ao: 'M', rate: 2 });
sh(17.0, '6 Tag: Leo hops to Boy', [-1.8, 2.2, 0.8], { fov: 36, look: [0.3, 0.6, 0], ao: 'M' });
sh(19.4, '7 Brass in the moonlight', [0.2, 1.5, 0.8], { look: [1.15, 0.6, 0.3], fov: 30, ao: 'Mac', dof: 1.8, envAt: [1.0, 0.6, 0.6] });
sh(21.6, '8 Verse 1: little bell, so bright and small', [1.0, 1.25, 0.66], { look: [-1.0, 0.8, 0], fov: 28, ao: 'C', dof: 'auto', envAt: [-1.0, 0.65, 0.6] });
sh(24.9, '9 Verse 1: can you hear its gentle call? (Boy rings)', [-1.2, 2.0, 0.7], { look: [-0.3, 0.7, 0], fov: 35, ao: 'M' });
sh(28.0, '10 Boy smiles', [-0.8, 1.8, 0.7], { look: [1.0, 0.62, 0], fov: 32, ao: 'C', dof: 'auto' });
// act 2: together, high and low, be still, wake the homes
sh(29.4, '11 Chorus 2: together (knee bounce)', [0.22, 2.7, 0.75], { to: [-0.22, 2.7, 0.75], fov: 34, ao: 'M' });
sh(32.1, '12 Chorus 2: hear our little bells (Girl over Leo)', [0.3, 1.4, 0.7], { look: [-1.0, 0.8, 0], fov: 26, ao: 'C', dof: 'auto' });
sh(34.65, '13 Chorus 2: ding-a-dong', [-1.6, 2.2, 0.5], { fov: 32, ao: 'M' });
sh(37.35, '14 Chorus 2: come and ring your bell along', [0, 2.0, 0.65], { fov: 30, ao: 'M', envAt: [0, 0.6, 0.6] });
sh(39.7, '15 Verse 2: ring it HIGH, ring it LOW', [0, 3.2, 0.6], { look: [0, 0.6, 0], fov: 36, ao: 'T', dof: 0.6 });
sh(42.45, '16 Verse 2: BE STILL and hear it go (sound runs home)', [0.15, 3.6, 0.45], { look: [0, 0.65, -3], fov: 40, ao: 'W', dof: 0.6 });
sh(47.4, '17 Chorus 3: the homes wake', [0.8, 2.6, 2.4], { to: [0.8, 2.6, 1.3], look: [0, 0.6, 0], fov: 38, ao: 'W', dof: 0.6 });
sh(50.55, '18 Chorus 3: hear our little bells', [-1.4, 2.4, 0.7], { look: [0, 0.6, 0], fov: 36, ao: 'W', dof: 0.6 });
sh(53.15, '19 Chorus 3: ding-a-dong, squat low', [0.2, 2.6, 0.4], { look: [0, 0.55, 0], fov: 38, ao: 'W', dof: 0.6 });
sh(55.4, '20 Chorus 3: come and ring (up we go)', [0, 2.7, 0.62], { look: [0, 0.6, 0], fov: 36, ao: 'W', dof: 0.6 });
// act 3: the bell talk, left and right, the last stars, softly
sh(57.9, '21 Bell break: conversation (brass and rose sky)', [0, 1.9, 0.6], { look: [0.1, 0.62, 0.2], fov: 32, ao: 'M', dof: 1.8, envAt: [-0.4, 0.6, 0.5], rate: 6 });
sh(61.4, '22 Bell break: Boy listens', [-2.0, 1.8, 0.7], { look: [-0.4, 0.65, 0], fov: 36, ao: 'M' });
sh(63.4, '23 Bell break: Boy has the last word', [1.0, 2.3, 0.62], { to: [0.9, 2.07, 0.62], look: [0.6, 0.7, 0], fov: 32, ao: 'M' });
sh(67.9, '24 Verse 3: LEFT and RIGHT, then the stars shine bright', [0, 3.0, 0.6], { to: [0, 3.0, 0.32], hold: 0.356, look: [0, 0.6, 0], look2: [0, 1.3, 0], fov: 36, ao: 'W', dof: 0.6, envAt: [0, 0.6, 0.6] });
sh(75.2, '25 Chorus 4: pendulum under the last stars', [0, 2.4, 0.3], { look: [0, 0.81, 0], look2: [0, 0.65, 0], fov: 38, ao: 'W', dof: 0.6 });
sh(78.45, '26 Chorus 4: hear our little bells (Girl over Boy)', [1.5, 1.6, 0.68], { look: [-1.0, 0.8, 0], fov: 26, ao: 'C', dof: 'auto' });
sh(80.45, '27 Chorus 4: ding-a-dong', [0, 2.8, 1.0], { look: [0, 0.6, 0], fov: 34, ao: 'M' });
sh(83.25, '28 Chorus 4: come and ring', [0, 1.9, 0.66], { fov: 30, ao: 'M', envAt: [0, 0.6, 0.6] });
sh(85.4, '29 Verse 4: ring it softly, smile with me', [0, 2.0, 0.62], { look: [0, 0.65, 0], fov: 30, ao: 'C', dof: 0.6 });
sh(88.1, '30 Verse 4: by the twinkling Christmas tree', [2.6, 1.8, 0.5], { look: [-0.8, 0.8, 0], fov: 32, ao: 'M', dof: 1.6 });
// act 4: the sunrise star
sh(91.15, '31 Step to the shore', [-2.0, 2.6, 0.75], { to: [-1.7, 2.6, 0.75], look: [0, 0.65, 0.2], fov: 36, ao: 'M' });
sh(93.4, '32 Chorus 5: grow (on the ice)', [-0.4, 2.3, 0.55], { fov: 34, ao: 'M', envAt: [-0.4, 0.6, 0.9] });
sh(96.0, '33 Chorus 5: hear our little bells (Girl over Leo)', [0.4, 2.0, 0.7], { look: [-1.4, 0.8, 0.5], fov: 26, ao: 'C', dof: 'auto' });
sh(98.65, '34 Chorus 5: the red bell holds the dawn', [-1.6, 1.6, 0.55], { look: [-1.45, 0.62, 0.5], fov: 26, ao: 'C', dof: 'auto', envAt: [-1.45, 0.6, 0.9], rate: 8 });
sh(100.8, '35 Chorus 5: come and ring (arms wide)', [-0.4, 2.8, 0.6], { fov: 34, ao: 'M' });
sh(103.3, '36 Boy plays the first solo', [0.55, 1.9, 0.8], { look: [0.6, 0.75, 0.5], fov: 28, solo: ['boy'], ao: 'C', dof: 'auto', rate: 8, envAt: [0.6, 0.6, 0.9] });
sh(107.2, '37 Sun rim behind the fir', [2.0, -7.4, 0.35], { look: [-2.0, 0.9, 0], fov: 34, ao: 'W', dof: 0.6, rate: 8, shaft: { pos: [CAMF[0] + sunDir(2)[0] * 75, CAMF[1] + sunDir(2)[1] * 75, CAMF[2] + sunDir(2)[2] * 75], k: 0.2, color: '#FFD9A0' } });
sh(110.0, '38 Leo plays', [0.3, 1.9, 0.7], { look: [0, 0.7, 0], fov: 30, solo: ['leo'], ao: 'C', dof: 'auto', rate: 8, envAt: [-0.4, 0.6, 0.9] });
{ const sp = (t) => CAMF.map((c, i) => c + sunDir(sunEl(t))[i] * 75); const key = (k, t, kk) => ({ t: k, ...(() => { const L = lightAt(t, { ao: 'W', rate: 8, shaft: { pos: sp(t), k: kk, color: '#FFD9A0' } }); return { cine: L.cine, grade: L.grade, hq: L.hq }; })() });
  sh(113.6, '39 The sun lands on the tip of the fir (115.73)', [2.0, -7.4, 0.35], { look: [-2.0, 1.75, -0.4], fov: 28, dof: 0.6, keys: [key(0, 113.6, 0.3), key(2.13, 115.73, 0.55), key(3.6, 117.2, 0.4)] }); }
sh(117.2, '40 Wonder (three-shot)', [0.4, 2.0, 0.6], { look: [-0.4, 0.8, 0.5], fov: 30, ao: 'C', rate: 8, envAt: [-0.4, 0.6, 0.9] });
sh(120.4, '41 Sunlight sweeps the hillside', [0.4, 3.3, 1.1], { to: [0.4, 3.3, 1.3], look: [-0.4, 0.6, 0.5], fov: 34, ao: 'W', dof: 0.6 });
// act 5: morning
sh(123.2, '42 Chorus 6: our turn (offer the bell)', [-1.9, 2.5, 0.5], { look: [-0.4, 0.6, 0.5], fov: 36, ao: 'W', dof: 0.6, envAt: [-0.4, 0.6, 0.9] });
sh(125.6, '43 Chorus 6: hear our little bells (listening to you)', [2.0, 2.7, 0.6], { look: [-0.4, 0.6, 0.5], fov: 34, ao: 'W', dof: 0.6 });
sh(128.15, '44 Chorus 6: ding-a-dong low', [-1.6, 2.8, 0.42], { look: [-0.4, 0.55, 0.5], fov: 38, ao: 'W', dof: 0.6 });
sh(130.8, '45 Chorus 6: come and ring your bell along, the crown, goodbye', [1.7, 2.4, 0.6], { to: [2.7, 4.0, 1.9], hold: 0.315, look: [-0.4, 0.65, 0.5], look2: [-0.4, 0.9, 0.5], fov: 36, ao: 'W', dof: 0.6, envAt: [-0.4, 0.6, 0.9] });

const lyrics = []; for (let i = 0; i < D.lines.length; i++) { const l = D.lines[i]; const two = /^Ding.*\(1\)$/.test(l.text); lyrics.push({ start: l.start }); if (two) i++; }
const lineAt = (t) => { let k = 0; lyrics.forEach((l, i) => { if (l.start <= t + 0.5) k = i; }); return k; };
const r2 = (x) => Math.round(x * 1000) / 1000;
const shots = V.map((v, k) => { const end = V[k + 1]?.t ?? D.duration; if (end - v.t < 1.2) throw new Error(`short shot ${v.title}`); const i = lineAt(v.t); const o = v.o;
  const cam = { from: W(v.from), look: o.look || TRIO(v.t), fov: o.fov || 34, ...(o.to ? { to: W(o.to) } : {}), ...(o.look2 ? { look2: o.look2 } : {}), ...(o.fov2 ? { fov2: o.fov2 } : {}), ...(o.hold ? { hold: o.hold } : {}), ...(o.solo ? { solo: o.solo } : {}) };
  const lighting = o.keys ? { preset: 'day', ...lightAt(v.t, { ao: 'W', rate: 8 }), keys: o.keys } : lightAt(v.t, o);
  return { title: v.title, line_from: i, line_to: i, start_override: r2(v.t), end_override: r2(end), setting: { bells4: true }, actors: [], camera: { bells4: cam, dof: o.dof ?? 'off', transition: 'cut' }, lighting }; });
if (process.env.DRY) { console.log(shots.length, 'shots'); console.log(JSON.stringify(shots[38].lighting).slice(0, 600)); process.exit(0); }
const { all } = await import('../../server/src/db.js');
for (const o of all('SELECT id FROM scene_shots WHERE episode_id=?', EP)) await call('DELETE', `/api/scene-shots/${o.id}`);
for (const s of shots) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); await call('PUT', `/api/scene-shots/${c.id}`, s); }
await call('PUT', `/api/episodes/${EP}/look`, { watermark: true, lettering: 'brand', hq: true, sky: 'storybook', clouds: 'none', hills: 'none', trees: 'none', dressing: 'none', river: 'none', houses: 'none', wind: 'calm', birds: 'none', detail: 'focus', transition: 'cut', title_text: 'Ring Your Little Bells', title_seconds: 4.0, end_text: 'Merry Christmas!', end_seconds: 3.4 });
console.log('shots', shots.length, 'episode', EP);
