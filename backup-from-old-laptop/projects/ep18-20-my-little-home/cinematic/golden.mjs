// Version A — "GOLDEN DAY": a warm storybook film. One day told by light: morning in the living room → a soft afternoon
// nap → a golden kitchen → sunset play → a lamp-lit goodnight. Close, tender two-shots at the child's eye level, a camera
// that floats and pushes in, focus that travels from a face to the thing being named, dust in the window light, hands on
// shoulders. One action per shot; the named object is always fully in the picture.
import { BEAT, st, en, wt, END, r2, project, A, hold, look, yawTo, full, waist, bust, K, ROOM, SOFA, SOFA_BOX, SEATS_SOFA, TV, TV_SCREEN, TV_BOX, BED, BED_BOX, NIGHT, LIE, BLANKET, FAN, FAN_HEAD, FAN_BOX, FRIDGE, DOOR, FRIDGE_BOX, CUP } from './common.mjs';
const { shot, write, mom, leo, prop } = project('golden');
const rel = (t, s0) => r2(t - s0);

// ---------- light: the same home at five times of day ----------
const grade = (o) => ({ exposure: 1.0, sat: 1.07, contrast: 1.05, temp: 0.1, shadows: '#1a1840', highlights: '#fff2de', vignette: 0.3, bloom: 0.42, threshold: 0.86, ...o });
const LIGHT = {
  morning: { preset: 'morning', grade: grade({}), cine: { hemi: { sky: '#d9e2ff', ground: '#c98f62', i: 0.8 }, sun: { color: '#ffc983', i: 2.3, pos: [-4, 4, 4] }, rim: { color: '#ffd7a0', i: 1.5 }, env: 0.42 } },
  nap: { preset: 'sunset', grade: grade({ temp: -0.04, exposure: 1.02, shadows: '#1c1648', bloom: 0.5 }), cine: { hemi: { sky: '#b7adff', ground: '#a06a58', i: 0.66 }, sun: { color: '#ffcf9e', i: 1.6, pos: [4, 3, 3.5] }, rim: { color: '#ffc48c', i: 1.3 }, env: 0.32 } },
  gold: { preset: 'day', grade: grade({ temp: 0.12 }), cine: { hemi: { sky: '#e4efff', ground: '#c9a06a', i: 0.85 }, sun: { color: '#ffd391', i: 2.2, pos: [-3.5, 4, 4] }, rim: { color: '#ffe1a8', i: 1.4 }, env: 0.45 } },
  sunset: { preset: 'sunset', grade: grade({ temp: 0.1, sat: 1.08, bloom: 0.55, threshold: 0.8, shadows: '#2a1050' }), cine: { hemi: { sky: '#c4c8ff', ground: '#a87860', i: 0.78 }, sun: { color: '#ffb87c', i: 1.9, pos: [5, 2.6, 3.5] }, rim: { color: '#ffc488', i: 1.8 }, env: 0.34 } },
  night: { preset: 'night', grade: grade({ temp: 0.18, exposure: 1.04, vignette: 0.4, bloom: 0.65, threshold: 0.72, shadows: '#101650' }), cine: { hemi: { sky: '#8794e0', ground: '#6a4038', i: 0.6 }, sun: { color: '#ffbf80', i: 1.15, pos: [2.5, 3, 4] }, rim: { color: '#9fb4ff', i: 1.4 }, env: 0.2 } },
};
const M_AM = { ceil: 0.3, lamps: 0.8, dome: 0.35 }, M_NAP = { ceil: 0.16, lamps: 1.5, dome: 0.25 }, M_PM = { ceil: 0.34, lamps: 0.7, dome: 0.35 }, M_EVE = { ceil: 0.18, lamps: 1.7, dome: 0.35 }, M_NIGHT = { ceil: 0.06, lamps: 2.4, dome: 0.3 };
const beam = (from, to, o = {}) => ({ type: 'sunbeam', from, to, r0: 0.45, r1: 1.0, color: '#ffd59a', opacity: 0.13, ...o });
const motes = (at, o = {}) => ({ type: 'motes', at, box: [3, 2.1, 2], n: 80, color: '#ffe6b0', opacity: 0.65, size: 0.022, ...o });
const LIV = (tv = TV(), light = M_AM, extra = []) => [ROOM('living', light), tv, ...extra, beam([-0.9, 2.3, -3.7], [0.5, 0.0, -1.2]), motes([0, 1.4, -1.8])];
const BEDR = (fan = FAN(), light = M_NAP, extra = []) => [ROOM('bedroom', light), fan, NIGHT, ...extra, beam([0.9, 2.3, -3.7], [-0.6, 0.0, -1.6], { color: '#ffbd8a', opacity: 0.11 }), motes([-0.2, 1.3, -1.9], { color: '#ffd9b8' })];
const KIT = (fridge = FRIDGE(), cup = CUP(), extra = []) => [ROOM('kitchen', M_PM), fridge, cup, ...extra, beam([-1.4, 2.5, -3.7], [0.0, 0.0, -1.3], { opacity: 0.1 }), motes([-0.4, 1.4, -2.0], { n: 60 })];
const livingProps = (plant = true) => ({ sofa: prop('sofa', SOFA, 1.9), ...(plant ? { plant: prop('plant', [-2.25, 0, -3.35], 0.89, 0.3) } : {}) });
const bedProps = () => ({ bed: prop('bed', BED, 1.64, Math.PI / 2), teddy: prop('teddy', [-2.55, 0, -2.2], 0.39, 0.5) });
const kitchenProps = () => ({ fruit: prop('fruit', [-2.6, 0.9, -3.5], 0.4), pot: prop('plant', [-3.5, 0.9, -3.52], 0.5, 0.4) });
const cam = (keys, o = {}) => ({ preset: 'group', keys, float: 1, dof: 1.0, ...o });
const F = (t, at, depth = 0.8) => ({ t: r2(t), at, depth });

