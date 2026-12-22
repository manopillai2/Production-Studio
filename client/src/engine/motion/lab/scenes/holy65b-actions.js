// Motion Lab, ep 65 v2: the NEW actions of PLAN.md 2.10 (and PLAN-B 2.11) with wrist limits. Marks are Lab stand-ins: the reach and gap
// numbers say how near a mark must be. Hands are only checked while the action is at full weight (the approach is blended).
import * as THREE from 'three';
import { actor, v1, scene, V, cm, hump, ramp } from './holy65b-kit.js';
import * as U from '../../v2/skills/holy65bposture.js';
import * as H from '../../v2/skills/holy65posture.js';
import * as X from '../../v2/skills/holy65bactions.js';
import * as W from '../../v2/skills/holy65bwrist.js';
import { gestureJobs, gestureEvent } from '../../v2/skills/holy65gesture.js';
import { box, gripProp } from '../../v2/skills/holy65check.js';
import { fingers } from '../../v2/skills/holy65hands.js';

const env = (t) => hump(t, 0.6, 1.6, 4.4, 5.4); const full = (w) => w > 0.999;
const idleCast = (m, lib, list) => new m.MotionCast({ lib, end: 9, people: list.map(([A, start, events = []]) => ({ name: A.name65, profile: A.profile, actor: A, start, events, overrides: { walkClip: 'walk_happy', startStop: false, idle: 'talk_listen_idle', idleAlt: 'idle_stand_b' }, spec: { startStop: false } })) }).bake();
/** hands report only at full weight */
const at = (w, ...list) => (full(w) ? list : []);
const rep = (A, side, r) => ({ A, side, gap: r?.gap, reach: r?.reach });

/** one standing person, upright, then the action */
const standing = (id, title, who, act, extra) => scene(id, title, 6, async (e) => {
  const A = await actor(e.load, who); const m = await v1(); const cast = idleCast(m, e.lib, [[A, [0, 0, 0]]]); const props = new THREE.Group(); const data = extra?.(A, props, m) || {};
  return { actors: [A], props, pose(t) { cast.pose(t); U.upright(A); const w = env(t); const hands = w > 0.001 ? act(A, w, t, data, m) : []; return { lean: [{ A }], hands: full(w) ? hands : [] }; } };
});
/** one seated person at a seat height (feet ahead of the seat point at the origin) */
const seatPose = (A, lib, h, t) => { const { dz } = U.sitSeat(A, A.S, lib, 1, h, { t }); H.toWorld(A, [0, 0, dz], 0); U.upright(A, { seated: true }); };

// -------------------------------------------------------------- PLAN.md (A)
const showWalk = scene('h65b-show-star-walking-mira', 'Mira shows the straw star while walking (S02)', 7, async ({ load, lib }) => {
  const A = await actor(load, 'mira'); const m = await v1(); const cast = idleCast(m, lib, [[A, [0, 0, 0], [{ walk: 0.5, to: [[0, 1.8]] }]]]);
  const props = new THREE.Group(); const star = gripProp(props, 0.12, 0.12, 0.02, 0xd9b45a);
  return { actors: [A], props, pose(t) { cast.pose(t); U.upright(A); const w = hump(t, 1, 1.9, 4.2, 5); const r = w > 0.001 ? X.showTwo(A, A.W, w, { f: 0.55, u: -0.15, width: 0.12 }) : null; star.visible = !!r; if (r) star.position.copy(r.centre).add(V(0, -0.06, 0));
    return { lean: [{ A }], hands: at(w, rep(A, 'Left', r?.hands.Left), rep(A, 'Right', r?.hands.Right)) }; } };
}, 'mixed');

const showTwoMama = standing('h65b-show-two-mama', 'Mama shows a folded cloth in both hands (PLAN-B)', 'mama', (A, w, t, d) => {
  const r = X.showTwo(A, A.W, w, { f: 0.55, u: -0.35, width: 0.24 }); d.cloth.position.copy(r.centre).add(V(0, -0.02, 0)); return [rep(A, 'Left', r.hands.Left), rep(A, 'Right', r.hands.Right)];
}, (A, props) => ({ cloth: gripProp(props, 0.22, 0.05, 0.1, 0x6c86c9) }));

