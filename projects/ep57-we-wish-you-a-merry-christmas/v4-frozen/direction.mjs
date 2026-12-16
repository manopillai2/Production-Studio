// Ep 57 shot list (v2): PLAN.md story, v2/PLAN-C-camera.md cameras and formations, v2/PLAN-B-performance.md exchange marks and dance bars. Stores shots.json into episode 57.
//   DRY=1 node direction.mjs     count and gate the list, store nothing
//   CHECK=1 node direction.mjs   plus a projection pre-check of faces, overlaps and lens clearance from the v2 plan marks (not the posed rigs)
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
  [14.4, 'P', 'Pip steps to the bell rope', [2.55, 1.15, -10.4], [1.15, 0.75, -13.1], 39],
  // R1: hello. one face per line, the bell on every Christmas
  [16.22, 'C', 'Granny starts the wish', [-0.45, 1.25, -10.95], [-1.62, 1.22, -12.2], 30, { to: [-0.55, 1.25, -11.05] }],
  [18.4, 'W', 'Pip pulls and the roof bell rings', [2.3, 1.55, -7.8], [1.0, 2.0, -12.7], 44],
  [20.68, 'P', 'Teo and Ama wish, the bell again', [-0.3, 1.05, -10.3], [-0.55, 0.85, -13.0], 35, { to: [-0.32, 1.04, -10.6] }],
  [23.72, 'W', 'the neighbours look up and wave', [2.6, 3.4, -1.6], [-4.4, 0.8, -4.6], 44],
  // R2: to each other, one shape per line
  [25.5, 'C', 'Ama cuts the heart', [-0.12, 1.15, -10.74], [-0.28, 0.83, -12.64], 26],
  [28.45, 'C', 'Teo cuts the tree', [0.2, 1.05, -10.84], [0.05, 0.72, -12.64], 31],
  [30.3, 'C', 'Pip cuts the star', [1.05, 1.1, -10.79], [0.72, 0.79, -12.64], 34],
  [31.96, 'G', 'three shapes lifted to the lens', [0.05, 1.2, -9.3], [-0.05, 0.8, -12.9], 37, { to: [0.05, 1.19, -9.55] }],
  // cheer: into the oven, counting, the golden light
  [34, 'G', 'Granny takes the tray to the oven', [0.1, 1.55, -8.9], [-0.7, 0.8, -12.8], 36],
  [36.5, 'P', 'the tray slides in on cheer', [-1.3, 1.55, -10.95], [-1.55, 0.82, -13.15], 35, { to: [-1.36, 1.48, -11.1] }],
  [38.5, 'G', 'the children count one two three', [0.25, 1.15, -9.75], [0.05, 0.8, -13.0], 34],
  [40.6, 'I', 'shine bright, the golden cookies', [-1.3, 1.65, -10.95], [-1.6, 0.82, -13.15], 32, { to: [-1.38, 1.56, -11.2], env: [-1.3, 0.9, -13], rate: 4 }],
  // R3: decorating, one child per line
  [42.4, 'P', 'Ama dots the heart pink', [-1.15, 1.2, -10.55], [-0.7, 0.8, -12.65], 35],
  [44.66, 'C', 'Teo squeezes green and licks his finger', [0.3, 1.0, -10.89], [0.05, 0.72, -12.59], 32],
  [46.82, 'P', 'Pip drizzles the star yellow', [1.35, 1.2, -10.6], [0.8, 0.73, -12.65], 33],
  [48.86, 'T', 'three iced cookies side by side', [0, 1.55, -11.75], [0, 0.48, -12.33], 42, { to: [0, 1.48, -11.78] }],
  // chorus: laughter, love, the first star, everyone, joy
  [50.88, 'C', 'icing on Teo’s nose, they laugh', [0.25, 0.98, -10.75], [-0.1, 0.77, -13.0], 31, { to: [0.22, 0.97, -11.0] }],
  [53.08, 'S', 'the first star', [-2, 6.2, -5], [36.9, 2.5, -97.1], 34, { look2: [36.9, 20.5, -97.1], fov2: 27, shaft: [0.3, 3.6, -20, 0.2] }],
  [55.02, 'G', 'Granny wishes everyone', [-0.4, 1.35, -8.9], [-0.55, 0.85, -12.7], 36, { to: [-0.42, 1.33, -9.1] }],
  [57.5, 'C', 'Ama holds the heart to her chest', [-0.55, 1.05, -10.84], [-0.7, 0.9, -12.74], 34],
  // R4: three bundles in counting order, the lantern, setting off
  [59.26, 'P', 'Pip hugs the red bundle', [1.13, 1.5, -10.86], [0.4, 0.74, -12.74], 31, { to: [1.09, 1.47, -10.98] }],
  [62, 'P', 'Teo hugs the green bundle', [0.03, 1.1, -10.54], [0.03, 0.66, -12.74], 30, { to: [0.03, 1.09, -10.68] }],
  [64.0, 'P', 'Ama hugs the yellow bundle, Granny lights her lantern', [0.7, 1.2, -8.6], [-0.45, 0.9, -12], 42, { to: [0.65, 1.2, -8.85] }],
  // break: the lane and the arch
  [67.98, 'L', 'walking in pairs to the arch, its bulbs wake', [-1.35, 1.1, -5.2], [-0.1, 0.8, -9.3], 44, { to: [-2.3, 1.3, -3.4], look2: [-1.4, 1.1, -7], linear: true, env: ARCH, rate: 4 }],
  [73.1, 'L', 'each with a bundle, down the lane', [-3, 2.4, -0.7], [-3.2, 0.8, -5.4], 46, { to: [-3.1, 2.3, -0.4], look2: [-3.4, 0.8, -5], linear: true }],
  // cookies 1-2: Mr Ono, the red bundle, lamp one
  [75.94, 'G', 'Mr Ono sweeping as they arrive', [-5.4, 1.3, -1.05], [-3.8, 0.9, -5.2], 44, { to: [-5.35, 1.3, -1.3], look2: [-4.7, 0.9, -4.3] }],
  [82.46, 'C', 'Mr Ono turns and smiles on friends', [-4.36, 1.9, -3.7], [-5.75, 1.22, -4.5], 29],
  [84.34, 'P', 'Pip holds out the red bundle', [-5.55, 1.05, -1.75], [-5.27, 0.81, -4.15], 32, { to: [-5.5, 1.03, -1.95] }],
  [86.76, 'C', 'Mr Ono sniffs the cookies and beams', [-4.85, 1.42, -2.75], [-5.6, 1.25, -4.3], 28],
  [89.0, 'W', 'porch lamp one comes on', [-1.9, 1.4, -0.95], [-4.3, 1.05, -4.1], 40],
  // cookies 3: Auntie Bea's gate, Nico, lantern two, the prints
  [92.7, 'L', 'on down the lane to the yellow house', [-3.65, 2.6, 1.45], [-3.45, 0.7, -2.7], 39, { to: [-3.65, 2.6, 1.65], look2: [-3.45, 0.7, -2.3] }],
  [95.1, 'P', 'Nico comes out of the gate', [-4.6, 2.7, 2.5], [-3.85, 0.7, -0.7], 38],
  [97.2, 'P', 'Ama gives Nico the yellow bundle', [-3.75, 1.65, 2.15], [-3.88, 0.65, -0.6], 31, { to: [-3.8, 1.6, 1.9] }],
  [99.2, 'W', 'Auntie Bea lights the lantern, Nico gives her the yellow bundle', [-4.4, 2.2, 2.4], [-3.95, 1.0, -0.8], 42, { env: LAMP2, shaft: [...LAMP2, 0.25] }],
  // R5: following the prints (Santa stays unseen)
  [102.04, 'I', 'Biscuit and Teo find the prints', [-3.7, 1.2, 0.12], [-3.62, 0.46, -1.55], 39, { to: [-3.68, 1.1, -0.05] }],
  [103.34, 'L', 'following the prints along the hedge', [-5, 1.2, 6.4], [-3.8, 0.75, 1], 36, { to: [-5.05, 1.2, 6.7], look2: [-3.8, 0.75, 2.4] }],
  // cookies 4: the reveal and the gift to Santa
  [109.4, 'G', 'round the hedge, they gasp', [-2.25, 1.6, 6.9], [-2.3, 0.85, 3.5], 38],
  [111, 'C', 'Santa sleepy on the bench, the empty sack', [-0.75, 1.15, 5.9], [-1.1, 0.9, 3.4], 30, { to: [-0.8, 1.13, 5.7] }],
  [114, 'P', 'Teo gives it to Santa', [0.8, 1.15, 5.2], [-1.35, 0.75, 3.7], 32, { to: [0.68, 1.13, 5.08] }],
  // cookies 5: taste, belly laugh, share, friends arrive
  [118.2, 'C', 'Santa tastes and laughs', [-0.61, 1.6, 4.92], [-1.12, 1.06, 3.4], 26],
  [122.2, 'W', 'the star cookie shared with Clover and Biscuit', [0.2, 1.9, 7.7], [-0.9, 0.75, 3.8], 40],
  [124.2, 'G', 'Mr Ono, Bea and Nico arrive', [-1.2, 2.1, 9.2], [-2.2, 0.9, 4.2], 38],
  // cookies 6: the bells (no pets in frame)
  [126.34, 'P', 'Santa unhooks a bell for Teo', [-0.3, 1.38, 5.9], [-1.48, 0.89, 3.72], 32],
  [128.42, 'P', 'a bell for Pip', [-0.55, 1.3, 6.0], [-1.48, 0.89, 3.72], 32],
  [129.95, 'P', 'a bell for Ama', [-0.1, 1.65, 5.7], [-1.5, 0.88, 3.72], 32],
  [132.0, 'P', 'a bell for Nico', [-0.45, 1.25, 5.95], [-1.46, 0.89, 3.7], 31],
  // R6: the tree wakes tier by tier
  [134.26, 'W', 'the first ring wakes the tree', [-1.2, 1.9, 12.4], [-0.5, 1.95, 3.6], 42, { to: [-1.2, 1.95, 12.7], env: [0.8, 2, 1.6], rate: 4, shaft: [...STAR, 0.3] }],
  [136.54, 'G', 'Mr Ono leads the wish', [-1.6, 2.15, 10.4], [-1.4, 0.95, 4.4], 33, { to: [-1.55, 2.1, 10.15] }],
  [140.6, 'W', 'the star on top blazes', [-0.9, 1.6, 12.9], [-0.5, 2.25, 3.4], 45, { env: STAR, rate: 4, shaft: [...STAR, 0.4] }],
  // R7: the dance, cut on the bar lines (142.518 + 2.09 s a bar), close enough to read at phone size, feet in frame
  [142.575, 'I', 'bells ring on wish, the whole line dances', [-2.6, 2.1, 11.0], [-1.55, 0.85, 5.1], 34, { to: [-1.1, 1.9, 10.4] }],
  [146.7, 'G', 'side slides, rows crossing', [-3.3, 1.6, 10.1], [-1.65, 0.8, 5.2], 35, { to: [0.0, 1.6, 10.1] }],
  [148.79, 'P', 'everyone jumps on year', [-1.6, 0.9, 10.4], [-1.55, 0.95, 5.3], 35, { to: [-1.5, 1.2, 9.8] }],
  // breath: snow, everyone spins and hops
  [150.88, 'G', 'snow begins, they spin under the lights', [-1.7, 3.2, 10.9], [-1.7, 0.85, 5.0], 34, { to: [-1.7, 2.2, 10.1] }],
  [155.06, 'P', 'the children shake their bells', [-2.9, 1.25, 9.5], [-2.55, 0.8, 5.9], 32, { to: [-0.6, 1.25, 9.5], look2: [-0.75, 0.8, 5.9] }],
  [157.15, 'G', 'jump together, Santa and Teo step close', [-0.2, 1.7, 10.4], [-1.4, 0.85, 5.1], 33, { to: [-0.9, 1.6, 9.9] }],
  // finale
  [159.24, 'P', 'Teo’s high five with Santa', [0.65, 0.98, 8.05], [-0.05, 0.86, 5.3], 33, { to: [0.5, 0.95, 7.7] }],
  [161.33, 'P', 'Mr Ono and Granny join hands', [-2.65, 2.55, 7.9], [-3.3, 1.22, 4.55], 25, { to: [-2.75, 2.5, 7.7] }],
  [163.42, 'G', 'the children ring their bells to the lens', [-2.3, 1.1, 9.8], [-1.5, 0.75, 5.7], 36, { to: [-1.0, 1.05, 9.3] }],
  [165.51, 'W', 'shine bright, the tree star twinkles', [-1.6, 1.0, 10.9], [-1.55, 0.95, 4.9], 40, { to: [-1.6, 1.3, 11.2], look2: [-0.9, 1.6, 4.5], fov2: 44, env: STAR, rate: 4, shaft: [...STAR, 0.5] }],
  // outro
  [167.6, 'G', 'Merry Christmas everyone, all wave', [-3.9, 1.85, 10.4], [-1.75, 0.85, 5.1], 34, { to: [0.4, 1.85, 10.4] }],
  [169.69, 'P', 'Santa waves and turns to go', [0.8, 1.7, 10.0], [-1.2, 0.85, 5.1], 42, { look2: [0.3, 0.85, 5.1] }],
  [173.87, 'P', 'cheer jumps', [-1.7, 0.85, 10.4], [-1.75, 0.9, 5.3], 37, { to: [-1.7, 1.0, 9.7], env: STAR }],
  [175.96, 'P', 'bunny hops', [0.3, 1.3, 9.4], [-1.15, 0.78, 5.5], 37, { to: [-0.7, 1.3, 9.3] }],
  [178.05, 'G', 'the big sway', [-4.0, 1.7, 9.9], [-2.1, 0.9, 5.0], 34, { to: [-2.6, 1.8, 10.2] }],
  [180.14, 'H', 'spin, the last jump, the lit village under the stars', [-1.7, 1.9, 10.9], [-1.7, 0.85, 5.0], 34, { to: [0.6, 7.6, 17.2], look2: [-1.2, 2.0, -3], fov2: 44 }],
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

