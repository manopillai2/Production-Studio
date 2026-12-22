// Episode 65 v2 "The Goodnight Walk": the performance, a pure function of song time on one set (Holy65v2Set.js). Opt-in per shot:
// setting.holy65v2; v1 (Holy65*.js) is never edited. Same method surface as Holy65Stage.
// BODY = the shared motion package v1 (MotionCast: walk_happy walks, idles, captured acts) with the ep 65 skills on top; new v2 actions
// are the candidate skills motion/v2/skills/holy65b*.js (posture: upright + bench sit; wrist limits; actions).
// Per frame: body pose, postures, upright, sways/bows, animals, cradle rock, baby, gaze, hands (wrist limits), faces, props.
// Plan: projects/ep65-o-holy-night/v2/PLAN.md. 107.6-120.86 replays v1's own walk (v1 CAST_PLAN) so v1 shots 24-25 stay.
// Coordinates: y up, +x east, +z south (camera side); heading degrees 0 = +z, 90 = +x.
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
import { nodBow, leanContact } from './motion/v2/skills/holy65gesture.js';
import { fingers } from './motion/v2/skills/holy65hands.js';
import { restLean, upright, sitSeat } from './motion/v2/skills/holy65bposture.js';
import { wristRef } from './motion/v2/skills/holy65bwrist.js';
import { lipsRef } from './motion/v2/skills/holy65bactions.js';
import { CAST_PLAN as V1_PLAN } from './Holy65.js';
import { faceWeights, applyFace, singer, noFaceShadows } from './Holy65v2Face.js';
import { makeGaze } from './Holy65v2Gaze.js';
import { applyHands } from './Holy65v2Hands.js';
import { Holy65v2Baby } from './Holy65v2Baby.js';
import { babyGlowK3, starsV3 } from './Holy65v2Lights.js';
import { loadHoly65v2Animals } from './Holy65v2Animals.js';
import { palmAt } from './Manger58Hands.js';
import DATA from './holy65-data.json' with { type: 'json' };

const { PI, sin, cos, min, max, atan2 } = Math; const D2R = PI / 180;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
const win = (t, a, b, ei = 0.5, eo = 0.5) => mj((t - a) / ei) * (1 - mj((t - b) / eo));
export const END = 310;
export const NAMES = Object.keys(CAST65);
export const STAR = [3, 53, -80];
const calm = (t) => 2.82 + 0.05 * sin(t * 1.3);
export const CAST65V2 = { ...CAST65, mary: { glb: 'mary65b', h: 1.57, hr: 0.265, profile: 'adult' }, joseph: { glb: 'joseph65b', h: 1.78, hr: 0.24, profile: 'adult' } };
/** knee heights (CAST.md) for the seats */
export const SEAT = { momBench: 0.264, marySeat: 0.263, tobiRock: 0.127 };
export const MARY_SEAT = [3.3, -5.54]; // the rim 0.27 m ahead of her seat (motion finding; the set's stool is moved here)