// ======================= MORNING · LIVING ROOM =======================
const M_L = [0.62, 0, -1.25], K_L = [-0.22, 0, -1.15];
{ const s0 = 0, s1 = 5.2; // the sun on the sofa; the camera drifts back as Mommy kneels, ready for her boy
  shot('A · Dawn in the living room', 0, s0, s1, LIV(), {
    ...livingProps(),
    mom: mom(M_L, { rot: [0, -0.9, 0], actions: [A('kneel', 2.2, { down: 1.0, seconds: 30, hold: true })], gaze: look([[-1.6, 1.5, -3.4], 0], [[-3.0, 0.8, -0.2], 2.4]) }),
    leo: leo([-3.1, 0, -0.2], { motion: { type: 'path', to: K_L, start: 2.6, end: 5.2 + 0.01 } }),
  }, cam([K(0, [[-1.7, 0.2, -3.4], [0.5, 2.4, -3.4]], { yaw: -0.28, elev: 0.1, top: 0.3 }), K(5.2, [[-2.0, 0, -2.4], [1.2, 2.45, -2.4], { a: 'mom', h: 0 }], { yaw: 0.06, elev: 0.08, top: 0.3 })], { dof: 0.7, transition: 'cut' }), LIGHT.morning); }
{ const s0 = 5.2, s1 = st(0); // he arrives; her hand finds his back
  shot('A · Leo toddles into Mommy\'s arms', 0, s0, s1, LIV(), {
    ...livingProps(),
    mom: mom(M_L, { rot: [0, -1.15, 0], actions: [A('kneel', 0, { down: 0.9, seconds: 30, hold: true, offset: 1.5 })], gaze: look(['leo', 0]), touch: [{ from: 0.5, hand: 'left', a: 'leo', bone: 'lShoulder', d: [0.03, 0.0, -0.08] }] }),
    leo: leo(K_L, { rot: [0, 1.0, 0], gaze: look(['mom', 0]), actions: [A('hop', 0.25, { height: 0.04, seconds: 0.6 })] }),
  }, cam([K(0, [...full('leo'), ...full('mom')], { yaw: 0.18, elev: 0.1, top: 0.32 }), K(s1 - s0, [...waist('leo'), ...waist('mom')], { yaw: 0.06, elev: 0.08, top: 0.3 })], { dof: 1.1 }), LIGHT.morning); }
const KNEEL = (more = {}) => mom(M_L, { rot: [0, -1.1, 0], actions: [A('kneel', 0, { down: 0.9, seconds: 30, hold: true, offset: 1.5 }), ...(more.actions || [])], ...(more.gaze ? { gaze: more.gaze } : {}), ...(more.touch ? { touch: more.touch } : {}) });
{ const s0 = st(0), s1 = st(1); // "Mommy, Mommy, what is this?" — eyes to Mommy, then both to the sofa
  shot('A · Mommy, Mommy, what is this?', 0, s0, s1, LIV(), {
    ...livingProps(false),
    mom: KNEEL({ gaze: look(['leo', 0], [[-0.9, 0.6, -3.2], rel(wt(0, 3), s0)]) }),
    leo: leo(K_L, { rot: [0, 0.85, 0], gaze: look(['mom', 0], [[-0.9, 0.6, -3.2], rel(wt(0, 3), s0) - 0.15], ['mom', rel(en(0), s0)]), actions: [A('point', rel(wt(0, 3), s0) - 0.25, { points: 1, seconds: 1.5, height: 'low', hand: 'right' })] }),
  }, cam([K(0, [...full('leo'), ...waist('mom')], { yaw: -0.22, elev: 0.1, bottom: 0.22 }), K(s1 - s0, [...full('leo'), ...waist('mom'), ...SOFA_BOX], { yaw: 0.05, elev: 0.13, bottom: 0.22 })], { dof: 1.2, focus: [F(0, { a: 'leo', h: 0.75 }), F(rel(wt(0, 3), s0), { a: 'leo', h: 0.75 }), F(rel(wt(0, 3), s0) + 0.9, [-0.7, 0.7, -2.6], 1.8)] }), LIGHT.morning); }
{ const s0 = st(1), s1 = st(2); // "Tell me, tell me" — close on his hopeful face
  shot('A · Tell me, tell me, what is this?', 1, s0, s1, LIV(), {
    ...livingProps(false),
    mom: KNEEL({ gaze: look(['leo', 0]), actions: [A('nod', rel(wt(1, 4), s0), { nods: 2, amount: 11, seconds: 1.4 })] }),
    leo: leo(K_L, { rot: [0, 0.55, 0], gaze: look(['mom', 0], ['front', rel(wt(1, 2), s0)], ['mom', rel(wt(1, 4), s0)]), actions: [A('hop', rel(wt(1, 0), s0) - 0.1, { height: 0.05, seconds: 0.55 }), A('hop', rel(wt(1, 2), s0) - 0.1, { height: 0.05, seconds: 0.55 })] }),
  }, cam([K(0, [...bust('leo', 0.2), { a: 'mom', h: 0.75 }, { a: 'mom', h: 1.04 }], { yaw: -0.38, elev: 0.06 }), K(s1 - s0, [...bust('leo', 0.3), { a: 'mom', h: 0.8 }, { a: 'mom', h: 1.02 }], { yaw: -0.2, elev: 0.04 })], { dof: 1.5 }), LIGHT.morning); }

