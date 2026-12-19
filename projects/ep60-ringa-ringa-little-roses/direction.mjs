// Ep 60 "Ringa Ringa Little Roses" shot list: PLAN-C-camera-light.md (35 shots, section 3 times, section 2c anchors, section 4 presets, section 5 tier),
// amended by BUILD-CONTRACT AMENDMENT 1 (bodies readable: full body / knees-up on movement beats, mouths visible on sung words).
// Cameras are placed from the PLAN.md marks (ring centre C = (-0.60, 0, -0.70)); re-check against the baked bodies after the first draft.
//   DRY=1 node direction.mjs     count and gate the list (coverage, gaps, minimum length, camera speeds), store nothing
//   node direction.mjs           replace episode 60's shots through the studio API (:5198), set look.hq, write shots.json
import fs from 'node:fs';
const B = process.env.STUDIO_URL || 'http://localhost:5198'; const EP = 60;
const T = JSON.parse(fs.readFileSync(new URL('music/timing.json', import.meta.url)));
const r3 = (x) => Math.round(x * 1000) / 1000; const r2 = (x) => Math.round(x * 100) / 100;
const D2R = Math.PI / 180;

// ---------- polar lens positions about the ring centre: theta 0 = south (+z), + = east; r horizontal distance; y height ----------
const C = [-0.60, -0.70];
export const polar = (theta, r, y) => [r2(C[0] + r * Math.sin(theta * D2R)), y, r2(C[1] + r * Math.cos(theta * D2R))];
const CP = [C[0], 0.75, C[1]];                       // look at the ring centre, child waist-chest height
const push = (from, look, f) => from.map((v, i) => r3(v + (look[i] - v) * f)); // dolly toward the look point by a fraction of the distance (<= 6%)

// ---------- light: PLAN-C section 4 presets D1 / D1b / D1h (same values as Rose60.js LIGHT), near-white, hemi.ground and rim.color always set ----------
const PRESET = {
  D1:  { sun: ['#FFFAF5', 2.1, [0.5, 0.8, 0.5]], hemi: ['#EEF3FF', '#E2E4DC', 0.90], rim: ['#EEF2FF', 0.8, 'NW'], fill: null, env: 0.5, con: 1.04, vig: 0.14, blo: 0.20, th: 0.90 },
  D1b: { sun: ['#FFFAF5', 2.1, [0.5, 0.8, 0.5]], hemi: ['#EEF3FF', '#E2E4DC', 0.95], rim: ['#F6F8FF', 1.2, 'sun'], fill: ['#F4F7FF', 0.85, 'camera'], env: 0.5, con: 1.04, vig: 0.14, blo: 0.26, th: 0.86 },
  D1h: { sun: ['#FFFAF5', 2.1, [0.5, 0.8, 0.5]], hemi: ['#EEF3FF', '#E2E4DC', 0.90], rim: ['#EEF2FF', 0.8, 'NW'], fill: null, env: 0.5, con: 1.04, vig: 0.14, blo: 0.20, th: 0.90 },
};
const SKY_HORIZON = '#EAF2FF';
const ramp = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
// the keys that change only inside the instrumentals (Rose60.js lightKeys): saturation by act, the "you" exposure peak, the closing fade
const keysAt = (t) => { const sat = 1.08 + 0.02 * ramp(t, 24, 26) + 0.02 * ramp(t, 55.5, 58); const peak = ramp(t, 108.5, 109.46) * (1 - ramp(t, 109.46, 110.5)); return { sat, exp: (1 + 0.03 * peak) * (1 - ramp(t, 128.0, 129.96)), blo: 0.06 * peak }; };
const RAMP_T = [24, 25, 26, 55.5, 56.7, 58, 108.5, 109, 109.46, 110, 110.5, 128, 128.5, 129, 129.5, 129.96];
const cineOf = (n) => { const p = PRESET[n]; return { hemi: { sky: p.hemi[0], ground: p.hemi[1], i: p.hemi[2] }, sun: { color: p.sun[0], i: p.sun[1], pos: p.sun[2] }, rim: { color: p.rim[0], i: p.rim[1], from: p.rim[2] }, ...(p.fill && { fill: { color: p.fill[0], i: p.fill[1], from: p.fill[2] } }), env: p.env, bg: SKY_HORIZON }; };
const gradeOf = (n, t) => { const p = PRESET[n]; const k = keysAt(t); return { exposure: r3(k.exp), sat: r3(k.sat), contrast: p.con, temp: 0, shadows: '#000000', highlights: '#ffffff', vignette: p.vig, bloom: r3(p.blo + k.blo), threshold: p.th }; };

