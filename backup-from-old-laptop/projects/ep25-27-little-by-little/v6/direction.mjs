// Little by Little, Watch It Glow! Version 5 + user feedback round of 3 Dec 2026 (episode 38): 44 shots from v5/DIRECTION-PLAN.md. Opt-in engine: setting.glow5.
// usage: node direction.mjs --dry   |   node direction.mjs   (writes the shots and the look of episode 38)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url)); const B = 'http://localhost:5175';
const S = JSON.parse(fs.readFileSync(path.join(DIR, 'state.json'), 'utf8')); const EP = S.episode; if (EP !== 38) throw new Error('episode 38 expected');
const D = JSON.parse(fs.readFileSync(path.join(DIR, '../../../client/src/engine/glow-data.json'), 'utf8'));
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const r2 = (x) => Math.round(x * 1000) / 1000;

// ---------- light: the room's glow grows little by little (V4 presets, calmer evening once the tree is lit) ----------
const grade = (o) => ({ exposure: 1.06, sat: 1.08, contrast: 1.05, temp: 0.02, shadows: '#1c1438', highlights: '#fff1da', vignette: 0.2, bloom: 0.22, threshold: 0.9, ...o });
const light = (hemi, sun, rim, env, g) => ({ preset: 'day', cine: { hemi, sun, rim, env }, grade: grade(g) });
const DAY = light({ sky: '#f4f6ff', ground: '#c9987a', i: 1.15 }, { color: '#fff0da', i: 2.0, pos: [-1.6, 2.6, 3.6] }, { color: '#ffd0a0', i: 0.9 }, 0.34, {});
const GOLD = light({ sky: '#ffeeda', ground: '#b98068', i: 1.02 }, { color: '#ffdcae', i: 1.95, pos: [-2.0, 2.2, 3.4] }, { color: '#ffb06a', i: 1.25 }, 0.3, { temp: 0.04, bloom: 0.25 });
const DUSK = light({ sky: '#d9d6ff', ground: '#a8705e', i: 0.66 }, { color: '#ffd2a8', i: 1.2, pos: [-1.2, 2.2, 3.8] }, { color: '#8fa8ff', i: 0.95 }, 0.24, { exposure: 1.0, bloom: 0.44, vignette: 0.28 });
const WARM = light({ sky: '#f0e2ff', ground: '#b87a62', i: 0.7 }, { color: '#ffd9b0', i: 1.35, pos: [0.8, 2.3, 3.8] }, { color: '#ffb872', i: 1.05 }, 0.26, { exposure: 1.0, bloom: 0.44, vignette: 0.28 });
const STAR = light({ sky: '#f0e2ff', ground: '#b87a62', i: 0.7 }, { color: '#ffd9b0', i: 1.3, pos: [0.8, 2.3, 3.8] }, { color: '#ffb872', i: 1.1 }, 0.26, { exposure: 1.0, bloom: 0.5, vignette: 0.28 });
const NIGHT = light({ sky: '#bcd0ff', ground: '#6d78a8', i: 1.0 }, { color: '#dfe6ff', i: 1.4, pos: [1.6, 3.0, 4.0] }, { color: '#8fb4ff', i: 1.2 }, 0.2, { bloom: 0.45, temp: -0.02, exposure: 1.05 });

const L = (n) => D.lines[n - 1].start; // lyric line by its 1-based number
const word = (n, w, k = 0) => D.lines[n - 1].words.filter((x) => x.w === w)[k]?.start ?? L(n);
const V = [];
const sh = (t, title, from, look, o = {}) => V.push({ t, title, glow: { from, look, fov: o.fov || 38, ...(o.to ? { to: o.to } : {}), ...(o.look2 ? { look2: o.look2 } : {}), ...(o.fov2 ? { fov2: o.fov2 } : {}), ...(o.solo ? { solo: o.solo } : {}) }, light: o.light });
const treeR = (y) => 0.5 * (1 - Math.max(0, Math.min(1, (y - 0.2) / 1.52))) ** 0.92 + 0.035;
// a close-up on a branch: from in front of it, a little to the side away from whoever is hanging
const branch = (t, title, a, y, who, o = {}) => { const left = who === 'girl' || who === 'mommy'; const r = treeR(y) + 0.045; const p = [1.15 + Math.sin(a) * r, y, -1.15 + Math.cos(a) * r];
  const c = a + (left ? 0.22 : who === 'boy' ? -0.62 : -0.25); const d = o.d || 2.5; const adultUp = (who === 'mommy' || who === 'daddy') ? 0.3 : 0; const look = [p[0] + (left ? -0.12 : 0.12), p[1] - 0.02 + adultUp, p[2]];
  sh(t, title, [p[0] + Math.sin(c) * d, y + 0.22 + adultUp, p[2] + Math.cos(c) * d], look, { fov: o.fov || 36, solo: [who, ...(o.also || [])], light: o.light, to: [p[0] + Math.sin(c) * d * 0.9, y + 0.2 + adultUp, p[2] + Math.cos(c) * d * 0.9] }); };
