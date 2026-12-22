// Episode 65 "O Holy Night" (Star Hill): the performance, a pure function of song time on one set (Holy65Set.js).
// Opt-in per shot: setting.holy65; delivered films are untouched. Method surface as Manger61Stage.
// BODY = the shared motion package v1 (MotionCast: walks with walk_happy, idles, captured acts and upper-body clips) with the ep 65
// skills layered on top (kneel, sit, squat, one step, tiptoe, contacts, finger presets). Nothing of the package is copied here.
// Hands: Holy65Hands. Faces: Holy65Face (only Mama Nia's mouth moves). Looks: Holy65Gaze. Baby: Holy65Baby. Animals: Holy65Animals.
// Coordinates: y up, +x east, +z south (camera side); heading degrees 0 = +z, 90 = +x. Marks: PLAN.md 2.9 with BUILD-NOTES amendments.
import * as THREE from 'three';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { loadGLTF } from './three-common.js';
import { Person } from './Hill45Rig.js';
import { environmentWhite } from './Bells6White.js';
import { MotionLib } from './human/MotionLib.js';
import { applySecondary } from './human/Secondary.js';
import { robeFollowsThighs } from './human/HumanBody.js';
import { loadMotion } from './motion/index.js';
import * as H from './motion/v2/skills/holy65posture.js';
import * as PP from './motion/v2/skills/posture.js';
import { CAST65, prepare65 } from './motion/v2/skills/holy65cast.js';
import { gestureEvent, nodBow, leanContact } from './motion/v2/skills/holy65gesture.js';
import { fingers } from './motion/v2/skills/holy65hands.js';
import { face65Weights, applyFace, singer, noFaceShadows } from './Holy65Face.js';
import { makeGaze } from './Holy65Gaze.js';
import { applyHands } from './Holy65Hands.js';
import { Holy65Baby, BABY_HEAD_POS } from './Holy65Baby.js';
import { loadHoly65Animals } from './Holy65Animals.js';
import DATA from './holy65-data.json' with { type: 'json' };

const { PI, sin, cos, min, max, atan2, hypot } = Math; const D2R = PI / 180;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
const win = (t, a, b, ei = 0.5, eo = 0.5) => mj((t - a) / ei) * (1 - mj((t - b) / eo));
export const END = 310;
export const NAMES = Object.keys(CAST65);
export const STAR = [3, 53, -80];
/** idle_stand_a (used inside the posture skills) looks left and right over 99 deg; postures sample it where the hips face the heading */
const calm = (t) => 2.82 + 0.05 * sin(t * 1.3);
/** knee heights (CAST.md) for the seats */
export const SEAT = { motherSeat: 0.264, marySeat: 0.259, tobiRock: 0.127, stepBale: 0.05 };
/** the step bale, moved against the crib (BUILD-NOTES): its west edge is the riser the children climb */
export const STEP = { x: 2.61, z: -4.75, edge: 2.41, h: 0.05 };
const H_TOP = STEP.edge + 0.11; // where a child stands on it

