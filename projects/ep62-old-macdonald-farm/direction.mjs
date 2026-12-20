// v2 REWORK 2026-12-18 (builder E): 48 shots (3 arrival, 4 ending lenses written from the v2 stage: gate/stall/bus/forecourt), lenses re-scanned against the v2 obstacles with the new gates (foreground clutter, cast in frame, backs to the lens, lens inside an obstacle). Backup: direction.mjs.bak-2026-12-18-v2-E
// Ep 62 "Old MacDonald Had a Farm" ("Gate to Gate") shot list. SHOTS builder (BUILD-CONTRACT.md). Story, marks, order: PLAN.md (wins);
// camera families, light presets P0-P10, render tier 2.7, shot-length limits, cut rules: PLAN-C; singer map: PLAN.md "Singer map" variant K (PLAN-B).
// Every shot: setting { farm62: true, farm62Move: 'lab' }, camera.toy, lighting { preset 'day', cine, grade, hq (+ keys when the light moves inside the shot) }.
//   DRY=1 node direction.mjs        print the table and run the gates (coverage, min length by energy, cut grid, framing, singers, named words), store nothing
//   TABLE=1 / DETAIL=1              table only / table plus the per-shot framing detail
//   JSON_ONLY=1 node direction.mjs  write shots.json and stop (no studio call)
//   node direction.mjs              replace EPISODE 62's shots through the studio API (:5199 by default, STUDIO_URL to change), write shots.json, read the count back
// Positions: shots/positions62.json = where everybody REALLY stands on the baked stage (node shots/positions62.mjs, 4 fps: hips, head top, face yaw,
// animal boxes and head points). Lenses are placed from it (helper `lens()`: centre of the named bodies at a sample time + a bearing relative to where they face),
// so the shots follow the real arrivals, not the PLAN marks. Re-dump after any performance change: a stale dump checks the lenses against old positions.
import fs from 'node:fs';
const B = process.env.STUDIO_URL || 'http://localhost:5199'; const EP = 62;
if (EP !== 62) throw new Error('this script writes episode 62 only');
const T = JSON.parse(fs.readFileSync(new URL('./music/timing.json', import.meta.url)));
const BEATS = JSON.parse(fs.readFileSync(new URL('./music/beats.json', import.meta.url)));
const DUR = T.duration; // 208.32
const r3 = (x) => Math.round(x * 1000) / 1000; const r2 = (x) => Math.round(x * 100) / 100;
const { sin, cos, atan2, hypot, PI, abs, max, min, tan, sqrt, floor } = Math; const D2R = PI / 180;
const POSF = new URL('./shots/positions62.json', import.meta.url);
if (!fs.existsSync(POSF)) throw new Error('run: node shots/positions62.mjs first');
const POSD = JSON.parse(fs.readFileSync(POSF, 'utf8'));
console.log('positions: baked stage dump', fs.statSync(POSF).mtime.toISOString().slice(0, 16), `(${POSD.frames.length} frames, ${POSD.fps} fps)`);

// ------------------------------------------------------------------ light: PLAN-C 2.6 presets P0-P10 as a pure function of song time (copied from Farm62Sky.PRESETS)
const SUN_COLOR = '#FFFDF8', SHAFT = '#FFFDF6';
const PRE = [
  ['P0', 0, 12.22, 1.8, 0.85, 1.0, [1.02, 1.08, 1.03, 0.14, 0.26, 0.86]], ['P1', 12.22, 37.34, 2.0, 0.90, 1.0, [1.03, 1.10, 1.04, 0.12, 0.24, 0.88]],
  ['P2', 37.96, 62.96, 2.1, 0.90, 1.1, [1.03, 1.12, 1.04, 0.12, 0.28, 0.84]], ['P3', 63.54, 88.58, 2.3, 0.82, 1.1, [1.03, 1.14, 1.07, 0.12, 0.22, 0.88]],
  ['P4', 88.58, 95.78, 2.3, 0.90, 1.0, [1.02, 1.08, 1.03, 0.14, 0.24, 0.88]], ['P5', 95.78, 120.62, 1.9, 1.0, 1.3, [1.03, 1.08, 1.02, 0.12, 0.30, 0.84]],
  ['P6', 121.12, 146.18, 2.2, 0.90, 1.1, [1.03, 1.12, 1.05, 0.10, 0.24, 0.88]], ['P7', 146.56, 171.96, 1.9, 1.05, 1.0, [1.04, 1.10, 1.02, 0.16, 0.30, 0.84]],
  ['P8', 172.56, 184.88, 2.1, 0.95, 1.1, [1.06, 1.14, 1.05, 0.10, 0.26, 0.86]], ['P9', 184.96, 198.88, 2.0, 0.95, 1.0, [1.04, 1.10, 1.02, 0.14, 0.28, 0.86]],
  ['P10', 198.88, 208.32, 1.5, 1.0, 0.9, [1.03, 1.06, 1.01, 0.18, 0.28, 0.86]],
].map(([id, t0, t1, key, hemi, rim, g]) => ({ id, t0, t1, key, hemi, rim, g }));
const ss = (x) => { const c = max(0, min(1, x)); return c * c * (3 - 2 * c); };
const upk = (t, t0, d) => ss((t - t0) / d);
function presetAt(t) { // blended over 0.8 s into each new section (never jumps at a cut); gaps belong to the next preset
  let i = 0; for (let k = 0; k < PRE.length; k++) if (t >= PRE[k].t0 - 0.6) i = k; const p = PRE[i], q = PRE[max(0, i - 1)]; const k = i === 0 ? 1 : ss((t - (p.t0 - 0.4)) / 0.8); const L = (a, b) => b + (a - b) * k;
  let key = L(p.key, q.key); if (p.id === 'P4') key = 2.3 - 0.8 * upk(t, 88.9, 1.7) * (1 - upk(t, 92.8, 1.7)); if (p.id === 'P9') key = L(2.0 - 0.3 * upk(t, 184.96, 3.0), q.key);
  let g = p.g.map((v, j) => L(v, q.g[j]));
  // small lifts (PLAN-C): +.02 exposure 113.78 (P5), peak 137.48-139.16 (+.02, P6), +.03 164.8-166.14 (P7), promise +.03 on the key 188.82-190.96 (P9)
  const win = (a, b, w = 0.5) => upk(t, a, w) * (1 - upk(t, b - w, w));
  g[0] += 0.02 * win(113.78, 117.0, 0.6) + 0.02 * win(137.48, 139.16, 0.6) + 0.03 * win(164.8, 166.14, 0.6) + 0.02 * win(188.82, 190.96, 0.6);
  if (t > 199) g[0] -= 0.05 * upk(t, 199.5, 8.5); // P10: 1.03 -> 0.98
  return { key: key + 0.03 * win(188.82, 190.96, 0.6) * 0, hemi: L(p.hemi, q.hemi), rim: L(p.rim, q.rim), g, id: p.id, p7: p.id === 'P7' };
}
const elevAt = (t) => { const E = [[0, 18], [12.22, 20], [37.34, 26], [37.96, 27], [62.96, 32], [63.54, 33], [88.58, 38], [95.78, 40], [120.62, 43], [121.12, 44], [146.18, 48], [146.56, 48], [171.96, 51], [172.56, 52]]; if (t <= 0) return 18; for (let i = 1; i < E.length; i++) if (t <= E[i][0]) { const [a, ea] = E[i - 1], [b, eb] = E[i]; return ea + (eb - ea) * (t - a) / (b - a); } return 52; };
const sunDir = (t) => { const e = elevAt(t) * D2R, a = (112 + 0.26 * min(max(t, 0), 172)) * D2R; return [sin(a) * cos(e), sin(e), -cos(a) * cos(e)]; }; // Farm62Sky.sunAt: unit vector from the scene TOWARD the sun
// breakpoints inside a shot where the light changes faster than linear between its ends
const LKEYS = [88.9, 90.6, 92.8, 94.5, 113.78, 115.5, 137.48, 139.16, 164.8, 166.14, 184.96, 188, 188.82, 190.96];
function lightAt(t, facesSun) {
  const P = presetAt(t); const hi = P.hemi + (facesSun ? 0.12 : 0); // lens toward the sun: a camera-side fill (PLAN-C: .8-.9 non-shadow fill) carried by the hemisphere
  const sky = P.p7 ? '#F0F4FF' : '#EEF3FF'; const gnd = P.p7 ? '#DCE6D4' : '#D8E3CF';
  return { cine: { hemi: { sky, ground: gnd, i: r3(hi) }, sun: { color: SUN_COLOR, i: r3(P.key), pos: sunDir(t).map(r3) }, rim: { color: '#EAF0FF', i: r3(P.rim) }, env: 0.5 }, grade: { exposure: r3(P.g[0]), sat: r3(P.g[1]), contrast: r3(P.g[2]), temp: 0, shadows: '#000000', highlights: '#ffffff', vignette: r3(P.g[3]), bloom: r3(P.g[4]), threshold: r3(P.g[5]) } };
}

// ------------------------------------------------------------------ songs facts: sections, energy, singers, cut grid
const LINES = T.sections.flatMap((s) => s.lines.map((l) => ({ ...l, sec: s.label })));
const SECS = [[0, 5.78, "intro", 3], [5.78, 12.22, "intro2", 4], [12.22, 37.96, 'V1', 3], [37.96, 63.54, 'V2', 4], [63.54, 88.58, 'V3', 5], [88.58, 95.78, 'break', 2.5], [95.78, 121.12, 'V4', 3.5], [121.12, 146.56, 'V5', 5], [146.56, 172.56, 'V6', 4.5], [172.56, 184.96, 'F1F2', 5], [184.96, 192.08, 'F3', 3], [192.08, 198.88, 'last', 2.5], [198.88, 208.33, 'outro', 1.5]];
const energyAt = (t) => (SECS.find(([a, b]) => t >= a && t < b) || SECS.at(-1))[3];
const minLen = (e) => (e >= 4.5 ? 2.7 : e >= 4 ? 2.9 : e >= 3 ? 4.3 : 5.8);
const FEAT = { V1: 'ama', V2: 'pip', V3: 'teo', V4: 'nico', V5: 'ama', V6: 'nico' }; // featured child per verse: sings that verse's animal lines (variant K)
const KIDS = ['ama', 'pip', 'teo', 'nico'];
const isChorus = (l) => /^Old MacDonald|^E-I-E-I-O|^Clap|^Happy animals|^Wave|^We'll/.test(l.text);
const sungAt = (t) => { const l = LINES.find((x) => t >= x.start - 0.05 && t <= x.end + 0.05); if (!l) return null; const v = l.sec.match(/Verse (\d)/); const sec = v ? 'V' + v[1] : null; const patter = sec && !/^Old MacDonald|^E-I-E-I-O/.test(l.text); return { line: l, who: patter ? [FEAT[sec]] : KIDS, patter }; };
const barPhase = 0.98, BAR = 1.6; // beats.json: first beat .18, beat .4 s, bar 1.6 s; "Old" at 12.22 is the bar start (0.98 + 7 bars = 12.18)
const CUTS = [...LINES.flatMap((l) => [l.start, l.end]), 0, DUR]; for (let k = 0; barPhase + k * BAR < DUR; k++) CUTS.push(barPhase + k * BAR);
const onGrid = (t) => CUTS.some((c) => abs(c - t) <= 0.06);

