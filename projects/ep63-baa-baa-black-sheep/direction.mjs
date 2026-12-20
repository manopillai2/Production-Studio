// Ep 63 "Baa Baa Black Sheep" ("Six Little Hats") shot list. SHOTS builder (BUILD-CONTRACT.md). Story, marks: PLAN.md (wins); camera families, light script, render tier: PLAN-C;
// the 51 shots and their rulings: SHOTS-INDEX.md + SHOTS-S1..S5.md (real positions of the baked stage win over the PLAN marks). Template: ep 62 direction.mjs (copied, never edited).
// Every shot: setting { sheep63: true, sheep63Move: 'lab' }, camera.toy, lighting { preset 'day', cine, grade, hq (+ keys when the light moves inside the shot) }.
//   DRY=1 node direction.mjs        print the table and run the gates (coverage, min length, cut grid, framing, singers, named words), store nothing
//   TABLE=1 / DETAIL=1              table only / table plus the per-shot lens numbers
//   JSON_ONLY=1 node direction.mjs  write shots.json and stop (no studio call)
//   node direction.mjs              replace EPISODE 63's shots through the studio API (:5198 by default, STUDIO_URL to change), write shots.json, read the count back
// Positions: shots/positions63.json = where everybody REALLY stands on the baked stage (node shots/positions63.mjs, 4 fps: hips, head centre, face yaw, animal boxes and head points).
// Re-dump after any performance change: a stale dump checks the lenses against old positions. Light = Sheep63Sky.js (the same pure functions of song time the stage uses).
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
const B = process.env.STUDIO_URL || 'http://localhost:5198'; const EP = 63;
if (EP !== 63) throw new Error('this script writes episode 63 only');
const HERE = path.dirname(fileURLToPath(import.meta.url));
const SKY = await import(pathToFileURL(path.join(HERE, '../../client/src/engine/Sheep63Sky.js')).href);
const DATA = JSON.parse(fs.readFileSync(new URL('../../client/src/engine/sheep63-data.json', import.meta.url)));
const BEATS = JSON.parse(fs.readFileSync(new URL('./music/beats.json', import.meta.url)));
const DUR = DATA.duration; // 179.6
const r3 = (x) => Math.round(x * 1000) / 1000; const r2 = (x) => Math.round(x * 100) / 100;
const { sin, cos, atan2, hypot, PI, abs, max, min, tan, sqrt, floor } = Math; const D2R = PI / 180;
const POSF = new URL('./shots/positions63.json', import.meta.url);
if (!fs.existsSync(POSF)) throw new Error('run: node shots/positions63.mjs first');
const POSD = JSON.parse(fs.readFileSync(POSF, 'utf8'));
console.log('positions: baked stage dump', fs.statSync(POSF).mtime.toISOString().slice(0, 16), `(${POSD.frames.length} frames, ${POSD.fps} fps)`);

// ------------------------------------------------------------------ light: Sheep63Sky.presetAt / sunAt / moonAt / shaftAt on song time (never a jump at a cut)
const hex = (c) => '#' + c.getHexString();
const SHAFT = SKY.SHAFT_COLOR, SHAFT_N = SKY.SHAFT_COLOR_NIGHT;
const sunDir = (t) => { const s = SKY.sunAt(t).dir, m = SKY.moonAt(t).dir, p = SKY.presetAt(t); const a = p.key, b = p.moonKey; if (a + b < 1e-6) return [s.x, s.y, s.z]; const x = (s.x * a + m.x * b), y = (s.y * a + m.y * b), z = (s.z * a + m.z * b); const l = hypot(x, y, z); return [x / l, y / l, z / l]; }; // the key light comes from the sun, then the moon (PLAN-C 3b)
const trueSun = (t) => { const d = SKY.sunAt(t).dir; return [d.x, d.y, d.z]; };
/** the light of song time t. facesSun: the lens looks into the key: a camera-side NON-shadow fill (#F4F7FF, carried by the hemisphere: +0.12) keeps the faces up (SHOTS-INDEX ruling 4) */
function lightAt(t, facesSun) {
  const P = SKY.presetAt(t); const hi = P.hemi + (facesSun ? 0.12 : 0); const sd = sunDir(t); const g = P.grade; const night = P.moonKey > P.key;
  const keyI = P.key + P.moonKey; const kc = P.moonKey > 0.05 && P.moonKey >= P.key ? SKY.MOON_COLOR : hex(P.sunColor);
  return { cine: { hemi: { sky: hex(P.hemiSky), ground: hex(P.hemiGround), i: r3(hi) }, sun: { color: kc, i: r3(keyI), pos: sd.map(r3) }, rim: { color: hex(P.rimColor), i: r3(P.rim) }, env: 0.5 },
    grade: { exposure: r3(g.exposure * P.fade), sat: r3(g.sat), contrast: r3(g.contrast), temp: 0, shadows: '#000000', highlights: '#ffffff', vignette: r3(g.vignette), bloom: r3(g.bloom), threshold: r3(g.threshold) }, night };
}
// breakpoints inside a shot where the light steps faster than linear between its ends (PLAN-C 3c): "sun" 14.08, "you" 70.58, "tree" dapple 116.8, "share" 135.1, stars 141.46, skies 169.3, fade 179.2
const LKEYS = [14.08, 14.68, 69.7, 70.58, 71.3, 116.8, 135.1, 136.5, 140, 141.46, 144, 150.82, 152, 169.3, 179.2, 179.4];

// ------------------------------------------------------------------ song facts: sections, energy, singers, cut grid
const LINES = DATA.lines; const WORDS_ALL = LINES.flatMap((l) => l.words.map((w) => [w.start, w.end]));
const SECS = [[0, 7.2, 'intro', 1], [7.2, 39.5, 'V1', 2], [39.5, 55.2, 'V2a', 3], [55.2, 71.3, 'hats', 2], [71.3, 104.6, 'break', 4], [104.6, 119.94, 'V3a', 4], [119.94, 136.44, 'V3b', 5], [136.44, 152.04, 'V4a', 2], [152.04, 170.7, 'V4b', 1], [170.7, 180, 'outro', 0.5]];
const energyAt = (t) => (SECS.find(([a, b]) => t >= a && t < b) || SECS.at(-1))[3];
// shortest shot: PLAN-C 2e: 2.0 s in V2 and the break; S4's shortest 2.94 (V3, high energy); V4 and the outro 2.2 (S5's shortest is 2.24); the V1 and intro shots as SHOTS-S1 (2.0)
const minLen = (t) => (t >= 104.6 && t < 136.44 ? 2.9 : t >= 136.44 ? 2.2 : 2.0);
const SINGER = ['teo']; // PLAN.md singer map: Teo sings every line; Berry's jaw only on the sung Baa syllables; nobody else mouths
const sungAt = (t) => { const l = LINES.find((x) => t >= x.start - 0.05 && t <= x.end + 0.05); return l ? { line: l, who: SINGER } : null; };
const SOUNDS = [[7.24, 'berry'], [8.64, 'berry'], [40.46, 'berry'], [41.34, 'berry'], [104.6, 'berry'], [106.0, 'berry'], [136.44, 'berry'], [138.2, 'berry']]; // Sheep63Face.SOUNDS: Berry's baa jaw
const CUTS = [...LINES.flatMap((l) => [l.start, l.end, ...l.words.map((w) => w.start)]), 0, DUR, ...BEATS.beats]; // word starts, line starts and ends, the measured beat grid (period 1.01, phase 0.14)
const onGrid = (t) => CUTS.some((c) => abs(c - t) <= 0.06);

// ------------------------------------------------------------------ real positions (dump) and body model
const SHOTSET = POSD.frames; const FPS = POSD.fps; const PEOPLE = POSD.people; const ANIMALS = POSD.animals;
const HEADH = { teo: 0.36, granny: 0.39, ama: 0.40, nico: 0.39 }; // head height (m), for the face-size gate (BUILD-CONTRACT cast table: toddler head ratio 0.40)
const HEADR = { teo: 0.17, granny: 0.18, ama: 0.19, nico: 0.18 }; // head radius, for the head-behind-head gate
const WID = { teo: 0.17, granny: 0.30, ama: 0.2, nico: 0.2 };
const frameAt = (t) => { const x = max(0, min(SHOTSET.length - 2, t * FPS)); const i = floor(x); return [SHOTSET[i][1], SHOTSET[i + 1][1], x - i]; };
function where(n, t) {
  const [A, Bf, k] = frameAt(t); const a = A[n], b = Bf[n]; if (!a) return null; const L = (j) => a[j] + ((b ? b[j] : a[j]) - a[j]) * k;
  if (PEOPLE.includes(n)) { let dh = ((b[5] - a[5] + 540) % 360) - 180; const hc = L(2); const top = hc + HEADH[n] / 2; return { n, person: true, x: L(0), z: L(1), top, face: a[5] + dh * k, hip: [L(0), n === 'granny' ? 0.5 : top * 0.5, L(1)], head: [L(0), hc, L(1)], feet: [L(0), 0.03 + max(0, L(4)), L(1)], rad: WID[n] }; }
  const top = L(2); const hd = a.length > 10 && b ? [L(8), L(9), L(10)] : [L(0), top * 0.8, L(1)]; const hh = max(0.06, top * 0.18);
  return { n, person: false, x: L(0), z: L(1), top, face: null, hip: [L(0), top * 0.5, L(1)], head: hd, headR: hh, feet: [L(0), 0.03, L(1)], rad: max(0.1, (a[5] - a[4]) / 2 * 0.8, (a[7] - a[6]) / 2 * 0.8), box: [L(4), L(5), L(6), L(7)] };
}
const G = POSD.ground; const groundY = (x, z) => { const i = (x - G.x0) / G.d, j = (z - G.z0) / G.d; if (i < 0 || j < 0 || i >= G.nx - 1 || j >= G.nz - 1) return 0; const i0 = floor(i), j0 = floor(j), u = i - i0, v = j - j0; const h = (a, b2) => G.h[b2 * G.nx + a]; return h(i0, j0) * (1 - u) * (1 - v) + h(i0 + 1, j0) * u * (1 - v) + h(i0, j0 + 1) * (1 - u) * v + h(i0 + 1, j0 + 1) * u * v; };