// ------------------------------------------------------------------ cast timelines. walk: arrive (s) = the start is computed from the walk's own duration
const w = (arrive, to, o = {}) => ({ walk: arrive - 4, arrive, to, short: true, ...o });
const turn = (t, to) => ({ turn: t, to });
const up = (t, kind, profile, o) => gestureEvent(kind, t, { profile, ...o });
const act = (t, clip, o = {}) => ({ act: t, clip, ...o });
export const CAST_PLAN = () => ({
  mama: { start: [-4.17, -0.31, 10], events: [turn(58.6, 70), w(63.4, [[-3.9, -0.1]], { face: 0 }), turn(101.4, 0), w(104.0, [[-3.5, 0.82]], { face: 90 }),
    w(123.4, [[-3.0, 0.85], [-1.6, 0.87], [0.35, 0.3], [1.95, 0.24]], { span: [107.6, 123.4], face: 130 }), turn(133.4, 115), turn(140, 75),
    w(152.0, [[1.65, -4.2]], { face: 65 }), turn(172.6, 100), w(177.0, [[2.1, -4.32]], { face: 140 }), w(205.4, [[1.91, -4.47]], { face: 112 }),
    w(218.0, [[1.5, -3.9], [1.1, -2.9]], { face: -70 }), w(228.0, [[0.2, -2.75], [-1.3, -1.95]], { face: 180 }), w(234.3, [[-0.55, -2.35]], { face: 32 }),
    w(247.0, [[1.2, -3.6]], { face: 55 }), w(289.3, [[1.38, -3.78]], { face: 128 })] },
  mira: { start: [-4.55, -0.08, 20], events: [act(50.7, 'r60_hop_happy', { dur: 1.6 }), act(53.4, 'r60_twirl_R', { dur: 2.9 }), w(62.6, [[-4.38, 0.04]], { face: 0 }), turn(101.0, 90),
    w(121.5, [[-3.4, 0.2], [-1.6, 0.4], [0.3, -0.3], [1.05, -0.15]], { face: 135 }), turn(133.8, 115), turn(138.0, 40),
    w(152.3, [[1.55, -2.6], [2.15, -4.75]], { face: 90 }), w(174.9, [[1.85, -5.25]], { face: 75 }),
    w(219.3, [[1.5, -4.6], [1.2, -3.6], [0.5, -2.05]], { face: -100 }), w(234.4, [[0.36, -1.73]], { face: -95 }),
    w(246.4, [[1.55, -3.4], [1.85, -5.25]], { face: 75, span: [237.4, 244.8] }), up(266.6, 'cheer', 'child'), up(188.0, 'bow', 'child', { dur: 4.2 })] },
  kai: { start: [-3.82, -0.2, -5], events: [act(49.8, 'happy_bounce', { dur: 3.0 }), w(62.4, [[-3.47, 0.02]], { face: 0 }), w(95.6, [[-3.6, 1.34]], { face: 0 }), turn(101.0, 90),
    w(123.4, [[-3.0, 1.37], [-1.6, 1.39], [0.35, 0.77], [2.2, 0.6]], { span: [107.6, 123.4], face: 130 }), turn(129.6, 85), turn(133.4, 115),
    w(154.4, [[2.45, -2.0], [2.3, -3.95]], { face: 60 }), w(177.6, [[2.15, -4.75]], { face: 90 }),
    w(222.0, [[2.0, -3.8], [1.45, -2.3], [0.6, -1.05]], { face: -80 }), w(234.5, [[0.12, -1.25]]),
    w(248.0, [[1.0, -2.6], [1.78, -4.73]], { face: 60 }), w(288.6, [[1.8, -4.2]], { face: 60 })] },
  tobi: { start: [11.5, 2.0, -90], show: 'firstWalk', events: [w(147.6, [[6.4, 2.0], [3.3, 1.9], [1.2, 1.3], [0.0, -0.4], [-0.5, -1.72]], { face: -105 }), w(151.6, [[-0.15, -1.73]], { face: 80 }),
    w(246.4, [[1.05, -3.6], [1.3, -4.6], [2.15, -4.75]], { face: 90, span: [238.6, 246.4] })] },
  mary: { start: [3.3, -5.9, 0], events: [w(259.4, [[3.3, -5.6]])] },
  joseph: { start: [2.35, -5.95, 20], events: [turn(92.8, 75), turn(102, 20), turn(143.2, 75), turn(149, 40), act(188.4, 'bow', { dur: 3.37 })] },
  melchior: { start: [14.6, -0.3, -90], show: 'firstWalk', events: [w(145.4, [[8.0, -0.3], [5.6, -2.2]], { mps: 0.52 }), w(152.3, [[5.15, -4.0]], { face: -105, mps: 0.5 }), up(273.4, 'belly', 'elderly')] },
  caspar: { start: [14.6, -1.2, -90], show: 'firstWalk', events: [w(145.5, [[8.0, -1.2], [6.1, -2.75]], { mps: 0.52 }), w(152.4, [[5.13, -4.6]], { face: -96, mps: 0.5 })] },
  balthazar: { start: [14.6, -2.1, -90], show: 'firstWalk', events: [w(145.6, [[8.5, -2.3], [7.0, -2.9], [6.6, -3.4]], { mps: 0.52 }), w(151.4, [[5.13, -5.2]], { face: -86, mps: 0.5 })] },
});

