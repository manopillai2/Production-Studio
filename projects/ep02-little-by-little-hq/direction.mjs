// "Little by Little, Watch It Glow! V7 Studio Quality" (episode 2): the Nordic farmhouse, 46 shots. Opt-in engine: setting.glow7 + look.hq.
// usage: node direction-lantern.mjs --dry   |   node direction-lantern.mjs   (writes the shots and the look of episode 38)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url)); const B = 'http://localhost:5175';
const EP = 2;
const D = JSON.parse(fs.readFileSync(path.join(DIR, '../../client/src/engine/glow5-data.json'), 'utf8'));
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const r2 = (x) => Math.round(x * 1000) / 1000;

// ---------- light: blue hour -> amber glow -> tree lights -> star -> lantern among the stars ----------
const grade = (o) => ({ exposure: 1.14, sat: 1.06, contrast: 1.05, temp: 0.0, shadows: '#10203f', highlights: '#fff0dc', vignette: 0.22, bloom: 0.3, threshold: 0.9, ...o });
const light = (hemi, sun, rim, env, g) => ({ preset: 'day', cine: { hemi, sun, rim, env }, grade: grade(g) });
const SNOW = light({ sky: '#F2D9B4', ground: '#8A5E48', i: 1.0 }, { color: '#FFD9A8', i: 2.5, pos: [-1.5, 2.3, 3.4] }, { color: '#FFB878', i: 1.1 }, 0.34, { exposure: 1.18, temp: 0.05, shadows: '#3A1E18' });
const FIRE = light({ sky: '#F0CFA6', ground: '#8A5A44', i: 0.95 }, { color: '#FFD0A0', i: 2.3, pos: [-1.5, 2.3, 3.4] }, { color: '#FF9A4A', i: 1.4 }, 0.32, { exposure: 1.18, bloom: 0.36, temp: 0.06, shadows: '#3A1C14' });
const TREEL = light({ sky: '#EBC9A0', ground: '#7E5446', i: 0.9 }, { color: '#FFC890', i: 2.0, pos: [-1.0, 2.3, 3.4] }, { color: '#FFAA60', i: 1.2 }, 0.3, { exposure: 1.16, bloom: 0.44, vignette: 0.24, temp: 0.06, shadows: '#3A1C14' });
const STARL = light({ sky: '#EBC9A0', ground: '#7E5446', i: 0.9 }, { color: '#FFC890', i: 1.95, pos: [-1.0, 2.3, 3.4] }, { color: '#FFC070', i: 1.5 }, 0.3, { exposure: 1.16, bloom: 0.52, vignette: 0.24, temp: 0.06, shadows: '#3A1C14' });
const MOON = light({ sky: '#E6C6A0', ground: '#6E4C46', i: 0.9 }, { color: '#FFCF9A', i: 1.85, pos: [-1.0, 2.3, 3.4] }, { color: '#FFB878', i: 1.45 }, 0.3, { exposure: 1.16, bloom: 0.5, temp: 0.04, shadows: '#2E1A1A' });
const BLUE = SNOW; const AMBER = FIRE; const NIGHT = MOON;

const V = [];
const sh = (t, title, from, look, o = {}) => V.push({ t, title, glow: { from, look, fov: o.fov || 38, ...(o.to ? { to: o.to } : {}), ...(o.look2 ? { look2: o.look2 } : {}), ...(o.fov2 ? { fov2: o.fov2 } : {}), ...(o.solo ? { solo: o.solo } : {}) }, light: o.light });
const treeR = (y) => 0.5 * (1 - Math.max(0, Math.min(1, (y - 0.2) / 1.52))) ** 0.92 + 0.035;
// a close-up on a branch: from in front of it, a little to the side away from whoever is hanging
const branch = (t, title, a, y, who, o = {}) => { const left = who === 'girl' || who === 'mommy'; const r = treeR(y) + 0.045; const p = [1.15 + Math.sin(a) * r, y, -1.15 + Math.cos(a) * r];
  const c = a + (left ? 0.22 : who === 'boy' ? -0.62 : -0.25); const d = o.d || 1.4; const look = [p[0] + (left ? -0.12 : 0.12), p[1] - 0.02, p[2]];
  sh(t, title, [p[0] + Math.sin(c) * d, y + 0.2, p[2] + Math.cos(c) * d], look, { fov: o.fov || 34, solo: [who, ...(o.also || [])], light: o.light, to: [p[0] + Math.sin(c) * d * 0.92, y + 0.18, p[2] + Math.cos(c) * d * 0.92] }); };
