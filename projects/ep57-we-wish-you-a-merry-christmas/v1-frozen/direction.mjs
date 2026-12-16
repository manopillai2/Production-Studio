// Ep 57 shot list: PLAN.md marks and story (wins), PLAN-C camera grammar and light. Stores shots.json into episode 57.
//   DRY=1 node direction.mjs     count and gate the list, store nothing
//   CHECK=1 node direction.mjs   plus an estimate of who is in each frame, from the PLAN marks (not the posed rigs)
//   node direction.mjs           replace episode 57's shots through the studio API (:5197)
import fs from 'node:fs';
const B = process.env.STUDIO_URL || 'http://localhost:5197'; const EP = 57;
const T = JSON.parse(fs.readFileSync(new URL('music/timing.json', import.meta.url)));
const r3 = (x) => Math.round(x * 1000) / 1000;

// ---------- light (PLAN-C presets, keyed to song time; the set draws the sky) ----------
const L = (hs, hg, hi, sc, si, pos, rc, ri, env, bg, ex, sat, con, vig, blo, th) => ({ cine: { hemi: { sky: hs, ground: hg, i: hi }, sun: { color: sc, i: si, pos }, rim: { color: rc, i: ri }, env, bg }, grade: { exposure: ex, sat, contrast: con, temp: 0, shadows: '#000000', highlights: '#ffffff', vignette: vig, bloom: blo, threshold: th } });
const MOON = [0.3, 0.8, 0.6];
const L1 = L('#f0f4ff', '#e4e9f2', 0.85, '#fffaf5', 2.0, [0.6, 0.55, 0.6], '#eaf0ff', 1.0, 0.55, '#eaf2ff', 1.0, 1.12, 1.04, 0.18, 0.25, 0.9);
const L2a = L('#e6ebff', '#dfe4f0', 0.72, '#fffaf5', 1.3, [0.55, 0.3, 0.6], '#e4eaff', 1.1, 0.48, '#f2dceb', 0.99, 1.11, 1.04, 0.2, 0.32, 0.85);
const L2b = L('#e6ebff', '#d2d8ea', 0.6, '#f6f8ff', 0.9, [0.55, 0.16, 0.7], '#e4eaff', 1.1, 0.42, '#c9bfe6', 0.98, 1.1, 1.04, 0.21, 0.38, 0.8);
const L3 = L('#dce4ff', '#c9cfe2', 0.58, '#f2f5ff', 1.25, MOON, '#e2e9ff', 0.9, 0.35, '#8c86d8', 1.0, 1.1, 1.04, 0.22, 0.4, 0.8);
const L4 = L('#dce4ff', '#c9cfe2', 0.58, '#f2f5ff', 1.25, MOON, '#e2e9ff', 0.9, 0.35, '#8c86d8', 1.02, 1.1, 1.04, 0.22, 0.46, 0.8);
const L7 = L('#dce4ff', '#c9cfe2', 0.62, '#f2f5ff', 1.25, MOON, '#e2e9ff', 0.9, 0.45, '#8c86d8', 1.02, 1.1, 1.04, 0.22, 0.45, 0.8);
const L8 = L('#dce4ff', '#c9cfe2', 0.52, '#f2f5ff', 1.1, MOON, '#e2e9ff', 0.9, 0.4, '#8c86d8', 0.96, 1.1, 1.04, 0.28, 0.35, 0.82);
const L9 = L('#e2e9ff', '#c9cfe2', 0.72, '#f2f5ff', 1.4, MOON, '#e2e9ff', 0.95, 0.45, '#8c86d8', 1.05, 1.12, 1.04, 0.2, 0.5, 0.78);
const KEYS = [[0, L1], [34, L1], [42.4, L2a], [50.9, L2b], [53.5, L3], [67.8, L3], [70.8, L4], [134.26, L4], [136, L7], [150.9, L7], [153, L8], [156.1, L8], [158.52, L7], [166.0, L7], [166.8, L9], [167.4, L7], [184.8, L7]];
const mix = (a, b, w) => (typeof a === 'number' ? r3(a + (b - a) * w) : Array.isArray(a) ? a.map((x, i) => mix(x, b[i], w)) : typeof a === 'object' ? Object.fromEntries(Object.keys(a).map((k) => [k, mix(a[k], b[k], w)])) : a[0] === '#' ? '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - w) + parseInt(b.slice(i, i + 2), 16) * w).toString(16).padStart(2, '0')).join('') : a);
const lightAt = (t) => { const i = KEYS.findIndex((k) => k[0] > t); if (i < 0) return KEYS.at(-1)[1]; if (i === 0) return KEYS[0][1]; const [ta, a] = KEYS[i - 1]; const [tb, b] = KEYS[i]; return mix(a, b, (t - ta) / (tb - ta)); };

// ---------- shots ----------
// [start, family, title, from, look, fov, extra]; extra: { to, look2, fov2, linear, env: [x,y,z], rate, shaft: [x,y,z, k] }
const BELL = [0.8, 3.6, -12]; const LAMP1 = [-5.75, 1.55, -5.05]; const LAMP2 = [-4.9, 1.35, -0.35]; const ARCH = [-1.4, 2.1, -7.2]; const STAR = [0.8, 4.75, 1.6];
// the glade family picture: front on, the arc of Xmas57.js with the lit tree at the right
const FAM = [-1.15, 1.75, 10.7]; const FAMLOOK = [-1.15, 0.9, 4.5];
const S = [
  // intro: the village, the dough, the pinch, the rope
  [0, 'H', 'crane down over the village in the snow', [7, 10, 9], [-3, 0.6, -6], 44, { to: [5.6, 7.4, 5.4], shaft: [6, 9, -20, 0.3] }],
  [6, 'G', 'Granny brings the dough bowl to the table', [-0.2, 1.45, -8.3], [-0.9, 0.75, -12.3], 36, { to: [-0.35, 1.4, -8.8] }],
  [9.4, 'W', 'the puppy trots in from the east', [-0.9, 1.3, -8.2], [1.9, 0.55, -11.3], 40],
  [12, 'P', 'Teo pinches the dough and Granny sees', [-0.2, 1.15, -9.9], [-0.75, 0.82, -12.5], 33, { to: [-0.22, 1.13, -10.15] }],
  [14.4, 'P', 'Pip steps to the bell rope', [2.55, 1.15, -10.4], [1.25, 0.75, -13.1], 36],
  // R1: hello. one face per line, the bell on every Christmas
  [16.22, 'C', 'Granny starts the wish', [-0.45, 1.25, -10.95], [-1.62, 1.22, -12.2], 30, { to: [-0.55, 1.25, -11.05] }],
  [18.4, 'W', 'Pip pulls and the roof bell rings', [2.3, 1.55, -7.8], [1.0, 2.0, -12.7], 44],
  [20.68, 'P', 'Teo and Ama wish, the bell again', [-0.15, 1.05, -10.3], [-0.33, 0.83, -13.0], 32, { to: [-0.17, 1.04, -10.6] }],
  [23.72, 'W', 'the neighbours look up and wave', [2.6, 3.4, -1.6], [-4.4, 0.8, -4.6], 44],
  // R2: to each other, one shape per line
  [25.5, 'C', 'Ama cuts the heart', [-0.6, 1.15, -11.0], [-0.69, 0.86, -12.9], 31],
  [28.45, 'C', 'Teo cuts the tree', [0.2, 1.05, -11.1], [0.05, 0.72, -12.9], 31],
  [30.3, 'C', 'Pip cuts the star', [1.05, 1.1, -11.05], [0.84, 0.79, -12.9], 31],
  [31.96, 'G', 'three shapes lifted to the lens', [0.05, 1.2, -9.3], [0.03, 0.78, -12.9], 34, { to: [0.05, 1.19, -9.55] }],
  // cheer: into the oven, counting, the golden light
  [34, 'G', 'Granny takes the tray to the oven', [0.1, 1.55, -8.9], [-0.7, 0.8, -12.8], 36],
  [36.5, 'P', 'the tray slides in on cheer', [-1.05, 1.15, -10.75], [-1.6, 0.82, -13.2], 36, { to: [-1.07, 1.13, -10.95] }],
  [38.5, 'G', 'the children count one two three', [0.25, 1.15, -9.75], [0.05, 0.8, -13.0], 34],
  [40.6, 'I', 'shine bright, the golden cookies', [-0.85, 1.75, -11.55], [-1.78, 0.75, -13.2], 30, { to: [-0.98, 1.68, -11.7], env: [-1.3, 0.9, -13], rate: 4 }],
  // R3: decorating, one child per line
  [42.4, 'P', 'Ama dots the heart pink', [-1.15, 1.2, -10.55], [-0.66, 0.73, -12.65], 33],
  [44.66, 'C', 'Teo squeezes green and licks his finger', [0.3, 1.0, -11.15], [0.05, 0.72, -12.85], 32],
  [46.82, 'P', 'Pip drizzles the star yellow', [1.35, 1.2, -10.6], [0.8, 0.73, -12.65], 33],
  [48.86, 'T', 'three iced cookies side by side', [0, 1.55, -11.75], [0, 0.48, -12.3], 36, { to: [0, 1.48, -11.78] }],
  // chorus: laughter, love, the first star, everyone, joy
  [50.88, 'C', 'icing on Teo’s nose, they laugh', [0.25, 0.98, -10.75], [-0.1, 0.77, -13.0], 31, { to: [0.22, 0.97, -11.0] }],
  [53.08, 'S', 'Pip lifts the star to the first star', [0.6, 0.6, -10.4], [0.83, 1.05, -13.0], 40, { look2: [0.55, 2.0, -15.5], to: [0.6, 0.6, -10.5], shaft: [0.3, 3.6, -20, 0.3] }],
  [55.02, 'G', 'Granny wishes everyone', [-0.4, 1.35, -8.9], [-0.55, 0.85, -12.7], 36, { to: [-0.42, 1.33, -9.1] }],
  [57.5, 'C', 'Ama holds the heart to her chest', [-0.55, 1.05, -11.1], [-0.7, 0.9, -13.0], 30],
  // R4: three bundles in counting order, the lantern, setting off
  [59.26, 'P', 'Ama puts in the red bundle', [-0.35, 1.3, -9.9], [0.05, 0.7, -12.5], 34],
  [62, 'P', 'Teo puts in the green bundle', [1.35, 1.55, -10.15], [0.2, 0.7, -12.6], 33],
  [64.0, 'P', 'Pip lifts the basket, Granny lights her lantern', [-1.28, 1.3, -6.8], [0.07, 0.95, -9.7], 40, { to: [-1.2, 1.3, -6.95] }],
  // break: the lane and the arch
  [66.3, 'L', 'walking the lane to the arch', [0.83, 1.4, -3.75], [-0.3, 0.9, -9], 40, { to: [0.4, 1.4, -3.0], look2: [-1.0, 0.9, -8.0], linear: true }],
  [70.3, 'W', 'the arch bulbs wake as the lantern passes', [1.14, 1.4, -1.29], [-1.18, 1.2, -7.68], 42, { env: ARCH, rate: 4 }],
  [73.1, 'L', 'carrying the basket toward the lens', [-2.47, 1.1, -2.09], [-2.09, 0.9, -6.47], 40, { to: [-2.8, 1.1, -1.2], look2: [-2.8, 0.85, -5.6], linear: true }],
  // cookies 1-2: Mr Ono, the red bundle, lamp one
  [75.94, 'G', 'Mr Ono sweeping as they arrive', [-0.39, 1.5, -1.5], [-3.9, 0.9, -4.9], 40, { to: [-1.1, 1.4, -2.1] }],
  [82.46, 'C', 'Mr Ono turns and smiles on friends', [-4.25, 1.3, -2.5], [-5.6, 1.3, -3.9], 31],
  [84.34, 'P', 'Pip holds out the red bundle', [-3.9, 1.15, -1.45], [-5, 0.95, -3.83], 34, { to: [-4.0, 1.13, -1.7] }],
  [86.76, 'C', 'Mr Ono sniffs the cookies and beams', [-5.65, 1.35, -1.85], [-5.35, 1.18, -4.25], 34],
  [89.0, 'W', 'porch lamp one comes on', [-1.9, 1.4, -0.95], [-4.3, 1.05, -4.1], 40],
  // cookies 3: Auntie Bea's gate, Nico, lantern two, the prints
  [92.7, 'L', 'on down the lane to the yellow house', [-3.65, 2.6, 1.45], [-3.45, 0.7, -2.7], 39, { to: [-3.65, 2.6, 1.65], look2: [-3.45, 0.7, -2.3] }],
  [95.1, 'P', 'Nico comes out of the gate', [-4.6, 2.7, 2.5], [-3.85, 0.7, -0.7], 38],
  [97.2, 'P', 'Ama gives Nico the yellow bundle', [-3.65, 1.45, 1.75], [-3.65, 0.85, -0.8], 36],
  [99.2, 'W', 'Auntie Bea lights the gate lantern', [-4.4, 2.2, 2.4], [-3.95, 1.0, -0.8], 42, { env: LAMP2, shaft: [...LAMP2, 0.25] }],
  // R5: following the prints (Santa stays unseen)
  [101.16, 'I', 'Biscuit and Teo find the prints', [-4.1, 1.35, -3.4], [-3.45, 0.45, -0.9], 40, { to: [-4.05, 1.33, -3.2] }],
  [103.34, 'L', 'following the prints along the hedge', [-4.25, 2.55, 4.9], [-3.7, 0.65, 0.6], 36, { to: [-4.2, 2.55, 5.2], look2: [-3.75, 0.75, 1.4] }],
  // cookies 4: the reveal and the gift to Santa
  [109.4, 'G', 'round the hedge, they gasp', [-2.25, 1.6, 6.9], [-2.3, 0.85, 3.5], 38],
  [111, 'C', 'Santa sleepy on the bench, the empty sack', [-0.75, 1.15, 5.9], [-1.1, 0.9, 3.4], 30, { to: [-0.8, 1.13, 5.7] }],
  [114, 'P', 'Teo gives it to Santa', [0.3, 1.95, 5.9], [-1.4, 0.75, 3.8], 33, { to: [0.2, 1.93, 5.7] }],
  // cookies 5: taste, belly laugh, share, friends arrive
  [118.2, 'C', 'Santa tastes and laughs', [-0.45, 1.15, 4.65], [-1.1, 0.95, 3.4], 36],
  [122.2, 'W', 'the star cookie shared with Clover and Biscuit', [0.2, 1.9, 7.7], [-0.9, 0.75, 3.8], 36],
  [124.2, 'G', 'Mr Ono, Bea and Nico arrive', [-1.2, 2.1, 9.2], [-2.2, 0.9, 4.2], 38],
  // cookies 6: the bells (no pets in frame)
  [126.34, 'P', 'Santa unhooks a bell for Teo', [0.3, 1.3, 5.95], [-1.4, 0.82, 3.8], 33],
  [129.3, 'P', 'a bell for Pip', [-0.5, 1.55, 5.75], [-1.5, 0.82, 3.85], 34],
  [130.9, 'G', 'bells for Ama and Nico', [0.1, 2.8, 7.2], [-1.6, 0.7, 4.1], 34],
  [132.5, 'G', 'every bell up, Santa stands', [-0.9, 1.85, 9.6], [-1.6, 0.95, 4.3], 34, { to: [-0.9, 1.85, 9.4], look2: [-1.55, 1.05, 4.2] }],
  // R6: the tree wakes tier by tier
  [134.26, 'W', 'the first ring wakes the tree', [-1.2, 1.9, 12.4], [-0.5, 1.95, 3.6], 42, { to: [-1.2, 1.95, 12.7], env: [0.8, 2, 1.6], rate: 4, shaft: [...STAR, 0.3] }],
  [136.54, 'G', 'Mr Ono leads the wish', [-1.6, 1.7, 10.4], [-1.4, 0.95, 4.4], 33, { to: [-1.55, 1.68, 10.15] }],
  [140.6, 'W', 'the star on top blazes', [-0.9, 1.6, 12.9], [-0.5, 2.25, 3.4], 45, { env: STAR, rate: 4, shaft: [...STAR, 0.4] }],
  // R7: ring and dance under the lights
  [142.58, 'I', 'bells ring on wish', [-1.45, 1.25, 8.3], [-1.45, 0.82, 4.9], 34, { env: [-1.5, 0.8, 4.8] }],
  [144.74, 'G', 'everyone dances under the lights', FAM, FAMLOOK, 33, { to: [-1.45, 1.75, 10.7] }],
  [146.8, 'P', 'Santa’s belly bounce', [-1.25, 1.6, 7.8], [-1.25, 0.95, 4.0], 30],
  // breath: snow, everyone looks up
  [150.9, 'G', 'snow begins, they look up', FAM, FAMLOOK, 35, { to: [-1.15, 1.75, 10.55] }],
  [153.5, 'S', 'up to the snow and the tree', [-1.15, 1.7, 10.55], [-1.15, 1.0, 4.4], 44, { look2: [-0.5, 2.5, 3.0] }],
  // finale
  [156.12, 'G', 'everyone turns to the lens', FAM, FAMLOOK, 33, { to: [-1.15, 1.72, 10.4] }],
  [159.08, 'P', 'Teo hugs Santa', [1.05, 2.0, 6.3], [-0.7, 0.75, 3.95], 29],
  [161.22, 'P', 'Mr Ono and Granny share a smile', [-4.2, 1.65, 6.6], [-3.05, 1.12, 4.0], 30],
  [163.34, 'G', 'the children ring their bells to the lens', [-1.45, 1.55, 9.3], [-1.4, 0.9, 4.6], 34],
  [165.08, 'W', 'shine bright, the tree star twinkles', [-1.3, 1.7, 12.6], [-0.5, 2.0, 3.4], 43, { to: [-1.35, 1.75, 12.9], look2: [-0.4, 2.3, 3.0], env: STAR, rate: 4, shaft: [...STAR, 0.5] }],
  // outro
  [167.4, 'G', 'Merry Christmas everyone, all wave', FAM, FAMLOOK, 33],
  [169.44, 'P', 'Santa waves and turns to go', [0.9, 1.6, 8.6], [-1.2, 0.95, 4.2], 34, { look2: [-0.3, 0.95, 4.2] }],
  [173.34, 'W', 'they wave him off past the pond', [1.4, 3.6, 14.0], [0.6, 0.8, 3.8], 42, { to: [1.4, 3.9, 14.55], env: STAR }],
  [177.4, 'H', 'the lit village under the stars', [1.5, 3.2, 14.8], [0.0, 1.2, 2.0], 44, { to: [0.6, 11.2, 18.8], look2: [-1.6, 2.6, -5] }],
];
const DOF = { H: 'off', S: 'off', W: 'off', L: 0.4, G: 0.4, P: 0.7, C: 1.3, I: 1.2, T: 1.2 };
const lineAt = (t) => { let k = 0; T.lines.forEach((l, i) => { if (l.start <= t + 0.75) k = i; }); return k; };
const shots = S.map(([t, fam, title, from, look, fov, x = {}], k) => {
  const end = S[k + 1]?.[0] ?? T.duration; const D = end - t; if (D < 1.2) throw new Error(`short shot ${title} at ${t}`);
  const toy = { from, look, fov, ...(x.to && { to: x.to }), ...(x.look2 && { look2: x.look2 }), ...(x.fov2 && { fov2: x.fov2 }), ...(x.linear && { linear: true }) };
  const ao = t < 42.4 ? (/[PCIT]/.test(fam) ? 0.6 : 0.45) : /[CIT]/.test(fam) ? 0.6 : 0.5;
  const hq = { ao, aoR: t < 42.4 ? 0.5 : 0.35, env: !!x.env, ...(x.env && { envAt: x.env, envRate: x.rate || 2 }), ...(x.shaft && { shaft: { pos: x.shaft.slice(0, 3), k: x.shaft[3], color: '#fff8ec' } }) };
  // light keys in shot time: both ends plus every preset key inside the shot
  const times = [t, ...KEYS.map((q) => q[0]).filter((q) => q > t && q < end), end];
  const keys = times.map((q) => ({ t: r3(q - t), ...lightAt(q), hq }));
  const moving = new Set(keys.map((q) => JSON.stringify([q.cine, q.grade]))).size > 1;
  const li = lineAt(t);
  return { title: `${String(k + 1).padStart(2, '0')} ${title}`, line_from: li, line_to: li, start_override: r3(t), end_override: r3(end), setting: { xmas57: true }, actors: [], camera: { toy, dof: DOF[fam], transition: 'cut' }, lighting: { preset: 'day', ...lightAt(t + D / 2), hq, ...(moving && { keys }) } };
});

// ---------- CHECK: where the PLAN marks put each head, against each camera ----------
function check() {
  const lerp = (a, b, w) => a.map((v, i) => v + (b[i] - v) * w);
  // [time, x, z] per person; straight segments between entries
  const W = {
    Granny: [[0, -2.2, -10.9], [6, -2.1, -11], [11.5, -1.65, -12.2], [34, -1.65, -12.2], [36, -1.2, -13.15], [42.4, -1.2, -13.15], [44, -1.65, -12.2], [61, -1.65, -12.2], [64, 0, -9.8], [69.5, -1.4, -7.2], [76, -3.6, -4.8], [80, -3.2, -5.1], [90.8, -3.2, -5.1], [93, -3.75, -3.5], [97.4, -2.5, -1.6], [101, -2.5, -1.6], [104, -3.8, 0], [108.5, -3.9, 2.9], [113, -3.1, 4], [200, -3.1, 4]],
    Pip: [[0, 0.85, -13], [15.5, 0.85, -13], [16.8, 1.55, -13.15], [25.5, 1.55, -13.15], [27, 0.85, -13], [62, 0.85, -13], [65.3, 0.6, -10.4], [67, 0, -9.6], [72, -1.4, -7.2], [78.5, -3.6, -4.8], [81, -4.4, -3.75], [91, -4.4, -3.75], [97.4, -3.25, -0.75], [102, -3.25, -0.75], [104.5, -3.85, 0.3], [110, -3.9, 2.9], [113, -2.4, 3.5], [200, -2.4, 3.5]],
    Teo: [[0, 0.05, -13], [62, 0.05, -13], [65.3, 0.9, -11.2], [68, 0, -9.6], [73.5, -1.4, -7.2], [80, -3.6, -4.8], [82.5, -3.75, -3.5], [92, -3.75, -3.5], [97.4, -3, -0.2], [101, -3, -0.2], [103.5, -3.85, 0.6], [108.8, -3.9, 2.9], [113, -1.85, 4.1], [158.6, -1.85, 4.1], [160, -1.45, 3.8], [165, -1.85, 4.1], [200, -1.85, 4.1]],
    Ama: [[0, -0.7, -13], [62, -0.7, -13], [65.3, 0.2, -11.8], [69.5, 0, -9.6], [75, -1.4, -7.2], [81.5, -3.5, -4.25], [93.5, -3.5, -4.25], [97.4, -3, -1.35], [103, -3, -1.35], [106, -3.85, 0.3], [111, -3.9, 2.9], [113, -2.45, 4.55], [200, -2.45, 4.55]],
    Ono: [[0, -5.9, -4.3], [83, -5.9, -4.3], [85, -5.6, -3.9], [101.5, -5.6, -3.9], [106, -3.7, -3], [118, -3.9, 2.9], [121, -3.3, 5.2], [200, -3.3, 5.2]],
    Bea: [[0, -5.1, -0.6], [97, -5.1, -0.6], [99, -4.75, -0.75], [111.5, -4.75, -0.75], [114, -3.85, 0.3], [120, -3.9, 2.9], [124.8, -2.6, 5.6], [200, -2.6, 5.6]],
    Nico: [[0, -5.4, 0.6], [95, -5.4, 0.6], [97, -4.2, -0.45], [113, -4.2, -0.45], [115, -3.85, 0.6], [120, -3.9, 2.9], [124.8, -1.95, 5.25], [200, -1.95, 5.25]],
    Santa: [[108, -1.1, 3.4], [132.3, -1.1, 3.4], [134.3, -1.1, 3.8], [170.5, -1.1, 3.8], [175, 5.5, 3.6], [180, 12, 4]],
  };
  const H = { Granny: 1.45, Pip: 1.0, Teo: 0.9, Ama: 1.15, Ono: 1.5, Bea: 1.6, Nico: 1.08, Santa: 1.4 };
  const HR = { Granny: 0.135, Pip: 0.175, Teo: 0.17, Ama: 0.17, Ono: 0.14, Bea: 0.15, Nico: 0.17, Santa: 0.17 };
  const at = (n, t) => { const a = W[n]; if (t < a[0][0]) return null; let i = a.findIndex((p) => p[0] > t); if (i < 0) i = a.length - 1; if (i === 0) i = 1; const [ta, ...p] = a[i - 1]; const [tb, ...q] = a[i]; const [x, z] = lerp(p, q, Math.max(0, Math.min(1, (t - ta) / (tb - ta)))); const hh = n === 'Santa' && t < 133 ? 1.25 : H[n]; return [x, hh - HR[n], z]; };
  const sub = (a, b) => a.map((v, i) => v - b[i]); const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0); const unit = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); }; const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  S.forEach(([t, fam, title, from, look, fov, x = {}], k) => {
    const end = S[k + 1]?.[0] ?? T.duration;
    for (const w of [0.1, 0.5, 0.9]) {
      const u = x.linear ? w : w * w * (3 - 2 * w) * 0.6 + w * 0.4;
      const c = lerp(from, x.to || from, u); const l = lerp(look, x.look2 || look, u); const f = unit(sub(l, c)); const r = unit(cross(f, [0, 1, 0])); const up = cross(r, f);
      const th = Math.tan(((fov + ((x.fov2 || fov) - fov) * u) * Math.PI) / 360);
      const seen = [];
      for (const n of Object.keys(W)) {
        const p = at(n, t + (end - t) * w); if (!p) continue; const d = sub(p, c); const z = dot(d, f); if (z < 0.2) continue;
        const sx = dot(d, r) / (z * th * 16 / 9); const sy = dot(d, up) / (z * th);
        if (Math.abs(sx) < 1 && Math.abs(sy) < 1) seen.push({ n, sx, sy, z, rad: HR[n] / (z * th) });
      }
      const warn = [];
      for (const a of seen) { if (a.z < 1.5) warn.push(`${a.n} ${a.z.toFixed(1)} m from lens`); if (Math.abs(a.sx) + a.rad * 0.56 > 1.02 || Math.abs(a.sy) + a.rad > 1.02) warn.push(`${a.n} at edge`); for (const b of seen) if (a.z < b.z && Math.hypot((a.sx - b.sx) * 16 / 9, a.sy - b.sy) < (a.rad + b.rad) * 0.85) warn.push(`${a.n} covers ${b.n}`); }
      const move = Math.hypot(...sub(x.to || from, from)) / (end - t);
      if (w === 0.5) console.log(k + 1, t, fam, title, '|', seen.map((a) => `${a.n}:${(a.rad * 100).toFixed(0)}`).join(' '), move > 0.151 && !/[HL]/.test(fam) ? `| dolly ${move.toFixed(2)}` : '');
      if (warn.length) console.log('    @', w, warn.join('; '));
    }
  });
}

if (process.env.CHECK) check();
console.log(shots.length, 'shots,', 'shortest', Math.min(...shots.map((s) => s.end_override - s.start_override)).toFixed(2), 's');
if (process.env.DRY || process.env.CHECK) process.exit(0);
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
for (const o of (await call('GET', `/api/episodes/${EP}`)).scene_shots || []) await call('DELETE', `/api/scene-shots/${o.id}`);
for (const s of shots) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); await call('PUT', `/api/scene-shots/${c.id}`, s); }
fs.writeFileSync(new URL('shots.json', import.meta.url), JSON.stringify(shots, null, 1));
const got = (await call('GET', `/api/episodes/${EP}`)).scene_shots;
console.log('stored', got.length, 'shots in episode', EP);