// ------------------------------------------------------------------ postures. { kind, at: [x, z, heading], a, down, b, rise } : down from a, held, up from b
const seat = (x, z, h, key, a, down, b, rise) => ({ kind: 'sit', at: [x, z, h], h: SEAT[key], a, down, b, rise });
const pose = (kind, x, z, h, a, down, b, rise, o = {}) => ({ kind, at: [x, z, h], a, down, b, rise, ...o });
export const POSTURES = {
  mama: [seat(-4.2, -0.45, 10, 'motherSeat', -20, 1, 57.6, 1.6), pose('kneel1', -3.9, -0.1, 0, 65.2, 2.0, 96.7, 1.6), pose('kneel1', 1.92, -4.48, 112, 206.6, 1.4, 209.8, 1.6, { lean: -22 }),
    pose('squatLift', -1.3, -1.95, 95, 228.3, 0.9, 229.5, 1.7, { minHip: 0.48, endH: [229.5, 1.7, 180] }), pose('crouch', -0.55, -2.35, 32, 235.5, 0.8, 237.0, 0.9), pose('kneel1', 1.38, -3.78, 128, 289.5, 1.6, 999, 1, { lean: -16 })],
  mira: [pose('floor', -4.55, -0.08, 20, 31.5, 1.6, 49.4, 1.2), pose('kneel2', -4.38, 0.04, 0, 66.9, 1.8, 96.9, 1.4),
    pose('step', STEP.edge, -4.75, 90, 152.6, 1, 171.9, 1.6, { each: 1.0 })],
  kai: [pose('kneel2', -3.47, 0.02, 0, 69.6, 2.2, 91.0, 1.4), pose('tiptoe', 2.3, -3.95, 60, 163.8, 1.0, 171.0, 0.8), pose('step', STEP.edge, -4.75, 90, 177.6, 1, 209.4, 1.9, { each: 1.3, turnTo: [204.8, -68, 208.6], endH: [209.4, 1.9, -10] })],
  tobi: [pose('squatLift', -0.5, -1.72, -105, 148.9, 0.9, 150.8, 0.8, { minHip: 0.4 }), seat(-0.25, -1.75, 80, 'tobiRock', 151.7, 1.4, 232.5, 1.4), pose('step', STEP.edge, -4.75, 90, 246.8, 1, 999, 1, { each: 1.0 })],
  mary: [seat(3.3, -6.05, 0, 'marySeat', -20, 1, 256.0, 2.4)],
  melchior: [pose('kneel1', 5.15, -4.0, -105, 152.7, 1.8, 257.6, 1.8, { lean: 22, leanAt: [159.8, 161.6] })],
  caspar: [pose('kneel1', 5.13, -4.6, -96, 152.6, 1.8, 257.5, 1.8, { lean: 22, leanAt: [157.8, 159.6] })],
  balthazar: [pose('kneel1', 5.13, -5.2, -86, 152.5, 1.8, 257.8, 1.8, { lean: 22, leanAt: [155.7, 157.5] })],
};
/** head-and-back bows [from, to, deg] (layer over whatever the body does) */
export const BOWS = { mama: [[187.8, 192.4, 24], [201.6, 204, 8]], mira: [[201.7, 204.6, 18]], kai: [[188.2, 192.4, 20]], mary: [[188.0, 192.4, 18]], joseph: [[201.8, 204.4, 14]], tobi: [[188.4, 192.2, 16]],
  melchior: [[188.0, 192.4, 16], [145.9, 147.0, 10], [263.8, 265.4, 14]], caspar: [[188.3, 192.4, 16], [145.9, 147.0, 10], [263.8, 265.4, 14]], balthazar: [[188.6, 192.4, 16], [145.9, 147.0, 10], [263.8, 265.4, 14]] };