// ---- SOFA ----
const M_S = [0.75, 0, -1.9], K_S = [-1.65, 0, -1.55];
{ const s0 = st(2), s1 = st(3); const nm = rel(wt(2, 3), s0); // rack focus from her to the sofa as she names it
  shot('A · This is a sofa, soft and wide!', 2, s0, s1, LIV(TV(), M_AM), {
    sofa: prop('sofa', SOFA, 1.9, 0, { pop: [r2(nm)] }),
    plant: prop('plant', [-2.25, 0, -3.35], 0.89, 0.3),
    mom: mom(M_S, { rot: [0, -0.6, 0], gaze: look(['leo', 0], [[-0.6, 0.55, -3.2], nm - 0.3], ['leo', rel(wt(2, 5), s0) + 0.3]), actions: [A('present', rel(wt(2, 0), s0), { hand: 'right', seconds: Math.max(2.5, en(2) - s0) })] }),
    leo: leo(K_S, { rot: [0, 0.55, 0], gaze: look(['mom', 0], [[-0.6, 0.55, -3.2], nm - 0.1]), actions: [A('hop', nm + 0.25, { height: 0.05, seconds: 0.6 })] }),
  }, cam([K(0, [...waist('mom'), ...full('leo')], { yaw: 0.34, elev: 0.1 }), K(s1 - s0, [...full('mom'), ...full('leo'), ...SOFA_BOX], { yaw: -0.04, elev: 0.14 })], { dof: 1.1, focus: [F(0, { a: 'mom', h: 0.8 }), F(nm - 0.4, { a: 'mom', h: 0.8 }), F(nm + 0.5, [-0.6, 0.5, -2.8], 2.2)] }), LIGHT.morning); }
{ const s0 = st(3), s1 = st(4); const p = [2, 3, 4].map((n) => wt(3, n)); // "Oh, a sofa!" — from his height, the sofa big behind him
  shot('A · Oh, a sofa! Sofa, sofa!', 3, s0, s1, LIV(), {
    sofa: prop('sofa', SOFA, 1.9),
    leo: leo(K_S, { rot: [0, 0.55, 0], gaze: look([[-0.6, 0.5, -3.1], 0], ['front', rel(p[0], s0) - 0.2], ['mom', rel(p[2], s0) + 0.35]), actions: [A('hop', rel(wt(3, 0), s0) - 0.12, { height: 0.07, seconds: 0.5 }), A('point', rel(p[0], s0) - 0.2, { points: 3, height: 'low', hand: 'left', seconds: Math.max(1.4, p[2] - p[0] + 0.7) })] }),
    mom: mom([0.75, 0, -1.95], { rot: [0, -1.1, 0], gaze: look(['leo', 0]), actions: [A('nod', 0.35, { nods: 1, amount: 10, seconds: 0.9 }), A('clap', Math.max(1.1, s1 - s0 - 1.35), { claps: 2, seconds: 1.3 })] }),
  }, cam([K(0, [...full('leo'), ...SOFA_BOX], { yaw: -0.42, elev: 0.03 }), K(s1 - s0, [...full('leo'), ...full('mom'), ...SOFA_BOX], { yaw: -0.22, elev: 0.06 })], { dof: 0.9 }), LIGHT.morning); }
{ const s0 = st(4), s1 = st(5); const sits = [0, 1, 2].map((n) => wt(4, n)); // side by side: the warmest picture of the morning
  shot('A · Sit, sit, sit by my side!', 4, s0, s1, LIV(TV(), M_AM, [SEATS_SOFA]), {
    ...livingProps(),
    mom: mom([SOFA[0] - 0.42, 0, SOFA[2]], { ride: { equip: 2, seat: 'a', lift: 0.09 }, gaze: look(['leo', 0], ['front', rel(wt(4, 5), s0) + 0.2], ['leo', rel(en(4), s0) - 0.5]), actions: [hold('sitRelax', 30), A('sway', rel(wt(4, 3), s0), { base: 'sit', beats: 4, seconds: 4 * BEAT })] }),
    leo: leo([SOFA[0] + 0.4, 0, SOFA[2]], { ride: { equip: 2, seat: 'b', lift: 0.06 }, gaze: look(['mom', 0], ['front', rel(wt(4, 3), s0)], ['mom', rel(wt(4, 5), s0) + 0.5]), actions: [hold('sitRelax', 30, { short: 'yes' }), A('pat', rel(sits[0], s0) - 0.15, { base: 'sitShort', hand: 'left', pats: 3, reach: 0.15, seconds: Math.max(1.4, sits[2] - sits[0] + 0.6) }), A('sway', rel(wt(4, 3), s0), { base: 'sitShort', beats: 4, seconds: 4 * BEAT })] }),
  }, cam([K(0, [...full('mom'), ...full('leo'), ...SOFA_BOX], { yaw: 0.2, elev: 0.12 }), K(s1 - s0, [{ a: 'mom', h: 0.28 }, { a: 'mom', h: 0.98 }, { a: 'leo', h: 0.15 }, { a: 'leo', h: 1.05 }], { yaw: -0.08, elev: 0.08 })], { dof: 1.2 }), LIGHT.morning); }

// ---- TV ----
const M_T = [2.3, 0, -2.4], K_T = [1.45, 0, -1.8];
{ const s0 = st(5), s1 = st(6); const nm = rel(wt(5, 3), s0);
  shot('A · This is a TV, look and see!', 5, s0, s1, LIV(TV(nm - 0.1)), {
    mom: mom(M_T, { rot: [0, yawTo(M_T, TV_SCREEN), 0], gaze: look(['leo', 0], [TV_SCREEN, nm - 0.35], ['leo', rel(wt(5, 4), s0) + 0.5]), actions: [A('present', rel(wt(5, 0), s0), { hand: 'left', seconds: Math.max(2.5, en(5) - s0) })] }),
    leo: leo(K_T, { rot: [0, yawTo(K_T, TV_SCREEN), 0], gaze: look(['mom', 0], [TV_SCREEN, nm]), actions: [A('hop', nm + 0.25, { height: 0.05, seconds: 0.6 })] }),
  }, cam([K(0, [...waist('mom'), ...waist('leo')], { yaw: -0.05, elev: 0.08 }), K(s1 - s0, [...full('mom'), ...full('leo'), ...TV_BOX], { yaw: 0.3, elev: 0.1 })], { dof: 0.8, transition: 'cut' }), LIGHT.morning); }
{ const s0 = st(6), s1 = st(7); const p = [2, 3, 4].map((n) => wt(6, n));
  shot('A · Oh, a TV! TV, TV!', 6, s0, s1, LIV(TV(-10)), {
    leo: leo(K_T, { rot: [0, yawTo(K_T, TV_SCREEN), 0], gaze: look([TV_SCREEN, 0], ['mom', rel(p[2], s0) + 0.35]), actions: [A('hop', rel(wt(6, 0), s0) - 0.12, { height: 0.07, seconds: 0.5 }), A('point', rel(p[0], s0) - 0.2, { points: 3, height: 'level', hand: 'right', seconds: Math.max(1.4, p[2] - p[0] + 0.7) })] }),
    mom: mom([2.35, 0, -2.45], { rot: [0, -0.55, 0], gaze: look(['leo', 0]), actions: [A('nod', 0.35, { nods: 1, amount: 10, seconds: 0.9 }), A('clap', Math.max(1.1, s1 - s0 - 1.35), { claps: 2, seconds: 1.3 })] }),
  }, cam([K(0, [...full('leo'), ...TV_BOX], { yaw: 0.34, elev: 0.04 }), K(s1 - s0, [...waist('leo'), { a: 'mom', h: 1.02 }, ...TV_BOX], { yaw: 0.2, elev: 0.04 })], { dof: 0.9 }), LIGHT.morning); }
{ const s0 = st(7), s1 = st(8); // a little song together, swaying toward each other
  shot('A · Sing a little song with me!', 7, s0, s1, LIV(TV(-10)), {
    ...livingProps(false),
    mom: mom([1.45, 0, -1.45], { rot: [0, -0.45, 0], gaze: look(['leo', 0], ['front', rel(wt(7, 3), s0)], ['leo', rel(wt(7, 5), s0)]), actions: [A('sway', 0.2, { beats: 6, seconds: 6 * BEAT, arms: 'low' })] }),
    leo: leo([0.68, 0, -1.0], { rot: [0, 0.1, 0], gaze: look(['front', 0], ['mom', rel(wt(7, 3), s0) + 0.2], ['front', rel(wt(7, 5), s0)]), actions: [A('sway', 0.2, { beats: 6, seconds: 6 * BEAT, arms: 'up' })] }),
  }, cam([K(0, [...full('leo'), ...full('mom'), ...TV_BOX], { yaw: 0.22, elev: 0.1 }), K(s1 - s0, [...waist('leo'), ...waist('mom'), { a: 'leo', h: 1.35 }], { yaw: -0.12, elev: 0.05 })], { dof: 1.1 }), LIGHT.morning); }