// ------------------------------------------------------------------ cast timelines
const go = (from, to, pts, face) => ({ walk: from, span: [from, to], to: pts, face, short: true });
const w = (arrive, to, o = {}) => ({ walk: arrive - 4, arrive, to, short: true, ...o });
const turn = (t, to) => ({ turn: t, to });
const act = (t, clip, o = {}) => ({ act: t, clip, ...o });
export const CAST_PLAN = () => ({
  mama: { start: [-14.3, 1.0, 90], events: [go(0, 11.2, [[-10.8, 0.85]], 8), go(29.4, 40.4, [[-8.9, 0.95], [-6.85, 0.95]], 15),
    go(59.2, 64.6, [[-5.7, 0.45], [-4.65, 0.72], [-4.28, 1.22]], 0), go(102.6, 104.9, [[-3.5, 0.82]], 45),
    w(123.4, [[-3.0, 0.85], [-1.6, 0.87], [0.35, 0.3], [1.95, 0.24]], { span: [107.6, 123.4], face: 60 }),
    go(129.5, 132.5, [[1.75, -1.3]], 10), go(137.6, 144.0, [[1.2, -5.0]], 40), turn(148.0, 25),
    turn(172.6, 100), go(202.8, 205.2, [[2.05, -4.85]], 65), turn(210.0, 40),
    go(213.8, 219.6, [[1.6, -3.3], [1.1, -2.75]], -30),
    go(222.0, 226.8, [[0.3, -2.75], [-0.75, -2.65], [-1.45, -1.9]], 35), turn(232.4, 15),
    go(238.6, 249.8, [[0.35, -0.9], [1.3, -2.4], [1.2, -5.0]], 45), go(282.2, 285.8, [[1.23, -4.04]], 70)] },
  mira: { start: [-13.1, 0.8, 90], events: [go(0, 11.2, [[-10.15, 0.72]], -6), go(29.8, 40.6, [[-8.6, 0.45], [-6.35, 0.7]], 0), turn(46.0, 20),
    act(49.3, 'r60_hop_happy', { dur: 1.6 }), act(53.3, 'r60_twirl_R', { dur: 2.9 }),
    go(58.2, 65.0, [[-5.0, 0.15], [-3.7, 0.14]], -10), turn(104.4, 70),
    w(121.5, [[-3.4, 0.2], [-1.6, 0.4], [0.3, -0.3], [1.05, -0.15]], { face: 60 }), go(124.6, 129.8, [[0.45, -0.95], [1.05, -2.35]], 40), turn(133.8, 0),
    go(143.8, 151.2, [[1.6, -3.0], [2.8, -3.8], [3.83, -4.55]], -40),
    go(167.6, 171.0, [[3.0, -4.05], [2.26, -4.23]], 10), turn(171.0, 25), go(192.5, 195.8, [[1.6, -3.9]], 40),
    go(211.2, 219.4, [[1.9, -3.05], [0.4, -2.15]], -10), turn(227.2, 8),
    go(237.3, 243.0, [[1.7, -2.7], [2.3, -3.95]], 20)] },
  kai: { start: [-14.3, 1.5, 90], events: [go(0, 11.2, [[-11.5, 1.42]], 10), go(24.4, 26.8, [[-11.0, 1.4]], 20), go(29.4, 41.0, [[-9.9, 1.3], [-8.9, 1.4], [-7.4, 1.35]], 20),
    act(49.9, 'happy_bounce', { dur: 3.0 }), go(59.2, 64.6, [[-5.08, 1.02]], 30), go(100.2, 105.8, [[-4.95, 1.92], [-4.25, 2.0], [-3.6, 1.36]], 72),
    w(123.4, [[-3.0, 1.37], [-1.6, 1.39], [0.35, 0.77], [2.2, 0.6]], { span: [107.6, 123.4], face: 130 }),
    go(123.6, 129.2, [[2.6, -0.4], [2.35, -1.4]], 45), turn(133.0, 40), turn(134.5, 10), go(140.7, 147.2, [[2.3, -2.8], [1.95, -5.15]], 40), turn(164.2, -10),
    go(171.2, 173.6, [[2.65, -4.52]], 30), go(210.4, 221.6, [[2.25, -4.3], [2.5, -3.75], [2.25, -3.2], [1.8, -2.3], [1.3, -1.55]], -20), turn(223.0, -5),
    go(238.4, 243.4, [[1.55, -3.85]], 40)] },
  tobi: { start: [11.5, 0.6, -90], show: 'firstWalk', events: [go(121, 147.4, [[6.4, 0.5], [3.3, 0.2], [0.9, -0.6], [-0.72, -1.68]], -90), w(151.6, [[-0.25, -1.75]], { face: 80 }), turn(225.0, 0),
    go(238.4, 248.0, [[1.5, -1.75], [2.8, -2.7], [3.1, -3.7], [4.1, -4.35]], -20), go(281.0, 284.6, [[3.95, -4.05]], -30)] },
  mary: { start: [MARY_SEAT[0], MARY_SEAT[1] + 0.2, 0], events: [] },
  joseph: { start: [2.15, -5.75, 30], events: [go(115.0, 121.4, [[1.9, -4.7], [2.6, -3.2]], 20), go(124.5, 128.6, [[2.0, -4.3], [1.35, -5.55]], -150),
    go(131.4, 135.0, [[1.1, -4.5], [1.75, -3.78]], 90), go(137.6, 141.4, [[1.7, -4.7], [2.05, -5.85]], 15), go(275.6, 279.2, [[2.6, -5.72]], 25)] },
  melchior: { start: [14.6, -0.3, -90], show: 'firstWalk', events: [w(145.4, [[8.0, 0.3], [5.6, -1.4]], { mps: 0.52 }), w(152.3, [[5.1, -4.15]], { face: -50, mps: 0.5 }), go(259.6, 261.8, [[5.35, -3.95]], -40)] },
  caspar: { start: [14.6, -1.2, -90], show: 'firstWalk', events: [w(145.5, [[8.5, -0.85], [6.4, -1.9]], { mps: 0.52 }), w(152.4, [[5.75, -3.55], [5.6, -4.6], [4.8, -5.0]], { face: -40, mps: 0.5 })] },
  balthazar: { start: [14.6, -2.1, -90], show: 'firstWalk', events: [w(145.6, [[8.5, -1.95], [6.7, -2.6]], { mps: 0.52 }), w(151.4, [[5.9, -4.65], [5.3, -5.6], [4.25, -5.7]], { face: -25, mps: 0.5 })] },
});