/** gentle sway on the 2.0 s pulse [from, to, deg] */
export const SWAY = { mira: [[82, 87, 4], [277.4, 289, 6]], kai: [[82.3, 87, 4], [277.6, 288, 7]], tobi: [[277.8, 290, 6]], mama: [[278, 287, 4]] };

export class Holy65Stage {
  /** opts (tests): { load(rel) -> Promise<scene>, set, lib, readJSON, animals (false = none) } */
  static async create(opts = {}) {
    const load = opts.load || (async (rel) => clone((await loadGLTF(`/media/${rel}.glb`)).scene));
    const s = new Holy65Stage();
    s.set = opts.set || (await import('./Holy65Set.js')).buildHoly65(); s.group = s.set.group; s.props = s.set.props || {};
    s.ground = (x, z) => (s.set.ground ? s.set.ground(x, z) || 0 : 0);
    s.motion = await loadMotion('ep65-o-holy-night');
    const lib = opts.lib || await MotionLib.load({ readJSON: opts.readJSON }); s.lib = lib;
    s.actors = {}; s.S = {}; s.pairs = [];
    for (const n of NAMES) {
      const A = new Person(await load(`episode-65-cast/${CAST65[n].glb}`), n); prepare65(A, CAST65[n]); noFaceShadows(A); s.group.add(A.holder); s.actors[n] = A;
      s.S[n] = PP.sizes(A); if (n === 'mira' || n === 'kai') s.S[n].sitH = H.sitHeight(A, s.S[n], lib);
    }
    // the bake
    const plan = CAST_PLAN();
    const people = NAMES.map((n) => ({ name: n, profile: CAST65[n].profile, actor: s.actors[n], start: plan[n].start, events: plan[n].events,
      overrides: { walkClip: 'walk_happy', startStop: false, ...(n === 'kai' ? { cadence: 2.5, strideL: 1.45 } : {}), idle: 'talk_listen_idle', idleAlt: 'idle_stand_b' }, spec: { startStop: false } }));
    s.cast = new s.motion.MotionCast({ lib, ground: s.ground, end: END, people }); s.lab = s.cast.lab; s.specs = {};
    s.walkLog = [];
    for (const p of s.cast.people) {
      s.specs[p.name] = p.spec;
      for (let pass = 0; pass < 4; pass++) { // each walk starts early enough to arrive on its time; span: [from, to] or mps set its speed (hand in hand = same span)
        const c = s.lab.compile(p.name, p.spec); const walks = p.spec.events.filter((e) => e.walk != null).sort((a, b) => a.walk - b.walk);
        c.walks.forEach((wk, i) => { const e = walks[i]; if (!e || pass > 2) return; const dur = wk.to - wk.from;
          if (e.span) e.vk = (e.vk || 1) * dur / (e.span[1] - e.span[0]); else if (e.mps) e.vk = (e.vk || 1) * e.mps / (wk.len / dur);
          const lead = wk.from - e.walk; if (lead < 2.6) e.lead = max(0, lead); // the turn onto the route comes before the walk itself (more than that = blocked by the event before)
          if (e.span) e.walk = e.span[0] - (e.lead || 0); else if (e.arrive != null) e.walk = e.arrive - dur - (e.lead || 0); });
        if (pass > 2) s.walkLog.push(...c.walks.map((wk) => ({ who: p.name, from: +wk.from.toFixed(2), to: +wk.to.toFixed(2) })), ...c.log.map((l) => ({ log: l })));
      }
    }
    s.cast.bake();
    s.shows = {}; for (const n of NAMES) if (plan[n].show) s.shows[n] = s.lab.report[n].walks[0].from - 0.3;
    // the root table follows the posture marks (the look layer reads it)
    for (const [n, list] of Object.entries(POSTURES)) { const T = s.lab.B[n]; const fps = (T.F - 2) / END > 27 ? 30 : 24;
      for (const P of list) { for (let f = max(0, Math.round(P.a * fps)); f < min(T.F, Math.round((P.b + P.rise) * fps)); f++) { const [a, to, b] = P.turnTo || [0, P.at[2], 0]; T.H[f] = (P.at[2] + (to - P.at[2]) * mj((f / fps - a) / 0.9) * (1 - mj((f / fps - b) / 0.8))) * D2R; } } }
    // soles: the package stands this cast 0-2 cm low; lift each root by its own measured amount (verified in check.mjs)
    s.lift = {};
    for (const n of NAMES) {
      const A = s.actors[n]; const soles = PP.vertexSet(A, /(Foot|ToeBase)$/, 700); const ys = [];
      for (const k of [0.4, 0.5, 0.6]) { H.stand(A, lib, k); ys.push(Math.min(...soles().map((p) => p.y))); }
      A.place(V(), 0); s.lift[n] = 0; s.soles = s.soles || {}; s.soles[n] = soles;
    }
    for (const n of NAMES) { const A = s.actors[n]; const lows = []; const startT = plan[n].show ? s.shows[n] + 0.3 : 100;
      for (const t of n === 'mary' ? [262] : n === 'mira' || n === 'kai' ? [15, 130] : [startT, startT + 2.37, startT + 4.11]) { s.cast.pose(t); A.holder.updateMatrixWorld(true); const g = s.ground(A.holder.position.x, A.holder.position.z); lows.push(Math.min(...s.soles[n]().map((p) => p.y)) - g); }
      lows.sort((a, b) => a - b); s.lift[n] = clamp(-lows[Math.floor(lows.length / 2)], -0.02, 0.03); }
    // the baby, the animals, the face, the looks
    s.baby = new Holy65Baby(await load('episode-65-cast/baby65')); s.group.add(s.baby.group);
    if (opts.animals !== false) { s.animals = await loadHoly65Animals(opts.load); s.group.add(s.animals.group); }
    // seats and the step fit the cast; the flower grows tall enough for a toddler to pinch (PLAN 2.14 fallback)
    for (const [k, h] of Object.entries(SEAT)) s.props[k]?.userData.setTop?.(h);
    if (s.props.stepBale) s.props.stepBale.position.set(STEP.x, 0, STEP.z);
    tallFlower(s.props.starFlower);
    if (s.props.bundle) s.props.bundle.scale.setScalar(0.65);
    scaleGrips(s.props.bundle, 0.65);
    s.mouth = singer(DATA);
    s.gaze = opts.gaze === false ? null : makeGaze(s);
    return s;
  }