// ======================= SOFT AFTERNOON · BEDROOM =======================
const M_B = [0.15, 0, -2.0], K_B = [-0.65, 0, -1.4];
{ const s0 = st(8), s1 = st(9); const nm = rel(wt(8, 3), s0);
  shot('A · This is a bed, soft and sweet!', 8, s0, s1, BEDR(), {
    bed: prop('bed', BED, 1.64, Math.PI / 2, { pop: [r2(nm)] }), teddy: prop('teddy', [-2.55, 0, -2.2], 0.39, 0.5),
    mom: mom(M_B, { rot: [0, -0.7, 0], gaze: look(['leo', 0], [[-1.4, 0.55, -2.5], nm - 0.3], ['leo', rel(wt(8, 5), s0) + 0.3]), actions: [A('present', rel(wt(8, 0), s0), { hand: 'right', seconds: Math.max(2.5, en(8) - s0) })] }),
    leo: leo(K_B, { rot: [0, -0.9, 0], gaze: look(['mom', 0], [[-1.4, 0.55, -2.5], nm - 0.1]), actions: [A('hop', nm + 0.25, { height: 0.05, seconds: 0.6 })] }),
  }, cam([K(0, [...waist('mom'), ...waist('leo')], { yaw: 0.38, elev: 0.1 }), K(s1 - s0, [...full('mom'), ...full('leo'), ...BED_BOX], { yaw: 0.1, elev: 0.16 })], { dof: 1.0, transition: 'dip-white', focus: [F(0, { a: 'mom', h: 0.8 }), F(nm - 0.4, { a: 'mom', h: 0.8 }), F(nm + 0.5, [-1.0, 0.5, -2.2], 2.0)] }), LIGHT.nap); }
{ const s0 = st(9), s1 = st(10); const p = [2, 3, 4].map((n) => wt(9, n));
  shot('A · Oh, a bed! Bed, bed!', 9, s0, s1, BEDR(), {
    ...bedProps(),
    leo: leo([-0.55, 0, -1.9], { rot: [0, -2.0, 0], gaze: look([[-1.4, 0.5, -2.5], 0], ['mom', rel(p[2], s0) + 0.35]), actions: [A('hop', rel(wt(9, 0), s0) - 0.12, { height: 0.06, seconds: 0.5 }), A('pat', rel(p[0], s0) - 0.25, { hand: 'right', pats: 3, reach: 0.55, seconds: Math.max(1.4, p[2] - p[0] + 0.7) })] }),
    mom: mom([0.75, 0, -2.25], { rot: [0, -1.2, 0], gaze: look(['leo', 0]), actions: [A('nod', 0.35, { nods: 1, amount: 10, seconds: 0.9 }), A('clap', Math.max(1.1, s1 - s0 - 1.35), { claps: 2, seconds: 1.3 })] }),
  }, cam([K(0, [...full('leo'), ...BED_BOX], { yaw: -0.5, elev: 0.14 }), K(s1 - s0, [...full('leo'), ...full('mom'), ...BED_BOX], { yaw: -0.28, elev: 0.14 })], { dof: 1.0 }), LIGHT.nap); }
{ const s0 = st(10), s1 = st(11); // tucked in: from above, the quilt comes up, the eyes close, the light grows soft
  shot('A · Rest your head and go to sleep!', 10, s0, s1, BEDR(FAN(), M_NIGHT, [LIE, BLANKET]), {
    ...bedProps(),
    leo: leo([BED[0], 0, BED[2]], { warm: false, sleep_from: r2(wt(10, 5)), ride: { equip: 3, seat: 'lie', lift: 0.11 }, actions: [hold('lie', 30)] }),
    mom: mom([-1.35, 0, -3.4], { rot: [0, 0, 0], gaze: look(['leo', 0]), actions: [A('tuck', 0.4, { seconds: 2.6 }), A('nod', 3.4, { nods: 1, amount: 10, seconds: 1.2 })] }),
  }, cam([K(0, [...BED_BOX, { a: 'mom', h: 1.04 }], { yaw: 0.18, elev: 0.5 }), K(s1 - s0, [[-2.05, 0.75, -2.6], [-0.85, 0.5, -2.5], { a: 'mom', h: 0.95 }], { yaw: -0.05, elev: 0.38 })], { dof: 1.3, focus: [F(0, [-1.8, 0.65, -2.6], 1.4)] }), { ...LIGHT.night, preset: 'sunset' }); }