// ------------------------------------------------------------------ real positions (dump) and body model
const SHOTSET = POSD.frames; const FPS = POSD.fps; const PEOPLE = POSD.people; const ANIMALS = POSD.animals;
const HEADH = { macdonald: 0.25, ama: 0.2, pip: 0.18, teo: 0.17, nico: 0.19 }; // head height (m), for the face-size gate
const HEADR = { macdonald: 0.15, ama: 0.11, pip: 0.1, teo: 0.1, nico: 0.11 }; // head radius, for the head-behind-head gate
const WID = { macdonald: 0.26, ama: 0.17, pip: 0.16, teo: 0.16, nico: 0.17 };
const frameAt = (t) => { const x = max(0, min(SHOTSET.length - 2, t * FPS)); const i = floor(x); return [SHOTSET[i][1], SHOTSET[i + 1][1], x - i]; };
function where(n, t) {
  const [A, Bf, k] = frameAt(t); const a = A[n], b = Bf[n]; if (!a) return null; const L = (j) => a[j] + ((b ? b[j] : a[j]) - a[j]) * k;
  if (PEOPLE.includes(n)) { let dh = ((b[5] - a[5] + 540) % 360) - 180; const top = L(2); return { n, person: true, x: L(0), z: L(1), top, face: a[5] + dh * k, hip: [L(0), top * 0.53, L(1)], head: [L(0), top - HEADH[n] / 2, L(1)], feet: [L(0), 0.03 + max(0, L(4)), L(1)], rad: WID[n] }; }
  const top = L(2); const hd = a.length > 10 && b ? [L(8), L(9), L(10)] : [L(0), top * 0.8, L(1)]; const hh = max(0.06, top * 0.18);
  return { n, person: false, x: L(0), z: L(1), top, face: null, hip: [L(0), top * 0.5, L(1)], head: hd, headR: hh, feet: [L(0), 0.03, L(1)], rad: max(0.1, (a[5] - a[4]) / 2 * 0.8, (a[7] - a[6]) / 2 * 0.8), box: [L(4), L(5), L(6), L(7)] };
}
const groundY = (x, z) => { const d = hypot(x - 3.1, z + 3.3); if (d <= 1.1) return 1.1; if (d >= 3.4) return 0; return 1.1 * 0.5 * (1 + cos(PI * (d - 1.1) / 2.3)); }; // PLAN.md hill; the pond basin (-0.08) is only used for the lens floor
const inPond = (x, z) => ((x + 4.6) / 2.1) ** 2 + ((z - 1.3) / 1.4) ** 2 < 1.0; // v2 pond centre (-4.6,1.3)

// ------------------------------------------------------------------ occluders (obstacles dump + the three crowns), ray checks
const OB = POSD.obstacles.map((o) => ({ ...o, solid: !o.low, ...(/^sunflower/.test(o.name) && { r: 0.3 }) })); /* sunflower leaves reach 0.3 m from the stem */ const CROWN = [{ n: 'T1 crown', x: 3.4, z: -3.7, r: 1.7, y0: 3.0, y1: 5.4 }, { n: 'O1 crown', x: 9.8, z: -1.6, r: 3.0, y0: 2.6, y1: 7.2 }, { n: 'O2 crown', x: 12.9, z: 2.2, r: 2.5, y0: 2.4, y1: 6.4 }]; // v2 layout
function hitOb(o, p) { const [x, y, z] = p; if (o.r != null) return hypot(x - o.x, z - o.z) <= o.r && y >= 0 && y <= o.h; return x >= o.x0 && x <= o.x1 && z >= o.z0 && z <= o.z1 && y >= (o.y0 || 0) && y <= (o.y0 || 0) + o.h; }
const hitCrown = (c, p) => hypot(p[0] - c.x, p[2] - c.z) <= c.r && p[1] >= c.y0 && p[1] <= c.y1;
/** first solid occluder on the segment a -> b (not the last 6 %), or null. Low fences and pickets are rails (see-through), never a blocker for a head; they matter only below 0.7 m */
function blocked(a, b, skip = [], low = false) { const N = 80; for (let i = 2; i < N * 0.94; i++) { const u = i / N; const p = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; for (const o of OB) if (!skip.includes(o.name) && (o.solid || low) && hitOb(o, p)) return o.name; for (const c of CROWN) if (hitCrown(c, p)) return c.n; } return null; }

// ------------------------------------------------------------------ camera math (Farm62Stage.camera: same ease)
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; const nrm = (a) => { const l = hypot(...a); return a.map((v) => v / l); };
const lerp3 = (a, b, k) => a.map((v, i) => v + ((b || a)[i] - v) * k);
const ease = (u, lin) => (lin ? u : u * u * (3 - 2 * u) * 0.6 + u * 0.4);
function camAt(c, u) { const k = ease(u, c.linear); return { from: lerp3(c.from, c.to, k), look: lerp3(c.look, c.look2, k), fov: c.fov + ((c.fov2 || c.fov) - c.fov) * k }; }
function project(cam, p) { const f = nrm(sub(cam.look, cam.from)); const r = nrm(cross(f, [0, 1, 0])); const u = cross(r, f); const d = sub(p, cam.from); const z = dot(d, f); if (z <= 0.01) return null; const th = tan(cam.fov * D2R / 2); return { x: dot(d, r) / (z * th * 16 / 9), y: dot(d, u) / (z * th), z, dist: hypot(...d), th }; }
const inFrame = (q, m = 1) => q && abs(q.x) <= m && abs(q.y) <= m;

// ------------------------------------------------------------------ the lens helper: place a lens from the REAL positions
// spec { ts, focus: [names], face: [names for the bearing], b | off, d, y, ly, fov, shift: [dx, dz] (look target shift), at: [x, z] (centre override) }
const centre = (names, t) => { const bs = names.map((n) => where(n, t)).filter(Boolean); const x = bs.reduce((a, b) => a + b.x, 0) / bs.length, z = bs.reduce((a, b) => a + b.z, 0) / bs.length; const y = bs.reduce((a, b) => a + b.top * (b.person ? 0.62 : 0.6), 0) / bs.length; return { x, z, y }; };
const faceMean = (names, t) => { let sx = 0, sz = 0; for (const n of names) { const b = where(n, t); if (b?.person) { sx += sin(b.face * D2R); sz += cos(b.face * D2R); } } return atan2(sx, sz) / D2R; };
function pose(s, t, base = {}) {
  const o = { ...base, ...s }; const c = o.at ? { x: o.at[0], z: o.at[1], y: o.cy ?? 0.7 } : centre(o.focus, t); const fm = (o.b == null) ? faceMean(o.face || o.focus, t) : 0;
  const b = (o.b ?? fm + (o.off || 0)) * D2R; const from = [c.x + o.d * sin(b), o.y, c.z + o.d * cos(b)];
  const look = [c.x + (o.shift?.[0] || 0), o.ly ?? c.y, c.z + (o.shift?.[1] || 0)];
  return { from: from.map(r2), look: look.map(r2), fov: o.fov };
}
function lens(S) { // S.to = end pose overrides; S.lin
  const t1 = S.ts ?? (S.t0 + S.t1) / 2; const a = pose(S, t1);
  const x = { from: a.from, look: a.look, fov: a.fov };
  if (S.to) { const e = pose({ ...S.to, focus: S.to.focus || S.focus, face: S.to.face || S.face, at: S.to.at || (S.to.focus ? null : S.at) }, S.to.ts ?? S.t1 - 0.2, S); x.to = e.from; x.look2 = e.look; if (e.fov !== a.fov) x.fov2 = e.fov; if (S.lin) x.linear = true; }
  else if (S.look2 || S.from2) { x.to = S.from2 || a.from; x.look2 = S.look2 || a.look; if (S.fov2) x.fov2 = S.fov2; if (S.lin) x.linear = true; }
  if (S.from) x.from = S.from; if (S.look) x.look = S.look; // explicit overrides
  return x;
}

// ------------------------------------------------------------------ world points the lyric names (PLAN.md SET MAP)
const PT = { arch: [0, 2.2, 5.6], tuft: [-2.0, 0.2, 4.75], pond: [-4.6, 0.0, 1.3], dhDoor: [-5.32, 0.35, 0.02], ramp: [-5.05, 0.05, 0.25], mud: [-1.0, 0.08, -1.8], puddle: [0.55, 0.08, -0.05], hay: [-2.35, 0.35, -1.2], hill: [3.1, 1.0, -3.3],
  treeBase: [3.4, 1.1, -3.7], treeTop: [3.4, 5.2, -3.7], field: [8.0, 0.1, 1.4], oakBase: [9.8, 0.3, -1.6], oakTop: [9.8, 6.6, -1.6], garden: [3.8, 0.7, 4.5], gateGG: [2.4, 0.5, 3.95], kennel: [3.3, 0.4, 4.6], rail: [3.45, 0.62, 2.1], hat: [0, 2.2, 5.6] }; // v2 layout (V2-CONTRACT)
const sunPt = (t, from) => { const d = sunDir(t); return [from[0] + d[0] * 60, from[1] + d[1] * 60, from[2] + d[2] * 60]; };