// ---------- render tier look.hq (PLAN-C section 5) and per-family AO / DOF ----------
export const LOOK_HQ = { ss: 2, samples: 8, shadow: 4096, ao: 0.45, aoR: 0.45, env: false, envSize: 256, aniso: 16, maxPx: 16e6 };
const AO = { W: [0.40, 0.60], H: [0.40, 0.60], G: [0.50, 0.40], P: [0.50, 0.40], S: [0.50, 0.40], GL: [0.60, 0.30], C: [0.50, 0.25], I: [0.50, 0.25], NC: [0.50, 0.25], NW: [0.40, 0.60] };
const DOF = { W: 'off', NW: 'off', S: 'off', H: 'off', C: 1.3, I: 1.2, NC: 0.8, P: 1.0, G: 'auto', GL: 0.8 };
const SUN_DIR = [20, 32, 20];                        // a point on the sun ray (0.5,0.8,0.5): the shaft source for the sun-facing shots; colour #FFF8EC, never the orange default

// ---------- lenses (PLAN-C 2c anchors; lenses the plan gives as polar are built with polar()) ----------
const H0 = { from: [-0.60, 0.95, 2.10], look: [-0.60, 0.85, -1.30], fov: 36 };          // home, G of the trio / four
const NICO_N1 = [-2.88, 0.26], PIP_P2 = [-2.45, 0.55];
const mid12 = [(NICO_N1[0] + PIP_P2[0]) / 2, (NICO_N1[1] + PIP_P2[1]) / 2];             // invitation mid-point (-2.665, 0.405)
const invitation = [r2(mid12[0] - 0.56 * 2.2), 0.85, r2(mid12[1] + 0.83 * 2.2)];       // 2.2 m out on the perpendicular of the Pip-Nico axis, south-west side
const NICO_V2 = [-0.93, -1.49];                                                          // Nico on the V2 arc
const nicoClose = [r2(NICO_V2[0] + 2.8 * Math.sin(38 * D2R)), 0.95, r2(NICO_V2[1] + 2.8 * Math.cos(38 * D2R))];
const nicoLook = [r2(NICO_V2[0] - 0.092), 0.95, r2(NICO_V2[1] + 0.077)]; // aimed 0.12 m west of his face so Pip (0.5 m east of the line) falls at the frame edge // 30 deg off his front (heading 12), outside the ring (>= 1.5 m from everyone)
const YOU = { from: [-0.60, 0.65, 1.70], look: [-0.60, 0.50, -1.10], fov: 36 };