// ------------------------------------------------------------------ postures. { kind, at: [x, z, heading], a, down, b, rise } : down from a, held, up from b
const pose = (kind, x, z, h, a, down, b, rise, o = {}) => ({ kind, at: [x, z, h], a, down, b, rise, ...o });
const bench = (x, z, h, key, a, down, b, rise) => pose('bench', x, z, h, a, down, b, rise, { h: SEAT[key], key }); // at = the SEAT point
export const POSTURES = {
  mama: [pose('crouch', -6.85, 0.95, 54, 43.4, 1.0, 45.9, 1.0), pose('kneel1', -4.28, 1.22, 0, 65.2, 2.0, 96.7, 1.6, { lean: 20, leanAt: [80.2, 86.4] }),
    pose('crouch', 2.05, -4.85, 60, 205.4, 1.0, 208.6, 1.2), pose('squatLift', -1.45, -1.9, 35, 228.2, 0.9, 229.6, 1.6, { minHip: 0.48, endH: [229.9, 1.2, -28] }),
    bench(1.05, -4.1, 70, 'momBench', 286.9, 1.9, 999, 1)],
  mira: [pose('kneel2', 3.83, -4.53, -50, 150.6, 1.4, 160.4, 1.0), pose('kneel2', -3.7, 0.14, -10, 66.9, 1.8, 96.9, 1.4), pose('floor', 2.3, -3.95, 5, 285.6, 1.8, 999, 1)],
  kai: [pose('floor', -5.08, 1.02, 30, 68.4, 1.3, 70.9, 0.9), pose('kneel2', -5.05, 1.05, 30, 70.8, 1.6, 95.4, 1.3), pose('floor', 1.55, -3.85, 0, 284.4, 1.8, 999, 1)],
  tobi: [pose('squatLift', -0.72, -1.68, -90, 148.8, 0.9, 150.8, 0.8, { minHip: 0.4 }), { ...bench(-0.25, -1.75, 80, 'tobiRock', 151.8, 1.4, 232.4, 1.4), endH: [218.6, 1.4, 8] }, pose('floor', 3.95, -4.05, -30, 285.2, 1.8, 999, 1)],
  mary: [bench(MARY_SEAT[0], MARY_SEAT[1], 0, 'marySeat', -20, 1, 999, 1)],
  joseph: [pose('squatLift', 1.35, -5.55, -155, 132.0, 0.9, 133.4, 1.4, { minHip: 0.5, endH: [133.3, 1.5, -20] }), pose('squatLift', 1.77, -3.76, 90, 137.9, 0.9, 139.6, 1.0, { minHip: 0.34 })],
  melchior: [pose('kneel1', 5.1, -4.15, -50, 152.7, 1.8, 257.6, 1.8, { lean: 24, leanAt: [159.8, 161.6] })],
  caspar: [pose('kneel1', 4.8, -5.0, -40, 152.6, 1.8, 257.5, 1.8, { lean: 24, leanAt: [157.8, 159.6] })],
  balthazar: [pose('kneel1', 4.25, -5.7, -20, 152.5, 1.8, 257.8, 1.8, { lean: 24, leanAt: [155.7, 157.5] })],
};
/** head-and-back bows [from, to, deg] */
export const BOWS = { mama: [[187.8, 192.4, 22]], mira: [[188.0, 192.6, 20], [201.8, 204.4, 10]], kai: [[82.0, 85.4, 18], [188.2, 192.4, 20]], mary: [[188.0, 192.4, 16]], joseph: [[145.9, 147.2, 12], [188.2, 192.4, 14]], tobi: [[188.4, 192.2, 16]],
  melchior: [[188.0, 192.4, 16], [145.9, 147.0, 10]], caspar: [[188.3, 192.4, 16], [145.9, 147.0, 10]], balthazar: [[188.6, 192.4, 16], [145.9, 147.0, 10]] };
/** v3 (setting.holy65v3): Joseph also bows in cutaway C5 */
export const BOWS_V3 = { ...BOWS, joseph: [[79.9, 82.4, 14], ...BOWS.joseph] };
/** gentle sway on the 2.0 s pulse [from, to, deg] */
export const SWAY = { mira: [[252.6, 256, 5], [277.4, 280, 5]], kai: [[252.8, 256, 5], [277.6, 279, 6]], tobi: [[277.8, 281, 5]] };
/** the cradle: rocking about its long axis (rad), pure in t */
export const rockAngle = (t, v3 = false) => (4.2 - 2.0 * mj((t - 284) / 6)) * D2R * sin(2 * PI * t / 2.8) * (v3 ? mj(t / 0.5) : mj((t - 100) / 3)) * (1 - mj((t - 297.5) / 3)); // v3 (setting.holy65v3): rocking from 0
/** heads that come close: [a, b, from, to] */
const APART = [['mama', 'kai', 205, 212], ['mama', 'kai', 286, 312], ['mira', 'tobi', 234, 250], ['mama', 'mira', 43, 47], ['mama', 'kai', 234, 239], ['caspar', 'balthazar', 150, 312], ['melchior', 'caspar', 150, 312]];
const V1_WINDOW = [105.8, 107.55, 123.4, 124.2]; // cross-fade in, v1 pose, cross-fade out