// ---- FAN ----
const M_F = [2.0, 0, -2.4], K_F = [1.1, 0, -1.9];
{ const s0 = st(11), s1 = st(12); const nm = rel(wt(11, 3), s0);
  shot('A · This is a fan, round and round!', 11, s0, s1, BEDR(FAN(nm - 0.2), M_NAP), {
    mom: mom(M_F, { rot: [0, yawTo(M_F, FAN_HEAD), 0], gaze: look(['leo', 0], [FAN_HEAD, nm - 0.35], ['leo', rel(wt(11, 4), s0) + 0.8]), actions: [A('point', rel(wt(11, 2), s0) - 0.6, { points: 1, height: 'low', hand: 'left', seconds: 1.4 }), A('present', rel(wt(11, 4), s0), { hand: 'left', seconds: 2.4 })] }),
    leo: leo(K_F, { rot: [0, yawTo(K_F, FAN_HEAD), 0], gaze: look(['mom', 0], [FAN_HEAD, nm]), actions: [A('hop', nm + 0.25, { height: 0.05, seconds: 0.6 })] }),
  }, cam([K(0, [...waist('mom'), ...waist('leo')], { yaw: -0.08, elev: 0.08 }), K(s1 - s0, [...full('mom'), ...full('leo'), ...FAN_BOX], { yaw: 0.08, elev: 0.08 })], { dof: 0.9 }), LIGHT.nap); }
{ const s0 = st(12), s1 = st(13); const p = [2, 3, 4].map((n) => wt(12, n));
  shot('A · Oh, a fan! Fan, fan!', 12, s0, s1, BEDR(FAN(-10)), {
    leo: leo(K_F, { rot: [0, yawTo(K_F, FAN_HEAD), 0], gaze: look([FAN_HEAD, 0], ['mom', rel(p[2], s0) + 0.35]), actions: [A('hop', rel(wt(12, 0), s0) - 0.12, { height: 0.07, seconds: 0.5 }), A('point', rel(p[0], s0) - 0.2, { points: 3, height: 'high', hand: 'right', seconds: Math.max(1.4, p[2] - p[0] + 0.7) })] }),
    mom: mom([0.0, 0, -2.35], { rot: [0, 0.75, 0], gaze: look(['leo', 0]), actions: [A('nod', 0.35, { nods: 1, amount: 10, seconds: 0.9 }), A('clap', Math.max(1.1, s1 - s0 - 1.35), { claps: 2, seconds: 1.3 })] }),
  }, cam([K(0, [...full('leo'), ...FAN_BOX], { yaw: 0.22, elev: -0.02 }), K(s1 - s0, [...full('leo'), { a: 'mom', h: 1.02 }, ...FAN_BOX], { yaw: 0.1, elev: 0.0 })], { dof: 0.9 }), LIGHT.nap); }
{ const s0 = st(13), s1 = 70.5; // round and round: the camera holds still while he twirls
  shot('A · Round and round and round it goes!', 13, s0, s1, BEDR(FAN(-10), M_NAP, [{ type: 'motes', at: [1.2, 1.1, -1.2], box: [3, 1.8, 1.4], n: 70, color: '#cfe9ff', opacity: 0.8, size: 0.03 }]), {
    mom: mom([0.9, 0, -1.9], { rot: [0, -0.35, 0], gaze: look(['leo', 0]), actions: [A('sway', rel(wt(13, 0), s0), { beats: 8, seconds: 8 * BEAT })] }),
    leo: leo([0.1, 0, -1.15], { rot: [0, -0.1, 0], actions: [A('twirl', rel(wt(13, 0), s0), { seconds: 2.4 }), A('twirl', rel(wt(13, 4), s0) + 0.2, { seconds: 2.2 })] }),
  }, cam([K(0, [...full('leo'), ...full('mom'), ...FAN_BOX], { yaw: 0.14, elev: 0.06 }), K(s1 - s0, [...full('leo'), ...full('mom'), ...FAN_BOX], { yaw: 0.14, elev: 0.06, zoom: 0.94 })], { dof: 0.8, float: 0.3 }), LIGHT.nap); }

// ======================= INSTRUMENTAL: side by side, off to the kitchen =======================
{ const s0 = 70.5, s1 = 77.5; // side by side, they look at each other on the way; the camera travels with them
  shot('A · Walking together', 13, s0, s1, BEDR(FAN(-10), M_EVE), {
    ...bedProps(),
    mom: mom([1.5, 0, -1.3], { motion: { type: 'path', to: [-0.9, 0, -1.2], start: 0, end: 7.0 }, gaze: look(['front', 0], ['leo', 2.2], ['front', 5.2]) }),
    leo: leo([0.92, 0, -0.72], { motion: { type: 'path', to: [-1.48, 0, -0.62], start: 0, end: 7.0 }, gaze: look(['front', 0], ['mom', 2.5], ['front', 5.0]) }),
  }, cam([K(0, [...full('leo'), ...full('mom')], { yaw: -0.2, elev: 0.1 }), K(s1 - s0, [...full('leo'), ...full('mom')], { yaw: 0.12, elev: 0.1 })], { dof: 1.2 }), LIGHT.sunset); }
{ const s0 = 77.5, s1 = 85.0; // the golden kitchen opens up around them
  shot('A · Into the golden kitchen', 13, s0, s1, KIT(), {
    ...kitchenProps(),
    mom: mom([-2.9, 0, -1.2], { motion: { type: 'path', to: [-0.9, 0, -1.8], start: 0, end: 7.5 } }),
    leo: leo([-3.1, 0, -0.45], { motion: { type: 'path', to: [-1.4, 0, -1.0], start: 0, end: 7.5 }, gaze: look([[-2.6, 0.9, -3.5], 0], [[1.65, 1.2, -3.2], 3.6]) }),
  }, cam([K(0, [[-3.6, 0.1, -3.4], [-1.4, 2.5, -3.4], { a: 'leo', h: 0 }, { a: 'mom', h: 1.05 }], { yaw: 0.35, elev: 0.14 }), K(s1 - s0, [[-3.0, 0.1, -3.4], [2.1, 1.9, -3.2], { a: 'leo', h: 0 }, { a: 'mom', h: 1.05 }], { yaw: -0.02, elev: 0.1 })], { dof: 0.6, transition: 'dip-white' }), LIGHT.gold); }
const M_R = [0.55, 0, -2.55], K_R = [-0.3, 0, -2.15];
{ const s0 = 85.0, s1 = st(14); const b0 = Math.ceil((s0 + 0.6 - 0.455) / BEAT) * BEAT + 0.455; // from his knees: how BIG the fridge is
  shot('A · The big blue fridge', 13, s0, s1, KIT(), {
    mom: mom([-0.9, 0, -1.8], { motion: { type: 'path', to: M_R, start: 0, end: 4.2 }, turn_to: 'leo' }),
    leo: leo([-1.4, 0, -1.0], { motion: { type: 'path', to: K_R, start: 0, end: 3.6 }, rot: [0, 1.0, 0], gaze: look([[1.65, 1.75, -3.1], 0], ['mom', 4.6]), actions: [A('lookUp', 0.3, { seconds: 2.0 }), A('hop', rel(b0, s0) + 2 * BEAT, { height: 0.06, seconds: BEAT, repeats: 3 })] }),
  }, cam([K(0, [...full('leo'), ...FRIDGE_BOX], { yaw: -0.5, elev: -0.1 }), K(s1 - s0, [...full('leo'), ...full('mom'), ...FRIDGE_BOX], { yaw: -0.28, elev: -0.04 })], { dof: 0.8 }), LIGHT.gold); }