// S[...] = [start, family, light preset, title, lens, extra]; extra: { to, look2, fov2, shaft: k, env: [x,y,z] (live glasses probe), linear }
const S = [
  // ----- Intro 0-7.2 (2) -----
  [0, 'W', 'D1', 'W: Pip/Teo/Ama already playing, Granny and Pepper on the bench, Biscuit trots in, Bea+Nico enter at the gate; all on screen', { from: polar(0, 5.0, 2.0), look: [-1.9, 0.9, -1.0], fov: 50, look2: [-1.8, 0.9, -0.9] }],
  [3.4, 'G', 'D1', 'G-SE: Bea and Nico walk to N1, Pip waves at 6.2; lens east of the ring, 5 m from Bea (no jumpsuit in the foreground)', { from: polar(40, 4.2, 1.1), look: [-1.73, 0.85, -0.70], fov: 44 }],
  // ----- V1 7.2-23.8 (6) -----
  [7.2, 'G', 'D1', 'H0 home: the trio sways on the beat, arc of three', { ...H0 }],
  [10.6, 'GL', 'D1', 'GLR rose frame: "roses" 11.12, B2 and B4 flank the trio, big roses behind', { from: [-0.60, 0.60, 2.00], look: [-0.60, 0.83, -1.30], fov: 38 }],
  [12.76, 'G', 'D1', 'G: flower hands "flowers" 13.0, noses 15.0, Nico copies at the left edge 15.56; lens east, Bea behind Nico 3.5 m away', { from: polar(20, 3.4, 0.85), look: [-1.56, 0.80, -0.90], fov: 50 }],
  [16.0, 'G', 'D1', 'G claps: "one" 18.3 "two" 19.1, hands in frame (Bea and Nico out of frame)', { from: polar(-25, 2.6, 0.90), look: [-0.60, 0.75, -1.40], fov: 36 }],
  [19.76, 'GL', 'D1', 'GL full: squat on "go" 21.10, Teo plop, feet in frame; tight, each child >= 45% of frame height', { from: polar(12, 2.6, 0.70), look: [-0.60, 0.75, -1.40], fov: 34 }],
  [21.85, 'P', 'D1', 'P cheat: "me" 22.24, Pip points at Nico 23.14, Nico laugh starts 22.6 (lens east of Nico: 3 singers face it)', { from: polar(20, 2.3, 1.0), look: [-1.90, 0.75, -0.90], fov: 56 }],
  // ----- Break 1 23.8-39.0 (4) -----
  [23.82, 'C', 'D1', 'C Nico laugh (non-singing): lens 43 deg off his front, look shifted so Bea (0.43 m beside him) falls at the frame edge; live glasses', { from: [-0.62, 0.95, 1.08], look: [-3.1, 0.95, 0.92], fov: 22, env: [-2.78, 0.95, 0.27] }],
  [26.0, 'G', 'D1', 'L: Pip walks 2.8 m to Nico, Ama pulls Teo up in depth', { from: [1.24, 1.0, 1.92], look: [-1.0, 0.8, -0.9], fov: 44, look2: [-1.8, 0.8, -0.2] }],
  [31.8, 'P', 'D1', 'P invitation: Pip open hand, Nico looks to Bea 32.0, Bea nods, hands meet 33.3; lens south of the pair, Bea behind them', { from: [r2(mid12[0] + 1.5), 0.85, 2.3], look: [r2(mid12[0]), 0.85, r2(mid12[1])], fov: 34 }],
  [35.4, 'G', 'D1', 'G/L: Pip and Nico walk back hand in hand, the gap opens, Granny pats the bench, Bea sits', { from: polar(35, 3.4, 0.95), look: [-2.0, 0.80, -0.20], fov: 46, look2: [-1.6, 0.80, -0.30] }],
  // ----- V2 39.0-54.4 (4) -----
  [39.0, 'G', 'D1', 'ORB: orbit theta 0 -> -30 (half the ring angle) about C; ring turns clockwise 60 deg from "-a" 40.44', { from: polar(0, 2.7, 0.95), to: polar(-30, 2.7, 0.95), look: CP, fov: 38, linear: true }],
  [43.52, 'GL', 'D1', 'GL feet: tiptoe back, "nice" 45.56; orbit -30 -> 0 while the ring returns', { from: polar(-30, 2.6, 0.45), to: polar(0, 2.6, 0.45), look: [-0.60, 0.62, -0.70], fov: 40, linear: true }],
  [47.4, 'GL', 'D1', 'GL full: giggle, wiggle, touch the ground (one broad shot, times estimated)', { from: polar(20, 3.1, 0.60), look: [-0.60, 0.62, -1.10], fov: 42 }],
  [51.6, 'G', 'D1', 'G: stand back up and stepped spins, four children >= 45% of frame; cut on Nico\'s stop 54.4', { from: polar(-12, 3.0, 0.90), look: [-0.60, 0.80, -1.25], fov: 34 }],
  // ----- Break 2 54.4-70.2 (5) -----
  [54.4, 'NC', 'D1b', 'N-C: Nico sees (mouth closes 54.3, bloom opens 55.5, he points); live glasses', { from: [-0.40, 1.15, -4.60], look: [-0.93, 0.78, -1.49], fov: 27, shaft: 0.20, env: [-0.93, 0.95, -1.60] }],
  [57.0, 'NW', 'D1b', 'N-W: the children walk to the V at B3 (staggered), seen from the bush side', { from: [0.0, 1.8, -4.9], look: [-0.20, 1.10, -1.30], fov: 55, shaft: 0.25 }],
  [62.0, 'I', 'D1b', 'N-E reveal: the blue butterfly rises 0.25-0.35 m in front of Nico\'s eye; live glasses', { from: [0.90, 1.10, -4.30], look: [-0.25, 0.80, -2.60], fov: 30, shaft: 0.30, env: [-0.25, 0.95, -2.72] }],
  [64.6, 'NW', 'D1b', 'N-W: openings 1-4 (pink B3 65.0, orange B5 65.7, purple B6 66.4, red B1 67.1)', { from: [0.0, 1.8, -4.9], look: [0.10, 1.00, -0.90], fov: 52, shaft: 0.25 }],
  [67.4, 'G', 'D1', 'H0/L: walk back to the arc, openings 5-6 (yellow B2 67.8, green B4 68.5)', { from: [-0.60, 0.95, 2.10], look: [-0.60, 1.00, -1.60], fov: 42 }],
  // ----- V3 70.2-87.2 (4) -----
  [70.2, 'GL', 'D1', 'GL/S: ring of seven complete above the heads 73.62 (lens east, Biscuit at D1 out of frame)', { from: polar(25, 3.0, 0.50), look: [-0.60, 1.25, -0.90], fov: 50 }],
  [74.8, 'S', 'D1', 'S look-up: rainbow line 76.14, the butterflies rise to 2.8 m 78.40', { from: [-0.60, 0.50, 1.60], look: [-0.60, 1.25, -0.70], fov: 52 }],
  [79.0, 'P', 'D1', 'E20 hand offer, from the front: Pip, Ama, Nico, Teo heads separate, Nico+Teo hands in frame; offer 80.46, pair dance 81.5', { from: polar(0, 2.9, 0.90), look: [-0.60, 0.70, -1.25], fov: 32 }],
  [83.0, 'GL', 'D1', 'GL: hands up, jump together on "we" 86.54; full body incl. feet and the raised arms', { from: polar(-18, 3.0, 0.80), look: [-0.60, 0.85, -1.30], fov: 34 }],
  // ----- Break 3 87.2-90.2 (1) -----
  [87.2, 'W', 'D1', 'W: wings open on the bushes seen from the south-east, faces to the lens, Teo waves 88.3', { from: [0.8, 1.5, 3.2], look: [-0.60, 1.00, -2.00], fov: 46 }],
  // ----- V4 90.2-110.2 (5) -----
  [90.2, 'G', 'D1', 'E30 bench: four hold hands, Granny and Bea clap along', { from: [1.00, 0.95, 2.07], look: [-2.08, 0.90, -1.87], fov: 40 }],
  [95.3, 'C', 'D1', 'C Nico + the other three: butterfly lands on his nose 98.18, lifts off 101.22; lens in front of the arc (19 deg off Nico\'s front), all four faces clear, Biscuit 1.3 m off-frame; live glasses', { from: polar(-14, 3.3, 0.95), to: push(polar(-14, 3.3, 0.95), [-0.60, 0.85, -1.20], 0.05), look: [-0.60, 0.85, -1.20], fov: 30, env: [-0.91, 0.95, -1.39] }],
  [101.6, 'G', 'D1', 'G claps: hands in frame; front lens, four heads separate, Biscuit (hop 101.4-101.95) 2 m away and out of frame', { from: polar(5, 3.3, 0.95), look: [-0.60, 0.85, -1.25], fov: 34 }],
  [104.0, 'GL', 'D1', 'GL full: all four sit on the grass, landing on "go" 105.30; full body incl. feet', { from: polar(22, 2.6, 0.60), look: [-0.60, 0.55, -1.20], fov: 34 }],
  [106.4, 'P', 'D1', 'YOU: "me" hands on chests, "you" 109.46 all four point at the lens, push-in 6%, brightest frame', { ...YOU, to: push(YOU.from, YOU.look, 0.06) }],
  // ----- Outro 110.2-129.96 (4) -----
  [110.2, 'G', 'D1', 'G: laughter, Biscuit trots to Granny in depth', { from: polar(35, 3.0, 0.75), look: [-1.45, 0.60, -1.30], fov: 44 }],
  [114.8, 'P', 'D1', 'P: Pip pulls Nico up, Nico pulls Teo up, both faces', { from: [-1.00, 0.85, 0.90], look: [-1.16, 0.60, -1.26], fov: 34 }],
  [118.0, 'G', 'D1', 'G: Teo and Ama walk in, the ring closes (r 0.46)', { from: polar(25, 3.2, 0.90), look: [-0.60, 0.70, -0.70], fov: 38 }],
  [120.0, 'H', 'D1h', 'H crane (gentler): quarter turn, look up at the blue butterfly, wave, rise; pitch 43 -> 50 deg, faces readable, full ring in frame at the end; fade 128.0-129.96', { from: [-0.60, 3.30, 2.20], to: [-0.60, 5.20, 3.20], look: [-0.60, 0.60, -0.70], fov: 38, fov2: 36, linear: true }],
];

