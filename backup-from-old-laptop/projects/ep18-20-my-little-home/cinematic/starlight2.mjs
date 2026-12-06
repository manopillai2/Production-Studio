// Version B — "STARLIGHT SHOW": a magical moonlit adventure. The home is blue and quiet; each thing WAKES UP in a warm
// spotlight with a burst of stars exactly as it is named, so a toddler always knows where to look. Low child's-eye camera,
// strong push-ins that land on the word, stars on the repeated words, an iris between rooms, a show for the recap.
// Staging differs from version A: mirrored sides in the living room and kitchen, a walk toward the camera, the bed
// seen from low beside the pillow, the whole recap told by light.
import { BEAT, st, en, wt, END, r2, project, A, hold, look, yawTo, full, waist, bust, K, ROOM, SOFA, SOFA_BOX, SEATS_SOFA, TV, TV_SCREEN, TV_BOX, BED, BED_BOX, NIGHT, LIE, BLANKET, FAN, FAN_HEAD, FAN_BOX, FRIDGE, DOOR, FRIDGE_BOX, CUP } from './common.mjs';
const { shot: baseShot, shots, write, mom, leo, prop } = project('starlight2');
/** Every character light follows the character it starts on. */
const shot = (title, line, t0, t1, equipment, cast, camera, lighting) => {
  const names = Object.keys(cast);
  const eq = equipment.map((e) => { if (!e.person) return e; const near = names.map((n, i) => ({ n, i, d: cast[n].scale && cast[n].mouth_style ? Math.hypot(cast[n].pos[0] - e.to[0], cast[n].pos[2] - e.to[2]) : 1e9 })).sort((p, q) => p.d - q.d)[0]; return near.d < 1.0 ? { ...e, follow: near.i } : e; });
  baseShot(title, line, t0, t1, eq, cast, camera, lighting);
};
const rel = (t, s0) => r2(t - s0);

// ---------- light: moonlight, and spotlights that point ----------
const grade = (o) => ({ exposure: 1.2, sat: 1.14, contrast: 1.07, temp: -0.08, shadows: '#0e1458', highlights: '#fff4e6', vignette: 0.24, bloom: 0.5, threshold: 0.78, ...o });
const NIGHTL = { preset: 'night', grade: grade({}), cine: { hemi: { sky: '#9aa8ee', ground: '#8a6a80', i: 1.0 }, sun: { color: '#e0e4ff', i: 1.55, pos: [-3, 4, 5] }, rim: { color: '#c8d2ff', i: 1.8 }, env: 0.22 } };
const COLD = { ...NIGHTL, grade: grade({ temp: -0.14 }) };
const COSY = { preset: 'night', grade: grade({ temp: 0.1, vignette: 0.4, bloom: 0.65 }), cine: { hemi: { sky: '#8c96e0', ground: '#8a6058', i: 0.9 }, sun: { color: '#ffd2a8', i: 1.45, pos: [2.5, 3, 4] }, rim: { color: '#a8baff', i: 1.6 }, env: 0.2 } };
const DARK = { ceil: 0.05, ceilColor: '#4a539a', lamps: 0.6, dome: 0.08 }, WARM = { ceil: 0.07, ceilColor: '#5a4a80', lamps: 2.2, dome: 0.25 };
/** A spotlight from above and a little in front, onto a point. on = [[from, to]] seconds in the shot. */
const spot = (to, o = {}) => ({ type: 'spotlight', from: o.from || [to[0] * 0.55, 3.9, to[2] + 2.1], to, radius: 0.8, intensity: 8, cone: 0.1, pool: 0.28, color: '#ffe0a8', ...o });
/** The soft light that stays with a character. */
const follow = (x, z, h = 0.8, o = {}) => spot([x, h, z], { from: [x * 0.7, 2.7, z + 3.1], radius: 0.7, cone: 0.035, pool: 0.18, color: '#ffe9cc', person: true, ...o, intensity: (o.intensity ?? 5.5) * 1.8 });
const stars = (at, times, o = {}) => ({ type: 'sparkles', at, times: times.map(r2), radius: 0.7, n: 26, size: 0.11, color: '#ffe27a', color2: '#9fe8ff', ...o });
const twinkle = (at, o = {}) => ({ type: 'sparkles', at, radius: 2.4, n: 34, size: 0.06, rate: 0.28, opacity: 0.75, ...o });
const moon = (from, to, o = {}) => ({ type: 'sunbeam', from, to, r0: 0.45, r1: 1.05, color: '#a8c0ff', opacity: 0.12, ...o });
const fireflies = (at, o = {}) => ({ type: 'motes', at, box: [4, 2, 2.2], n: 46, color: '#fff2a8', opacity: 0.9, size: 0.035, ...o });
// the room first, then the moving things: ride.equip counts from the start of this list
const LIV = (tv = TV(), mood = DARK, extra = []) => [ROOM('living', mood), tv, ...extra, moon([-0.9, 2.3, -3.7], [0.4, 0.0, -1.4]), fireflies([0, 1.5, -2.2])];
const BEDR = (fan = FAN(), extra = [], mood = DARK) => [ROOM('bedroom', mood), fan, NIGHT, ...extra, moon([0.9, 2.3, -3.7], [-0.9, 0.0, -1.8]), fireflies([-0.4, 1.4, -2.2], { n: 32 })];
const KIT = (fridge = FRIDGE(), cup = CUP(), extra = []) => [ROOM('kitchen', DARK), fridge, cup, ...extra, moon([-1.4, 2.5, -3.7], [-0.2, 0.0, -1.5]), fireflies([-0.6, 1.5, -2.3], { n: 26 })];
const livingProps = (plant = true) => ({ sofa: prop('sofa', SOFA, 1.9), ...(plant ? { plant: prop('plant', [-2.25, 0, -3.35], 0.89, 0.3) } : {}) });
const bedProps = () => ({ bed: prop('bed', BED, 1.64, Math.PI / 2), teddy: prop('teddy', [-2.55, 0, -2.2], 0.39, 0.5) });
const cam = (keys, o = {}) => ({ preset: 'group', keys, float: 0.5, dof: 0.9, ...o });
const SOFA_AT = [-0.6, 0.55, -3.0], BED_AT = [-1.4, 0.55, -2.5], FAN_AT = [2.8, 1.0, -0.6], FRIDGE_AT = [1.65, 1.0, -3.1];

// ======================= LIVING ROOM, MOONLIGHT =======================
const M_L = [-0.95, 0, -1.3], K_L = [0.05, 0, -1.05]; // mirrored: Mommy on the left
{ const s0 = 0, s1 = 5.2; // darkness, twinkles… a light finds Leo, then Mommy
  shot('B · The home wakes under the stars', 0, s0, s1, LIV(TV(), DARK, [twinkle([0, 1.8, -2.4]), follow(K_L[0], K_L[2], 0.6, { on: [[1.0, 99]] }), follow(M_L[0], M_L[2], 1.0, { on: [[1.7, 99]] }), stars([0.05, 0.9, -1.0], [1.1]), stars([-0.95, 1.5, -1.3], [1.8])]), {
    ...livingProps(),
    leo: leo(K_L, { rot: [0, -0.15, 0], gaze: look([[-0.9, 2.2, -3.6], 0], ['front', 1.2], ['mom', 3.1]), actions: [A('lookUp', 0.1, { seconds: 1.1 }), A('hop', 1.35, { height: 0.07, seconds: 0.6 }), A('wave', 3.7, { seconds: 1.4 })] }),
    mom: mom(M_L, { rot: [0, 0.4, 0], gaze: look(['leo', 0], ['front', 3.4]), actions: [A('wave', 3.4, { seconds: 1.7 })] }),
  }, cam([K(0, [[-3.2, 0.0, -3.4], [2.4, 2.6, -3.4]], { yaw: 0.2, elev: 0.04, top: 0.32 }), K(2.2, [...full('leo'), [-0.9, 2.4, -2.6]], { yaw: 0.04, elev: -0.02, top: 0.3 }), K(5.2, [...full('leo'), ...full('mom')], { yaw: -0.1, elev: 0.0, top: 0.36 })], { dof: 0.8 }), NIGHTL); }