const T = [0, 4.6, 8.4, 12.16, 15.04, 17.62, 20.2, 22.78, 27.92, 33.3, 35.7, 38.3, 40.8, 43.3, 45.86, 48.4, 50.9, 53.7, 56.06, 58.54, 63.7, 67.1, 68.74, 73.92, 75.6, 77.7, 80.3, 82.82, 85.36, 88.02, 92.46, 97.7, 102.7, 104.04, 109.22, 112.16, 117.3, 119.76, 127.32, 129.88, 135.66, 137.62];
const t = (n) => T[n - 1];
sh(t(1), 'The house wakes: Daddy at the door', [1.5, 1.05, 1.75], [3.8, 0.95, 0.45], { to: [2.2, 1.05, 1.5], fov: 44, light: BLUE });
sh(t(2), 'Through the door', [1.6, 1.1, 1.4], [3.5, 0.8, 0.5], { fov: 40, light: BLUE });
sh(t(3), 'The tree goes into its red box', [-2.4, 1.2, 0.9], [1.4, 0.8, -0.6], { fov: 42, light: BLUE });
sh(t(4), 'Straight and tall', [-1.4, 1.05, 1.9], [1.2, 0.9, -0.8], { fov: 44, light: BLUE });
sh(t(5), 'Mommy spreads the branches', [-0.3, 1.25, 0.7], [0.85, 1.05, -1.0], { fov: 36, light: BLUE });
sh(t(6), 'Red bows', [0.3, 0.8, 1.0], [0.85, 0.65, -0.75], { fov: 38, light: BLUE });
sh(t(7), 'Baby peeks', [-0.5, 0.85, -0.45], [-1.75, 0.7, -0.05], { fov: 34, solo: ['baby', 'mommy', 'girl'], light: BLUE });
sh(t(8), 'Chorus: twinkle, jingle, grow', [0.4, 1.0, 2.0], [0.4, 1.2, -0.6], { to: [0.4, 1.4, 2.0], look2: [0.4, 1.6, -0.5], fov: 46, light: AMBER });
sh(t(9), 'Clap one, two, three', [0.3, 0.95, 1.9], [0.5, 0.85, -0.3], { fov: 46, light: AMBER });
sh(t(10), 'Golden bell', [-0.3, 0.75, 0.6], [0.3, 0.55, -0.3], { fov: 34, solo: ['girl'], light: AMBER });
sh(t(11), 'Silver bell', [0.35, 0.88, 0.55], [1.55, 0.62, -0.62], { fov: 36, solo: ['boy'], light: AMBER });
sh(t(12), 'High and low', [-0.1, 1.1, 1.9], [0.5, 1.0, -0.8], { look2: [0.55, 0.65, -0.8], fov: 46, solo: ['mommy', 'boy'], light: AMBER });
sh(t(13), 'Jingle', [0.0, 0.9, 1.6], [0.6, 0.75, -0.5], { fov: 38, light: AMBER });
branch(t(14), 'Round red ball', -0.42, 0.74, 'girl', { light: AMBER });
sh(t(15), 'Blue bow for you and me', [-1.5, 1.05, 0.5], [1.0, 0.65, -0.9], { fov: 36, light: AMBER });
branch(t(16), 'Candy cane', -0.82, 1.0, 'mommy', { d: 1.65, fov: 38, light: AMBER });
branch(t(17), 'Snowflake', -0.25, 0.64, 'girl', { light: AMBER });
sh(t(18), 'Here we go to the cradle', [-0.9, 0.8, 1.8], [-1.2, 0.8, -0.3], { fov: 46, light: AMBER });
sh(t(19), 'The stove glows, the family gathers', [0.3, 1.1, 1.1], [-2.0, 0.95, -1.0], { to: [0.1, 1.1, 1.0], fov: 46, light: AMBER });
sh(t(20), 'Baby pats her tummy', [-0.9, 0.8, 0.7], [-1.75, 0.75, -0.1], { fov: 34, solo: ['baby', 'girl', 'boy', 'daddy', 'mommy'], light: AMBER });
sh(t(21), 'The girl walks to the cord', [0.3, 0.75, 1.6], [1.7, 0.8, -0.2], { fov: 44, light: TREEL });
sh(t(22), 'She pulls the cord', [2.3, 0.75, 0.6], [1.7, 0.75, -0.3], { fov: 30, solo: ['girl', 'daddy'], light: TREEL });
sh(t(23), 'One, two, three; red, yellow, green, blue', [0.5, 0.9, 0.9], [1.1, 0.85, -0.85], { to: [1.2, 0.9, 0.7], fov: 36, light: TREEL });
sh(t(24), 'Ooh! Ahh!', [-0.6, 0.8, 1.15], [-1.66, 0.64, -0.05], { fov: 30, solo: ['baby'], light: TREEL });
sh(t(25), 'Baby claps', [-0.55, 1.0, 1.9], [-1.4, 0.7, -0.2], { fov: 34, solo: ['baby', 'mommy'], light: TREEL });
sh(t(26), 'Our tree looks lovely', [1.9, 1.1, -0.6], [-0.2, 0.9, 0.3], { fov: 40, light: TREEL });
sh(t(27), 'The top is empty', [-0.9, 1.1, 1.4], [1.0, 1.3, -1.1], { fov: 36, solo: ['mommy'], light: TREEL });
sh(t(28), 'A golden star, we know', [1.3, 0.9, 1.4], [0.45, 0.65, -0.1], { fov: 36, solo: ['girl', 'boy'], light: TREEL });
sh(t(29), 'Up we go', [-2.3, 1.0, 1.5], [-0.8, 0.9, -0.2], { fov: 44, light: TREEL });
sh(t(30), 'Here is your star', [-1.55, 1.42, 1.95], [-0.55, 1.05, 0.38], { fov: 34, to: [-1.45, 1.38, 1.75], solo: ['daddy', 'baby', 'mommy'], light: TREEL });
sh(t(31), 'Almost there', [-0.6, 0.7, 1.9], [0.4, 1.1, -0.5], { fov: 40, light: TREEL });
sh(t(32), 'Baby sets the star', [2.0, 1.86, 0.35], [0.98, 1.65, -1.1], { to: [1.82, 1.88, 0.12], look2: [1.03, 1.68, -1.12], fov: 33, solo: ['daddy', 'baby', 'mommy'], light: STARL });
sh(t(33), 'Yay!', [1.8, 1.76, 0.35], [0.98, 1.62, -1.1], { fov: 31, solo: ['daddy', 'baby', 'mommy'], light: STARL });
sh(t(34), 'It shines like stars in the sky', [1.55, 0.95, 1.1], [0.7, 1.2, -1.9], { look2: [0.6, 1.55, -2.1], fov: 46, light: STARL });
sh(t(35), 'A family hug', [1.9, 1.1, -0.5], [0.0, 0.9, 0.0], { fov: 40, light: STARL });
sh(t(36), 'Come, sit down', [2.5, 1.0, -0.2], [0.5, 0.8, 1.4], { to: [2.4, 1.0, 0.3], fov: 44, light: STARL });
sh(t(37), 'On Daddy’s knee', [1.3, 0.95, -0.1], [0.45, 0.8, 1.3], { fov: 34, light: STARL });
sh(t(38), 'The signature: the family and the tree', [-1.4, 0.95, -0.7], [1.3, 0.95, 0.7], { to: [-1.15, 1.0, -0.55], fov: 48, light: MOON });
sh(t(39), 'Everyone claps', [0.5, 1.0, -0.9], [0.5, 0.85, 1.5], { fov: 34, light: STARL });
sh(t(40), 'Shine, shine, little tree', [-1.4, 1.0, -0.2], [0.55, 0.85, 1.4], { to: [2.4, 1.0, -0.2], fov: 40, light: STARL });
sh(t(41), 'The kitten curls up', [-1.2, 0.45, -0.2], [-0.55, 0.3, 0.4], { fov: 34, light: STARL });
sh(t(42), 'Goodnight glow', [3.15, 1.0, 0.55], [0.4, 1.1, -0.25], { to: [3.1, 1.55, 0.85], look2: [0.5, 1.45, -0.85], fov: 50, light: MOON });

