// Episode 61 "Away in a Manger" v2: hands on things (MOVE-04/13/14), layered AFTER the Lab body (the arms keep the captured pose
// until a contact needs the palm somewhere; then the palm is put on the contact point by the ep 58 palm IK, weighted in and out).
// Contacts: grip points on the gifts and on the baby (Manger61Props / Manger58Baby), the manger rim, the swaddle, and the few
// keyed touches of the plan (hand on the heart, hands to the cheeks, the "shh", a point at the star). The forearm is kept out of
// the clothes by swinging the ELBOW outward (pole), never by shortening the reach. Fingers curl round what they hold.
// The helpers of Manger58Hands.js / human/HumanBody.js are imported read-only (they stay as delivered).
import * as THREE from 'three';
import { reachPalm, palmAt, forearmClear } from './Manger58Hands.js';
import { gripAll, twistShare } from './human/HumanBody.js';

const { max, min } = Math;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
const mj = (u) => { const c = clamp(u); return c * c * c * (c * (c * 6 - 15) + 10); };
export const SIDES = [['Left', 1], ['Right', -1]];

/** keyed touch windows: [who, side, from, to, kind, arg]; envelope in over 0.45 s, out over 0.55 s */
export function touchW(t, from, to, ein = 0.45, eout = 0.55) { return mj((t - from) / ein) * (1 - mj((t - to) / eout)); }

/** a keyed gesture target for a hand: { p, n (palm facing), f (fingers) } */
export function gestureTarget(A, side, kind, arg) {
  const m = side === 'Left' ? 1 : -1; const fwd = A.dir(0, 0, 1), up = V(0, 1, 0), lat = A.dir(m, 0, 0);
  const hh = A.headHalf || 0.1; const head = A.headPoint();
  if (kind === 'heart') { const p = A.pos('Spine2').addScaledVector(fwd, (A.belly || 0.08) + 0.025).addScaledVector(lat, 0.035 * (A.height || 1)).add(V(0, 0.01 * (A.height || 1), 0)); return { p, n: fwd.clone().negate(), f: A.dir(-m * 0.7, 0.7, 0).normalize() }; }
  if (kind === 'cheek') { const p = head.clone().addScaledVector(lat, hh * 1.02).addScaledVector(up, -hh * 0.3).addScaledVector(fwd, hh * 0.35); return { p, n: lat.clone().negate(), f: up.clone().addScaledVector(fwd, 0.2).normalize() }; }
  if (kind === 'shh') { const p = head.clone().addScaledVector(fwd, hh * 1.05 + 0.05).addScaledVector(up, -hh * 0.42).addScaledVector(lat, 0.01); return { p, n: lat.clone().negate(), f: up.clone() }; }
  if (kind === 'point') { const sh = A.pos(`${side}Arm`); const d = V(...arg).sub(sh).normalize(); return { p: sh.clone().addScaledVector(d, (A.arm || 0.4) * 0.92), n: V(0, -1, 0).addScaledVector(lat, -0.3).normalize(), f: d }; }
  if (kind === 'hush') { const p = A.pos('Hips').addScaledVector(fwd, (A.belly || 0.08) + 0.14 * (A.height || 1)).addScaledVector(lat, 0.06 * (A.height || 1)).add(V(0, 0.05 * (A.height || 1) - (arg || 0), 0)); return { p, n: V(0, -1, 0), f: fwd.clone() }; }
  if (kind === 'point3') return { p: V(...arg.p), n: V(...(arg.n || [0, -1, 0])).normalize(), f: V(...(arg.f || [0, 0, -1])).normalize() }; // a fixed world contact (rim, swaddle)
  return null;
}

/** solve both hands of one person from a job list [{ side, p, n, f, w, curl }] (weights combine as in Manger58.arms) */
export function solveHands(A, jobs, rest = 0.18) {
  const used = {};
  for (const [side, m] of SIDES) {
    const list = jobs.filter((j) => j.side === side && j.w > 1e-3); let g = rest;
    if (list.length) {
      let sum = 0, top = 0; const p = V(), n = V(), f = V(); let c = 0;
      for (const x of list) { const k = x.w * x.w; sum += k; top = max(top, x.w); p.addScaledVector(x.p, k); n.addScaledVector(x.n, k); f.addScaledVector(x.f, k); c += (x.curl ?? 0.3) * k; }
      p.multiplyScalar(1 / sum); n.normalize(); f.normalize(); c /= sum;
      const pole = A.pos(`${side}ForeArm`).sub(A.pos(`${side}Arm`)).normalize().add(A.dir(m * 0.35, -0.25, -0.1));
      reachPalm(A, side, m, p, n, f, top, pole);
      for (let it = 0; it < 3 && top > 0.2 && A.body; it++) { const fc = forearmClear(A, side, m); if (fc.pen < 0.002) break; pole.addScaledVector(A.dir(m, 0, 0), 1.6 * min(1, fc.pen / 0.012)); reachPalm(A, side, m, p, n, f, top, pole); }
      g = rest + (c - rest) * top; const main = list.reduce((a, b) => (b.w > a.w ? b : a));
      used[side] = { name: main.prop || main.kind || 'touch', p: p.clone(), w: top, miss: palmAt(A, side).distanceTo(p), reach: p.distanceTo(A.pos(`${side}Arm`)) / (A.arm || 0.5) };
    }
    twistShare(A, side); gripAll(A, side, m, g);
  }
  A.holder.updateMatrixWorld(true);
  return used;
}