// ------------------------------------------------------------------ occluders (obstacles dump + the oak crown, the awning), ray checks
const OB = POSD.obstacles.map((o) => ({ ...o, solid: !o.low })); OB.push({ name: 'railPostW', x0: -2.24, x1: -2.1, z0: -4.07, z1: -3.93, h: 0.72, solid: true, post: true }, { name: 'railPostE', x0: -0.7, x1: -0.56, z0: -4.07, z1: -3.93, h: 0.72, solid: true, post: true });; /* the hat rail's two posts block a low lens (the bars between them are see-through) */ const CROWN = [{ n: 'oak crown', x: 0, z: -8, r: 3.6, y0: 2.8, y1: 8.5 }];
const AWN = { x0: -6.8, x1: -1.7, z0: -7.2, z1: -4.9, y0: 2.1, y1: 2.55 }; // the striped awning over the patio (front bar 2.15, eave 2.5)
function hitOb(o, p) { const [x, y, z] = p; if (o.r != null) return hypot(x - o.x, z - o.z) <= o.r && y >= 0 && y <= o.h; return x >= o.x0 && x <= o.x1 && z >= o.z0 && z <= o.z1 && y >= (o.y0 || 0) && y <= (o.y0 || 0) + o.h; }
const hitCrown = (c, p) => hypot(p[0] - c.x, p[2] - c.z) <= c.r && p[1] >= c.y0 && p[1] <= c.y1;
const hitAwn = (p) => p[0] >= AWN.x0 && p[0] <= AWN.x1 && p[2] >= AWN.z0 && p[2] <= AWN.z1 && p[1] >= AWN.y0 && p[1] <= AWN.y1;
/** first solid occluder on the segment a -> b (not the last 6 %), or null. Low fences and rails are see-through (the hat rail is an open frame) */
function blocked(a, b, skip = [], low = false) { const N = 80; for (let i = 2; i < N * 0.94; i++) { const u = i / N; const p = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; for (const o of OB) if (!skip.includes(o.name) && (o.solid || low) && hitOb(o, p)) return o.name; for (const c of CROWN) if (hitCrown(c, p)) return c.n; if (hitAwn(p)) return 'awning'; } return null; }
/** the lens inside or against a built thing (the CAM-02 obstruction check, offline): inside any solid, the oak crown, the awning slab; trunk and hut walls closer than m */
function lensInside(p, m = 0.35) { for (const o of OB) { if (o.r != null) { if (p[1] <= o.h + m && hypot(p[0] - o.x, p[2] - o.z) <= o.r + m) return o.name; } else if (p[0] >= o.x0 - m && p[0] <= o.x1 + m && p[2] >= o.z0 - m && p[2] <= o.z1 + m && p[1] <= (o.y0 || 0) + o.h + (o.low ? 0.1 : m)) return o.name; } for (const c of CROWN) if (hitCrown({ ...c, r: c.r + m, y0: c.y0 - m }, p)) return c.n; if (hitAwn([p[0], p[1] < 2.6 && p[1] > 1.6 ? 2.2 : p[1], p[2]]) && p[1] > AWN.y0 - 0.45) return 'awning'; return null; }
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


// ------------------------------------------------------------------ world points the lyric names (PLAN.md 2.5 set map; marks of the baked set)
const M = POSD.marks; const mk = (k) => [M[k].x, M[k].z];
const PT = { hatsMid: [-1.4, 0.43, -4.07], hatB1: [-2.0, 0.43, -4.07], hatY3: [-0.76, 0.43, -4.07], mat: [-2.4, 0.06, -5.95], blanket: [-3.74, 0.62, -6.02], oakBase: [0, 0.4, -8], oakTop: [0, 8.2, -8], burrow: [1.75, 0.2, -6.82], teddy: [0.45, 0.4, -6.65], bench: [0.6, 0.35, -6.6] };
const sunPt = (t, from) => { const d = trueSun(t); return [from[0] + d[0] * 60, from[1] + d[1] * 60, from[2] + d[2] * 60]; };
const moonPt = (t, from) => { const d = SKY.moonAt(t).dir; return [from[0] + d.x * 60, from[1] + d.y * 60, from[2] + d.z * 60]; };
const starPt = (t, from) => { const az = 110 * D2R, el = 36 * D2R; return [from[0] + sin(az) * cos(el) * 60, from[1] + sin(el) * 60, from[2] - cos(az) * cos(el) * 60]; }; // hero stars ESE-SE, 35-50 deg up (SHOTS-S5 assumption)

// ------------------------------------------------------------------ the shot list
// spec: { t0, fam, title, cam {from, look, fov, to?, look2?, fov2?, lin?}, focus (names the SCAN centres on), see: [people with head in frame], full: [people full body], an: [animals whose head must be in frame],
//         need: [world points on the lens at mid shot], far (size and singer exempt), close (subject within 1.5 m allowed), profileOk / backOk (faces), oakOk, shaft: [[song t, k], ...], dof, forbid: [bodies that must NOT be in frame], ao: [ao, aoR] }
const C = (from, look, fov, o = {}) => { const c = { from, look, fov }; if (o.push) c.to = from.map((v, i) => r3(v + (look[i] - v) * o.push)); if (o.to) c.to = o.to; if (o.look2) c.look2 = o.look2; if (o.fov2) c.fov2 = o.fov2; if (o.lin) c.linear = true; return c; };
const FD = { WI: { dof: 'off', ao: [0.40, 0.60] }, FB: { dof: 0.5, ao: [0.55, 0.30] }, TW: { dof: 0.8, ao: [0.45, 0.25] }, SK: { dof: 'off', ao: [0.50, 0.40] }, CU: { dof: 1.3, ao: [0.45, 0.25] }, IN: { dof: 1.1, ao: [0.45, 0.25] }, LH: { dof: 0.5, ao: [0.55, 0.30] },
  PV: { dof: 1.3, ao: [0.50, 0.40] }, GR: { dof: 0.5, ao: [0.45, 0.35] }, PT: { dof: 0.8, ao: [0.50, 0.40] }, CR: { dof: 'off', ao: [0.40, 0.60] }, LT: { dof: 0.4, ao: [0.55, 0.30] }, TP: { dof: 1.0, ao: [0.55, 0.35] } };