// ------------------------------------------------------------------ the shot list
// spec: { t0, fam, title, focus, face?, ts, b | off, d, y, ly, fov, to?, lin?, shift?, see: [people with head in frame], full: [people full body], an: [animals whose head must be in frame], need: [world points],
//         far (size exempt), close (subject within 1.5 m allowed), profileOk, backOk (faces), env (live probe: pond), shaft: [k] / [k0,k1], dof }
const ALL5 = ['macdonald', 'ama', 'pip', 'teo', 'nico']; const K4 = ['ama', 'pip', 'teo', 'nico'];
const FD = { WI: { y: 1.15, d: 5.5, fov: 42, dof: 0.3 }, TR: { y: 0.85, d: 3.3, fov: 36, dof: 0.8 }, CL: { y: 0.8, d: 1.5, fov: 32, dof: 1.2 }, RX: { y: 0.8, d: 2.2, fov: 33, dof: 1.1 }, RV: { y: 0.8, d: 3.0, fov: 34, dof: 0.9 }, AE: { y: 0.5, d: 1.5, fov: 32, dof: 1.0 }, CP: { y: 0.82, d: 3.4, fov: 36, dof: 0.7 }, TY: { y: 0.7, d: 1.8, fov: 31, dof: 1.3 }, GW: { y: 1.1, d: 4.5, fov: 40, dof: 0.4 }, CR: { y: 0.9, d: 5, fov: 38, dof: 'off' }, DA: { y: 0.9, d: 2.5, fov: 33, dof: 1.3 } };
const SH = [
  { t0: 0, fam: 'WI', title: 'arrival: the minibus settles, Granny waves, the children at the windows (Pip waves, Teo hops, Ama points, Nico peeks); MacDonald walks to the sliding door and slides it open (2.7-3.5); lane west of the bus', focus: ALL5, ts: 2, from: [-1.8, 1.3, 3.0], look: [0.9, 1.1, 7.0], fov: 46, see: ['ama', 'pip', 'teo', 'nico'], far: true },
  { t0: 5.78, fam: 'RX', title: 'Pip jumps off the side of the ramp (5.9), Teo toddles down it (6.4), the stepped turn; from the east of the ramp', focus: ALL5, ts: 7.4, from: [2.4, 1.3, 3.2], look: [0.7, 0.8, 6.8], fov: 44, see: ['pip', 'teo'], far: true },
  { t0: 8.98, fam: 'TR', title: 'the children walk through the gate toward a lens inside the yard looking south: Ama and Nico hand in hand, Teo picks the maple leaf, MacDonald walks ahead', focus: ALL5, ts: 10.6, from: [1.0, 1.0, 2.2], look: [0.5, 0.9, 6.2], fov: 42, see: K4, far: true },
  { t0: 12.22, fam: 'WI', title: '"Old MacDonald had a farm": the hat lift on "Old" (12.22), the arm sweep, the E-I-E-I-O letters pop over the group (16.14-17.72)', focus: ALL5, ts: 15, off: 0, d: 6.0, y: 1.15, ly: 1.5, fov: 42, see: K4, need: ['arch'] },
  { t0: 19.04, fam: 'RV', title: '"cows" (19.58) rise in a locked frame, the calf crops "grass" (21.48); the children walk in; Ama crouch-picks the tuft and holds it out flat (22.6-25.4)', focus: ['daisy', 'calf', 'ama', 'pip'], face: ['ama', 'pip'], ts: 22, off: 0, d: 4.5, y: 0.8, fov: 33, see: ['ama'], an: ['daisy', 'calf'], need: ['tuft'] },
  { t0: 25.50, fam: 'CL', title: 'Daisy moos (25.50) and takes the tuft, the second moo (27.34), "sun" (28.46): the white sun disc in the top corner, the cows walk round (28.9), Teo copies with a tiny circle', focus: ['ama', 'daisy', 'teo'], face: ['ama'], ts: 28, off: 40, d: 2.8, y: 0.75, fov: 34, see: ['ama'], an: ['daisy'], need: ['sun'], shaft: [0.2], close: true },
  { t0: 32.20, fam: 'TR', title: 'walk to the pond: follow-the-leader, Ama pats Biscuit (32.2-33.4), hat tips', focus: K4, ts: 35, off: 0, d: 3.4, y: 0.85, fov: 36, to: { ts: 37.7 }, lin: true, see: K4 },
  { t0: 37.96, fam: 'RX', title: 'across the pond to the east bank: the children settle into an arc', focus: ALL5, ts: 39.5, off: 0, d: 4.5, y: 0.9, fov: 38, see: ['ama', 'pip', 'teo', 'nico'], env: [-4.6, 0.0, 1.3] },
  { t0: 41.68, fam: 'RV', title: 'the duck-house door slides up (41.2), the family waddles down the ramp, one per syllable, and plops into the water on "O" (43.28)', focus: ['mama', 'd1', 'd2', 'd3', 'pip'], face: ['pip'], ts: 43, b: 40, d: 3.6, y: 0.6, fov: 34, see: ['pip'], an: ['mama'], need: ['dhDoor', 'ramp'], env: [-4.6, 0.0, 1.3] },
  { t0: 44.70, fam: 'AE', title: '"ducks" (45.36) "pond" (47.10): water-level lens, the ducklings swim toward the lens behind Mama, the pond whole', focus: ['mama', 'd1', 'd2', 'd3'], ts: 46, b: 100, d: 3.4, y: 0.28, ly: 0.2, fov: 40, an: ['mama', 'd1'], need: ['pond'], env: [-4.6, 0.0, 1.3], far: true },
  { t0: 48.12, fam: 'RX', title: 'across the pond: Pip flaps her elbows on each syllable of the E-I-E-I-O and the others copy; Mama quacks (50.48) and again (52.92)', focus: ['pip', 'teo', 'nico', 'ama', 'mama'], face: ['pip', 'teo', 'nico', 'ama'], ts: 51, off: 0, d: 5.0, y: 0.7, fov: 34, see: ['pip'], an: ['mama'], env: [-4.6, 0.0, 1.3] },
  { t0: 53.78, fam: 'RX', title: 'flapping wings and splashing round (54.30): the splash spatters Biscuit (54.7-56.1), he shakes, everybody laughs; the ducks and children sway together', focus: ['pip', 'biscuit', 'macdonald'], face: ['pip'], ts: 55.5, off: 0, d: 3.4, y: 0.85, fov: 36, see: ['pip'], an: ['biscuit'], env: [-4.6, 0.0, 1.3] },
  { t0: 57.82, fam: 'TR', title: 'the duck-waddle walk to the sty, Pip waddling at the front', focus: ['pip', 'nico', 'ama', 'teo'], face: K4, ts: 59, off: 0, d: 3.4, y: 0.85, fov: 36, to: { ts: 63.2 }, lin: true, see: ['pip'] },
  { t0: 63.54, fam: 'RX', title: 'inside the pen looking south at the opening: the snouts peek out of the hut', focus: ['rosie', 'dot', 'teo', 'pip'], face: ['teo', 'pip'], ts: 65, off: 0, d: 3.2, y: 0.7, fov: 36, see: ['teo'], an: ['rosie'] },
  { t0: 67.36, fam: 'RV', title: 'the piglets trot out on E-I-E-I and plop into the mud on "O" (68.92)', focus: ['rosie', 'dot', 'teo', 'pip', 'ama'], face: ['teo', 'pip'], ts: 68.5, off: 0, d: 5.0, y: 0.6, fov: 36, see: ['teo', 'pip'], an: ['rosie', 'dot'], need: ['mud'] },
  { t0: 70.32, fam: 'AE', title: '"mud" (72.70): the piglets roll, legs up, mud-level lens; Teo behind at the opening', focus: ['rosie', 'dot', 'teo'], face: ['teo'], ts: 72, off: 0, d: 2.6, y: 0.3, ly: 0.3, fov: 36, see: ['teo'], an: ['rosie'], need: ['mud'] },
  { t0: 73.72, fam: 'CP', title: 'Teo spots his puddle; his stomps on "oink" (75.92, 78.10) in the yellow boots; "puddles" (77.64)', focus: ['teo', 'rosie', 'dot'], face: ['teo'], ts: 76, off: 0, d: 3.0, y: 0.7, fov: 34, full: ['teo'], an: ['rosie'], need: ['puddle'] },
  { t0: 78.10, fam: 'RV', title: '"hay" (79.3): the piglets flop into the hay, then wiggle their curly tails (79.88-81.58); Teo and the children wiggle too', focus: ['rosie', 'dot', 'teo', 'pip'], face: ['teo', 'pip'], ts: 80, off: 0, d: 3.4, y: 0.7, fov: 36, see: ['teo'], an: ['rosie'], need: ['hay'] },
  { t0: 81.68, fam: 'CP', title: 'comic full body: MacDonald belly-laughs (83.4), points up the hill (84.6), the muddy boots in frame', focus: ALL5, ts: 83.5, off: 0, d: 3.6, y: 0.8, fov: 38, see: K4, full: ['teo'] },
  { t0: 85.78, fam: 'TR', title: 'they set off up the hill path (85.6)', focus: K4, ts: 87.5, off: 0, d: 3.2, y: 0.8, fov: 36, see: K4 },
  { t0: 88.98, fam: 'TR', title: 'break: one held climbing shot: the children climb toward the lens and the farm opens behind them', focus: K4, ts: 92, off: 0, d: 3.4, y: 0.8, fov: 38, to: { ts: 95.2, d: 3.4 }, lin: true, see: K4 },
  { t0: 95.78, fam: 'WI', title: 'the hilltop: quiet looking round, Nico sits on the rock; the sheep stand up on the E-I-E-I-O (99.4-100.88)', focus: [...K4, 'snowy', 'puff', 'cloud'], face: K4, ts: 98, off: 0, d: 4.5, y: 1.0, fov: 40, see: ['ama', 'pip', 'teo', 'nico'] },
  { t0: 101.56, fam: 'RV', title: '"Fluffy" (101.56-102.94) rises over the crest: the ewe whole, lambs on "sheep" (102.94), the small jump (103.46), "hill" (104.74)', focus: ['snowy', 'puff', 'cloud', 'nico', 'ama'], face: ['nico', 'ama'], ts: 103.5, off: 0, d: 4.0, y: 0.6, fov: 38, see: ['nico'], an: ['snowy'], need: ['hill'] },
  { t0: 106.58, fam: 'AE', title: 'Puff hops to Nico; she baas (108.34), Snowy baas (110.20); the whole tree on "tree" (111.22)', focus: ['puff', 'nico', 'snowy'], face: ['nico'], ts: 109, off: 0, d: 2.6, y: 0.5, fov: 34, see: ['nico'], an: ['puff'], need: ['treeBase', 'treeTop'], far: true },
  { t0: 111.74, fam: 'TY', title: 'the tender touch: Nico strokes Puff (112.0-115.0), "happy as can be"', focus: ['nico', 'puff'], face: ['nico'], ts: 113.5, off: 20, d: 1.8, y: 0.55, fov: 31, see: ['nico'], an: ['puff'], close: true },
  { t0: 116.18, fam: 'GW', title: 'the breeze rises (MacDonald points east); they start down the east side', focus: ALL5, ts: 118.5, off: 0, d: 5, y: 1.1, fov: 40, see: K4, far: true },
  { t0: 121.12, fam: 'TR', title: 'down the slope to the paddock fence', focus: K4, ts: 122.5, off: 0, d: 3.4, y: 0.85, fov: 36, see: K4 },
  { t0: 124.18, see: ['ama'], fam: 'RV', title: 'the foals burst out from behind the big oak (124.92)', focus: ['ginger', 'pebble', 'ama'], face: ['ama'], ts: 125.5, b: -60, d: 6, y: 0.8, fov: 40, an: ['ginger'], far: true, dof: 0.25, bigAn: true },
  { t0: 127.26, fam: 'CP', title: '"horses" (128.54) canter along the fence; Biscuit runs alongside; the camera tracks at foal height', focus: ['ginger', 'pebble', 'biscuit'], ts: 129, b: 20, d: 6, y: 0.8, fov: 38, an: ['ginger'], far: true, bigAn: true },
  { t0: 130.58, fam: 'CP', title: 'the children at the fence, arms up on "O" (132.92)', focus: K4, ts: 132, off: 0, d: 3.4, y: 0.85, fov: 36, see: K4 },
  { t0: 133.78, fam: 'AE', title: '"neigh" (133.92, 135.74): the foal tosses its head, Ama beside; the gust (136.86)', focus: ['ginger', 'ama'], face: ['ama'], ts: 135, off: 0, d: 3.0, y: 0.9, fov: 42, see: ['ama'], an: ['ginger'], far: true, dof: 0.25 },
  { t0: 137.48, fam: 'CR', title: 'the one crane: "Running through the fields of green" (138.84), "shady trees" (139.94)', focus: ['ama', 'pip', 'teo', 'nico', 'macdonald', 'ginger', 'pebble'], face: K4, ts: 138, off: 0, d: 5.5, y: 0.9, fov: 38, lin: true, see: ['ama'], need: ['field', 'oakBase', 'oakTop'], far: true, strictBack: true },
  { t0: 141.00, fam: 'TY', title: 'Ginger lowers her head over the rail; Teo and Pip pat her nose (141.0-144.0)', focus: ['ginger', 'teo', 'pip'], face: ['teo', 'pip'], ts: 142.5, off: 0, d: 2.2, y: 0.7, fov: 31, see: ['teo', 'pip'], an: ['ginger'], close: true },
  { t0: 146.56, fam: 'TR', title: 'home to the garden: Patch asleep in the kennel doorway far behind', focus: K4, ts: 148, off: 0, d: 3.4, y: 0.85, fov: 36, see: K4 },
  { t0: 149.78, fam: 'RV', title: 'Patch wakes (150.56), steps out of the kennel with his legs visible and trots to the garden gate', focus: ['patch', 'nico', 'ama'], face: ['nico', 'ama'], ts: 151, off: 0, d: 4, y: 0.6, fov: 36, an: ['patch'], see: ['nico'] },
  { t0: 152.70, fam: 'AE', title: '"puppies" (154.16): the nose touch across the gate; tails wag on "wag" (154.82)', focus: ['patch', 'biscuit', 'nico'], face: ['nico'], ts: 154, off: 0, d: 2.2, y: 0.35, fov: 34, an: ['patch', 'biscuit'], see: ['nico'] },
  { t0: 156.18, fam: 'CP', title: 'play-bows; the children crouch to dog level; Pip picks up the red ball (158.6)', focus: ['pip', 'nico', 'teo', 'ama', 'patch', 'biscuit'], face: K4, ts: 157.8, off: 0, d: 3.4, y: 0.8, fov: 38, see: K4 },
  { t0: 159.52, fam: 'CP', title: '"garden" (160.82) "gate" (162.44): Patch barks (159.5), Biscuit barks (161.3)', focus: ['patch', 'biscuit', 'nico'], face: ['nico'], ts: 161, off: 0, d: 4.0, y: 0.8, fov: 38, an: ['patch', 'biscuit'], see: ['nico'], need: ['garden', 'gateGG'] },
  { t0: 163.02, fam: 'TR', title: 'Pip rolls the ball; the dogs chase it and the children follow at a walk', focus: ['pip', 'nico', 'teo', 'ama', 'patch', 'biscuit'], face: K4, ts: 164.5, off: 0, d: 4.0, y: 0.8, fov: 38, see: ['nico'] },
  { t0: 166.56, partial: ['pip'], fam: 'GW', title: 'E-I-E-I-O line one: everyone gathers into one arc facing the lens; Patch lies on the ball, Biscuit sits', focus: ALL5, ts: 168.2, off: 0, d: 4.6, y: 1.1, fov: 40, see: K4 },
  { t0: 169.8, fam: 'CP', title: 'E-I-E-I-O (169.8): the whole arc bounces toward the clap, MacDonald in the middle', focus: ALL5, ts: 171.2, off: 0, d: 3.6, y: 0.9, fov: 38, see: K4 },
  { t0: 172.56, fam: 'DA', title: '"Clap your hands and sing along": dead-on, the children clap to the lens', focus: ALL5, ts: 174, off: 0, d: 2.6, y: 0.9, fov: 33, see: [...K4, 'macdonald'] },
  { t0: 176.04, fam: 'CP', title: 'E-I-E-I-O: the arc bounces and claps, full figures', focus: ALL5, ts: 177.5, off: 0, d: 3.6, y: 0.85, fov: 38, see: K4, full: K4 },
  { t0: 179.28, fam: 'GW', title: '"animals everywhere": the whole farm opens behind the group (rise)', focus: ALL5, ts: 181, off: 0, d: 7, y: 3.2, ly: 0.8, fov: 46, lin: true, see: K4, far: true },
  { t0: 183.38, fam: 'GW', title: 'out through the gate to the ice-cream stall queue; the children turn and wave goodbye to all our friends (185.4-188.2), MacDonald beside them; lens in the yard looking south through the gate', focus: ALL5, ts: 186, off: 0, d: 4.5, y: 1.0, fov: 40, see: K4, far: true },
  { t0: 188.52, fam: 'DA', title: 'THE PROMISE: MacDonald crouches at (-1.0,6.0), Nico hugs him (188.8-190.9); the first cone (Teo, 191.4)', focus: ['macdonald', 'nico', 'ama', 'teo'], face: ['nico', 'ama', 'teo'], ts: 190.5, from: [-3.0, 1.1, 8.4], look: [-0.3, 0.95, 6.3], fov: 26, see: ['macdonald', 'nico'], far: true },
  { t0: 192.98, fam: 'CP', title: 'cones to Pip (192.9), Nico (194.4), Ama (195.9) at the handover point (-0.75,6.25); the E-I-E-I-O letters glow behind (195.36-198.16)', focus: ALL5, ts: 195.5, off: 0, d: 4.5, y: 1.0, fov: 36, see: K4, far: true },
  { t0: 198.88, fam: 'GW', title: 'outro: the children board the ramp with their cones (196-204), Biscuit last, the ramp folds, MacDonald slides the door shut (205.3), the bus rolls away (206.6), MacDonald and Patch wave, fade', focus: ALL5, ts: 203, from: [-1.5, 1.2, 4.0], look: [0.8, 1.1, 7.0], fov: 38, far: true },
];