const pointChild = standing('h65b-point-up-mira', 'Child points up (S06)', 'mira', (A, w, t, d, m) => {
  const target = [-0.8, 2.6, 2.2]; const jobs = gestureJobs(m, A, 'point', w, { side: 'Right', target }); W.solveHands65b(m, A, jobs, A.W); fingers(A, 'Right', 'point', w);
  return [{ A, side: 'Right' }];
});
const heartTobi = standing('h65b-heart-tobi', 'Tobi hand on heart (S58)', 'tobi', (A, w, t, d, m) => {
  const jobs = gestureJobs(m, A, 'heart', w, { side: 'Left' }).map((j) => ({ ...j, kind: 'hold' })); const r = W.solveHands65b(m, A, jobs, A.W); fingers(A, 'Left', 'palm', w);
  return [{ A, side: 'Left', gap: r.Left.miss }];
});
const welcome = standing('h65b-welcome-joseph', 'Joseph: open-palm welcome (S27)', 'joseph', (A, w) => { const r = X.openPalm(A, A.W, w, { side: 'Right' }); return [rep(A, 'Right', r.hand)]; });

const wave = (who) => scene(`h65b-wave-${who}`, `Wave with the wrist held in limits: ${who} (S06, S42)`, 6, async ({ load, lib }) => {
  const A = await actor(load, who); const m = await v1(); const cast = idleCast(m, lib, [[A, [0, 0, 0], [gestureEvent('wave', 1, { profile: A.profile })]]]);
  return { actors: [A], pose(t) { cast.pose(t); U.upright(A); const on = t > 1.5 && t < 3; if (t > 0.8 && t < 4) for (const s of ['Left', 'Right']) W.limitWrist(A, s, A.W, { swivel: 0 }); return { lean: [{ A }], hands: on ? [{ A }] : [] }; } };
}, 'captured');

const beckon = scene('h65b-beckon-mary', 'Mary seated beckons with an open palm (S39)', 6, async ({ load, lib }) => {
  const A = await actor(load, 'mary');
  return { actors: [A], pose(t) { seatPose(A, lib, 0.259, t); const w = env(t); const r = w > 0.001 ? X.openPalm(A, A.W, w, { side: 'Right', beck: 0.5 - 0.5 * Math.cos(t * Math.PI * 2 / 1.2), u: -0.35 }) : null; return { lean: [{ A, seated: true }], hands: at(w, rep(A, 'Right', r?.hand)) }; } };
});

// cradle: PLAN puts the stool 0.85 m from the cradle axis and the rim point 0.57 m ahead, 0.15 m to the side, 0.48 high
const rock = (id, title, sideIn, ahead) => scene(id, title, 8, async ({ load, lib }) => {
  const A = await actor(load, 'mary'); const props = new THREE.Group(); const pivot = V(0, 0.05, ahead + 0.28), rim = V(sideIn, 0.48, ahead);
  const cradle = new THREE.Group(); cradle.position.copy(pivot); box(cradle, 0.9, 0.06, 0.03, 0, 0.43, -0.28, 0xa98a5a); box(cradle, 0.9, 0.3, 0.5, 0, 0.18, 0, 0xc9a873); props.add(cradle);
  return { actors: [A], props, pose(t) { seatPose(A, lib, 0.259, t); const angle = 5 * Math.PI / 180 * Math.sin(t * Math.PI); cradle.rotation.x = angle;
    const side = sideIn > 0 ? 'Left' : 'Right'; const w = hump(t, 0.6, 1.6, 6.4, 7.4); let r = null, lean = null;
    if (w > 0.001) { const p = X.rockPoint(pivot, rim, angle); lean = U.reachLean(A, side, p, w, 12); r = X.rockRim(A, A.W, w, { side, pivot, rim, angle }); }
    return { lean: [{ A, seated: true, on: w < 0.001 }], hands: at(w, rep(A, side, r?.hand)) }; } };
});

