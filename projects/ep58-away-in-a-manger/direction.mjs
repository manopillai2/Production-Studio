// Ep 58 "Away in a Manger" shot list: PLAN-C-camera-light.md (62 shots + the G/H split of shot 62 = 63; 11 lens positions; 8 light presets),
// times from music/timing.json, marks from PLAN.md 2.4/2.5 and the BUILD-CONTRACT amendments (lamb nest LB (-2.6,-4.6); Joseph's yard step at 166.5-174.5).
//   DRY=1 node direction.mjs     count and gate the list (coverage, minimum length, camera speeds, repeats), store nothing
//   node direction.mjs           replace episode 58's shots through the studio API (:5198) and write shots.json
import fs from 'node:fs';
const B = process.env.STUDIO_URL || 'http://localhost:5198'; const EP = 58;
const T = JSON.parse(fs.readFileSync(new URL('music/timing.json', import.meta.url)));
const r3 = (x) => Math.round(x * 1000) / 1000;

// ---------- light: the 8 PLAN-C presets (K1x K1i K2x K2i K3x K3i K3v Outro), near-white, hemi.ground and rim set explicitly ----------
const P = (o) => ({ cine: { hemi: { sky: o.hs, ground: o.hg, i: o.hi }, sun: { color: o.sc, i: o.si, pos: o.pos }, rim: { color: o.rc, i: o.ri }, env: o.env, bg: o.bg }, grade: { exposure: o.ex, sat: o.sat, contrast: o.con, temp: 0, shadows: '#000000', highlights: '#ffffff', vignette: o.vig, bloom: o.blo, threshold: o.th } });
const X1 = { hs: '#E2E8FF', hg: '#CFCBD8', hi: 0.70, sc: '#F2F5FF', si: 1.3, pos: [0.65, 0.42, 0.65], rc: '#E4EAFF', ri: 1.0, env: 0.45, bg: '#3A4AA8', ex: 1.0, sat: 1.12, con: 1.04, vig: 0.20, blo: 0.30, th: 0.85 };
const I1 = { hs: '#EEF2FF', hg: '#DAD6DC', hi: 0.72, sc: '#FFFFFF', si: 1.6, pos: [0.7, 0.58, 0.7], rc: '#E2E9FF', ri: 0.85, env: 0.45, bg: '#3A4AA8', ex: 1.02, sat: 1.02, con: 1.05, vig: 0.20, blo: 0.32, th: 0.85 };
const K1x = P(X1), K1i = P(I1);
const X2 = { ...X1, hi: 0.55, si: 1.25, ri: 0.95, bg: '#263280', vig: 0.22, blo: 0.34 };
const I2 = { ...I1, hi: 0.68, bg: '#263280' };
const K2x = P(X2), K2i = P(I2);
const X3a = { ...X2 }, X3b = { ...X2, hi: 0.62, ex: 1.03, blo: 0.42, th: 0.80 };
const K3x0 = P(X3a), K3x1 = P(X3b), K3v = P({ ...X3b, hi: 0.67, ex: 1.0 }), K3xo = P({ ...X3b, ex: 1.0 });
const I3a = { ...I2 }, I3b = { ...I2, hi: 0.80, si: 1.72 };
const K3i0 = P(I3a), K3i1 = P(I3b), K3ip = P({ ...I3b, ex: 1.06, blo: 0.40 }), K3is = P({ ...I3b, ex: 1.0, blo: 0.34 });
// song-time keys; a shot gets the mix at its start, end and every key inside it
const KX = [[0, K1x], [58, K1x], [61, K2x], [213, K2x], [216, K3x0], [233.66, K3x0], [235.16, K3x1], [272.5, K3x1], [274.0, K3v], [283.0, K3v], [284.5, K3xo]];
const KI = [[0, K1i], [58, K1i], [61, K2i], [213, K2i], [216, K3i0], [233.66, K3i0], [235.2, K3i1], [240.72, K3i1], [242.0, K3ip], [265.0, K3is]];
const mix = (a, b, w) => (typeof a === 'number' ? r3(a + (b - a) * w) : Array.isArray(a) ? a.map((x, i) => mix(x, b[i], w)) : typeof a === 'object' ? Object.fromEntries(Object.keys(a).map((k) => [k, mix(a[k], b[k], w)])) : a[0] === '#' ? '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - w) + parseInt(b.slice(i, i + 2), 16) * w).toString(16).padStart(2, '0')).join('') : a);
const lightAt = (K, t) => { const i = K.findIndex((k) => k[0] > t); if (i < 0) return K.at(-1)[1]; if (i === 0) return K[0][1]; const [ta, a] = K[i - 1]; const [tb, b] = K[i]; return mix(a, b, (t - ta) / (tb - ta)); };

// ---------- lens positions (PLAN-C 2b; G0b/CW2/XE2/S2 are re-solved for the amended LB nest and the real yaw to every face) ----------
const STAR = [0, 12.5, -7]; const HK = [1.6, 1.7, -3.5]; const MANGER = [0, 0.75, -6.3];
const BABY = [-0.3, 0.76, -6.3]; // baby face in the manger
const Y = { from: [0.5, 1.3, 7.5], look: [0.5, 4.74, -2.5], fov: 50 };        // yard star, pitch 19
const YW = { from: [-3.0, 1.0, 7.5], look: [-3.0, 4.25, -2.5], fov: 50 };     // yard star with the lamb, pitch 18
const G0 = { from: [0.3, 1.3, -2.0], look: [0, 0.9, -6.3], fov: 39 };         // home tableau (no lamb in the nest yet)
const G0b = { from: [0.2, 1.3, -0.6], look: [-0.2, 0.9, -6.0], fov: 42 };     // all five in frame with the nest at (-2.6,-4.6) (span 54 deg)
const CW2 = { from: [-0.6, 1.2, -2.3], look: [-0.4, 1.05, -6.3], fov: 40 };   // Mary + cow, cow yaw 56, Mary 41; HK out of view
const WVa = { from: [-8.5, 2.0, 6.0], look: [-11.8, 1.8, 10.0], fov: 44 };   // near houses V0 seen from the path side (their fronts face east), clear of olive1; the three bright windows W1-W3 all in sight
// Cameras marked 'natural re-solve' were re-solved on 2026-12-16 for the natural stage (Mary faces the manger/baby): natural/cam-check.mjs
// measures CAM-01/CAM-03/framing per shot; backup of the earlier list: backups/ep58-direction.pre-natural-cams.2026-12-16.mjs.
// S[...] = [start, family, mode (X exterior light, I interior light), title, lens, extra]; extra: { to, look2, fov2, linear, env: [x,y,z], rate, shaft: [k] , shaft2: k at the end }
const S = [
  // ----- Act 1 "No crib for His bed" 0-83.5 -----
  [0, 'W', 'X', 'the pair walk up the path, faces 3/4 to the lens; star faint over the lit stable; the lamb a white shape on the knoll', { from: [4.8, 2.6, 8.1], look: [-2.0, 1.0, 0.5], fov: 46, look2: [-2.4, 1.0, 0.0] }],
  [4.34, 'W', 'X', 'they walk toward the lens, village, palms and Bethlehem behind', { from: [1.0, 1.3, 0.0], look: [-1.4, 1.3, 4.1], fov: 46, look2: [0.2, 1.3, 2.7] }],
  [10.19, 'G', 'X', 'Joseph opens the gate leaf; the pair walk into the yard', { from: [2.4, 1.3, -2.0], look: [0.5, 1.0, 1.5], fov: 40 }],
  [16.04, 'G', 'I', 'they step under the front; Mary sings the first word facing the lens', { from: [0.75,1.2,-4.7], look: [-0.33,1.33,0.18], fov: 30 }],
  [18.43, 'M', 'I', 'the empty hay-filled manger in frame on "manger"; Mary enters', { from: [-0.6, 0.9, -7.4], look: [-0.47, 0.94, -3.63], fov: 40 }],  // natural re-solve (natural/cam-check.mjs)
  [20.98, 'P', 'I', 'Joseph hangs the lantern; Mary looks at the manger, then at him; he nods', { from: [0.3,1.55,-7.85], look: [0.1,1.5,-3.5], fov: 38, env: HK, rate: 2 }],
  [26.12, 'M', 'I', 'THE LAY DOWN, held: both hands under the baby; Joseph steps in', { from: [-0.5, 1.35, -7.85], look: [-0.1, 1.0, -5.9], fov: 46 }],
  [32.85, 'Y', 'X', 'R2: the star blazes on "stars"; open sky above the ridge', { ...Y, shaft: [0.25] }],
  [36.38, 'M', 'I', 'the hay glow rises; they look down on "down"', { from: [-0.6, 1.3, -7.85], look: [-0.1, 0.95, -6.0], fov: 42 }],
  [41.28, 'B', 'I', 'asleep: halo, hay and linen; Mary strokes the swaddle', { from: [-0.1, 1.35, -7.7], look: [-0.25, 0.95, -6.1], fov: 36 }],
  [47.19, 'A', 'I', 'Mary and the cow, both faces to the lens; the cow turns, lows on "lowing"', { from: [-0.55,1.2,-7.4], look: [3.01,1.38,-3.9], fov: 56 }],
  [54.54, 'B', 'I', 'R3: his eyes open on "wakes"; the tiny hand comes out', { from: [-0.5, 1.4, -7.7], look: [-0.25, 0.95, -6.1], fov: 36 }],
  [60.30, 'P', 'I', '"no crying": the baby smiles up, Mary smiles back', { from: [-0.6, 1.25, -7.85], look: [-0.3, 1.0, -6.1], fov: 40 }],
  [65.00, 'P', 'I', '"I love Thee": both parents lean in over the manger', { from: [0,1.25,-7.6], look: [0.2,1,-5.9], fov: 46 }],
  [68.51, 'Y', 'X', '"look down from the sky": the star, the stable, two small figures', { from: [-0.6, 1.3, 7.6], look: [-0.2, 4.7, -2.4], fov: 50, shaft: [0.25] }],
  [72.44, 'G', 'I', 'Mary and Joseph stand face to face by the manger, one frame', { from: [1, 1.5, -7.9], look: [0.1, 1.25, -5.34], fov: 40 }],  // natural re-solve (natural/cam-check.mjs)
  [77.55, 'B', 'I', 'his eyes close on "lullaby"', { from: [0,1.25,-3.6], look: [-0.3,0.8,-6.3], fov: 18 }],
  [80.74, 'Y', 'X', 'break: the stable from the yard, lanterns glowing, the star above', { from: [2.6, 1.5, 7.0], look: [0.3, 4.0, -3.0], fov: 48, shaft: [0.25] }],
  // ----- Act 2 "The animals gather" 83.5-150.7 -----
  [83.50, 'A', 'X', 'the lamb on the knoll looks up and starts walking; the lit front behind', { from: [-9.0, 1.1, -0.5], look: [-5.1, 0.9, -5.1], fov: 48 }],
  [85.83, 'G', 'X', 'Joseph stands and walks out to JF facing the lens; Mary sings inside', { from: [-1.6, 0.9, -7.4], look: [0.14, 1.3, -5.05], fov: 50 }],  // natural re-solve (natural/cam-check.mjs)
  [94.44, 'A', 'X', 'the lamb walks east down the path in profile, the lit front and Mary behind', { from: [-8.5, 0.7, 0.2], look: [-4.0, 0.75, -3.6], fov: 46 }],
  [101.95, 'Y', 'X', 'the lamb stops and looks up on "stars": the star in open sky, Mary inside', { ...YW, shaft: [0.25] }],
  [104.30, 'A', 'I', 'east-side low lens: the lamb walks toward the front face-on, Mary face-on in the same frame', { from: [-1, 1.1, -7.8], look: [-0.87, 0.89, -4.59], fov: 44 }],  // natural re-solve (natural/cam-check.mjs)
  [107.57, 'P', 'X', 'R5: Joseph opens one palm; the lamb\'s face; Mary behind', { from: [-0.2, 0.9, -7.4], look: [-0.46, 1.09, -4.48], fov: 50 }],  // natural re-solve (natural/cam-check.mjs)
  [110.50, 'G', 'I', 'the lamb walks to its nest (arrives 112.5); Mary turns and smiles', { from: [0.2, 1.7, -7.8], look: [-0.83, 0.93, -4.85], fov: 40 }],  // natural re-solve (natural/cam-check.mjs)
  [113.14, 'P', 'I', 'the lamb looks across at the sleeping baby on "asleep"', { from: [0.95, 1.25, -8.1], look: [-1.05, 0.9, -4.64], fov: 30 }],
  [118.40, 'A', 'I', 'R6: the cow\'s three steps and the soft low; Mary in frame', { from: [0.2, 1.1, -8.2], look: [0.85, 1.1, -5.92], fov: 56 }],  // natural re-solve (natural/cam-check.mjs)
  [123.44, 'B', 'I', 'he wakes; his head turns toward the animals', { from: [-0.55, 1.35, -7.75], look: [-0.3, 0.8, -6.3], fov: 24 }],
  [130.19, 'G', 'I', 'tight tableau: the baby smiles at the lamb and the cow; the yawn on "makes"', { from: [-1.6, 0.9, -8], look: [-0.58, 0.89, -5.77], fov: 65.5 }],  // natural re-solve (natural/cam-check.mjs)
  [134.08, 'G', 'I', 'Joseph walks back to his stool; Mary stands to MM', { from: [0, 0.9, -8], look: [-0.48, 1.29, -4.98], fov: 40 }],  // natural re-solve (natural/cam-check.mjs)
  [138.39, 'Y', 'X', '"look down from the sky": the star over the stable, heads inside', { from: [1.5, 1.3, 7.4], look: [0.2, 4.7, -2.6], fov: 50, shaft: [0.25] }],
  [142.00, 'M', 'I', 'Mary rocks the manger edge; Joseph stands by her', { from: [-0.3,1.2,-7.7], look: [0.1,1,-5.6], fov: 44 }],
  [146.81, 'B', 'I', 'his eyes close on "lullaby"; the lamb folds down', { from: [0.6, 1.7, -8], look: [-0.8, 0.84, -5.58], fov: 36 }],  // natural re-solve (natural/cam-check.mjs)
  // ----- Act 3 "Held and rocked" 150.7-216.2 -----
  [150.70, 'M', 'I', 'the stir, then R7: the lift, both hands on the baby in every frame', { from: [-2.6, 0.9, -7.4], look: [-0.28, 0.97, -5.92], fov: 36 }],  // natural re-solve (natural/cam-check.mjs)
  [155.85, 'G', 'I', 'Mary turns with him in her arms, his face rolled to the lens', { from: [-0.4, 0.9, -3.2], look: [-1.17, 1.05, -5.15], fov: 48 }],  // natural re-solve (natural/cam-check.mjs)
  [159.80, 'C', 'I', 'Mary and the baby, two faces: the most intimate frame', { from: [0.45,1.2,-7.85], look: [-0.8,1,-5.5], fov: 36 }],
  [163.12, 'B', 'I', 'held: "laid down His sweet head", his head in the crook of her arm', { from: [1.4, 0.9, -8], look: [-0.78, 1.06, -5.56], fov: 32 }],  // natural re-solve (natural/cam-check.mjs)
  [166.86, 'Y', 'X', 'on "stars": the star in open sky; Joseph walks out under the front toward the lens', { from: [1.1, 1.3, 7.6], look: [0.6, 4.8, -2.4], fov: 50, shaft: [0.25] }],
  [171.68, 'C', 'X', 'Joseph at (1.0,-1.6) turns north and looks up at the star, his face lit', { from: [-0.3,1.3,-3.6], look: [1,1.55,-1.7], fov: 29 }],
  [174.54, 'Y', 'X', 'Joseph walks back, small and far; Mary inside', { from: [2.5, 1.1, 7.3], look: [0.8, 4.2, -2.8], fov: 48, shaft: [0.25] }],
  [177.00, 'M', 'I', 'Joseph walks in from the yard and stands by her; the baby watches his mother', { from: [-0.55,1.2,-7.55], look: [0.2,0.95,-4.6], fov: 50 }],
  [183.54, 'A', 'I', 'the cow\'s longest low; the baby turns to the sound', { from: [0,1.2,-7.85], look: [1.59,0.88,-3.12], fov: 56 }],
  [189.25, 'B', 'I', 'held: the tiny hand comes out on "wakes"', { from: [0.2,1.25,-7.4], look: [-0.7,0.85,-5.6], fov: 32 }],
  [192.44, 'P', 'I', 'R8: the finger grip, both parents\' faces, held 7 s', { from: [-0.6,1.2,-7.55], look: [-0.45,0.95,-5.5], fov: 38 }],
  [199.62, 'C', 'I', 'Mary lowers her cheek near his head; two faces, no animals', { from: [-0.45,1.2,-7.4], look: [-1.2,1,-5.5], fov: 30 }],
  [203.56, 'G', 'I', 'low tableau: all three look up toward the open front; starlight brightens the hay', { from: [3, 1.3, -6.3], look: [0.2, 1.3, -5], fov: 40 }],  // natural re-solve (natural/cam-check.mjs)
  [207.52, 'M', 'I', 'Mary stands and lays him back, landing on "lullaby"', { from: [0,1.2,-7.85], look: [-0.1,0.95,-5.9], fov: 44 }],
  [213.93, 'G', 'I', 'his eyes close; the lamb and the cow lower their heads', { from: [-2.6, 1.3, -7.4], look: [-0.76, 0.81, -5.46], fov: 56 }],  // natural re-solve (natural/cam-check.mjs)
  // ----- Act 4 "The star's blessing" 216.2-288.9 -----
  [216.69, 'W', 'I', 'interior tableau from the yard, the lintel framing it; push toward the manger on "manger"', { from: [0.3, 1.5, 0.5], look: [0.0, 1.0, -6.0], fov: 40, to: [0.3, 1.45, 0.15] }],
  [224.72, 'B', 'I', 'asleep; Mary tucks the swaddle edge, held 8 s', { from: [-0.1, 1.35, -7.7], look: [-0.25, 0.95, -6.1], fov: 36 }],
  [233.01, 'Y', 'X', 'R9: the beam on "stars" onto the roof and yard; sparkles outside the front', { from: [0.5, 1.3, 7.5], look: [0.4, 4.9, -2.4], fov: 50, shaft: [0.35], shaft2: 0.5 }],
  [236.90, 'G', 'I', 'inside: the hay glow and the light on the manger (live probe)', { from: [-3,1.35,-4.85], look: [1.68,0.92,-6.54], fov: 39, env: MANGER, rate: 4 }],
  [240.72, 'M', 'I', 'everyone looks at the sleeping baby; the halo peaks near 242.0', { from: [-0.15,1.2,-7.85], look: [-0.4,0.9,-5.6], fov: 46 }],
  [244.38, 'A', 'I', 'the lamb in its nest, low lens; its head lowers', { from: [-0.8, 0.5, -2.6], look: [-2.3, 0.4, -4.7], fov: 38 }],
  [248.16, 'A', 'I', 'the cow\'s very soft low, then her eyes close', { from: [-0.6,1.2,-7.55], look: [2.06,1.33,-3.32], fov: 56 }],
  [254.41, 'B', 'I', 'he opens his eyes one last time', { from: [0.1, 1.25, -3.6], look: [-0.3, 0.8, -6.3], fov: 18 }],
  [259.10, 'P', 'I', 'the yawn and the smile, then eyes closed', { from: [-0.55,1.25,-7.8], look: [-0.3,1.05,-5.7], fov: 44 }],
  [265.13, 'P', 'I', 'THE CLIMAX: Mary and Joseph side by side at the manger, both faces lit; no animals', { from: [0,1.5,-7.7], look: [-0.5,1,-5.8], fov: 36 }],
  [270.22, 'Y', 'X', 'the long yard shot: the star and the stable', { from: [-1.0, 1.3, 7.6], look: [-0.5, 4.7, -2.4], fov: 50, shaft: [0.25] }],
  [273.74, 'W', 'X', 'R10 part 1: the near houses; W1 W2 W3 go dark at 274.0 / 275.6 / 277.2', { ...WVa }],
  [278.15, 'W', 'X', 'R10 part 2: far Bethlehem; W4 W5 W6 go dark at 278.8 / 280.4 / 282.0', { from: [-6.0, 2.0, 12.5], look: [-40, 4.5, 45], fov: 42 }],
  [283.54, 'G', 'X', 'goodnight: Mary\'s eyes soften', { from: [-0.45,1.2,-7.85], look: [-0.04,0.49,-2.47], fov: 55, int: true }],
  [285.54, 'H', 'X', 'the rise from the yard toward the star; fade to black 287.0-288.92', { from: [0.3, 1.3, 7.5], look: [0.0, 2.0, -6.0], fov: 50, fov2: 48, to: [0.3, 2.5, 4.5], look2: [0.0, 7.6, -5.5], shaft: [0.35] }],
];
const DOF = { H: 'off', Y: 'off', W: 'off', C: 1.3, B: 1.2, G: 0.4, M: 0.4, A: 0.4, P: 0.7 };
const lineAt = (t) => { let k = 0; T.lines.forEach((l, i) => { if (l.start <= t + 0.75) k = i; }); return k; };
const shots = S.map(([t, fam, mode, title, x], k) => {
  const end = S[k + 1]?.[0] ?? T.duration; const D = end - t;
  const interior = mode === 'I' || x.int; const K = interior ? KI : KX;
  const toy = { from: x.from, look: x.look, fov: x.fov, ...(x.to && { to: x.to }), ...(x.look2 && { look2: x.look2 }), ...(x.fov2 && { fov2: x.fov2 }), ...(x.linear && { linear: true }) };
  const small = /[BPC]/.test(fam); const ao = small ? 0.55 : interior ? 0.6 : 0.45; const aoR = small ? 0.3 : interior ? 0.35 : 0.5;
  const hq = (kk) => ({ ao, aoR, env: !!x.env, ...(x.env && { envAt: x.env, envRate: x.rate || 2 }), ...(x.shaft && { shaft: { pos: STAR, k: x.shaft2 != null ? r3(x.shaft[0] + (x.shaft2 - x.shaft[0]) * kk) : x.shaft[0], color: '#FFF8EC' } }) });
  const times = [t, ...K.map((q) => q[0]).filter((q) => q > t && q < end), end];
  const keys = times.map((q) => ({ t: r3(q - t), ...lightAt(K, q), hq: hq((q - t) / D) }));
  const moving = new Set(keys.map((q) => JSON.stringify([q.cine, q.grade, q.hq]))).size > 1;
  const li = lineAt(t);
  return { title: `${String(k + 1).padStart(2, '0')} ${fam} ${title}`, line_from: li, line_to: li, start_override: r3(t), end_override: r3(end), setting: { manger58: true, manger58Move: 'natural' }, actors: [], camera: { toy, dof: DOF[fam], transition: 'cut' }, lighting: { preset: 'day', ...lightAt(K, t + D / 2), hq: hq(0.5), ...(moving && { keys }) } };
});

// ---------- gates ----------
const bad = [];
if (shots[0].start_override !== 0) bad.push('does not start at 0');
shots.forEach((s, i) => { const d = s.end_override - s.start_override; if (d < 2.0 - 1e-9) bad.push(`short shot ${s.title} ${d.toFixed(2)} s`); if (i && Math.abs(s.start_override - shots[i - 1].end_override) > 1e-6) bad.push(`gap before ${s.title}`); });
if (Math.abs(shots.at(-1).end_override - T.duration) > 1e-6) bad.push(`ends at ${shots.at(-1).end_override}, not ${T.duration}`);
const dist = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
const ang = (a, b, o) => { const u = a.map((v, i) => v - o[i]), w = b.map((v, i) => v - o[i]); const c = (u[0] * w[0] + u[1] * w[1] + u[2] * w[2]) / (Math.hypot(...u) * Math.hypot(...w)); return (Math.acos(Math.max(-1, Math.min(1, c))) * 180) / Math.PI; };
const warn = [];
shots.forEach((s, i) => {
  const c = s.camera.toy; const d = s.end_override - s.start_override; const fam = S[i][1];
  if (c.to && fam !== 'H') { const sp = dist(c.from, c.to) / d; if (sp > 0.10) warn.push(`${i + 1} dolly ${sp.toFixed(2)} m/s`); }
  if (c.look2) { const pr = ang(c.look, c.look2, c.from) / d; if (pr > 4 && fam !== 'H') warn.push(`${i + 1} pan ${pr.toFixed(1)} deg/s`); }
  if (c.from[1] > 2.3 && S[i][2] === 'I') warn.push(`${i + 1} interior lens above 2.3 m`);
  if (i) { const p = shots[i - 1].camera.toy; if (S[i - 1][1] === fam && dist(p.from, c.from) < 0.5) warn.push(`${i + 1} repeats ${fam} lens of ${i}`); }
});
const g0 = S.map((x, i) => [x[0], x[4].from === G0.from]).filter((x) => x[1]).map((x) => x[0]);
console.log(shots.length, 'shots, shortest', Math.min(...shots.map((s) => s.end_override - s.start_override)).toFixed(2), 's, longest', Math.max(...shots.map((s) => s.end_override - s.start_override)).toFixed(2), 's, covers 0 to', shots.at(-1).end_override);
console.log('families', Object.entries(S.reduce((a, x) => ((a[x[1]] = (a[x[1]] || 0) + 1), a), {})).map(([k, v]) => k + v).join(' '), '| lights X', S.filter((x) => x[2] === 'X' && !x[4].int).length, 'I', S.filter((x) => x[2] === 'I' || x[4].int).length);
if (warn.length) console.log('warnings:\n  ' + warn.join('\n  '));
if (bad.length) { console.error('GATE FAILED:\n  ' + bad.join('\n  ')); process.exit(1); }
console.log('gate ok: no gap, no overlap, none under 2.0 s');
if (process.env.DRY) process.exit(0);
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
for (const o of (await call('GET', `/api/episodes/${EP}`)).scene_shots || []) await call('DELETE', `/api/scene-shots/${o.id}`);
for (const s of shots) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); await call('PUT', `/api/scene-shots/${c.id}`, s); }
fs.writeFileSync(new URL('shots.json', import.meta.url), JSON.stringify(shots, null, 1));
const got = (await call('GET', `/api/episodes/${EP}`)).scene_shots;
console.log('stored', got.length, 'shots in episode', EP);
