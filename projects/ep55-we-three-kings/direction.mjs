// Shot list of "We Three Kings" (episode 55): cameras and light only; the performance is client/src/engine/Kings1.js (setting.kings1).
// Source: PLAN-C-camera-light.md (section 2 shot table, section 3 light presets, section 4 tier).
// Camera values of many rows were re-aimed from the plan's starting values with checks/stage-check.mjs (solve), to the built walks and heads.
// usage:   STUDIO_URL=http://localhost:5175 node projects/ep55-we-three-kings/direction.mjs
//          DRY=1 prints the count and changes nothing; DUMP=<file.json> also writes the shot list to a file (with DRY=1).
import fs from 'node:fs';
const B = process.env.STUDIO_URL || 'http://localhost:5175'; const EP = 55;
const T = JSON.parse(fs.readFileSync(new URL('./music/timing.json', import.meta.url)));
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const r2 = (x) => Math.round(x * 1000) / 1000;

// ---------------------------------------------------------------- light (near white; the sky tells the time)
const G = (o) => ({ exposure: 1.0, sat: 1.06, contrast: 1.0, temp: 0, highlights: '#ffffff', shadows: '#000000', vignette: 0.24, bloom: 0.36, threshold: 0.85, ...o });
const C = (hemi, sun, rim, env, bg) => ({ hemi: { sky: hemi[0], ground: hemi[1], i: hemi[2] }, sun: { color: sun[0], i: sun[1], pos: sun[2] }, rim: { color: rim[0], i: rim[1] }, env, bg });
const L = (cine, grade) => ({ cine, grade });
const L1 = L(C(['#EEF0FF', '#D9D5DD', 0.8], ['#FFF9F4', 1.5, [-1, 0.35, 0.3]], ['#E8EDFF', 0.9], 0.45, '#b9aed2'), G({ exposure: 1.02, sat: 1.08, contrast: 1.04, vignette: 0.22, bloom: 0.3 }));
const L2 = L(C(['#DCE3FF', '#BDB9C6', 0.5], ['#F3F6FF', 1.15, [0.3, 0.8, 0.6]], ['#DDE5FF', 0.8], 0.3, '#3a3f6e'), G({ bloom: 0.38, threshold: 0.8 }));
const L3 = L(C(['#D3DBFF', '#A8A7B6', 0.35], ['#F0F4FF', 0.95, [-0.5, 0.6, 0.6]], ['#EEF2FF', 1.3], 0.3, '#252b52'), G({ exposure: 0.98, vignette: 0.28, bloom: 0.42 }));
const L4 = L(C(['#E0E6FF', '#C9C5BF', 0.5], ['#F5F7FF', 1.2, [-0.25, 0.85, 0.55]], ['#E4EAFF', 0.75], 0.35, '#2b335c'), G({}));
const L4in = L({ ...L4.cine, hemi: { ...L4.cine.hemi, i: 0.6 } }, L4.grade);
const L5 = L(C(['#E0E6FF', '#C9C5BF', 0.36], ['#F5F7FF', 0.95, [-0.25, 0.85, 0.55]], ['#E4EAFF', 0.55], 0.35, '#1e2547'), G({ exposure: 0.92, sat: 0.98, vignette: 0.3, bloom: 0.3 }));
const D1 = L(C(['#F2F0FF', '#CFCBC8', 0.7], ['#FFFAF5', 1.4, [1, 0.2, 0.25]], ['#E8EDFF', 0.7], 0.4, '#c9bfdc'), G({ exposure: 0.95, sat: 1.0, bloom: 0.4 }));
const D2 = L(C(['#F2F0FF', '#D4D0CA', 0.85], ['#FFFAF5', 1.7, [1, 0.2, 0.25]], ['#EAF0FF', 0.8], 0.45, '#f2dce6'), G({ exposure: 0.99, sat: 1.04, bloom: 0.4 }));
const D2s = L({ ...D2.cine, sun: { color: '#FFFAF5', i: 1.6, pos: [1, 0.15, 0.2] } }, D2.grade);
const D3 = L(C(['#F0F4FF', '#D8D4CC', 0.88], ['#FFFAF5', 2.0, [0.7, 0.75, 0.55]], ['#EAF0FF', 0.95], 0.52, '#c3d8f4'), G({ exposure: 1.03, sat: 1.1, contrast: 1.02, vignette: 0.21, bloom: 0.4 }));
const L7 = L(C(['#F0F4FF', '#D8D4CC', 0.9], ['#FFFAF5', 2.0, [0.7, 0.75, 0.55]], ['#EAF0FF', 1.0], 0.55, '#a9cdf2'), G({ exposure: 1.04, sat: 1.12, contrast: 1.04, vignette: 0.2, bloom: 0.35 }));
const PEAK = L(L7.cine, G({ exposure: 1.06, sat: 1.12, contrast: 1.04, vignette: 0.2, bloom: 0.45 }));
// the light of the whole film by song time (equal neighbours = held; the two zone changes are hard cuts)
const TIME = [[0, L1], [9, L1], [14, L2], [41.399, L2], [41.4, L3], [51.799, L3], [51.8, L4], [143.24, L4], [146.4, L5], [166.5, L5], [170.6, D1], [177.4, D2], [187.599, D2], [187.6, D2s], [195, D3], [204, L7], [228, L7], [229.5, PEAK], [238, PEAK], [240, L7], [400, L7]];
const mix = (a, b, w) => {
  if (typeof a === 'number') return r2(a + (b - a) * w);
  if (Array.isArray(a)) return a.map((x, i) => mix(x, b[i], w));
  if (typeof a === 'string') return /^#[0-9a-f]{6}$/i.test(a) && a !== b ? '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - w) + parseInt(b.slice(i, i + 2), 16) * w).toString(16).padStart(2, '0')).join('') : a;
  return Object.fromEntries(Object.keys(a).map((k) => [k, mix(a[k], b[k], w)]));
};
const lightAt = (t) => { let i = 0; while (i + 2 < TIME.length && t >= TIME[i + 1][0]) i++; const [a, A] = TIME[i]; const [b, Bq] = TIME[i + 1]; return mix(A, Bq, Math.max(0, Math.min(1, (t - a) / (b - a)))); };