// the tuned lens numbers (from SCAN runs against the real positions); the spec above states the intent, this table the numbers
const LENS = {
  12.22: { b: -120, d: 10.45, y: 2 },
  19.04: { b: -150, d: 5.2, y: 1.1, fov: 33 },
  25.5: { from: [-1.6, 1.15, 1.9], look: [-3.0, 1.0, 4.3], fov: 36 },
  32.2: { b: -165, d: 6.0, y: 1.9 },
  48.12: { b: -105, d: 7.0, y: 1.6, fov: 24 },
  53.78: { b: -100, d: 6.0, y: 1.4 },
  57.82: { b: -165, d: 2.38, y: 0.8 },
  70.32: { b: 75, d: 3.58, y: 1.5, fov: 40 },
  106.58: { b: 120, d: 11.31, y: 2, fov: 52, ly: 2.4 },
  127.26: { b: 150, d: 7.26, y: 0.8 },
  141: { b: 15, d: 7.16, y: 0.8 },
  152.7: { b: 45, d: 3.66, y: 1.5 },
  159.52: { b: -75, d: 2.72, y: 0.8, fov: 40 },
  176.04: { from: [0.2, 0.9, 6.7], look: [0.0, 0.85, 4.6], fov: 46 },
  67.36: { b: 165, d: 4.68, y: 1.1 },
  37.96: { b: -120, d: 6.0, y: 1.5, fov: 34 },
  41.68: { b: -90, d: 7.0, y: 1.1 },
  44.7: { b: -90, d: 4.44, y: 0.8 },
  63.54: { b: 150, d: 6.09, y: 2 },
  73.72: { b: 225, d: 6.48, y: 2, fov: 23 },
  78.1: { b: 225, d: 3.85, y: 1.5, fov: 30 },
  81.68: { b: 165, d: 3.32, y: 1.1 },
  85.78: { b: 45, d: 4.93, y: 2 },
  88.98: { b: 105, d: 3.75, y: 1.5 },
  95.78: { b: 120, d: 8.91, y: 2 },
  101.56: { b: 105, d: 3.78, y: 1.5 },
  111.74: { b: 120, d: 4.82, y: 1.5 },
  116.18: { b: 45, d: 4.5, y: 1.0 },
  121.12: { b: 135, d: 6.24, y: 1.5 },
  124.18: { from: [7.5, 1.2, -1.4], look: [5.0, 0.9, 2.0], fov: 46 },
  130.58: { b: 60, d: 1.87, y: 1.1 },
  133.78: { from: [6.0, 1.2, -1.3], look: [3.5, 0.95, 2.2], fov: 40 },
  137.48: { from: [11.2, 2.2, -0.8], look: [4.5, 0.9, 1.9], fov: 38, from2: [11.5, 3.6, -0.8], look2: [4.0, 1.0, 1.9], fov2: 44 },
  146.56: { b: 45, d: 7.33, y: 1.5 },
  149.78: { b: 105, d: 7.29, y: 0.8 },
  156.18: { b: 60, d: 2.57, y: 1.1 },
  163.02: { b: 30, d: 2.38, y: 1.1 },
  166.56: { from: [0.2, 1.2, 6.7], look: [0.45, 0.9, 4.5], fov: 48 },
  172.56: { from: [-0.35, 1.05, 6.7], look: [0.1, 0.95, 4.6], fov: 32 },
  179.28: { from: [4.2, 1.4, 6.6], look: [0.0, 1.0, 5.3], fov: 48, from2: [4.0, 2.8, 6.6], look2: [0.0, 1.1, 5.4] },
  169.8: { from: [0.45, 1.0, 6.7], look: [0.45, 0.9, 4.5], fov: 52 },
  183.38: { from: [0.0, 1.2, 3.0], look: [0.0, 1.0, 6.3], fov: 40 },
  188.52: { from: [2.7, 1.1, 6.45], look: [-0.6, 0.95, 5.95], fov: 30 }, // draft-5 (user): the cone handover is seen from the side (east, street level), not from behind the children
  192.98: { from: [3.4, 1.15, 6.5], look: [-0.1, 1.0, 6.0], fov: 32 },
  198.88: { from: [2.2, 1.25, 3.4], look: [0.9, 1.1, 7.0], fov: 38, from2: [2.6, 1.4, 3.0], look2: [1.2, 1.1, 7.0] },
};
for (const [k, o] of Object.entries(LENS)) { const sp = SH.find((x) => Math.abs(x.t0 - +k) < 0.01); if (!sp) throw new Error('LENS has no shot at ' + k); Object.assign(sp, o); if (o.b !== undefined) delete sp.off; }
// draft-6 (user: a few shots show the animals from the front): the camera is orbited round its look point (<= 45 deg) so each animal near the lens is seen from the side / three-quarter view; measured with scratchpad orbit.mjs (animal heading vs lens bearing, 50-130 deg)
const LENS2 = {"25.5":{"from":[-2.27,1.15,1.62],"look":[-3,1,4.3],"fov":36},"32.2":{"from":[-4.84,1.9,-1.91],"look":[-1.84,0.53,3.29],"fov":36,"from2":[-4.91,1.9,-2.36],"look2":[-1.91,0.52,2.83],"lin":true},"41.68":{"from":[-9.89,1.1,-2.16],"look":[-3.83,0.39,1.34],"fov":34},"67.36":{"from":[1.56,1.1,-4.66],"look":[-0.78,0.41,-0.61],"fov":36},"70.32":{"from":[2.71,1.5,-2.73],"look":[-0.39,0.3,-0.94],"fov":40},"73.72":{"from":[-3.06,2,-6.19],"look":[0.19,0.32,-0.58],"fov":23},"78.1":{"from":[-4.02,1.5,-1.29],"look":[-0.3,0.34,-0.29],"fov":30},"85.78":{"from":[4.66,2,0.4],"look":[-0.28,0.53,0.4],"fov":36},"95.78":{"from":[6.29,2,-8.14],"look":[1.83,0.63,-0.42],"fov":40},"101.56":{"from":[4.17,1.5,-4.01],"look":[2.27,0.71,-0.74],"fov":38},"111.74":{"from":[5.66,1.5,-4.08],"look":[2.26,0.7,-0.67],"fov":31},"137.48":{"from":[8.95,2.2,-3.79],"look":[4.5,0.9,1.9],"fov":38,"from2":[9.15,3.6,-4.19],"look2":[4,1,1.9],"fov2":44,"lin":true},"149.78":{"from":[8.61,0.8,7.52],"look":[2.3,0.47,3.88],"fov":36},"159.52":{"from":[1.7,1.1,6.35],"look":[1.4,0.55,4.2],"fov":40},"179.28":{"from":[4.39,1.4,5.47],"look":[0,1,5.3],"fov":48,"from2":[4.17,2.8,5.52],"look2":[0,1.1,5.4],"lin":true}};
for (const [k, o] of Object.entries(LENS2)) { const sp = SH.find((x) => Math.abs(x.t0 - +k) < 0.01); if (!sp) throw new Error('LENS2 has no shot at ' + k); Object.assign(sp, o); if (o.b !== undefined) delete sp.off; }