  environment(pmrem) { this.envMap = environmentWhite(pmrem); }
  camera(cam, shot, u, D) {
    const c = shot.camera?.toy || {};
    const k = c.linear ? clamp(u / D) : (clamp(u / D) ** 2 * (3 - 2 * clamp(u / D))) * 0.6 + clamp(u / D) * 0.4;
    const to = (a, b) => V(...a).lerp(V(...(b || a)), k);
    const from = to(c.from, c.to); const look = to(c.look, c.look2);
    cam.position.copy(from); cam.up.set(0, 1, 0); cam.lookAt(look);
    cam.fov = lerp(c.fov || 48, c.fov2 || c.fov || 48, k); cam.near = 0.08; cam.far = 1200; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    return { look, d: from.distanceTo(look) };
  }
  light(shot) { return shot?.lighting || null; }
  heading(n) { const d = this.actors[n].dir(0, 0, 1); return atan2(d.x, d.z); }
  babyHead() { return V(...BABY_HEAD_POS); }

  lookPoint(target, n, cam) {
    if (target == null) return null; if (Array.isArray(target)) return V(...target);
    if (target === 'lens' || target === 'camera') return cam ? cam.clone() : null;
    if (target === 'baby') return this.babyHead();
    if (target === 'star') return V(...STAR);
    if (target === 'sky') { const A = this.actors[n]; if (!A) return V(...STAR); const d = A.dir(0, 0, 1).setY(0).normalize(); return A.headPoint().addScaledVector(d, 6).add(V(0, 4.2, 0)); } // up into the starfield ahead
    if (target === 'ribbons') return V(-6, 30, -40);
    if (target === 'village') return V(-26, 8, -42);
    if (target === 'camel') return this.animals?.point?.('camel0', 'head') || V(9, 1.6, -0.5);
    if (target === 'pita') return this.animals?.point?.('pita', 'head') || V(-1, 1.1, -2.4);
    if (target === 'pip') return this.animals?.point?.('pip', 'head') || V(-0.1, 0.3, -1.15);
    if (target.startsWith('prop:')) return this.propPoint(target.slice(5));
    const A = this.actors[target]; return A && A.holder.visible ? A.headPoint().add(V(0, -0.06, 0)) : null;
  }