// ---------- CHECK: v2 marks (PLAN-B wins on exchange marks and distances, PLAN-C on formations) against each camera ----------
const H = { Granny: 1.45, Pip: 1.0, Teo: 0.9, Ama: 1.15, Ono: 1.5, Bea: 1.6, Nico: 1.08, Santa: 1.4 };
const HR = { Granny: 0.135, Pip: 0.175, Teo: 0.17, Ama: 0.17, Ono: 0.14, Bea: 0.15, Nico: 0.17, Santa: 0.17 };
const BELLY = { Granny: 0.131, Pip: 0.082, Teo: 0.084, Ama: 0.085, Ono: 0.106, Bea: 0.118, Nico: 0.085, Santa: 0.172 };
const NAMES = Object.keys(H);
// [time, x, z, heading]; straight segments, a repeated row is a hold
const W = {
  Granny: [[0, -1.48, -12.42, 60], [36, -1.48, -12.42, 60], [37.4, -1.25, -13.2, -90], [43.2, -1.25, -13.2, -90], [44.8, -1.48, -12.42, 60], [62.9, -1.48, -12.42, 45], [65.3, -1.62, -11.45, 45], [66, -1.62, -11.45, 45], [67.97, -1.25, -10.9, 30],
    [67.98, -0.8, -9.02, -30], [70.5, -1.49, -7.84, -35], [73.1, -2.23, -6.89, -40], [77.96, -3.89, -5.08, -45], [79, -4.35, -4.95, -30], [89.9, -4.35, -4.95, -30], [96, -2.5, -1.6, -60], [101, -2.5, -1.6, -60],
    [103.3, -3.75, -1.7, 0], [108.9, -3.75, 0.8, 0], [113, -3.3, 3.65, 90], [116, -2.6, 3.45, 80], [117.2, -1.98, 3.28, 80], [118.3, -1.98, 3.28, 60], [120, -2.8, 3.85, 40], [134, -2.8, 3.85, 40], [143, -2.8, 3.85, 12],
    [161, -2.8, 3.85, 12], [161.3, -2.93, 3.99, -50], [163.2, -2.93, 3.99, -50], [163.6, -2.8, 3.85, 12], [173.8, -2.8, 3.85, 12], [175.9, -2.95, 4.63, 22]],
  Pip: [[0, 0.85, -12.74, 0], [41.3, 0.85, -12.74, 0], [43.3, 0.45, -12.74, 0], [67.97, 0.45, -12.74, 30], [67.98, 0.58, -9.61, -30], [70.5, -0.11, -8.42, -35], [73.1, -0.76, -7.3, -40], [78, -2.41, -5.36, -55], [80.4, -3.6, -4.8, -60], [83.8, -4.95, -4.12, -65], [89.9, -4.95, -4.12, -65],
    [96, -3.2, -1.05, -50], [101, -3.2, -1.05, -50], [103.3, -4.0, -0.7, 0], [108.9, -4.0, 1.8, 0], [113, -2.35, 4.05, 55], [126.6, -2.35, 4.05, 75], [127.9, -1.67, 3.61, 65], [130.1, -1.67, 3.61, 65], [131.4, -0.95, 5.05, 0], [158.8, -0.95, 5.05, -2], [159.3, -1.17, 5.07, -50], [161.1, -1.17, 5.07, -50], [161.6, -0.95, 5.05, -2], [173.8, -0.95, 5.05, -2], [175.9, -0.55, 4.63, -22]],
  Teo: [[0, 0.03, -12.74, 0], [67.97, 0.03, -12.74, 0], [67.98, -0.19, -8.67, -30], [70.5, -0.88, -7.49, -35], [73.1, -1.71, -6.41, -40], [77.96, -3.37, -4.61, -50], [82, -4.4, -3.1, -60], [89.9, -4.4, -3.1, -60],
    [96, -3.0, -0.55, -70], [101, -3.0, -0.55, -70], [103.3, -3.72, 0.1, 0], [108.9, -3.72, 2.6, 0], [113.5, -2.0, 4.1, 95], [115.3, -1.28, 3.89, 115], [128.1, -1.28, 3.89, 115], [129.3, -0.15, 4.55, 0], [157.3, -0.15, 4.55, -9], [159, -0.77, 4.06, -83], [162.6, -0.77, 4.06, -83], [164.2, -0.15, 4.55, -9], [173.8, -0.15, 4.55, -9], [175.9, -0.01, 4.92, -33]],
  Ama: [[0, -0.7, -12.74, 0], [41.6, -0.7, -12.74, 0], [43, -0.42, -12.74, 0], [67.97, -0.42, -12.74, 0], [67.98, -0.19, -10.06, -30], [70.5, -0.88, -8.88, -35], [73.1, -1.54, -7.75, -40], [78, -3.07, -5.97, -55], [80.4, -3.6, -5.35, -60], [81, -3.75, -5.15, -70], [89.9, -3.75, -5.15, -70],
    [96, -3.55, -0.73, -62], [101, -3.55, -0.73, -62], [103.3, -3.45, -0.7, 0], [108.9, -3.45, 1.8, 0], [113, -2.7, 4.55, 60], [128.8, -2.7, 4.55, 60], [129.95, -1.37, 4.14, 115], [132.2, -1.37, 4.14, 115], [133.4, -1.85, 5.15, 10], [158.8, -1.85, 5.15, 5], [159.3, -1.63, 5.12, 50], [161.1, -1.63, 5.12, 50], [161.6, -1.85, 5.15, 6], [173.8, -1.85, 5.15, 6], [175.9, -1.14, 4.46, -11]],
  Nico: [[0, -5.35, 0.95, 90], [93.3, -5.35, 0.95, 90], [96.3, -4.11, -0.46, 55], [101.8, -4.11, -0.46, 55], [103.3, -5.2, 0.3, 60], [112.8, -5.2, 0.3, 60], [124.6, -3.1, 4.75, 65], [130.8, -3.1, 4.75, 65], [131.9, -1.77, 3.64, 65], [134.3, -1.77, 3.64, 65], [136.6, -2.75, 5.0, 18], [142.6, -2.75, 5.0, 16],
    [161.2, -2.75, 5.0, 16], [161.9, -2.3, 5.0, 16], [163, -2.3, 5.0, 16], [163.8, -2.75, 5.0, 16], [173.8, -2.75, 5.0, 16], [175.9, -2.36, 4.46, 11]],
  Ono: [[0, -5.9, -4.3, 60], [80.4, -5.9, -4.3, 60], [81.8, -5.85, -4.62, 180], [82.4, -5.85, -4.62, 180], [83.85, -5.85, -4.62, 55], [84.6, -5.6, -4.3, 55], [88.9, -5.6, -4.3, 55], [89.3, -5.66, -4.7, 100], [101.5, -5.66, -4.7, 50], [121.2, -3.55, 4.2, 45], [134.4, -3.55, 4.2, 20], [143, -3.55, 4.2, 18],
    [161, -3.55, 4.2, 30], [161.3, -3.43, 4.07, 55], [163.2, -3.43, 4.07, 55], [163.6, -3.55, 4.2, 18], [173.8, -3.55, 4.2, 18], [175.9, -3.49, 4.92, 33]],
  Bea: [[0, -5.15, -0.55, 65], [96, -4.75, -0.75, 55], [101.9, -4.75, -0.75, 55], [103.3, -5.35, -0.3, 60], [113.8, -5.35, -0.3, 60], [126, -2.15, 3.45, 35], [143, -2.15, 3.45, 7], [173.8, -2.15, 3.45, 7], [175.9, -1.75, 4.4, 0]],
  Santa: [[108, -1.1, 3.4, 5], [126, -1.1, 3.4, 25], [128.3, -1.1, 3.4, 25], [128.6, -1.1, 3.4, -25], [130.4, -1.1, 3.4, -25], [130.7, -1.1, 3.4, 25], [132.4, -1.1, 3.4, 25], [132.6, -1.1, 3.4, -25], [134.3, -1.1, 3.4, 0], [136.3, -1.235, 3.69, -3], [159, -1.235, 3.69, 25], [159.2, -1.235, 3.69, 7], [161.4, -1.235, 3.69, 7], [162, -1.235, 3.69, 0], [170.4, -1.235, 3.69, 0], [172, -0.35, 4.05, 90], [175, 1.5, 4.2, 90], [180, 7.6, 3.85, 90]],
};
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; const unit = (a) => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l]; }; const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const lerp3 = (a, b, w) => a.map((v, i) => v + (b[i] - v) * w);
function person(n, t, over) {
  if (over && over[n]) { const [x, z, h] = over[n]; return mk(n, x, z, h, t); }
  const a = W[n]; if (t < a[0][0]) return null; let i = a.findIndex((p) => p[0] > t);
  if (i < 0) { const p = a.at(-1); return mk(n, p[1], p[2], p[3], t); }
  const [ta, xa, za, ha] = a[i - 1] || a[i]; const [tb, xb, zb, hb] = a[i]; const w = tb > ta ? (t - ta) / (tb - ta) : 0;
  return mk(n, xa + (xb - xa) * w, za + (zb - za) * w, ha + (((hb - ha + 540) % 360) - 180) * w, t);
}
function mk(n, x, z, h, t) { const dip = n === 'Ono' && t > 84.7 && t < 87.2 ? 0.18 : n === 'Granny' && t > 36.6 && t < 37.6 ? 0.2 : 0; const top = -dip + (n === 'Santa' && t < 135.3 ? 1.25 : n === 'Santa' && t > 158.6 && t < 161.4 ? 1.2 : H[n]); return { n, x, z, h, r: HR[n], head: [x, top - HR[n], z], top, belly: BELLY[n] }; }
// set: boxes [name, x0,x1, y0,y1, z0,z1], posts [name, x, z, r, h]
const BOXES = [['hedge', -3.2, -2.6, 0, 1.15, 0.2, 2.8], ['backWall', -2.9, 2.9, 0, 1.17, -14.1, -13.98], ['table', -1.22, 1.22, 0.3, 0.46, -12.62, -11.78], ['oven', -2.86, -1.75, 0, 0.66, -13.72, -12.68], ['ovenDome', -2.8, -1.9, 0.62, 1.25, -13.6, -12.8], ['ovenArch', -1.87, -1.7, 0.58, 1.12, -13.51, -12.89], ['counter', -2.73, -1.87, 0, 0.9, -11.72, -11.08], ['H1', -8.15, -4.65, 0, 2.3, -8.15, -5.05], ['fenceN', -4.97, -4.83, 0, 0.75, -1.2, -0.3], ['fenceS', -4.97, -4.83, 0, 0.75, 0.7, 1.6]];
const POSTS = [['lamp', -0.1, -3.9, 0.09, 2.75], ['lamp', 2.9, -2, 0.09, 2.75], ['lamp', 3.9, -8.9, 0.09, 2.75], ['post', -2.9, -10.1, 0.09, 2.6], ['post', 2.9, -10.1, 0.09, 2.6], ['post', -2.9, -13.9, 0.09, 2.6], ['post', 2.9, -13.9, 0.09, 2.6], ['arch', -2.27, -7.7, 0.09, 1.45], ['arch', -0.53, -6.7, 0.09, 1.45], ['gatePost', -4.9, -0.3, 0.08, 1.2], ['gatePost', -4.9, 0.7, 0.08, 0.9], ['cane', -4.66, -2.7, 0.08, 0.55], ['cane', -2.95, -3.1, 0.08, 0.55], ['cane', -0.3, -8.3, 0.08, 0.55], ['cane', -2.55, -7.95, 0.08, 0.55], ['snowman', 3.15, 5.8, 0.3, 1.1], ['mailbox', -4.55, -5.4, 0.13, 1]];
const PETS = [[[121, 134.3], 'deer', 0.68, 3.65, 0.22, 0.95], [[134.3, 169.8], 'deer', 0.68, 3.65, 0.22, 0.95], [[123, 134.3], 'pup', 0.25, 4.25, 0.16, 0.45], [[142, 149], 'pup', 0.35, 5.7, 0.16, 0.45], [[157, 163.4], 'pup', 1.3, 4.6, 0.16, 0.45], [[173.8, 185], 'pup', 0.25, 5.6, 0.16, 0.45]];
function hitBox(o, d, b) { let t0 = 0.02, t1 = 0.985; for (let i = 0; i < 3; i++) { const lo = b[1 + 2 * i], hi = b[2 + 2 * i]; if (Math.abs(d[i]) < 1e-9) { if (o[i] < lo || o[i] > hi) return false; continue; } let a = (lo - o[i]) / d[i], c = (hi - o[i]) / d[i]; if (a > c) [a, c] = [c, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, c); if (t0 > t1) return false; } return true; }
/** segment o -> o+d against a vertical cylinder of height h (tree: radius falls with height) */
function hitPost(o, d, x, z, r, h, cone) { for (let i = 1; i < 120; i++) { const s = (i / 120) * 0.985; const y = o[1] + d[1] * s; if (y < (cone ? 0.38 : 0) || y > h) continue; const rr = cone ? 1.4 * Math.max(0.06, 1 - (y - 0.35) / 4.45) : r; if (Math.hypot(o[0] + d[0] * s - x, o[2] + d[2] * s - z) < rr) return true; } return false; }
function hitSphere(o, d, c, r) { const m = sub(c, o); const s = Math.max(0, Math.min(0.985, dot(m, d) / dot(d, d))); return Math.hypot(o[0] + d[0] * s - c[0], o[1] + d[1] * s - c[1], o[2] + d[2] * s - c[2]) < r; }
/** one camera instant: who is in frame, face size/angle, what hides each head, what is near the lens */
function view(from, look, fov, t, over) {
  const f = unit(sub(look, from)); const r = unit(cross(f, [0, 1, 0])); const up = cross(r, f); const th = Math.tan((fov * Math.PI) / 360);
  const scr = (p) => { const d = sub(p, from); const z = dot(d, f); return { z, sx: dot(d, r) / (z * th * 16 / 9), sy: dot(d, up) / (z * th) }; };
  const people = NAMES.map((n) => person(n, t, over)).filter(Boolean);
  const pets = PETS.filter(([[a, b]]) => t >= a && t < b);
  const seen = [];
  for (const p of people) {
    const s = scr(p.head); if (s.z < 0.2) continue; const rad = p.r / (s.z * th);
    if (Math.abs(s.sx) > 1 + rad * 0.5 || Math.abs(s.sy) > 1 + rad * 0.8) continue;
    const blockers = new Map(); const off = [[0, 0], [0.65, 0], [-0.65, 0], [0, 0.65], [0, -0.65]];
    for (const [a, b] of off) {
      const q = p.head.map((v, i) => v + r[i] * a * p.r + up[i] * b * p.r); const d = sub(q, from); const hits = [];
      for (const o of people) if (o !== p && (hitSphere(from, d, o.head, o.r * 0.95) || hitPost(from, d, o.x, o.z, o.belly, o.top - 2 * o.r))) hits.push(o.n);
      for (const bx of BOXES) if (hitBox(from, d, bx)) hits.push(bx[0]);
      for (const [n, x, z, pr, h] of POSTS) if (hitPost(from, d, x, z, pr, h)) hits.push(n);
      for (const [, n, x, z, pr, h] of pets) if (hitPost(from, d, x, z, pr, h)) hits.push(n);
      if (hitPost(from, d, 0.8, 1.6, 0, 4.6, true)) hits.push('tree');
      for (const h of new Set(hits)) blockers.set(h, (blockers.get(h) || 0) + 0.2);
    }
    const c = sub(from, p.head); const ang = Math.abs((((Math.atan2(c[0], c[2]) * 180) / Math.PI - p.h + 540) % 360) - 180);
    seen.push({ n: p.n, ...s, size: p.r / (s.z * th), ang, feet: scr([p.x, 0, p.z]).sy, blockers, dist: Math.hypot(...c), inFrame: Math.abs(s.sx) + rad * 0.56 <= 1.0 && s.sy + rad <= 1.02 && s.sy - rad >= -1.02 });
  }
  const near = [];
  const nearTest = (n, x, z, h, rr) => { for (const y of [h, h * 0.6, h * 0.25]) { const p = [x, y, z]; const d = Math.hypot(...sub(p, from)) - rr; const s = scr(p); if (s.z > 0.05 && d < 1.5 && Math.abs(s.sx) < 1.05 && Math.abs(s.sy) < 1.05) { near.push(`${n} ${d.toFixed(2)}m`); return; } } };
  for (const p of people) nearTest(p.n, p.x, p.z, p.top - p.r, p.r);
  for (const [n, x, z, pr, h] of POSTS) nearTest(n, x, z, h, pr);
  for (const bx of BOXES) if (bx[0] !== 'table') nearTest(bx[0], Math.max(bx[1], Math.min(bx[2], from[0])), Math.max(bx[5], Math.min(bx[6], from[2])), bx[4], 0);
  for (const [, n, x, z, pr, h] of pets) nearTest(n, x, z, h, pr);
  return { seen, near, scr };
}
const hidden = (a) => [...a.blockers].filter(([, v]) => v >= 0.39).map(([k, v]) => `${k} ${Math.round(v * 100)}%`);
/** name[face height as a share of frame]/face angle to the lens, at mid shot; warnings at three instants */
function check() {
  S.forEach(([t, fam, title, from, look, fov, x = {}], k) => {
    const end = S[k + 1]?.[0] ?? T.duration;
    const move = Math.hypot(...sub(x.to || from, from)) / (end - t);
    const warn = []; let line = '';
    for (const u of [0.08, 0.5, 0.95]) {
      const at = t + (end - t) * u; const v = view(lerp3(from, x.to || from, u), lerp3(look, x.look2 || look, u), fov + ((x.fov2 || fov) - fov) * u, at);
      if (u === 0.5) line = v.seen.map((a) => `${a.n}:${(a.size * 100).toFixed(0)}%/${a.ang.toFixed(0)}`).join(' ');
      for (const a of v.seen) { const h = hidden(a); if (h.length) warn.push(`${u} ${a.n} behind ${h.join(',')}`); if (a.ang > 60 && a.size > 0.05) warn.push(`${u} ${a.n} face ${a.ang.toFixed(0)}`); if (!a.inFrame && a.size > 0.1) warn.push(`${u} ${a.n} cut at edge`); }
      for (const n of v.near) warn.push(`${u} near ${n}`);
    }
    console.log(k + 1, t, fam, title, '|', line, move > 0.6 ? `| dolly ${move.toFixed(2)}` : '');
    if (warn.length) console.log('    @', warn.join('; '));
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