function bakeCast(s, lib, plan, names) {
  const people = names.map((n) => ({ name: n, profile: CAST65V2[n].profile, actor: s.actors[n], start: plan[n].start, events: plan[n].events,
    overrides: { walkClip: 'walk_happy', startStop: false, ...(n === 'kai' ? { cadence: 2.5, strideL: 1.45 } : {}), idle: 'talk_listen_idle', idleAlt: 'idle_stand_b' }, spec: { startStop: false } }));
  const cast = new s.motion.MotionCast({ lib, ground: s.ground, end: END, people }); const log = [];
  for (const p of cast.people) {
    for (let pass = 0; pass < 4; pass++) { // each walk starts early enough to arrive on its time; span: [from, to] or mps set its speed
      const c = cast.lab.compile(p.name, p.spec); const walks = p.spec.events.filter((e) => e.walk != null).sort((a, b) => a.walk - b.walk);
      c.walks.forEach((wk, i) => { const e = walks[i]; if (!e || pass > 2) return; const dur = wk.to - wk.from;
        if (e.span) e.vk = (e.vk || 1) * dur / (e.span[1] - e.span[0]); else if (e.mps) e.vk = (e.vk || 1) * e.mps / (wk.len / dur);
        const lead = wk.from - e.walk; if (lead < 2.6) e.lead = max(0, lead);
        if (e.span) e.walk = e.span[0] - (e.lead || 0); else if (e.arrive != null) e.walk = e.arrive - dur - (e.lead || 0); });
      if (pass > 2) log.push(...c.walks.map((wk) => ({ who: p.name, from: +wk.from.toFixed(2), to: +wk.to.toFixed(2), len: +wk.len.toFixed(2) })), ...c.log.map((l) => ({ log: l })));
    }
  }
  cast.bake(); return { cast, log };
}