const T = [0, 2.6, 5.6, 12, 15, 17.6, 20.2, 22.7, 27.9, 30.9, 33.4, 35.7, 38.3, 40.8, 43.2, 45.9, 48.4, 50.9, 53.7, 58.5, 61.1, 63.7, 65.9, word(21, 'on') - 0.1, 68.7, 73.9, 75.8, 77.7, 82.8, 85.4, 88, 92.5, 97.7, 102.6, 104, 109.2, 112.2, 117.3, 119.8, 122.3, 127.3, 129.9, 135.7, 141.4];
const t = (n) => T[n - 1];
// 1 exterior, dim window: a slow push toward the window of the house in the snow
sh(t(1), 'The house in the snow', [38.5, 1.55, 8.4], [38.5, 1.4, 1.4], { to: [38.55, 1.5, 6.3], fov: 40, light: NIGHT });
sh(t(2), 'Baby turns to the door', [-0.78, 0.98, 1.5], [-1.7, 0.82, -0.05], { to: [-0.9, 0.92, 1.28], light: DAY });
sh(t(3), 'Daddy sets the tree', [0.1, 1.35, 4.4], [0.9, 0.9, -0.5], { fov: 48, light: DAY });
sh(t(4), 'Straight and tall', [0.55, 1.15, 2.6], [1.35, 1.0, -0.95], { fov: 42, to: [0.5, 1.2, 2.45], light: DAY });
sh(t(5), 'Mommy spreads the branches', [-0.75, 1.3, 1.45], [0.5, 0.95, -0.95], { to: [-0.55, 1.25, 1.3], solo: ['mommy', 'daddy'], light: DAY });
sh(t(6), 'Red bows', [0.45, 1.2, 3.0], [0.75, 0.85, -0.55], { to: [0.45, 1.15, 2.75], fov: 40, light: DAY });
sh(t(7), 'Baby peeks', [-0.55, 0.82, 1.25], [-1.68, 0.64, -0.05], { fov: 34, fov2: 31, solo: ['baby', 'mommy'], light: DAY });
sh(t(8), 'Chorus: the little gesture', [0.4, 1.2, 4.3], [-0.05, 1.05, -0.9], { fov: 50, light: DAY });
sh(t(9), 'Clap one, two, three', [-0.2, 1.0, 3.1], [-0.45, 0.72, 0.0], { fov: 46, light: DAY });
sh(t(10), 'Baby kicks', [-0.6, 0.9, 1.4], [-1.7, 0.7, -0.05], { fov: 32, solo: ['baby'], light: DAY });
branch(t(11), 'Golden bell', -0.55, 0.72, 'girl', { light: GOLD });
branch(t(12), 'Silver bell', 0.55, 0.63, 'boy', { light: GOLD });
sh(t(13), 'High and low', [0.2, 1.15, 2.2], [0.72, 0.9, -0.75], { fov: 40, solo: ['mommy', 'boy'], light: GOLD });
sh(t(14), 'Hear them jingle', [0.3, 1.0, 2.6], [0.55, 0.85, -0.5], { fov: 40, light: GOLD });
branch(t(15), 'Round red ball', -0.42, 0.74, 'girl', { light: GOLD });
branch(t(16), 'Little blue bow', 0.22, 0.52, 'boy', { light: GOLD });
branch(t(17), 'Candy cane', -0.82, 1.0, 'mommy', { d: 2.5, fov: 42, light: GOLD });
branch(t(18), 'Snowflake in the sunbeam', -0.25, 0.86, 'girl', { d: 2.2, fov: 40, light: GOLD });
sh(t(19), 'Chorus two: the sunbeam climbs', [1.35, 1.2, 4.0], [0.2, 0.85, -0.5], { to: [1.0, 1.15, 3.65], fov: 44, light: GOLD });
sh(t(20), 'Baby pats her tummy', [-0.55, 0.88, 1.3], [-1.68, 0.7, -0.05], { fov: 32, solo: ['baby'], light: GOLD });
sh(t(21), 'Twinkle: dusk in the window', [-1.0, 0.95, 3.4], [0.5, 1.05, -1.0], { fov: 50, light: DUSK });
sh(t(22), 'The girl goes to the little switch', [2.3, 1.0, 1.5], [0.85, 0.55, -0.15], { fov: 42, solo: ['girl'], light: DUSK });
sh(t(23), 'She presses on', [2.4, 0.75, 1.0], [0.95, 0.35, -0.2], { fov: 38, solo: ['girl'], light: DUSK });
sh(t(24), 'The lights come on', [0.45, 1.1, 2.3], [1.15, 0.95, -1.1], { fov: 40, light: DUSK });
sh(t(25), 'One, two, three; red, yellow, green, blue', [0.9, 1.25, 2.6], [1.15, 0.85, -0.9], { fov: 44, light: DUSK });
sh(t(26), 'Ooh! Ahh!', [-0.6, 0.8, 1.15], [-1.66, 0.64, -0.05], { fov: 31, solo: ['baby'], light: DUSK });
sh(t(27), 'Baby claps', [-0.55, 1.0, 1.9], [-1.4, 0.7, -0.2], { fov: 34, solo: ['baby', 'mommy'], light: DUSK });
sh(t(28), 'Our tree looks lovely', [-0.35, 1.35, 3.2], [0.45, 0.98, -0.85], { to: [0.2, 1.8, 2.9], look2: [0.9, 1.5, -1.0], light: WARM });
sh(t(29), 'A golden star', [0.4, 1.0, 2.0], [0.2, 0.7, -0.3], { fov: 36, light: WARM });
sh(t(30), 'Up we go', [-0.15, 1.35, 3.3], [-0.5, 0.85, -0.2], { fov: 42, light: WARM });
sh(t(31), 'Here is your star', [-1.55, 1.42, 1.95], [-0.55, 1.05, 0.38], { fov: 34, to: [-1.45, 1.38, 1.75], solo: ['daddy', 'baby', 'mommy'], light: WARM });
sh(t(32), 'The little conductor', [-0.35, 1.35, 3.0], [0.35, 1.05, -0.6], { to: [0.0, 1.4, 2.7], light: WARM });
sh(t(33), 'Baby sets the star', [2.0, 1.86, 0.35], [0.98, 1.65, -1.1], { to: [1.82, 1.88, 0.12], look2: [1.03, 1.68, -1.12], fov: 33, solo: ['daddy', 'baby'], light: WARM });
sh(t(34), 'Yay!', [1.8, 1.76, 0.35], [0.98, 1.62, -1.1], { fov: 31, solo: ['daddy', 'baby'], light: STAR });
sh(t(35), 'The kids cheer', [0.1, 1.1, 3.1], [0.2, 0.92, -0.5], { to: [0.2, 1.4, 3.0], look2: [0.9, 1.4, -0.9], light: STAR });
sh(t(36), 'A family hug', [-0.35, 1.15, 2.2], [-0.1, 0.92, -0.45], { to: [-0.3, 1.1, 1.9], light: STAR });
sh(t(37), 'Come, sit down', [0.65, 1.25, 2.7], [-0.7, 0.75, -1.2], { to: [0.4, 1.2, 2.4], light: STAR });
sh(t(38), 'On Daddy’s knee', [-0.05, 0.98, 0.25], [-0.7, 0.72, -1.55], { fov: 32, light: STAR });
sh(t(39), 'All together', [0.9, 1.15, 2.1], [-0.6, 0.9, -1.5], { fov: 48, light: STAR });
sh(t(40), 'Final chorus', [0.35, 1.2, 2.35], [-0.85, 0.72, -1.55], { to: [0.2, 1.15, 2.05], fov: 42, light: STAR });
sh(t(41), 'Everyone claps', [-1.15, 0.92, 0.9], [-0.85, 0.72, -1.6], { fov: 46, light: STAR });
sh(t(42), 'The tree and us', [-2.35, 1.35, 1.75], [-0.05, 0.9, -1.45], { fov: 44, to: [-1.9, 1.25, 1.6], light: STAR });
sh(t(43), 'Sleepy goodnight', [0.1, 1.05, 1.55], [-0.72, 0.74, -1.55], { to: [0.5, 1.3, 3.6], look2: [-0.1, 0.9, -1.3], fov: 38, light: STAR });
sh(t(44), 'The window glows', [38.5, 1.7, 7.6], [38.5, 1.4, 1.4], { to: [38.5, 2.2, 9.4], fov: 42, light: NIGHT });