// ---------- lines (song time -> lyric line index) ----------
const LINES = T.sections.flatMap((s) => s.lines || []);
const lineAt = (t) => { let k = 0; LINES.forEach((l, i) => { if (l.start <= t + 0.75) k = i; }); return k; };

// ---------- build the shots ----------
const ZOOM = new Set([2, 3, 5, 6, 12, 13, 15, 24, 28, 29]); // children close-ups (fov x0.72, faces stay in frame)
const shots = S.map(([t, fam, pre, title, x], k) => {
  const end = S[k + 1]?.[0] ?? T.duration; const D = end - t;
  const toy = { from: x.from, look: x.look, fov: Math.round((['G', 'GL', 'W2'].includes(fam) ? x.fov * 1.12 : x.fov) * (ZOOM.has(k) ? 0.72 : 1)), ...(x.to && { to: x.to }), ...(x.look2 && { look2: x.look2 }), ...(x.fov2 && { fov2: ['G', 'GL', 'W2'].includes(fam) ? Math.round(x.fov2 * 1.12) : x.fov2 }), ...(x.linear && { linear: true }) };
  const hq = { ao: AO[fam][0], aoR: AO[fam][1], env: !!x.env, ...(x.env && { envAt: x.env, envRate: 2 }), ...(x.shaft && { shaft: { pos: SUN_DIR, k: x.shaft, color: '#FFF8EC' } }) };
  const times = [t, ...RAMP_T.filter((q) => q > t + 0.05 && q < end - 0.05), end];
  const keys = times.map((q) => ({ t: r3(q - t), cine: cineOf(pre), grade: gradeOf(pre, q), hq }));
  const moving = new Set(keys.map((q) => JSON.stringify(q.grade))).size > 1;
  const li = lineAt(t);
  return { title: `${String(k + 1).padStart(2, '0')} ${fam} ${title}`, line_from: li, line_to: li, start_override: r3(t), end_override: r3(end),
    setting: { rose60: true }, actors: [], camera: { toy, dof: DOF[fam], transition: 'cut' },
    lighting: { preset: 'day', cine: cineOf(pre), grade: gradeOf(pre, t + D / 2), hq, ...(moving && { keys }) } };
});