// LENS3 (19 Dec 2026, Opus camera review): clear lenses, kids and animals straight / 3-4 front; applied after LENS2
const LENS3 = {"0":{"from":[-0.9,1.3,4.2],"look":[0.95,1.1,7.3],"fov":40},"141":{"from":[1.9,1.6,6.37],"look":[1.75,0.7,3.6],"fov":34},"25.5":{"from":[-2.1,1.6,1.5],"look":[-2.45,1.05,4.25],"fov":36},"37.96":{"from":[-7.2,1.6,0.6],"look":[-1.72,0.59,2.52],"fov":34},"41.68":{"from":[-3.5,0.95,0.3],"look":[-5.15,0.32,0.2],"fov":38},"44.7":{"from":[-4.9,0.5,2.25],"look":[-5.1,0.2,0.3],"fov":40},"48.12":{"from":[-8.6,1.3,1.6],"look":[-2.6,0.5,1.9],"fov":24},"63.54":{"from":[-0.75,1,-1.25],"look":[-2,0.3,-2.9],"fov":40},"67.36":{"from":[1.9,1.6,-0.6],"look":[-1.6,0.35,-0.9],"fov":40},"70.32":{"from":[1.15,1.4,-3.3],"look":[-0.75,0.3,-1.35],"fov":36},"73.72":{"from":[0.6,0.9,3],"look":[0.42,0.45,0],"fov":30},"95.78":{"from":[1.2,1.9,-3.3],"look":[1.55,0.75,0],"fov":42},"101.56":{"from":[-0.2,2,-2.9],"look":[1.75,0.95,-0.6],"fov":44},"106.58":{"from":[1.2,0.8,-1],"look":[1.75,0.5,0.3],"fov":42},"116.18":{"from":[4.1,1.4,2.3],"look":[1.6,0.8,2.21],"fov":36},"146.56":{"from":[3.2,1.4,6.3],"look":[2.47,0.6,3.6],"fov":42},"149.78":{"from":[1.6,1.35,6.37],"look":[2.95,0.35,4.85],"fov":36},"152.7":{"from":[2.2,1.2,6.2],"look":[1.9,0.5,4],"fov":40},"156.18":{"from":[2.1,1.3,6.35],"look":[1.6,0.5,4.2],"fov":38},"159.52":{"from":[3,1,6.32],"look":[1.6,0.55,4.2],"fov":40},"163.02":{"from":[-1.6,1.1,3.7],"look":[1.2,0.55,4],"fov":38},"166.56":{"from":[0,1.2,6.37],"look":[0,0.9,4.6],"fov":46},"169.8":{"from":[0,0.85,6.37],"look":[0,0.85,4.6],"fov":44},"176.04":{"from":[0,0.85,6.37],"look":[0,0.8,4.7],"fov":48},"183.38":{"from":[3.6,2.1,6.6],"look":[-0.5,0.8,5.9],"fov":32},"188.52":{"from":[3.3,1.35,6.3],"look":[-0.3,0.85,6.1],"fov":34},"127.26":{"from":[7.2,1,-0.9],"look":[9.8,0.85,2.2],"from2":[5.8,1,-0.9],"look2":[5,0.85,2.2],"fov":38,"lin":true},"133.78":{"from":[4.1,1.1,0.9],"look":[9.6,0.95,1.5],"from2":[4.1,1.1,0.9],"look2":[5.6,0.95,2.2],"fov":38,"lin":true},"179.28":{"from":[3.2,1.2,6.3],"look":[0.2,0.85,5.9],"from2":[3.2,2.3,6.3],"look2":[-0.8,1.3,2],"fov":46,"lin":true}};
for (const [k, o] of Object.entries(LENS3)) { const sp = SH.find((x) => Math.abs(x.t0 - +k) < 0.01); if (!sp) throw new Error('LENS3 has no shot at ' + k); for (const d of ['from2', 'look2', 'fov2', 'lin', 'to']) delete sp[d]; Object.assign(sp, o); if (sp.off !== undefined) delete sp.off; }
// OVR='3:{"b":-125,"d":6.2};4:{...}' tries spec changes without editing this file (design aid)
if (process.env.OVR) for (const part of process.env.OVR.split(';')) { const m = part.match(/^(\d+):(.*)$/); if (m) { const sp = SH[+m[1] - 1]; if (sp) { const o = JSON.parse(m[2]); if (o.off === undefined && o.b !== undefined) o.off = 0; Object.assign(sp, o); if (o.b === undefined && o.off !== undefined) delete sp.b; } } }
// ------------------------------------------------------------------ build the shots
const AO = { TY: [0.30, 0.15], DA: [0.30, 0.15], CL: [0.30, 0.15], CP: [0.55, 0.30], AE: [0.55, 0.30], WI: [0.40, 0.60], GW: [0.40, 0.60], CR: [0.40, 0.60], TR: [0.45, 0.35], RX: [0.45, 0.35], RV: [0.45, 0.35] };
const MUDHAY = (t0, t1) => (t0 >= 63.54 && t1 <= 88.58) ? [0.55, 0.35] : null; // PLAN-C 2.7: mud and hay shots .55 / .35
const shots = SH.map((s, k) => {
  const t0 = s.t0, t1 = SH[k + 1]?.t0 ?? DUR; s.t1 = t1; const D = t1 - t0; const F = FD[s.fam]; const o = { ...F, ...s, d: s.d ?? F.d, y: s.y ?? F.y, fov: s.fov ?? F.fov };
  o.t0 = t0; o.t1 = t1; const toy = lens({ ...o }); s.toy = toy; s.D = D;
  const mid = camAt(toy, 0.5); const sd = sunDir((t0 + t1) / 2); const lookDir = nrm(sub(mid.look, mid.from)); const facesSun = dot(nrm([lookDir[0], 0, lookDir[2]]), nrm([sd[0], 0, sd[2]])) > 0.35; s.facesSun = facesSun;
  const [ao, aoR] = MUDHAY(t0, t1) && ['AE', 'RV', 'CP'].includes(s.fam) ? MUDHAY(t0, t1) : AO[s.fam];
  const sunAtMid = sunPt((t0 + t1) / 2, mid.from); const q = project(mid, sunAtMid); const sunVisible = q && abs(q.x) < 1.4 && q.y > -0.4 && q.y < 1.6;
  const shaftK = s.shaft && sunVisible ? s.shaft : null; if (s.shaft && !sunVisible) s.noShaftWhy = 'sun not in view';
  const hq = (u) => ({ ss: 2, samples: 8, shadow: 4096, ao, aoR, aniso: 16, env: !!s.env, ...(s.env && { envAt: [s.env[0], s.env[1] + 0.05, s.env[2]], envRate: (t0 + u * D) > 54.3 && (t0 + u * D) < 56.2 ? 4 : 2 }), ...(shaftK && { shaft: { pos: sunPt(t0 + u * D, camAt(toy, u).from).map(r2), k: shaftK[0], color: SHAFT } }) });
  const times = [t0, ...LKEYS.filter((q2) => q2 > t0 + 0.2 && q2 < t1 - 0.2), t1];
  const keys = times.map((q2) => ({ t: r3(q2 - t0), ...lightAt(q2, facesSun), hq: hq((q2 - t0) / D) }));
  const moving = keys.length > 2;
  const base = lightAt((t0 + t1) / 2, facesSun); const mono = (th, ph) => ({ cine: th.cine, grade: th.grade });
  const li = LINES.findIndex((l) => l.start >= t0 - 0.05); const lineAt = (t) => { let kk = 0; LINES.forEach((l, i) => { if (l.start <= t + 0.75) kk = i; }); return kk; };
  return { title: `${String(k + 1).padStart(2, '0')} ${s.fam} ${s.title}`, line_from: lineAt(t0), line_to: lineAt(t0), start_override: r3(t0), end_override: r3(t1), setting: { farm62: true, farm62Move: 'lab' }, actors: [], camera: { toy, dof: o.dof, transition: 'cut' }, lighting: { preset: 'day', ...mono(base), hq: hq(0.5), ...(moving && { keys }) } };
  void li;
});