const lineAt = (x) => { let i = 0; for (const l of D.lines) if (l.start <= x + 0.2) i = l.i; return i; };
V.sort((a, b) => a.t - b.t);
const shots = V.map((v, k) => { const end = V[k + 1]?.t ?? D.duration; if (end - v.t < 1.2) throw new Error(`short shot "${v.title}" ${end - v.t}`); const i = lineAt(v.t);
  return { title: v.title, line_from: i, line_to: i, start_override: r2(v.t), end_override: r2(end), setting: { glow: true, glow5: true, pet: true, version: 5 }, actors: [], camera: { glow: v.glow, dof: 'off', transition: 'cut' }, lighting: v.light }; });
if (process.argv[2] === '--dry') { shots.forEach((s, i) => console.log(i + 1, s.start_override, s.end_override, s.title)); process.exit(0); }
await call('PUT', `/api/episodes/${EP}/look`, { watermark: false, sky: 'storybook', clouds: 'none', hills: 'none', trees: 'none', dressing: 'none', river: 'none', houses: 'none', wind: 'calm', birds: 'none', detail: 'focus', transition: 'cut', title_text: 'Little by Little, Watch It Glow!', title_seconds: 4.2, end_text: 'Merry Christmas!', end_seconds: 4.5 });
const scene = await call('GET', `/api/episodes/${EP}/scene`);
for (const old of scene.shots || []) await call('DELETE', `/api/scene-shots/${old.id}`);
for (const s of shots) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); await call('PUT', `/api/scene-shots/${c.id}`, s); }
console.log(shots.length, 'shots written');