const flower = (id, title, h, ahead) => scene(id, title, 6, async ({ load, lib }) => {
  const A = await actor(load, 'kai'); const m = await v1(); const cast = idleCast(m, lib, [[A, [0, 0, 0]]]);
  const props = new THREE.Group(); const x = -0.13; box(props, 0.008, h, 0.008, x, h / 2, ahead, 0x5c8a4a); box(props, 0.07, 0.02, 0.07, x, h + 0.02, ahead, 0xfff2a8);
  return { actors: [A], props, pose(t) { cast.pose(t); U.upright(A); const w = env(t); let r = null; if (w > 0.001) { const p = V(x, h - 0.02, ahead); U.reachLean(A, 'Right', p, w, 12); r = X.pinch(A, A.W, w, p); } return { lean: [{ A, on: w < 0.001 }], hands: at(w, rep(A, 'Right', r)) }; } };
});

const lamb = scene('h65b-stroke-lamb-mama', 'Mama kneels and strokes the sleeping lamb (S20)', 7, async ({ load, lib }) => {
  const A = await actor(load, 'mama'); const props = new THREE.Group(); const z = 0.26; box(props, 0.3, 0.14, 0.16, -0.12, 0.27, z, 0xf4efe2); box(props, 0.4, 0.2, 0.26, -0.12, 0.1, z, 0xc8b688); // lamb back at 0.34 on a hay nest
  return { actors: [A], props, pose(t) { H.kneelOne(A, A.S, lib, 1, { t: 2.82 }); U.upright(A, { seated: true }); const w = hump(t, 0.6, 1.8, 5.6, 6.6); let r = null, lean = 0;
    if (w > 0.001) { const P0 = V(-0.05, 0.345, z - 0.05), P1 = V(-0.17, 0.335, z - 0.04); lean = U.reachLean(A, 'Right', P0, w, 25).used; r = X.stroke(A, A.W, w, t, { P0, P1, t0: 1.8 }); }
    return { lean: [{ A, seated: true, on: w < 0.001 }], hands: at(w, rep(A, 'Right', { gap: r?.on ? r.hand.gap : null, reach: r?.hand.reach })), extra: [{ name: 'lamb lean needed', value: lean, limit: 25, unit: 'deg' }] }; } };
});

const hair = scene('h65b-stroke-curls-mama', 'Seated Mama strokes Kai’s curls, Kai on the floor beside her (S66a)', 7, async ({ load, lib }) => {
  const A = await actor(load, 'mama'), K = await actor(load, 'kai'); const sitH = H.sitHeight(K, K.S, lib); const props = new THREE.Group(); box(props, 0.6, 0.264, 0.28, 0, 0.132, 0, 0xb89a70);
  return { actors: [A, K], props, pose(t) { seatPose(A, lib, 0.264, t); H.sitFloor(K, K.S, lib, 1, sitH, { t }); H.toWorld(K, [-0.45, 0, 0.14], 0); U.upright(K, { seated: true });
    const w = hump(t, 0.6, 1.8, 5.6, 6.6); let r = null; if (w > 0.001) { const s = X.headSide(K, A.pos('RightArm'), 0.75); const along = K.dir(0, 0, 1); U.reachLean(A, 'Right', s.p, w, 12); r = X.stroke(A, A.W, w, t, { P0: s.p.clone().addScaledVector(along, 0.04), P1: s.p.clone().addScaledVector(along, -0.04), up: s.n, t0: 1.8 }); }
    return { lean: [{ A, seated: true, on: w < 0.001 }, { A: K, seated: true }], hands: at(w, rep(A, 'Right', { gap: r?.on ? r.hand.gap : null, reach: r?.hand.reach })) }; } };
});

