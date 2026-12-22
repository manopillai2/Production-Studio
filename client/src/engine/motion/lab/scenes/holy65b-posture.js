// Motion Lab, ep 65 v2: the UPRIGHT skill on standing, walking, sitting and kneeling bodies of this cast.
import { actor, v1, scene, V, hump, ramp } from './holy65b-kit.js';
import * as U from '../../v2/skills/holy65bposture.js';
import * as H from '../../v2/skills/holy65posture.js';

const stand = (who) => scene(`h65b-upright-stand-${who}`, `Upright standing idle: ${who}`, 8, async ({ load, lib }) => {
  const m = await v1(); const A = await actor(load, who);
  const cast = new m.MotionCast({ lib, end: 9, people: [{ name: who, profile: A.profile, actor: A, start: [0, 0, 0], events: [], overrides: { idle: 'talk_listen_idle', idleAlt: 'idle_stand_b' } }] }).bake();
  return { actors: [A], pose(t) { cast.pose(t); U.upright(A); return { lean: [{ A }] }; } };
}, 'mixed');

const walk = (who, d) => scene(`h65b-upright-walk-${who}`, `Upright walk: ${who}`, 7, async ({ load, lib }) => {
  const m = await v1(); const A = await actor(load, who);
  const cast = new m.MotionCast({ lib, end: 8, people: [{ name: who, profile: A.profile, actor: A, start: [0, 0, 0], events: [{ walk: 0.8, to: [[0, d]] }], overrides: { walkClip: 'walk_happy', startStop: false }, spec: { startStop: false } }] }).bake();
  return { actors: [A], pose(t) { cast.pose(t); U.upright(A); return { lean: [{ A }] }; } };
}, 'mixed');

const sit = (who, h) => scene(`h65b-upright-sit-${who}`, `Upright seat at knee height: ${who}`, 6, async ({ load, lib }) => {
  const A = await actor(load, who);
  return { actors: [A], pose(t) { const k = hump(t, 0.5, 2.0, 4.0, 5.5); const { dz } = U.sitSeat(A, A.S, lib, k, h, { t }); H.toWorld(A, [0, 0, dz], 0); U.upright(A, { seated: true, w: ramp(k, 0.6, 1) }); return { lean: [{ A, seated: true, on: k > 0.999 }] }; } };
}, 'mixed');

const knee = (id, who, fn, extra) => scene(`h65b-upright-${id}-${who}`, `Upright ${id}: ${who}`, 6, async ({ load, lib }) => {
  const A = await actor(load, who); const sitH = id === 'floor' ? H.sitHeight(A, A.S, lib) : 0;
  return { actors: [A], pose(t) { const k = hump(t, 0.5, 2.0, 4.0, 5.5);
    if (id === 'floor') H.sitFloor(A, A.S, lib, k, sitH, { t: 2.82 }); else fn(A, A.S, lib, k, { t: 2.82, ...extra });
    U.upright(A, { seated: true, w: ramp(k, 0.6, 1) }); return { lean: [{ A, seated: true, on: k > 0.999 }] }; } };
}, 'mixed');

export default [
  stand('mama'), stand('mira'), stand('kai'), stand('tobi'), stand('joseph'), stand('melchior'),
  walk('mama', 2), walk('mira', 1.6), walk('kai', 1.1),
  sit('mama', 0.264), sit('mary', 0.259), sit('tobi', 0.127),
  knee('kneel1', 'mama', H.kneelOne), knee('kneel1', 'melchior', H.kneelOne), knee('kneel2', 'mira', H.kneelBoth), knee('kneel2', 'kai', H.kneelBoth), knee('floor', 'mira'), knee('floor', 'kai'),
];