// ---- FRIDGE ----
const frost = { type: 'sparkles', at: [1.55, 1.0, -2.75], radius: 0.55, n: 18, color: '#cdeeff', color2: '#ffffff', size: 0.07 };
{ const s0 = st(14), s1 = st(15); const op = rel(wt(14, 3), s0) - 0.5;
  shot('A · This is a fridge, nice and cold!', 14, s0, s1, KIT(FRIDGE(DOOR(op)), CUP(), [{ ...frost, times: [r2(op + 0.6)] }]), {
    mom: mom(M_R, { rot: [0, 1.45, 0], gaze: look(['leo', 0], [[1.65, 1.0, -3.1], op - 0.2], ['leo', op + 1.8]), actions: [A('greet', op - 0.4, { seconds: 1.3 }), A('present', op + 1.0, { hand: 'left', seconds: 2.6 })] }),
    leo: leo(K_R, { rot: [0, 1.3, 0], gaze: look(['mom', 0], [[1.65, 1.0, -3.1], op + 0.2]), actions: [A('hop', op + 0.85, { height: 0.05, seconds: 0.6 })] }),
  }, cam([K(0, [...waist('mom'), ...waist('leo')], { yaw: -0.05, elev: 0.08 }), K(s1 - s0, [...full('mom'), ...full('leo'), ...FRIDGE_BOX], { yaw: -0.3, elev: 0.08 })], { dof: 0.9 }), LIGHT.gold); }
{ const s0 = st(15), s1 = st(16); const p = [2, 3, 4].map((n) => wt(15, n));
  shot('A · Oh, a fridge! Fridge, fridge!', 15, s0, s1, KIT(FRIDGE(DOOR(-10))), {
    leo: leo(K_R, { rot: [0, 1.3, 0], gaze: look([[1.65, 1.0, -3.1], 0], ['mom', rel(p[2], s0) + 0.35]), actions: [A('hop', rel(wt(15, 0), s0) - 0.12, { height: 0.07, seconds: 0.5 }), A('point', rel(p[0], s0) - 0.2, { points: 3, height: 'level', hand: 'right', seconds: Math.max(1.4, p[2] - p[0] + 0.7) })] }),
    mom: mom([0.55, 0, -2.55], { rot: [0, -1.0, 0], gaze: look(['leo', 0]), actions: [A('nod', 0.5, { nods: 2, amount: 10, seconds: 1.6 })] }),
  }, cam([K(0, [...full('leo'), ...FRIDGE_BOX], { yaw: -0.46, elev: 0.0 }), K(s1 - s0, [...full('leo'), { a: 'mom', h: 1.02 }, ...FRIDGE_BOX], { yaw: -0.36, elev: 0.02 })], { dof: 0.9 }), LIGHT.gold); }
{ const s0 = st(16), s1 = st(17); const close = rel(s1, s0) - 1.0;
  shot('A · Cold, cold, cold inside!', 16, s0, s1, KIT(FRIDGE(DOOR(-10, close)), CUP(), [{ ...frost, times: [r2(rel(wt(16, 0), s0)), r2(rel(wt(16, 2), s0))] }]), {
    mom: mom(M_R, { rot: [0, 0.5, 0], gaze: look(['leo', 0]), actions: [A('nod', rel(wt(16, 2), s0), { nods: 2, amount: 10, seconds: 1.2 }), A('shiver', rel(wt(16, 0), s0) + 0.3, { seconds: 1.8, shakes: 3 })] }),
    leo: leo(K_R, { rot: [0, 0.2, 0], gaze: look(['front', 0], ['mom', rel(wt(16, 3), s0)]), actions: [A('shiver', rel(wt(16, 0), s0) - 0.15, { seconds: Math.max(2.4, wt(16, 3) - wt(16, 0) + 0.6), shakes: 4 }), A('yay', rel(wt(16, 3), s0) + 0.7, { height: 0.04, seconds: 1.2 })] }),
  }, cam([K(0, [...full('leo'), ...full('mom'), ...FRIDGE_BOX], { yaw: -0.22, elev: 0.06 }), K(s1 - s0, [...waist('leo'), ...waist('mom')], { yaw: -0.06, elev: 0.04 })], { dof: 1.1 }), LIGHT.gold); }

// ---- CUP ----
const M_C = [1.0, 0, -1.55], K_C = [1.66, 0, -1.34];
{ const s0 = st(17), s1 = st(18); const give = rel(wt(17, 4), s0); // from Mommy's hand into both of his
  shot('A · This is a cup, take a sip!', 17, s0, s1, KIT(FRIDGE(), CUP([{ t: 0, who: 'mom', hands: 'right', at: 'chest' }, { t: r2(give - 0.5), who: 'mom', hands: 'right', at: 'give', to: 'leo', blend: 0.5 }, { t: r2(give + 0.15), who: 'leo', hands: 'both', at: 'chest', blend: 0.8 }])), {
    mom: mom(M_C, { rot: [0, yawTo(M_C, K_C) - 0.35, 0], gaze: look(['leo', 0]), actions: [A('kneel', 0, { down: 1.0, seconds: 30, hold: true })] }),
    leo: leo(K_C, { rot: [0, yawTo(K_C, M_C) + 0.45, 0], gaze: look(['mom', 0], [[1.3, 0.55, -1.4], give - 0.4], ['mom', rel(en(17), s0) - 0.2]) }),
  }, cam([K(0, [...full('mom'), ...full('leo')], { yaw: 0.04, elev: 0.1 }), K(s1 - s0, [{ a: 'mom', h: 0.3 }, { a: 'mom', h: 1.0 }, { a: 'leo', h: 0.15 }, { a: 'leo', h: 1.06 }], { yaw: 0.02, elev: 0.08 })], { dof: 1.2 }), LIGHT.gold); }
{ const s0 = st(18), s1 = st(19); const c = [2, 3, 4].map((n) => wt(18, n)); // up to show us, on every "cup"
  const keys = [{ t: 0, who: 'leo', at: 'chest' }, ...c.flatMap((t, k) => [{ t: r2(rel(t, s0) - 0.3), who: 'leo', at: 'show', blend: 0.3 }, ...(k < 2 ? [{ t: r2(rel(t, s0) + 0.2), who: 'leo', at: 'chest', blend: 0.3 }] : [])])];
  shot('A · Oh, a cup! Cup, cup!', 18, s0, s1, KIT(FRIDGE(), CUP(keys)), {
    leo: leo([1.5, 0, -1.05], { rot: [0, -0.28, 0], gaze: look([[1.45, 0.5, -0.7], 0], ['front', rel(c[0], s0) - 0.25]), actions: [A('hop', rel(wt(18, 0), s0) - 0.1, { height: 0.05, seconds: 0.5 })] }),
    mom: mom([0.55, 0, -1.55], { rot: [0, 0.95, 0], gaze: look(['leo', 0]), actions: [A('nod', 0.35, { nods: 1, amount: 10, seconds: 0.9 }), A('clap', Math.max(1.1, s1 - s0 - 1.35), { claps: 2, seconds: 1.3 })] }),
  }, cam([K(0, [...full('leo'), { a: 'mom', h: 0.5 }, { a: 'mom', h: 1.02 }], { yaw: 0.14, elev: 0.08 }), K(s1 - s0, [...waist('leo'), { a: 'mom', h: 0.75 }, { a: 'mom', h: 1.0 }], { yaw: -0.02, elev: 0.06 })], { dof: 1.3 }), LIGHT.gold); }
{ const s0 = st(19), s1 = st(20); const sips = [0, 1, 2, 3, 4].map((n) => wt(19, n)); // sip, sip: the cup tips on every word
  const keys = [{ t: 0, who: 'leo', at: 'chest' }, ...sips.flatMap((t, k) => [{ t: r2(rel(t, s0) - 0.2), who: 'leo', at: 'mouth', tilt: 0.7, blend: 0.22 }, { t: r2(rel(t, s0) + 0.16), who: 'leo', at: 'mouth', tilt: 0.15, drop: 0.075, blend: 0.22 }]), { t: r2(rel(en(19), s0) + 0.1), who: 'leo', at: 'chest', blend: 0.6 }].filter((k, i, a) => i === 0 || k.t > a[i - 1].t);
  shot('A · Sip, sip, sip, sip, sip!', 19, s0, s1, KIT(FRIDGE(), CUP(keys)), {
    mom: mom([0.7, 0, -1.65], { rot: [0, 0.65, 0], gaze: look(['leo', 0]), actions: [A('clap', rel(sips[0], s0), { claps: 5, seconds: sips[4] - sips[0] + 0.5 })] }),
    leo: leo([1.5, 0, -1.05], { rot: [0, -0.5, 0], gaze: look(['front', 0], ['mom', rel(en(19), s0) + 0.3]), actions: [A('yay', rel(en(19), s0) + 0.9, { height: 0.05, seconds: 1.0 })] }),
  }, cam([K(0, [...waist('leo'), { a: 'mom', h: 0.6 }, { a: 'mom', h: 1.02 }], { yaw: 0.08, elev: 0.08 }), K(s1 - s0, [...bust('leo', 0.35), { a: 'mom', h: 0.75 }, { a: 'mom', h: 1.0 }], { yaw: 0.22, elev: 0.06 })], { dof: 1.4 }), LIGHT.gold); }