const lineAt = (x) => { let i = 0; for (const l of D.lines) if (l.start <= x + 0.2) i = l.i; return i; };
V.sort((a, b) => a.t - b.t);
// round 2: cameras chosen by tools/preview/auto-frame.mjs (all heads in frame, faces to the lens, singer unblocked)
if (fs.existsSync(path.join(DIR, 'cameras.json'))) { const CAM = JSON.parse(fs.readFileSync(path.join(DIR, 'cameras.json'), 'utf8')); V.forEach((v, k) => { const c = CAM[k]; if (c && c.from) { const g = { ...v.glow, from: c.from, look: c.look, fov: c.fov }; delete g.to; delete g.look2; delete g.fov2; v.glow = g; } }); }
const shots = V.map((v, k) => { const end = V[k + 1]?.t ?? D.duration; if (end - v.t < 1.2) throw new Error(`short shot "${v.title}" ${end - v.t}`); const i = lineAt(v.t);
  return { title: v.title, line_from: i, line_to: i, start_override: r2(v.t), end_override: r2(end), setting: { glow: true, glow7: true, pet: true, version: 7 }, actors: [], camera: { glow: v.glow, dof: 'off', transition: 'cut' }, lighting: v.light }; });
if (process.argv[2] === '--dry') { shots.forEach((s, i) => console.log(i + 1, s.start_override, s.end_override, s.title)); process.exit(0); }
await call('PUT', `/api/episodes/${EP}/look`, { watermark: false, sky: 'storybook', clouds: 'none', hills: 'none', trees: 'none', dressing: 'none', river: 'none', houses: 'none', wind: 'calm', birds: 'none', detail: 'focus', transition: 'cut', title_text: 'Little by Little, Watch It Glow!', hq: true, title_seconds: 4.2, end_text: 'Merry Christmas!', end_seconds: 4.5 });
const scene = await call('GET', `/api/episodes/${EP}/scene`);
for (const old of scene.shots || []) await call('DELETE', `/api/scene-shots/${old.id}`);
for (const s of shots) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); await call('PUT', `/api/scene-shots/${c.id}`, s); }
console.log(shots.length, 'shots written');