// ---------- gates ----------
const bad = [], warn = [];
if (shots[0].start_override !== 0) bad.push('does not start at 0');
shots.forEach((s, i) => { const d = s.end_override - s.start_override; if (d < 1.95 - 1e-9) bad.push(`short shot ${s.title} ${d.toFixed(2)} s`); if (i && Math.abs(s.start_override - shots[i - 1].end_override) > 1e-6) bad.push(`${i ? (s.start_override > shots[i - 1].end_override ? 'gap' : 'overlap') : ''} before ${s.title}`); });
if (Math.abs(shots.at(-1).end_override - T.duration) > 1e-6) bad.push(`ends at ${shots.at(-1).end_override}, not ${T.duration}`);
const dist = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
const ang = (a, b, o) => { const u = a.map((v, i) => v - o[i]), w = b.map((v, i) => v - o[i]); const c = (u[0] * w[0] + u[1] * w[1] + u[2] * w[2]) / (Math.hypot(...u) * Math.hypot(...w)); return Math.acos(Math.max(-1, Math.min(1, c))) / D2R; };
const azim = (p) => Math.atan2(p[0] - C[0], p[2] - C[1]) / D2R;                       // lens azimuth about C (theta)
shots.forEach((s, i) => {
  const c = s.camera.toy; const d = s.end_override - s.start_override; const fam = S[i][1]; const n = i + 1;
  if (c.to && fam !== 'H') { const sp = dist(c.from, c.to) / d; if (sp > 0.6) warn.push(`${n} lens travel ${sp.toFixed(2)} m/s`); const arc = Math.abs(azim(c.to) - azim(c.from)); if (arc > 30.1 && c.to[1] === c.from[1] && dist(c.from, c.to) > 0.5) warn.push(`${n} orbit arc ${arc.toFixed(1)} deg > 30`); if (arc / d > 10) warn.push(`${n} orbit ${(arc / d).toFixed(1)} deg/s > 10`); }
  if (c.to && fam === 'H') { const v = (c.to[1] - c.from[1]) / d; if (Math.abs(v) > 0.5) warn.push(`${n} crane ${v.toFixed(2)} m/s`); }
  if (c.look2) { const pr = ang(c.look, c.look2, c.from) / d; if (pr > 8) warn.push(`${n} pan ${pr.toFixed(1)} deg/s`); }
  for (const p of [c.from, c.to].filter(Boolean)) { const hd = Math.hypot(p[0], p[2]); if (hd > 4.9 + 1e-6) warn.push(`${n} lens ${hd.toFixed(2)} m from the origin: closer than 0.6 m to the hedge ring (r 5.5)`); const pitch = Math.atan2(c.look[1] - p[1], Math.hypot(c.look[0] - p[0], c.look[2] - p[2])) / D2R; if (pitch < -80) warn.push(`${n} pitch ${pitch.toFixed(0)} deg beyond 80`); }
  if (fam === 'H') for (const [p, lk] of [[c.from, c.look], [c.to, c.look]]) { const pitch = Math.atan2(p[1] - lk[1], Math.hypot(lk[0] - p[0], lk[2] - p[2])) / D2R; if (pitch > 80) warn.push(`${n} crane pitch ${pitch.toFixed(0)} deg`); }
  if (i && dist(shots[i - 1].camera.toy.from, c.from) < 0.5 && S[i - 1][1] === fam) warn.push(`${n} repeats the lens of ${n - 1}`);
});
console.log(shots.length, 'shots, shortest', Math.min(...shots.map((s) => s.end_override - s.start_override)).toFixed(2), 's, longest', Math.max(...shots.map((s) => s.end_override - s.start_override)).toFixed(2), 's, mean', ((shots.at(-1).end_override) / shots.length).toFixed(2), 's, covers 0 to', shots.at(-1).end_override);
console.log('families', Object.entries(S.reduce((a, x) => ((a[x[1]] = (a[x[1]] || 0) + 1), a), {})).map(([k, v]) => k + v).join(' '));
let gaps = 0; shots.forEach((s, i) => { if (i && Math.abs(s.start_override - shots[i - 1].end_override) > 1e-6) gaps++; }); console.log('interval gaps/overlaps:', gaps);
if (warn.length) console.log('warnings:\n  ' + warn.join('\n  '));
if (bad.length) { console.error('GATE FAILED:\n  ' + bad.join('\n  ')); process.exit(1); }
console.log('gate ok: no gap, no overlap, none under 1.95 s, ends at the song end');
if (process.env.DRY) process.exit(0);

// ---------- store ----------
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
await call('PUT', `/api/episodes/${EP}/look`, { hq: LOOK_HQ });
for (const o of (await call('GET', `/api/episodes/${EP}`)).scene_shots || []) await call('DELETE', `/api/scene-shots/${o.id}`);
for (const s of shots) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); await call('PUT', `/api/scene-shots/${c.id}`, s); }
fs.writeFileSync(new URL('shots.json', import.meta.url), JSON.stringify(shots, null, 1));
const got = (await call('GET', `/api/episodes/${EP}`)).scene_shots;
console.log('stored', got.length, 'shots in episode', EP);