const ASK = (extra = []) => LIV(TV(), DARK, [follow(K_L[0], K_L[2], 0.6), follow(M_L[0], M_L[2], 1.0), ...extra]);
{ const s0 = 5.2, s1 = st(0);
  shot('B · Leo skips up to Mommy', 0, s0, s1, ASK([twinkle([-0.4, 1.6, -1.6], { radius: 1.5 })]), {
    ...livingProps(false),
    leo: leo([0.85, 0, -0.9], { motion: { type: 'path', to: [-0.1, 0, -1.1], start: 0, end: r2(s1 - s0) }, turn_to: 'mom', actions: [A('skip', 0, { seconds: 0.7, repeats: Math.max(1, Math.round((s1 - s0) / 0.7)) })] }),
    mom: mom(M_L, { rot: [0, 1.0, 0], gaze: look(['leo', 0]) }),
  }, cam([K(0, [...full('leo'), ...full('mom')], { yaw: 0.28, elev: -0.02 }), K(s1 - s0, [...waist('leo'), ...waist('mom')], { yaw: 0.08, elev: 0.0 })]), NIGHTL); }
{ const s0 = st(0), s1 = st(1); // he asks, eyes huge, and points into the dark where something glimmers
  shot('B · Mommy, Mommy, what is this?', 0, s0, s1, ASK([stars([-0.6, 0.9, -2.9], [rel(wt(0, 3), s0)], { radius: 0.45, n: 14 }), spot(SOFA_AT, { radius: 1.0, intensity: 4, on: [[rel(wt(0, 3), s0), 99]] })]), {
    ...livingProps(false),
    leo: leo([-0.05, 0, -1.1], { rot: [0, -0.55, 0], gaze: look(['mom', 0], [SOFA_AT, rel(wt(0, 3), s0) - 0.1], ['mom', rel(en(0), s0) - 0.2]), actions: [A('point', rel(wt(0, 3), s0) - 0.25, { points: 1, seconds: 1.5, height: 'low', hand: 'left' })] }),
    mom: mom(M_L, { rot: [0, 0.9, 0], gaze: look(['leo', 0], [SOFA_AT, rel(wt(0, 3), s0) + 0.3]) }),
  }, cam([K(0, [...waist('leo'), ...waist('mom')], { yaw: 0.34, elev: 0.0 }), K(s1 - s0, [...waist('leo'), ...waist('mom'), ...SOFA_BOX], { yaw: 0.12, elev: 0.05 })], { dof: 1.2 }), NIGHTL); }
{ const s0 = st(1), s1 = st(2); // to us: "tell me!" — a star on each "tell"
  shot('B · Tell me, tell me, what is this?', 1, s0, s1, ASK([stars([-0.05, 1.05, -1.1], [rel(wt(1, 0), s0), rel(wt(1, 2), s0)], { radius: 0.55, n: 14 })]), {
    ...livingProps(false),
    leo: leo([-0.05, 0, -1.05], { rot: [0, -0.1, 0], gaze: look(['front', 0], ['mom', rel(wt(1, 4), s0)]), actions: [A('hop', rel(wt(1, 0), s0) - 0.1, { height: 0.07, seconds: 0.55 }), A('hop', rel(wt(1, 2), s0) - 0.1, { height: 0.07, seconds: 0.55 })] }),
    mom: mom(M_L, { rot: [0, 0.7, 0], gaze: look(['leo', 0]), actions: [A('nod', rel(wt(1, 4), s0), { nods: 2, amount: 11, seconds: 1.4 })] }),
  }, cam([K(0, [...full('leo'), { a: 'mom', h: 0.7 }, { a: 'mom', h: 1.04 }], { yaw: 0.0, elev: -0.06 }), K(s1 - s0, [...bust('leo', 0.45), { a: 'mom', h: 0.8 }, { a: 'mom', h: 1.02 }], { yaw: 0.14, elev: -0.04 })], { dof: 1.4 }), NIGHTL); }

// ---- SOFA ----
const M_S = [-1.95, 0, -1.85], K_S = [0.8, 0, -1.55];
{ const s0 = st(2), s1 = st(3); const nm = rel(wt(2, 3), s0); // the sofa lights up
  shot('B · This is a sofa, soft and wide!', 2, s0, s1, LIV(TV(), DARK, [follow(M_S[0], M_S[2], 1.0), follow(K_S[0], K_S[2], 0.6), spot(SOFA_AT, { radius: 1.1, intensity: 11, cone: 0.15, on: [[nm - 0.15, 99]] }), stars([-0.6, 0.85, -2.85], [nm, nm + 1.4], { radius: 1.05, n: 34 })]), {
    sofa: prop('sofa', SOFA, 1.9, 0, { pop: [r2(nm)] }), plant: prop('plant', [-2.25, 0, -3.35], 0.89, 0.3),
    mom: mom(M_S, { rot: [0, 0.65, 0], gaze: look(['leo', 0], [SOFA_AT, nm - 0.35], ['leo', rel(wt(2, 5), s0) + 0.3]), actions: [A('present', rel(wt(2, 0), s0), { hand: 'left', seconds: Math.max(2.5, en(2) - s0) })] }),
    leo: leo(K_S, { rot: [0, -0.6, 0], gaze: look(['mom', 0], [SOFA_AT, nm - 0.1]), actions: [A('hop', nm + 0.2, { height: 0.07, seconds: 0.6 })] }),
  }, cam([K(0, [...full('mom'), ...full('leo')], { yaw: -0.24, elev: 0.02 }), K(nm - 0.2, [...full('mom'), ...full('leo')], { yaw: -0.14, elev: 0.04 }), K(nm + 0.9, [...SOFA_BOX, { a: 'mom', h: 1.02 }, { a: 'leo', h: 1.05 }, { a: 'leo', h: 0.2 }], { yaw: 0.0, elev: 0.08 }), K(s1 - s0, [...SOFA_BOX, { a: 'mom', h: 1.02 }, { a: 'leo', h: 1.05 }, { a: 'leo', h: 0.2 }], { yaw: 0.05, elev: 0.08, zoom: 0.93 })], { dof: 0.8 }), NIGHTL); }
{ const s0 = st(3), s1 = st(4); const p = [2, 3, 4].map((n) => wt(3, n)); // a burst of stars on every "sofa"
  shot('B · Oh, a sofa! Sofa, sofa!', 3, s0, s1, LIV(TV(), DARK, [follow(K_S[0], K_S[2], 0.6), follow(M_S[0], M_S[2], 1.0), spot(SOFA_AT, { radius: 1.1, intensity: 10, cone: 0.13 }), stars([-0.6, 0.95, -2.8], p.map((t) => rel(t, s0)), { radius: 0.95 })]), {
    sofa: prop('sofa', SOFA, 1.9, 0, { pop: p.map((t) => r2(rel(t, s0))) }),
    leo: leo(K_S, { rot: [0, -0.55, 0], gaze: look([SOFA_AT, 0], ['front', rel(p[0], s0) - 0.2], ['mom', rel(p[2], s0) + 0.35]), actions: [A('hop', rel(wt(3, 0), s0) - 0.12, { height: 0.09, seconds: 0.55 }), A('point', rel(p[0], s0) - 0.2, { points: 3, height: 'low', hand: 'right', seconds: Math.max(1.4, p[2] - p[0] + 0.7) })] }),
    mom: mom(M_S, { rot: [0, 1.0, 0], gaze: look(['leo', 0]), actions: [A('nod', 0.35, { nods: 1, amount: 10, seconds: 0.9 }), A('clap', Math.max(1.1, s1 - s0 - 1.35), { claps: 2, seconds: 1.3 })] }),
  }, cam([K(0, [...full('leo'), ...full('mom'), ...SOFA_BOX], { yaw: 0.4, elev: -0.03 }), K(s1 - s0, [...full('leo'), ...full('mom'), ...SOFA_BOX], { yaw: 0.2, elev: 0.0 })]), NIGHTL); }
{ const s0 = st(4), s1 = st(5); const sits = [0, 1, 2].map((n) => wt(4, n));
  shot('B · Sit, sit, sit by my side!', 4, s0, s1, LIV(TV(), DARK, [SEATS_SOFA, spot([-0.6, 0.7, -2.9], { radius: 1.15, intensity: 10, cone: 0.13 }), twinkle([-0.6, 1.5, -2.7], { radius: 1.5 }), stars([-0.6, 1.0, -2.6], sits.map((t) => rel(t, s0)), { radius: 1.1, n: 16 })]), {
    ...livingProps(),
    mom: mom([SOFA[0] - 0.42, 0, SOFA[2]], { ride: { equip: 2, seat: 'a', lift: 0.09 }, gaze: look(['leo', 0], ['front', rel(wt(4, 5), s0) + 0.2], ['leo', rel(en(4), s0) - 0.5]), actions: [hold('sitRelax', 30), A('sway', rel(wt(4, 3), s0), { base: 'sit', beats: 4, seconds: 4 * BEAT })] }),
    leo: leo([SOFA[0] + 0.4, 0, SOFA[2]], { ride: { equip: 2, seat: 'b', lift: 0.06 }, gaze: look(['mom', 0], ['front', rel(wt(4, 3), s0)], ['mom', rel(wt(4, 5), s0) + 0.5]), actions: [hold('sitRelax', 30, { short: 'yes' }), A('pat', rel(sits[0], s0) - 0.15, { base: 'sitShort', hand: 'left', pats: 3, reach: 0.15, seconds: Math.max(1.4, sits[2] - sits[0] + 0.6) }), A('sway', rel(wt(4, 3), s0), { base: 'sitShort', beats: 4, seconds: 4 * BEAT })] }),
  }, cam([K(0, [{ a: 'mom', h: 0.25 }, { a: 'mom', h: 1.0 }, { a: 'leo', h: 0.1 }, { a: 'leo', h: 1.08 }], { yaw: 0.34, elev: 0.0 }), K(s1 - s0, [...full('mom'), ...full('leo'), ...SOFA_BOX], { yaw: -0.14, elev: 0.1 })], { dof: 1.2 }), NIGHTL); }