// ---------------------------------------------------------------- shots
const HQ = { ss: 2, samples: 8, shadow: 4096, ao: 0.5, aoR: 0.35, env: true, envSize: 256, aniso: 16, maxPx: 16e6 };
const STAR = [-40, 16, -4]; const FAR = [-150, 45, -40]; const SHAFT = '#FFF8E8';
const star = (k, pos = STAR) => ({ shaft: { pos, k, color: SHAFT } });
const env = (at, rate = 2) => ({ env: true, envAt: at, envRate: rate });
const A6 = { ao: 0.6 }; const WIDE = { ao: 0.45, aoR: 0.5 };
const S = [];
/** n = row in PLAN-C, t = cut time, o: fov, to, look2, fov2, follow, rel, dof, hq, light (override) */
const sh = (n, t, title, from, look, fov, o = {}) => { const { hq = {}, dof = 'auto', light, ...cam } = o; S.push({ n, t, title: `${n} ${title}`, cam: { from, look, fov, ...cam }, dof, hq: { env: false, ao: 0.5, aoR: 0.35, ...hq }, light }); };

sh(1, 0.00, 'Oasis camp at dusk', [55.0, 5.5, 14.0], [39.0, 2.0, -3.0], 40, { to: [53.5, 4.2, 12.8], hq: WIDE });
sh(2, 3.19, 'Balthazar steps out of his tent', [44.34, 1.24, -3.13], [45.21, 1.29, -6.17], 33, { to: [44.44, 1.22, -3.43] });
sh(3, 6.12, 'The west star fades in', [38.4, 0.45, 1.9], [20.0, 5.0, -2.4], 38, { dof: 'off' });
sh(4, 8.63, 'Tobi gasps and points west', [36.0, 1.3, 1.5], [42.5, 0.9, -3.0], 34, { to: [36.6, 1.25, 1.1] });
sh(5, 10.30, 'The camp wakes', [29.79, 1.6, -2.06], [40.49, 1.48, -5.52], 37, { look2: [41.49, 1.48, -5.02], hq: { ao: 0.45 } });
sh(6, 12.39, 'Tobi beckons', [38.6, 0.9, -0.4], [40.6, 0.85, -0.9], 30);
sh(7, 15.32, 'Melchior steps out and stretches', [35.0, 1.4, -0.6], [35.3, 1.35, -4.2], 30, { to: [34.8, 1.4, 0.0], fov2: 33 });
sh(8, 19.08, 'The kings reach the bench', [37.96, 1.39, 3.81], [37.6, 1.14, -2], 36);
sh(9, 21.46, 'Counting the three kings', [37.18, 1.44, 1.29], [37.6, 1.33, -1.95], 33);
sh(10, 26.10, 'Bearing gifts', [39.09, 1.18, 0.77], [37.71, 1.04, -1.76], 32, { to: [38.94, 1.18, 0.37] });
sh(11, 29.88, 'Tobi heads the caravan', [37.0, 0.95, 1.7], [35.6, 0.9, -0.7], 31);
sh(12, 33.26, 'Field and fountain', [30.0, 1.7, 9.6], [34.0, 0.6, 3.5], 36, { look2: [41.5, 1.0, -2.0], hq: WIDE });
sh(13, 35.32, 'Moor and mountain', [27.5, 1.2, 2.8], [33.5, 1.1, 1.6], 34, { to: [26.2, 1.2, 3.0] });
sh(14, 37.72, 'Following', [31.8, 1.1, 5.0], [33.4, 1.15, 1.6], 34, { follow: 'tobi' });
sh(15, 39.76, 'Yonder star', [31.0, 0.4, 4.2], [11.0, 5.0, -0.1], 40, { look2: [11.0, 5.7, -0.1], dof: 'off' });
sh(16, 41.40, 'Dune crest under the star', [16.0, 0.5, 12.0], [2.0, 3.5, 2.0], 40, { rel: true, dof: 0.3, hq: { ...star(0.3, FAR), ao: 0.4, aoR: 0.5 } });
sh(17, 44.48, 'Tobi lifts the lantern', [4.8, 1.15, 4.8], [7.1, 1.0, 2.5], 30, { rel: true, follow: 'tobi' });
sh(18, 48.00, 'The three kings', [2.6, 1.6, 6.2], [7.5, 1.5, 2.6], 34, { rel: true, follow: 'melchior' });
sh(19, 51.80, 'Bethlehem lane', [-37.5, 1.5, 4.6], [-30.0, 1.3, 1.6], 36, { hq: { ao: 0.45 } });
sh(20, 53.58, 'Still proceeding', [-34.5, 1.5, 5.2], [-29.0, 1.3, 2.0], 36, { look2: [-29.6, 1.3, 2.0] });
sh(21, 55.18, 'The star over the stable', [-36.5, 1.0, 11.0], [-41.5, 9.5, -5.0], 50, { look2: [-41.0, 8.5, -4.5], dof: 'off', hq: star(0.35) });
sh(22, 57.00, 'The caravan arrives', [-35.36, 1.49, -4.49], [-34.85, 1.5, 0.58], 33, { hq: A6 });
sh(23, 59.78, 'Tobi in awe', [-38.9, 0.85, 0.0], [-37.2, 0.9, 1.0], 29, { fov2: 27, dof: 1.4 });
sh(24, 62.80, 'Reveal: the holy family', [-40.84, 1.37, 2.7], [-38.89, 1.03, -2.15], 43, { to: [-40.64, 1.32, 1.9], fov2: 41, hq: { ...star(0.35), ...A6 } });
sh(25, 66.04, 'Melchior carries the casket', [-38.92, 1.68, -3.23], [-36.94, 1.09, -0.85], 34, { hq: A6 });
sh(26, 68.00, 'Gold I bring', [-39.53, 1.31, 1.9], [-38.84, 1.08, -2.19], 39, { hq: { ...env([-38.0, 0.9, -1.45]), ...star(0.3), ...A6 } });
sh(27, 70.82, 'The casket opens', [-39.43, 1.19, -0.61], [-37.98, 1.1, -1.5], 32, { look2: [-38.43, 1.1, -2.55], dof: 1.4, hq: env([-38.0, 0.9, -1.45], 4) });
sh(28, 72.80, 'Melchior kneels', [-40.5, 1.05, -0.2], [-39.4, 0.8, -3.1], 38, { hq: A6 });
sh(29, 75.78, 'Gift one', [-39.9, 0.98, -1.38], [-38.99, 0.88, -2.89], 41, { to: [-39.8, 0.96, -1.68], dof: 1.2, hq: env([-39.15, 0.2, -3.0]) });
sh(30, 78.20, 'Melchior bows and rises', [-40.9, 1.25, 0.4], [-39.5, 0.85, -3.2], 38, { hq: A6 });
sh(31, 81.86, 'Star of wonder, welcome', [-41.4, 1.3, 1.4], [-39.0, 1.1, -3.2], 38, { hq: star(0.3) });
sh(32, 84.82, 'Lila walks in', [-42.3, 1.35, 1.9], [-45.2, 0.55, 0.15], 32, { look2: [-44.4, 0.55, -0.05] });
sh(33, 87.86, 'The children meet', [-38.1, 1.28, 5.88], [-40.63, 1.36, -0.12], 42);
sh(34, 93.04, 'Mary and Joseph turn', [-39.5, 1.2, -1.0], [-40.9, 1.1, -3.5], 34, { hq: A6 });
sh(35, 96.24, 'Tobi welcomes Lila', [-41.3, 0.85, 1.0], [-41.1, 0.75, -0.9], 30);
sh(36, 100.90, 'Perfect light', [-39.4, 1.25, 3.2], [-39.4, 1.0, -2.6], 40, { to: [-39.4, 1.5, 3.3], hq: star(0.4) });
sh(37, 103.09, 'Caspar walks in', [-39.3, 1.35, -4.7], [-37.0, 1.2, -1.4], 34, { hq: A6 });
sh(38, 105.40, 'Frankincense to offer', [-39.9, 0.85, -1.08], [-38.57, 1.1, -2.95], 34, { hq: { ...env([-38.6, 0.9, -2.9]), ...A6 } });
sh(39, 108.36, 'The incense rises', [-38.51, 0.51, -0.81], [-38.34, 1.23, -2.9], 35, { look2: [-38.89, 2.38, -3.6], hq: star(0.35) });
sh(40, 110.64, 'Watching the smoke', [-39.68, 1.45, 0.12], [-39.32, 0.84, -3.21], 40, { hq: { ...star(0.35), ...A6 } });
sh(41, 112.94, 'Gift two', [-40.02, 0.76, -1.49], [-39.01, 0.93, -3.06], 40, { to: [-39.92, 0.74, -1.79], dof: 1.2, hq: env([-38.8, 0.2, -3.0]) });
sh(42, 115.74, 'Prayer and praising', [-34.72, 1.07, 0.63], [-38.94, 0.94, -2.72], 36, { hq: A6 });
sh(43, 119.58, 'Caspar rises', [-39.0, 1.1, -0.5], [-38.0, 1.2, -3.0], 34, { hq: A6 });
sh(44, 122.06, 'God on high', [-37.51, 1.48, 3.55], [-39.44, 0.84, -2.59], 40, { look2: [-39.84, 3.04, -3.99], hq: star(0.45) });
sh(45, 124.34, 'The children kneel', [-38.6, 0.75, -1.6], [-40.9, 0.7, -2.6], 34, { hq: A6 });
sh(46, 127.18, 'The adults sing', [-41.4, 1.3, 1.4], [-39.0, 1.1, -3.2], 38, { hq: star(0.35) });
sh(47, 130.26, 'Mary and the baby', [-39.3, 1.15, -1.4], [-40.6, 1.0, -3.7], 28, { dof: 1.3, hq: A6 });
sh(48, 132.92, 'Royal beauty bright', [-37.0, 0.8, 6.0], [-40.0, 9.0, -4.0], 52, { look2: [-40.0, 8.0, -4.0], dof: 'off', hq: star(0.5) });
sh(49, 135.30, 'Balthazar starts his walk', [-38.8, 1.35, -4.6], [-34.6, 1.2, -0.4], 34, { hq: A6 });
sh(50, 138.30, 'Tobi sings kneeling', [-38.8, 0.75, -1.4], [-40.9, 0.7, -1.95], 28, { dof: 1.3 });
sh(51, 140.48, 'Folded hands', [-39.8, 1.35, 2.6], [-39.8, 1.0, -2.6], 40, { hq: star(0.3) });
sh(52, 143.24, 'Balthazar comes in', [-39.3, 1.25, -4.4], [-36.8, 1.2, -1.4], 32, { hq: A6 });
sh(53, 146.40, 'Myrrh is mine', [-39.17, 1.06, -0.9], [-38.26, 1.11, -3.02], 32, { to: [-39.07, 1.06, -1.15], hq: { ...env([-38.0, 1.0, -2.9]), ...A6 } });
sh(54, 150.76, 'The stopper lifts', [-38.46, 1.55, -1.44], [-38.03, 1.19, -2.63], 27, { dof: 1.4, hq: env([-38.0, 1.0, -2.9], 4) });
sh(55, 152.46, 'Gift three', [-38.8, 0.74, -0.81], [-38.62, 0.92, -2.95], 40, { to: [-38.75, 0.72, -1.11], dof: 1.2, hq: env([-38.8, 0.2, -3.0]) });
sh(56, 156.72, 'Mary lifts the baby', [-38.48, 1.5, 1.38], [-39.68, 1.21, -2.98], 34, { to: [-38.48, 1.48, 1.08], hq: { ...star(0.25), ...A6 } });
sh(57, 160.08, 'The hand on her shoulder', [-38.75, 1.05, -3.75], [-40.9, 0.95, -3.35], 30, { dof: 1.2, hq: A6 });
sh(58, 162.94, 'Stillness', [-41.18, 1.56, 3.4], [-39.96, 0.91, -2.79], 37, { to: [-41.08, 1.51, 3.05], hq: star(0.25) });
sh(59, 166.54, 'Dawn', [-38.5, 1.3, 6.5], [-39.5, 2.2, -3.0], 42, { to: [-38.5, 1.6, 6.6], hq: { ao: 0.5 } });
sh(60, 170.58, 'Reveal: Mary raises the baby', [-38.6, 0.95, -3.9], [-40.9, 1.25, -3.35], 32, { to: [-38.6, 1.25, -3.9], look2: [-40.9, 1.55, -3.35], hq: A6 });
sh(61, 172.60, 'King, God and sacrifice', [-40.18, 0.83, -1.32], [-38.42, 0.81, -3.42], 38, { hq: env([-38.8, 0.2, -3.0], 4) });
sh(62, 177.40, 'Heaven', [-37.4, 0.8, 6.4], [-40.0, 9.0, -4.0], 50, { look2: [-40.0, 10.5, -4.0], dof: 'off', hq: star(0.4) });
sh(63, 179.46, 'First Hallelujah', [-39.81, 1.6, 3.59], [-39.76, 1.22, -2.4], 42);
sh(64, 181.58, 'Caspar joyful', [-37.7, 1.45, -1.5], [-36.6, 1.45, -3.3], 30);
sh(65, 183.52, 'Grandfatherly delight', [-39.25, 1.4, -4.2], [-36.7, 1.4, -3.95], 34, { hq: A6 });
sh(66, 185.60, 'The children clap', [-38.6, 0.85, -1.5], [-41.0, 0.85, -2.2], 32);
sh(67, 187.60, 'Sunlight sweeps Bethlehem', [-54.0, 6.5, 12.0], [-34.0, 2.5, -3.0], 40, { to: [-52.0, 4.5, 10.5], hq: { ...star(0.45, [200, 15, -20]), ...WIDE } });
sh(68, 190.86, 'The children walk out', [-43.4, 0.85, 4.72], [-41.23, 0.97, 0.64], 35, { to: [-43.4, 0.85, 5.12] });
sh(69, 194.20, 'Mary in the morning', [-39.0, 1.35, 2.6], [-40.2, 1.25, -1.6], 32, { to: [-38.9, 1.35, 3.1] });
sh(70, 197.55, 'Circle dance', [-42.71, 1.13, 3.95], [-41.7, 0.82, 1.9], 37, { to: [-43.51, 1.13, 4.35] });
sh(71, 200.89, 'The kings come out', [-33.64, 1.37, 3.57], [-38.54, 1.48, -0.11], 35);
sh(72, 204.23, 'Camels at the trough', [-26.0, 1.4, 2.2], [-27.6, 1.6, -2.2], 34);
sh(73, 207.58, 'Everyone settles', [-37.14, 1.81, 6.35], [-40.39, 1.1, 0.11], 42);
sh(74, 210.54, 'Family picture', [-39.8, 1.3, 6.1], [-39.8, 1.05, 0.1], 42, { to: [-39.8, 1.3, 5.5], fov2: 40 });
sh(75, 212.84, 'Mary and the baby smile', [-40.0, 1.35, 1.8], [-40.0, 1.3, -0.6], 30, { dof: 1.3 });
sh(76, 215.04, 'The kings in turn', [-38.18, 1.6, 4.65], [-38.68, 1.39, -0.1], 34, { look2: [-36.58, 1.39, -0.3] });
sh(77, 218.26, 'The children and the star', [-41.95, 0.9, 3.1], [-41.9, 0.85, 0.6], 32);
sh(78, 222.04, 'Hallelujah from the south-east', [-37.09, 1.57, 5.91], [-40.2, 1.12, -0.1], 41);
sh(79, 224.44, 'Joseph and Mary', [-40.6, 1.55, 2.4], [-40.5, 1.35, -0.8], 28);
sh(80, 226.34, 'Brightest Hallelujah', [-39.8, 0.9, 5.2], [-39.8, 1.1, 0.0], 40, { to: [-39.8, 1.8, 5.6], look2: [-39.8, 1.6, -0.5] });
sh(81, 231.44, 'The children clap on the beat', [-42.9, 0.85, 2.9], [-41.8, 0.8, 0.6], 30);
sh(82, 236.02, 'The kings bow', [-43.03, 1.26, 3.19], [-38.12, 1.14, -0.09], 35);
sh(83, 239.76, 'To the camels', [-25.86, 1.55, 0.53], [-34, 1.1, 0.42], 37, { to: [-24.86, 1.55, 0.73] });
sh(84, 243.10, 'Walking with the kings', [-29.5, 1.4, 4.8], [-33.0, 1.3, 1.0], 34, { follow: 'melchior' });
sh(85, 246.45, 'Tobi looks back and waves', [-39.4, 0.95, 4.3], [-39.4, 0.85, 1.7], 30, { follow: 'tobi' });
sh(86, 249.79, 'Waves goodbye', [-37.0, 1.4, 4.6], [-41.0, 1.1, 0.0], 32);
sh(87, 253.13, 'The gold camel turns', [-27.24, 1.27, 4.78], [-29.9, 1.15, -0.65], 35);
sh(88, 256.48, 'The second waves', [-41.4, 1.29, 3.58], [-41.07, 1.15, -0.31], 32);
sh(89, 259.82, 'The caravan leaves', [-17.0, 1.6, 5.4], [-25.0, 1.35, 2.2], 34, { to: [-13.5, 1.6, 5.6] });
sh(90, 263.17, 'Bethlehem in the morning', [-36.0, 3.0, 14.0], [-38.0, 3.0, -2.0], 42, { to: [-36.0, 6.5, 16.0], look2: [-36.0, 6.0, -4.0], hq: WIDE });