const SH = [
  // ---- Act 1 "Me and Berry" (SHOTS-S1)
  { t0: 0, fam: 'WI', title: 'intro: Berry bounds west past Teo, he toddles after her; Granny knits, hut, oak, rail with 5 hats, the burrow nose', cam: C([-7.5, 1.4, -1.8], [-2.2, 0.85, -4.62], 46), see: ['teo', 'granny'], an: ['berry'], full: ['teo'], far: true, shaft: [[0, 0.2]], focus: ['teo', 'berry'] },
  { t0: 5.19, fam: 'FB', title: 'Teo ends his walk into D1 and faces the lens; Berry lands her third leap beside him', cam: C([-1.5, 0.55, 0.0], [-2.75, 0.6, -2.75], 38, { push: 0.04 }), see: ['teo'], an: ['berry'], focus: ['teo', 'berry'] },
  { t0: 7.24, fam: 'TW', title: '"Baa baa": the ta-da, arms open to Berry; her ear flick, she springs off', cam: C([-3.65, 0.78, -0.19], [-3.39, 0.66, -2.68], 34, { push: 0.05 }), see: ['teo'], an: ['berry'], focus: ['teo', 'berry'] },
  { t0: 12.26, fam: 'SK', title: '"playing in the sun": face and arms up into the sun, the white disc top corner, Berry skips an arc behind him', cam: C([-5.44, 0.4, -1.71], [-3.0, 0.86, -2.6], 50), see: ['teo'], an: ['berry'], need: ['sun'], shaft: [[12.26, 0.2], [14.08, 0.2], [14.68, 0.35]], focus: ['teo', 'berry'] },
  { t0: 14.92, fam: 'FB', title: '"jumping through the meadow": Berry leaps, Teo crouches then copies with two hops, feet in frame', cam: C([-6.01, 0.7, -3.69], [-2.9, 0.5, -2.75], 38, { to: [-5.8, 0.7, -3.5] }), see: ['teo'], full: ['teo'], an: ['berry'], focus: ['teo', 'berry'] },
  { t0: 20.34, fam: 'CU', title: '"having lots of fun": two claps with a bounce, the first step of a turn', cam: C([-3.96, 0.76, -1.45], [-3.0, 0.66, -2.6], 30), see: ['teo'], close: true, focus: ['teo'] },
  { t0: 22.36, fam: 'FB', title: '"fun / wool to make": toddles toward Granny, Berry trots ahead and out left', cam: C([-5.0, 0.85, -5.4], [-3.33, 0.6, -3.54], 36, { to: [-5.2, 0.85, -5.6] }), see: ['teo'], an: [], focus: ['teo', 'berry'] },
  { t0: 26.4, fam: 'PT', title: 'sheep cutaway: Cotton, the white ewe, strolls to the next patch of grass, wool lines', cam: C([3.7, 0.5, -4.6], [5.8, 0.55, -6.6], 34), an: ['cotton'], cutaway: true, focus: ['cotton'] },
  { t0: 28.5, fam: 'IN', title: '"wool to make a hat": Granny sets the red hat on Teo, he beams and pats the ear flaps', cam: C([-3.95, 0.85, -3.71], [-3.62, 0.92, -5.58], 30), see: ['teo', 'granny'], close: true, profileOk: ['teo'], focus: ['teo', 'granny'] },
  { t0: 32.46, fam: 'CU', title: '"wool to keep us cozy": Berry lowers her head, his cheek on her wool on "cozy"', cam: C([-2.79, 0.7, -4.09], [-3.1, 0.62, -5.42], 30, { push: 0.03 }), see: ['teo'], an: ['berry'], close: true, focus: ['teo', 'berry'] },
  { t0: 35.5, fam: 'TW', title: '"and a little mat": Berry steps onto the mat, turns, lies down; Teo points', cam: C([-3.2, 0.6, -2.9], [-2.75, 0.4, -5.7], 36), see: ['teo', 'granny'], an: ['berry'], need: ['mat'], focus: ['teo', 'berry'] },
  // ---- Act 2 "Six little hats" (SHOTS-S2)
  { t0: 39.53, fam: 'LH', title: '"Baa baa": Teo claps up on each Baa, Berry rises hind end first, Granny looks up', cam: C([-3.0, 0.45, -3.0], [-2.95, 0.62, -5.6], 38, { to: [-2.95, 0.47, -3.1] }), see: ['teo', 'granny'], an: ['berry'], focus: ['teo', 'berry'] },
  { t0: 42.3, fam: 'PT', title: 'sheep cutaway: Daisy, the white ewe, hops about in a bouncy trot', cam: C([6.0, 0.45, -3.4], [8.2, 0.5, -5.3], 34), an: ['daisy'], cutaway: true, focus: ['daisy'] },
  { t0: 44.42, fam: 'LH', title: '"dancing on the grass": knee bounce, a quarter turn on "grass", feet on the lawn; Granny claps', cam: C([-1.8, 0.4, -1.6], [-3.05, 0.5, -4.05], 38, { to: [-1.95, 0.4, -1.5] }), see: ['teo'], an: ['berry'], focus: ['teo', 'berry'] },
  { t0: 47.1, fam: 'TW', title: '"waving to the": Teo sees the children and gives a shy wave, Berry walks between them', cam: C([-4.36, 0.8, -1.63], [-3.05, 0.6, -3.75], 32, { to: [-4.28, 0.8, -1.8] }), see: ['teo'], an: ['berry'], focus: ['teo', 'berry'] },
  { t0: 50.3, fam: 'WI', title: '"children": the reveal: Ama waves back big, Nico small, Teo waves bigger (declared wide, Teo small)', cam: C([4.2, 1.35, -0.8], [-1.9, 0.7, -0.8], 44), see: ['teo', 'ama', 'nico'], far: true, focus: ['teo', 'ama', 'nico'] },
  { t0: 52.36, fam: 'TW', title: '"watching as they pass": Teo stands wistful, Granny looks at him then at the hat rail', cam: C([-1.6, 1.2, -1.85], [-3.05, 0.5, -4.0], 34), see: ['teo'], an: ['berry'], profileOk: ['teo'], focus: ['teo', 'berry'] },
  { t0: 54.44, fam: 'IN', title: 'LOCKED counting: "one little red hat, two little blue, three little yellow ones": taps on the pegs, one lens, hats above the caption band', cam: C([-1.45, 0.5, -2.0], [-1.45, 0.6, -4.4], 38), see: ['teo'], need: ['hatsMid', 'hatB1', 'hatY3'], an: [], enters: { teo: 55.3 }, railClear: true, pitchMax: 30, dof: 1.1, focus: ['teo'] },
  { t0: 68.4, fam: 'PV', title: '"made for me and you": direct address, palm on chest on "me", both palms out to the lens on "you" (70.58)', cam: C([-0.8, 0.76, -2.2], [-0.92, 0.7, -4.28], 38, { to: [-0.82, 0.76, -2.32] }), see: ['teo'], focus: ['teo'] },
  // ---- Act 3 the break "Free play" (SHOTS-S3)
  { t0: 71.3, fam: 'IN', title: 'the idea: Teo takes the two blue hats off their pegs and hugs them to his chest', cam: C([-1.55, 0.7, -2.4], [-1.9, 0.55, -4.25], 36, { push: 0.05 }), see: ['teo'], need: ['hatB1'], an: ['berry'], close: true, focus: ['teo'] },
  { t0: 73.87, fam: 'GR', title: 'he asks Granny with a look; she nods; he turns east', cam: C([-0.9, 0.95, -1.0], [-2.55, 0.8, -5.0], 36), see: ['teo', 'granny'], an: ['berry'], focus: ['teo', 'granny'] },
  { t0: 75.89, fam: 'FB', title: 'the brave walk east along the rail, the hats carried, Berry behind', cam: C([2.0, 0.75, -5.8], [-1.0, 0.5, -4.3], 34, { look2: [-0.2, 0.5, -4.0] }), see: ['teo'], full: ['teo'], an: ['berry'], strictBack: true, focus: ['teo', 'berry'] },
  { t0: 77.91, fam: 'GR', title: 'the children notice: Ama points, both turn and walk toward him', cam: C([2.0, 0.95, -1.9], [0.6, 0.75, 2.4], 32), see: ['ama', 'nico'], focus: ['ama', 'nico'] },
  { t0: 79.93, fam: 'TW', title: 'hesitation: Teo stops and looks at the hats, Berry nudges, he smiles and steps off', cam: C([-2.3, 0.7, -2.15], [-0.15, 0.5, -3.95], 34, { push: 0.03 }), see: ['teo'], an: ['berry'], profileOk: ['teo'], strictBack: true, focus: ['teo', 'berry'] },
  { t0: 81.95, fam: 'WI', title: 'converging: Teo walks the last metres, the children close in; Berry grazes', cam: C([6.5, 1.5, -4.4], [0.3, 0.6, -1.8], 42), see: ['teo', 'ama', 'nico'], an: ['berry'], far: true, focus: ['teo', 'ama', 'nico'] },
  { t0: 83.97, fam: 'TW', title: 'gift one: Teo holds out a blue hat, Nico takes it with both hands, Ama watches', cam: C([3.05, 0.95, -2.99], [1.1, 0.7, -1.6], 34), see: ['teo', 'nico'], focus: ['teo', 'nico'] },
  { t0: 87.0, fam: 'GR', title: 'gift two: Ama crouches a little, takes the second blue hat, hand on heart', cam: C([-1.98, 0.75, -2.45], [0.4, 0.65, -1.55], 34), see: ['teo', 'ama'], focus: ['teo', 'ama'] },
  { t0: 91.04, fam: 'GR', title: 'hats on! the children turn to the lens and pull the blue hats on, Teo claps', cam: C([0.7, 1.0, 1.75], [0.7, 0.75, -1.6], 36, { push: 0.07 }), see: ['teo', 'ama', 'nico'], focus: ['teo', 'ama', 'nico'] },
  { t0: 94.07, fam: 'WI', title: 'the ring forms and starts: hands joined, side-steps on the beat, Berry pronks around the arc', cam: C([-1.5, 1.5, 3.9], [0.0, 0.6, -2.0], 42, { to: [-0.8, 1.6, 3.9] }), see: ['teo', 'ama', 'nico'], an: ['berry'], focus: ['teo', 'ama', 'nico'] },
  { t0: 99.12, fam: 'PT', title: 'meadow friends watch: Clover peeks out of her burrow, Teddy on his bench', cam: C([1.05, 0.3, -5.1], [1.1, 0.22, -6.7], 30), an: ['clover'], focus: ['clover'] },
  { t0: 101.14, fam: 'LH', title: 'the ring climax: arms swing, joined hands go up, Berry leaps behind them', cam: C([0.7, 0.48, 0.9], [0.7, 0.9, -1.8], 38, { to: [0.7, 0.6, 0.9] }), see: ['teo', 'ama', 'nico'], an: ['berry'], focus: ['teo', 'ama', 'nico'] },
  // ---- Act 4 "Come and play" (SHOTS-S4)
  { t0: 104.6, fam: 'TW', title: '"Baa baa black sheep": the ring opens, Teo calls, Berry trots through the gap and stops by him', cam: C([0.0, 0.74, 1.0], [0.85, 0.6, -1.6], 36), see: ['teo', 'ama', 'nico'], an: ['berry'], profileOk: ['teo'], backOk: ['ama','nico'], focus: ['teo', 'berry'] },
  { t0: 108.32, fam: 'PV', title: '"come and play with me": direct address, the beckoning scoop ending on his chest; the lens backs away as he sets off', cam: C([0.88, 0.78, -3.65], [0.72, 0.72, -1.85], 33, { to: [0.85, 0.78, -4.7] }), see: ['teo'], profileOk: ['teo'], focus: ['teo'] },
  { t0: 112.72, fam: 'LT', title: '"running through the flowers": a toddle-run north, Ama and Nico beside him, Berry ahead', cam: C([-0.9, 0.55, -7.1], [0.5, 0.45, -3.5], 40, { look2: [0.9, 0.5, -5.0] }), see: ['teo', 'ama', 'nico'], an: ['berry'], focus: ['teo', 'ama', 'nico'] },
  { t0: 117.04, fam: 'SK', title: '"underneath the tree": the whole oak in frame, all four arrive under it and turn to the lens', cam: C([1.6, 1.05, 2.4], [0.4, 3.0, -7.0], 52), see: ['teo'], need: ['oakBase', 'oakTop'], oakOk: true, far: true, shaft: [[117.04, 0.25]], focus: ['teo', 'ama', 'nico'] },
  { t0: 119.94, fam: 'PT', title: '"happy little bunny": Clover hops out and sits up, nose twitch; Teo points, Nico crouches', cam: C([3.2, 0.35, -6.6], [1.0, 0.45, -5.8], 40), an: ['clover'], see: ['teo'], oakOk: true, profileOk: ['teo'], faceLim: { teo: 130 }, focus: ['clover', 'teo'] },
  { t0: 123.7, fam: 'GR', title: '"happy little bear": Ama gives a yellow hat, Teo dresses Teddy and hugs him to the lens', cam: C([-1.55, 0.72, -7.5], [0.17, 0.6, -5.53], 44), see: ['teo', 'ama', 'nico'], an: ['berry'], oakOk: true, profileOk: ['teo'], faceLim: { teo: 130 }, focus: ['teo', 'ama', 'nico'] },
  { t0: 128.66, fam: 'CR', title: '"all our meadow friends": the single crane rise; the hat lands on Berry on "friends"; all six hats at the top', cam: C([0.0, 0.8, -2.3], [0.25, 0.6, -5.9], 38, { to: [-0.3, 2.2, -1.6], look2: [-0.2, 0.6, -5.9], fov2: 46 }), see: ['teo', 'ama', 'nico'], an: ['berry'], far: true, focus: ['teo', 'ama', 'nico', 'berry'] },
  { t0: 132.78, fam: 'IN', title: '"have some wool to share": Nico sets the third hat down, Clover drags it into her burrow', cam: C([0.9, 0.45, -3.6], [1.15, 0.35, -6.1], 40), an: ['clover'], see: ['teo'], forbid: ['ama', 'berry'], profileOk: ['teo'], oakOk: true, leaves: { teo: 135.8 }, focus: ['clover', 'teo'] },
  // ---- Act 5 "Goodnight, Berry" (SHOTS-S5)
  { t0: 136.44, fam: 'GR', title: '"Baa baa": goodbye waves; Teo sets off with Teddy, Berry falls in behind', cam: C([0.9, 1.0, -2.2], [-0.1, 0.75, -5.6], 38), see: ['teo', 'ama', 'nico'], an: ['berry'], profileOk: ['teo', 'ama', 'nico'], focus: ['teo', 'berry'] },
  { t0: 139.16, fam: 'FB', title: '"black sheep": the walk out to the open sky, Berry follows on his east-rear diagonal', cam: C([-0.2, 0.75, -1.3], [0.0, 0.6, -4.4], 36), see: ['teo'], an: ['berry'], focus: ['teo', 'berry'] },
  { t0: 141.46, fam: 'SK', title: '"stars are shining bright": Teo points up, the hero stars blaze, the moon', cam: C([-2.6, 0.42, -3.3], [1.3, 1.6, -2.25], 50), see: ['teo'], an: ['berry'], need: ['stars'], profileOk: ['teo'], shaft: [[141.46, 0.15]], focus: ['teo', 'berry'] },
  { t0: 144.78, fam: 'FB', title: '"time to stop our playing": the sleepy walk home, he rubs one eye', cam: C([-4.4, 0.8, -2.1], [-1.6, 0.55, -3.6], 40), see: ['teo'], full: ['teo'], an: ['berry'], leaves: { teo: 148.6 }, ignoreHeads: ['ama', 'nico'], focus: ['teo', 'berry'] },
  { t0: 147.6, fam: 'PT', title: 'sheep cutaway: Daisy, the white ewe, stretches and yawns at dusk', cam: C([6.2, 0.45, -3.2], [7.7, 0.5, -5.5], 32), an: ['daisy'], cutaway: true, focus: ['daisy'] },
  { t0: 149.34, fam: 'TW', title: '"time to say goodnight": Granny cups his cheek, Berry lies down on the mat', cam: C([-3.3, 0.85, -2.7], [-3.4, 0.75, -5.6], 34), see: ['teo', 'granny'], an: ['berry'], oakOk: true, focus: ['teo', 'granny'] },
  { t0: 152.04, fam: 'TP', title: '"snuggle in your blanket": two backward steps, a staged sit on the cushion, Granny swings the blanket over him', cam: C([-3.3, 1.25, -3.9], [-3.1, 0.35, -5.85], 36), see: ['teo', 'granny'], bodyClear: ['teo'], an: ['berry'], forbid: ['ama', 'nico'], faceWin: [[152.04, 152.7], [155.8, 156.4]], focus: ['teo', 'berry'] },
  { t0: 157.34, fam: 'CU', title: '"close your sleepy eyes": he settles Berry, stroking her neck, her eyes close, his droop', cam: C([-2.85, 0.6, -3.7], [-2.75, 0.5, -5.9], 28), see: ['teo'], an: ['berry'], close: true, profileOk: ['teo'], pitchMax: 30, forbid: ['ama', 'nico'], focus: ['teo', 'berry'] },
  { t0: 160.78, fam: 'LH', title: '"dream of pretty flowers": he leans on Berry, the night flowers glow, fireflies', cam: C([-2.9, 0.35, -1.4], [-2.85, 0.45, -5.9], 30, { to: [-2.9, 0.4, -1.5] }), see: ['teo', 'granny'], an: ['berry'], focus: ['teo', 'berry', 'granny'] },
  { t0: 165.26, fam: 'SK', title: '"under peaceful skies": the camera rises, eyes close on "skies", stars over the hut', cam: C([-3.4, 0.62, -4.35], [-3.1, 0.55, -5.85], 50, { to: [-3.2, 1.6, -2.0], look2: [-5.0, 2.0, -8.5] }), see: ['teo'], an: ['berry'], shaft: [[165.26, 0], [169.3, 0.15]], far: true, rise: true, focus: ['teo', 'berry'] },
  { t0: 170.66, fam: 'TW', title: 'outro: Granny tucks the edge at his shoulder and goes back to her knitting', cam: C([-2.3, 1.0, -3.75], [-3.3, 0.6, -6.0], 34), see: ['teo', 'granny'], an: ['berry'], profileOk: ['teo', 'granny'], focus: ['teo', 'granny'] },
  { t0: 173.86, fam: 'WI', title: 'night hold: the meadow sleeps, window and lantern glow, fireflies, a breeze in the leaves', cam: C([-0.6, 1.4, 1.2], [-2.2, 1.5, -6.5], 44), see: ['teo', 'granny'], an: ['berry'], faceMin: 0.1, profileOk: ['teo', 'granny'], focus: ['teo', 'berry'] },
  { t0: 177.12, fam: 'TP', title: '"baa baa baa": the sleep-murmur, a tiny mouth, Berry flicks an ear; fade to black 179.2-179.6', cam: C([-3.05, 1.45, -4.6], [-3.05, 0.45, -5.85], 38, { push: 0.04 }), see: ['teo'], an: ['berry'], close: true, profileOk: ['teo'], pitchMax: 70, focus: ['teo', 'berry'] },
];