// ---- TV: its screen lights the dark ----
const M_T = [2.3, 0, -2.4], K_T = [1.45, 0, -1.8];
const tvGlow = (on) => spot([2.4, 0.7, -1.3], { from: [3.4, 1.35, -0.55], radius: 1.1, intensity: 6, cone: 0.07, pool: 0.15, color: '#a8e0ff', ...(on != null ? { on: [[on, 99]] } : {}) });
{ const s0 = st(5), s1 = st(6); const nm = rel(wt(5, 3), s0);
  shot('B · This is a TV, look and see!', 5, s0, s1, LIV(TV(nm - 0.1), DARK, [follow(M_T[0], M_T[2], 1.0), follow(K_T[0], K_T[2], 0.6), tvGlow(nm), stars([3.35, 1.0, -0.6], [nm, nm + 1.3], { radius: 0.8 })]), {
    mom: mom(M_T, { rot: [0, yawTo(M_T, TV_SCREEN), 0], gaze: look(['leo', 0], [TV_SCREEN, nm - 0.35], ['leo', rel(wt(5, 4), s0) + 0.5]), actions: [A('present', rel(wt(5, 0), s0), { hand: 'left', seconds: Math.max(2.5, en(5) - s0) })] }),
    leo: leo(K_T, { rot: [0, yawTo(K_T, TV_SCREEN), 0], gaze: look(['mom', 0], [TV_SCREEN, nm]), actions: [A('hop', nm + 0.2, { height: 0.07, seconds: 0.6 })] }),
  }, cam([K(0, [...full('mom'), ...full('leo'), ...TV_BOX], { yaw: -0.02, elev: 0.06 }), K(nm - 0.2, [...full('mom'), ...full('leo'), ...TV_BOX], { yaw: 0.06, elev: 0.04 }), K(s1 - s0, [...waist('leo'), { a: 'mom', h: 1.02 }, ...TV_BOX], { yaw: 0.28, elev: 0.02 })], { dof: 0.8 }), NIGHTL); }
{ const s0 = st(6), s1 = st(7); const p = [2, 3, 4].map((n) => wt(6, n));
  shot('B · Oh, a TV! TV, TV!', 6, s0, s1, LIV(TV(-10), DARK, [follow(K_T[0], K_T[2], 0.6), follow(2.35, -2.45, 1.0), tvGlow(), stars([3.3, 1.1, -0.6], p.map((t) => rel(t, s0)), { radius: 0.75 })]), {
    leo: leo(K_T, { rot: [0, yawTo(K_T, TV_SCREEN), 0], gaze: look([TV_SCREEN, 0], ['mom', rel(p[2], s0) + 0.35]), actions: [A('hop', rel(wt(6, 0), s0) - 0.12, { height: 0.09, seconds: 0.55 }), A('point', rel(p[0], s0) - 0.2, { points: 3, height: 'level', hand: 'right', seconds: Math.max(1.4, p[2] - p[0] + 0.7) })] }),
    mom: mom([2.35, 0, -2.45], { rot: [0, -0.55, 0], gaze: look(['leo', 0]), actions: [A('nod', 0.35, { nods: 1, amount: 10, seconds: 0.9 }), A('clap', Math.max(1.1, s1 - s0 - 1.35), { claps: 2, seconds: 1.3 })] }),
  }, cam([K(0, [...full('leo'), ...TV_BOX], { yaw: 0.46, elev: -0.04 }), K(s1 - s0, [...full('leo'), { a: 'mom', h: 1.02 }, ...TV_BOX], { yaw: 0.32, elev: -0.02 })]), NIGHTL); }
{ const s0 = st(7), s1 = st(8); const beats = [1, 2, 3].map((k) => 0.2 + k * 2 * BEAT); // a little concert
  shot('B · Sing a little song with me!', 7, s0, s1, LIV(TV(-10), DARK, [follow(1.45, -1.45, 1.0, { color: '#ffc4dc', intensity: 7 }), follow(0.68, -1.0, 0.6, { color: '#ffe0a0', intensity: 7 }), tvGlow(), twinkle([1.1, 1.8, -1.5], { radius: 1.4, rate: 0.5 }), stars([1.1, 1.75, -1.3], beats, { radius: 0.9, n: 18 })]), {
    ...livingProps(false),
    mom: mom([1.45, 0, -1.45], { rot: [0, -0.3, 0], gaze: look(['front', 0], ['leo', rel(wt(7, 3), s0)], ['front', rel(wt(7, 5), s0)]), actions: [A('sway', 0.2, { beats: 6, seconds: 6 * BEAT, arms: 'up' })] }),
    leo: leo([0.68, 0, -1.0], { rot: [0, 0.05, 0], gaze: look(['front', 0], ['mom', rel(wt(7, 3), s0) + 0.2], ['front', rel(wt(7, 5), s0)]), actions: [A('sway', 0.2, { beats: 6, seconds: 6 * BEAT, arms: 'up' })] }),
  }, cam([K(0, [...waist('leo'), ...waist('mom'), { a: 'leo', h: 1.4 }], { yaw: -0.2, elev: -0.06 }), K(s1 - s0, [...full('leo'), ...full('mom'), { a: 'mom', h: 1.2 }, ...TV_BOX], { yaw: 0.16, elev: 0.04 })], { dof: 1.0 }), NIGHTL); }