/** walking hand in hand; people = [[who, laneX]] in order across; pairs = [[i, j, sideA]] */
const chain = (id, title, people, pairs, dist) => scene(id, title, 8, async ({ load, lib }) => {
  const actors = []; for (const [who] of people) actors.push(await actor(load, who)); const m = await v1();
  const make = (vk) => idleCast(m, lib, actors.map((A, i) => [A, [people[i][1], 0, 0], [{ walk: 0.8, to: [[people[i][1], dist]], vk: vk[i] }]]));
  let cast = make(actors.map(() => 1)); let vk = actors.map(() => 1);
  for (let pass = 0; pass < 2; pass++) { const W0 = actors.map((A) => cast.lab.report[A.name65].walks[0]); const slow = Math.max(...W0.map((w) => w.to - w.from)); vk = vk.map((v, i) => v * (W0[i].to - W0[i].from) / slow); cast = make(vk); }
  return { actors, pose(t) { cast.pose(t); for (const A of actors) U.upright(A); const w = hump(t, 0.2, 1.0, 6.5, 7.4);
    const out = w > 0.001 ? X.handChain(pairs.map(([i, j, sideA]) => [actors[i], actors[j], sideA, actors[i].W, actors[j].W]), w) : [];
    const hands = []; if (w > 0.999) out.forEach((o, n) => { const [i, j, sideA] = pairs[n]; hands.push({ A: actors[i], side: sideA, gap: o.gap, reach: o.reach }, { A: actors[j], side: sideA === 'Right' ? 'Left' : 'Right' }); });
    return { lean: actors.map((A) => ({ A })), hands }; } };
}, 'mixed');

// -------------------------------------------------------------- PLAN-B only (no place in PLAN.md's story; kept available)
const handCloth = scene('h65b-handover-cloth', 'Mama hands a blanket to seated Mary (PLAN-B)', 7, async ({ load, lib }) => {
  const A = await actor(load, 'mama'), B = await actor(load, 'mary'); const m = await v1(); const cast = idleCast(m, lib, [[A, [0, 0, 0]]]);
  const props = new THREE.Group(); const cloth = gripProp(props, 0.2, 0.06, 0.12, 0x6c86c9, { aLeft: [0.1, 0.05, -0.04], aRight: [-0.1, 0.05, -0.04], bLeft: [-0.1, 0.02, 0.04], bRight: [0.1, 0.02, 0.04] });
  return { actors: [A, B], props, pose(t) { cast.pose(t); U.upright(A); seatPose(B, lib, 0.259, t); const gap = 0.66; H.toWorld(B, [0, 0, gap], 180);
    const r = X.handover(A, B, A.W, B.W, cloth, t, { from: V(0, 0.72, 0.28), to: V(0, 0.66, gap - 0.3), move: [2.2, 3.4], take: [2.6, 3.4], give: [3.9, 4.5] });
    const hands = []; if (t > 0 && t < 2.2) r.giver.forEach((h, i) => hands.push({ A, side: i ? 'Right' : 'Left', gap: h?.gap, reach: h?.reach })); if (t > 4.6) r.taker.forEach((h, i) => hands.push({ A: B, side: i ? 'Right' : 'Left', gap: h?.gap, reach: h?.reach }));
    return { lean: [{ A }], hands, extra: [{ name: 'handover worst gap while both hold', value: t > 3.4 && t < 3.9 ? cm(r.gap) : 0, limit: 1.5, unit: 'cm' }] }; } };
});

const hang = standing('h65b-hang-high-mira', 'Child hangs a star at shoulder + 0.10 m (PLAN-B)', 'mira', (A, w, t, d) => {
  const sh = A.pos('RightArm'); const p = V(sh.x - 0.13, A.restPos.RightArm.y + 0.1, 0.14); d.star.position.copy(p).add(V(0, -0.1, 0)); return [rep(A, 'Right', X.pinch(A, A.W, w, p))];
}, (A, props) => ({ star: gripProp(props, 0.08, 0.08, 0.02, 0xd9b45a) }));
const lantern = standing('h65b-lantern-mira', 'Child raises a lantern by its handle (PLAN-B)', 'mira', (A, w, t, d) => {
  const r = X.showOne(A, A.W, w, { side: 'Right', f: 0.55, s: 0.25, raise: ramp(t, 2, 3.5), preset: 'hold' }); d.lamp.position.copy(r.p).add(V(0, -0.13, 0)); return [rep(A, 'Right', r.hand)];
}, (A, props) => ({ lamp: gripProp(props, 0.07, 0.1, 0.07, 0xffdf8a) }));