// ------------------------------------------------------------------ the lens-note tweaks table: tuned numbers from the SCAN runs against the real positions go here (shot start -> camera overrides)
const LENS = {
  0: {"cam":{"from":[-8.45,1.4,-1.88],"look":[-2.2,0.85,-4.62],"fov":46}},
  87: {"cam":{"from":[-2.26,1.15,-3.74],"look":[0.4,0.65,-1.55],"fov":34}},
  5.19: {"cam":{"from":[-1.5,0.55,0],"look":[-2.75,0.6,-2.75],"fov":38,"to":[-1.55,0.552,-0.11]}},
  7.24: {"cam":{"from":[-4.79,0.78,-0.6],"look":[-3.39,0.66,-2.68],"fov":34,"to":[-4.78,0.77,-0.72]}},
  12.26: {"cam":{"from":[-5.61,0.4,-2],"look":[-3,0.86,-2.6],"fov":50}},
  14.92: {"cam":{"from":[-0.6,0.9,-3.5],"look":[-3.0,0.5,-2.7],"fov":40,"to":[-1.0,0.9,-3.2],"look2":[-4.6,0.5,-4.2]}}, // CHOREO: follows Teo walking after Berry
  20.34: {"cam":{"from":[-1.6,0.75,-3.2],"look":[-3.6,0.65,-3.7],"fov":32,"to":[-1.6,0.75,-3.6],"look2":[-3.8,0.65,-4.4]}}, // CHOREO: follows Teo walking after Berry (CAM-V2 reframe broke the stage: restored)
  22.36: {"cam":{"from":[1.67,0.85,-6.14],"look":[-3.8,0.6,-4.5],"fov":36,"to":[1.47,0.85,-6.34],"look2":[-3.4,0.6,-5.3]}}, // CHOREO: follows Teo walking after Berry
  26.4: {"cam":{"from":[3.7,0.5,-4.6],"look":[5.8,0.55,-6.6],"fov":34}},
  28.5: {"cam":{"from":[-1.47,0.85,-5.76],"look":[-3.62,0.92,-5.58],"fov":30}},
  32.46: {"cam":{"from":[-2.79,0.5,-4.09],"look":[-3.1,0.62,-5.42],"fov":30,"to":[-2.8,0.5,-4.13]}},
  35.5: {"cam":{"from":[-2.7,0.6,-2.46],"look":[-2.75,0.4,-5.7],"fov":36}},
  39.53: {"cam":{"from":[-1.23,0.85,-4.07],"look":[-2.95,0.62,-5.6],"fov":32,"to":[-1.18,0.87,-4.17]}},
  42.3: {"cam":{"from":[6,0.45,-3.4],"look":[8.2,0.5,-5.3],"fov":34}},
  44.42: {"cam":{"from":[-1.9,0.4,-1.89],"look":[-3.05,0.5,-4.05],"fov":38,"to":[-2.05,0.4,-1.79]}},
  47.1: {"cam":{"from":[-4.36,0.8,-1.63],"look":[-3.05,0.6,-3.75],"fov":32,"to":[-4.28,0.8,-1.8]}},
  50.3: {"cam":{"from":[4.93,1.35,-3.37],"look":[-1.9,0.7,-0.8],"fov":50}},
  52.36: {"cam":{"from":[-2.6,1.2,-0.9],"look":[-3.05,0.5,-4],"fov":34}},
  54.44: {"cam":{"from":[-1.38,1.55,-2.2],"look":[-1.38,0.5,-4.2],"fov":36}},
  68.4: {"cam":{"from":[-0.67,1.16,-1.89],"look":[-0.92,0.7,-4.28],"fov":38,"to":[-0.69,1.16,-2.01]}},
  71.3: {"cam":{"from":[0.4,1.3,-2.5],"look":[-1.9,0.6,-4.3],"fov":34,"to":[0.4,1.28,-2.6]}}, // CHOREO: was 0.6 m from the beam (cheek on the beam at 73.3)
  73.87: {"cam":{"from":[-0.9,0.95,-1],"look":[-2.55,0.8,-5],"fov":36}},
  75.89: {"cam":{"from":[2,0.75,-5.8],"look":[-1,0.5,-4.3],"fov":34,"look2":[-0.2,0.5,-4]}},
  77.91: {"cam":{"from":[1.54,0.95,-3.2],"look":[0.6,0.75,2.4],"fov":38}},
  79.93: {"cam":{"from":[-2.82,0.7,-2],"look":[-0.15,0.5,-3.95],"fov":34,"to":[-2.75,0.69,-2.05]}},
  81.95: {"cam":{"from":[6.5,1.5,-4.4],"look":[0.3,0.6,-1.8],"fov":42}},
  83.97: {"cam":{"from":[3.35,0.95,-3.18],"look":[1.1,0.7,-1.6],"fov":34}},
  91.04: {"cam":{"from":[-0.88,0.65,2.57],"look":[0.7,0.75,-1.6],"fov":36,"to":[-0.88,0.63,2.34]}},
  94.07: {"cam":{"from":[3.25,1.5,6],"look":[0,0.6,-2],"fov":42,"to":[3.95,1.6,6]}},
  99.12: {"cam":{"from":[1.05,0.3,-5.1],"look":[1.1,0.22,-6.7],"fov":30}},
  101.14: {"cam":{"from":[-0.57,0.48,0.56],"look":[0.7,0.9,-1.8],"fov":38,"to":[-0.57,0.6,0.56]}},
  104.6: {"cam":{"from":[1.68,0.74,2.97],"look":[0.85,0.6,-1.6],"fov":36}},
  108.32: {"cam":{"from":[2.62,0.98,0.93],"look":[0.72,0.72,-1.85],"fov":33,"to":[2.58,0.98,0.66]}},
  112.72: {"cam":{"from":[3.08,0.75,-6.22],"look":[0.5,0.45,-3.5],"fov":40,"look2":[0.9,0.5,-5]}},
  117.04: {"cam":{"from":[-12.89,1.05,2.07],"look":[0.4,3,-7],"fov":52}},
  119.94: {"cam":{"from":[3.3,0.8,-3.6],"look":[0.6,0.55,-5.9],"fov":44}}, // v5shots: medium from the south-east, bunny + Teo + hat stand all in frame (the 0.35 m camera was a wall of mound)
  123.7: {"cam":{"from":[1.6,1.0,-2.6],"look":[-0.1,0.7,-5.7],"fov":44}}, // v5shots: from the north-west so Nico walking past is not in front of the hat hand-over
  128.66: {"cam":{"from":[8.46,0.8,0.25],"look":[0.25,0.6,-5.9],"fov":38,"to":[8.16,2.2,0.95],"look2":[-0.2,0.6,-5.9],"fov2":46}},
  132.78: {"cam":{"from":[0.91,0.45,-3.86],"look":[1.15,0.35,-6.1],"fov":40}},
  136.44: {"cam":{"from":[-1.98,1.35,-2.3],"look":[-0.1,0.75,-5.6],"fov":38}}, // LEAD v2: back and higher so the hat-stand beam is a thin bar, not a wall
  139.16: {"cam":{"from":[1.64,0.75,-1.39],"look":[0,0.6,-4.4],"fov":36}},
  141.46: {"cam":{"from":[-4.69,0.42,-3.45],"look":[1.3,1.6,-2.25],"fov":56}},
  144.78: {"cam":{"from":[-6.07,0.8,-2.88],"look":[-1.6,0.55,-3.6],"fov":40}},
  149.34: {"cam":{"from":[-6.65,0.85,-5.51],"look":[-3.4,0.75,-5.6],"fov":34}},
  152.04: {"cam":{"from":[0.38,1.25,-3.65],"look":[-3.1,0.35,-5.85],"fov":42}},
  157.34: {"cam":{"from":[-2.4,1.7,-3.3],"look":[-2.95,0.5,-5.95],"fov":28,"to":[-2.4,1.55,-3.4]}},
  160.78: {"cam":{"from":[-0.3,0.9,-6.9],"look":[-3.2,0.55,-6],"fov":38,"to":[-0.4,0.95,-6.9]}},
  165.26: {"cam":{"from":[-3.64,0.42,-3.78],"look":[-3.1,0.55,-5.85],"fov":50,"to":[-3.44,1.4,-1.43],"look2":[-5,2,-8.5]}},
  170.66: {"cam":{"from":[-2.6,1,-2.5],"look":[-3.4,0.65,-6],"fov":38}},
  173.86: {"cam":{"from":[-3.2,1.5,-3],"look":[-2.8,0.6,-6.1],"fov":30}},
  177.12: {"cam":{"from":[-1.2,1.3,-7.6],"look":[-3.3,0.5,-6.1],"fov":40,"to":[-1.25,1.25,-7.5]}},
  147.6: {"cam":{"from":[6.2,0.45,-3.2],"look":[7.7,0.5,-5.5],"fov":32}},
};
for (const [k, o] of Object.entries(LENS)) { const sp = SH.find((x) => Math.abs(x.t0 - +k) < 0.01); if (!sp) throw new Error('LENS has no shot at ' + k); sp.cam = o.cam ? o.cam : { ...sp.cam, ...o }; }
// OVR='3:{"cam":{...}}' tries a spec change without editing this file (design aid)
if (process.env.OVR) for (const part of process.env.OVR.split(';')) { const m = part.match(/^(\d+):(.*)$/); if (m) { const sp = SH[+m[1] - 1]; if (sp) Object.assign(sp, JSON.parse(m[2])); } }