// ======================= SUNSET: now I know =======================
{ const s0 = st(20), s1 = st(21); // he runs into her arms
  shot('A · Mommy, Mommy, now I know!', 20, s0, s1, KIT(FRIDGE(), CUP()), {
    mom: mom([1.2, 0, -1.6], { rot: [0, 0.9, 0], gaze: look(['leo', 0]), actions: [A('kneel', 0, { down: 0.9, seconds: 30, hold: true }), A('hug', rel(wt(20, 3), s0) - 0.3, { base: 'kneel', seconds: 2.6 })] }),
    leo: leo([2.6, 0, -0.6], { motion: { type: 'path', to: [1.75, 0, -1.25], start: 0.2, end: 1.6 }, turn_to: 'mom', gaze: look(['mom', 0]), actions: [A('hug', rel(wt(20, 3), s0) - 0.2, { seconds: 2.4 })] }),
  }, cam([K(0, [...full('mom'), ...full('leo')], { yaw: 0.34, elev: 0.1 }), K(s1 - s0, [{ a: 'mom', h: 0.35 }, { a: 'mom', h: 0.98 }, { a: 'leo', h: 0.3 }, { a: 'leo', h: 1.08 }], { yaw: 0.18, elev: 0.06 })], { dof: 1.4 }), LIGHT.sunset); }
{ const s0 = st(21), cut = wt(21, 2) - 0.15;
  shot('A · Recap · sofa, TV', 21, s0, cut, LIV(TV(-10), M_EVE), {
    sofa: prop('sofa', SOFA, 1.9, 0, { pop: [r2(rel(wt(21, 0), s0))] }), plant: prop('plant', [-2.25, 0, -3.35], 0.89, 0.3),
    leo: leo([1.0, 0, -1.2], { rot: [0, -0.6, 0], gaze: look([[-0.6, 0.5, -3.1], 0], [TV_SCREEN, rel(wt(21, 1), s0) - 0.2]), actions: [A('point', rel(wt(21, 0), s0) - 0.15, { points: 1, height: 'low', hand: 'right', seconds: 0.8 }), A('point', rel(wt(21, 1), s0) - 0.1, { points: 1, height: 'level', hand: 'left', seconds: 0.8 })] }),
    mom: mom([-2.3, 0, -1.35], { rot: [0, 1.0, 0], gaze: look(['leo', 0]) }),
  }, cam([K(0, [...full('leo'), { a: 'mom', h: 1.02 }, ...SOFA_BOX, ...TV_BOX], { yaw: 0.06, elev: 0.12 }), K(cut - s0, [...full('leo'), { a: 'mom', h: 1.02 }, ...SOFA_BOX, ...TV_BOX], { yaw: 0.14, elev: 0.1, zoom: 0.96 })], { dof: 0.4 }), LIGHT.sunset);
  shot('A · Recap · bed and fan', 21, cut, st(22), BEDR(FAN(-10), M_EVE), {
    bed: prop('bed', BED, 1.64, Math.PI / 2, { pop: [r2(wt(21, 2) - cut)] }), teddy: prop('teddy', [-2.55, 0, -2.2], 0.39, 0.5),
    leo: leo([0.6, 0, -1.6], { rot: [0, 0.2, 0], gaze: look([[-1.4, 0.5, -2.5], 0], [FAN_HEAD, rel(wt(21, 4), cut) - 0.2]), actions: [A('point', rel(wt(21, 2), cut) - 0.1, { points: 1, height: 'low', hand: 'right', seconds: 0.8 }), A('point', rel(wt(21, 4), cut) - 0.1, { points: 1, height: 'high', hand: 'left', seconds: 0.9 })] }),
    mom: mom([1.35, 0, -2.0], { rot: [0, -0.5, 0], gaze: look(['leo', 0]) }),
  }, cam([K(0, [...full('leo'), ...BED_BOX, ...FAN_BOX], { yaw: 0.04, elev: 0.1 }), K(st(22) - cut, [...full('leo'), ...BED_BOX, ...FAN_BOX], { yaw: 0.1, elev: 0.1, zoom: 0.96 })], { dof: 0.4 }), LIGHT.sunset); }
{ const s0 = st(22), s1 = st(23);
  shot('A · Fridge and cup — yes, I can!', 22, s0, s1, KIT(FRIDGE(null, { pop: [r2(rel(wt(22, 0), s0))] }), CUP([{ t: 0, who: 'leo', at: 'chest' }, { t: r2(rel(wt(22, 2), s0) - 0.2), who: 'leo', at: 'show', blend: 0.4 }])), {
    leo: leo([0.4, 0, -2.0], { rot: [0, 0.25, 0], gaze: look([[1.65, 1.1, -3.1], 0], ['front', rel(wt(22, 2), s0) - 0.2]), actions: [A('hop', rel(wt(22, 3), s0) - 0.15, { height: 0.07, seconds: 0.6, repeats: 2 })] }),
    mom: mom([-0.7, 0, -1.9], { rot: [0, 0.8, 0], gaze: look(['leo', 0]), actions: [A('nod', 0.35, { nods: 1, amount: 10, seconds: 0.9 }), A('clap', Math.max(1.1, s1 - s0 - 1.35), { claps: 2, seconds: 1.3 })] }),
  }, cam([K(0, [...full('leo'), { a: 'mom', h: 1.02 }, ...FRIDGE_BOX], { yaw: -0.26, elev: 0.06 }), K(s1 - s0, [...full('leo'), { a: 'mom', h: 1.02 }, ...FRIDGE_BOX], { yaw: -0.12, elev: 0.04, zoom: 0.93 })], { dof: 0.9 }), LIGHT.sunset); }
{ const s0 = st(23), s1 = st(24); // dancing in the last of the sun
  shot('A · Learn and play, every day', 23, s0, s1, LIV(TV(-10), M_EVE), {
    ...livingProps(),
    mom: mom([0.55, 0, -1.35], { rot: [0, -0.35, 0], gaze: look(['leo', 0], ['front', 4 * BEAT], ['leo', 6 * BEAT]), actions: [A('sway', 0.1, { beats: 4, seconds: 4 * BEAT, arms: 'low' }), A('dance', 0.1 + 4 * BEAT, { seconds: 4 * BEAT })] }),
    leo: leo([-0.35, 0, -0.85], { rot: [0, 0.35, 0], gaze: look(['mom', 0], ['front', 4 * BEAT]), actions: [A('sway', 0.1, { beats: 4, seconds: 4 * BEAT, arms: 'up' }), A('dance', 0.1 + 4 * BEAT, { seconds: 4 * BEAT })] }),
  }, cam([K(0, [...full('leo'), ...waist('mom')], { yaw: -0.3, elev: 0.04, bottom: 0.22 }), K(s1 - s0, [...full('leo'), ...full('mom'), ...SOFA_BOX], { yaw: 0.2, elev: 0.1 })], { dof: 1.0, transition: 'dip-white' }), LIGHT.sunset); }
{ const s0 = st(24), s1 = 143.6; const hips = [0, 1, 2].map((n) => wt(24, n)); const hooray = rel(wt(24, 3), s0);
  shot('A · Hip, hip, hip, hooray!', 24, s0, s1, LIV(TV(-10), M_EVE, [{ type: 'sparkles', at: [0.1, 1.5, -1.2], radius: 1.3, n: 40, times: [r2(hooray), r2(hooray + 0.9)], color: '#ffd76a', color2: '#ff9fc0', size: 0.1 }]), {
    ...livingProps(false),
    mom: mom([0.55, 0, -1.35], { rot: [0, -0.3, 0], gaze: look(['leo', 0], ['front', hooray - 0.2]), actions: [...hips.map((t) => A('hop', rel(t, s0) - 0.15, { height: 0.05, seconds: 0.5 })), A('cheer', hooray - 0.2, { height: 0.08, seconds: 1.3, repeats: 2 })] }),
    leo: leo([-0.35, 0, -0.85], { rot: [0, 0.25, 0], gaze: look(['front', 0]), actions: [...hips.map((t) => A('hop', rel(t, s0) - 0.15, { height: 0.08, seconds: 0.5 })), A('jump', hooray - 0.3, { height: 0.22, seconds: 1.2 }), A('yay', hooray + 1.0, { height: 0.06, seconds: 1.4 })] }),
  }, cam([K(0, [...full('leo'), ...full('mom')], { yaw: 0.2, elev: 0.02 }), K(s1 - s0, [...full('leo'), ...full('mom'), [0.1, 2.15, -1.2]], { yaw: 0.04, elev: -0.02 })], { dof: 0.9 }), LIGHT.sunset); }