// ------------------------------------------------------------------ gates
const bad = [], warn = [], rows = [], LEAD = []; let SOFT = []; const FACES = [];
if (shots[0].start_override !== 0) bad.push('does not start at 0');
SH.forEach((s, i) => {
  const D = s.t1 - s.t0; const e = min(energyAt(s.t0 + 0.01), energyAt((s.t0 + s.t1) / 2)); if (D < minLen(e) - 1e-9) bad.push(`short shot ${i + 1} (${s.t0}) ${D.toFixed(2)} s < ${minLen(e)} (energy ${e})`);
  if (i && !onGrid(s.t0)) bad.push(`cut at ${s.t0} is not on a line start, line end or bar start`);
  if (i && abs(s.t0 - SH[i - 1].t1) > 1e-6) bad.push(`gap before shot ${i + 1}`);
});
if (abs(shots.at(-1).end_override - DUR) > 1e-6) bad.push(`ends at ${shots.at(-1).end_override}, not ${DUR}`);
for (const s of shots) { const g = s.lighting.grade; const all = [g, ...(s.lighting.keys || []).map((k) => k.grade)]; if (all.some((q) => q.temp !== 0)) bad.push('grade temp not 0'); for (const c of [s.lighting.cine.sun.color, s.lighting.cine.hemi.sky, s.lighting.cine.hemi.ground, s.lighting.cine.rim.color]) { const v = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); if (max(...v) - min(...v) > 0x24) bad.push(`light colour ${c} not near-white in ${s.title.slice(0, 30)}`); } if (s.lighting.hq.shaft && s.lighting.hq.shaft.color !== SHAFT) bad.push('shaft colour'); }

const SAMPLES = [0.05, 0.25, 0.5, 0.75, 0.95]; const anchors = [];
// the words the lyric names: [time, label, bodies | points]; a body is in frame by its head, a point by itself
const WORDS = [[19.58, 'cows', ['daisy', 'calf']], [21.48, 'grass', ['calf']], [28.46, 'sun', [], ['sun']], [45.36, 'ducks', ['mama']], [47.10, 'pond', [], ['pond']], [72.70, 'mud', ['rosie'], ['mud']], [77.64, 'puddles', [], ['puddle']], [79.30, 'hay', [], ['hay']],
  [102.94, 'sheep', ['snowy']], [104.74, 'hill', [], ['hill']], [109.66, 'meadow', ['puff'], []], [111.22, 'tree', [], ['treeBase', 'treeTop']], [128.54, 'horses', ['ginger']], [138.84, 'fields of green', [], ['field']], [139.94, 'shady trees', [], ['oakBase', 'oakTop']], [154.16, 'puppies', ['patch', 'biscuit']], [160.82, 'garden', [], ['garden']], [162.44, 'gate', [], ['gateGG']]];