// ------------------------------------------------------------------ build the shots
SH.forEach((s, k) => { s.t1 = SH[k + 1]?.t0 ?? DUR; s.D = s.t1 - s.t0; s.toy = s.cam; });
const kAt = (tab, t) => { if (!tab) return 0; if (t <= tab[0][0]) return tab[0][1]; for (let i = 1; i < tab.length; i++) if (t <= tab[i][0]) { const [a, ka] = tab[i - 1], [b, kb] = tab[i]; return ka + (kb - ka) * (t - a) / (b - a); } return tab.at(-1)[1]; };
const camOf = (s, u) => camAt(s.toy, u);
// the one break shaft: the first break shot where the sun is in view (SHOTS-INDEX ruling 4: S3-04 or S3-10)
const sunInView = (s, t) => { const c = camOf(s, (t - s.t0) / s.D); const q = project(c, sunPt(t, c.from)); return !!q && abs(q.x) < 1.6 && q.y > -0.4 && q.y < 1.9; };
{ const cand = SH.filter((s) => s.t0 >= 71.3 && s.t0 < 104.6 && ['GR', 'WI', 'TW', 'FB', 'LH'].includes(s.fam) && sunInView(s, (s.t0 + s.t1) / 2)); const pick = SH.find((s) => s.t0 === 77.91 && cand.includes(s)) || SH.find((s) => s.t0 === 94.07 && cand.includes(s)) || cand[0]; if (pick) pick.shaft = [[pick.t0, 0.2]]; else console.log('note: the sun is in view in no break shot: no break shaft'); }
const shots = SH.map((s, k) => {
  const t0 = s.t0, t1 = s.t1; const D = s.D; const F = FD[s.fam]; s.D = D;
  const mid = camOf(s, 0.5); const sd = sunDir((t0 + t1) / 2); const lookDir = nrm(sub(mid.look, mid.from)); const facesSun = (t0 + t1) / 2 < 137 && dot(nrm([lookDir[0], 0, lookDir[2]]), nrm([sd[0], 0, sd[2]])) > 0.35; s.facesSun = facesSun;
  const [ao, aoR] = s.ao || F.ao; const night = (t0 + t1) / 2 >= 140;
  const shaftOn = (t) => { if (!s.shaft) return null; if (!night && !sunInView(s, t)) { s.noShaftWhy = 'sun not in view'; return null; } const p = night ? moonPt(t, camOf(s, (t - t0) / D).from) : sunPt(t, camOf(s, (t - t0) / D).from); return { pos: p.map(r2), k: r3(kAt(s.shaft, t)), color: night ? SHAFT_N : SHAFT }; };
  const hq = (t) => { const sh = shaftOn(t); return { ss: 2, samples: 8, shadow: 4096, ao, aoR, aniso: 16, env: false, maxPx: 16e6, ...(sh && { shaft: sh }) }; };
  const extra = (s.shaft || []).map((q) => q[0]);
  const times = [...new Set([t0, ...LKEYS, ...extra].filter((q2) => q2 >= t0 && q2 < t1 - 0.2 && (q2 === t0 || q2 > t0 + 0.2)).concat([t1]))].sort((a, b) => a - b);
  const keys = times.map((q2) => { const L = lightAt(q2, facesSun); return { t: r3(q2 - t0), cine: L.cine, grade: L.grade, hq: hq(q2) }; });
  const moving = keys.length > 2; const tm = (t0 + t1) / 2;
  const base = lightAt(tm, facesSun); const mono = (th) => ({ cine: th.cine, grade: th.grade });
  const lineAt = (t) => { let kk = 0; LINES.forEach((l, i) => { if (l.start <= t + 0.75) kk = i; }); return kk; };
  return { title: `${String(k + 1).padStart(2, '0')} ${s.fam} ${s.title}`, line_from: lineAt(t0), line_to: lineAt(t0), start_override: r3(t0), end_override: r3(t1), setting: { sheep63: true, sheep63Move: 'lab' }, actors: [], camera: { toy: s.toy, dof: s.dof ?? F.dof, transition: 'cut' }, lighting: { preset: 'day', ...mono(base), hq: hq(tm), ...(moving && { keys }) } };
});