// ======================= BEDROOM =======================
const M_B = [0.15, 0, -2.0], K_B = [-0.65, 0, -1.4];
const bedSpot = (o = {}) => spot(BED_AT, { radius: 1.0, intensity: 11, cone: 0.15, ...o });
{ const s0 = st(8), s1 = st(9); const nm = rel(wt(8, 3), s0);
  shot('B · This is a bed, soft and sweet!', 8, s0, s1, BEDR(FAN(), [follow(M_B[0], M_B[2], 1.0), follow(K_B[0], K_B[2], 0.6), bedSpot({ on: [[nm - 0.15, 99]] }), stars([-1.4, 0.9, -2.45], [nm, nm + 1.4], { radius: 0.95, n: 32 })]), {
    bed: prop('bed', BED, 1.64, Math.PI / 2, { pop: [r2(nm)] }), teddy: prop('teddy', [-2.55, 0, -2.2], 0.39, 0.5),
    mom: mom(M_B, { rot: [0, -0.7, 0], gaze: look(['leo', 0], [BED_AT, nm - 0.3], ['leo', rel(wt(8, 5), s0) + 0.3]), actions: [A('present', rel(wt(8, 0), s0), { hand: 'right', seconds: Math.max(2.5, en(8) - s0) })] }),
    leo: leo(K_B, { rot: [0, -0.9, 0], gaze: look(['mom', 0], [BED_AT, nm - 0.1]), actions: [A('hop', nm + 0.2, { height: 0.07, seconds: 0.6 })] }),
  }, cam([K(0, [...full('mom'), ...full('leo')], { yaw: -0.16, elev: 0.04 }), K(nm - 0.2, [...full('mom'), ...full('leo')], { yaw: -0.1, elev: 0.04 }), K(nm + 1.0, [...full('mom'), ...full('leo'), ...BED_BOX], { yaw: -0.04, elev: 0.08 }), K(s1 - s0, [...full('mom'), ...full('leo'), ...BED_BOX], { yaw: 0.0, elev: 0.08, zoom: 0.93 })], { dof: 0.9, transition: 'iris' }), NIGHTL); }
{ const s0 = st(9), s1 = st(10); const p = [2, 3, 4].map((n) => wt(9, n));
  shot('B · Oh, a bed! Bed, bed!', 9, s0, s1, BEDR(FAN(), [follow(-0.55, -1.9, 0.6), follow(0.75, -2.25, 1.0), bedSpot(), stars([-1.35, 0.8, -2.35], p.map((t) => rel(t, s0)), { radius: 0.8 })]), {
    bed: prop('bed', BED, 1.64, Math.PI / 2, { pop: p.map((t) => r2(rel(t, s0))) }), teddy: prop('teddy', [-2.55, 0, -2.2], 0.39, 0.5),
    leo: leo([-0.55, 0, -1.9], { rot: [0, -1.85, 0], gaze: look([BED_AT, 0], ['front', rel(p[0], s0) - 0.2], ['mom', rel(p[2], s0) + 0.35]), actions: [A('hop', rel(wt(9, 0), s0) - 0.12, { height: 0.08, seconds: 0.5 }), A('pat', rel(p[0], s0) - 0.25, { hand: 'right', pats: 3, reach: 0.55, seconds: Math.max(1.4, p[2] - p[0] + 0.7) })] }),
    mom: mom([0.75, 0, -2.25], { rot: [0, -1.0, 0], gaze: look(['leo', 0]), actions: [A('nod', 0.35, { nods: 1, amount: 10, seconds: 0.9 }), A('clap', Math.max(1.1, s1 - s0 - 1.35), { claps: 2, seconds: 1.3 })] }),
  }, cam([K(0, [...full('leo'), ...full('mom'), ...BED_BOX], { yaw: -0.2, elev: 0.04 }), K(s1 - s0, [...full('leo'), ...full('mom'), ...BED_BOX], { yaw: -0.42, elev: 0.1 })]), NIGHTL); }
{ const s0 = st(10), s1 = st(11); // low, beside the pillow: the stars come out as his eyes close
  shot('B · Rest your head and go to sleep!', 10, s0, s1, BEDR(FAN(), [LIE, BLANKET, spot([-1.5, 0.6, -2.55], { radius: 0.8, intensity: 5, cone: 0.1, color: '#c8d4ff' }), twinkle([-1.4, 1.7, -2.8], { radius: 1.5, n: 44, rate: 0.22, color: '#fff0a0' }), stars([-1.85, 1.2, -2.6], [rel(wt(10, 5), s0) + 0.2], { radius: 0.5, n: 18 })]), {
    ...bedProps(),
    leo: leo([BED[0], 0, BED[2]], { warm: false, sleep_from: r2(wt(10, 5)), ride: { equip: 3, seat: 'lie', lift: 0.11 }, actions: [hold('lie', 30)] }),
    mom: mom([-1.35, 0, -3.4], { rot: [0, 0, 0], gaze: look(['leo', 0]), actions: [A('tuck', 0.4, { seconds: 2.6 }), A('nod', 3.4, { nods: 1, amount: 10, seconds: 1.2 })] }),
  }, cam([K(0, [...BED_BOX, { a: 'mom', h: 1.04 }], { yaw: -0.3, elev: 0.3 }), K(s1 - s0, [[-2.15, 0.45, -2.5], [-1.0, 0.45, -2.45], { a: 'mom', h: 1.0 }, [-1.5, 1.75, -2.8]], { yaw: -0.14, elev: 0.26 })], { dof: 1.2, focus: [{ t: 0, at: [-1.8, 0.65, -2.6], depth: 1.4 }] }), COSY); }

// ---- FAN ----
const M_F = [1.1, 0, -1.9], K_F = [2.0, 0, -2.4]; // swapped: he stands deeper, she is nearer the fan
const fanSpot = (o = {}) => spot(FAN_AT, { from: [3.1, 4.1, 0.1], radius: 0.65, intensity: 10, cone: 0.04, color: '#d4f4ff', ...o });
{ const s0 = st(11), s1 = st(12); const nm = rel(wt(11, 3), s0);
  shot('B · This is a fan, round and round!', 11, s0, s1, BEDR(FAN(nm - 0.2), [follow(2.0, -2.4, 1.0), follow(1.1, -1.9, 0.6), fanSpot({ on: [[nm - 0.15, 99]] }), stars([2.75, 1.2, -0.55], [nm, nm + 1.5], { radius: 0.75, n: 30 })]), {
    mom: mom([2.0, 0, -2.4], { rot: [0, yawTo([2.0, 0, -2.4], FAN_HEAD), 0], gaze: look(['leo', 0], [FAN_HEAD, nm - 0.35], ['leo', rel(wt(11, 4), s0) + 0.8]), actions: [A('point', rel(wt(11, 2), s0) - 0.6, { points: 1, height: 'low', hand: 'left', seconds: 1.4 }), A('present', rel(wt(11, 4), s0), { hand: 'left', seconds: 2.4 })] }),
    leo: leo([1.1, 0, -1.9], { rot: [0, yawTo([1.1, 0, -1.9], FAN_HEAD), 0], gaze: look(['mom', 0], [FAN_HEAD, nm]), actions: [A('hop', nm + 0.2, { height: 0.07, seconds: 0.6 })] }),
  }, cam([K(0, [...full('mom'), ...full('leo'), ...FAN_BOX], { yaw: 0.04, elev: 0.0 }), K(s1 - s0, [...full('leo'), { a: 'mom', h: 1.02 }, ...FAN_BOX], { yaw: 0.08, elev: -0.02 })], { dof: 0.8 }), NIGHTL); }
{ const s0 = st(12), s1 = st(13); const p = [2, 3, 4].map((n) => wt(12, n));
  shot('B · Oh, a fan! Fan, fan!', 12, s0, s1, BEDR(FAN(-10), [follow(1.1, -1.9, 0.6), follow(0.0, -2.35, 1.0), fanSpot(), stars([2.75, 1.2, -0.55], p.map((t) => rel(t, s0)), { radius: 0.65 })]), {
    leo: leo([1.1, 0, -1.9], { rot: [0, yawTo([1.1, 0, -1.9], FAN_HEAD), 0], gaze: look([FAN_HEAD, 0], ['mom', rel(p[2], s0) + 0.35]), actions: [A('hop', rel(wt(12, 0), s0) - 0.12, { height: 0.09, seconds: 0.55 }), A('point', rel(p[0], s0) - 0.2, { points: 3, height: 'high', hand: 'right', seconds: Math.max(1.4, p[2] - p[0] + 0.7) })] }),
    mom: mom([0.0, 0, -2.35], { rot: [0, 0.75, 0], gaze: look(['leo', 0]), actions: [A('nod', 0.35, { nods: 1, amount: 10, seconds: 0.9 }), A('clap', Math.max(1.1, s1 - s0 - 1.35), { claps: 2, seconds: 1.3 })] }),
  }, cam([K(0, [...full('leo'), ...FAN_BOX], { yaw: 0.34, elev: -0.06 }), K(s1 - s0, [...full('leo'), { a: 'mom', h: 1.02 }, ...FAN_BOX], { yaw: 0.16, elev: -0.04 })]), NIGHTL); }
{ const s0 = st(13), s1 = 70.5; const spins = [rel(wt(13, 0), s0), rel(wt(13, 4), s0) + 0.2];
  shot('B · Round and round and round it goes!', 13, s0, s1, BEDR(FAN(-10), [follow(0.1, -1.15, 0.6, { intensity: 9, color: '#ffe0a0', cone: 0.1 }), follow(0.9, -1.9, 1.0), fanSpot({ intensity: 7 }), stars([0.1, 0.65, -1.15], [...spins, spins[0] + 1.2, spins[1] + 1.1], { radius: 0.8, n: 24 }), twinkle([0.4, 1.5, -1.4], { radius: 1.6 })]), {
    mom: mom([0.9, 0, -1.9], { rot: [0, -0.35, 0], gaze: look(['leo', 0]), actions: [A('sway', rel(wt(13, 0), s0), { beats: 8, seconds: 8 * BEAT })] }),
    leo: leo([0.1, 0, -1.15], { rot: [0, -0.1, 0], actions: [A('twirl', spins[0], { seconds: 2.4 }), A('twirl', spins[1], { seconds: 2.2 })] }),
  }, cam([K(0, [...full('leo'), ...full('mom'), ...FAN_BOX], { yaw: -0.04, elev: -0.02 }), K(s1 - s0, [...full('leo'), ...full('mom'), ...FAN_BOX], { yaw: -0.04, elev: -0.02, zoom: 0.92 })], { dof: 0.8, float: 0 }), NIGHTL); }