  /** where a looked-at thing is, from this frame's bodies and t only (the props are placed after the looks: their own position would be the last frame's) */
  propPoint(k) {
    const t = this.t, hand = (n) => this.actors[n].pos('RightHand');
    if (k === 'strawStar') return t < 162.3 ? hand('mira') : V(2.74, 0.75, -5.13);
    if (k === 'starFlower') return t < 96.5 ? V(-3.6, 0.35, 1.56) : t < 203 ? hand('kai') : V(2.9, 0.8, -4.85);
    if (k === 'bundle') return t < 150.2 ? hand('tobi') : t < 229.5 ? V(-0.82, 0.2, -1.98) : t < 231.5 ? hand('mama') : V(-1.33, 1.1, -2.41);
    if (k === 'crib') return V(3.25, 0.68, -4.9);
    if (k === 'stepBale') return V(STEP.x, 0.08, STEP.z);
    const gift = { giftMyrrh: ['balthazar', 155.9], giftFrank: ['caspar', 158.0], giftGold: ['melchior', 160.0] }[k];
    if (gift) return t < gift[1] + 0.8 ? hand(gift[0]) : V(4.25, 0.33, -4.7);
    const g = this.props[k]; return g ? g.position.clone().add(V(0, 0.05, 0)) : null;
  }

  /** one posture at time t over the cast pose */
  posture(n, P, t) {
    const A = this.actors[n], S = this.S[n], lib = this.lib; const end = P.b + P.rise;
    const k = mj((t - P.a) / P.down) * (1 - mj((t - P.b) / P.rise));
    const blend = P.kind === 'sit' && P.a < 0 ? 1 - mj((t - end) / 0.5) : mj((t - P.a + 0.45) / 0.45) * (1 - mj((t - end - (P.kind === 'step' ? 0.3 : 0)) / 0.5));
    if (blend <= 0.001) return false;
    let [x, z, h] = P.at; const snap = H.snapshot(A);
    if (P.turnTo) { const [a, to, b] = P.turnTo; const u = mj((t - a) / 0.9) * (1 - mj((t - b) / 0.8)); h += (to - h) * u; }
    if (P.endH) { const [a, dur, to] = P.endH; h += (Math.atan2(sin((to - h) * D2R), cos((to - h) * D2R)) / D2R) * mj((t - a) / dur); } // leave the posture already facing the way the next walk goes
    let ox = x, oz = z, y = 0;
    if (P.kind === 'sit') {
      const legLen = S.thighLen + S.shinLen; const seatY = P.h + S.thighR * 0.8; const dz = min(S.thighLen * 0.92, legLen * 0.46);
      const fx = sin(h * D2R), fz = cos(h * D2R); ox = x + fx * dz; oz = z + fz * dz; // the feet in front of the seat point
      const dur = lib.get('sit_chair_down').duration; const a = mj(k / 0.45), b = mj((k - 0.55) / 0.45);
      PP.seated(A, { lib, S, feet: { x: S.footX * 1.25, z: 0 }, clips: [['idle_stand_b', 1.2 + 0.4 * sin(t * 0.7), 1 - a, true], ['sit_chair_down', dur * k, a * (1 - b)], ['sit_stool_idle', t, b, true]], hips: { y: lerp(PP.standHips(S), seatY, mj(k)), z: -dz * mj(k) }, out: 0.2, levelHips: true, lean: 18 * sin(PI * k) });
      H.handsOut(A);
    } else if (P.kind === 'floor') H.sitFloor(A, S, lib, k, S.sitH, { t: calm(t) });
    else if (P.kind === 'kneel2') H.kneelBoth(A, S, lib, k, { t: calm(t) });
    else if (P.kind === 'kneel1') { const lean = (P.lean || 0) * (P.leanAt ? win(t, P.leanAt[0], P.leanAt[1], 0.8, 0.8) : 1); H.kneelOne(A, S, lib, k, { t: calm(t), lean }); }
    else if (P.kind === 'crouch') { const clip = lib.get('m61_crouch_to_child'); H.squat(A, S, lib, { clip: 'm61_crouch_to_child', u: clip.duration * 0.5 * k, w: k, t: calm(t) }); }
    else if (P.kind === 'squatLift') { const clip = lib.get('squat_pick_up'); H.squat(A, S, lib, { u: clip.duration * 0.42 * k, w: k, t: calm(t), minHip: P.minHip }); A.turn('Spine', 14 * D2R * k); A.turn('Spine1', 10 * D2R * k); A.turn('Neck', -12 * D2R * k); A.holder.updateMatrixWorld(true); }
    else if (P.kind === 'tiptoe') { H.stand(A, lib, calm(t)); H.tiptoe(A, S, k); }
    else if (P.kind === 'step') {
      const each = P.each; const total = 0.8 + each * 2 + 0.2; let u = t - P.a; if (t > P.b) u = max(0, total - (t - P.b) * (total / P.rise)); u = clamp(u, 0, total);
      H.step(A, S, lib, { h: STEP.h, dir: 1, t: u, start: 0.4, each }); ox = x; oz = z;
    }
    H.toWorld(A, [ox, y, oz], h);
    H.blendFrom(A, snap, blend);
    return blend > 0.5;
  }