// ------------------------------------------------------------------ gates
const bad = [], warn = [], rows = [], LEAD = []; let SOFT = []; const FACES = [];
if (shots[0].start_override !== 0) bad.push('does not start at 0');
SH.forEach((s, i) => {
  const D = s.t1 - s.t0; const e = energyAt(s.t0 + 0.01); if (D < minLen(s.t0) - 1e-9 && !(s.cutaway && D >= 1.7)) bad.push(`short shot ${i + 1} (${s.t0}) ${D.toFixed(2)} s < ${minLen(s.t0)} (energy ${e})`);
  if (i && !onGrid(s.t0)) bad.push(`cut at ${s.t0} is not on a word start, line start or end, or the beat grid`);
  if (i && abs(s.t0 - SH[i - 1].t1) > 1e-6) bad.push(`gap before shot ${i + 1}`);
});
if (abs(shots.at(-1).end_override - DUR) > 1e-6) bad.push(`ends at ${shots.at(-1).end_override}, not ${DUR}`);
if (shots.length !== 52) bad.push(`${shots.length} shots, not 52`);
for (const s of shots) { const g = s.lighting.grade; const all = [g, ...(s.lighting.keys || []).map((k) => k.grade)]; if (all.some((q) => q.temp !== 0)) bad.push('grade temp not 0'); for (const L of [s.lighting, ...(s.lighting.keys || [])]) for (const c of [L.cine.sun.color, L.cine.hemi.sky, L.cine.hemi.ground, L.cine.rim.color]) { const v = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); if (max(...v) - min(...v) > (s.start_override >= 136 ? 0x32 : 0x24)) bad.push(`light colour ${c} not near-white in ${s.title.slice(0, 30)}`); if (L.cine.hemi.ground === '#886655') bad.push('hemi ground default'); } for (const q of [s.lighting.hq, ...(s.lighting.keys || []).map((k) => k.hq)]) if (q.shaft && q.shaft.color !== SHAFT && q.shaft.color !== SHAFT_N) bad.push('shaft colour'); }

const SAMPLES = [0.05, 0.25, 0.5, 0.75, 0.95]; const anchors = [];
// the words the lyric names: [time, label, bodies | points]; a body is in frame by its head, a point by itself
const WORDS = [[14.08, 'sun', [], ['sun']], [26.16, 'blanket', [], ['blanket']], [30.2, 'hat', ['teo'], []], [34.32, 'cozy', ['teo', 'berry'], []], [38.04, 'mat', [], ['mat']], [55.18, 'One', ['teo'], ['hatsMid']], [60.5, 'Two', ['teo'], ['hatB1']], [62.98, 'Three', ['teo'], ['hatY3']], [118.94, 'tree', [], ['oakBase', 'oakTop']],
  [122.8, 'bunny', ['clover'], []], [126.82, 'bear', ['teo'], []], [131.62, 'friends', ['teo', 'ama', 'nico', 'berry'], []], [134.2, 'wool', ['clover'], []], [141.46, 'stars', [], ['stars']]];