// ======================= INSTRUMENTAL: through the starlight to the kitchen =======================
{ const s0 = 70.5, s1 = 77.5; // toward us, fireflies all around
  shot('B · A starlight walk', 13, s0, s1, BEDR(FAN(-10), [fireflies([0.5, 1.0, -1.2], { n: 90, box: [3.4, 1.8, 2.6], size: 0.05 }), follow(1.45, -2.7, 1.0), follow(0.72, -2.5, 0.6)]), {
    ...bedProps(),
    mom: mom([1.45, 0, -2.7], { motion: { type: 'path', to: [0.65, 0, -0.75], start: 0, end: 7.0 }, gaze: look(['front', 0], ['leo', 2.7], ['front', 5.2]) }),
    leo: leo([0.72, 0, -2.5], { motion: { type: 'path', to: [-0.08, 0, -0.55], start: 0, end: 7.0 }, gaze: look(['front', 0], ['mom', 3.0], ['front', 4.8]) }),
  }, cam([K(0, [...full('leo'), ...full('mom'), ...BED_BOX], { yaw: -0.12, elev: 0.06 }), K(s1 - s0, [...full('leo'), ...full('mom')], { yaw: -0.2, elev: 0.0 })], { dof: 1.1 }), NIGHTL); }
{ const s0 = 77.5, s1 = 85.0;
  shot('B · The sleeping kitchen', 13, s0, s1, KIT(FRIDGE(), CUP(), [follow(-2.9, -1.2, 1.0), follow(-3.1, -0.45, 0.6), spot(FRIDGE_AT, { radius: 0.9, intensity: 6, color: '#cfe4ff', on: [[4.6, 99]] }), stars([1.65, 1.2, -3.0], [4.8], { radius: 0.75 })]), {
    fruit: prop('fruit', [-2.6, 0.9, -3.5], 0.4), pot: prop('plant', [-3.5, 0.9, -3.52], 0.5, 0.4),
    mom: mom([-2.9, 0, -1.2], { motion: { type: 'path', to: [-0.9, 0, -1.8], start: 0, end: 7.5 } }),
    leo: leo([-3.1, 0, -0.45], { motion: { type: 'path', to: [-1.4, 0, -1.0], start: 0, end: 7.5 }, gaze: look(['front', 0], [[1.65, 1.2, -3.2], 4.6]) }),
  }, cam([K(0, [...full('leo'), ...full('mom')], { yaw: 0.42, elev: 0.0 }), K(4.6, [...full('leo'), ...full('mom'), [-1.0, 1.8, -3.2]], { yaw: 0.2, elev: 0.04 }), K(s1 - s0, [...full('leo'), ...full('mom'), ...FRIDGE_BOX], { yaw: -0.05, elev: 0.08 })], { dof: 0.8, transition: 'iris' }), NIGHTL); }
const M_R = [0.55, 0, -2.55], K_R = [-0.3, 0, -2.15];
{ const s0 = 85.0, s1 = st(14); const b0 = Math.ceil((s0 + 0.6 - 0.455) / BEAT) * BEAT + 0.455;
  shot('B · The tall blue fridge', 13, s0, s1, KIT(FRIDGE(), CUP(), [follow(-0.9, -1.8, 1.0), follow(-1.4, -1.0, 0.6), spot(FRIDGE_AT, { radius: 0.9, intensity: 9, color: '#cfe4ff' }), twinkle([1.65, 1.6, -2.9], { radius: 0.9, n: 22 })]), {
    mom: mom([-0.9, 0, -1.8], { motion: { type: 'path', to: M_R, start: 0, end: 4.2 }, turn_to: 'leo' }),
    leo: leo([-1.4, 0, -1.0], { motion: { type: 'path', to: K_R, start: 0, end: 3.6 }, rot: [0, 1.0, 0], gaze: look([[1.65, 1.75, -3.1], 0], ['mom', 4.6]), actions: [A('lookUp', 0.3, { seconds: 2.0 }), A('hop', rel(b0, s0) + 2 * BEAT, { height: 0.07, seconds: BEAT, repeats: 3 })] }),
  }, cam([K(0, [...full('leo'), ...FRIDGE_BOX], { yaw: -0.2, elev: -0.12 }), K(s1 - s0, [...full('leo'), ...full('mom'), ...FRIDGE_BOX], { yaw: -0.44, elev: -0.06 })], { dof: 0.8 }), NIGHTL); }

