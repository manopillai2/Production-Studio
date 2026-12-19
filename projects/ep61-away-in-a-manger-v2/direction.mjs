// Ep 61 "Away in a Manger" v2 ("The Garden Children") shot list. SHOTS builder (BUILD-CONTRACT.md). Story and marks: PLAN.md 2.3 / 2.5 / 2.6 / 2.8 (wins);
// action times: Manger61.js timelines (PLAN-B where PLAN.md agrees); camera families, budget, light presets and light steps: PLAN-C 2 / 3b / 3c / 4b.
// Every shot: setting { manger61: true, manger61Move: 'lab' }, camera.toy, lighting { cine, grade, hq (+ keys when light moves inside the shot) }.
//   DRY=1 node direction.mjs     print the table and run the gates (coverage, min length, interior share, sky words, framing), store nothing
//   node direction.mjs           replace EPISODE 61's shots through the studio API (:5198), write shots.json, read the count back
// The geometry gate uses the PLAN / Manger61.js marks and routes (linear along each route between its start and arrival time), not the baked
// stage: it is an estimate for choosing lenses; stills of every shot are still the judge (CAM-01). Nothing here touches ep 58 or ep 60.
import fs from 'node:fs';
const B = process.env.STUDIO_URL || 'http://localhost:5198'; const EP = 61;
if (EP !== 61) throw new Error('this script writes episode 61 only');
const T = JSON.parse(fs.readFileSync(new URL('../ep58-away-in-a-manger/music/timing.json', import.meta.url))); // same song, untouched (STORY-03)
const DUR = T.duration; // 288.92
const r3 = (x) => Math.round(x * 1000) / 1000;
const { sin, cos, atan2, hypot, PI, abs, max, min, tan, sqrt } = Math; const D2R = PI / 180;

// ------------------------------------------------------------------ light: PLAN-C 3b presets, near-white lights, hemi.ground and rim explicit, grade sat 1.12-1.20
const P = (o) => ({ cine: { hemi: { sky: o.hs, ground: o.hg, i: o.hi }, sun: { color: o.sc, i: o.si, pos: o.pos }, rim: { color: o.rc, i: o.ri }, env: o.env, bg: o.bg }, grade: { exposure: o.ex, sat: o.sat, contrast: o.con, temp: 0, shadows: '#000000', highlights: '#ffffff', vignette: o.vig, bloom: o.blo, threshold: o.th } });
// v2-light (user 17 Dec item 7: "soft moonlight, warm lantern lighting and subtle shadows"; before: the night interiors measured frame luma 115-147,
// as bright as day, because the near-white hemisphere (.72-.80) and the white environment (.45) filled every shadow). Night now: a cool soft moon key
// from the sky side (the one shadow caster, kept bright so faces stay lit), a gentle cool rim, the hemisphere fill .72 -> .52 and the environment
// .45 -> .26-.28 so the moon key's shadows read (subtle, not black), exposure 1.04 -> 1.00, a slightly deeper vignette; bloom .30-.40 -> .18-.26 with
// the threshold .84-.86 -> .88-.90 (the white swaddle and straw bloomed into a white field round the manger). Warmth comes only from the lamps and
// lanterns in the set (Manger61Set.js v2-light: small point lights and ground pools), never from these lights (all near-white, gate below).
const S1x = { hs: '#E8ECFF', hg: '#D6D2E0', hi: 0.76, sc: '#FFFFFF', si: 1.35, pos: [0.65, 0.42, 0.65], rc: '#E4EAFF', ri: 1.0, env: 0.46, bg: '#5A6CCB', ex: 1.04, sat: 1.16, con: 1.04, vig: 0.15, blo: 0.22, th: 0.88 }; // lilac blue hour, key low from the camera side (elev ~24)
const S1i = { hs: '#EEF2FF', hg: '#DCD8E2', hi: 0.64, sc: '#FFFFFF', si: 1.55, pos: [0.55, 0.5, 0.8], rc: '#E2E9FF', ri: 0.85, env: 0.36, bg: '#5A6CCB', ex: 1.02, sat: 1.12, con: 1.05, vig: 0.18, blo: 0.2, th: 0.9 }; // shelter at dusk: key through the open front
const S2x = { ...S1x, hs: '#E2E8FF', hg: '#C8C6DC', hi: 0.52, sc: '#EEF2FF', si: 1.3, pos: [0.55, 0.6, 0.6], rc: '#DCE4FF', ri: 1.1, env: 0.28, bg: '#4252B4', ex: 1.0, sat: 1.16, con: 1.06, vig: 0.2, blo: 0.22, th: 0.88 }; // lantern-and-firefly night: the moon key from the sky side (elev ~37)
const S2i = { ...S1i, hs: '#E4EAFF', hg: '#D2CEDA', hi: 0.5, sc: '#EEF2FF', si: 1.45, rc: '#DCE4FF', ri: 0.9, env: 0.26, bg: '#4252B4', ex: 1.0, con: 1.06, vig: 0.24, blo: 0.18, th: 0.9 }; // night in the stable: moonlight through the open front, the lamps warm
const S3i0 = { ...S2i, hi: 0.52 }, S3i1 = { ...S2i, hi: 0.58, ex: 1.02 }; // 203.6-205.1: starlight on the hay (step 9), a small lift
const S4i0 = { ...S3i1, si: 1.45 }, S4i1 = { ...S3i1, si: 1.55, blo: 0.24, ex: 1.04 }, S4i2 = { ...S3i1, si: 1.5, blo: 0.2, ex: 1.0 }; // beam 233.66, peak 242.0, back by 249.6
const S4x0 = { ...S2x }, S4x1 = { ...S2x, blo: 0.26 };
const S5x0 = { ...S2x }, S5x1 = { ...S2x, hi: 0.62, hg: '#D8D6E6', sc: '#FFFDF8', si: 1.2, pos: [0.8, 0.16, 0.58], rc: '#EEF2FF', env: 0.36, bg: '#3E50A8', ex: 1.03, sat: 1.18, blo: 0.24, th: 0.88 }; // pre-dawn
const S5x2 = { ...S5x1, hi: 0.92, si: 1.45, pos: [0.8, 0.22, 0.56], env: 0.48, bg: '#7F98E2', ex: 1.08, sat: 1.20 }; // soft dawn (283.54)
const S5i1 = { ...S2i, hi: 0.6, env: 0.32, ex: 1.02, sat: 1.14 }, S5i2 = { ...S2i, hi: 0.78, env: 0.4, ex: 1.05, sat: 1.16, rc: '#EEF2FF' };
// song-time keys (PLAN-C 3c steps 4 / 7 / 9 / 10 / 11 / 12 / 13); a shot gets the mix at its start, end and every key inside it
const KX = [[0, P(S1x)], [57.24, P(S1x)], [65.0, P(S2x)], [232.4, P(S4x0)], [235.16, P(S4x1)], [249.64, P(S5x0)], [273.06, P(S5x1)], [283.54, P(S5x2)]];
const KI = [[0, P(S1i)], [57.24, P(S1i)], [65.0, P(S2i)], [151.5, P(S3i0)], [203.6, P(S3i0)], [205.1, P(S3i1)], [233.66, P(S4i0)], [235.16, P(S4i0)], [242.0, P(S4i1)], [249.6, P(S4i2)], [273.06, P(S5i1)], [283.54, P(S5i2)]];
const mix = (a, b, w) => (typeof a === 'number' ? r3(a + (b - a) * w) : Array.isArray(a) ? a.map((x, i) => mix(x, b[i], w)) : typeof a === 'object' ? Object.fromEntries(Object.keys(a).map((k) => [k, mix(a[k], b[k], w)])) : a[0] === '#' ? '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - w) + parseInt(b.slice(i, i + 2), 16) * w).toString(16).padStart(2, '0')).join('') : a);
const lightAt = (K, t) => { const i = K.findIndex((k) => k[0] > t); if (i < 0) return K.at(-1)[1]; if (i === 0) return K[0][1]; const [ta, a] = K[i - 1]; const [tb, b] = K[i]; return mix(a, b, (t - ta) / (tb - ta)); };

// ------------------------------------------------------------------ world points (PLAN.md 2.5; Manger61Set.js)
const STAR = [0, 12.5, -7.0];
const PT = { manger: [0, 0.66, -6.3], baby: [-0.30, 0.74, -6.3], babyArms: [-0.25, 1.0, -6.55], star: STAR, doves: [-0.1, 3.72, -6.0], doveCircle: [0, 4.2, -2.0], shelfE: [0.69, 0.55, -6.3], shelfW: [-0.69, 0.53, -6.18], kitten: [-2.4, 0.2, -4.6], cowHead: [2.4, 1.0, -7.0], lamb: [-2.5, 0.4, -6.9], dog: [-3.9, 0.35, -0.6], SH1: [-17.5, 2.8, 3.0], SH2: [-20.0, 3.4, 9.0], SH3: [-16.5, 3.2, 16.0], roseL: [-11.5, 1.4, 1.55], tealL: [-9.30, 1.3, 0.92], tealL2: [-5.30, 1.3, 1.48], violetL: [-4.4, 1.35, 0.5], bridge: [-7.3, 0.2, 1.2], well: [-10.0, 0.9, 4.4], innDoor: [-11.9, 1.2, 7.5], posyBed: [-8.4, 0.2, 4.9], basket: [-10.5, 0.6, 2.4], step: [-9.45, 0.15, 3.85] };
const WATER = [-7.1, -0.15, -1.0], BRIDGE_W = [-7.3, -0.15, 1.6], MANGER_P = [0, 0.75, -6.3];

// ------------------------------------------------------------------ where people and animals are (PLAN.md 2.6 marks + Manger61.js routes and shifts)
const H = { mary: 1.50, joseph: 1.66, ama: 1.15, pip: 1.00, teo: 0.90, dog: 0.46, lamb: 0.55, cow: 1.30, kitten: 0.25 };
const HEADR = { mary: 0.13, joseph: 0.13, ama: 0.19, pip: 0.18, teo: 0.19, dog: 0.1, lamb: 0.1, cow: 0.25, kitten: 0.06 };
const tl = (start, h0, ev) => ({ start, h0, ev }); // ev: [t0, t1, points, faceEnd] walks, or [t, 'turn', h]
const ROUTE = {
  mary: tl([-0.30, -6.90], 10, []),
  joseph: tl([0.35, -7.10], -10, [[70.2, 83.0, [[1.55, -7.4], [1.65, -6.3], [1.65, -4.6], [0.6, -4.45], [0.5, -3.75]], 0], [86.0, 99.0, [[1.65, -4.6], [1.65, -6.3], [1.55, -7.4], [0.35, -7.10]], -10]]),
  ama: tl([-8.6, 4.2], 20, [[29.4, 'turn', 140], [54.5, 69.0, [[-7.0, 1.54], [-5.25, 0.05]], null], [72.4, 84.0, [[-0.10, -2.45]], 180], [86.6, 100.5, [[1.65, -4.6], [1.65, -6.9], [0.95, -6.90]], -40], [159.6, 160.8, [[0.90, -6.62]], -40]]), // Manger61.js: Ama stays at GA after the posy (no walk back)
  pip: tl([-10.4, 2.75], 180, [[29.8, 'turn', 140], [54.5, 69.0, [[-7.3, 1.2], [-5.55, -0.45], [-4.95, -0.45]], null], [71.0, 84.0, [[-0.65, -2.60]], 180], [87.6, 100.0, [[1.65, -4.6], [1.65, -5.9], [1.10, -6.20]], -60], [151.8, 152.6, [[1.04, -6.15]], -60]]), // GP
  teo: tl([-9.3, 3.6], -30, [[29.0, 'turn', 140], [53.4, 69.0, [[-7.6, 0.86], [-5.35, -1.15], [-4.65, -0.95]], null], [70.4, 84.0, [[-1.20, -2.80]], 180], [90.5, 100.0, [[-1.55, -4.7], [-1.05, -6.20]], 60], [187.0, 'turn', -90], [193.6, 'turn', 90]]), // Manger61.js: Teo stays at TM (turns only)
  dog: tl([-9.0, 3.1], 40, [[54.9, 69.6, [[-8.0, 2.1], [-7.95, 1.16], [-5.29, -0.18]], 140], [72.3, 80.0, [[-3.9, -0.6]], 100]]),
  lamb: tl([-2.5, -6.9], 90, [[186.0, 189.0, [[-1.85, -6.15]], 90]]),
  cow: tl([3.25, -7.5], -60, []),
  kitten: tl([-2.4, -4.6], 60, []),
};
const PEOPLE = ['mary', 'joseph', 'ama', 'pip', 'teo']; const ANIMALS = ['dog', 'lamb', 'cow', 'kitten'];
// v2-light: when v2/measure/positions61.json exists (node v2/positions61.mjs: the baked stage's real hips, head height and heading at 4 fps),
// the gates and the camera audit use it instead of the marks and straight-line routes (POS=marks forces the old estimate). Re-dump it after
// any performance change: a stale dump checks the lenses against old positions.
const POSF = new URL('./v2/measure/positions61.json', import.meta.url);
const POSD = process.env.POS !== 'marks' && fs.existsSync(POSF) ? JSON.parse(fs.readFileSync(POSF, 'utf8')) : null;
if (POSD) console.log('positions: baked stage dump', fs.statSync(POSF).mtime.toISOString().slice(0, 16), `(${POSD.frames.length} frames)`); else console.log('positions: PLAN marks and straight-line routes (no v2/measure/positions61.json)');
function wherePos(n, t) {
  const i = Math.max(0, Math.min(POSD.frames.length - 2, Math.floor(t * POSD.fps))); const [ta, A] = POSD.frames[i], [tb, B2] = POSD.frames[i + 1]; const k = Math.max(0, Math.min(1, (t - ta) / (tb - ta || 1)));
  const a = A[n], b = B2[n]; if (!a) return null; const L = (j) => a[j] + (b[j] - a[j]) * k; const hj = a.length > 5 ? 5 : 3; let dh = ((b[hj] - a[hj] + 540) % 360) - 180; // people: where the FACE points (chest + head turn)
  return { x: L(0), z: L(1), top: L(2), h: a[hj] + dh * k, walking: hypot(b[0] - a[0], b[1] - a[1]) * POSD.fps > 0.15 };
}
function where(n, t) {
  if (POSD) { const w = wherePos(n, t); if (w) return w; }
  const R = ROUTE[n]; let p = [...R.start], h = R.h0;
  for (const e of R.ev) {
    if (e[1] === 'turn') { if (t >= e[0]) h = e[2]; continue; }
    const [t0, t1, pts, face] = e; if (t < t0) break;
    const path = [p, ...pts]; const L = []; let tot = 0; for (let i = 1; i < path.length; i++) { const d = hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); L.push(d); tot += d; }
    if (t >= t1) { p = [...pts.at(-1)]; const a = path.at(-2), b = path.at(-1); h = face ?? atan2(b[0] - a[0], b[1] - a[1]) / D2R; continue; }
    let s = tot * (t - t0) / (t1 - t0); for (let i = 1; i < path.length; i++) { if (s <= L[i - 1] || i === path.length - 1) { const u = min(1, s / (L[i - 1] || 1)); const a = path[i - 1], b = path[i]; p = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; h = atan2(b[0] - a[0], b[1] - a[1]) / D2R; break; } s -= L[i - 1]; }
    return { x: p[0], z: p[1], h, walking: true };
  }
  return { x: p[0], z: p[1], h, walking: false };
}