const peekKai = scene('h65b-peek-kai', 'Toddler peeks sideways past a knee (PLAN-B)', 6, async ({ load, lib }) => {
  const A = await actor(load, 'kai'); const m = await v1(); const cast = idleCast(m, lib, [[A, [0, 0, 0]]]); const props = new THREE.Group(); box(props, 0.14, 0.36, 0.14, -0.04, 0.18, 0.22, 0xb89a70);
  return { actors: [A], props, pose(t) { cast.pose(t); U.upright(A); const w = env(t); const before = A.pos('Head').x; X.peek(A, w, { side: 'Left', deg: 16 }); const moved = A.pos('Head').x - before;
    return { lean: [{ A, on: w < 0.001 }], extra: [{ name: 'head short of 6 cm sideways', value: full(w) ? Math.max(0, 6 - cm(moved)) : 0, limit: 0, unit: 'cm' }] }; } };
});

const cuddle = scene('h65b-side-cuddle', 'Seated side cuddle: Mama and Kai standing beside her (PLAN-B)', 6, async ({ load, lib }) => {
  const A = await actor(load, 'mama'), K = await actor(load, 'kai'); const m = await v1(); const cast = idleCast(m, lib, [[K, [-0.24, 0.08, 0]]]); const props = new THREE.Group(); box(props, 0.3, 0.264, 0.28, 0, 0.132, 0, 0xb89a70);
  return { actors: [A, K], props, pose(t) { cast.pose(t); U.upright(K); seatPose(A, lib, 0.264, t); const w = env(t); let r = null; if (w > 0.001) { r = X.sideCuddle(A, K, A.W, w, { lean: 5 }); }
    return { lean: [{ A, seated: true }, { A: K, on: w < 0.001 }], hands: at(w, rep(A, r?.side || 'Right', r?.hand)) }; } };
});

const shhMama = scene('h65b-shh-mama', 'Mama: finger to the lips (PLAN-B)', 6, async ({ load, lib }) => {
  const A = await actor(load, 'mama'); X.lipsRef(A); const m = await v1(); const cast = idleCast(m, lib, [[A, [0, 0, 0]]]);
  return { actors: [A], pose(t) { cast.pose(t); U.upright(A); const w = env(t); const r = w > 0.001 ? X.shh(A, A.W, w) : null; return { lean: [{ A }], hands: at(w, { A, side: 'Right' }), extra: [{ name: 'finger tip from the lips', value: full(w) ? cm(r.tip) : 0, limit: 0.6, unit: 'cm' }] }; } };
});

export default [
  showWalk, pointChild, wave('kai'), wave('mira'),
  standing('h65b-wave-hand-kai', 'Toddler waves beside the head, hand-built (fallback)', 'kai', (A, w, t) => { const r = X.waveHand(A, A.W, w, t); return [rep(A, 'Right', r.hand)]; }),
  chain('h65b-chain-walk-three', 'Three in a chain: Mira, Kai, Mama walking hand in hand (S09)', [['mama', 0.27], ['kai', -0.26], ['mira', -0.69]], [[0, 1, 'Right'], [2, 1, 'Left']], 1.6),
  chain('h65b-walk-mira-kai', 'Mira and Kai hand in hand (S40)', [['mira', 0.23], ['kai', -0.23]], [[0, 1, 'Right']], 0.9),
  lamb, flower('h65b-pinch-tall-flower-kai', 'Toddler pinches a 0.42 m flower (S22)', 0.42, 0.17), flower('h65b-flower-to-rim-kai', 'Toddler holds the flower at the 0.48 rim (S46)', 0.5, 0.17),
  welcome, rock('h65b-rock-plan-mark', 'Mary rocks: PLAN mark (rim 0.57 m ahead)', 0.15, 0.57), rock('h65b-rock-near', 'Mary rocks: rim 0.24 m ahead', 0.2, 0.24), beckon, heartTobi, hair,
  showTwoMama, handCloth, hang, lantern, peekKai, cuddle, shhMama,
];