const lineAt = (t) => { let k = 0; T.lines.forEach((l, i) => { if (l.start <= t + 0.5) k = i; }); return k; };
const CUTS = [41.4, 51.8, 187.6];
const shots = S.map((v, k) => {
  const end = S[k + 1]?.t ?? T.duration; const len = end - v.t; if (len < 1.2) throw new Error(`short shot ${v.title}`);
  // light: the film-time curve sampled over this shot (the last instant of a shot stays on its own side of a hard change)
  const last = end - 0.002;
  const times = [v.t, ...TIME.map((x) => x[0]).filter((x) => x > v.t + 0.01 && x < last && !CUTS.includes(x)), last];
  const inside = v.cam.look[2] < -1.4 && v.cam.look[0] > -42.6 && v.cam.look[0] < -35.5;
  const at = (x) => { const l = lightAt(x); if (inside && x >= 51.8 && x < 143.24) l.cine.hemi.i = 0.6; return l; };
  const keys = times.map((x) => ({ t: r2(x - v.t), ...at(x) }));
  const moving = new Set(keys.map((q) => JSON.stringify([q.cine, q.grade]))).size > 1;
  const lighting = { preset: 'day', ...at(v.t), hq: v.hq, ...(moving ? { keys } : {}) };
  const i = lineAt(v.t);
  return { title: v.title, line_from: i, line_to: i, start_override: r2(v.t), end_override: r2(end), setting: { kings1: true, kings1Cast: 'toon', kings1Face: 'lively', kings1Kids: 'cute', kings1World: 'colour', kings1Move: 'natural' }, actors: [], camera: { kings: v.cam, dof: v.dof, transition: 'cut' }, lighting };
});
if (process.env.DUMP) fs.writeFileSync(process.env.DUMP, JSON.stringify(shots));
if (process.env.DRY) { console.log(shots.length, 'shots,', r2(shots.at(-1).end_override), 's; nothing sent'); process.exit(0); }
await call('PUT', `/api/episodes/${EP}/look`, { hq: HQ });
for (const o of (await call('GET', `/api/episodes/${EP}`)).scene_shots || []) await call('DELETE', `/api/scene-shots/${o.id}`);
for (const s of shots) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); await call('PUT', `/api/scene-shots/${c.id}`, s); }
console.log('shots', shots.length, 'episode', EP);