  /** the floor under a point: the set ground, or the top of the step bale */
  floorAt(v) { return v.x > STEP.edge && v.x < STEP.x + 0.22 && v.z > -5.0 && v.z < -4.5 ? STEP.h : this.ground(v.x, v.z); }
  /** the package's turn and walk-end blends can leave both feet up (measured 5-9 cm) or a sole under the floor: move the root by the excess only */
  ground_(n) {
    const A = this.actors[n]; let low = 9; for (const v of this.soles[n]()) low = min(low, v.y - this.floorAt(v));
    const d = low > 0.012 ? low - 0.012 : low < -0.01 ? low + 0.01 : 0; if (d) { A.holder.position.y -= d; A.holder.updateMatrixWorld(true); }
  }

  face(n, t) {
    const A = this.actors[n]; const g = this.gaze;
    const G = g ? { blink: g.blink(n, t), look: g.lookWeights(n), flash: g.eye[n]?.flash || 0, pitchUp: -(g.eye[n]?.head?.p || 0) } : { blink: 0, look: {} };
    const F = face65Weights(n, t, G, n === 'mama' ? this.mouth(t) || {} : null);
    applyFace(A, F); return F;
  }
  secondary(n, t) {
    const A = this.actors[n]; const s = this.lab.secAt(this.lab.B[n], t); const kn = {}; const Z = A.dir(0, 0, 1);
    for (const side of ['Left', 'Right']) { const d = A.pos(`${side}Leg`).sub(A.pos(`${side}UpLeg`)).normalize(); kn[side] = max(0, atan2(d.dot(Z), -d.y)) * 0.9; }
    robeFollowsThighs(A); s.hemFwd += s.bounce * 0.3; applySecondary(A, s, kn); return s;
  }