export class Holy65v2Stage {
  /** opts (tests): { load(rel) -> Promise<scene>, set, lib, readJSON, animals (false = none) } */
  static async create(opts = {}) {
    const load = opts.load || (async (rel) => clone((await loadGLTF(`/media/${rel}.glb`)).scene));
    const s = new Holy65v2Stage(); s.v3 = !!opts.v3; // ep 65 v3 (setting.holy65v3): cutaway beats, lane retimes, cave from 0 s
    s.set = opts.set || (await import('./Holy65v2Set.js')).buildHoly65v2(); s.group = s.set.group; s.props = s.set.props || {};
    s.ground = (x, z) => (s.set.ground ? s.set.ground(x, z) || 0 : 0);
    s.motion = await loadMotion('ep65-o-holy-night');
    const lib = opts.lib || await MotionLib.load({ readJSON: opts.readJSON }); s.lib = lib;
    s.actors = {}; s.S = {}; s.wref = {};
    for (const n of NAMES) {
      const c = CAST65V2[n]; const A = new Person(await load(`episode-65-cast/${c.glb}`), n); prepare65(A, c); noFaceShadows(A); s.group.add(A.holder); s.actors[n] = A;
      s.S[n] = PP.sizes(A); if (c.profile === 'child' || c.profile === 'toddler') s.S[n].sitH = H.sitHeight(A, s.S[n], lib);
    }
    for (const n of NAMES) { const A = s.actors[n]; restLean(A); s.wref[n] = wristRef(A); }
    lipsRef(s.actors.mama);
    // the bake: the v2 performance, and v1's own walk for the three family members in the kept window
    const plan = CAST_PLAN(); const main = bakeCast(s, lib, plan, NAMES); s.cast = main.cast; s.lab = s.cast.lab; s.walkLog = main.log;
    s.specs = Object.fromEntries(s.cast.people.map((p) => [p.name, p.spec]));
    s.cast1 = bakeCast(s, lib, V1_PLAN(), ['mama', 'mira', 'kai']).cast;
    s.shows = {}; for (const n of NAMES) if (plan[n].show) s.shows[n] = s.lab.report[n].walks[0].from - 0.3;
    for (const [n, list] of Object.entries(POSTURES)) { const T = s.lab.B[n]; const fps = (T.F - 2) / END > 27 ? 30 : 24; // the root table follows the posture marks (the look layer reads it)
      for (const P of list) for (let f = max(0, Math.round(P.a * fps)); f < min(T.F, Math.round((P.b + P.rise) * fps)); f++) T.H[f] = (P.endH && P.endH[0] > 209 && f / fps >= P.endH[0] + P.endH[1] / 2 ? P.endH[2] : P.at[2]) * D2R; }
    // soles: the package stands this cast 0-2 cm low; lift each root by its own measured amount
    s.lift = {}; s.soles = {};
    for (const n of NAMES) { const A = s.actors[n]; s.soles[n] = PP.vertexSet(A, /(Foot|ToeBase)$/, 700); s.lift[n] = 0; }
    for (const n of NAMES) { const A = s.actors[n]; const lows = []; const t0 = plan[n].show ? s.shows[n] + 0.3 : 100;
      for (const t of n === 'mary' ? [262] : n === 'mira' || n === 'kai' || n === 'mama' ? [15, 130] : [t0, t0 + 2.37, t0 + 4.11]) { s.cast.pose(t); A.holder.updateMatrixWorld(true); const g = s.ground(A.holder.position.x, A.holder.position.z); lows.push(Math.min(...s.soles[n]().map((p) => p.y)) - g); }
      lows.sort((a, b) => a - b); s.lift[n] = clamp(-lows[Math.floor(lows.length / 2)], -0.02, 0.03); }
    // the seats, the baby in the cradle, the animals, the mouth, the looks
    for (const [k, h] of Object.entries(SEAT)) s.props[k]?.userData.setTop?.(h);
    s.props.marySeat?.position.set(MARY_SEAT[0], 0, MARY_SEAT[1]);
    s.baby = new Holy65v2Baby(await load('episode-65-cast/baby65b')); s.baby.v3 = s.v3; s.baby.v4 = !!opts.v4; if (s.props.cradle) s.baby.attach(s.props.cradle.userData.babySlot); else s.group.add(s.baby.group);
    if (opts.animals !== false) { s.animals = await loadHoly65v2Animals(opts.load); s.group.add(s.animals.group); if (s.v3 && s.animals.byId.pita) s.animals.byId.pita.v3 = true; }
    if (s.v3) { const stars = s.group.getObjectByName('holy65v2_stars'); if (stars) { const draw = stars.onBeforeRender; stars.onBeforeRender = (r, ...a) => { draw(r, ...a); stars.material.uniforms.hk.value *= 1 + starsV3(s.t ?? 0); }; s.stars = stars; } }
    if (s.props.bundle) s.props.bundle.scale.setScalar(0.65);
    s.mouth = singer(DATA);
    s.gaze = opts.gaze === false ? null : makeGaze(s);
    // two things that depend on the measured reach: the lamb stroke (else palms together) and the firefly's landing spot
    s.lambOK = !!s.animals; if (s.lambOK) { s.pose(83.4); const g = s.gaps.find((x) => x.label === 'lamb stroke'); s.lambGap = g ? g.gap : 9; s.lambOK = s.lambGap <= 0.025; }
    if (s.props.heroFirefly) { s.pose(19.0); s.props.heroFirefly.userData.palm = palmAt(s.actors.mama, 'Left').add(V(0, 0.005, 0)); }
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
  /** air-perspective fog of the set's light story; the engine uses it only when the shot sets lighting.fog */
  fogAt(t) { return this.set.fogAt?.(t) || null; }
  heading(n) { const d = this.actors[n].dir(0, 0, 1); return atan2(d.x, d.z); }
  babyHead() { return this.baby.headPoint(); }

  lookPoint(target, n, cam) {
    if (target == null) return null; if (Array.isArray(target)) return V(...target);
    if (target === 'lens' || target === 'camera') return cam ? cam.clone() : null;
    if (target === 'baby') return this.babyHead();
    if (target === 'star') return V(...STAR);
    if (target === 'sky') { const A = this.actors[n]; if (!A) return V(...STAR); const d = A.dir(0, 0, 1).setY(0).normalize(); return A.headPoint().addScaledVector(d, 6).add(V(0, 4.2, 0)); }
    if (target === 'village') return V(-26, 8, -42);
    if (target === 'sheep') return this.animals?.point?.('sheep0', 'head') || V(-11.8, 0.4, -1.5);
    if (target === 'lamb1' || target === 'pip' || target === 'pita') return this.animals?.point?.(target, 'head') || null;
    if (target === 'lamb') return this.animals?.point?.('lamb2', 'head') || V(-4.2, 0.3, 1.6);
    if (target === 'firefly') return this.props.heroFirefly?.userData.palm?.clone() || null;
    if (target === 'flower') return this.props.starFlower ? this.props.starFlower.localToWorld(V(0, 0.43, 0)) : null;
    if (target.startsWith('prop:')) return this.propPoint(target.slice(5));
    const A = this.actors[target]; return A && A.holder.visible ? A.headPoint().add(V(0, -0.06, 0)) : null;
  }
  /** where a looked-at thing is, from this frame's bodies and t only */
  propPoint(k) {
    const t = this.t, hand = (n) => this.actors[n].pos('RightHand');
    if (k === 'strawStar') return t < 162.3 ? hand('mira') : V(3.8, 0.5, -5.0);
    if (k === 'starFlower') return t < 95 ? V(-4.95, 0.45, 1.2) : hand('kai').add(V(0, 0.08, 0));
    if (k === 'bundle') return t < 150.2 ? hand('tobi') : t < 229.5 ? V(-1.02, 0.15, -1.65) : t < 231.5 ? hand('mama') : V(-1.95, 1.0, -1.65);
    if (k === 'sheepskin') return t < 133.4 ? V(1.35, 0.45, -5.95) : t < 139 ? hand('joseph') : V(2.2, 0.05, -3.75);
    const gift = { giftMyrrh: ['balthazar', 155.9], giftFrank: ['caspar', 158.0], giftGold: ['melchior', 160.0] }[k];
    if (gift) return t < gift[1] + 0.8 ? hand(gift[0]) : V(4.35, 0.33, -4.65);
    return this.props[k] ? this.props[k].position.clone() : null;
  }

  /** one posture at time t over the cast pose. Returns its blend weight */
  posture(n, P, t) {
    const A = this.actors[n], S = this.S[n], lib = this.lib; const end = P.b + P.rise;
    const k = mj((t - P.a) / P.down) * (1 - mj((t - P.b) / P.rise));
    const blend = P.a < 0 ? 1 : mj((t - P.a + 0.45) / 0.45) * (1 - mj((t - end) / 0.5));
    if (blend <= 0.001) return 0;
    let [x, z, h] = P.at; const snap = H.snapshot(A);
    if (P.endH) { const [a, dur, to] = P.endH; h += (atan2(sin((to - h) * D2R), cos((to - h) * D2R)) / D2R) * mj((t - a) / dur); }
    if (P.kind === 'bench') { const { dz } = sitSeat(A, S, lib, k, P.h, { t }); x += sin(h * D2R) * dz; z += cos(h * D2R) * dz; H.handsOut(A); }
    else if (P.kind === 'floor') H.sitFloor(A, S, lib, k, S.sitH, { t: calm(t) });
    else if (P.kind === 'kneel2') H.kneelBoth(A, S, lib, k, { t: calm(t) });
    else if (P.kind === 'kneel1') H.kneelOne(A, S, lib, k, { t: calm(t) });
    else if (P.kind === 'crouch') { const clip = lib.get('m61_crouch_to_child'); H.squat(A, S, lib, { clip: 'm61_crouch_to_child', u: clip.duration * 0.5 * k, w: k, t: calm(t) }); }
    else if (P.kind === 'squatLift') { const clip = lib.get('squat_pick_up'); H.squat(A, S, lib, { u: clip.duration * 0.42 * k, w: k, t: calm(t), minHip: P.minHip }); A.turn('Spine', 14 * D2R * k); A.turn('Spine1', 10 * D2R * k); A.turn('Neck', -12 * D2R * k); A.holder.updateMatrixWorld(true); }
    H.toWorld(A, [x, 0, z], h);
    H.blendFrom(A, snap, blend);
    return blend;
  }

  /** the package's turn and walk-end blends can leave both feet up or a sole under the floor: move the root by the excess only */
  ground_(n) {
    const A = this.actors[n]; let low = 9; for (const v of this.soles[n]()) low = min(low, v.y - this.ground(v.x, v.z));
    const d = low > 0.012 ? low - 0.012 : low < -0.01 ? low + 0.01 : 0; if (d) { A.holder.position.y -= d; A.holder.updateMatrixWorld(true); }
  }
  face(n, t) {
    const A = this.actors[n]; const g = this.gaze;
    const G = g ? { blink: g.blink(n, t), look: g.lookWeights(n), flash: g.eye[n]?.flash || 0, pitchUp: -(g.eye[n]?.head?.p || 0) } : { blink: 0, look: {} };
    const F = faceWeights(n, t, G, n === 'mama' ? this.mouth(t) || {} : null, this.v3);
    applyFace(A, F); return F;
  }
  secondary(n, t) {
    const A = this.actors[n]; const s = this.lab.secAt(this.lab.B[n], t); const kn = {}; const Z = A.dir(0, 0, 1);
    for (const side of ['Left', 'Right']) { const d = A.pos(`${side}Leg`).sub(A.pos(`${side}UpLeg`)).normalize(); kn[side] = max(0, atan2(d.dot(Z), -d.y)) * 0.9; }
    robeFollowsThighs(A); s.hemFwd += s.bounce * 0.3; applySecondary(A, s, kn); return s;
  }

  /** v1's walk for mama, mira and kai, cross-faded over the v2 pose */
  v1Window(t) {
    const [a, b, c, d] = V1_WINDOW; const k = mj((t - a) / (b - a)) * (1 - mj((t - c) / (d - c))); if (k <= 0) return;
    const names = ['mama', 'mira', 'kai']; const snaps = names.map((n) => H.snapshot(this.actors[n])); this.cast1.pose(t);
    // v1 walk kept, Mira 0.6-0.75 m ahead of her v1 line so Mama never covers her; she falls back into line on the last steps
    const ahead = lerp(0.68 * (1 - mj((t - 108) / 3.5)) + 0.36 * win(t, 113.0, 114.6, 0.6, 0.1), 1.1, mj((t - 114.56) / 0.04)) * (1 - mj((t - 120.3) / 2.2)); this.actors.mira.holder.position.x += ahead; this.actors.mira.holder.position.z -= 0.16 * win(t, 113.0, 114.6, 0.6, 0.1);
    names.forEach((n, i) => { this.actors[n].holder.updateMatrixWorld(true); H.blendFrom(this.actors[n], snaps[i], k); });
  }

  /** camera: the lens (a camera, or an object with .position) for the looks to the lens */
  pose(t, camera) {
    const cam = camera?.position ? camera.position.clone() : null; this.t = t;
    this.set.update?.(t);
    if (this.v3) { const f = this.set.lights?.babyFill; if (f) f.intensity = 0.85 * babyGlowK3(t); const op = this.stars?.material.uniforms.op; if (op) op.value += (1 - op.value) * starsV3(t); }
    const bows = this.v3 ? BOWS_V3 : BOWS;
    this.cast.pose(t); this.v1Window(t);
    this.posed = {}; this.exempt = {}; this.seated = {};
    for (const n of NAMES) {
      const A = this.actors[n]; A.holder.visible = !(this.shows[n] > t);
      A.holder.position.y += this.lift[n] || 0; A.holder.updateMatrixWorld(true);
      let held = 0, noUp = 0, seated = false;
      for (const P of POSTURES[n] || []) if (P.a < 0 || (t > P.a - 0.5 && t < P.b + P.rise + 0.6)) {
        const k = this.posture(n, P, t); held = max(held, k); if (P.kind === 'crouch' || P.kind === 'squatLift') noUp = max(noUp, k); else if (k > 0.5 && (P.kind === 'bench' || P.kind === 'floor')) seated = true;
      }
      this.posed[n] = held > 0.5;
      for (const [a, b, deg] of bows[n] || []) noUp = max(noUp, win(t, a - 0.3, b + 0.3, 1.1, 1.1));
      this.exempt[n] = noUp; this.seated[n] = seated;
      upright(A, { w: 1 - noUp, seated, profile: CAST65V2[n].profile });
      for (const P of POSTURES[n] || []) if (P.lean && P.leanAt) { const k = win(t, P.leanAt[0], P.leanAt[1], 0.8, 0.8); if (k > 0) { this.exempt[n] = max(this.exempt[n], k); A.turn('Spine', P.lean * D2R * k * 0.4); A.turn('Spine1', P.lean * D2R * k * 0.35); A.turn('Spine2', P.lean * D2R * k * 0.25); A.turn('Neck', -P.lean * D2R * k * 0.5); A.holder.updateMatrixWorld(true); } } // the placing lean goes on top of the upright trunk
      for (const [a, b, deg] of SWAY[n] || []) { const k = win(t, a, b, 1, 1); if (k > 0) leanContact(A, k, { side: 'Left', deg: deg * sin(PI * (t - a)), head: deg * 0.6 * sin(PI * (t - a) - 0.6) }); }
      for (const [a, b, deg] of bows[n] || []) { const k = win(t, a, b, 1.1, 1.1); if (k > 0) nodBow(A, k, deg); }
      this.ground_(n);
      for (const side of ['Left', 'Right']) fingers(A, side, 'relaxed', 1);
    }
    this.group.updateMatrixWorld(true);
    this.animals?.update(t, { ground: this.ground, props: this.props }); this.animals?.group.updateMatrixWorld(true); // the saddle before the hands use it
    this.props.cradle?.userData.rock(rockAngle(t, this.v3));
    this.baby.pose(t, (name) => this.lookPoint(name, null, cam));
    for (const n of NAMES) if (this.gaze) this.gaze.apply(n, t, cam);
    if (t < 121) for (const n of ['mama', 'mira', 'kai']) cheatOut(this.actors[n], n, t); // 0-121 s: heads stay open to the lens side
    applyHands(this);
    this.faces = {}; this.sec = {};
    for (const n of NAMES) { this.faces[n] = this.face(n, t); if (!this.posed[n]) this.sec[n] = this.secondary(n, t); else robeFollowsThighs(this.actors[n]); }
    for (const [a, b, from, to] of APART) if (t > from && t < to) headsApart(this.actors[a], this.actors[b]);
    this.group.updateMatrixWorld(true);
    this.poseProps(t);
  }

  /** things that only appear or ride along (the held and laid things are placed by Holy65v2Hands) */
  poseProps(t) {
    const P = this.props;
    for (const k of ['giftGold', 'giftFrank', 'giftMyrrh']) if (P[k]) P[k].visible = t >= (this.shows.melchior ?? 127);
    if (P.bundle) P.bundle.visible = t >= (this.shows.tobi ?? 121);
    if (P.packSaddle) P.packSaddle.visible = true;
    for (let i = 0; i < 3; i++) if (P[`camelLantern${i}`]) P[`camelLantern${i}`].visible = t >= 127;
    if (this.animals) {
      const nuzzle = t > 223.4 && t < 227 ? this.actors.tobi.pos('RightHand').add(V(0, -0.04, 0)) : null;
      this.animals.update(t, { ground: this.ground, props: P, nuzzle });
      if (t >= 105 && t < 114.6) this.animals.byId.pip.holder.position.z += 1.7 * mj((t - 105) / 2.4); // v1 shot 24 kept: the puppy trots on the far side, not under the lens
      if (t > 112 && t < 118) this.animals.byId.pita.holder.position.z += 0.15 * mj((t - 112.6) / 1.2) * (1 - mj((t - 116) / 1.2)); // the donkey gives Mira room
      this.animals.group.updateMatrixWorld(true);
    }
  }
}

/** 0-106 s: the lens side per time [from, azimuth deg (0 = south)]; a head turned more than the limit from it (a look at the star in the north,
 *  at someone behind) is brought back by neck and head, never more than 75 deg from the chest. The eyes still go to the target. Pure in t. */
const LENS_AZ = [[0, 60], [11.5, 8], [29.4, 40], [41, 12], [65, 0], [102.1, 45], [106.6, 108], [114.58, 55]];
function cheatOut(A, n, t) {
  if (!A.restQ?.Head) return; let az = LENS_AZ[0][1]; for (const [a, v] of LENS_AZ) if (t >= a) az = lerp(az, v, mj((t - a) / (a === 114.58 ? 0.02 : 1.2)));
  const f = V(0, 0, 1).applyQuaternion(A.b.Head.getWorldQuaternion(new THREE.Quaternion()).multiply(A.restQ.Head.clone().invert())); const head = atan2(f.x, f.z) / D2R;
  const wrap = (x) => ((x % 360) + 540) % 360 - 180; const lim = n === 'mama' ? (t > 114.58 ? 20 : 26) : 34; const d = wrap(head - az); if (Math.abs(d) <= lim) return;
  let to = az + Math.sign(d) * lim; const body = A.dir(0, 0, 1); const b = atan2(body.x, body.z) / D2R; const off = wrap(to - b); if (Math.abs(off) > 75) to = b + Math.sign(off) * 75;
  const turnBy = wrap(to - head) * (1 - mj((t - 120) / 0.8)) * D2R; if (Math.abs(turnBy) < 1e-4) return;
  for (const bone of ['Neck', 'Head']) { A.worldTurn(A.b[bone], new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), turnBy * 0.5)); A.holder.updateMatrixWorld(true); }
}

/** tip both heads away from each other (neck only) until the head spheres overlap by no more than 1.5 cm. Pure in the pose. */
function headsApart(A, B) {
  for (let i = 0; i < 26; i++) {
    const p = A.headPoint(), q = B.headPoint(); const need = A.headHalf + B.headHalf - 0.015 - p.distanceTo(q); if (need <= 0) return;
    for (const [R, from, other] of [[A, p, q], [B, q, p]]) {
      const neck = R.pos('Neck'); const arm = from.clone().sub(neck); const away = from.clone().sub(other).setY(0).normalize(); const axis = arm.clone().cross(away).normalize(); if (!(axis.lengthSq() > 0.5)) continue;
      R.worldTurn(R.b.Neck, new THREE.Quaternion().setFromAxisAngle(axis, min(2.5 * D2R, need * 0.5 / max(0.08, arm.length())))); R.holder.updateMatrixWorld(true);
    }
  }
}