// ======================= NIGHT: cuddled up, goodbye =======================
const cuddle = (extraL = [], extraM = [], gm, gl) => ({
  mom: mom([SOFA[0] - 0.42, 0, SOFA[2]], { ride: { equip: 2, seat: 'a', lift: 0.09 }, gaze: gm, actions: [hold('sitRelax', 30), ...extraM] }),
  leo: leo([SOFA[0] + 0.4, 0, SOFA[2]], { ride: { equip: 2, seat: 'b', lift: 0.06 }, gaze: gl, actions: [hold('sitRelax', 30, { short: 'yes' }), ...extraL] }),
});
{ const s0 = 143.6, s1 = 153.5;
  shot('A · Goodnight from the sofa', 24, s0, s1, LIV(TV(-10), M_NIGHT, [SEATS_SOFA]), {
    ...livingProps(),
    ...cuddle([A('wave', 2.6, { base: 'sitShort', hand: 'left', waves: 4, seconds: 2.8 }), A('wave', 6.4, { base: 'sitShort', hand: 'left', waves: 3, seconds: 2.4 })], [A('wave', 3.0, { base: 'sit', hand: 'right', waves: 3, seconds: 2.6 })], look(['leo', 0], ['front', 2.4], ['leo', 6.6]), look(['mom', 0], ['front', 2.2], ['mom', 9.2])),
  }, cam([K(0, [{ a: 'mom', h: 0.25 }, { a: 'mom', h: 1.12 }, { a: 'leo', h: 0.1 }, { a: 'leo', h: 1.08 }], { yaw: -0.18, elev: 0.08, top: 0.42, bottom: 0.14 }), K(s1 - s0, [...full('mom'), ...full('leo'), ...SOFA_BOX], { yaw: 0.1, elev: 0.12, top: 0.42, bottom: 0.14 })], { dof: 1.2, transition: 'dip-white' }), LIGHT.night); }
{ const s0 = 153.5, s1 = END; // the whole warm room under the stars of the window; the camera drifts slowly away
  shot('A · The end of a golden day', 24, s0, s1, LIV(TV(-10), M_NIGHT, [SEATS_SOFA]), {
    ...livingProps(),
    ...cuddle([], [], look(['leo', 0], ['front', 6]), look(['mom', 0], ['front', 6.3])),
  }, cam([K(0, [...full('mom'), ...full('leo'), ...SOFA_BOX], { yaw: 0.1, elev: 0.12, top: 0.35 }), K(s1 - s0, [[-2.6, 0.1, -3.3], [2.4, 2.4, -3.3], [3.4, 0.2, 0.0]], { yaw: -0.08, elev: 0.14, top: 0.32 })], { dof: 0.5, transition: 'dissolve' }), LIGHT.night); }

await write({ sky: 'storybook', clouds: 'few', hills: 'rolling', trees: 'some', dressing: 'none', river: 'none', houses: 'few', wind: 'calm', birds: 'none', detail: 'focus', title_text: 'My Little Home', end_text: 'Goodnight, little home!', title_card: true, end_card: true, karaoke: true, fade_in_out: true });
