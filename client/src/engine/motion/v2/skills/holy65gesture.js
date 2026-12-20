// Ep 65 easy gestures, layered AFTER cast.pose(t) (pure in A's pose, w and options), plus MotionCast events for the captured ones.
import * as THREE from 'three';
import { fingers } from './holy65hands.js';
import { depthIn } from '../../../Manger58Hands.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

/** kind -> [{side, w, p, n, f, curl, preset}] jobs. o: {side:'Left'|'Right', target:[x,y,z] (world), both, u, s, f} */
export function gestureJobs(motion, A, kind, w, o = {}) {
  if (w <= 0.001) return [];
  const sides = o.side ? [o.side] : ['Left', 'Right']; const m = (s) => (s === 'Left' ? 1 : -1);
  const G = (side, k, arg) => motion.gestureTarget(A, side, k, arg);
  const job = (side, g, preset, extra = {}) => { if (kind !== 'point' && A.body) for (let i = 0; i < 30 && depthIn(A, g.p) > 0.006; i++) g.p.addScaledVector(A.dir(0, 0, 1), 0.008); return { side, w, curl: 0.2, ...g, preset, ...extra }; };
  const reach = (side, a, preset) => job(side, G(side, 'reach', a), preset);
  if (kind === 'point') { const side = o.side || 'Right'; return [job(side, G(side, 'point', o.target), 'point')]; }
  if (kind === 'heart') { const side = o.side || 'Left'; return [job(side, G(side, 'heart'), 'palm', { kind: 'hold' })]; }
  if (kind === 'pray') {
    const list = ['Left', 'Right'].map((side) => job(side, G(side, 'pray', { out: o.out ?? 0.03, up: o.up ?? 0 }), 'prayer'));
    const mid = list[0].p.clone().add(list[1].p).multiplyScalar(0.5); for (const j of list) j.p = mid.clone().addScaledVector(j.n, -0.005); // palms together
    return list;
  }
  if (kind === 'raise') return sides.map((side) => reach(side, { f: o.f ?? 0.55, u: o.u ?? 0.55, s: o.s ?? (sides.length > 1 ? 0.8 : 0.85), n: 'in', fing: 'up', free: true }, o.preset || 'twoHand'));
  if (kind === 'openPalm') { const side = o.side || 'Right'; return [reach(side, { f: o.f ?? 0.62, u: o.u ?? -0.3, s: o.s ?? 0.3, n: 'up', fing: 'fwd' }, 'palm')]; }
  if (kind === 'carrySmall') return sides.map((side) => reach(side, { f: o.f ?? 0.6, u: o.u ?? -0.35, s: o.s ?? 0.02, n: 'in', fing: 'fwd' }, 'carry'));
  if (kind === 'cup' || kind === 'cheeks') {
    const r = A.headHalf; const up = V(0, 1, 0);
    return (kind === 'cup' && !o.both ? [o.side || 'Right'] : sides).map((side) => {
      const fwd = A.dir(0, 0, 1), lat = A.dir(m(side), 0, 0); const head = A.headPoint();
      const p = kind === 'cup' ? head.addScaledVector(lat, r * 1.5).addScaledVector(fwd, r * 0.1).addScaledVector(up, -r * 0.35)
        : head.addScaledVector(lat, r * 0.75).addScaledVector(fwd, r * 1.02).addScaledVector(up, -r * 0.75);
      const n = kind === 'cup' ? fwd.clone() : lat.clone().multiplyScalar(-0.4).sub(fwd).normalize();
      return job(side, { p, n, f: up.clone().addScaledVector(lat, kind === 'cup' ? 0.6 : 0.25).normalize() }, kind === 'cup' ? 'cup' : 'open', { elbowOut: 0.5 });
    });
  }
  throw new Error(`holy65gesture: unknown gesture ${kind}`);
}

/** pose the arms and fingers for one or more gestures: list = [[kind, w, options], ...]. Returns solveHands' report. */
export function applyGestures(motion, A, list) {
  const jobs = list.flatMap(([kind, w, o]) => gestureJobs(motion, A, kind, w, o));
  if (!jobs.length) return {};
  const used = motion.solveHands(A, jobs);
  for (const j of jobs) fingers(A, j.side, j.preset, j.w);
  return used;
}

/** captured gestures as MotionCast events (the capture is played whole, never damped) */
const CLIPS = {
  wave: ['wave_short', 2.5], pointClip: ['point_direction', 5.2], bow: ['bow', 3.37], stretch: ['stretch_yawn', 2.9], yawn: ['s63_yawn_slow', 4.07],
  cheer: ['f62_cheer_arms_up', 1.7], openArms: ['f62_open_arms_welcome', 0.8], belly: ['f62_belly_laugh', 3.4], highFive: ['high_five', 1.6],
};
const AGE_RATE = { toddler: 1.1, child: 1.05, adult: 1, elderly: 0.85 };
export function gestureEvent(kind, t, { profile = 'adult', dur, rate, mask = 'upper' } = {}) {
  const c = CLIPS[kind]; if (!c) throw new Error(`holy65gesture: no clip for ${kind}`);
  const [clip, length] = c; const r = rate ?? AGE_RATE[profile]; const d = dur ?? (kind === 'openArms' ? 2.4 : length / r);
  return { upper: t, clip, dur: d, rate: r, mask, edge: Math.min(0.45, d / 4), pingpong: kind !== 'openArms' && d * r > length + 0.05 };
}
/** move captured arms out of a big head or tunic (rule 2: move the arm, never flatten the swing); deg outward per side */
export function armsOut(A, deg) { if (!deg) return; A.turn('LeftArm', 0, 0, deg * Math.PI / 180); A.turn('RightArm', 0, 0, -deg * Math.PI / 180); A.holder.updateMatrixWorld(true); }

/** lean the whole trunk against a partner (side 'Left' = toward the body's own left); feet stay planted */
export function leanContact(A, w, { side = 'Left', deg = 12, head = 10 } = {}) {
  const s = (side === 'Left' ? -1 : 1) * clamp(w) * Math.PI / 180;
  A.turn('Spine', 0, 0, s * deg * 0.4); A.turn('Spine1', 0, 0, s * deg * 0.35); A.turn('Spine2', 0, 0, s * deg * 0.25);
  A.turn('Neck', 0, 0, s * head * 0.5); A.turn('Head', 0, 0, s * head * 0.5); A.holder.updateMatrixWorld(true);
}
/** head and upper-back bow layer (the toddler's fallback bow, the kings' greeting) */
export function nodBow(A, w, deg = 16) { const k = clamp(w) * deg * Math.PI / 180; A.turn('Spine1', k * 0.25); A.turn('Spine2', k * 0.25); A.turn('Neck', k * 0.5); A.turn('Head', k * 0.5); A.holder.updateMatrixWorld(true); }