// ---- FRIDGE: the door opens and its light floods the dark ----
const cool = (o = {}) => spot([0.55, 0.7, -2.4], { from: [1.65, 1.35, -3.0], radius: 1.0, intensity: 7, cone: 0.09, pool: 0.22, color: '#cdeaff', ...o });
{ const s0 = st(14), s1 = st(15); const op = rel(wt(14, 3), s0) - 0.5;
  shot('B · This is a fridge, nice and cold!', 14, s0, s1, KIT(FRIDGE(DOOR(op)), CUP(), [follow(M_R[0], M_R[2], 1.0), follow(K_R[0], K_R[2], 0.6), cool({ on: [[op + 0.2, 99]] }), stars([1.55, 1.1, -2.75], [op + 0.6, op + 1.8], { radius: 0.75, color: '#d4f0ff', color2: '#ffffff', n: 30 })]), {
    mom: mom(M_R, { rot: [0, 1.45, 0], gaze: look(['leo', 0], [[1.65, 1.0, -3.1], op - 0.2], ['leo', op + 1.8]), actions: [A('greet', op - 0.4, { seconds: 1.3 }), A('present', op + 1.0, { hand: 'left', seconds: 2.6 })] }),
    leo: leo(K_R, { rot: [0, 1.3, 0], gaze: look(['mom', 0], [[1.65, 1.0, -3.1], op + 0.2]), actions: [A('hop', op + 0.85, { height: 0.07, seconds: 0.6 })] }),
  }, cam([K(0, [...full('mom'), ...full('leo'), ...FRIDGE_BOX], { yaw: -0.12, elev: 0.04 }), K(s1 - s0, [...full('mom'), ...full('leo'), ...FRIDGE_BOX], { yaw: -0.36, elev: 0.0, zoom: 0.92 })], { dof: 0.9 }), COLD); }
{ const s0 = st(15), s1 = st(16); const p = [2, 3, 4].map((n) => wt(15, n));
  shot('B · Oh, a fridge! Fridge, fridge!', 15, s0, s1, KIT(FRIDGE(DOOR(-10)), CUP(), [follow(K_R[0], K_R[2], 0.6), follow(0.55, -2.55, 1.0), cool(), stars([1.55, 1.15, -2.75], p.map((t) => rel(t, s0)), { radius: 0.65, color: '#d4f0ff' })]), {
    leo: leo(K_R, { rot: [0, 1.3, 0], gaze: look([[1.65, 1.0, -3.1], 0], ['mom', rel(p[2], s0) + 0.35]), actions: [A('hop', rel(wt(15, 0), s0) - 0.12, { height: 0.09, seconds: 0.55 }), A('point', rel(p[0], s0) - 0.2, { points: 3, height: 'level', hand: 'right', seconds: Math.max(1.4, p[2] - p[0] + 0.7) })] }),
    mom: mom([0.55, 0, -2.55], { rot: [0, -1.0, 0], gaze: look(['leo', 0]), actions: [A('nod', 0.5, { nods: 2, amount: 10, seconds: 1.6 })] }),
  }, cam([K(0, [...full('leo'), ...FRIDGE_BOX], { yaw: -0.3, elev: -0.06 }), K(s1 - s0, [...full('leo'), { a: 'mom', h: 1.02 }, ...FRIDGE_BOX], { yaw: -0.46, elev: -0.02 })]), COLD); }
{ const s0 = st(16), s1 = st(17); const close = rel(s1, s0) - 1.0; const c = [0, 1, 2].map((n) => rel(wt(16, n), s0));
  shot('B · Cold, cold, cold inside!', 16, s0, s1, KIT(FRIDGE(DOOR(-10, close)), CUP(), [follow(K_R[0], K_R[2], 0.6, { color: '#d4ecff' }), follow(M_R[0], M_R[2], 1.0, { color: '#d4ecff' }), cool(), fireflies([0.4, 1.4, -2.0], { n: 80, color: '#e8f6ff', box: [2.6, 2.0, 1.6], size: 0.045 }), stars([0.6, 1.2, -2.0], c, { radius: 1.0, color: '#d4f0ff', color2: '#ffffff', n: 22 })]), {
    mom: mom(M_R, { rot: [0, 0.5, 0], gaze: look(['leo', 0]), actions: [A('nod', c[2], { nods: 2, amount: 10, seconds: 1.2 }), A('shiver', c[0] + 0.3, { seconds: 1.8, shakes: 3 })] }),
    leo: leo(K_R, { rot: [0, 0.2, 0], gaze: look(['front', 0], ['mom', rel(wt(16, 3), s0)]), actions: [A('shiver', c[0] - 0.15, { seconds: Math.max(2.4, wt(16, 3) - wt(16, 0) + 0.6), shakes: 4 }), A('yay', rel(wt(16, 3), s0) + 0.7, { height: 0.04, seconds: 1.2 })] }),
  }, cam([K(0, [...waist('leo'), ...waist('mom')], { yaw: 0.02, elev: -0.02 }), K(s1 - s0, [...full('leo'), ...full('mom'), ...FRIDGE_BOX], { yaw: -0.2, elev: 0.04 })], { dof: 1.1 }), COLD); }

// ---- CUP: a golden light for the cup ----
const M_C = [1.7, 0, -1.34], K_C = [1.04, 0, -1.55]; // mirrored: Mommy kneels on the right
{ const s0 = st(17), s1 = st(18); const give = rel(wt(17, 4), s0); const nm = rel(wt(17, 3), s0);
  shot('B · This is a cup, take a sip!', 17, s0, s1, KIT(FRIDGE(), CUP([{ t: 0, who: 'mom', hands: 'left', at: 'chest' }, { t: r2(give - 0.5), who: 'mom', hands: 'left', at: 'give', to: 'leo', blend: 0.5 }, { t: r2(give + 0.15), who: 'leo', hands: 'both', at: 'chest', blend: 0.8 }]), [follow(M_C[0], M_C[2], 0.8), follow(K_C[0], K_C[2], 0.6), spot([1.35, 0.6, -1.4], { radius: 0.55, intensity: 6, cone: 0.1, color: '#ffd878', on: [[nm - 0.15, 99]] }), stars([1.35, 0.75, -1.35], [nm, give + 1.0], { radius: 0.4, n: 20, size: 0.07 })]), {
    mom: mom(M_C, { rot: [0, yawTo(M_C, K_C) + 0.35, 0], gaze: look(['leo', 0]), actions: [A('kneel', 0, { down: 1.0, seconds: 30, hold: true, offset: 1.5 })] }),
    leo: leo(K_C, { rot: [0, yawTo(K_C, M_C) - 0.45, 0], gaze: look(['mom', 0], [[1.35, 0.55, -1.4], give - 0.4], ['mom', rel(en(17), s0) - 0.2]) }),
  }, cam([K(0, [...full('mom'), ...full('leo')], { yaw: -0.04, elev: 0.04 }), K(s1 - s0, [{ a: 'mom', h: 0.3 }, { a: 'mom', h: 1.0 }, { a: 'leo', h: 0.15 }, { a: 'leo', h: 1.06 }], { yaw: -0.02, elev: 0.02 })], { dof: 1.2 }), NIGHTL); }
const KC2 = [1.15, 0, -1.05], MC2 = [2.1, 0, -1.6];
{ const s0 = st(18), s1 = st(19); const c = [2, 3, 4].map((n) => wt(18, n));
  const keys = [{ t: 0, who: 'leo', at: 'chest' }, ...c.flatMap((t, k) => [{ t: r2(rel(t, s0) - 0.3), who: 'leo', at: 'show', blend: 0.3 }, ...(k < 2 ? [{ t: r2(rel(t, s0) + 0.2), who: 'leo', at: 'chest', blend: 0.3 }] : [])])];
  shot('B · Oh, a cup! Cup, cup!', 18, s0, s1, KIT(FRIDGE(), CUP(keys), [follow(KC2[0], KC2[2], 0.6, { intensity: 8, color: '#ffe2a0' }), follow(MC2[0], MC2[2], 1.0), stars([1.15, 0.9, -0.9], c.map((t) => rel(t, s0)), { radius: 0.55, n: 20, size: 0.08 })]), {
    leo: leo(KC2, { rot: [0, 0.05, 0], gaze: look(['front', 0]), actions: [A('hop', rel(wt(18, 0), s0) - 0.1, { height: 0.07, seconds: 0.5 })] }),
    mom: mom(MC2, { rot: [0, -0.75, 0], gaze: look(['leo', 0]), actions: [A('nod', 0.35, { nods: 1, amount: 10, seconds: 0.9 }), A('clap', Math.max(1.1, s1 - s0 - 1.35), { claps: 2, seconds: 1.3 })] }),
  }, cam([K(0, [...waist('leo'), { a: 'mom', h: 0.7 }, { a: 'mom', h: 1.02 }], { yaw: -0.16, elev: -0.04 }), K(s1 - s0, [...bust('leo', 0.3), { a: 'mom', h: 0.85 }, { a: 'mom', h: 1.0 }], { yaw: 0.0, elev: -0.02 })], { dof: 1.4 }), NIGHTL); }
{ const s0 = st(19), s1 = st(20); const sips = [0, 1, 2, 3, 4].map((n) => wt(19, n));
  const keys = [{ t: 0, who: 'leo', at: 'chest' }, ...sips.flatMap((t, k) => [{ t: r2(rel(t, s0) - 0.2), who: 'leo', at: 'mouth', tilt: 0.7, blend: 0.22 }, { t: r2(rel(t, s0) + 0.16), who: 'leo', at: 'mouth', tilt: 0.15, drop: 0.075, blend: 0.22 }]), { t: r2(rel(en(19), s0) + 0.1), who: 'leo', at: 'chest', blend: 0.6 }].filter((k, i, a) => i === 0 || k.t > a[i - 1].t);
  shot('B · Sip, sip, sip, sip, sip!', 19, s0, s1, KIT(FRIDGE(), CUP(keys), [follow(KC2[0], KC2[2], 0.6, { intensity: 8, color: '#ffe2a0' }), follow(MC2[0], MC2[2], 1.0), stars([1.15, 1.15, -0.95], sips.map((t) => rel(t, s0)), { radius: 0.5, n: 10, size: 0.06 })]), {
    mom: mom(MC2, { rot: [0, -0.7, 0], gaze: look(['leo', 0]), actions: [A('clap', rel(sips[0], s0), { claps: 5, seconds: sips[4] - sips[0] + 0.5 })] }),
    leo: leo(KC2, { rot: [0, 0.4, 0], gaze: look(['front', 0], ['mom', rel(en(19), s0) + 0.3]), actions: [A('yay', rel(en(19), s0) + 0.9, { height: 0.05, seconds: 1.0 })] }),
  }, cam([K(0, [...waist('leo'), { a: 'mom', h: 0.7 }, { a: 'mom', h: 1.02 }], { yaw: -0.1, elev: 0.02 }), K(s1 - s0, [...bust('leo', 0.3), { a: 'mom', h: 0.8 }, { a: 'mom', h: 1.0 }], { yaw: -0.24, elev: 0.04 })], { dof: 1.4 }), NIGHTL); }