const pointOf = (nm, t, cam) => (nm === 'sun' ? sunPt(t, cam.from) : nm === 'stars' ? starPt(t, cam.from) : PT[nm]);
const camFor = (i, t) => { const s = SH[i]; return camAt(s.toy, (t - s.t0) / (s.t1 - s.t0)); };
const PAIRS = [[126.3, 126.5, 'ama', 'nico'], [135.5, 136.0, 'teo', 'ama']]; // the performance check's two spots where two people are within 0.45 m: no close two-shot there
const FACEMIN = { WI: 0.06, SK: 0.06, CR: 0.06, GR: 0.08, TW: 0.08, FB: 0.08, LH: 0.08, LT: 0.08, PT: 0.08, PV: 0.08, CU: 0.08, IN: 0.08, TP: 0.08 };
function gateShot(s, i, commit = true) {
  const D = s.t1 - s.t0; const c = s.toy; const id = String(i + 1).padStart(2, '0'); const notes = []; const fac = []; const fam = s.fam;
  const named = new Set([...(s.see || []), ...(s.full || []), ...(s.an || [])]); const focusSet = new Set(s.focus || []); const closeOk = (b) => s.close && (named.has(b.n) || focusSet.has(b.n));
  // camera speeds (PLAN-C 2c) and pitch
  const e0 = energyAt(s.t0 + 0.01);
  if (c.to) { const sp = hypot(...sub(c.to, c.from)) / D; const lim = fam === 'CR' ? 0.45 : s.rise ? 0.5 : e0 >= 5 ? 0.8 : e0 >= 4 ? 1.0 : e0 >= 3 ? 0.6 : e0 >= 2 ? 0.4 : 0.3;
    if (sp > lim + 1e-9) notes.push(`camera ${sp.toFixed(2)} m/s over ${lim}`); }
  if (c.look2) { const a0 = nrm(sub(c.look, c.from)), a1 = nrm(sub(c.look2, c.to || c.from)); const deg = Math.acos(max(-1, min(1, dot(a0, a1)))) / D2R / D; if (deg > (s.rise ? 8 : e0 >= 4 ? 8 : e0 >= 3 ? 6 : 5) + 1e-9) notes.push(`pan ${deg.toFixed(1)} deg/s`); }
  for (const u of [0, 0.5, 1]) { const cam = camAt(c, u); const pitch = abs(atan2(cam.look[1] - cam.from[1], hypot(cam.look[0] - cam.from[0], cam.look[2] - cam.from[2])) / D2R); if (pitch > (s.pitchMax ?? (fam === 'TP' ? 75 : fam === 'CR' || fam === 'SK' ? 25 : 20)) + 1e-9) notes.push(`pitch ${pitch.toFixed(0)} deg`); const fl = groundY(cam.from[0], cam.from[2]) + (s.lowOk ? 0.25 : 0.3); if (cam.from[1] < fl) notes.push(`lens ${cam.from[1]} below ${fl.toFixed(2)}`);
    const ins = lensInside(cam.from, 0.3); if (ins && !s.insideOk) notes.push(`lens inside / against ${ins} at u ${u}`); }
  const samples = SAMPLES.map((u) => ({ u, tt: s.t0 + D * u, cam: camAt(c, u) })); const BK = {};
  for (const { u, tt, cam } of samples) {
    const bodies = [...PEOPLE, ...ANIMALS].map((n) => where(n, tt)).filter(Boolean);
    // 1.5 m rule: nothing within 1.5 m of the lens inside the view, except the named subject of a close shot (CU, IN, PV)
    for (const b of bodies) for (const [nm, p] of [['head', b.head], ['hip', b.hip], ['feet', b.feet]]) { const q = project(cam, p); if (q && q.dist < 1.5 && inFrame(q, 1.0) && !closeOk(b)) { notes.push(`${b.n} ${q.dist.toFixed(2)} m from the lens at ${tt.toFixed(1)}`); break; } }
    for (const b of bodies) if (hypot(b.x - cam.from[0], b.z - cam.from[2]) < 1.0 && !closeOk(b)) { notes.push(`lens stands within 1 m of ${b.n} at ${tt.toFixed(1)}`); break; }
    // set objects within 1.5 m of the lens inside the view (hut, trunks, poles, the chair); the lens is never inside one
    if (u === 0.5) for (const ob of [...OB.filter((o2) => o2.solid), ...CROWN.map((cc) => ({ name: cc.n, x: cc.x, z: cc.z, r: cc.r, h: cc.y1, y0: cc.y0 }))]) { const cx = ob.r != null ? ob.x : (ob.x0 + ob.x1) / 2, cz = ob.r != null ? ob.z : (ob.z0 + ob.z1) / 2; const rad = ob.r != null ? ob.r : hypot(ob.x1 - ob.x0, ob.z1 - ob.z0) / 2; const cy = (ob.y0 || 0) + ob.h / 2; const q = project(cam, [cx, cy, cz]); if (!q) continue; if (/^(AP|RW|BI|WL|LM)\d/.test(ob.name)) continue; if (q.dist - rad < (/^awningPole/.test(ob.name) ? 2.2 : 1.5) && inFrame(q, 1.05) && !(s.oakOk && /OAK|oak/.test(ob.name) && q.dist - rad > 0.9)) notes.push(`near ${ob.name} ${(q.dist - rad).toFixed(2)} m`); }
    for (const nm of ['AP1', 'RW1', 'BI1', 'WL1', 'LM1', 'BI2']) { const ob = OB.find((o2) => o2.name === nm); if (ob && u === 0.5) { const q = project(cam, [ob.x, ob.h / 2, ob.z]); if (q && inFrame(q, 1.0) && q.dist - ob.r < 2.5) notes.push(`near tree ${nm} ${(q.dist - ob.r).toFixed(1)} m`); } }
    // the oak trunk behind a head (screen overlap) and the trunk in the middle of the picture
    if (u === 0.5 && !s.oakOk) { const tq = project(cam, [0, 1.2, -8]); if (tq && abs(tq.x) < 0.9 && tq.dist < 14) for (const n of s.see || []) { const b = where(n, tt); const hq = project(cam, b.head); if (hq && hq.dist < tq.dist && abs(hq.x - tq.x) < (0.55 / (tq.z * tq.th * 16 / 9) + HEADR[n] / (hq.z * hq.th * 16 / 9))) { notes.push(`oak trunk behind ${n}'s head at ${tt.toFixed(1)}`); break; } } }
    if (s.forbid) for (const n of s.forbid) { const b = where(n, tt); if (!b) continue; for (const p of [b.head, b.hip, b.feet, [b.x, b.top, b.z]]) { const q = project(cam, p); if (q && inFrame(q, 1.02)) { notes.push(`${n} in frame at ${tt.toFixed(1)} (must be out)`); break; } } }
    // named people: head in frame, face, size
    for (const n of (s.focus || []).filter((q) => PEOPLE.includes(q) && !(s.see || []).includes(q) && !(s.full || []).includes(q) && !(s.backOk || []).includes(q))) { const b = where(n, tt); if (!b || !inFrame(project(cam, b.head), 1.0)) continue; const tl = atan2(cam.from[0] - b.x, cam.from[2] - b.z) / D2R; const dd = abs(((tl - b.face + 540) % 360) - 180); if (dd > 110) (BK[tt] ||= []).push(n + ' ' + dd.toFixed(0)); }
    for (const n of new Set([...(s.see || []), ...(s.full || [])])) {
      if (s.leaves?.[n] != null && tt > s.leaves[n]) continue; const b = where(n, tt); const qm = project(cam, b.head); const full = (s.full || []).includes(n);
      if (!inFrame(qm, 0.97)) { notes.push(`${n} head out of frame at ${tt.toFixed(1)}`); continue; }
      if (full) { const qh = project(cam, [b.x, b.top, b.z]), qf = project(cam, b.feet); if (!inFrame(qf, 0.99) || !inFrame(qh, 1.0)) notes.push(`${n} not full-body at ${tt.toFixed(1)}`); }
      const th = qm.th; const fh = HEADH[n] / (2 * qm.z * th); // head height as a share of the frame height
      if (u === 0.5) fac.push(`${n}:${(fh * 100).toFixed(0)}%`);
      if (s.faceMin && fh < s.faceMin) notes.push(`${n} face ${(fh * 100).toFixed(1)}% < ${(s.faceMin * 100).toFixed(0)}% at ${tt.toFixed(1)}`);
      if (abs(qm.x) > 0.97 || abs(qm.y) > 0.97) notes.push(`${n} head at the edge at ${tt.toFixed(1)}`);
      // singers: on a sung line the heard singer (Teo) in this picture faces the lens within 75 deg (PLAN-C 2e; STORY-03)
      const sg = sungAt(tt); if (sg && sg.who.includes(n)) { const toLens = atan2(cam.from[0] - b.x, cam.from[2] - b.z) / D2R; const dh = abs(((toLens - b.face + 540) % 360) - 180); const lim = (s.backOk || []).includes(n) ? 181 : s.faceLim?.[n] ?? ((s.profileOk || []).includes(n) ? 100 : 75); const inWin = (s.faceWin || []).some(([a, b3]) => tt >= a && tt <= b3);
        if (u === 0.5) fac.push(`${n}:${dh.toFixed(0)}°`);
        if (dh > lim && !s.far && !inWin) notes.push(`${n} sings ${dh.toFixed(0)} deg off the lens at ${tt.toFixed(1)}`);
        const need = s.faceMin ?? FACEMIN[fam] ?? 0.08; if (!s.far && fh < need) { if (fh < need * 0.72) notes.push(`${n} face ${(fh * 100).toFixed(1)}% < ${(need * 72).toFixed(1)}% at ${tt.toFixed(1)}`); else { SOFT.push(1); if (commit) FACES.push(`shot ${id} ${n} ${(fh * 100).toFixed(1)}% at ${tt.toFixed(1)}`); } } }
      if (!(s.backOk || []).includes(n)) { const tl = atan2(cam.from[0] - b.x, cam.from[2] - b.z) / D2R; const dd = abs(((tl - b.face + 540) % 360) - 180); if (dd > 110 && !sungAt(tt)) (BK[tt] ||= []).push(n + ' ' + dd.toFixed(0)); else if (dd > 110 && n !== 'teo') (BK[tt] ||= []).push(n + ' ' + dd.toFixed(0)); }
      // the head on the line to the lens: another person or animal in front of it
      if (u === 0.5 && !s.far) for (const m of bodies) { if (m.n === n) continue; if (m.person && hypot(m.x - b.x, m.z - b.z) < 0.25) { if (commit) LEAD.push(`${n} and ${m.n} stand ${hypot(m.x - b.x, m.z - b.z).toFixed(2)} m apart at ${tt.toFixed(1)} (shot ${id}): heads overlap from any lens`); continue; } const d = sub(b.head, cam.from); const k = ((m.x - cam.from[0]) * d[0] + (m.z - cam.from[2]) * d[2]) / (d[0] * d[0] + d[2] * d[2]); if (k <= 0.03 || k >= 0.97) continue; const yy = cam.from[1] + d[1] * k; const off = hypot(cam.from[0] + d[0] * k - m.x, cam.from[2] + d[2] * k - m.z); const rr = m.person ? m.rad * 1.0 : m.rad; if (yy <= m.top * 0.97 && off < rr) notes.push(`${n} head behind ${m.n} at ${tt.toFixed(1)}`); }
      const by = blocked(cam.from, b.head, [], true); if (by && !s.far && !(s.insideOk)) notes.push(`${n} head behind ${by} at ${tt.toFixed(1)}`);
      if (u === 0.5 && s.bodyClear && s.bodyClear.includes(n)) { const bh = blocked(cam.from, b.hip, [], true); if (bh) notes.push(`${n} body behind ${bh} at ${tt.toFixed(1)}`); }
      if (s.railClear && n === 'teo') { const my = b.head[1] - 0.1; const dz = b.z - cam.from[2], dr = -4.0 - cam.from[2]; if (dz * dr > 0 && abs(dr) < abs(dz)) { const hh = cam.from[1] + (my - cam.from[1]) * dr / dz; if (hh < 0.72) notes.push(`the rail crosses teo's mouth at ${tt.toFixed(1)} (sight line ${hh.toFixed(2)} m at the rail)`); } }
    }
    for (const n of s.an || []) { const b = where(n, tt); if (!b) continue; const qm = project(cam, b.head); if (!inFrame(qm, 0.97)) notes.push(`${n} head out of frame at ${tt.toFixed(1)}`); else if (u === 0.5) { const by = blocked(cam.from, b.head, n === 'clover' ? ['burrowMound'] : [], true); if (by) notes.push(`${n} head behind ${by}`); const fh = (b.headR * 2) / (2 * qm.z * qm.th); fac.push(`${n}:${(fh * 100).toFixed(0)}%`); } }
    // head behind head among everybody whose head is in frame (CAM-03)
    if (u === 0.5 && !s.far) { const vis = bodies.filter((b) => b.person && !(s.ignoreHeads || []).includes(b.n)).map((b) => { const q = project(cam, b.head); return q && inFrame(q, 1.0) ? { n: b.n, q, r: HEADR[b.n] / (q.z * q.th) } : null; }).filter(Boolean);
      for (let a = 0; a < vis.length; a++) for (let b2 = a + 1; b2 < vis.length; b2++) { const A = vis[a], Bq = vis[b2]; const wa = where(A.n, tt), wb = where(Bq.n, tt); if (hypot(wa.x - wb.x, wa.z - wb.z) < 0.25) continue; const d = hypot((A.q.x - Bq.q.x) * 16 / 9, A.q.y - Bq.q.y); if (d < (A.r + Bq.r) * 0.7) { const [near, far] = A.q.z < Bq.q.z ? [A, Bq] : [Bq, A]; notes.push(`${far.n}'s head behind ${near.n}'s (${(d / (A.r + Bq.r)).toFixed(2)})`); } } }
    if (u === 0.5) for (const nm of s.need || []) { const q = project(cam, pointOf(nm, tt, cam)); if (!inFrame(q, 0.97)) notes.push(`${nm} not in frame`); else if (/^hat/.test(nm) && q.y < -0.4) notes.push(`${nm} inside the caption band`); }
  }
  for (const [tt, arr] of Object.entries(BK)) if (arr.length >= 2 || (s.strictBack && arr.length)) notes.push(`from behind at ${(+tt).toFixed(1)}: ${arr.join(', ')} deg off the lens`);
  // the pairs within 0.45 m: no close two-shot (lens within 4 m with both heads in the picture)
  for (const [a0, a1, p, q2] of PAIRS) { if (a1 < s.t0 || a0 > s.t1) continue; const tt = (max(a0, s.t0) + min(a1, s.t1)) / 2; const cam = camFor(i, tt); const A = where(p, tt), Bq = where(q2, tt); if (!A || !Bq) continue; const qa = project(cam, A.head), qb = project(cam, Bq.head); if (inFrame(qa, 1) && inFrame(qb, 1) && hypot(A.x - cam.from[0], A.z - cam.from[2]) < 4) notes.push(`close two-shot of ${p} and ${q2} at ${tt.toFixed(1)} (they stand ${hypot(A.x - Bq.x, A.z - Bq.z).toFixed(2)} m apart)`); }
  // sung lines inside the shot: Teo in the picture
  for (const l of LINES) { if (l.end < s.t0 + 0.5 || l.start > s.t1 - 0.5) continue; if (s.cutaway) continue; const tt = max(l.start, s.t0) * 0.5 + min(l.end, s.t1) * 0.5; const cam = camFor(i, tt); const inF = SINGER.filter((n) => inFrame(project(cam, where(n, tt).head), 0.97) || (s.enters?.[n] != null && tt < s.enters[n])); if (inF.length < 1) notes.push(`"${l.text.slice(0, 22)}": the heard singer is not in frame at ${tt.toFixed(1)}`); }
  // Berry's sung "baa": her head in the picture
  for (const [w, n] of SOUNDS) { if (w < s.t0 || w >= s.t1) continue; const cam = camFor(i, w + 0.1); const b = where(n, w + 0.1); const q = b && project(cam, b.head); if (!inFrame(q, 0.97)) notes.push(`sound ${w}: ${n} head not in frame`); else { const by = blocked(cam.from, b.head, [], true); if (by) notes.push(`sound ${w}: ${n} head behind ${by}`); } }
  // the lyric's pictures on their words
  for (const [w, lab, bs, ps] of WORDS) { if (w < s.t0 || w >= s.t1) continue; const cam = camFor(i, w); for (const n of bs || []) { const b = where(n, w); if (!b) continue; const q = project(cam, b.head); if (!inFrame(q, 0.97) || q.y < -0.4) notes.push(`word "${lab}" ${w}: ${n} not framed above the caption zone`); } for (const p of ps || []) { const q = project(cam, pointOf(p, w, cam)); if (!inFrame(q, 0.97) || q.y < (lab === 'tree' ? -0.9 : -0.4)) notes.push(`word "${lab}" ${w}: ${p} not framed${lab === 'tree' ? ' (the whole tree)' : ' above the caption zone'}`); } }
  // cast on screen early: the opening shot has Teo, Berry and Granny on screen by 3 s
  if (i === 0) for (const n of ['teo', 'granny', 'berry']) for (const tt of [1.0, 2.9]) { const b = where(n, tt); const q = project(camFor(0, tt), b.head); if (!inFrame(q, 1.0)) notes.push(`${n} not on screen at ${tt}`); }
  // lens anchors: not reused within 20 s; consecutive shots differ in 2 of family, height, side
  for (const a of anchors) if (a.i !== i && s.t0 - a.t < 20 && s.t0 - a.t > 0 && hypot(...sub(a.from, c.from)) < 0.8) notes.push(`lens repeats shot ${a.id} (${(s.t0 - a.t).toFixed(1)} s ago)`);
  if (commit) anchors.push({ id, t: s.t0, from: c.from, i });
  if (i) { const pf = SH[i - 1]; const pc = pf.toy; const ch = (pf.fam !== fam) + (abs(pc.from[1] - c.from[1]) > 0.25) + (hypot(pc.from[0] - c.from[0], pc.from[2] - c.from[2]) > 1.0); if (ch < 2) notes.push(`only ${ch} change(s) from shot ${i}`); }
  if (!commit) return notes;
  rows.push({ id, t: s.t0.toFixed(2), end: s.t1.toFixed(2), D: D.toFixed(2), fam, e: energyAt(s.t0 + 0.01), fac: fac.join(' '), notes, title: s.title, y: c.from[1] });
  if (notes.length) warn.push(`${id} ${fam} ${s.t0.toFixed(2)}-${s.t1.toFixed(2)}: ${[...new Set(notes)].join('; ')}`);
}
SH.forEach((s, i) => gateShot(s, i, true));
// SCAN=3,4 (shot numbers): sweep the bearing / distance / height of a shot around its current lens (focus centre, fov, look offset kept) and list the least-noted lenses (a design aid, nothing stored)
const AUTOOUT = {};
if (process.env.SCAN) for (const id of process.env.SCAN.split(',').map(Number)) {
  const i = id - 1, s = SH[i]; const keep = s.toy; SOFT = []; const s0notes = gateShot(s, i, false).length + SOFT.reduce((a, v) => a + 0.3 * v, 0); const res = []; const ts = (s.t0 + s.t1) / 2; const ce = centre(s.focus, ts); const f0 = keep.from, l0 = keep.look;
  const b0 = atan2(f0[0] - ce.x, f0[2] - ce.z) / D2R, d0 = hypot(f0[0] - ce.x, f0[2] - ce.z); const sh = [l0[0] - ce.x, l0[1], l0[2] - ce.z];
  const bsR = process.env.BR ? +process.env.BR : 60; const bs = []; for (let b = -bsR; b <= bsR; b += 10) bs.push(b0 + b); const ys = process.env.YS ? process.env.YS.split(',').map(Number) : [f0[1], f0[1] + 0.2, max(0.4, f0[1] - 0.2)];
  const fovs = process.env.FOVS ? process.env.FOVS.split(',').map(Number) : [0];
  const dms = process.env.DM ? process.env.DM.split(',').map(Number) : [0.75, 0.9, 1, 1.15, 1.35];
  for (const b of bs) for (const dm of dms) for (const y of ys) for (const fa of fovs) { const bb = b * D2R, dd = d0 * dm; const from = [ce.x + dd * sin(bb), y, ce.z + dd * cos(bb)].map(r2); const look = [ce.x + sh[0], sh[1], ce.z + sh[2]].map(r2); { const dF = sub(from, keep.from), dL = sub(look, keep.look); s.toy = { from, look, fov: keep.fov + fa, ...(keep.to && { to: keep.to.map((v, k) => r2(v + dF[k])) }), ...(keep.look2 && { look2: keep.look2.map((v, k) => r2(v + dL[k])) }), ...(keep.fov2 && { fov2: keep.fov2 + fa }), ...(keep.linear && { linear: true }) }; } SOFT = []; const nn = gateShot(s, i, false); res.push({ from, look, fa, b: r2(b), d: r2(dd), y, n: nn.length + SOFT.reduce((a, v) => a + 0.3 * v, 0), nn }); }
  s.toy = keep; res.forEach((r) => { r.c = r.n + 0.01 * abs(r.fa) + 0.02 * abs(r.d - d0) / d0 + 0.02 * abs(r.y - f0[1]) + 0.004 * abs(r.b - b0); }); res.sort((p, q) => p.c - q.c); console.log('SCAN shot', id, s.fam, 'current notes', gateShot(s, i, false).length);
  if (process.env.AUTO && res[0].n < s0notes) { const r = res[0]; const dF = sub(r.from, keep.from), dL = sub(r.look, keep.look); const nc = { from: r.from, look: r.look, fov: keep.fov + r.fa }; if (keep.to) nc.to = keep.to.map((v, k) => r2(v + dF[k])); if (keep.look2) nc.look2 = keep.look2.map((v, k) => r2(v + dL[k])); if (keep.fov2) nc.fov2 = keep.fov2 + r.fa; if (keep.linear) nc.linear = true; s.cam = s.toy = nc; AUTOOUT[s.t0] = nc; const an0 = anchors.find((q) => q.i === i); if (an0) an0.from = nc.from; console.log('  AUTO applied', JSON.stringify(nc), 'notes', r2(r.n), 'was', s0notes); } else if (process.env.AUTO) console.log('  AUTO kept (best', r2(res[0].n), ') was', s0notes);
  for (const r of res.slice(0, +(process.env.TOP || 5))) console.log('  from', JSON.stringify(r.from), 'look', JSON.stringify(r.look), '(b', r.b, 'd', r.d, 'y', r.y, ') ->', r2(r.n), r.nn.slice(0, 3).join(' | ').slice(0, 220));
}
if (process.env.AUTO) fs.writeFileSync(new URL('./shots/auto-lens.json', import.meta.url), JSON.stringify(Object.fromEntries(SH.map((x) => [x.t0, x.cam])), null, 1));
const n = shots.length; const lens2 = SH.map((s) => s.D);
console.log('ep 63 direction:', n, 'shots, shortest', min(...lens2).toFixed(2), 's, longest', max(...lens2).toFixed(2), 's, mean', (DUR / n).toFixed(2), 's, covers', shots[0].start_override, '-', shots.at(-1).end_override);
console.log('families', Object.entries(SH.reduce((a, x) => ((a[x.fam] = (a[x.fam] || 0) + 1), a), {})).map(([k, v]) => k + v).join(' '), '| shafts', shots.filter((x) => x.lighting.hq.shaft || (x.lighting.keys || []).some((k) => k.hq.shaft)).length, '| no-shaft', SH.filter((x) => x.noShaftWhy).map((x) => SH.indexOf(x) + 1).join(','));
if (process.env.DRY || process.env.TABLE) {
  console.log('\n id  start   end     dur  fam  e   y    sung faces / sizes                           title');
  for (const r of rows) console.log(`${r.id} ${r.t.padStart(6)} ${r.end.padStart(6)} ${r.D.padStart(5)}  ${r.fam.padEnd(3)} ${String(r.e).padEnd(3)} ${String(r.y).padStart(4)}  ${r.fac.padEnd(60).slice(0, 60)} ${r.title.slice(0, 60)}`);
}
if (process.env.DETAIL) SH.forEach((s, i) => { const c = s.toy; console.log(String(i + 1).padStart(2, '0'), s.fam, JSON.stringify({ from: c.from, look: c.look, fov: c.fov, ...(c.to && { to: c.to, look2: c.look2 }) })); });
const ONLY = process.env.ONLY ? process.env.ONLY.split(',').map((x) => x.padStart(2, '0')) : null;
if (warn.length) console.log('\nframing notes:\n  ' + warn.filter((w) => !ONLY || ONLY.includes(w.slice(0, 2))).join('\n  '));
if (FACES.length) console.log('\nsoft face sizes (within 28% of the gate):\n  ' + FACES.join('\n  '));
if (LEAD.length) console.log('\nfor the lead (performance / set facts the lenses cannot fix):\n  ' + [...new Set(LEAD)].join('\n  '));
if (bad.length) { console.error('\nGATE FAILED:\n  ' + bad.join('\n  ')); process.exit(1); }
console.log('\ngate ok: 0-' + DUR + ' covered, no gap, min length, cuts on words/lines/beats, light near-white, temp 0, 52 shots');
if (process.env.DRY) process.exit(warn.length ? 3 : 0);
if (process.env.JSON_ONLY) { fs.writeFileSync(new URL('shots.json', import.meta.url), JSON.stringify(shots, null, 1)); console.log('wrote shots.json only:', shots.length, 'shots'); process.exit(0); }
if (warn.length && !process.env.FORCE) { console.error('framing notes remain: refusing to store (FORCE=1 to store anyway)'); process.exit(2); }