// ------------------------------------------------------------------ occluders (Manger61Set.js geometry, simplified) for the ray checks
const OB = [
  { n: 'back wall', b: [-4.4, 0, -8.9, 4.4, 2.3, -8.5] }, { n: 'west wall', b: [-4.4, 0, -8.9, -4.0, 2.3, -3.5] }, { n: 'east wall', b: [4.0, 0, -8.9, 4.4, 2.3, -3.5] },
  { n: 'lintel', b: [-4.2, 2.28, -3.72, 4.2, 2.55, -3.48] }, { n: 'west post', b: [-4.01, 0, -3.71, -3.79, 2.5, -3.49] }, { n: 'east post', b: [3.79, 0, -3.71, 4.01, 2.5, -3.49] },
  { n: 'roof', roof: true }, { n: 'manger', b: [-0.62, 0, -6.61, 0.62, 0.66, -5.99] }, { n: 'cow', b: [2.4, 0, -8.3, 4.1, 1.25, -6.8] }, { n: 'stall rail', b: [2.22, 0, -8.45, 2.38, 0.7, -7.65] },
  { n: 'west fence', b: [-4.47, 0, -3.27, -4.33, 0.98, -1.23] }, { n: 'west fence S', b: [-4.47, 0, 0.43, -4.33, 0.98, 2.07] }, { n: 'south fence', b: [-4.47, 0, 1.93, 5.07, 0.98, 2.07] }, { n: 'east fence', b: [4.93, 0, -3.27, 5.07, 0.98, 2.07] },
  { n: 'gate post N', c: [-4.4, -1.3, 0.1, 0, 1.25] }, { n: 'gate post S', c: [-4.4, 0.5, 0.1, 0, 1.25] }, { n: 'gate leaf', b: [-4.45, 0, 0.45, -2.65, 0.95, 0.85] },
  { n: 'flower bed W1', b: [-5.0, 0, -3.2, -4.45, 0.3, -1.5], bed: true }, { n: 'flower bed W2', b: [-5.0, 0, 0.8, -4.45, 0.3, 2.6], bed: true }, { n: 'flower bed S', b: [-4.4, 0, 2.1, 5.0, 0.3, 2.65], bed: true }, { n: 'flower bed E', b: [5.05, 0, -3.2, 5.6, 0.3, 2.65], bed: true }, { n: 'anemone bed', b: [-9.05, 0, 4.55, -7.75, 0.3, 5.25], bed: true },
  { n: 'well', c: [-10.0, 4.4, 0.66, 0, 0.8] }, { n: 'basket stand', c: [-10.5, 2.2, 0.32, 0, 0.55] }, { n: 'garden wall', seg: [-11.5, 2.2, -9.8, 1.6, 0.22, 0.55] },
  { n: 'pot W', c: [-2.6, -3.1, 0.25, 0, 0.55] }, { n: 'pot E', c: [2.6, -3.1, 0.25, 0, 0.55] }, { n: 'hay pile W', c: [-3.6, -3.0, 0.5, 0, 0.3] }, { n: 'hay pile E', c: [3.6, -3.0, 0.55, 0, 0.3] }, { n: 'kitten basket', c: [-2.4, -4.6, 0.26, 0, 0.22] }, { n: 'hay stack', b: [-3.7, 0, -8.2, -2.8, 0.7, -7.7] },
  { n: 'almond AL', c: [-5.9, -4.8, 1.4, 1.3, 3.3] }, { n: 'almond trunk', c: [-5.9, -4.8, 0.15, 0, 1.4] }, { n: 'pomegranate PG', c: [3.9, 1.2, 1.1, 0.8, 2.7] }, { n: 'fig FG', c: [6.5, -3.0, 1.6, 0.9, 3.5] }, { n: 'lemon LM', c: [-12.3, 2.0, 1.0, 0.7, 3.1] }, { n: 'olive O2', c: [7.0, 1.5, 1.8, 1.0, 4.0] },
  { n: 'inn', b: [-18.1, 0, 4.4, -11.9, 6.3, 10.1] },
  // Manger61Flora.js trees (rework 17 Dec: the draft showed the cypress and olive crowns filling shots 60 and 72)
  { n: 'cypress CY1', c: [-15.5, 4.0, 0.7, 0, 6.5] }, { n: 'cypress CY2', c: [9.0, -11.0, 0.7, 0, 7.5] }, { n: 'cypress CY3', c: [-13.0, -6.0, 0.7, 0, 5.5] },
  { n: 'olive O1', c: [-9.0, -8.5, 1.6, 0.9, 4.6] }, { n: 'olive O3', c: [-7.5, -11.0, 1.8, 0.9, 5.0] }, { n: 'olive O4', c: [7.5, -9.5, 1.7, 0.9, 3.5] },
  { n: 'palm PL1', c: [6.5, 6.5, 0.35, 0, 7.2] },
  { n: 'reeds (stream banks)', reeds: true },
];
const SR = [[-5.9, -24], [-6.3, -18], [-6.6, -12], [-7.0, -4], [-7.3, 1.2], [-7.9, 8], [-8.6, 16], [-9.1, 22]];
const streamDist = (x, z) => { let d = 1e9; for (let i = 1; i < SR.length; i++) { const [ax, az] = SR[i - 1], [bx, bz] = SR[i]; const vx = bx - ax, vz = bz - az; const u = max(0, min(1, ((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz))); d = min(d, hypot(x - ax - vx * u, z - az - vz * u)); } return d; };
const roofTop = (z) => 2.1 + 1.55 * max(0, 1 - abs(z + 6.0) / 3.15);
function hit(o, p) {
  const [x, y, z] = p;
  if (o.b) { const [x0, y0, z0, x1, y1, z1] = o.b; return x >= x0 && x <= x1 && y >= y0 && y <= y1 && z >= z0 && z <= z1; }
  if (o.c) { const [cx, cz, r, y0, y1] = o.c; return y >= y0 && y <= y1 && hypot(x - cx, z - cz) <= r; }
  if (o.seg) { const [ax, az, bx, bz, r, y1] = o.seg; const vx = bx - ax, vz = bz - az; const u = max(0, min(1, ((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz))); return y <= y1 && hypot(x - ax - vx * u, z - az - vz * u) <= r; }
  if (o.roof) return x >= -4.8 && x <= 4.8 && z >= -9.2 && z <= -2.85 && y <= roofTop(z) + 0.05 && y >= roofTop(z) - 0.3;
  if (o.reeds) { const d = streamDist(x, z); return d >= 0.78 && d <= 1.13 && y <= 0.95 && y >= 0; }
  return false;
}
/** first occluder on the segment a -> b (skipping the last 6 % near the target), or null */
function blocked(a, b, skip = []) { const N = 60; for (let i = 2; i < N * 0.94; i++) { const u = i / N; const p = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; for (const o of OB) if (!skip.includes(o.n) && hit(o, p)) return o.n; } return null; }

// ------------------------------------------------------------------ the shot list
// [start, family, light (X exterior | I interior subject), title, lens, opts]; lens { from, look, fov, to?, look2?, fov2?, linear? }
// opts: see = names that must be on screen (head in frame); full = names that must be full-body and readable (feet in frame, >= 1/3 frame
// at 640x360 for children... gate 0.30); far = size exempt (R1 / plates); star = the Star must be in frame in open sky; need = world points in frame;
// sky = one of the eight sky words (own place); noPets = the climax; env / rate = live probe; shaft = [k] or [k0, k1]
const S = [
  // ----- Intro 0-16.70 (R1; the three gift pickings, each full-body) -----
  [0, 'PL', 'X', 'R1: the connected world at blue hour: the garden children and Biscuit in front, the stream and bridge, the lit stable with Mary on the right, the village behind', { from: [-5.9, 4.0, 9.8], to: [-6.1, 4.0, 9.5], look: [-6.8, 0.8, -1.0], fov: 44 }, { see: ['ama', 'pip', 'teo', 'mary', 'dog'], far: true }], // v2-light: was (-1.6,2.7,12.0) fov 50 from the south-east: the children 11 m away and tiny and Teo fully behind Ama (real-stage audit obs 1.00); from the south-south-east, 4 m up, 6-7 m from them, Ama, Biscuit, Teo and Pip stand apart, the lit stable with Mary and Joseph on the right. Pip (back to the lens, at the loaf basket) is a third hidden by the well (audit 0.33): the least of five lenses tried
  [3.68, 'PL', 'X', 'Ama crouches at the anemone bed and picks a posy (right hand); the stream and the bridge behind', { from: [-6.0, 1.3, 4.9], look: [-8.7, 0.5, 4.3], fov: 38 }, { full: ['ama'], need: ['posyBed'] }],
  [7.59, 'PL', 'X', 'Pip lifts the round loaf from the basket on the garden wall with both hands', { from: [-8.6, 0.8, 1.4], look: [-10.5, 0.55, 2.35], fov: 40 }, { full: ['pip'], need: ['basket'] }], // v2-light: was look (-10.35,0.55,2.55): Teo cut in half at the right edge (crop 0.53); the look turned 7 deg west so Teo is fully out and the frame is Pip and the loaf basket
  [11.49, 'PT', 'X', 'Teo crouches and picks up his toy lamb from the well step; Biscuit sniffs it and wags', { from: [-8.5, 1.35, 6.1], look: [-9.3, 0.4, 3.7], fov: 36 }, { full: ['teo', 'dog'], need: ['step'] }],
  // ----- Pass 1 16.70-80.74 -----
  [16.04, 'TB', 'I', 'home frame from the yard: Mary holds the baby at MM, Joseph at JM; the hay-filled manger fully in frame on "manger"; posts, bougainvillea and pots frame it', { from: [0.3, 1.3, -1.7], look: [-0.05, 1.0, -6.6], fov: 38 }, { see: ['mary', 'joseph'], need: ['manger'] }],
  [20.98, 'C', 'I', '"no crib for His bed": Mary looks at the manger, then at Joseph; he nods (long lens from the yard)', { from: [0.7, 1.4, -2.7], look: [0.0, 1.3, -7.0], fov: 24 }, { see: ['mary', 'joseph'] }],
  [24.90, 'B', 'I', 'the baby asleep in her arms, Mary singing over him; "Jesus"', { from: [-0.85, 1.25, -5.3], look: [-0.25, 1.05, -6.6], fov: 30 }, { see: ['mary'], need: ['babyArms'], close: true }],
  [28.50, 'GF', 'I', 'THE LAY, held, side-on so the bend and both hands read: Mary crouches over the north rim; "laid down" he goes down, "head" touches the hay', { from: [-2.55, 1.0, -6.25], look: [-0.3, 0.8, -6.8], fov: 42 }, { full: ['mary'], need: ['manger'], profileOk: ['mary'], heads: 'Mary bends over the rim, so Joseph (behind her shoulder on this axis) clears her head' }],
  [32.85, 'SK', 'X', 'SK-1 R2 "stars": the Star blazes over the stable in open sky; the lit front with Mary; pomegranate and palm at the sides', { from: [4.0, 1.1, 8.0], look: [0.3, 6.1, -6.5], fov: 50 }, { star: true, sky: 'SK-1', see: ['mary'], far: true, shaft: [0.14] }],
  [35.90, 'KH', 'X', 'in the garden the children look up at the Star, Teo points with the toy in his other hand; "looked down where He lay"', { from: [-8.8, 1.0, 1.35], look: [-9.45, 0.75, 3.1], fov: 50 }, { full: ['ama', 'pip', 'teo'] }],
  [40.00, 'C', 'I', 'Mary close, singing over the sleeping baby; the halo behind his head', { from: [-0.35, 1.38, -4.75], look: [0.0, 1.22, -7.0], fov: 34 }, { see: ['mary', 'joseph'], close: true }], // v2-light: was (-0.2,1.35,-5.15) fov 29 with Joseph's face cut by the right edge: a two-shot, Mary singing and Joseph listening, both faces whole
  [44.00, 'B', 'I', '"asleep in the hay": halo, hay and linen; Mary strokes the swaddle once; the hay glows on "hay"', { from: [0.75, 1.1, -5.25], look: [-0.3, 0.95, -6.55], fov: 32 }, { need: ['baby'], close: true }], // v2-light: was (-1.4,1.15,-5.7): Mary's arm and body a blurred mass over the left third; from the east her face shows behind the baby as she strokes him
  [47.84, 'PL', 'X', 'break: the garden from above the stream: Ama looks at the others and nods toward the stable', { from: [-7.6, 2.3, 1.5], look: [-9.4, 0.7, 3.5], fov: 44 }, { full: ['ama', 'pip', 'teo'], far: true }],
  [50.90, 'PT', 'I', '"lowing": the cow raises her head and lows (breath puff); Mary and Joseph in the same frame', { from: [0.2, 1.15, -4.3], look: [1.3, 1.1, -7.3], fov: 50 }, { see: ['mary', 'joseph', 'cow'], need: ['cowHead'] }],
  [53.90, 'B', 'I', '"wakes": the baby\'s eyes open (the children set off at 54.5)', { from: [-0.15, 0.98, -5.35], look: [-0.45, 1.0, -6.6], fov: 32 }, { need: ['baby'], close: true }], // v2-light: was (0.95,0.98,-5.55) fov 30: Mary's head cut by the top edge and a wall of hay in front; now the baby on the hay with Mary's face above him; Joseph kept out of the right edge (no sliver)
  [57.00, 'LT', 'X', 'the walk over the bridge, side by side, Biscuit behind Teo; low kerbs so the legs read (lead track)', { from: [-5.6, 2.3, -0.2], to: [-5.6, 2.3, -0.6], look: [-8.3, 0.75, 1.8], look2: [-7.7, 0.75, 1.3], fov: 40, linear: true }, { full: ['ama', 'pip', 'teo'], see: ['dog'], walkLT: true, profileOk: ['ama', 'pip', 'teo'] }], // v2-light: was (-5.0,1.45,3.95) beside the walk: the children in profile behind a big white bridge kerb, Pip 93 % hidden; they walk north-east in single file (Pip behind Teo), so from just outside the gate, ahead of them and 2.3 m up, they come over the bridge face-on (2-20 deg) and Pip (taller than Teo) shows over him: real-stage obs 0.93 -> 0.40; no kerb in the foreground
  [61.10, 'C', 'I', '"no crying He makes": the baby smiles up at Mary and she smiles back', { from: [-0.75, 1.45, -4.6], look: [-0.1, 1.1, -6.8], fov: 34 }, { see: ['mary', 'joseph'], need: ['baby'], close: true }], // v2-light: was (-0.6,1.5,-4.7) fov 28: Joseph's head and shoulder cut by the right edge; now Mary, the baby and Joseph whole
  [64.60, 'KH', 'I', '"I love Thee": Mary and Joseph lean in over the manger together (from the yard)', { from: [-0.9, 1.1, -2.4], look: [0.0, 1.1, -6.8], fov: 36 }, { see: ['mary', 'joseph'], need: ['manger'] }],
  [68.51, 'SE', 'X', 'SE-1 "look down from the sky": the Star\'s eye: the children stop at the gate and look up, faces up to the lens; Biscuit behind Teo', { from: [-2.2, 2.6, -0.45], look: [-4.95, 0.75, -0.45], fov: 46 }, { sky: 'SE-1', full: ['ama', 'pip', 'teo'], see: ['dog'], far: true }], // v2-light: was (-2.45,2.85,-2.05): the three children stood on one line pointing at the lens (Ama's hips behind Pip, Pip behind Teo); from due east, square to their line, they stand apart; pitch 34 deg (SE limit 35)
  [72.44, 'LT', 'X', 'the children cross the flowered yard toward the open front on parallel lines (lead track backing toward the front)', { from: [-1.5, 0.95, -1.6], to: [-0.7, 0.95, -2.05], look: [-4.3, 0.55, -0.6], look2: [-3.1, 0.55, -1.3], fov: 42, linear: true }, { full: ['ama', 'pip', 'teo'], walkLT: true }],
  [76.20, 'B', 'I', '"lullaby": the baby\'s eyes close', { from: [-0.85, 1.08, -5.25], look: [-0.25, 1.02, -6.6], fov: 34 }, { need: ['baby'], close: true }], // v2-light: was (-0.15,1.3,-5.1) fov 28: Mary a headless torso over the baby and the hay glowing white; lower lens, her face in the top of the frame
  [79.76, 'RV', 'X', 'break 1: the lanterns count: rose at the inn (80.41), teal at the bridge and well (82.36); the rise over the yard', { from: [-2.6, 1.5, 1.3], to: [-2.6, 2.2, 1.3], look: [-9.5, 1.3, 3.0], look2: [-9.5, 1.1, 3.0], fov: 50 }, { need: ['roseL', 'tealL', 'bridge', 'innDoor'], env: BRIDGE_W, rate: 2 }], // v2-light: was a rise from 1.2 m: the south part of the west fence and its flower bed filled the bottom-right corner (1.1 m from the lens); the rise starts above the fence line (1.5 -> 2.2 m, 0.22 m/s)
  [83.00, 'KH', 'X', 'the welcome at the front, seen from just inside: the children\'s faces, Joseph crouches with an open palm; Ama nods; the gate lanterns light (84.31)', { from: [-1.9, 0.95, -4.8], look: [-0.2, 0.8, -2.9], fov: 54 }, { full: ['ama', 'pip', 'teo'], see: ['joseph'], backOk: ['joseph'] }],
  // ----- Pass 2 86.38-149.80 -----
  [86.38, 'LT', 'X', 'the children go in: Joseph leads up the east lane, Ama and Pip follow through the open front, the pots, pomegranate and lanterns around them; the manger and the baby in frame on "manger"; Mary sings (from the yard, south-east)', { from: [2.7, 1.35, -0.7], look: [0.6, 0.85, -5.4], fov: 46 }, { full: ['ama'], see: ['pip', 'mary', 'joseph'], need: ['manger'], backOk: ['ama', 'pip', 'joseph'] }],
  [90.84, 'PT', 'I', 'Teo walks the west lane, the kitten asleep in her basket in front', { from: [-3.0, 1.0, -6.0], look: [-1.2, 0.6, -4.0], fov: 44 }, { full: ['teo'], need: ['kitten'] }],
  [95.60, 'TB', 'I', 'the last steps to the marks (tiptoe); Joseph back at JM (from the yard)', { from: [0.3, 1.3, -2.3], look: [-0.1, 1.0, -6.4], fov: 48 }, { see: ['mary', 'joseph', 'teo'], backOk: ['teo', 'joseph'] }],
  [99.20, 'KH', 'I', 'R3 first look: the sleeping baby with the three children\'s faces at child eye height ("sweet head")', { from: [-0.05, 0.95, -4.0], look: [0.15, 0.78, -6.4], fov: 50 }, { see: ['ama', 'pip', 'teo', 'mary'], need: ['baby'] }], // v2-light: was look (-0.05,0.78,-6.4) fov 48: Pip's head out of frame at the right edge (crop 0.40); the look 0.2 m east and 2 deg wider so all three children's faces are in frame
  [101.95, 'SK', 'X', 'SK-2 "stars" from the garden by the well: the Star over the stable, fireflies along the stream, Biscuit at the gate', { from: [-10.5, 1.0, 3.4], look: [-2.0, 5.2, -5.5], fov: 50 }, { star: true, sky: 'SK-2', far: true, shaft: [0.14] }],
  [105.34, 'KH', 'I', '"looked down where He lay": the three children lean in, staggered (from the yard)', { from: [-0.8, 1.1, -2.4], look: [0.2, 0.9, -6.5], fov: 38 }, { see: ['ama', 'pip', 'teo', 'mary', 'joseph'] }],
  [109.00, 'C', 'I', 'Mary close, singing "the little Lord Jesus"', { from: [0.15, 1.35, -4.85], look: [-0.05, 1.22, -7.0], fov: 34 }, { see: ['mary', 'joseph'], close: true }], // v2-light: was (-0.75,1.3,-5.3) fov 29 with Joseph half out of frame: a two-shot
  [112.40, 'PT', 'I', 'R4 "asleep in the hay": Teo spots Pepper; the kitten lifts her head, yawns and curls on "hay"; Ama\'s "shh"', { from: [-3.3, 0.6, -3.05], look: [-1.0, 0.5, -5.8], fov: 40 }, { see: ['teo', 'ama'], need: ['kitten'], close: true, profileOk: ['teo'] }],
  [117.30, 'PL', 'X', 'Biscuit at his gate station, the bridge, the garden and the rose lanterns behind; fireflies over the stream', { from: [-1.2, 0.8, -0.4], look: [-4.6, 0.5, -0.5], fov: 46 }, { see: ['dog'], need: ['tealL2'] }],
  [121.00, 'PT', 'I', '"lowing": the cow lows, the children turn to look at her', { from: [0.2, 1.15, -4.3], look: [1.3, 1.1, -7.3], fov: 50 }, { see: ['mary', 'pip', 'cow'], need: ['cowHead'] }],
  [124.70, 'B', 'I', '"wakes": the baby opens his eyes and sees the children', { from: [0.7, 1.08, -5.2], look: [-0.15, 1.02, -6.6], fov: 34 }, { need: ['baby'], close: true }], // v2-light: was (0.6,1.0,-5.45) fov 30: Mary's head cut, a hay wall in front; her face above the baby now, Teo kept out of the left edge
  [128.00, 'GF', 'I', '"no crying He makes": the baby looks at Pip and smiles; Pip\'s delight', { from: [-1.05, 0.9, -4.8], look: [0.35, 0.85, -6.25], fov: 34 }, { see: ['pip'], need: ['baby'], close: true }],
  [133.50, 'PL', 'X', '"I love Thee": from the flowered yard, the whole shelter in the night garden, the almond in blossom on the left, the lanterns; Mary smiles at each child in turn', { from: [-2.6, 1.45, 1.4], look: [0.1, 1.0, -6.3], fov: 34 }, { see: ['ama', 'pip', 'teo', 'mary', 'joseph'], need: ['manger'], far: true }],
  [138.00, 'SE', 'X', 'SE-2 "look down from the sky": from the yard, the three doves on the ridge look down at us against the starry sky', { from: [1.5, 2.25, -1.2], look: [-0.1, 3.75, -6.0], fov: 32 }, { sky: 'SE-2', need: ['doves'] }], // v2-light: was (-1.4,0.95,1.5) fov 54: the doves 7.6 m away were specks (about 2 % of the frame) under a big sky; from above the roof plane at 5 m with fov 32 they are about 10 % of the frame height; the Star has its own four SK shots (no shaft here)
  [141.58, 'TB', 'I', 'Mary rocks the manger by its north rim; everyone watches (from the yard)', { from: [-1.7, 1.45, -3.0], look: [0.4, 0.9, -6.6], fov: 36 }, { see: ['ama', 'pip', 'teo', 'mary', 'joseph'], need: ['manger'] }], // v2-light: was (0.0,1.55,-1.9) due south: Ama (1.38,-6.73) stands exactly north of Pip (1.38,-6.09), so from the yard her hips and head were behind him; from the south-west they stand apart and both faces turn toward the lens (Ama about 10 deg off, Pip about 30 deg)
  [146.00, 'B', 'I', '"lullaby": his eyes close; Teo yawns', { from: [-0.35, 1.12, -5.1], look: [-0.55, 1.02, -6.6], fov: 34 }, { need: ['baby'], close: true }], // v2-light: was (0.75,1.3,-5.3) fov 28: Mary headless, Teo cut at the left edge; now the baby, Mary's face and Teo (his yawn) in frame
  // ----- Pass 3 151.48-215.04 -----
  [149.80, 'PL', 'X', 'break 2: fireflies drift over the stream; Biscuit lowers his head onto his paws at the gate', { from: [-9.4, 1.9, -3.4], look: [-4.2, 0.6, -1.0], fov: 48 }, { see: ['dog'], far: true }], // v2-light: was (-9.2,1.75,-2.0): the bridge's pale deck filled the bottom-right corner; from further north the bridge is out of frame, the stream, fireflies, gate and Biscuit stay
  [152.36, 'GF', 'I', 'gift 1: Pip sets the loaf on the east shelf on "manger"; Mary\'s hand on her heart, a nod, eye contact', { from: [-1.5, 1.5, -5.1], look: [0.35, 0.75, -6.3], fov: 36 }, { see: ['pip', 'mary'], need: ['shelfE'] }],
  [157.60, 'KH', 'I', 'Pip steps back; Ama gets ready (from the yard)', { from: [2.3, 1.0, -2.6], look: [0.9, 0.8, -6.5], fov: 40 }, { see: ['ama', 'pip', 'teo', 'mary'] }], // v2-light: was (-1.2,1.0,-2.4): Ama 78 % hidden behind Pip as he stepped back; Pip turns east to step back, so from the south-east of the front (outside the eave) he walks toward the lens and Ama stands about 7 deg clear of him, readying her posy
  [159.80, 'GF', 'I', 'gift 2: Ama lays the posy on the east shelf on "laid down"; Mary smiles, Joseph nods; Ama steps back', { from: [-0.55, 1.45, -4.7], look: [0.35, 0.95, -6.7], fov: 40 }, { see: ['ama', 'mary'], need: ['shelfE'] }],
  [166.20, 'SK', 'X', 'SK-3 "stars" by the water: the stream, the almond blossom and the Star over the stable; the rays brighten', { from: [-11.8, 1.05, -0.6], look: [-2.0, 6.0, -6.5], fov: 50 }, { star: true, sky: 'SK-3', far: true, env: WATER, rate: 2, shaft: [0.14] }],
  [170.88, 'PL', 'X', '"looked down where He lay": the whole lit shelter in the night garden from beyond the south fence, everyone at the manger, the doves on the ridge, fireflies over the yard flowers', { from: [-4.6, 1.75, 2.2], look: [0.2, 1.4, -5.8], fov: 36 }, { see: ['ama', 'pip', 'teo', 'mary', 'joseph'], need: ['doves', 'manger'], far: true }], // v2-light: was (-2.4,1.75,3.1): Ama's hips behind Pip; from further south-west the two stand apart inside the lit front
  [174.54, 'GF', 'I', 'the prayer: Ama and Pip fold their hands at their chests, bow their heads and close their eyes; Mary watches them', { from: [0.25, 1.25, -4.6], look: [1.3, 0.75, -6.45], fov: 38 }, { see: ['ama', 'pip', 'mary'] }], // v2-story: was Teo stepping to the west shelf (never staged: he stood still); user 17 Dec item 5 "praying"; both girls face the lens within about 15 deg
  [178.00, 'C', 'I', '"asleep": the girls lift their heads and open their eyes, soft smiles; Ama glances at Teo', { from: [0.75, 1.0, -5.05], look: [1.35, 0.8, -6.45], fov: 32 }, { see: ['ama', 'pip'], close: true }], // v2-story: was Teo hugging his toy and stepping back (never staged)
  [182.60, 'PT', 'I', 'R5 the lamb rises from its nest and walks to Teo, full-body; "lowing" (from the yard, low)', { from: [-0.9, 0.8, -3.0], look: [-1.3, 0.45, -6.3], fov: 40 }, { full: ['teo', 'lamb'], see: ['mary'], profileOk: ['teo'] }], // v2-light: was (-2.0,0.75,-2.9): the kitten's basket 1.7 m from the lens was a grey mass in the bottom-left; from the east of the lane the basket is out of frame and Teo turns 57 deg to the lens (was 76)
  [189.60, 'B', 'I', '"wakes": the baby\'s eyes open', { from: [0.75, 1.1, -5.3], look: [-0.2, 1.02, -6.6], fov: 34 }, { need: ['baby'], close: true }], // v2-light: was (0.45,1.2,-5.25) fov 30: Mary headless over the baby; her face above him now, no Teo sliver at the edge
  [192.44, 'PT', 'I', 'the lamb\'s eye: Teo crouches and shows the toy lamb low; the lamb sniffs it', { from: [-3.4, 0.8, -6.55], look: [-1.3, 0.55, -6.25], fov: 40 }, { see: ['teo', 'lamb'], close: true, backOk: ['teo'], heads: 'low lamb-eye lens: Joseph/Mary and Pip/Teo line up far behind (soft focus)' }],
  [194.90, 'GF', 'I', 'R6 Teo sets his toy on the west shelf on "no crying"; the baby smiles at it on "makes"; Teo beams', { from: [0.55, 1.5, -4.55], look: [-0.55, 0.7, -6.25], fov: 34 }, { see: ['teo'], need: ['baby', 'shelfW'], close: true }],
  [199.62, 'KH', 'I', '"I love Thee": the three children\'s hands on their hearts, Teo last (from the west side of the open front)', { from: [-1.5, 1.55, -3.7], look: [0.4, 0.8, -6.45], fov: 44 }, { see: ['ama', 'pip', 'teo', 'mary', 'joseph'], profileOk: ['teo'] }], // v2-light: was (1.9,1.95,-3.9) high from the east: Ama's hips behind Pip and Teo's back to the lens; from the west of the front Ama and Pip face the lens with their hands on their hearts; Teo, nearest the lens, is seen side-on
  [203.00, 'SE', 'I', 'SE-3 "look down from the sky": the Star\'s eye from the rafters: everyone at the manger, Joseph points up; starlight on the hay and halo', { from: [0.0, 2.15, -4.2], look: [0.0, 0.75, -6.4], fov: 48 }, { sky: 'SE-3', see: ['ama', 'pip', 'teo', 'mary', 'joseph'], need: ['baby'] }],
  [207.06, 'KH', 'I', 'Teo steps back to his mark; the lamb lies down beside him (from the yard, low)', { from: [0.6, 0.95, -3.1], look: [-0.9, 0.6, -6.3], fov: 40 }, { see: ['teo', 'mary', 'lamb'], profileOk: ['teo'] }], // v2-light: was (-1.6,0.75,-2.8): the kitten's basket at the left edge as a foreground mass and Teo in profile; from the east Teo faces the lens about 32 deg off, the lamb beside him, the basket out of frame
  [210.90, 'B', 'I', '"lullaby": the baby\'s eyes close; the kitten curls up', { from: [-0.75, 1.12, -5.1], look: [-0.2, 1.02, -6.6], fov: 34 }, { need: ['baby'], close: true }], // v2-light: was (-0.15,1.3,-5.1) fov 28: Mary headless and the hay a white field (2.5 % of the frame at luma >= 240); lower lens, her face above
  // ----- Break 3 + Pass 4 215.04-283.54, outro -----
  [215.04, 'PL', 'X', 'break 3: the yard, the fig and pomegranate, the eastern hills; Ama and Pip come out of the shelter into the yard; the eastern sky begins to pale', { from: [-2.0, 1.2, 0.6], look: [8.0, 2.0, -4.0], fov: 50 }, { far: true }],
  [217.90, 'TB', 'I', 'the lamb: Teo squats beside it and strokes its head; it lifts its head to him and half-closes its eyes; Joseph smiles; he goes back to his gift; a slow push in on "manger"', { from: [-2.25, 1.05, -3.25], to: [-2.15, 1.0, -3.45], look: [-1.1, 0.5, -6.3], fov: 38 }, { see: ['teo', 'lamb', 'mary', 'joseph'], profileOk: ['teo'], need: ['manger'] }], // v2-story: was the whole tableau again (the 4th wide of everyone standing since 199); user 17 Dec item 5 "petting animals". Lens still outside the front (z > -3.5): the interior share is unchanged // v2-light: was (-1.0,1.3,-1.6) -> (-0.95,1.25,-2.0): Ama's head and hips behind Pip at 221.3; from 0.9 m further west the push-in keeps them apart
  [224.72, 'C', 'I', 'Mary close, singing "the little Lord Jesus"', { from: [0.6, 1.42, -4.85], look: [0.0, 1.22, -7.0], fov: 34 }, { see: ['mary', 'joseph'], close: true }], // v2-light: was (0.55,1.4,-5.15) fov 29 with Joseph's face cut at the right edge: a two-shot
  [228.30, 'TB', 'X', 'out in the starlit yard: Ama and Pip stand side by side under the night sky and look up at the Star over the roof; Pip points at it, Ama follows her finger; the night sky and the garden lanterns behind them (low, from just inside the east end of the open front, looking up at their faces; a slow drift)', { from: [1.0, 0.75, -3.8], to: [0.85, 0.75, -3.75], look: [-0.4, 1.55, -1.8], fov: 44 }, { see: ['ama', 'pip'], profileOk: ['ama', 'pip'] }], // v2b-direction: was B "laid down" tuck close-up (the 4th baby close-up since 189.6); user draft-10: "the second part ... in the same place ... a direction like moving": the girls went out at 207 (Manger61.js OUTING) and wait for Teo in the yard
  [232.90, 'SK', 'X', 'SK-4 R7 "stars" from the east hillside, the widest: the beam onto the roof and the yard where the girls stand; Biscuit looks up', { from: [12.5, 1.6, -5.2], look: [0.0, 6.4, -6.6], fov: 50 }, { star: true, sky: 'SK-4', far: true, shaft: [0.16, 0.22] }],
  [236.30, 'TB', 'X', '"looked down": out in the yard, a slow arc from the south-west: the girls under the night sky look back at the shelter glowing in the beam; Teo toddles out to join them', { from: [-2.2, 1.0, 0.3], to: [-1.6, 1.0, 0.6], look: [0.2, 1.3, -4.0], fov: 44 }, { see: ['ama', 'pip'], profileOk: ['ama', 'pip', 'teo'], far: true }], // v2b-direction: was KH everyone at the manger again (from the yard)
  [240.72, 'KH', 'X', 'the halo peaks (242.0): the reverse angle from just inside the open front: the girls in the yard look up at the Star, faces lit by the beam, the night garden behind them; Teo toddles up beside them and points at it ("asleep in the hay": Biscuit asleep at the gate far behind)', { from: [-0.4, 1.1, -4.6], look: [-0.8, 1.15, -1.2], fov: 48 }, { see: ['ama', 'pip', 'teo'] }], // v2b-direction: was an arc along the open front (everyone at the manger)
  // v2b-direction: the 244.38 Biscuit-asleep insert (PT, 2.62 s) is folded into shot 240.72, which now runs 6.3 s: Teo reaches the yard at 243.0 and points at the Star 243.4-246.4 (was: [244.38, 'PT', 'X', '"asleep in the hay": Biscuit asleep at his gate station', { from: [-2.6, 0.5, -1.6], look: [-3.9, 0.3, -0.6], fov: 40 }, { see: ['dog'], close: true }])
  [247.00, 'PL', 'X', '"hay": the shelter glowing in the beam from the south-west yard, the whole family at the manger, the sleeping baby on the hay, the pomegranate and the lanterns', { from: [-5.5, 1.7, 1.3], look: [0.2, 1.15, -5.9], fov: 36 }, { see: ['ama', 'pip', 'teo', 'mary', 'joseph'], need: ['baby'], far: true, shaft: [0.14] }], // v2b-direction: now the children stand in the yard in front of the lit shelter // v2-light: was (1.9,1.55,2.9) from the south-east meadow: Ama 62 % hidden behind Pip (she stands due north of him); from the south-west yard they stand apart inside the lit front
  [249.64, 'PL', 'X', 'pre-dawn from the garden: the well, the bridge and the stable, a peach band rising over the eastern hills', { from: [-11.0, 2.1, 6.9], look: [-2.0, 1.6, -3.0], fov: 50 }, { far: true, need: ['bridge', 'well'], env: BRIDGE_W, rate: 2 }],
  [252.60, 'PT', 'I', '"lowing": the girls come back in down the east aisle, past the cow; she lows softly as they pass (from the west side of the shelter)', { from: [-0.9, 1.3, -5.0], look: [1.6, 1.0, -5.6], fov: 48 }, { see: ['cow'], need: ['cowHead'] }], // v2b-direction: was Ama stroking the cow (off while the children are outside)
  [255.90, 'B', 'I', '"wakes": he opens his eyes one last time', { from: [0.3, 1.12, -5.0], look: [-0.3, 1.02, -6.6], fov: 32 }, { need: ['baby'], close: true }], // v2-light: was (-0.65,1.25,-5.15) fov 30: Mary headless, 3.4 % of the frame at luma >= 240 round the baby; lower lens, her face above; no Teo or Joseph sliver at the edges
  [258.60, 'PL', 'X', 'the dawn world: the garden, the inn and the painted village wake in colour', { from: [-5.6, 2.4, 1.8], look: [-16.0, 2.6, 6.0], fov: 50 }, { far: true, need: ['innDoor'] }],
  [262.40, 'KH', 'I', '"no crying He makes": the baby yawns and smiles; the girls give tiny waves, Teo smiles sleepily from the rug (from just inside the front)', { from: [-0.45, 1.1, -4.3], look: [-0.05, 0.8, -6.4], fov: 48 }, { see: ['ama', 'pip', 'teo', 'mary', 'joseph'], profileOk: ['teo'] }], // v2-light: was (-0.7,1.05,-2.5): Teo in profile (79 deg off) and Ama behind Pip; a compromise lens inside the front: Teo about 60 deg off, Ama and Pip apart (audit obs 0.27 -> 0.07) and facing the lens. Teo faces the manger (east) and the girls face west, so no single lens shows all three full-face
  [265.13, 'C', 'I', 'THE CLIMAX "I love Thee, Lord Jesus": Mary and Joseph side by side behind the manger, the children around it, all faces close and bright; no animals', { from: [-0.2, 1.3, -3.4], look: [-0.05, 0.9, -6.5], fov: 38 }, { see: ['ama', 'pip', 'teo', 'mary', 'joseph'], noPets: true, need: ['baby'] }], // v2-light: THE CLIMAX. was (-0.35,1.05,-3.95) fov 38: Pip's head out of frame for the whole shot (real-stage crop 0.27); 0.55 m back and 0.25 m higher, all five in frame (crop 1.00) with the baby in the middle, Ama's head over Pip's (obs 0.20)
  [270.22, 'SE', 'X', 'SE-4 "look down from the sky", the widest: high over the yard, the dawn sky over the stable, the Star still bright, the doves circle', { from: [-1.5, 1.6, 4.0], look: [0.0, 5.6, -4.0], fov: 50 }, { star: true, sky: 'SE-4', need: ['doveCircle'], shaft: [0.14] }], // v2-light: was (-3.5,4.6,6.0) looking up into empty sky: no stable, no people and the circling doves too far to read; from the south yard looking up, the stable roof at the bottom, the doves circling over the yard 4-6 m away and the Star in the top third
  [273.74, 'PL', 'X', 'R8 the village wakes: the first painted shutter opens (275.1)', { from: [-14.6, 2.4, 0.5], look: [-17.9, 2.7, 2.8], fov: 34 }, { need: ['SH1'], far: true }], // v2-light: was (-13.0,2.0,-0.8) fov 46: the cypress CY1 a 6.5 m dark column over the left third; closer to the house and turned, the cypress is out of frame and the opening shutter is larger
  [277.00, 'PL', 'X', 'the second and third shutters open (277.3, 279.2); first white sun on the hilltops', { from: [-12.4, 2.6, 15.0], look: [-18.6, 3.1, 12.6], fov: 54 }, { need: ['SH2', 'SH3'], far: true }],
  [280.00, 'B', 'I', '"lullaby": the baby\'s eyes close', { from: [-0.6, 1.12, -5.0], look: [-0.25, 1.02, -6.6], fov: 34 }, { need: ['baby'], close: true }], // v2-light: was (0.45,1.2,-5.25) fov 30: Mary headless, 4.2 % of the frame blown white round the baby; lower lens, her face above
  [283.54, 'H', 'X', 'R9 outro: the rise over the yard to the whole valley at dawn; the morning star', { from: [0.4, 1.5, 6.5], to: [0.4, 4.0, 6.2], look: [0.0, 6.0, -6.5], look2: [0.0, 9.0, -7.0], fov: 50, fov2: 46 }, { star: true, far: true, shaft: [0.18], dawn: true }],
];

// ------------------------------------------------------------------ build the shots
// v2-light: the screen-space light shafts at the Star are k .14-.22 (were .25-.50: "avoid overpowering light beams"; shot 60 / 64 / 65 before)
const DOF = { C: 1.3, B: 1.2, GF: 0.8, KH: 0.6, PT: 0.7, LT: 0.5, TB: 0.4, PL: 0.3, SK: 'off', SE: 'off', RV: 'off', H: 'off' };
const lineAt = (t) => { let k = 0; T.lines.forEach((l, i) => { if (l.start <= t + 0.75) k = i; }); return k; };
const lensInside = (p) => p[0] > -4.0 && p[0] < 4.0 && p[2] > -8.5 && p[2] < -3.5;
const shots = S.map(([t, fam, mode, title, x, o], k) => {
  const end = S[k + 1]?.[0] ?? DUR; const D = end - t; const K = mode === 'I' ? KI : KX;
  const toy = { from: x.from, look: x.look, fov: x.fov, ...(x.to && { to: x.to }), ...(x.look2 && { look2: x.look2 }), ...(x.fov2 && { fov2: x.fov2 }), ...(x.linear && { linear: true }) };
  const small = ['B', 'C', 'GF'].includes(fam); const ao = small ? 0.55 : mode === 'I' ? 0.6 : 0.5; const aoR = small ? 0.3 : mode === 'I' ? 0.35 : 0.5;
  const shaftK = (u) => (o.shaft ? (o.shaft.length > 1 ? r3(o.shaft[0] + (o.shaft[1] - o.shaft[0]) * u) : o.shaft[0]) : 0);
  const hq = (u) => ({ ao, aoR, env: !!o.env, ...(o.env && { envAt: o.env, envRate: o.rate || 2 }), ...(o.shaft && { shaft: { pos: STAR, k: shaftK(u), color: o.dawn ? '#FFFDF6' : '#FFF8EC' } }) });
  const times = [t, ...K.map((q) => q[0]).filter((q) => q > t && q < end), end];
  const keys = times.map((q) => ({ t: r3(q - t), ...JSON.parse(JSON.stringify(lightAt(K, q))), hq: hq((q - t) / D) })); // copies (v2-light patches grades below)
  const moving = new Set(keys.map((q) => JSON.stringify([q.cine, q.grade, q.hq]))).size > 1;
  const li = lineAt(t);
  // v2-light: close shots of the baby and faces (B, C, GF) bloom less again (the white swaddle at 1.2-1.9 m filled the frame centre with glow:
  // before, shots 55 / 67 / 74 had 2.5-4.2 % of the whole frame at luma >= 240)
  const base = JSON.parse(JSON.stringify(lightAt(K, t + D / 2))); // a copy: lightAt can hand back the shared preset object
  if (['B', 'C', 'GF'].includes(fam)) for (const g of [base, ...keys].map((q) => q.grade)) { g.bloom = min(g.bloom, 0.12); g.threshold = max(g.threshold, 0.93); }
  // v2-light: the sky shots (SK, SE, H) keep exposure 1.04 and a light vignette (.16): before, their top band read #283990-#2D3D93, under the
  // #34449E night floor, because the grade and vignette darkened the dome; with the dome at #4252B4 (Manger61Sky.js) the band should read >= #34449E
  if (['SK', 'SE', 'H'].includes(fam)) for (const g of [base, ...keys].map((q) => q.grade)) { g.exposure = max(g.exposure, 1.04); g.vignette = min(g.vignette, 0.16); }
  return { title: `${String(k + 1).padStart(2, '0')} ${fam} ${title}`, line_from: li, line_to: li, start_override: r3(t), end_override: r3(end), setting: { manger61: true, manger61Move: 'lab' }, actors: [], camera: { toy, dof: DOF[fam], transition: 'cut' }, lighting: { preset: 'day', ...base, hq: hq(0.5), ...(moving && { keys }) } };
});

// ------------------------------------------------------------------ geometry for the checks
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; const nrm = (a) => { const l = hypot(...a); return a.map((v) => v / l); };
const lerp3 = (a, b, k) => a.map((v, i) => v + ((b || a)[i] - v) * k);
const ease = (u, lin) => (lin ? u : u * u * (3 - 2 * u) * 0.6 + u * 0.4); // Manger61Stage.camera
function camAt(c, u) { const k = ease(u, c.linear); return { from: lerp3(c.from, c.to, k), look: lerp3(c.look, c.look2, k), fov: c.fov + ((c.fov2 || c.fov) - c.fov) * k }; }
function project(cam, p) { const f = nrm(sub(cam.look, cam.from)); const r = nrm(cross(f, [0, 1, 0])); const u = cross(r, f); const d = sub(p, cam.from); const z = dot(d, f); if (z <= 0.01) return null; const th = tan(cam.fov * D2R / 2); return { x: dot(d, r) / (z * th * 16 / 9), y: dot(d, u) / (z * th), z, dist: hypot(...d), th }; }
const inFrame = (q, m = 1) => q && abs(q.x) <= m && abs(q.y) <= m;
const body = (n, t) => { const w = where(n, t); const top = w.top ?? H[n]; return { ...w, head: [w.x, top - (PEOPLE.includes(n) ? 0.12 : 0.05), w.z], top: [w.x, top, w.z], hip: [w.x, top * 0.5, w.z], feet: [w.x, 0.04, w.z] }; };

// ------------------------------------------------------------------ gates
const bad = [], warn = [], rows = [];
if (shots[0].start_override !== 0) bad.push('does not start at 0');
shots.forEach((s, i) => { const d = s.end_override - s.start_override; if (d < 1.95 - 1e-9) bad.push(`short shot ${s.title.slice(0, 40)} ${d.toFixed(2)} s`); if (i && abs(s.start_override - shots[i - 1].end_override) > 1e-6) bad.push(`gap before shot ${i + 1}`); });
if (abs(shots.at(-1).end_override - DUR) > 1e-6) bad.push(`ends at ${shots.at(-1).end_override}, not ${DUR}`);
for (const s of shots) { const g = s.lighting.grade; const all = [g, ...(s.lighting.keys || []).map((k) => k.grade)]; if (all.some((q) => q.sat > 1.2 + 1e-9 || q.sat < 1.12 - 1e-9)) bad.push(`grade sat outside 1.12-1.20 in ${s.title.slice(0, 30)}`); if (g.temp !== 0) bad.push('grade temp not 0'); }
// light colours near-white (no channel spread over 0x24 on key/fill/rim)
for (const s of shots) for (const c of [s.lighting.cine.sun.color, s.lighting.cine.hemi.sky, s.lighting.cine.rim.color]) { const v = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); if (max(...v) - min(...v) > 0x24) bad.push(`light colour ${c} not near-white in ${s.title.slice(0, 30)}`); }

const skyPlaces = {}; const anchors = []; const reedHits = new Set();
S.forEach(([t, fam, mode, title, x, o], i) => {
  const end = S[i + 1]?.[0] ?? DUR; const D = end - t; const c = shots[i].camera.toy; const id = String(i + 1).padStart(2, '0'); const notes = [];
  const lensIn = lensInside(c.from) || (c.to && lensInside(c.to)); if (lensIn && max(c.from[1], c.to?.[1] ?? 0) > 2.2) bad.push(`${id} interior lens above 2.2 m (lintel 2.3 - 0.1)`);
  // camera speeds (PLAN-C 2b)
  if (c.to) { const sp = hypot(...sub(c.to, c.from)) / D; const rise = abs(c.to[1] - c.from[1]) / D; const lim = fam === 'LT' ? 0.6 : fam === 'H' || fam === 'RV' ? 0.5 : 0.25; if (sp > lim + 1e-9) bad.push(`${id} camera ${sp.toFixed(2)} m/s over ${lim}`); if (rise > 0.5 + 1e-9) bad.push(`${id} rise ${rise.toFixed(2)} m/s`); }
  if (c.look2) { const a0 = nrm(sub(c.look, c.from)), a1 = nrm(sub(c.look2, c.to || c.from)); const deg = Math.acos(max(-1, min(1, dot(a0, a1)))) / D2R / D; if (deg > (lensIn ? 4 : 8) + 1e-9) bad.push(`${id} pan ${deg.toFixed(1)} deg/s`); }
  const samples = [0.05, 0.5, 0.95].map((u) => ({ u, tt: t + D * u, cam: camAt(c, u) }));
  // the 1.5 m rule: no person or animal within 1.5 m of the lens inside the view (B, C, GF, PT subjects excepted: o.close)
  for (const { tt, cam } of samples) for (const n of [...PEOPLE, ...ANIMALS]) { const b = body(n, tt); for (const pnt of [b.head, b.hip, b.feet]) { const q = project(cam, pnt); if (q && q.dist < 1.5 && inFrame(q, 1.0) && !o.close) { notes.push(`${n} ${q.dist.toFixed(2)} m from lens`); break; } } }
  // close shots too: nobody unnamed as a blurred mass in the foreground (rework 17 Dec: Teo's head over the baby in the draft's 34 / 39 / 59)
  if (o.close) { const cam = samples[1].cam; const named = new Set([...(o.see || []), ...(o.full || [])]); for (const n of [...PEOPLE, ...ANIMALS]) { if (named.has(n)) continue; const b = body(n, samples[1].tt); for (const pnt of [b.head, b.hip]) { const q = project(cam, pnt); if (q && q.dist < 1.25 && inFrame(q, 1.05)) { notes.push(`${n} a foreground mass ${q.dist.toFixed(2)} m from the lens`); break; } } } }
  for (const ob of OB) { if (!ob.c && !ob.b) continue; const centre = ob.c ? [ob.c[0], (ob.c[3] + ob.c[4]) / 2, ob.c[1]] : [(ob.b[0] + ob.b[3]) / 2, (ob.b[1] + ob.b[4]) / 2, (ob.b[2] + ob.b[5]) / 2]; const cam = samples[1].cam; const q = project(cam, centre); if (!q) continue; const rad = ob.c ? ob.c[2] : hypot(ob.b[3] - ob.b[0], ob.b[5] - ob.b[2]) / 2; if (q.dist - rad < 1.5 && inFrame(q, 1.1) && !['inn', 'manger', 'roof', 'back wall', 'west wall', 'east wall', 'lintel', 'cow'].includes(ob.n) && !(ob.bed && cam.from[1] > 1.2)) notes.push(`near ${ob.n} ${(q.dist - rad).toFixed(2)} m`); }
  // people and animals on screen; full-body and size; facing; occluders on the way to the feet / hips / head
  const fac = []; let sizeMin = 9;
  for (const n of [...new Set([...(o.see || []), ...(o.full || [])])]) {
    const full = (o.full || []).includes(n);
    for (const { tt, cam, u } of samples) {
      const b = body(n, tt); const qh = project(cam, b.top), qf = project(cam, b.feet), qm = project(cam, b.head);
      if (!inFrame(qm, 0.97)) { notes.push(`${n} head out of frame at ${tt.toFixed(1)}`); continue; }
      if (full) { if (!inFrame(qf, 0.99) || !inFrame(qh, 1.0)) notes.push(`${n} not full-body at ${tt.toFixed(1)}`); else { const sz = (qh.y - qf.y) / 2; sizeMin = min(sizeMin, sz); if (sz < 0.30 && !o.far && (PEOPLE.includes(n))) notes.push(`${n} only ${(sz * 100).toFixed(0)}% of frame height at ${tt.toFixed(1)}`); } }
      if (PEOPLE.includes(n) && u === 0.5) { const toLens = atan2(cam.from[0] - b.x, cam.from[2] - b.z) / D2R; let dh = abs(((toLens - b.h + 540) % 360) - 180); fac.push(`${n}:${dh.toFixed(0)}`); const lim = (o.backOk || []).includes(n) ? 181 : (o.profileOk || []).includes(n) ? 100 : 75; if (dh > lim && !o.far && !['SE'].includes(fam)) notes.push(`${n} faces ${dh.toFixed(0)} deg away from the lens`); }
      const targets = full ? [['feet', b.feet], ['hip', b.hip], ['head', b.head]] : [['head', b.head]];
      // another person standing on the line to this one's head or hips (rework 17 Dec: Pip in front of Ama in 52 / 66, from the draft)
      if (PEOPLE.includes(n) && u === 0.5) for (const [nm, p] of [['head', b.head], ['hips', b.hip]]) for (const m of PEOPLE) { if (m === n) continue; const o2 = body(m, tt); const d = sub(p, cam.from); const L2 = dot(d, d); const k = ((o2.x - cam.from[0]) * d[0] + (o2.z - cam.from[2]) * d[2]) / (d[0] * d[0] + d[2] * d[2]); if (k <= 0 || k >= 0.97) continue; const y = cam.from[1] + d[1] * k; const off = hypot(cam.from[0] + d[0] * k - o2.x, cam.from[2] + d[2] * k - o2.z); if (y <= H[m] * 0.97 && off < (['mary', 'joseph'].includes(m) ? 0.34 : 0.3)) notes.push(`${n} ${nm} behind ${m} at ${tt.toFixed(1)}`); void L2; }
      for (const [nm, p] of targets) { const by = blocked(cam.from, p, n === 'cow' ? ['cow'] : []); if (by && by.startsWith('reeds')) { reedHits.add(id + ' ' + n); continue; } if (by && !(nm === 'feet' && by === 'manger' && !full)) { if (!(o.far && nm !== 'head')) notes.push(`${n} ${nm} behind ${by} at ${tt.toFixed(1)}`); } }
    }
  }
  // head behind head (CAM-03): people on screen, heads as discs
  if (!o.far && !o.heads) { const cam = samples[1].cam; const vis = PEOPLE.map((n) => { const b = body(n, samples[1].tt); const q = project(cam, b.head); return q && inFrame(q, 1.0) ? { n, q, r: HEADR[n] / (q.z * q.th) } : null; }).filter(Boolean);
    for (let a = 0; a < vis.length; a++) for (let b2 = a + 1; b2 < vis.length; b2++) { const A = vis[a], Bq = vis[b2]; const d = hypot((A.q.x - Bq.q.x) * 16 / 9, A.q.y - Bq.q.y); if (d < (A.r + Bq.r) * 0.8) { const [near, far] = A.q.z < Bq.q.z ? [A, Bq] : [Bq, A]; notes.push(`${far.n}'s head behind ${near.n}'s (${(d / (A.r + Bq.r)).toFixed(2)})`); } } }
  // named points
  for (const nm of o.need || []) { const q = project(samples[1].cam, PT[nm]); if (!inFrame(q, 0.97)) notes.push(`${nm} not in frame`); }
  // the Star: in frame and in open sky (SCENE-08) on every sample
  if (o.star) for (const { cam, tt } of samples) { const q = project(cam, STAR); if (!inFrame(q, 0.95)) notes.push(`star out of frame at ${tt.toFixed(1)} (${q ? q.x.toFixed(2) + ',' + q.y.toFixed(2) : 'behind'})`); else { const by = blocked(cam.from, STAR); if (by) notes.push(`star behind ${by}`); if (q.y < 0.25 && fam === 'SK') notes.push(`star low in frame (y ${q.y.toFixed(2)})`); } }
  if (o.sky) skyPlaces[o.sky] = { id, from: c.from, t };
  // pets out of the climax (MOVE-06): 265.72-270.22
  if (o.noPets || (t < 270.22 && end > 265.72)) for (const n of ANIMALS) { const q = project(samples[1].cam, body(n, samples[1].tt).head); if (inFrame(q, 1.05)) bad.push(`${id} ${n} in frame during the climax`); }
  // anchors: a lens is not reused within 20 s (LT continuations excepted)
  for (const a of anchors) if (t - a.t < 20 && hypot(...sub(a.from, c.from)) < 0.6 && !(fam === 'LT' && a.fam === 'LT')) notes.push(`lens repeats shot ${a.id} (${(t - a.t).toFixed(1)} s ago)`);
  anchors.push({ id, t, from: c.from, fam });
  if (i) { const pf = S[i - 1]; const pc = shots[i - 1].camera.toy; const changes = (pf[1] !== fam) + (abs(pc.from[1] - c.from[1]) > 0.25) + (hypot(pc.from[0] - c.from[0], pc.from[2] - c.from[2]) > 1.0); if (changes < 2) notes.push(`only ${changes} change(s) from shot ${i}`); }
  rows.push({ id, t: t.toFixed(2), end: end.toFixed(2), D: D.toFixed(2), fam, light: mode, lens: lensIn ? 'in' : 'out', fac: fac.join(' '), size: sizeMin < 9 ? (sizeMin * 100).toFixed(0) + '%' : '', notes, title });
  if (notes.length) warn.push(`${id} ${fam} ${t.toFixed(2)}: ${notes.join('; ')}`);
});
// eight sky words: each its own place (>= 3 m apart), each word inside its shot
const SKYW = { 'SK-1': [33.50, 35.34], 'SE-1': [69.16, 71.74], 'SK-2': [102.56, 104.30], 'SE-2': [138.06, 140.90], 'SK-3': [168.16, 169.84], 'SE-3': [203.56, 206.44], 'SK-4': [233.66, 235.10], 'SE-4': [270.22, 273.06] };
for (const [k, [w0, w1]] of Object.entries(SKYW)) { const p = skyPlaces[k]; if (!p) { bad.push(`no ${k} shot`); continue; } const s = shots[+p.id - 1]; if (w0 < s.start_override || w0 > s.end_override) bad.push(`${k}: word ${w0} not in shot ${p.id}`); if (w1 > s.end_override + 0.01) warn.push(`${k}: "sky" ${w1} falls in the shot after ${p.id}`); }
const sk = Object.entries(skyPlaces); for (let a = 0; a < sk.length; a++) for (let b2 = a + 1; b2 < sk.length; b2++) { const d = hypot(...sub(sk[a][1].from, sk[b2][1].from)); if (d < 3) bad.push(`${sk[a][0]} and ${sk[b2][0]} lenses only ${d.toFixed(1)} m apart`); }
// lyric words on their shots (STORY-02): the named thing in the shot that holds the word
const WORDS = [[20.38, 'manger'], [89.16, 'manger'], [154.6, 'shelfE'], [220.16, 'manger'], [31.66, 'manger'], [100.56, 'baby'], [44.26, 'baby'], [56.32, 'baby'], [125.36, 'baby'], [190.96, 'baby'], [256.9, 'baby'], [78.2, 'baby'], [147.46, 'baby'], [212.96, 'baby'], [280.44, 'baby'], [62.1, 'baby'], [198.44, 'baby'], [52.74, 'cowHead'], [121.72, 'cowHead'], [253.24, 'cowHead'], [163.12, 'shelfE'], [196.62, 'shelfW'], [113.14, 'kitten'], [116.08, 'kitten']];
for (const [w, nm] of WORDS) { const i = shots.findIndex((s) => w >= s.start_override && w < s.end_override); const c = shots[i].camera.toy; const u = (w - shots[i].start_override) / (shots[i].end_override - shots[i].start_override); const q = project(camAt(c, u), nm === 'baby' && w < 31.7 ? PT.babyArms : PT[nm]); if (!inFrame(q, 0.97)) bad.push(`word ${w} "${nm}" not framed in shot ${i + 1}`); }
// cast on screen within 3 s
{ const c = shots[0].camera.toy; const vis = PEOPLE.filter((n) => inFrame(project(camAt(c, 0), body(n, 0).head), 1)); if (vis.length < 4) bad.push(`only ${vis.join(',')} on screen at 0 s`); }
// counts
const n = shots.length; const inside = rows.filter((r) => r.lens === 'in').length; const subjIn = rows.filter((r) => r.light === 'I').length;
if (inside / n > 0.45) bad.push(`interior share ${(100 * inside / n).toFixed(0)} % (lens inside the stable) over 45 %`);
const lens = shots.map((s) => s.end_override - s.start_override);
console.log('ep 61 direction:', n, 'shots, shortest', min(...lens).toFixed(2), 's, longest', max(...lens).toFixed(2), 's, mean', (DUR / n).toFixed(2), 's, covers', shots[0].start_override, '-', shots.at(-1).end_override);
console.log('interior share: lens inside the stable', inside, '/', n, `(${(100 * inside / n).toFixed(0)} %);`, 'interior subject light (looking into the stable incl. from the yard)', subjIn, '/', n, `(${(100 * subjIn / n).toFixed(0)} %)`);
console.log('families', Object.entries(S.reduce((a, x) => ((a[x[1]] = (a[x[1]] || 0) + 1), a), {})).map(([k, v]) => k + v).join(' '));
console.log('sky words', Object.entries(skyPlaces).map(([k, v]) => `${k}=#${v.id}`).join(' '), '| probes', S.filter((x) => x[5].env).length, '| shafts', S.filter((x) => x[5].shaft).length, '| grade sat', [...new Set(shots.map((s) => s.lighting.grade.sat))].join('/'));
if (process.env.DRY || process.env.TABLE) {
  console.log('\n id  start   end     dur  fam light lens size  facing (deg off the lens)            title');
  for (const r of rows) console.log(`${r.id} ${r.t.padStart(6)} ${r.end.padStart(6)} ${r.D.padStart(5)}  ${r.fam.padEnd(3)} ${r.light}     ${r.lens.padEnd(3)}  ${r.size.padStart(4)}  ${r.fac.padEnd(36)} ${r.title.slice(0, 70)}`);
}
// ------------------------------------------------------------------ v2-light: camera audit (user item 7: obstructed characters, excessive cropping, distracting foreground)
// Per shot, at u 0.05 / 0.5 / 0.95, for every person whose head is in frame plus every named one: a 5 x 9 grid of body points (width across the
// view, feet to head top) -> crop = share of the grid inside the frame; obstruction = share of the in-frame grid hidden by set geometry (OB) or by
// another person / animal (vertical cylinders); fg = set objects or unnamed bodies nearer than 1.5 m inside the view, with their angular share of the
// frame height. Estimates from marks and routes (the baked stage differs in poses and leans); the render is still the judge.
const RAD = { mary: 0.22, joseph: 0.24, ama: 0.17, pip: 0.16, teo: 0.16, dog: 0.18, lamb: 0.22, cow: 0, kitten: 0 };
function audit() {
  const out = [];
  S.forEach(([t, fam, , , , o], i) => {
    const end = S[i + 1]?.[0] ?? DUR; const D = end - t; const c = shots[i].camera.toy; const named = new Set([...(o.see || []), ...(o.full || [])]);
    const per = {}; const fg = new Set(); let fgShare = 0;
    for (const u of [0.05, 0.5, 0.95]) {
      const tt = t + D * u; const cam = camAt(c, u); const f = nrm(sub(cam.look, cam.from)); const side = nrm(cross(f, [0, 1, 0]));
      const bodies = Object.fromEntries([...PEOPLE, ...ANIMALS].map((n) => [n, body(n, tt)]));
      for (const n of PEOPLE) {
        const b = bodies[n]; const qh = project(cam, b.head); const vis = qh && inFrame(qh, 1.0);
        if (!vis && !named.has(n)) continue;
        let inF = 0, tot = 0, hid = 0; const by = {};
        for (let a = 0; a < 5; a++) for (let h = 0; h < 9; h++) {
          const w = (a / 4 - 0.5) * 2 * RAD[n] * 0.9; const y = 0.04 + (b.top[1] - 0.04) * h / 8; const p = [b.x + side[0] * w, y, b.z + side[2] * w]; tot++;
          const q = project(cam, p); if (!q || !inFrame(q, 1.0)) continue; inF++;
          let who = blocked(cam.from, p, n === 'cow' ? ['cow'] : []); if (who && who.startsWith('reeds')) who = 'reeds';
          if (!who) for (const m of [...PEOPLE, ...ANIMALS]) { if (m === n || !RAD[m]) continue; const o2 = bodies[m]; const d = sub(p, cam.from); const k = ((o2.x - cam.from[0]) * d[0] + (o2.z - cam.from[2]) * d[2]) / (d[0] * d[0] + d[2] * d[2]); if (k <= 0.02 || k >= 0.98) continue; const yy = cam.from[1] + d[1] * k; if (yy > o2.top[1] || yy < 0) continue; if (hypot(cam.from[0] + d[0] * k - o2.x, cam.from[2] + d[2] * k - o2.z) < RAD[m]) { who = m; break; } }
          // not counted as obstruction: legs behind the manger (staging by design: people stand behind it) and the stream reeds (sparse blades,
          // modelled here as a solid band, and already cut back at the bridge and the routes); both are still listed in `by`
          if (who) { by[who] = (by[who] || 0) + 1; if (who !== 'manger' && who !== 'reeds') hid++; }
        }
        const r = (per[n] ||= { crop: 1, obs: 0, by: {} }); r.crop = min(r.crop, inF / tot); const ob = inF ? hid / inF : 0; if (ob > r.obs) { r.obs = ob; r.by = by; }
      }
      // foreground: set objects (centre within 1.5 m of the lens, in view) and unnamed people / animals nearer than 1.5 m
      for (const ob of OB) { if (!ob.c && !ob.b) continue; if (['back wall', 'west wall', 'east wall', 'lintel', 'roof'].includes(ob.n)) continue; const centre = ob.c ? [ob.c[0], (ob.c[3] + ob.c[4]) / 2, ob.c[1]] : [(ob.b[0] + ob.b[3]) / 2, (ob.b[1] + ob.b[4]) / 2, (ob.b[2] + ob.b[5]) / 2]; const rad = ob.c ? ob.c[2] : hypot(ob.b[3] - ob.b[0], ob.b[5] - ob.b[2]) / 2; const q = project(cam, centre); if (!q) continue; const near = q.dist - rad; if (near < 1.5 && inFrame(q, 1.15)) { const hgt = ob.c ? ob.c[4] - ob.c[3] : ob.b[4] - ob.b[1]; const share = min(1, max(hgt, 2 * rad) / max(0.3, near) / (2 * q.th)); fg.add(`${ob.n}@${near.toFixed(1)}m`); fgShare = max(fgShare, share); } }
      for (const n of [...PEOPLE, ...ANIMALS]) { if (named.has(n) || !RAD[n]) continue; const b = bodies[n]; const q = project(cam, [b.x, H[n] * 0.6, b.z]); if (q && q.dist < 1.5 && inFrame(q, 1.05)) { fg.add(`${n}@${q.dist.toFixed(1)}m`); fgShare = max(fgShare, min(1, H[n] / q.dist / (2 * q.th))); } }
    }
    const people = Object.entries(per); const cropMin = people.filter(([n]) => named.has(n)).reduce((a, [, r]) => min(a, r.crop), 1); const obsMax = people.filter(([n]) => named.has(n)).reduce((a, [, r]) => max(a, r.obs), 0);
    out.push({ id: i + 1, t: r3(t), end: r3(end), D: r3(D), fam, from: c.from, look: c.look, fov: c.fov, cropMin: r3(cropMin), obsMax: r3(obsMax), fgShare: r3(fgShare), fg: [...fg], per: Object.fromEntries(people.map(([n, r]) => [n, { crop: r3(r.crop), obs: r3(r.obs), by: r.by, named: named.has(n) }])), facing: rows[i].fac });
  });
  return out;
}
if (process.env.AUDIT) { const A = audit(); fs.writeFileSync(process.env.AUDIT, JSON.stringify(A, null, 1)); console.log('\ncamera audit (named people: worst crop = share of body inside the frame, worst obstruction = share of the in-frame body hidden; fg = foreground within 1.5 m):');
  for (const a of A) { const flag = a.cropMin < 0.9 || a.obsMax > 0.25 || a.fgShare > 0.3; if (flag || process.env.AUDIT_ALL) console.log(`${String(a.id).padStart(2, '0')} ${a.fam.padEnd(3)} ${a.t.toFixed(2).padStart(6)} crop ${a.cropMin.toFixed(2)} obs ${a.obsMax.toFixed(2)} fg ${a.fgShare.toFixed(2)} ${a.fg.join(',')} | ${Object.entries(a.per).filter(([, r]) => r.named && (r.crop < 0.9 || r.obs > 0.25)).map(([n, r]) => `${n} c${r.crop.toFixed(2)} o${r.obs.toFixed(2)} ${JSON.stringify(r.by)}`).join('; ')}`); } }
if (reedHits.size) console.log('\nSET ISSUE (for the lead / SET builder): stream-bank reeds (Manger61Flora buildStreamPlants, 0.78-1.13 m off the stream line, up to ~1 m tall, no bridge or mark exclusion) stand between the lens and a body part in: ' + [...reedHits].join(', '));
if (warn.length) console.log('\nframing notes (estimates from marks and routes; confirm on stills):\n  ' + warn.join('\n  '));
if (bad.length) { console.error('\nGATE FAILED:\n  ' + bad.join('\n  ')); process.exit(1); }
console.log('\ngate ok: 0-' + DUR + ' covered, no gap or overlap, none under 1.95 s, interior share <= 45 %, sat 1.12-1.20, eight sky places, words framed, cast on screen at 0 s');
if (process.env.DRY) process.exit(0);
// v2-light: JSON_ONLY=1 writes shots.json and stops (no studio API call): the lead stores the shots when the render is scheduled
if (process.env.JSON_ONLY) { fs.writeFileSync(new URL('shots.json', import.meta.url), JSON.stringify(shots, null, 1)); console.log('wrote shots.json only (episode 61 in the studio is unchanged):', shots.length, 'shots'); process.exit(0); }

// ------------------------------------------------------------------ write: EPISODE 61 ONLY
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const ep = await call('GET', `/api/episodes/${EP}`); if (ep.id !== 61) throw new Error(`refusing: got episode ${ep.id}`);
for (const o of ep.scene_shots || []) { if (o.episode_id !== 61) throw new Error(`refusing to delete shot ${o.id} of episode ${o.episode_id}`); await call('DELETE', `/api/scene-shots/${o.id}`); }
for (const s of shots) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); if (c.episode_id != null && c.episode_id !== 61) throw new Error('created in the wrong episode'); await call('PUT', `/api/scene-shots/${c.id}`, s); }
fs.writeFileSync(new URL('shots.json', import.meta.url), JSON.stringify(shots, null, 1));
const got = (await call('GET', `/api/episodes/${EP}`)).scene_shots;
console.log('stored', got.length, 'shots in episode', EP, '| first', got[0]?.title?.slice(0, 40), '| last ends', got.at(-1)?.end_override, '| setting', JSON.stringify(got[0]?.setting));
void sqrt;