// ======================= THE GRAND RECAP: everything he knows, told by light =======================
{ const s0 = st(20), s1 = st(21); const know = rel(wt(20, 3), s0);
  shot('B · Mommy, Mommy, now I know!', 20, s0, s1, KIT(FRIDGE(), CUP(), [follow(1.2, -1.6, 0.8), follow(2.6, -0.6, 0.6), spot([1.45, 0.6, -1.45], { radius: 1.0, intensity: 9, cone: 0.13, color: '#ffd0b0' }), stars([1.45, 1.15, -1.4], [know, know + 1.1], { radius: 0.85, n: 30, color: '#ff9fc4', color2: '#ffe27a' })]), {
    mom: mom([1.2, 0, -1.6], { rot: [0, 0.9, 0], gaze: look(['leo', 0]), actions: [A('kneel', 0, { down: 0.9, seconds: 30, hold: true }), A('hug', know - 0.3, { base: 'kneel', seconds: 2.6 })] }),
    leo: leo([2.6, 0, -0.6], { motion: { type: 'path', to: [1.75, 0, -1.25], start: 0.2, end: 1.6 }, turn_to: 'mom', gaze: look(['mom', 0]), actions: [A('hug', know - 0.2, { seconds: 2.4 })] }),
  }, cam([K(0, [...full('mom'), ...full('leo')], { yaw: 0.1, elev: 0.0 }), K(s1 - s0, [{ a: 'mom', h: 0.35 }, { a: 'mom', h: 0.98 }, { a: 'leo', h: 0.3 }, { a: 'leo', h: 1.08 }], { yaw: 0.36, elev: 0.02 })], { dof: 1.4 }), NIGHTL); }
{ const s0 = st(21), cut = wt(21, 2) - 0.15; const a = rel(wt(21, 0), s0), b = rel(wt(21, 1), s0); const c = wt(21, 2) - cut, d = wt(21, 4) - cut;
  shot('B · Recap · sofa, TV', 21, s0, cut, LIV(TV(b - 0.1), DARK, [follow(1.0, -1.2, 0.6), follow(-2.3, -1.35, 1.0), spot(SOFA_AT, { radius: 1.1, intensity: 13, cone: 0.17, on: [[a - 0.15, b - 0.2]] }), spot([3.3, 0.8, -0.55], { from: [1.8, 3.9, 1.2], radius: 0.85, intensity: 11, cone: 0.17, on: [[b - 0.1, 99]] }), stars([-0.6, 0.95, -2.8], [a], { radius: 1.0 }), stars([3.25, 1.05, -0.6], [b], { radius: 0.8 })]), {
    sofa: prop('sofa', SOFA, 1.9, 0, { pop: [r2(a)] }), plant: prop('plant', [-2.25, 0, -3.35], 0.89, 0.3),
    leo: leo([1.0, 0, -1.2], { rot: [0, -0.6, 0], gaze: look([SOFA_AT, 0], [TV_SCREEN, b - 0.2]), actions: [A('point', a - 0.15, { points: 1, height: 'low', hand: 'right', seconds: 0.8 }), A('point', b - 0.1, { points: 1, height: 'level', hand: 'left', seconds: 0.8 })] }),
    mom: mom([-2.3, 0, -1.35], { rot: [0, 1.0, 0], gaze: look(['leo', 0]) }),
  }, cam([K(0, [...full('leo'), { a: 'mom', h: 1.02 }, ...SOFA_BOX, ...TV_BOX], { yaw: -0.04, elev: 0.08 }), K(cut - s0, [...full('leo'), { a: 'mom', h: 1.02 }, ...SOFA_BOX, ...TV_BOX], { yaw: 0.08, elev: 0.06, zoom: 0.95 })], { dof: 0.4 }), NIGHTL);
  shot('B · Recap · bed and fan', 21, cut, st(22), BEDR(FAN(d - 0.2), [follow(0.6, -1.6, 0.6), follow(1.35, -2.0, 1.0), bedSpot({ intensity: 15, cone: 0.17, on: [[c - 0.15, d - 0.2]] }), fanSpot({ intensity: 14, cone: 0.07, on: [[d - 0.15, 99]] }), stars([-1.4, 0.9, -2.45], [c], { radius: 0.95 }), stars([2.75, 1.2, -0.55], [d], { radius: 0.75 })]), {
    bed: prop('bed', BED, 1.64, Math.PI / 2, { pop: [r2(c)] }), teddy: prop('teddy', [-2.55, 0, -2.2], 0.39, 0.5),
    leo: leo([0.6, 0, -1.6], { rot: [0, 0.2, 0], gaze: look([BED_AT, 0], [FAN_HEAD, d - 0.2]), actions: [A('point', c - 0.1, { points: 1, height: 'low', hand: 'right', seconds: 0.8 }), A('point', d - 0.1, { points: 1, height: 'high', hand: 'left', seconds: 0.9 })] }),
    mom: mom([1.35, 0, -2.0], { rot: [0, -0.5, 0], gaze: look(['leo', 0]) }),
  }, cam([K(0, [...full('leo'), ...BED_BOX, ...FAN_BOX], { yaw: -0.08, elev: 0.06 }), K(st(22) - cut, [...full('leo'), ...BED_BOX, ...FAN_BOX], { yaw: 0.04, elev: 0.06, zoom: 0.95 })], { dof: 0.4 }), NIGHTL); }
{ const s0 = st(22), s1 = st(23); const f = rel(wt(22, 0), s0), cp = rel(wt(22, 2), s0), yes = rel(wt(22, 3), s0);
  shot('B · Fridge and cup — yes, I can!', 22, s0, s1, KIT(FRIDGE(null, { pop: [r2(f)] }), CUP([{ t: 0, who: 'leo', at: 'chest' }, { t: r2(cp - 0.2), who: 'leo', at: 'show', blend: 0.4 }]), [follow(0.4, -2.0, 0.6, { intensity: 8 }), follow(-0.7, -1.9, 1.0), spot(FRIDGE_AT, { radius: 0.9, intensity: 12, cone: 0.16, color: '#cfe4ff', on: [[f - 0.15, 99]] }), stars([1.65, 1.15, -2.95], [f], { radius: 0.8 }), stars([0.45, 0.8, -1.7], [cp, yes], { radius: 0.5, n: 18, size: 0.08 })]), {
    leo: leo([0.4, 0, -2.0], { rot: [0, 0.25, 0], gaze: look([[1.65, 1.1, -3.1], 0], ['front', cp - 0.2]), actions: [A('hop', yes - 0.15, { height: 0.08, seconds: 0.6, repeats: 2 })] }),
    mom: mom([-0.7, 0, -1.9], { rot: [0, 0.8, 0], gaze: look(['leo', 0]), actions: [A('nod', 0.35, { nods: 1, amount: 10, seconds: 0.9 }), A('clap', Math.max(1.1, s1 - s0 - 1.35), { claps: 2, seconds: 1.3 })] }),
  }, cam([K(0, [...full('leo'), { a: 'mom', h: 1.02 }, ...FRIDGE_BOX], { yaw: -0.32, elev: -0.02 }), K(s1 - s0, [...full('leo'), { a: 'mom', h: 1.02 }, ...FRIDGE_BOX], { yaw: -0.14, elev: -0.02, zoom: 0.92 })], { dof: 0.9 }), NIGHTL); }