// ------------------------------------------------------------------ write: EPISODE 63 ONLY
const call = async (m, u, b) => { const r = await fetch(B + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); const j = await r.json(); if (!r.ok) throw new Error(`${u}: ${j.error}`); return j; };
const ep = await call('GET', `/api/episodes/${EP}`); if (ep.id !== 63) throw new Error(`refusing: got episode ${ep.id}`);
// the episode look: the HQ tier applies only when look.hq is set (PLAN-C 4a: env false, 4096 shadows, ss 2); counting badges 1 / 2 / 3 on the sung numbers (SHOTS-INDEX ruling 16); the rest of the look is kept
await call('PUT', `/api/episodes/${EP}/look`, { hq: { ss: 2, samples: 8, shadow: 4096, ao: 0.5, aoR: 0.4, env: false, envSize: 256, aniso: 16, maxPx: 16e6 }, number_cues: [[55.18, 59.5, 1], [60.5, 62.98, 2], [62.98, 67.3, 3]] /* colour names come from HAT_COLORS63 in captions.js */ });
for (const o of ep.scene_shots || []) { if (o.episode_id !== 63) throw new Error(`refusing to delete shot ${o.id} of episode ${o.episode_id}`); await call('DELETE', `/api/scene-shots/${o.id}`); }
for (const s of shots) { const c = await call('POST', `/api/episodes/${EP}/scene-shots`, { title: s.title }); if (c.episode_id != null && c.episode_id !== 63) throw new Error('created in the wrong episode'); await call('PUT', `/api/scene-shots/${c.id}`, s); }
fs.writeFileSync(new URL('shots.json', import.meta.url), JSON.stringify(shots, null, 1));
const got = (await call('GET', `/api/episodes/${EP}`)).scene_shots;
console.log('stored', got.length, 'shots in episode', EP, '| first', got[0]?.title?.slice(0, 40), '| last ends', got.at(-1)?.end_override, '| setting', JSON.stringify(got[0]?.setting));