const SOUND = [[25.50, 'daisy'], [27.34, 'daisy'], [50.48, 'mama'], [52.92, 'mama'], [75.92, 'rosie'], [78.10, 'rosie'], [108.34, 'puff'], [110.20, 'snowy'], [133.92, 'ginger'], [135.74, 'ginger'], [159.52, 'patch'], [161.30, 'biscuit']];
const pointOf = (nm, t, cam) => (nm === 'sun' ? sunPt(t, cam.from) : PT[nm]);
const shotAt = (t) => { const i = SH.findIndex((s) => t >= s.t0 && t < s.t1); return i; };
const camFor = (i, t) => { const s = SH[i]; return camAt(s.toy, (t - s.t0) / (s.t1 - s.t0)); };
const lensOf = (i) => SH[i].toy;
function gateShot(s, i, commit = true) {
  const D = s.t1 - s.t0; const c = s.toy; const id = String(i + 1).padStart(2, '0'); const notes = []; const fac = []; let sizeMin = 9; const fam = s.fam;
  const named = new Set([...(s.see || []), ...(s.full || []), ...(s.an || [])]); const focusSet = new Set(s.focus || []);
  // camera speeds (PLAN-C 2.0) and pitch
  if (c.to) { const sp = hypot(...sub(c.to, c.from)) / D; const rise = abs(c.to[1] - c.from[1]) / D; const e = energyAt(s.t0 + 0.01); const lim = fam === 'CR' ? 0.45 : fam === 'GW' && s.t0 > 179 ? 0.5 : (e >= 5 ? 0.8 : e >= 4 ? 0.6 : e >= 3 ? 0.45 : 0.3) * (fam === 'TR' ? 1 : 1);
    if (sp > lim + 1e-9) notes.push(`camera ${sp.toFixed(2)} m/s over ${lim}`); void rise; }
  if (c.look2) { const a0 = nrm(sub(c.look, c.from)), a1 = nrm(sub(c.look2, c.to || c.from)); const deg = Math.acos(max(-1, min(1, dot(a0, a1)))) / D2R / D; const e = energyAt(s.t0 + 0.01); if (deg > (e >= 5 ? 8 : e >= 4 ? 6 : 5) + 1e-9) notes.push(`pan ${deg.toFixed(1)} deg/s`); }
  for (const u of [0, 0.5, 1]) { const cam = camAt(c, u); const pitch = abs(atan2(cam.look[1] - cam.from[1], hypot(cam.look[0] - cam.from[0], cam.look[2] - cam.from[2])) / D2R); if (pitch > (fam === 'CR' ? 25 : 20) + 1e-9 && !s.far) notes.push(`pitch ${pitch.toFixed(0)} deg`); const fl = inPond(cam.from[0], cam.from[2]) ? 0.04 : groundY(cam.from[0], cam.from[2]) + (groundY(cam.from[0], cam.from[2]) > 0.02 ? 1.0 : 0.6); if (cam.from[1] < fl && !s.lowOk) notes.push(`lens ${cam.from[1]} below ${fl.toFixed(2)}`); }
  const samples = SAMPLES.map((u) => ({ u, tt: s.t0 + D * u, cam: camAt(c, u) })); const chorusOff = {}; const BK = {};
  for (const { u, tt, cam } of samples) {
    const bodies = [...PEOPLE, ...ANIMALS].map((n) => where(n, tt)).filter(Boolean);
    for (const o of OB) if (hitOb(o, cam.from) || (o.r == null && cam.from[0] >= o.x0 - 0.25 && cam.from[0] <= o.x1 + 0.25 && cam.from[2] >= o.z0 - 0.25 && cam.from[2] <= o.z1 + 0.25 && cam.from[1] <= (o.y0 || 0) + o.h + 0.05 && o.h > 1.0)) { notes.push(`lens inside/against ${o.name} at ${tt.toFixed(1)}`); break; }
    // 1.5 m rule: nothing within 1.5 m of the lens inside the view, except the named subject of a close shot (CL, TY, AE)
    for (const b of bodies) for (const [nm, p] of [['head', b.head], ['hip', b.hip], ['feet', b.feet]]) { const q = project(cam, p); if (q && q.dist < 1.5 && inFrame(q, 1.0) && !(s.close && (named.has(b.n) || focusSet.has(b.n)))) { notes.push(`${b.n} ${q.dist.toFixed(2)} m from the lens at ${tt.toFixed(1)}`); break; } }
    for (const b of bodies) if (hypot(b.x - cam.from[0], b.z - cam.from[2]) < 1.0 && !(s.close && (named.has(b.n) || focusSet.has(b.n)))) { notes.push(`lens stands within 1 m of ${b.n} at ${tt.toFixed(1)}`); break; }
    for (const b of bodies) { const R = { daisy: 1.4, calf: 0.9, mama: 0.3, ginger: 0.8, pebble: 0.8 }[b.n]; if (R && (s.t0 < 40 || b.n === 'ginger' || b.n === 'pebble') && hypot(b.x - cam.from[0], b.z - cam.from[2]) < R + (b.n === 'daisy' || b.n === 'calf' ? 1.6 : 1.5)) { notes.push(`lens ${hypot(b.x - cam.from[0], b.z - cam.from[2]).toFixed(1)} m from ${b.n} (body radius ${R}) at ${tt.toFixed(1)}`); break; } }
    if (u === 0.5 && s.t0 >= 32) for (let a = 90; a <= 270; a += 20) { const rx = -4.6 + 2.3 * Math.cos(a * D2R), rz = 1.3 + 1.8 * Math.sin(a * D2R); if (hypot(cam.from[0] - rx, cam.from[2] - rz) < 2.5) { notes.push('lens within 2.5 m of the west-bank reeds'); break; } }
    for (const ob of OB.filter((o2) => o2.x0 !== undefined && o2.h < 1.6 && !/^fenceSP/.test(o2.name))) { if (cam.from[1] > ob.h + 0.8) continue; const px = min(max(cam.from[0], ob.x0), ob.x1), pz = min(max(cam.from[2], ob.z0), ob.z1); const dd2 = hypot(px - cam.from[0], pz - cam.from[2]); const lim2 = /^fenceCM/.test(ob.name) ? 2.4 : 1.2; if (dd2 < lim2) { const q = project(cam, [px, ob.h / 2, pz]); if (q && inFrame(q, 1.3)) { notes.push(`rail/picket ${ob.name} ${dd2.toFixed(1)} m from the lens at ${tt.toFixed(1)}`); break; } } }
    for (const [tx, tz, tr] of [[9.8, -1.6, 0.38], [12.9, 2.2, 0.33], [3.4, -3.7, 0.24]]) if (hypot(cam.from[0] - tx, cam.from[2] - tz) - tr < 2.5) { notes.push(`lens within 2.5 m of a tree trunk at ${tt.toFixed(1)}`); break; }
    for (const [tx, tz] of [[9.8, -1.6], [12.9, 2.2]]) { const q = project(cam, [tx, 1.2, tz]); if (q && abs(q.x) < 0.8 && q.dist < 9) { notes.push(`oak trunk in frame (${q.dist.toFixed(1)} m) at ${tt.toFixed(1)}`); break; } }
    if (s.bigAn) for (const n of s.an || []) { const b = where(n, tt); if (!b) continue; const q = project(cam, b.head); const fr = 1.1 / (2 * q.z * q.th); if (fr < 0.15) notes.push(`${n} only ${(fr * 100).toFixed(0)}% of frame height at ${tt.toFixed(1)}`); }
    // foreground clutter (v2): a set object between 0 and 5 m from the lens that fills more than 30 % of the frame height (hut roof, stall awning, gate post across the faces)
    if (u === 0.5 && !s.far) for (const ob of OB) { if (ob.low && /^(fence|picket|gateLeaf)/.test(ob.name)) continue; if (/^F\d+$/.test(ob.name) || /^(sunflower|house|chapel|barn|silo|windpump|MR|BR|OB|WL|BL)/.test(ob.name)) continue; const cx = ob.r != null ? ob.x : (ob.x0 + ob.x1) / 2, cz = ob.r != null ? ob.z : (ob.z0 + ob.z1) / 2; const rad = ob.r != null ? ob.r : hypot(ob.x1 - ob.x0, ob.z1 - ob.z0) / 2; const q = project(cam, [cx, ob.h / 2, cz]); if (!q || !inFrame(q, 1.0) || q.dist - rad > 5) continue; const fr = ob.h / (2 * max(0.3, q.dist - rad * 0.5) * q.th); if (fr > 0.22) { notes.push(`foreground ${ob.name} ${(fr * 100).toFixed(0)}% of the frame height`); break; } }
    // v2 facing + cast rule: every child within 6 m of the subject is in the picture (head in frame) and none is seen from behind (> 120 deg off the lens)
    { const cc = centre(s.focus || KIDS, tt); for (const n of KIDS) { const b = where(n, tt); if (!b || hypot(b.x - cc.x, b.z - cc.z) > 6) continue; const inF = inFrame(project(cam, b.head), 0.97); if (!inF) { if (!(s.partial || []).includes(n)) (s._miss ||= {})[tt] = [...((s._miss || {})[tt] || []), n]; continue; } const tl = atan2(cam.from[0] - b.x, cam.from[2] - b.z) / D2R; const dd = abs(((tl - b.face + 540) % 360) - 180); if (dd > 120 && !(s.backOk || []).includes(n)) (s._back ||= {})[tt] = [...((s._back || {})[tt] || []), n + ' ' + dd.toFixed(0)]; } }
    // set objects within 1.5 m of the lens inside the view
    if (u === 0.5) for (const ob of [...OB.filter((o2) => o2.solid), ...CROWN.map((cc) => ({ name: cc.n, x: cc.x, z: cc.z, r: cc.r, h: cc.y1, y0: cc.y0 }))]) { const cx = ob.r != null ? ob.x : (ob.x0 + ob.x1) / 2, cz = ob.r != null ? ob.z : (ob.z0 + ob.z1) / 2; const rad = ob.r != null ? ob.r : hypot(ob.x1 - ob.x0, ob.z1 - ob.z0) / 2; const cy = (ob.y0 || 0) + ob.h / 2; const q = project(cam, [cx, cy, cz]); if (!q) continue; if (q.dist - rad < 1.5 && inFrame(q, 1.05)) notes.push(`near ${ob.name} ${(q.dist - rad).toFixed(2)} m`); }
    // named people: head in frame, face, size
    for (const n of (s.focus || []).filter((q) => PEOPLE.includes(q) && !(s.see || []).includes(q) && !(s.full || []).includes(q) && !(s.backOk || []).includes(q))) { const b = where(n, tt); if (!b || !inFrame(project(cam, b.head), 1.0)) continue; const tl = atan2(cam.from[0] - b.x, cam.from[2] - b.z) / D2R; const dd = abs(((tl - b.face + 540) % 360) - 180); if (dd > 110) (BK[tt] ||= []).push(n + ' ' + dd.toFixed(0)); }
    for (const n of new Set([...(s.see || []), ...(s.full || [])])) {
      const b = where(n, tt); const qm = project(cam, b.head); const full = (s.full || []).includes(n);
      if (!inFrame(qm, 0.97)) { notes.push(`${n} head out of frame at ${tt.toFixed(1)}`); continue; }
      if (full) { const qh = project(cam, [b.x, b.top, b.z]), qf = project(cam, b.feet); if (!inFrame(qf, 0.99) || !inFrame(qh, 1.0)) notes.push(`${n} not full-body at ${tt.toFixed(1)}`); else sizeMin = min(sizeMin, (qh.y - qf.y) / 2); }
      const th = qm.th; const fh = HEADH[n] / (2 * qm.z * th); // head height as a share of the frame height
      sizeMin = min(sizeMin, 9);
      if (u === 0.5) fac.push(`${n}:${(fh * 100).toFixed(0)}%`);
      if (abs(qm.x) > 0.97 || abs(qm.y) > 0.97) notes.push(`${n} head at the edge at ${tt.toFixed(1)}`);
      // singers: on a sung line the heard singers in this picture face the lens within 75 deg (PLAN-C 2.2; STORY-03)
      const sg = sungAt(tt); if (sg && sg.who.includes(n)) { const toLens = atan2(cam.from[0] - b.x, cam.from[2] - b.z) / D2R; const dh = abs(((toLens - b.face + 540) % 360) - 180); const lim = (s.backOk || []).includes(n) ? 181 : (s.profileOk || []).includes(n) ? 100 : 75;
        if (u === 0.5) fac.push(`${n}:${dh.toFixed(0)}°`);
        if (dh > lim && !s.far) { if (sg.patter) notes.push(`${n} (featured) sings ${dh.toFixed(0)} deg off the lens at ${tt.toFixed(1)}`); else (chorusOff[tt] ||= []).push(`${n} ${dh.toFixed(0)}`); }
        const need = fam === 'WI' || fam === 'GW' || fam === 'CR' ? 0.06 : 0.08; if (sg.patter && !s.far && fh < need) { if (fh < need * 0.72) notes.push(`${n} face ${(fh * 100).toFixed(1)}% < ${(need * 72).toFixed(1)}% at ${tt.toFixed(1)}`); else { SOFT.push(1); if (commit) FACES.push(`shot ${id} ${n} ${(fh * 100).toFixed(1)}% at ${tt.toFixed(1)}`); } } }
      if (!(s.backOk || []).includes(n)) { const tl = atan2(cam.from[0] - b.x, cam.from[2] - b.z) / D2R; const dd = abs(((tl - b.face + 540) % 360) - 180); if (dd > 110) (BK[tt] ||= []).push(n + ' ' + dd.toFixed(0)); }
      // the head on the line to the lens: another person or animal in front of it
      if (u === 0.5 && !s.far) for (const m of bodies) { if (m.n === n) continue; if (m.person && hypot(m.x - b.x, m.z - b.z) < 0.25) { if (commit) LEAD.push(`${n} and ${m.n} stand ${hypot(m.x - b.x, m.z - b.z).toFixed(2)} m apart at ${tt.toFixed(1)} (shot ${id}): heads overlap from any lens`); continue; } const d = sub(b.head, cam.from); const k = ((m.x - cam.from[0]) * d[0] + (m.z - cam.from[2]) * d[2]) / (d[0] * d[0] + d[2] * d[2]); if (k <= 0.03 || k >= 0.97) continue; const yy = cam.from[1] + d[1] * k; const off = hypot(cam.from[0] + d[0] * k - m.x, cam.from[2] + d[2] * k - m.z); const rr = m.person ? m.rad * 1.0 : m.rad; if (yy <= m.top * 0.97 && off < rr) notes.push(`${n} head behind ${m.n} at ${tt.toFixed(1)}`); }
      const by = blocked(cam.from, b.head, [], true); if (by && !s.far) notes.push(`${n} head behind ${by} at ${tt.toFixed(1)}`);
    }
    for (const n of s.an || []) { const b = where(n, tt); if (!b) { notes.push(`${n} not in the scene at ${tt.toFixed(1)}`); continue; } const qm = project(cam, b.head); if (!inFrame(qm, 0.97)) notes.push(`${n} head out of frame at ${tt.toFixed(1)}`); else if (u === 0.5) { const by = blocked(cam.from, b.head, [], true); if (by) notes.push(`${n} head behind ${by}`); const fh = (b.headR * 2) / (2 * qm.z * qm.th); fac.push(`${n}:${(fh * 100).toFixed(0)}%`); } }
    // head behind head among everybody whose head is in frame (CAM-03)
    if (u === 0.5 && !s.far) { const vis = bodies.filter((b) => b.person).map((b) => { const q = project(cam, b.head); return q && inFrame(q, 1.0) ? { n: b.n, q, r: HEADR[b.n] / (q.z * q.th) } : null; }).filter(Boolean);
      for (let a = 0; a < vis.length; a++) for (let b2 = a + 1; b2 < vis.length; b2++) { const A = vis[a], Bq = vis[b2]; const wa = where(A.n, tt), wb = where(Bq.n, tt); if (hypot(wa.x - wb.x, wa.z - wb.z) < 0.25) continue; const d = hypot((A.q.x - Bq.q.x) * 16 / 9, A.q.y - Bq.q.y); if (d < (A.r + Bq.r) * 0.7) { const [near, far] = A.q.z < Bq.q.z ? [A, Bq] : [Bq, A]; notes.push(`${far.n}'s head behind ${near.n}'s (${(d / (A.r + Bq.r)).toFixed(2)})`); } } }
    if (u === 0.5) for (const nm of s.need || []) { const q = project(cam, pointOf(nm, tt, cam)); if (!inFrame(q, 0.97)) notes.push(`${nm} not in frame`); }
  }
  for (const [tt, arr] of Object.entries(BK)) if (arr.length >= 2 || (s.strictBack && arr.length)) notes.push(`from behind at ${(+tt).toFixed(1)}: ${arr.join(', ')} deg off the lens`);
  if (s._miss) { for (const [tt, arr] of Object.entries(s._miss)) notes.push(`not in frame at ${(+tt).toFixed(1)}: ${arr.join(', ')}`); s._miss = null; }
  if (s._back) { for (const [tt, arr] of Object.entries(s._back)) notes.push(`back to the lens at ${(+tt).toFixed(1)}: ${arr.join(', ')}`); s._back = null; }
  for (const [tt, arr] of Object.entries(chorusOff)) { const vis = KIDS.filter((n) => inFrame(project(camFor(i, +tt), where(n, +tt).head), 0.97)).length; if (arr.length >= 3 || (arr.length >= 2 && vis <= 2)) notes.push(`chorus: ${arr.join(', ')} deg off the lens at ${(+tt).toFixed(1)}`); else { SOFT.push(arr.length); if (commit) LEAD.push(`shot ${id} @${(+tt).toFixed(1)}: ${arr.join(', ')} deg off the lens while singing the chorus (of ${vis} children in frame): performance/facing, not lens`); } }
  // sung lines inside the shot: at least two children in the picture on the choruses (the heard singers), the featured child on the animal lines
  for (const l of LINES) { if (l.end < s.t0 + 0.5 || l.start > s.t1 - 0.5) continue; const tt = max(l.start, s.t0) * 0.5 + min(l.end, s.t1) * 0.5; const cam = camFor(i, tt); const sg = sungAt(tt); if (!sg) continue; const inF = sg.who.filter((n) => inFrame(project(cam, where(n, tt).head), 0.97)); if (sg.patter ? inF.length < 1 : inF.length < 2) notes.push(`"${l.text.slice(0, 22)}": heard singer(s) not in frame at ${tt.toFixed(1)} (${inF.join(',') || 'none'})`); }
  // the lyric's pictures on their words
  for (const [w, lab, bs, ps] of WORDS) { if (w < s.t0 || w >= s.t1) continue; const cam = camFor(i, w); for (const n of bs || []) { const b = where(n, w); const q = b && project(cam, b.head); if (!inFrame(q, 0.97) || q.y < -0.55) notes.push(`word "${lab}" ${w}: ${n} not framed above the caption zone`); } for (const p of ps || []) { const q = project(cam, pointOf(p, w, cam)); if (!inFrame(q, 0.97) || q.y < -0.55) notes.push(`word "${lab}" ${w}: ${p} not framed above the caption zone`); } if (lab === 'tree') { const a = project(cam, PT.treeBase), bq = project(cam, PT.treeTop); if (a && bq && !(abs(a.y) < 0.97 && abs(bq.y) < 0.97)) notes.push('tree not whole'); } }
  for (const [w, n] of SOUND) { if (w < s.t0 || w >= s.t1) continue; const cam = camFor(i, w); const b = where(n, w); const q = b && project(cam, b.head); if (!inFrame(q, 0.97)) notes.push(`sound ${w}: ${n} head not in frame`); else { const by = blocked(cam.from, b.head, [], true); if (by) notes.push(`sound ${w}: ${n} head behind ${by}`); } }
  // the promise 188.52-190.96 and its hug hold: MacDonald and the children only
  if (s.t1 > 188.52 && s.t0 < 191.7) for (const tt of [188.6, 189.5, 190.5, 191.4, 191.7]) { if (tt < s.t0 || tt > s.t1) continue; const cam = camFor(i, tt); for (const n of ANIMALS) { const b = where(n, tt); if (!b) continue; for (const p of [b.head, b.hip, b.feet, [b.x, b.top, b.z]]) { const q = project(cam, p); if (q && inFrame(q, 1.02)) { notes.push(`PROMISE: ${n} in frame at ${tt}`); break; } } } }
  // cast on screen early: the opening shot has all five at 1.0 s and in the first 3 s
  if (i === 0) for (const n of ALL5) { for (const tt of [1.0, 2.5]) { const q = project(camFor(0, tt), where(n, tt).head); if (!inFrame(q, 1.0)) notes.push(`${n} not on screen at ${tt}`); } }
  // lens anchors: not reused within 20 s; consecutive shots differ in 2 of family, height, side
  for (const a of anchors) if (a.i !== i && s.t0 - a.t < 20 && s.t0 - a.t > 0 && hypot(...sub(a.from, c.from)) < 0.8) notes.push(`lens repeats shot ${a.id} (${(s.t0 - a.t).toFixed(1)} s ago)`);
  if (commit) anchors.push({ id, t: s.t0, from: c.from, i });
  if (i) { const pf = SH[i - 1]; const pc = pf.toy; const ch = (pf.fam !== fam) + (abs(pc.from[1] - c.from[1]) > 0.25) + (hypot(pc.from[0] - c.from[0], pc.from[2] - c.from[2]) > 1.0); if (ch < 2) notes.push(`only ${ch} change(s) from shot ${i}`); }
  // an interaction held 3 s and a reveal with its animal whole: reported, not gated
  if (!commit) return notes;
  rows.push({ id, t: s.t0.toFixed(2), end: s.t1.toFixed(2), D: D.toFixed(2), fam, e: min(energyAt(s.t0 + 0.01), energyAt((s.t0 + s.t1) / 2)), fac: fac.join(' '), notes, title: s.title, y: c.from[1] });
  if (notes.length) warn.push(`${id} ${fam} ${s.t0.toFixed(2)}-${s.t1.toFixed(2)}: ${notes.join('; ')}`);
}
SH.forEach((s, i) => gateShot(s, i, true));
// SCAN=3,4 (shot numbers): sweep the bearing / distance / height of a shot and list the least-noted lenses (a design aid, nothing stored)
if (process.env.SCAN) for (const id of process.env.SCAN.split(',').map(Number)) {
  const i = id - 1, s = SH[i]; const F = FD[s.fam]; const keep = s.toy; const res = []; const ys = process.env.YS ? process.env.YS.split(',').map(Number) : [s.y ?? F.y, (s.y ?? F.y) + 0.25, max(0.3, (s.y ?? F.y) - 0.25)];
  const bs = process.env.BS ? process.env.BS.split(',').map(Number) : []; if (!bs.length) for (let b = -180; b < 180; b += 15) bs.push(b);
  for (const b of bs) for (const dm of (process.env.DM ? process.env.DM.split(",").map(Number) : [0.7, 0.85, 1, 1.2, 1.45])) for (const y of ys) { const o = { ...F, ...s, b, off: 0, d: (s.d ?? F.d) * dm, y, fov: s.fov ?? F.fov }; delete o.from; delete o.look; s.toy = lens(o); SOFT = []; const nn = gateShot(s, i, false); res.push({ b, d: r2(o.d), y, n: nn.length + SOFT.reduce((a, v) => a + 0.3 * v, 0), nn }); }
  s.toy = keep; const d0 = s.d ?? F.d, y0 = s.y ?? F.y; res.forEach((r) => { r.c = r.n + 0.04 * abs(r.d - d0) / d0 + 0.03 * abs(r.y - y0); }); res.sort((p, q) => p.c - q.c); console.log('SCAN shot', id, s.fam, 'current notes', gateShot(s, i, false).length);
  if (process.env.SUGGEST) console.log(`  ${s.t0}: { b: ${res[0].b}, d: ${res[0].d}, y: ${r2(res[0].y)} }, // ${r2(res[0].n)} ${res[0].nn.slice(0, 2).join(' | ').slice(0, 120)}`); else for (const r of res.slice(0, 6)) console.log('  b', r.b, 'd', r.d, 'y', r.y, '->', r2(r.n), r.nn.slice(0, 4).join(' | ').slice(0, 260));
}
const n = shots.length; const lens2 = SH.map((s) => s.D);
console.log('ep 62 direction:', n, 'shots, shortest', min(...lens2).toFixed(2), 's, longest', max(...lens2).toFixed(2), 's, mean', (DUR / n).toFixed(2), 's, covers', shots[0].start_override, '-', shots.at(-1).end_override);
console.log('families', Object.entries(SH.reduce((a, x) => ((a[x.fam] = (a[x.fam] || 0) + 1), a), {})).map(([k, v]) => k + v).join(' '), '| pond probes', SH.filter((x) => x.env).length, '| shafts', shots.filter((x) => x.lighting.hq.shaft || (x.lighting.keys || []).some((k) => k.hq.shaft)).length, '| no-shaft', SH.filter((x) => x.noShaftWhy).map((x) => SH.indexOf(x) + 1).join(','));
if (process.env.DRY || process.env.TABLE) {
  console.log('\n id  start   end     dur  fam  e   y    sung faces / sizes                           title');
  for (const r of rows) console.log(`${r.id} ${r.t.padStart(6)} ${r.end.padStart(6)} ${r.D.padStart(5)}  ${r.fam.padEnd(3)} ${String(r.e).padEnd(3)} ${String(r.y).padStart(4)}  ${r.fac.padEnd(60).slice(0, 60)} ${r.title.slice(0, 60)}`);
}
if (process.env.DETAIL) SH.forEach((s, i) => { const c = s.toy; console.log(String(i + 1).padStart(2, '0'), s.fam, JSON.stringify({ from: c.from, look: c.look, fov: c.fov, ...(c.to && { to: c.to, look2: c.look2 }) })); });
const ONLY = process.env.ONLY ? process.env.ONLY.split(',').map((x) => x.padStart(2, '0')) : null;
if (warn.length) console.log('\nframing notes:\n  ' + warn.filter((w) => !ONLY || ONLY.includes(w.slice(0, 2))).join('\n  '));
if (LEAD.length) console.log('\nfor the lead (performance / set facts the lenses cannot fix):\n  ' + [...new Set(LEAD)].join('\n  '));
if (bad.length) { console.error('\nGATE FAILED:\n  ' + bad.join('\n  ')); process.exit(1); }
console.log('\ngate ok: 0-' + DUR + ' covered, no gap, min length by energy, cuts on lines/bars, light near-white, temp 0');
if (process.env.DRY) process.exit(0);
if (process.env.JSON_ONLY) { fs.writeFileSync(new URL('shots.json', import.meta.url), JSON.stringify(shots, null, 1)); console.log('wrote shots.json only:', shots.length, 'shots'); process.exit(0); }
if (warn.length && !process.env.FORCE) { console.error('framing notes remain: refusing to store (FORCE=1 to store anyway)'); process.exit(2); }

// ------------------------------------------------------------------ write: EPISODE 62 ONLY
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const ep = await call('GET', `/api/episodes/${EP}`); if (ep.id !== 62) throw new Error(`refusing: got episode ${ep.id}`);
for (const o of ep.scene_shots || []) { if (o.episode_id !== 62) throw new Error(`refusing to delete shot ${o.id} of episode ${o.episode_id}`); await call('DELETE', `/api/scene-shots/${o.id}`); }
for (const s of shots) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); if (c.episode_id != null && c.episode_id !== 62) throw new Error('created in the wrong episode'); await call('PUT', `/api/scene-shots/${c.id}`, s); }
fs.writeFileSync(new URL('shots.json', import.meta.url), JSON.stringify(shots, null, 1));
const got = (await call('GET', `/api/episodes/${EP}`)).scene_shots;
console.log('stored', got.length, 'shots in episode', EP, '| first', got[0]?.title?.slice(0, 40), '| last ends', got.at(-1)?.end_override, '| setting', JSON.stringify(got[0]?.setting));