const party = () => [follow(-0.35, -0.85, 0.6, { intensity: 6.5 }), follow(0.55, -1.35, 1.0, { intensity: 6.5 }), spot([-1.9, 0.2, -2.6], { from: [-0.4, 3.9, -2.0], radius: 0.9, intensity: 4, cone: 0.12, color: '#ff9fd0' }), spot([1.7, 0.2, -2.6], { from: [0.4, 3.9, -2.0], radius: 0.9, intensity: 4, cone: 0.12, color: '#8fd8ff' }), spot(SOFA_AT, { radius: 1.1, intensity: 4, color: '#ffd878' }), twinkle([0, 1.8, -2.0], { radius: 2.2, n: 50, rate: 0.5 })];
{ const s0 = st(23), s1 = st(24); const beats = [1, 2, 3, 4].map((k) => 0.1 + k * 2 * BEAT).filter((t) => t < s1 - s0 - 0.5);
  shot('B · Learn and play, every day', 23, s0, s1, LIV(TV(-10), DARK, [...party(), stars([0.1, 1.45, -1.1], beats, { radius: 1.2, n: 26, color: '#ffe27a', color2: '#ff9fc4' })]), {
    ...livingProps(),
    mom: mom([0.55, 0, -1.35], { rot: [0, -0.35, 0], gaze: look(['front', 0], ['leo', 3 * BEAT], ['front', 5 * BEAT]), actions: [A('dance', 0.1, { seconds: 4 * BEAT }), A('sway', 0.1 + 4 * BEAT, { beats: 4, seconds: 4 * BEAT, arms: 'up' })] }),
    leo: leo([-0.35, 0, -0.85], { rot: [0, 0.3, 0], gaze: look(['front', 0], ['mom', 3 * BEAT], ['front', 5 * BEAT]), actions: [A('dance', 0.1, { seconds: 4 * BEAT }), A('sway', 0.1 + 4 * BEAT, { beats: 4, seconds: 4 * BEAT, arms: 'up' })] }),
  }, cam([K(0, [...full('leo'), ...full('mom'), ...SOFA_BOX], { yaw: 0.26, elev: 0.02 }), K(s1 - s0, [...full('leo'), ...full('mom')], { yaw: -0.18, elev: -0.04 })], { dof: 1.0, transition: 'iris' }), NIGHTL); }
{ const s0 = st(24), s1 = 143.6; const hips = [0, 1, 2].map((n) => wt(24, n)); const hooray = rel(wt(24, 3), s0);
  shot('B · Hip, hip, hip, hooray!', 24, s0, s1, LIV(TV(-10), DARK, [...party(), ...hips.map((t, k) => stars([[-1.2, 1.5, -1.4], [1.4, 1.7, -1.6], [0.1, 2.0, -1.7]][k], [rel(t, s0)], { radius: 0.5, n: 20 })), stars([0.1, 1.7, -1.2], [hooray, hooray + 0.7, hooray + 1.5], { radius: 1.6, n: 60, color: '#ffd76a', color2: '#ff9fc0', size: 0.13 })]), {
    ...livingProps(false),
    mom: mom([0.55, 0, -1.35], { rot: [0, -0.3, 0], gaze: look(['leo', 0], ['front', hooray - 0.2]), actions: [...hips.map((t) => A('hop', rel(t, s0) - 0.15, { height: 0.05, seconds: 0.5 })), A('cheer', hooray - 0.2, { height: 0.08, seconds: 1.3, repeats: 2 })] }),
    leo: leo([-0.35, 0, -0.85], { rot: [0, 0.25, 0], gaze: look(['front', 0]), actions: [...hips.map((t) => A('hop', rel(t, s0) - 0.15, { height: 0.09, seconds: 0.5 })), A('jump', hooray - 0.3, { height: 0.24, seconds: 1.2 }), A('yay', hooray + 1.0, { height: 0.06, seconds: 1.4 })] }),
  }, cam([K(0, [...full('leo'), ...full('mom')], { yaw: -0.18, elev: -0.06 }), K(s1 - s0, [...full('leo'), ...full('mom'), [0.1, 2.35, -1.2]], { yaw: 0.04, elev: -0.1 })], { dof: 0.9 }), NIGHTL); }

// ======================= SWEET DREAMS =======================
const cuddle = (extraL = [], extraM = [], gm, gl) => ({
  mom: mom([SOFA[0] - 0.42, 0, SOFA[2]], { ride: { equip: 2, seat: 'a', lift: 0.09 }, gaze: gm, actions: [hold('sitRelax', 30), ...extraM] }),
  leo: leo([SOFA[0] + 0.4, 0, SOFA[2]], { ride: { equip: 2, seat: 'b', lift: 0.06 }, gaze: gl, actions: [hold('sitRelax', 30, { short: 'yes' }), ...extraL] }),
});
{ const s0 = 143.6, s1 = 153.5;
  shot('B · Waving goodnight', 24, s0, s1, LIV(TV(-10), WARM, [SEATS_SOFA, spot([-0.6, 0.7, -2.9], { radius: 1.15, intensity: 8, cone: 0.1 }), twinkle([-0.6, 1.9, -2.6], { radius: 1.8 })]), {
    ...livingProps(),
    ...cuddle([A('wave', 2.6, { base: 'sitShort', hand: 'left', waves: 4, seconds: 2.8 }), A('wave', 6.4, { base: 'sitShort', hand: 'left', waves: 3, seconds: 2.4 })], [A('wave', 3.0, { base: 'sit', hand: 'right', waves: 3, seconds: 2.6 })], look(['leo', 0], ['front', 2.4], ['leo', 6.6]), look(['mom', 0], ['front', 2.2], ['mom', 9.2])),
  }, cam([K(0, [...full('mom'), ...full('leo'), ...SOFA_BOX], { yaw: 0.2, elev: 0.1 }), K(s1 - s0, [{ a: 'mom', h: 0.25 }, { a: 'mom', h: 1.0 }, { a: 'leo', h: 0.1 }, { a: 'leo', h: 1.08 }], { yaw: -0.06, elev: 0.04 })], { dof: 1.2, transition: 'dissolve' }), COSY); }
{ const s0 = 153.5, s1 = END; // the lights go down; the stars stay
  shot('B · Sweet dreams', 24, s0, s1, LIV(TV(-10), WARM, [SEATS_SOFA, spot([-0.6, 0.7, -2.9], { radius: 1.15, intensity: 8, cone: 0.12, on: [[0, 8.5]] }), twinkle([0, 2.1, -2.8], { radius: 3.0, n: 70, rate: 0.2, color: '#fff0a0' }), stars([-0.6, 1.9, -2.6], [1.0, 5.0], { radius: 1.4, n: 30 })]), {
    ...livingProps(),
    ...cuddle([], [], look(['leo', 0], ['front', 6]), look(['mom', 0], ['front', 6.3])),
  }, cam([K(0, [...full('mom'), ...full('leo'), ...SOFA_BOX], { yaw: -0.06, elev: 0.08, top: 0.36 }), K(s1 - s0, [[-2.6, 0.1, -3.3], [2.4, 2.7, -3.3], [3.4, 0.2, 0.0]], { yaw: 0.1, elev: 0.1, top: 0.32 })], { dof: 0.5, transition: 'dissolve' }), COSY); }

// closer framing, and plain cuts instead of the iris that held black frames
for (const s of shots) { s.camera.transition = 'cut'; for (const k of s.camera.keys || []) k.zoom = Math.round((k.zoom ?? 1) * (/sofa, soft and wide|Recap/.test(s.title) ? 1.02 : 0.9) * 100) / 100; }
await write({ watermark: true, lettering: 'brand', title_seconds: 4, sky: 'storybook', clouds: 'few', hills: 'rolling', trees: 'some', dressing: 'none', river: 'none', houses: 'few', wind: 'calm', birds: 'none', detail: 'focus', title_text: 'My Little Home', end_text: 'Sweet dreams!', title_card: true, end_card: true, karaoke: true, fade_in_out: true });