  pose(t, camera) {
    const cam = camera?.position ? camera.position.clone() : null; this.t = t;
    this.set.update?.(t);
    this.cast.pose(t);
    this.posed = {};
    for (const n of NAMES) {
      const A = this.actors[n]; A.holder.visible = !(this.shows[n] > t);
      A.holder.position.y += this.lift[n] || 0; A.holder.updateMatrixWorld(true);
      for (const P of POSTURES[n] || []) if (t > P.a - 0.5 && t < P.b + P.rise + 0.9) this.posed[n] = this.posture(n, P, t) || this.posed[n];
      for (const [a, b, deg] of SWAY[n] || []) { const k = win(t, a, b, 1, 1); if (k > 0) leanContact(A, k, { side: 'Left', deg: deg * sin(PI * (t - a)), head: deg * 0.6 * sin(PI * (t - a) - 0.6) }); }
      for (const [a, b, deg] of BOWS[n] || []) { const k = win(t, a, b, 1.1, 1.1); if (k > 0) nodBow(A, k, deg); }
      this.ground_(n);
      for (const side of ['Left', 'Right']) fingers(A, side, 'relaxed', 1);
    }
    this.group.updateMatrixWorld(true);
    this.animals?.update(t, { ground: this.ground, props: this.props }); this.animals?.group.updateMatrixWorld(true); // the saddle socket before the hands use it
    this.baby.pose(t, (name) => this.lookPoint(name, null, cam));
    for (const n of NAMES) if (this.gaze) this.gaze.apply(n, t, cam);
    applyHands(this);
    this.faces = {}; this.sec = {};
    for (const n of NAMES) { this.faces[n] = this.face(n, t); if (!this.posed[n]) this.sec[n] = this.secondary(n, t); else robeFollowsThighs(this.actors[n]); }
    for (const [a, b, from, to] of APART) if (t > from && t < to) headsApart(this.actors[a], this.actors[b]);
    this.group.updateMatrixWorld(true);
    this.poseProps(t);
  }

  /** things that only appear or ride along (the held and laid things are placed by Holy65Hands) */
  poseProps(t) {
    const P = this.props;
    for (const k of ['giftGold', 'giftFrank', 'giftMyrrh']) if (P[k]) P[k].visible = t >= (this.shows.melchior ?? 127);
    if (P.bundle) P.bundle.visible = t >= (this.shows.tobi ?? 127);
    if (P.packSaddle) P.packSaddle.visible = true;
    for (let i = 0; i < 3; i++) if (P[`camelLantern${i}`]) P[`camelLantern${i}`].visible = t >= 127;
    if (this.animals) {
      const tobi = this.actors.tobi; const nuzzle = t > 223.4 && t < 227 ? tobi.pos('RightHand').add(V(0, -0.04, 0)) : null;
      this.animals.update(t, { ground: this.ground, props: P, nuzzle });
      this.animals.group.updateMatrixWorld(true);
    }
  }
}

/** heads that come close in a hug or a passing lane: [a, b, from, to] */
const APART = [['mama', 'kai', 204, 212], ['mama', 'kai', 286, 312], ['mira', 'tobi', 234, 250], ['caspar', 'balthazar', 262, 312], ['melchior', 'caspar', 266, 290]];
/** tip both heads away from each other (neck only: the hands stay) until the head spheres overlap by no more than 1.5 cm. Pure in the pose. */
function headsApart(A, B) {
  for (let i = 0; i < 26; i++) {
    const p = A.headPoint(), q = B.headPoint(); const need = A.headHalf + B.headHalf - 0.015 - p.distanceTo(q); if (need <= 0) return;
    for (const [R, from, other] of [[A, p, q], [B, q, p]]) {
      const neck = R.pos('Neck'); const arm = from.clone().sub(neck); const away = from.clone().sub(other).setY(0).normalize(); const axis = arm.clone().cross(away).normalize(); if (!(axis.lengthSq() > 0.5)) continue;
      R.worldTurn(R.b.Neck, new THREE.Quaternion().setFromAxisAngle(axis, min(2.5 * D2R, need * 0.5 / max(0.08, arm.length())))); R.holder.updateMatrixWorld(true);
    }
  }
}

/** stretch the set's little flower to a 0.36 m stem (only this stage's copy of the set) */
function tallFlower(g) {
  if (!g || g.userData.tall) return; g.userData.tall = true; const k = 3.3;
  for (const c of g.children) { if (c.name === 'holy65_starFlowerHead') c.position.y *= k; else if (c.position.y > 0.001) c.position.y *= k; else c.scale.y = k; }
  g.userData.grips = { pinch: [0, 0.39, 0], baby: [0, 0.0, 0] };
}
/** a scaled prop's local grip points stay local; nothing to do, kept explicit for the checks */
function scaleGrips(g) { if (g) g.userData.scaled = true; }
